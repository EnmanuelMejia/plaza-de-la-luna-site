/* ═════════ Plaza de la Luna — modules.js ═════════
   Owner contact, commercial storefronts (directory + vacancies),
   business promotions (composer + admin approval + broadcast),
   resident listings marketplace (rent/sale, admin approval).
   Truth rule: NOTHING is seeded. All collections start empty and
   the public sections show honest empty states until real,
   confirmed entries are added through the portal. Demo data layer:
   collections live in the same localStorage state as the portal. */
'use strict';

function ensureModuleState() {
  if (!state.businesses) state.businesses = [];
  if (!state.vacancies) state.vacancies = [];
  if (state.vacanciesSeeded === undefined) {
    if (!state.vacancies.some(v => v.generic)) state.vacancies.push({ id: 'vac-generic', generic: true, published: true });
    state.vacanciesSeeded = true;
  }
  if (!state.promos) state.promos = [];
  if (!state.listings) state.listings = [];
}
function uid() { return 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function ownerWA(text) {
  const base = (PLAZA_CONFIG.owner && PLAZA_CONFIG.owner.whatsapp) || 'https://wa.me/18092584867';
  return base + (text ? '?text=' + encodeURIComponent(text) : '');
}
function statusPill(st) {
  const cls = st === 'approved' ? 'ok' : st === 'rejected' ? 'pend' : 'pend';
  const key = st === 'approved' ? 'prom.approved' : st === 'rejected' ? 'prom.rejected' : 'prom.pending';
  return '<span class="pill ' + cls + '">' + t(key) + '</span>';
}

/* ───────── Public renders ───────── */
function renderPublicModules() {
  ensureModuleState();
  const dir = document.getElementById('bizDirGrid');
  if (dir) {
    const items = state.businesses.filter(b => b.published && b.status === 'occupied');
    dir.innerHTML = items.length ? items.map(b =>
      '<article class="amen-card reveal in"><div><h3>' + esc(b.name) + '</h3>' +
      '<p>' + esc(b.category) + '</p>' +
      '<p class="dir-meta">' + (b.local ? t('com.local') + ' ' + esc(b.local) + ' · ' : '') +
      (b.hours ? t('com.hours') + ': ' + esc(b.hours) + '<br>' : '') +
      (b.contact ? t('com.contact') + ': ' + esc(b.contact) : '') + '</p></div></article>').join('')
      : '<p class="empty-state">' + t('com.emptyDir') + '</p>';
  }
  const vac = document.getElementById('vacGrid');
  if (vac) {
    const items = state.vacancies.filter(v => v.published);
    vac.innerHTML = items.length ? items.map(v =>
      '<article class="amen-card reveal in"><div><h3>' + (v.generic ? t('com.genericVac') : t('com.local') + ' ' + esc(v.local)) + '</h3>' +
      (v.sizeM2 ? '<p class="dir-meta">' + t('com.size') + ': ' + esc(v.sizeM2) + ' m²</p>' : '') +
      (v.rent ? '<p class="dir-price">' + t('com.rent') + ': ' + fmtMoney(+v.rent, v.currency) + '</p>' : '') +
      '<a class="btn btn-gold" target="_blank" rel="noopener" href="' +
      ownerWA(v.generic
        ? (lang === 'es' ? 'Hola, me interesa un local disponible de Plaza de la Luna' : 'Hello, I am interested in an available retail space at Plaza de la Luna')
        : (lang === 'es' ? 'Hola, me interesa el Local ' : 'Hello, I am interested in Unit ') + v.local + ' de Plaza de la Luna') +
      '">' + t('com.inquire') + '</a></div></article>').join('')
      : '<p class="empty-state">' + t('com.emptyVac') + '</p>';
  }
  const pg = document.getElementById('promoGrid');
  if (pg) {
    const today = new Date().toISOString().slice(0, 10);
    const items = state.promos.filter(pr => pr.status === 'approved' &&
      (!pr.from || pr.from <= today) && (!pr.to || pr.to >= today));
    pg.innerHTML = items.length ? items.map(pr =>
      '<article class="amen-card reveal in"><div><h3>' + esc(pr.title) + '</h3>' +
      '<p><strong>' + esc(pr.business) + '</strong></p><p>' + esc(pr.offer) + '</p>' +
      ((pr.from || pr.to) ? '<p class="dir-meta">' + t('prom.valid') + ': ' +
        (pr.from ? fmtDate(pr.from) : '…') + ' – ' + (pr.to ? fmtDate(pr.to) : '…') + '</p>' : '') +
      (pr.imgName ? '<p class="dir-meta">📎 ' + esc(pr.imgName) + '</p>' : '') +
      '</div></article>').join('')
      : '<p class="empty-state">' + t('prom.empty') + '</p>';
  }
  const lg = document.getElementById('listingGrid');
  if (lg) {
    const items = state.listings.filter(l => l.status === 'approved');
    lg.innerHTML = items.length ? items.map(l =>
      '<article class="amen-card reveal in"><div><h3>' + esc(l.unit) + ' · ' +
      (l.type === 'sale' ? t('lst.sale') : t('lst.rent')) + '</h3>' +
      '<p class="dir-price">' + fmtMoney(+l.price, l.currency) +
      (l.type === 'rent' ? ' ' + t('lst.permonth') : '') + '</p>' +
      '<p class="dir-meta">' + (l.beds ? l.beds + ' ' + t('lst.beds') + ' · ' : '') +
      (l.baths ? l.baths + ' ' + t('lst.baths') : '') + '</p>' +
      (l.desc ? '<p>' + esc(l.desc) + '</p>' : '') +
      (l.photos && l.photos.length ? '<p class="dir-meta">📎 ' + l.photos.length + ' · ' +
        l.photos.map(f => esc(f.name)).join(', ') + '</p>' : '') +
      (l.contactPref === 'show' && l.contact
        ? '<p class="dir-meta">' + t('com.contact') + ': ' + esc(l.contact) + '</p>'
        : '<button type="button" class="btn btn-teal" data-lst-inquire="1">' + t('lst.inquire') + '</button>') +
      '</div></article>').join('')
      : '<p class="empty-state">' + t('lst.empty') + '</p>';
    lg.querySelectorAll('[data-lst-inquire]').forEach(b => b.addEventListener('click', () => {
      showView('home');
      setTimeout(() => { const c = document.getElementById('contacto'); if (c) c.scrollIntoView({ behavior: 'smooth' }); }, 60);
    }));
  }
}

/* ───────── Portal: my listings + promos ───────── */
function renderMyListings() {
  const el = document.getElementById('myListings');
  if (!el) return;
  const mine = state.listings.filter(l => l.byUnit === state.unit);
  el.innerHTML = mine.slice().reverse().map(l =>
    '<li><div class="il-head"><span class="il-title">' + esc(l.unit) + ' · ' +
    (l.type === 'sale' ? t('lst.sale') : t('lst.rent')) + ' — ' + fmtMoney(+l.price, l.currency) + '</span>' +
    statusPill(l.status) + '</div>' +
    (l.desc ? '<p class="il-sub">' + esc(l.desc) + '</p>' : '') + '</li>').join('');
  const mp = document.getElementById('myPromos');
  if (mp) {
    const mineP = state.promos.filter(pr => pr.byUnit === state.unit);
    mp.innerHTML = mineP.slice().reverse().map(pr =>
      '<li><div class="il-head"><span class="il-title">' + esc(pr.title) + ' — ' + esc(pr.business) + '</span>' +
      statusPill(pr.status) + '</div><p class="il-sub">' + esc(pr.offer) + '</p></li>').join('');
  }
}
let lstPhotoMeta = [];
const lstPhotosInput = document.getElementById('lstPhotos');
if (lstPhotosInput) lstPhotosInput.addEventListener('change', () => {
  lstPhotoMeta = Array.from(lstPhotosInput.files).map(f =>
    ({ name: f.name, size: f.size, sizeLabel: fmtSize(f.size), type: f.type || 'image' }));
  document.getElementById('lstPhotoList').innerHTML = lstPhotoMeta.map(m =>
    '<li><span class="attach-icon">🖼</span><div><strong>' + esc(m.name) + '</strong><span>' +
    m.type + ' · ' + m.sizeLabel + ' · ' + (lang === 'es' ? 'original sin modificar' : 'original, unmodified') +
    '</span></div></li>').join('');
});
const listingForm = document.getElementById('listingForm');
if (listingForm) listingForm.addEventListener('submit', e => {
  e.preventDefault(); ensureModuleState();
  state.listings.push({
    id: uid(), byUnit: state.unit,
    unit: document.getElementById('lstUnit').value.trim() || state.unit,
    type: document.getElementById('lstType').value,
    price: document.getElementById('lstPrice').value,
    currency: document.getElementById('lstCurrency').value,
    beds: document.getElementById('lstBeds').value,
    baths: document.getElementById('lstBaths').value,
    desc: document.getElementById('lstDesc').value.trim(),
    photos: lstPhotoMeta.slice(),
    contactPref: document.getElementById('lstContactPref').value,
    contact: document.getElementById('lstContact').value.trim(),
    status: 'pending', at: new Date().toISOString()
  });
  lstPhotoMeta = []; saveState(); e.target.reset();
  document.getElementById('lstPhotoList').innerHTML = '';
  renderModules(); toast(t('lst.submit'));
});
const promoForm = document.getElementById('promoForm');
if (promoForm) promoForm.addEventListener('submit', e => {
  e.preventDefault(); ensureModuleState();
  const img = document.getElementById('pmImg').files[0];
  state.promos.push({
    id: uid(), byUnit: state.unit,
    business: document.getElementById('pmBiz').value.trim(),
    title: document.getElementById('pmTitle').value.trim(),
    offer: document.getElementById('pmOffer').value.trim(),
    from: document.getElementById('pmFrom').value,
    to: document.getElementById('pmTo').value,
    imgName: img ? img.name : '',
    announce: document.getElementById('pmAnnounce').checked,
    status: 'pending', at: new Date().toISOString()
  });
  saveState(); e.target.reset(); renderModules(); toast(t('prom.submit'));
});

/* ───────── Portal: commercial admin ───────── */
function renderCommercial() {
  const bl = document.getElementById('bizList');
  if (!bl) return;
  bl.innerHTML = state.businesses.slice().reverse().map(b =>
    '<li><div class="il-head"><span class="il-title">' + esc(b.name) + '</span>' +
    '<span class="pill ' + (b.status === 'occupied' ? 'ok' : 'pend') + '">' +
    (b.status === 'occupied' ? t('com.occupied') : t('com.vacant')) + '</span></div>' +
    '<p class="il-sub">' + esc(b.category || '') + (b.local ? ' · ' + t('com.local') + ' ' + esc(b.local) : '') +
    (b.published ? '' : ' · ⦸') + '</p>' +
    '<p class="il-sub"><button type="button" class="doc-dl" data-biz-edit="' + b.id + '">' + t('com.edit') + '</button> ' +
    '<button type="button" class="doc-dl" data-biz-pub="' + b.id + '">' + (b.published ? t('com.unpublish') : t('com.publish')) + '</button> ' +
    '<button type="button" class="doc-dl" data-biz-del="' + b.id + '">' + t('com.del') + '</button></p></li>').join('');
  bl.querySelectorAll('[data-biz-edit]').forEach(x => x.addEventListener('click', () => {
    const b = state.businesses.find(v => v.id === x.getAttribute('data-biz-edit')); if (!b) return;
    document.getElementById('bizId').value = b.id;
    document.getElementById('bizName').value = b.name || '';
    document.getElementById('bizCat').value = b.category || '';
    document.getElementById('bizLocal').value = b.local || '';
    document.getElementById('bizHours').value = b.hours || '';
    document.getElementById('bizContact').value = b.contact || '';
    document.getElementById('bizStatus').value = b.status || 'occupied';
    document.getElementById('bizPub').checked = !!b.published;
  }));
  bl.querySelectorAll('[data-biz-pub]').forEach(x => x.addEventListener('click', () => {
    const b = state.businesses.find(v => v.id === x.getAttribute('data-biz-pub')); if (!b) return;
    b.published = !b.published; saveState(); renderModules();
  }));
  bl.querySelectorAll('[data-biz-del]').forEach(x => x.addEventListener('click', () => {
    state.businesses = state.businesses.filter(v => v.id !== x.getAttribute('data-biz-del'));
    saveState(); renderModules();
  }));
  const vl = document.getElementById('vacList');
  vl.innerHTML = state.vacancies.slice().reverse().map(v =>
    '<li><div class="il-head"><span class="il-title">' + t('com.local') + ' ' + esc(v.local) + '</span>' +
    '<span class="pill ' + (v.published ? 'ok' : 'pend') + '">' + (v.published ? t('com.published') : '⦸') + '</span></div>' +
    '<p class="il-sub">' + (v.sizeM2 ? esc(v.sizeM2) + ' m² · ' : '') +
    (v.rent ? fmtMoney(+v.rent, v.currency) : '') + '</p>' +
    '<p class="il-sub"><button type="button" class="doc-dl" data-vac-pub="' + v.id + '">' +
    (v.published ? t('com.unpublish') : t('com.publish')) + '</button> ' +
    '<button type="button" class="doc-dl" data-vac-del="' + v.id + '">' + t('com.del') + '</button></p></li>').join('');
  vl.querySelectorAll('[data-vac-pub]').forEach(x => x.addEventListener('click', () => {
    const v = state.vacancies.find(z => z.id === x.getAttribute('data-vac-pub')); if (!v) return;
    v.published = !v.published; saveState(); renderModules();
  }));
  vl.querySelectorAll('[data-vac-del]').forEach(x => x.addEventListener('click', () => {
    state.vacancies = state.vacancies.filter(z => z.id !== x.getAttribute('data-vac-del'));
    saveState(); renderModules();
  }));
  const pq = document.getElementById('promoQueue');
  pq.innerHTML = state.promos.filter(pr => pr.status === 'pending').map(pr =>
    '<li><div class="il-head"><span class="il-title">' + esc(pr.title) + ' — ' + esc(pr.business) + '</span></div>' +
    '<p class="il-sub">' + esc(pr.offer) + '</p>' +
    '<p class="il-sub"><button type="button" class="doc-dl" data-promo-ok="' + pr.id + '">' + t('prom.approve') + '</button> ' +
    '<button type="button" class="doc-dl" data-promo-no="' + pr.id + '">' + t('prom.reject') + '</button></p></li>').join('');
  pq.querySelectorAll('[data-promo-ok]').forEach(x => x.addEventListener('click', () => decidePromo(x.getAttribute('data-promo-ok'), true)));
  pq.querySelectorAll('[data-promo-no]').forEach(x => x.addEventListener('click', () => decidePromo(x.getAttribute('data-promo-no'), false)));
  const lq = document.getElementById('listingQueue');
  lq.innerHTML = state.listings.filter(l => l.status === 'pending').map(l =>
    '<li><div class="il-head"><span class="il-title">' + esc(l.unit) + ' · ' +
    (l.type === 'sale' ? t('lst.sale') : t('lst.rent')) + ' — ' + fmtMoney(+l.price, l.currency) + '</span></div>' +
    '<p class="il-sub">' + esc(l.desc || '') + '</p>' +
    '<p class="il-sub"><button type="button" class="doc-dl" data-lst-ok="' + l.id + '">' + t('prom.approve') + '</button> ' +
    '<button type="button" class="doc-dl" data-lst-no="' + l.id + '">' + t('prom.reject') + '</button></p></li>').join('');
  lq.querySelectorAll('[data-lst-ok]').forEach(x => x.addEventListener('click', () => decideListing(x.getAttribute('data-lst-ok'), true)));
  lq.querySelectorAll('[data-lst-no]').forEach(x => x.addEventListener('click', () => decideListing(x.getAttribute('data-lst-no'), false)));
}
function decidePromo(id, ok) {
  const pr = state.promos.find(v => v.id === id); if (!pr) return;
  pr.status = ok ? 'approved' : 'rejected';
  if (ok && pr.announce) {
    state.broadcasts = state.broadcasts || [];
    state.broadcasts.push({
      subject: pr.title, body: pr.business + ' — ' + pr.offer,
      audience: t('adm.all'), channels: ['Email'],
      when: new Date().toLocaleString(lang === 'es' ? 'es-DO' : 'en-US'),
      sent: false // demo: providers not configured; honest "not sent" in the log
    });
    if (typeof renderBroadcast === 'function') renderBroadcast();
  }
  saveState(); renderModules();
}
function decideListing(id, ok) {
  const l = state.listings.find(v => v.id === id); if (!l) return;
  l.status = ok ? 'approved' : 'rejected';
  saveState(); renderModules();
}
const bizForm = document.getElementById('bizForm');
if (bizForm) bizForm.addEventListener('submit', e => {
  e.preventDefault(); ensureModuleState();
  const id = document.getElementById('bizId').value;
  const data = {
    name: document.getElementById('bizName').value.trim(),
    category: document.getElementById('bizCat').value.trim(),
    local: document.getElementById('bizLocal').value.trim(),
    hours: document.getElementById('bizHours').value.trim(),
    contact: document.getElementById('bizContact').value.trim(),
    status: document.getElementById('bizStatus').value,
    published: document.getElementById('bizPub').checked
  };
  if (id) { const b = state.businesses.find(v => v.id === id); if (b) Object.assign(b, data); }
  else state.businesses.push(Object.assign({ id: uid() }, data));
  document.getElementById('bizId').value = '';
  saveState(); e.target.reset(); document.getElementById('bizPub').checked = true;
  renderModules(); toast(t('com.save'));
});
const vacForm = document.getElementById('vacForm');
if (vacForm) vacForm.addEventListener('submit', e => {
  e.preventDefault(); ensureModuleState();
  state.vacancies.push({
    id: uid(),
    local: document.getElementById('vacLocal').value.trim(),
    sizeM2: document.getElementById('vacSize').value,
    rent: document.getElementById('vacRent').value,
    currency: document.getElementById('vacCurrency').value,
    published: document.getElementById('vacPub').checked
  });
  saveState(); e.target.reset(); document.getElementById('vacPub').checked = true;
  renderModules(); toast(t('com.vacAdd'));
});

/* ───────── Render orchestration ───────── */
function renderModules() {
  ensureModuleState();
  renderPublicModules();
  if (state.session) { renderMyListings(); renderCommercial(); }
}
document.querySelectorAll('.ptab').forEach(b =>
  b.addEventListener('click', () => setTimeout(renderModules, 40)));
['langEs', 'langEn'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('click', () => setTimeout(renderModules, 40));
});
const loginF = document.getElementById('loginForm');
if (loginF) loginF.addEventListener('submit', () => setTimeout(renderModules, 80));
ensureModuleState();
renderPublicModules();
