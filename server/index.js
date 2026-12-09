/* ============================================
   HoneyBee — Email Notification Server
   Node.js + Express + Gmail API (HTTPS)
   Uses Gmail API over port 443 — works on Render
   ============================================ */

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const https      = require('https');

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*' }));

/* ── Firestore for duplicate-reference checking (v2) ── */
let _db = null;
try {
  const { initializeApp, cert, getApps } = require('firebase-admin/app');
  const { getFirestore }                  = require('firebase-admin/firestore');

  // Handle private key — Render may store \n as literal or as real newlines
  let privateKey = process.env.FIREBASE_PRIVATE_KEY || '';
  if (privateKey.includes('\\n')) privateKey = privateKey.replace(/\\n/g, '\n');
  // Strip surrounding quotes if present
  if (privateKey.startsWith('"')) privateKey = privateKey.slice(1);
  if (privateKey.endsWith('"'))   privateKey = privateKey.slice(0, -1);

  const apps = getApps();
  const fbApp = apps.length
    ? apps[0]
    : initializeApp({
        credential: cert({
          projectId:   process.env.FIREBASE_PROJECT_ID   || 'honeybee-55512',
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
          privateKey
        })
      });
  _db = getFirestore(fbApp);
  console.log('✅ Firestore connected for duplicate checks');
} catch(e) {
  console.warn('⚠️  Firestore not configured — duplicate check disabled:', e.message);
}

/* ══════════════════════════════════════
   CBE payment verification proxy
   Forwards to self-hosted ethio-pay-verify.
   API key stays server-side — no CORS issues.
══════════════════════════════════════ */
const EPV_BASE_URL       = process.env.EPV_BASE_URL       || '';
const EPV_API_KEY        = process.env.EPV_API_KEY        || '';
const CBE_ACCOUNT_SUFFIX = process.env.CBE_ACCOUNT_SUFFIX || '45140798'; // last 8 digits of 1000345140798
const CBE_ACCOUNT_FULL   = process.env.CBE_ACCOUNT_FULL   || '1000345140798'; // your full CBE account

function verifyCbePayment(referenceNumber, accountSuffix) {
  return new Promise((resolve, reject) => {
    if (!EPV_BASE_URL || !EPV_API_KEY) {
      return reject(new Error('Verification service not configured'));
    }
    // Always use the real CBE account suffix — required for PDF parser
    const suffix = accountSuffix || CBE_ACCOUNT_SUFFIX;
    const postData = JSON.stringify({
      bank:            'cbe',
      referenceNumber: referenceNumber,
      accountSuffix:   suffix
    });
    // Wait up to 25s for the result so we can return it synchronously
    const url = new URL(EPV_BASE_URL);
    const options = {
      hostname: url.hostname,
      port:     url.port || 443,
      path:     '/api/verify?waitMs=25000',
      method:   'POST',
      headers:  {
        'Content-Type':  'application/json',
        'x-api-key':     EPV_API_KEY,
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    const req = https.request(options, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const data = JSON.parse(body);
          if (res.statusCode === 200 || res.statusCode === 201 || res.statusCode === 202) resolve(data);
          else reject(new Error(`Verify API error ${res.statusCode}: ${body}`));
        } catch(e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.setTimeout(30000, () => { req.destroy(); reject(new Error('Verify API timeout')); });
    req.write(postData);
    req.end();
  });
}

/* ── Gmail REST API email sender ── */

/* ══════════════════════════════════════
   Gmail REST API email sender
   Sends email via Gmail API over HTTPS
   (port 443) — no SMTP needed.
══════════════════════════════════════ */

function getGmailToken() {
  return new Promise((resolve, reject) => {
    const postData = new URLSearchParams({
      client_id:     process.env.GMAIL_CLIENT_ID || '',
      client_secret: process.env.GMAIL_CLIENT_SECRET || '',
      refresh_token: process.env.GMAIL_REFRESH_TOKEN || '',
      grant_type:    'refresh_token'
    }).toString();

    const options = {
      hostname: 'oauth2.googleapis.com',
      path:     '/token',
      method:   'POST',
      headers:  {
        'Content-Type':  'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const data = JSON.parse(body);
          if (data.access_token) resolve(data.access_token);
          else reject(new Error('No access_token: ' + body));
        } catch(e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.setTimeout(10000, () => { req.destroy(); reject(new Error('Token timeout')); });
    req.write(postData);
    req.end();
  });
}

function buildRawEmail(from, to, subject, htmlBody) {
  const lines = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `Content-Type: text/html; charset=UTF-8`,
    `MIME-Version: 1.0`,
    ``,
    htmlBody
  ];
  const raw = lines.join('\r\n');
  return Buffer.from(raw).toString('base64url');
}

function sendViaGmailApi(accessToken, rawEmail) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({ raw: rawEmail });

    const options = {
      hostname: 'gmail.googleapis.com',
      path:     '/gmail/v1/users/me/messages/send',
      method:   'POST',
      headers:  {
        'Authorization':  `Bearer ${accessToken}`,
        'Content-Type':    'application/json',
        'Content-Length':  Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(JSON.parse(body));
        } else {
          reject(new Error(`Gmail API error ${res.statusCode}: ${body}`));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(10000, () => { req.destroy(); reject(new Error('Gmail API timeout')); });
    req.write(postData);
    req.end();
  });
}

async function sendEmail(from, to, subject, htmlBody) {
  const accessToken = await getGmailToken();
  const rawEmail    = buildRawEmail(from, to, subject, htmlBody);
  return sendViaGmailApi(accessToken, rawEmail);
}

/* ── HTML email template ── */
function buildEmailHtml(data) {
  const colors = {
    '🐝 New User Registration':               '#F5A623',
    '💳 New Deposit — Awaiting Verification': '#3B82F6',
    '💸 New Withdrawal Request':              '#EF4444'
  };
  const accent = colors[data.event_type] || '#F5A623';

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#F3F4F6;font-family:'Segoe UI',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
<tr><td align="center">
<table width="100%" style="max-width:520px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08);">
  <tr><td style="background:linear-gradient(135deg,${accent},${accent}bb);padding:28px 32px;text-align:center;">
    <div style="font-size:40px;line-height:1;">&#x1F41D;</div>
    <h1 style="margin:8px 0 0;color:#fff;font-size:20px;font-weight:800;">HoneyBee Admin Alert</h1>
    <p style="margin:4px 0 0;color:rgba(255,255,255,.85);font-size:13px;">${data.event_type}</p>
  </td></tr>
  <tr><td style="padding:28px 32px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#F9FAFB;border-radius:10px;padding:16px;margin-bottom:16px;">
      <tr><td style="font-size:12px;color:#6B7280;text-transform:uppercase;letter-spacing:.5px;padding-bottom:4px;">User</td></tr>
      <tr><td style="font-size:16px;font-weight:800;color:#1A1A1A;">${data.user_name}</td></tr>
      <tr><td style="font-size:13px;color:#6B7280;padding-top:2px;">${data.user_phone}</td></tr>
    </table>
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr><td style="padding:10px 0;border-bottom:1px solid #F3F4F6;">
        <span style="font-size:12px;color:#6B7280;">${data.detail_label}</span><br/>
        <strong style="font-size:15px;color:#1A1A1A;">${data.detail_value}</strong>
      </td></tr>
      ${data.extra_label ? `<tr><td style="padding:10px 0;border-bottom:1px solid #F3F4F6;">
        <span style="font-size:12px;color:#6B7280;">${data.extra_label}</span><br/>
        <strong style="font-size:15px;color:#1A1A1A;">${data.extra_value}</strong>
      </td></tr>` : ''}
      <tr><td style="padding:10px 0;">
        <span style="font-size:12px;color:#6B7280;">Time</span><br/>
        <strong style="font-size:13px;color:#6B7280;">${data.timestamp}</strong>
      </td></tr>
    </table>
    <div style="margin-top:24px;text-align:center;">
      <a href="${process.env.ADMIN_PANEL_URL || '#'}"
         style="display:inline-block;padding:12px 28px;background:linear-gradient(135deg,${accent},${accent}bb);color:#fff;font-size:14px;font-weight:700;border-radius:10px;text-decoration:none;">
        Open Admin Panel
      </a>
    </div>
  </td></tr>
  <tr><td style="padding:16px 32px;background:#F9FAFB;text-align:center;font-size:11px;color:#9CA3AF;">
    HoneyBee Admin Notifications &nbsp;|&nbsp; Do not reply to this email
  </td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

/* ══════════════════════════════════════
   POST /send-email
══════════════════════════════════════ */
app.post('/send-email', async (req, res) => {
  res.setTimeout(20000, () => {
    if (!res.headersSent) res.status(504).json({ ok: false, error: 'Request timed out' });
  });

  const { event_type, user_name, user_phone,
          detail_label, detail_value, extra_label, extra_value } = req.body;

  if (!event_type || !user_name || !user_phone)
    return res.status(400).json({ ok: false, error: 'Missing required fields' });

  const timestamp = new Date().toLocaleString('en-US', {
    month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit'
  });

  const from    = '"HoneyBee Admin" <' + process.env.GMAIL_USER + '>';
  const to      = process.env.ADMIN_EMAIL;
  const subject = 'HoneyBee — ' + event_type;
  const html    = buildEmailHtml({
    event_type, user_name, user_phone,
    detail_label: detail_label || '',
    detail_value: detail_value || '',
    extra_label:  extra_label  || '',
    extra_value:  extra_value  || '',
    timestamp
  });

  try {
    await sendEmail(from, to, subject, html);
    console.log('✅ Email sent:', event_type, 'for', user_name);
    if (!res.headersSent) res.json({ ok: true });
  } catch (err) {
    console.error('❌ Email error:', err.message);
    if (!res.headersSent) res.status(500).json({ ok: false, error: err.message });
  }
});

/* ── CBE deposit verification ── */
app.post('/verify-cbe', async (req, res) => {
  res.setTimeout(35000, () => {
    if (!res.headersSent) res.status(504).json({ ok: false, error: 'Request timed out' });
  });

  const { reference_number, account_suffix } = req.body;
  if (!reference_number)
    return res.status(400).json({ ok: false, error: 'Missing reference number' });

  const refNorm = reference_number.trim().toUpperCase();

  // ── Server-side duplicate check via Firestore ──
  if (_db) {
    try {
      const udSnap = await _db.collection('userData').get();
      let duplicate = false;
      udSnap.forEach(doc => {
        const deposits = (doc.data().deposits || []);
        if (deposits.some(d =>
          d.txnNumber && d.txnNumber.trim().toUpperCase() === refNorm &&
          d.status === 'approved'
        )) duplicate = true;
      });
      if (duplicate) {
        console.warn('Duplicate CBE reference blocked:', refNorm);
        return res.status(409).json({ ok: false, duplicate: true, error: 'This transaction ID has already been verified and credited.' });
      }
    } catch(e) {
      console.warn('Duplicate check failed (continuing):', e.message);
    }
  }

  try {
    console.log('CBE verify request — ref:', refNorm);
    const result = await verifyCbePayment(refNorm, account_suffix || '');
    console.log('CBE verify raw result:', JSON.stringify(result).slice(0, 300));

    const rec = result.data && result.data[0];

    if (!rec) {
      return res.json({
        ok:     true,
        queued: true,
        requestId: result.requestId || null,
        error:  'Verification is still processing. Try again in a few seconds.'
      });
    }

    // ── Strict validation ──
    // 1. API must say status=success AND verified=true
    const apiVerified = rec.verified === true && rec.status === 'success';

    // 2. Transaction must have a real amount
    const hasAmount = rec.amount && rec.amount > 0;

    // 3. Receiver account must match YOUR CBE account
    //    CBE masks it like "1****7333" — check last 4 digits match
    const yourLast4   = CBE_ACCOUNT_FULL.slice(-4);           // "0798"
    const yourSuffix  = CBE_ACCOUNT_SUFFIX;                   // "45140798"
    const receiverAcc = (rec.receiverAccount || '').replace(/\*/g, '');
    const receiverMatches = receiverAcc.endsWith(yourLast4) ||
                            receiverAcc.endsWith(yourSuffix) ||
                            (rec.receiverAccount || '').includes(yourLast4);

    const isVerified = apiVerified && hasAmount && receiverMatches;

    console.log('CBE verify result — apiVerified:', apiVerified,
      '| hasAmount:', hasAmount,
      '| receiverMatches:', receiverMatches,
      '| receiverAccount:', rec.receiverAccount,
      '| amount:', rec.amount,
      '| status:', rec.status);

    res.json({
      ok:              true,
      verified:        isVerified,
      verifyReason:    !apiVerified       ? 'API did not confirm transaction' :
                       !hasAmount         ? 'No amount found' :
                       !receiverMatches   ? 'Payment not sent to HoneyBee account' : 'OK',
      bank:            rec.bank,
      amount:          rec.amount,
      currency:        rec.currency,
      senderName:      rec.senderName,
      senderAccount:   rec.senderAccount,
      receiverName:    rec.receiverName,
      receiverAccount: rec.receiverAccount,
      referenceNumber: rec.referenceNumber,
      date:            rec.date,
      reason:          rec.reason,
      status:          rec.status
    });
  } catch (err) {
    console.error('❌ CBE verify error:', err.message);
    res.status(502).json({ ok: false, error: err.message });
  }
});

/* ── Health check ── */
app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'HoneyBee Email Server (Gmail API)',
    admin: process.env.ADMIN_EMAIL || 'not set',
    hasClientId:      !!process.env.GMAIL_CLIENT_ID,
    hasClientSecret:  !!process.env.GMAIL_CLIENT_SECRET,
    hasRefreshToken:  !!process.env.GMAIL_REFRESH_TOKEN,
    firestoreReady:   !!_db,
    hasFirebaseEmail: !!process.env.FIREBASE_CLIENT_EMAIL,
    hasFirebaseKey:   !!process.env.FIREBASE_PRIVATE_KEY
  });
});

/* ── Self-ping every 13 minutes to prevent Render sleep ── */
const SELF_URL = process.env.RENDER_EXTERNAL_URL || 'https://honeybee-email-server.onrender.com';
setInterval(() => {
  https.get(SELF_URL + '/health', r => {
    console.log('🔄 Keep-alive ping:', r.statusCode);
  }).on('error', e => console.warn('Keep-alive failed:', e.message));
}, 13 * 60 * 1000);

app.listen(PORT, () => {
  console.log('HoneyBee email server on port', PORT);
  console.log('Admin email:', process.env.ADMIN_EMAIL || 'NOT SET');
  console.log('Gmail user:', process.env.GMAIL_USER || 'NOT SET');
  console.log('Has client ID:', !!process.env.GMAIL_CLIENT_ID);
  console.log('Has client secret:', !!process.env.GMAIL_CLIENT_SECRET);
  console.log('Has refresh token:', !!process.env.GMAIL_REFRESH_TOKEN);
});
