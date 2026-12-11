/* ============================================
   HoneyBee — Email Notification Server
   Node.js + Express + Gmail API (HTTPS)
   Uses Gmail API over port 443 — works on Render
   ============================================ */

require('dotenv').config();
const path         = require('path');
const express      = require('express');
const cors         = require('cors');
const https        = require('https');
const { PDFParse } = require('pdf-parse');

const app  = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(express.json());
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*' }));

/* ── Client Firebase configuration from env ── */
app.get('/firebase-config.js', (_req, res) => {
  const cfg = {
    apiKey:            process.env.FIREBASE_API_KEY || '',
    authDomain:        process.env.FIREBASE_AUTH_DOMAIN || '',
    projectId:         process.env.FIREBASE_PROJECT_ID || '',
    storageBucket:     process.env.FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
    appId:             process.env.FIREBASE_APP_ID || ''
  };
  res.type('application/javascript').send(`window.__FIREBASE_CONFIG__ = ${JSON.stringify(cfg)};`);
});

/* ── Firestore for duplicate-reference checking (v2) ── */
let _db = null;
try {
  const { initializeApp, cert, getApps } = require('firebase-admin/app');
  const { getFirestore }                  = require('firebase-admin/firestore');

  let serviceAccount;
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    console.log('Using FIREBASE_SERVICE_ACCOUNT JSON...');
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT.trim());
    console.log('Parsed service account for:', serviceAccount.client_email);
  } else {
    throw new Error('FIREBASE_SERVICE_ACCOUNT env var not set');
  }

  const apps = getApps();
  const fbApp = apps.length ? apps[0] : initializeApp({ credential: cert(serviceAccount) });
  _db = getFirestore(fbApp);
  console.log('✅ Firestore connected for duplicate checks');
} catch(e) {
  console.error('⚠️  Firestore not configured:', e.message);
}

/* ══════════════════════════════════════
   CBE payment verification proxy
   Forwards to self-hosted ethio-pay-verify.
   API key stays server-side — no CORS issues.
══════════════════════════════════════ */
const EPV_BASE_URL          = process.env.EPV_BASE_URL          || '';
const EPV_API_KEY           = process.env.EPV_API_KEY           || '';
const CBE_ACCOUNT_SUFFIX    = process.env.CBE_ACCOUNT_SUFFIX    || '45140798'; // last 8 digits of 1000345140798
const CBE_ACCOUNT_FULL      = process.env.CBE_ACCOUNT_FULL      || '1000345140798'; // your full CBE account
const CBE_ACCOUNT_NAME      = process.env.CBE_ACCOUNT_NAME      || 'Dinkisa Geremew';
const TELEBIRR_ACCOUNT      = process.env.TELEBIRR_ACCOUNT      || '0927333140';
const TELEBIRR_ACCOUNT_NAME = process.env.TELEBIRR_ACCOUNT_NAME || 'Dinkisa Geremew';

function extractReferenceId(rawInput, method) {
  const trimmed = String(rawInput || '').trim();
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      if (method === 'cbe') {
        const idParam = u.searchParams.get('id');
        if (idParam) return idParam.trim().toUpperCase();
      }
      const parts = u.pathname.split('/').filter(Boolean);
      if (parts.length) return parts[parts.length - 1].trim().toUpperCase();
    } catch (_) {}
  }
  return trimmed.toUpperCase();
}

function fetchHttpsBuffer(targetUrl, redirectsLeft = 3) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(targetUrl);
    const req = https.get({
      hostname: parsed.hostname,
      port: parsed.port || 443,
      path: parsed.pathname + parsed.search,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; HoneyBeeVerifier/1.0)',
        'Accept': 'application/pdf,text/html,application/xhtml+xml,application/json,*/*'
      }
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirectsLeft > 0) {
        const nextUrl = new URL(res.headers.location, targetUrl).toString();
        res.resume();
        return resolve(fetchHttpsBuffer(nextUrl, redirectsLeft - 1));
      }
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({
        statusCode: res.statusCode,
        contentType: String(res.headers['content-type'] || ''),
        buffer: Buffer.concat(chunks)
      }));
    });
    req.on('error', reject);
    req.setTimeout(15000, () => { req.destroy(); reject(new Error('Verification portal timeout')); });
  });
}

async function fetchHttpsText(targetUrl, redirectsLeft = 3) {
  const { statusCode, buffer } = await fetchHttpsBuffer(targetUrl, redirectsLeft);
  return { statusCode, body: buffer.toString('utf8') };
}

async function verifyCbeDirect(referenceNumber, accountSuffix) {
  const refNorm = extractReferenceId(referenceNumber, 'cbe');
  const suffix = (accountSuffix || CBE_ACCOUNT_SUFFIX).trim();
  const lookupId = suffix && !refNorm.endsWith(suffix) ? refNorm + suffix : refNorm;
  const baseRef = suffix && refNorm.endsWith(suffix) ? refNorm.slice(0, -suffix.length) : refNorm;

  const candidateUrls = [
    `https://apps.cbe.com.et:100/?id=${encodeURIComponent(lookupId)}`,
    `https://apps.cbe.com.et:100/BranchReceipt/${encodeURIComponent(lookupId)}`,
    `https://apps.cbe.com.et:100/BranchReceipt/${encodeURIComponent(baseRef)}`
  ];

  let pdfBuffer = null;
  for (const receiptUrl of candidateUrls) {
    console.log('CBE direct bank lookup:', receiptUrl);
    try {
      const { statusCode, contentType, buffer } = await fetchHttpsBuffer(receiptUrl);
      const isPdf = buffer.slice(0, 4).toString('ascii') === '%PDF' || /pdf/i.test(contentType);
      if (statusCode !== 404 && isPdf) {
        pdfBuffer = buffer;
        break;
      }
    } catch (e) {
      console.warn('CBE lookup attempt failed:', receiptUrl, e.message);
    }
  }

  if (!pdfBuffer) {
    return {
      ok: true,
      verified: false,
      verifyReason: 'Transaction reference not found in CBE bank database. Please check the reference number.',
      referenceNumber: baseRef
    };
  }

  let text = '';
  const parser = new PDFParse({ data: pdfBuffer });
  try {
    const parsed = await parser.getText();
    text = parsed.text || '';
  } finally {
    await parser.destroy().catch(() => {});
  }

  const refMatch         = text.match(/Reference\s*No\.?(?:\s*\(VAT\s*Invoice\s*No\))?[:\s]+([A-Z0-9]+)/i);
  const amountMatch      = text.match(/Transferred\s*Amount[:\s]+([\d,]+\.?\d*)\s*(?:ETB|Birr)?/i)
                        || text.match(/Total\s*Amount\s*debited[^\d]*([\d,]+\.?\d*)/i);
  const payerMatch       = text.match(/Payer[:\s]+([^\n\r]+)/i);
  const payerAccMatch    = text.match(/Payer[\s\S]*?Account(?:\s*No\.?)?[:\s]+([0-9*]+)/i);
  const receiverMatch    = text.match(/Receiver[:\s]+([^\n\r]+)/i);
  const receiverAccMatch = text.match(/Receiver[\s\S]*?Account(?:\s*No\.?)?[:\s]+([0-9*]+)/i);
  const dateMatch        = text.match(/Payment\s*Date\s*&\s*Time[:\s]+([^\n\r]+)/i);

  const extractedRef    = refMatch ? refMatch[1].trim().toUpperCase() : baseRef;
  const amount          = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 0;
  const senderName      = payerMatch ? payerMatch[1].trim() : '';
  const senderAccount   = payerAccMatch ? payerAccMatch[1].trim() : '';
  const receiverName    = receiverMatch ? receiverMatch[1].trim() : '';
  const receiverAccount = receiverAccMatch ? receiverAccMatch[1].trim() : '';
  const date            = dateMatch ? dateMatch[1].trim() : '';

  console.log('CBE PDF parsed:', { extractedRef, amount, senderName, receiverName, receiverAccount });

  const hasAmount = amount > 0;
  const yourLast4 = CBE_ACCOUNT_FULL.slice(-4);
  const normRecAcc = receiverAccount.replace(/\*/g, '');
  const firstTokenName = CBE_ACCOUNT_NAME.trim().split(/\s+/)[0].toUpperCase();

  const receiverMatches =
    (yourLast4 && (normRecAcc.endsWith(yourLast4) || receiverAccount.includes(yourLast4))) ||
    (suffix && normRecAcc.endsWith(suffix)) ||
    (firstTokenName && receiverName.toUpperCase().includes(firstTokenName));

  const refMatches = !extractedRef || extractedRef === baseRef || refNorm.startsWith(extractedRef);
  const verified = hasAmount && receiverMatches && refMatches;

  return {
    ok: true,
    verified,
    source: 'cbe-bank-direct',
    verifyReason: !hasAmount
      ? 'Could not read transferred amount from CBE bank receipt.'
      : !receiverMatches
        ? 'Payment was not sent to the HoneyBee CBE account.'
        : !refMatches
          ? 'Receipt reference number does not match.'
          : 'OK',
    bank: 'cbe',
    amount,
    currency: 'ETB',
    senderName,
    senderAccount,
    receiverName,
    receiverAccount,
    referenceNumber: extractedRef,
    date,
    status: verified ? 'success' : 'failed'
  };
}

function stripHtmlTags(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\r/g, '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);
}

async function verifyTelebirrPayment(referenceNumber) {
  const refNorm = referenceNumber.trim().toUpperCase();
  const receiptUrl = `https://transactioninfo.ethiotelecom.et/receipt/${encodeURIComponent(refNorm)}`;
  const { statusCode, body } = await fetchHttpsText(receiptUrl);

  if (statusCode === 404 || !body) {
    return {
      ok: true,
      verified: false,
      verifyReason: 'Telebirr transaction reference not found.',
      referenceNumber: refNorm
    };
  }

  const lines = stripHtmlTags(body);
  const fullText = lines.join(' ');

  const findAfter = (labelRegex) => {
    const idx = lines.findIndex(l => labelRegex.test(l));
    if (idx !== -1 && idx + 1 < lines.length) return lines[idx + 1];
    return '';
  };

  const statusText      = findAfter(/transaction\s*status/i);
  const settledText     = findAfter(/settled\s*amount/i) || findAfter(/total\s*paid\s*amount/i) || findAfter(/amount/i);
  const receiverName    = findAfter(/credited\s*party\s*name/i);
  const receiverAccount = findAfter(/credited\s*party\s*account/i);
  const senderName      = findAfter(/payer\s*name/i);
  const senderAccount   = findAfter(/payer\s*account/i);
  const dateText        = findAfter(/payment\s*date/i);

  const amountMatch = settledText.replace(/,/g, '').match(/([0-9]+(?:\.[0-9]+)?)/);
  const amount = amountMatch ? parseFloat(amountMatch[1]) : 0;

  const isCompleted = /completed/i.test(statusText) || /transaction\s*status\s*:?\s*completed/i.test(fullText);
  const hasAmount = amount > 0;

  const cleanAcc = TELEBIRR_ACCOUNT.replace(/\D/g, '');
  const last4 = cleanAcc.slice(-4);
  const last6 = cleanAcc.slice(-6);
  const normRecAcc = receiverAccount.replace(/[\*\s-]/g, '');
  const firstTokenName = TELEBIRR_ACCOUNT_NAME.trim().split(/\s+/)[0].toUpperCase();

  const receiverMatches =
    (last4 && (normRecAcc.includes(last4) || receiverAccount.includes(last4))) ||
    (last6 && normRecAcc.includes(last6)) ||
    (firstTokenName && receiverName.toUpperCase().includes(firstTokenName));

  const verified = isCompleted && hasAmount && receiverMatches;

  return {
    ok: true,
    verified,
    verifyReason: !statusText && !hasAmount
      ? 'Telebirr receipt not found or invalid transaction reference.'
      : !isCompleted
        ? `Transaction status is "${statusText || 'unknown'}" (expected Completed).`
        : !hasAmount
          ? 'Could not read transaction amount from Telebirr receipt.'
          : !receiverMatches
            ? 'Payment was not sent to the HoneyBee Telebirr account.'
            : 'OK',
    bank: 'telebirr',
    amount,
    currency: 'ETB',
    senderName,
    senderAccount,
    receiverName,
    receiverAccount,
    referenceNumber: refNorm,
    date: dateText,
    status: statusText || (verified ? 'Completed' : 'unverified')
  };
}

function verifyViaEpv(bank, referenceNumber, accountSuffix) {
  return new Promise((resolve, reject) => {
    if (!EPV_BASE_URL || !EPV_API_KEY) {
      return reject(new Error('Verification proxy not configured'));
    }
    const suffix = accountSuffix || CBE_ACCOUNT_SUFFIX;
    const postData = JSON.stringify({
      bank:            bank || 'cbe',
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

  if (!process.env.GMAIL_CLIENT_ID || !process.env.GMAIL_CLIENT_SECRET || !process.env.GMAIL_REFRESH_TOKEN || !process.env.GMAIL_USER || !process.env.ADMIN_EMAIL) {
    console.log('ℹ️  Email skipped (Gmail credentials not configured):', event_type, 'for', user_name);
    return res.json({ ok: true, skipped: true });
  }

  try {
    await sendEmail(from, to, subject, html);
    console.log('✅ Email sent:', event_type, 'for', user_name);
    if (!res.headersSent) res.json({ ok: true });
  } catch (err) {
    console.error('❌ Email error:', err.message);
    if (!res.headersSent) res.status(500).json({ ok: false, error: err.message });
  }
});

/* ── Unified payment verification (CBE & Telebirr) ── */
async function handleVerifyPayment(req, res) {
  res.setTimeout(35000, () => {
    if (!res.headersSent) res.status(504).json({ ok: false, error: 'Verification request timed out' });
  });

  const method = (req.body.method || 'cbe').toLowerCase().trim();
  const reference_number = req.body.reference_number;
  const account_suffix = req.body.account_suffix || '';

  if (!reference_number || !String(reference_number).trim()) {
    return res.status(400).json({ ok: false, error: 'Missing transaction reference number' });
  }

  const refNorm = extractReferenceId(reference_number, method);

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
        console.warn('Duplicate reference blocked:', refNorm);
        return res.status(409).json({ ok: false, duplicate: true, error: 'This transaction ID has already been verified and credited.' });
      }
    } catch(e) {
      console.warn('Duplicate check failed (continuing):', e.message);
    }
  }

  // ── Telebirr verification (EPV proxy if configured, else direct Ethio telecom portal) ──
  if (method === 'telebirr') {
    try {
      if (EPV_BASE_URL && EPV_API_KEY) {
        const result = await verifyViaEpv('telebirr', refNorm, '');
        const rec = result.data && result.data[0];
        if (!rec) {
          return res.json({
            ok: true,
            queued: true,
            requestId: result.requestId || null,
            error: 'Verification is still processing. Try again in a few seconds.'
          });
        }
        const apiVerified = rec.verified === true && rec.status === 'success';
        const hasAmount = rec.amount && rec.amount > 0;
        const cleanAcc = TELEBIRR_ACCOUNT.replace(/\D/g, '');
        const last4 = cleanAcc.slice(-4);
        const normRecAcc = (rec.receiverAccount || '').replace(/[\*\s-]/g, '');
        const receiverMatches = (last4 && (normRecAcc.includes(last4) || (rec.receiverAccount || '').includes(last4)));
        const isVerified = apiVerified && hasAmount && receiverMatches;
        return res.json({
          ok: true,
          verified: isVerified,
          verifyReason: !apiVerified ? 'API did not confirm transaction' : !hasAmount ? 'No amount found' : !receiverMatches ? 'Payment not sent to HoneyBee Telebirr account' : 'OK',
          bank: 'telebirr',
          amount: rec.amount,
          currency: rec.currency || 'ETB',
          senderName: rec.senderName,
          senderAccount: rec.senderAccount,
          receiverName: rec.receiverName,
          receiverAccount: rec.receiverAccount,
          referenceNumber: rec.referenceNumber || refNorm,
          date: rec.date,
          status: rec.status
        });
      }

      console.log('Telebirr direct bank lookup — ref:', refNorm);
      const tbResult = await verifyTelebirrPayment(refNorm);
      return res.json(tbResult);
    } catch (err) {
      console.error('❌ Telebirr verify error:', err.message);
      return res.json({
        ok: true,
        verified: false,
        verifyReason: 'Could not reach Ethio telecom Telebirr receipt database from this server. Please check your reference or configure an Ethiopian EPV proxy.'
      });
    }
  }

  // ── CBE verification (direct CBE bank database lookup, or EPV proxy if configured) ──
  try {
    if (EPV_BASE_URL && EPV_API_KEY) {
      console.log('CBE verify via EPV — ref:', refNorm);
      const result = await verifyViaEpv('cbe', refNorm, account_suffix);
      const rec = result.data && result.data[0];

      if (!rec) {
        return res.json({
          ok: true,
          queued: true,
          requestId: result.requestId || null,
          error: 'Verification is still processing. Try again in a few seconds.'
        });
      }

      const apiVerified = rec.verified === true && rec.status === 'success';
      const hasAmount = rec.amount && rec.amount > 0;
      const yourLast4 = CBE_ACCOUNT_FULL.slice(-4);
      const yourSuffix = CBE_ACCOUNT_SUFFIX;
      const receiverAcc = (rec.receiverAccount || '').replace(/\*/g, '');
      const receiverMatches = receiverAcc.endsWith(yourLast4) ||
                              receiverAcc.endsWith(yourSuffix) ||
                              (rec.receiverAccount || '').includes(yourLast4);
      const isVerified = apiVerified && hasAmount && receiverMatches;

      return res.json({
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
    }

    const directResult = await verifyCbeDirect(refNorm, account_suffix);
    return res.json(directResult);
  } catch (err) {
    console.error('❌ CBE verify error:', err.message);
    res.json({ ok: true, verified: false, verifyReason: 'CBE bank lookup failed: ' + err.message });
  }
}

app.post('/verify-payment', handleVerifyPayment);
app.post('/verify-cbe', handleVerifyPayment);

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

/* ── Static frontend assets (served after API routes) ── */
const ROOT_DIR = path.join(__dirname, '..');
const noCacheHeaders = (res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
};
app.use('/styles', express.static(path.join(ROOT_DIR, 'styles'), { setHeaders: noCacheHeaders }));
app.use('/js', express.static(path.join(ROOT_DIR, 'js'), { setHeaders: noCacheHeaders }));
app.use('/images', express.static(path.join(ROOT_DIR, 'images')));
app.get('/favicon.svg', (_req, res) => res.sendFile(path.join(ROOT_DIR, 'favicon.svg')));
app.get('/manifest.json', (_req, res) => res.sendFile(path.join(ROOT_DIR, 'manifest.json')));
app.get('/sw.js', (_req, res) => { noCacheHeaders(res); res.sendFile(path.join(ROOT_DIR, 'sw.js')); });
app.get('/hb-admin-panel.html', (_req, res) => { noCacheHeaders(res); res.sendFile(path.join(ROOT_DIR, 'hb-admin-panel.html')); });
app.get('/index.html', (_req, res) => { noCacheHeaders(res); res.sendFile(path.join(ROOT_DIR, 'index.html')); });
app.get('/', (_req, res) => { noCacheHeaders(res); res.sendFile(path.join(ROOT_DIR, 'index.html')); });

/* ── Self-ping only when RENDER_EXTERNAL_URL is explicitly configured ── */
if (process.env.RENDER_EXTERNAL_URL) {
  const SELF_URL = process.env.RENDER_EXTERNAL_URL;
  setInterval(() => {
    https.get(SELF_URL + '/health', r => {
      console.log('🔄 Keep-alive ping:', r.statusCode);
    }).on('error', e => console.warn('Keep-alive failed:', e.message));
  }, 13 * 60 * 1000);
}

app.listen(PORT, '0.0.0.0', () => {
  console.log('HoneyBee server listening on http://0.0.0.0:' + PORT);
  console.log('Admin email:', process.env.ADMIN_EMAIL || 'NOT SET');
  console.log('Gmail user:', process.env.GMAIL_USER || 'NOT SET');
  console.log('Has client ID:', !!process.env.GMAIL_CLIENT_ID);
  console.log('Has client secret:', !!process.env.GMAIL_CLIENT_SECRET);
  console.log('Has refresh token:', !!process.env.GMAIL_REFRESH_TOKEN);
});
