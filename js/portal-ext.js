/* ═════════ Plaza de la Luna — portal-ext.js ═════════
   Extended portal modules: processor selector + bank transfers,
   account statement (ledger), resident profile, registration,
   admin broadcast messaging, maintenance media uploads.
   Depends on config.js, payments.js, app.js (loaded before).     */
'use strict';

/* ───────── Checkout: processor selector + bank transfers ───────── */
function renderProcessors() {
  const sel = document.getElementById('payProcessor');
  if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = Payments.list().map(p =>
    '<option value="' + p.key + '">' + (p.label[lang] || p.label.es) +
    (p.live ? ' ●' : '') + '</option>').join('');
  if (cur) sel.value = cur;
  updateProcessorNote();
  document.getElementById('bankList').innerHTML = PLAZA_CONFIG.bankTransfers.map(b =>
    '<div class="bank-row"><strong>' + b.bank + '</strong><span>' + b.accountName + '</span>' +
    '<span>' + b.accountType + ' · ' + (lang === 'es' ? 'Cuenta' : 'Account') + ': ' + b.accountNumber +
    ' · RNC: ' + b.rnc + '</span></div>').join('');
}
function updateProcessorNote() {
  const sel = document.getElementById('payProcessor');
  const note = document.getElementById('processorNote');
  if (!sel || !note) return;
  const live = processorIsLive(sel.value);
  note.textContent = live ? '● ' + t('pay.liveBadge') : '● ' + t('pay.demoBadge');
  note.style.color = live ? 'var(--ok)' : '#8A6414';
}
document.getElementById('payProcessor').addEventListener('change', updateProcessorNote);

/* ───────── Statement (full ledger) ───────── */
function conceptLabel(c) {
  return c === 'dues' ? t('stmt.dues') : c === 'latefee' ? t('stmt.latefee') : t('stmt.paymentLbl');
}
function renderStatement() {
  const el = document.getElementById('stmtBody');
  if (!el) return;
  document.getElementById('stmtBalance').textContent = fmtDOP(Ledger.balance(state));
  document.getElementById('stmtUnit').textContent = state.unit + ' — ' + state.owner;
  el.innerHTML = Ledger.entries(state).slice().reverse().map(e =>
    '<tr><td>' + fmtDate(e.date) + '</td><td>' + conceptLabel(e.concept) +
    (e.processor && e.concept === 'payment' ? ' · ' + e.processor : '') + '</td>' +
    '<td class="num">' + (e.charge ? fmtDOP(e.charge) : '—') + '</td>' +
    '<td class="num">' + (e.payment ? fmtDOP(e.payment) : '—') + '</td>' +
    '<td class="num">' + fmtDOP(e.balance) + '</td>' +
    '<td>' + (e.ref ? '<button type="button" class="doc-dl" data-stmt-receipt="' + e.ref + '">⬇</button>' : '') +
    '</td></tr>').join('');
  document.querySelectorAll('[data-stmt-receipt]').forEach(b => b.addEventListener('click', () => {
    const pay = state.payments.find(p => p.ref === b.getAttribute('data-stmt-receipt'));
    downloadReceipt(pay);
  }));
}
document.getElementById('stmtDownload').addEventListener('click', () => {
  const L = lang === 'es';
  const lines = [
    'PLAZA DE LA LUNA — ' + (L ? 'ESTADO DE CUENTA' : 'ACCOUNT STATEMENT'),
    (L ? 'Unidad' : 'Unit') + ': ' + state.unit + ' — ' + state.owner,
    (L ? 'Generado' : 'Generated') + ': ' + new Date().toISOString().slice(0, 10),
    '────────────────────────────────────────',
    ...(Ledger.entries(state).map(e =>
      e.date + '  ' + conceptLabel(e.concept).padEnd(30, ' ') +
      (e.charge ? ('+' + fmtDOP(e.charge)).padStart(14, ' ') : ''.padStart(14, ' ')) +
      (e.payment ? ('-' + fmtDOP(e.payment)).padStart(14, ' ') : ''.padStart(14, ' ')) +
      fmtDOP(e.balance).padStart(14, ' '))),
    '────────────────────────────────────────',
    (L ? 'Balance actual' : 'Current balance') + ': ' + fmtDOP(Ledger.balance(state))
  ].join('\n');
  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Estado_de_cuenta_' + state.unit + '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
});

/* ───────── Profile ───────── */
const PF = ['owner', 'coOwner', 'tenant', 'phone', 'v1', 'v2', 'emName', 'emPhone'];
const PF_ID = { owner: 'pfOwner', coOwner: 'pfCoOwner', tenant: 'pfTenant', phone: 'pfPhone', v1: 'pfV1', v2: 'pfV2', emName: 'pfEmName', emPhone: 'pfEmPhone' };
function renderProfile() {
  if (!state.profile) return;
  PF.forEach(k => { document.getElementById(PF_ID[k]).value = state.profile[k] || ''; });
  document.getElementById('pfPrefEmail').checked = !!state.profile.prefs.email;
  document.getElementById('pfPrefSms').checked = !!state.profile.prefs.sms;
  document.getElementById('pfPrefPaper').checked = !!state.profile.prefs.paper;
  document.getElementById('profUnitLbl').textContent = state.unit;
}
document.getElementById('profileForm').addEventListener('submit', e => {
  e.preventDefault();
  PF.forEach(k => state.profile[k] = document.getElementById(PF_ID[k]).value.trim());
  state.profile.prefs = {
    email: document.getElementById('pfPrefEmail').checked,
    sms: document.getElementById('pfPrefSms').checked,
    paper: document.getElementById('pfPrefPaper').checked
  };
  if (state.profile.owner) state.owner = state.profile.owner;
  saveState();
  renderPortal();
  toast(t('prof.saved'));
});

/* ───────── Registration ───────── */
document.getElementById('toggleRegister').addEventListener('click', () => {
  const f = document.getElementById('registerForm');
  f.hidden = !f.hidden;
});
document.getElementById('registerForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const unit = document.getElementById('regUnit').value.trim().toUpperCase();
  const email = document.getElementById('regEmail').value.trim();
  const role = document.getElementById('regRole').value;
  state.accounts.push({ name, unit, email, role, at: new Date().toISOString() });
  state.unit = unit;
  state.owner = name;
  if (!state.profile) state.profile = seedState().profile;
  state.profile.owner = role === 'owner' ? name : state.profile.owner;
  if (role === 'tenant') state.profile.tenant = name;
  state.session = { email, at: Date.now(), registered: true };
  saveState();
  showView('portal');
  renderPortal();
  renderExtended();
  toast(t('toast.login'));
});

/* ───────── Broadcast messaging (admin) ───────── */
function renderBroadcast() {
  const eLive = messagingIsLive('email'), sLive = messagingIsLive('sms');
  document.getElementById('providerStatus').textContent =
    t('adm.providers')
      .replace('{e}', eLive ? t('adm.configured') : t('adm.notconfigured'))
      .replace('{s}', sLive ? t('adm.configured') : t('adm.notconfigured')) +
    (PLAZA_CONFIG.demoMode ? ' · demoMode' : '');
  document.getElementById('broadcastLog').innerHTML = (state.broadcasts || []).slice().reverse().map(b =>
    '<li><div class="il-head"><span class="il-title">' + b.subject + '</span>' +
    '<span class="pill ' + (b.sent ? 'ok' : 'pend') + '">' + (b.sent ? t('adm.sent') : t('adm.notsent')) + '</span></div>' +
    '<p class="il-sub">' + b.when + ' · ' + b.audience + ' · ' + b.channels.join(' + ') + '</p>' +
    '<p class="il-sub">' + b.body + '</p></li>').join('');
}
document.getElementById('broadcastForm').addEventListener('submit', e => {
  e.preventDefault();
  const channels = [];
  if (document.getElementById('bcEmail').checked) channels.push('Email');
  if (document.getElementById('bcSms').checked) channels.push('SMS');
  if (!channels.length) channels.push('Email');
  const audSel = document.getElementById('bcAudience');
  const aud = audSel.options[audSel.selectedIndex].text +
    (document.getElementById('bcAudDetail').value.trim() ? ' · ' + document.getElementById('bcAudDetail').value.trim() : '');
  const anyLive = channels.some(c => messagingIsLive(c.toLowerCase()));
  state.broadcasts.push({
    subject: document.getElementById('bcSubject').value.trim(),
    body: document.getElementById('bcBody').value.trim(),
    audience: aud, channels,
    when: new Date().toLocaleString(lang === 'es' ? 'es-DO' : 'en-US'),
    sent: anyLive // honest: only "sent" when a provider is actually configured live
  });
  saveState();
  e.target.reset();
  document.getElementById('bcEmail').checked = true;
  renderBroadcast();
  toast(t('adm.toast'));
});

/* ───────── Maintenance media uploads ─────────
   Originals are NEVER modified: we keep the File object untouched,
   show a preview from an object URL, and persist only metadata
   (name/size/type) in the demo state. Production uploads the
   original byte-for-byte to PLAZA_CONFIG.storage.               */
let pendingFiles = [];
const drop = document.getElementById('maintDrop');
const fileInput = document.getElementById('maintFiles');
drop.addEventListener('click', () => fileInput.click());
['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('drag'); }));
['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('drag'); }));
drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));
fileInput.addEventListener('change', () => addFiles(fileInput.files));

function fmtSize(bytes) {
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB';
  if (bytes >= 1024) return (bytes / 1024).toFixed(0) + ' KB';
  return bytes + ' B';
}
function addFiles(list) {
  Array.from(list).forEach(f => {
    pendingFiles.push({
      file: f, url: URL.createObjectURL(f),
      meta: { name: f.name, size: f.size, sizeLabel: fmtSize(f.size), type: f.type || 'archivo', lastModified: f.lastModified }
    });
  });
  renderAttachList();
}
function renderAttachList() {
  document.getElementById('maintAttachList').innerHTML = pendingFiles.map((p, i) => {
    const isImg = p.meta.type.startsWith('image/');
    const isVid = p.meta.type.startsWith('video/');
    const thumb = isImg ? '<img src="' + p.url + '" alt="">'
      : isVid ? '<video src="' + p.url + '" muted preload="metadata"></video>'
      : '<span class="attach-icon">▤</span>';
    return '<li>' + thumb + '<div><strong>' + p.meta.name + '</strong>' +
      '<span>' + p.meta.type + ' · ' + p.meta.sizeLabel + ' · ' +
      (lang === 'es' ? 'original sin modificar' : 'original, unmodified') + '</span></div>' +
      '<button type="button" class="attach-x" data-attach-x="' + i + '" aria-label="Quitar">×</button></li>';
  }).join('');
  document.querySelectorAll('[data-attach-x]').forEach(b => b.addEventListener('click', () => {
    const i = +b.getAttribute('data-attach-x');
    URL.revokeObjectURL(pendingFiles[i].url);
    pendingFiles.splice(i, 1);
    renderAttachList();
  }));
}
/* app.js's maintenance submit listener was registered first, so the
   request already exists when this runs: attach the file metadata. */
document.getElementById('maintForm').addEventListener('submit', () => {
  if (!pendingFiles.length) return;
  const last = state.requests[state.requests.length - 1];
  if (last) {
    last.files = pendingFiles.map(p => p.meta);
    saveState();
  }
  pendingFiles = [];
  renderAttachList();
  decorateRequestFiles();
});
function decorateRequestFiles() {
  const items = document.querySelectorAll('#maintList li');
  const reqs = state.requests.slice().reverse();
  items.forEach((li, i) => {
    if (li.dataset.filesDone) return;
    const r = reqs[i];
    if (r && r.files && r.files.length) {
      li.dataset.filesDone = '1';
      const d = document.createElement('p');
      d.className = 'il-sub';
      d.textContent = '📎 ' + r.files.length + ' ' + t('maint.files') + ': ' +
        r.files.map(f => f.name + ' (' + f.sizeLabel + ')').join(', ');
      li.appendChild(d);
    }
  });
}

/* ───────── Extended render hook ───────── */
function renderExtended() {
  if (!state.session) return;
  renderProcessors();
  renderStatement();
  renderProfile();
  renderBroadcast();
  decorateRequestFiles();
}
document.querySelectorAll('.ptab').forEach(b =>
  b.addEventListener('click', () => setTimeout(renderExtended, 30)));
document.querySelectorAll('[data-goto-tab]').forEach(b =>
  b.addEventListener('click', () => setTimeout(renderExtended, 30)));
['langEs', 'langEn'].forEach(id =>
  document.getElementById(id).addEventListener('click', () => setTimeout(renderExtended, 30)));
const _openPortal = openPortal;
openPortal = function () { _openPortal(); setTimeout(renderExtended, 30); };
/* app.js's login listener runs first (registered earlier); this one
   then renders the extended modules on the dashboard landing. */
document.getElementById('loginForm').addEventListener('submit', () =>
  setTimeout(renderExtended, 60));
renderExtended();
