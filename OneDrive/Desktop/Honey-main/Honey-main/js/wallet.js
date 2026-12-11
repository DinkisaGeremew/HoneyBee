/* ============================================
   HONEYBEE — wallet.js
   Recharge (CBE / Telebirr), Withdraw Logic
   ============================================ */

/* Payment methods with account details */
const PAYMENT_METHODS = {
  cbe: {
    label: 'CBE (Commercial Bank of Ethiopia)',
    icon: '🏦',
    accountNumber: '1000345140798',
    accountName: 'Dinkisa Geremew',
    hint: 'Transfer to CBE account and enter your transaction reference number below.'
  },
  telebirr: {
    label: 'Telebirr',
    icon: '📱',
    accountNumber: '0927333140',
    accountName: 'Dinkisa Geremew',
    hint: 'Send via Telebirr and enter your transaction reference number below.'
  }
};

function initWallet() {
  initRechargeModal();
  initWithdrawModal();
}

/* ══════════════════════════════════════
   RECHARGE MODAL
══════════════════════════════════════ */
function initRechargeModal() {
  const presets     = [500, 1000, 2000, 5000];
  const presetWrap  = document.getElementById('recharge-presets');
  const amountInput = document.getElementById('recharge-amount');
  const confirmBtn  = document.getElementById('recharge-confirm-btn');

  /* -- build preset buttons -- */
  if (presetWrap) {
    presetWrap.innerHTML = '';
    presets.forEach(val => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.textContent = 'ETB ' + val.toLocaleString();
      btn.addEventListener('click', () => {
        if (amountInput) amountInput.value = val;
        presetWrap.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      presetWrap.appendChild(btn);
    });
  }

  if (amountInput) {
    amountInput.addEventListener('input', () => {
      if (presetWrap) presetWrap.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('selected'));
    });
  }

  /* -- method card selection -- */
  document.querySelectorAll('.recharge-method-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.recharge-method-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const method = card.dataset.method;
      renderPaymentDetails(method);
    });
  });

  /* -- screenshot file input label -- */
  const fileInput = document.getElementById('recharge-screenshot');
  const fileLabel = document.getElementById('screenshot-label');
  if (fileInput && fileLabel) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      fileLabel.textContent = file ? '📎 ' + file.name : '📎 Attach screenshot (optional)';
    });
  }

  /* -- submit -- */
  if (confirmBtn) {
    confirmBtn.addEventListener('click', submitRecharge);
  }
}

function renderPaymentDetails(method) {
  const info = PAYMENT_METHODS[method];
  const detailBox = document.getElementById('payment-detail-box');
  if (!detailBox || !info) return;

  detailBox.innerHTML = `
    <div class="payment-detail-card">
      <div class="payment-detail-header">
        <span class="payment-detail-icon">${info.icon}</span>
        <span class="payment-detail-name">${info.label}</span>
      </div>
      <div class="payment-detail-row">
        <span class="payment-detail-label">Account Number</span>
        <span class="payment-detail-value" id="copy-account-num">${info.accountNumber}</span>
        <button class="copy-btn" type="button" onclick="copyPaymentDetail('${info.accountNumber}','Account number')">📋</button>
      </div>
      <div class="payment-detail-row">
        <span class="payment-detail-label">Account Name</span>
        <span class="payment-detail-value">${info.accountName}</span>
      </div>
      <p class="payment-detail-hint">${info.hint}</p>
    </div>`;
  detailBox.classList.remove('hidden');
}

const EMAIL_SERVER = '';

function setRechargeStatus(variant, icon, message) {
  const el = document.getElementById('recharge-verify-status');
  if (!el) return;
  el.className = 'deposit-pending-notice' + (variant ? ' ' + variant : '');
  el.innerHTML = `<span>${icon}</span><span>${message}</span>`;
}

function resetRechargeStatus() {
  setRechargeStatus(
    '',
    '⚡',
    'Enter your transaction reference number to <strong>verify and credit automatically</strong> — no admin approval needed.'
  );
}

async function verifyPayment_auto(method, txnNumber) {
  try {
    const res = await fetch(EMAIL_SERVER + '/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, reference_number: txnNumber, account_suffix: '' })
    });
    const data = await res.json();
    if (res.status === 409 || data.duplicate) {
      return { ok: false, duplicate: true, error: data.error };
    }
    if (!data.ok) {
      return { ok: false, error: data.error || 'Verification failed' };
    }
    if (data.queued) {
      return { ok: true, queued: true, error: data.error };
    }
    return data;
  } catch(e) {
    console.warn('Auto-verify failed:', e.message);
    return { ok: false, error: 'Could not reach verification server. Please try again.' };
  }
}

function extractClientTxnRef(rawInput, method) {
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

async function submitRecharge() {
  const amount     = parseFloat(document.getElementById('recharge-amount')?.value);
  const txnNum     = document.getElementById('recharge-txn')?.value.trim();
  const fileInput  = document.getElementById('recharge-screenshot');
  const confirmBtn = document.getElementById('recharge-confirm-btn');

  const selectedCard = document.querySelector('.recharge-method-card.selected');
  const method = selectedCard ? selectedCard.dataset.method : null;

  if (!method)                 return toast('Please select a payment method', 'error');
  if (!amount || amount < 100) return toast('Minimum deposit is ETB 100', 'error');
  if (!txnNum)                 return toast('Please enter your transaction reference number', 'error');

  const refNorm = extractClientTxnRef(txnNum, method);

  // ── Global duplicate reference check across already-credited deposits ──
  const allUsers = loadUsers();
  const alreadyUsed = allUsers.some(u => {
    const ud = loadUserData(u.id);
    return (ud.deposits || []).some(d =>
      d.txnNumber &&
      d.txnNumber.trim().toUpperCase() === refNorm &&
      (d.status === 'approved' || d.autoVerified === true)
    );
  });
  if (alreadyUsed) {
    const msg = 'This transaction reference has already been used.';
    setRechargeStatus('error', '❌', escapeHtml(msg));
    return toast('❌ ' + msg, 'error');
  }

  const methodInfo = PAYMENT_METHODS[method];
  const file = fileInput && fileInput.files[0] ? fileInput.files[0] : null;

  const readScreenshot = () => new Promise(resolve => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload  = e => resolve(e.target.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });

  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.textContent = '⏳ Checking Bank…';
  }
  setRechargeStatus('', '🔍', `Checking <strong>${escapeHtml(methodInfo.label)}</strong> bank database for transaction <strong>${escapeHtml(refNorm)}</strong>…`);
  toast('🔍 Checking bank database…', 'default');

  try {
    const [screenshotData, verifyResult] = await Promise.all([
      readScreenshot(),
      verifyPayment_auto(method, refNorm)
    ]);

    if (verifyResult && verifyResult.duplicate) {
      const msg = verifyResult.error || 'This transaction ID has already been used and credited.';
      setRechargeStatus('error', '❌', escapeHtml(msg));
      toast('❌ ' + msg, 'error');
      return;
    }

    if (verifyResult && verifyResult.queued) {
      const msg = verifyResult.error || 'Verification is still processing. Click Verify & Deposit again in a few seconds.';
      setRechargeStatus('', '⏳', escapeHtml(msg));
      toast('⏳ ' + msg, 'default');
      return;
    }

    if (!verifyResult || !verifyResult.ok || !verifyResult.verified) {
      const reason = (verifyResult && (verifyResult.verifyReason || verifyResult.error))
        || 'Transaction could not be verified automatically. Please check your reference number and try again.';
      setRechargeStatus('error', '❌', escapeHtml(reason));
      toast('❌ ' + reason, 'error');
      return;
    }

    const amountMatch = Math.abs((verifyResult.amount || 0) - amount) < 1;
    if (!amountMatch) {
      const msg = `Amount mismatch: Receipt shows ${formatCurrency(verifyResult.amount)}, but you entered ${formatCurrency(amount)}. Please enter the exact amount.`;
      setRechargeStatus('error', '❌', escapeHtml(msg));
      toast('❌ ' + msg, 'error');
      return;
    }

    // Verified & amount matches — credit immediately without submitting to admin dashboard
    const s = getState();
    const deposit = {
      id:           generateId(),
      userId:       s.currentUser.id,
      userName:     s.currentUser.name,
      userPhone:    s.currentUser.phone,
      method:       method,
      methodLabel:  methodInfo.label,
      amount:       amount,
      txnNumber:    refNorm,
      screenshot:   screenshotData || null,
      status:       'approved',
      autoVerified: true,
      senderName:   verifyResult.senderName || '',
      submittedAt:  new Date().toISOString(),
      reviewedAt:   new Date().toISOString()
    };

    setState(prev => ({
      ...prev,
      balance:     (prev.balance     || 0) + amount,
      totalEarned: (prev.totalEarned || 0) + amount,
      deposits:    [...(prev.deposits || []), deposit]
    }));

    addActivity('💳', `Deposit via ${methodInfo.label} auto-verified`, amount, 'credit');
    addNotification(`✅ Your ${methodInfo.label} deposit of ${formatCurrency(amount)} was automatically verified and credited! Sender: ${verifyResult.senderName || '—'}`);

    resetRechargeForm();
    closeModal('modal-recharge');
    renderAll();
    toast(`✅ Deposit verified & credited automatically! +${formatCurrency(amount)}`, 'success');
  } finally {
    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.textContent = '⚡ Verify & Deposit';
    }
  }
}

function resetRechargeForm() {
  const amountInput = document.getElementById('recharge-amount');
  const txnInput    = document.getElementById('recharge-txn');
  const fileInput   = document.getElementById('recharge-screenshot');
  const fileLabel   = document.getElementById('screenshot-label');
  const detailBox   = document.getElementById('payment-detail-box');
  const presetWrap  = document.getElementById('recharge-presets');
  const confirmBtn  = document.getElementById('recharge-confirm-btn');

  if (amountInput) amountInput.value = '';
  if (txnInput)    txnInput.value    = '';
  if (fileInput)   fileInput.value   = '';
  if (fileLabel)   fileLabel.textContent = '📎 Attach screenshot (optional)';
  if (detailBox)   detailBox.classList.add('hidden');
  if (confirmBtn) {
    confirmBtn.disabled = false;
    confirmBtn.textContent = '⚡ Verify & Deposit';
  }
  resetRechargeStatus();
  document.querySelectorAll('.recharge-method-card').forEach(c => c.classList.remove('selected'));
  if (presetWrap)  presetWrap.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('selected'));
}

/* ══════════════════════════════════════
   WITHDRAW MODAL
══════════════════════════════════════ */
function initWithdrawModal() {
  const presets      = [500, 1000, 5000, 'all'];
  const presetWrap   = document.getElementById('withdraw-presets');
  const amountInput  = document.getElementById('withdraw-amount');
  const methodSelect = document.getElementById('withdraw-method');
  const accountInput = document.getElementById('withdraw-account');
  const confirmBtn   = document.getElementById('withdraw-confirm-btn');

  if (presetWrap) {
    presetWrap.innerHTML = '';
    presets.forEach(val => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.textContent = val === 'all' ? 'All' : 'ETB ' + val.toLocaleString();
      btn.addEventListener('click', () => {
        const s = getState();
        if (amountInput) amountInput.value = val === 'all' ? s.balance : val;
        presetWrap.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      presetWrap.appendChild(btn);
    });
  }

  if (amountInput) {
    amountInput.addEventListener('input', () => {
      if (presetWrap) presetWrap.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('selected'));
    });
  }

  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      const s      = getState();
      const amount = parseFloat(amountInput?.value);
      const account = accountInput?.value.trim();
      const method  = methodSelect?.value;

      if (!amount || amount < 500) return toast('Minimum withdrawal is ETB 500', 'error');
      if (amount > s.balance)      return toast('Insufficient balance', 'error');
      if (!method)                 return toast('Please select withdrawal method', 'error');
      if (!account)                return toast('Please enter your account number', 'error');

      const methodLabel = methodSelect.options[methodSelect.selectedIndex].text;

      // Build withdrawal record
      const withdrawal = {
        id:          generateId(),
        userId:      s.currentUser.id,
        userName:    s.currentUser.name,
        userPhone:   s.currentUser.phone,
        amount:      amount,
        method:      method,
        methodLabel: methodLabel,
        account:     account,
        status:      'pending',   // 'pending' | 'completed'
        requestedAt: new Date().toISOString(),
        completedAt: null
      };

      // Deduct balance & persist withdrawal record
      setState(prev => ({
        ...prev,
        balance:     prev.balance - amount,
        withdrawals: [...(prev.withdrawals || []), withdrawal]
      }));

      addActivity('💸', `Withdrawal to ${methodLabel} (${account})`, amount, 'debit');
      addNotification(`⏳ Withdrawal of ${formatCurrency(amount)} to ${methodLabel} submitted — awaiting admin payment.`);

      // Notify admin by email
      notifyAdminWithdrawal(s.currentUser, withdrawal);

      if (amountInput)  amountInput.value  = '';
      if (accountInput) accountInput.value = '';
      if (methodSelect) methodSelect.value = '';
      if (presetWrap)   presetWrap.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('selected'));

      closeModal('modal-withdraw');
      renderAll();
      toast(`💸 Withdrawal submitted! Admin will process your payment shortly.`, 'success');
    });
  }
}

/* ── Open helpers ── */
function openRecharge() {
  /* Reset state on open */
  const detailBox = document.getElementById('payment-detail-box');
  if (detailBox) detailBox.classList.add('hidden');
  resetRechargeStatus();
  document.querySelectorAll('.recharge-method-card').forEach(c => c.classList.remove('selected'));
  openModal('modal-recharge');
}

function openWithdraw() {
  const s = getState();
  const balEl = document.getElementById('withdraw-balance-display');
  if (balEl) balEl.textContent = formatCurrency(s.balance);
  openModal('modal-withdraw');
}

/* ══════════════════════════════════════
   MY WITHDRAWALS MODAL
══════════════════════════════════════ */
function openMyWithdrawals() {
  renderMyWithdrawals();
  openModal('modal-my-withdrawals');
}

function renderMyWithdrawals() {
  const s = getState();
  const list = document.getElementById('my-withdrawals-list');
  if (!list) return;

  const withdrawals = (s.withdrawals || []).slice().reverse();

  if (withdrawals.length === 0) {
    list.innerHTML = `<div style="text-align:center;padding:24px;color:var(--bee-gray);font-size:13px;">No withdrawals yet.</div>`;
    return;
  }

  list.innerHTML = withdrawals.map(w => {
    const isPending   = w.status === 'pending';
    const badgeBg     = isPending ? '#FEF3C7' : '#DCFCE7';
    const badgeColor  = isPending ? '#92400E'  : '#15803D';
    const badgeText   = isPending ? '⏳ Pending' : '✅ Received';
    return `
      <div style="background:#F9FAFB;border-radius:12px;padding:14px 16px;margin-bottom:10px;
                  border-left:4px solid ${isPending ? '#F59E0B' : '#22C55E'};">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:15px;font-weight:800;color:#1A1A1A;">${formatCurrency(w.amount)}</span>
          <span style="padding:3px 10px;border-radius:9999px;font-size:11px;font-weight:700;
                       background:${badgeBg};color:${badgeColor};">${badgeText}</span>
        </div>
        <div style="font-size:12px;color:#6B7280;margin-bottom:3px;">📲 ${escapeHtml(w.methodLabel)}</div>
        <div style="font-size:12px;color:#6B7280;margin-bottom:3px;">🏦 ${escapeHtml(w.account)}</div>
        <div style="font-size:11px;color:#9CA3AF;">
          Requested: ${new Date(w.requestedAt).toLocaleString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}
          ${w.completedAt ? ` · Paid: ${new Date(w.completedAt).toLocaleString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}` : ''}
        </div>
      </div>`;
  }).join('');
}
