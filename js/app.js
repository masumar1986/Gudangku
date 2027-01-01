// ============================================
// APP — router SPA (hash), shell admin, helper UI
// Navigasi tanpa reload halaman: hanya #app / #konten yang diganti.
// ============================================

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rupiah = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const angka = n => Number(n || 0).toLocaleString('id-ID');
const hariIni = () => {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let navSeq = 0;      // penanda navigasi terbaru; render dari navigasi lama dibuang
let toastTimer;

function toast(pesan, tipe = 'ok') {
  const t = $('#toast');
  t.textContent = pesan;
  t.className = 'toast show ' + tipe;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

function setHash(path) { location.hash = '#/' + path; }

function tulis(seq, html) {
  if (seq !== navSeq) return;
  const k = $('#konten');
  if (k) k.innerHTML = html;
}

function tulisApp(seq, html) {
  if (seq === navSeq) $('#app').innerHTML = html;
}

function errorBox(err) {
  return `<div class="card error-card" role="alert"><p>Gagal memuat: ${esc(err.message)}</p>
    <button class="btn btn-outline" onclick="navigasi()">Coba lagi</button></div>`;
}

function skeletonHTML() {
  return `<div class="skeleton-wrap" aria-busy="true" aria-label="Memuat">
    <div class="skeleton tall"></div><div class="skeleton"></div></div>`;
}

function chip(status) {
  const kelas = status === 'Habis' ? 'chip-danger' : status === 'Hampir habis' ? 'chip-warn' : 'chip-ok';
  return `<span class="chip ${kelas}">${esc(status)}</span>`;
}

function statusStok(b) {
  const s = Number(b.stok), m = Number(b.stok_min);
  if (s <= 0) return 'Habis';
  if (s <= m) return 'Hampir habis';
  return 'Aman';
}

function statCard(label, nilai, tone = '') {
  return `<div class="stat"><span class="stat-label">${esc(label)}</span>
    <strong class="stat-val ${tone}">${esc(nilai)}</strong></div>`;
}

/** Dialog generik: judul, isi form, dan handler submit. */
function bukaDialog(judul, isiHTML, onSubmit) {
  const dlg = $('#dlg');
  dlg.innerHTML = `
    <form class="dlg-body" novalidate>
      <div class="dlg-head"><h2>${esc(judul)}</h2>
        <button type="button" class="btn btn-ghost" data-tutup aria-label="Tutup">Tutup</button></div>
      ${isiHTML}
      <p class="error" data-err role="alert"></p>
      <div class="dlg-foot">
        <button type="button" class="btn btn-outline" data-tutup>Batal</button>
        <button class="btn btn-primary" type="submit">Simpan</button>
      </div>
    </form>`;
  dlg.showModal();
  $$('[data-tutup]', dlg).forEach(b => b.addEventListener('click', () => dlg.close()));
  const form = $('form', dlg);
  form.addEventListener('submit', e => {
    e.preventDefault();
    onSubmit(form, e.submitter, dlg);
  });
  return dlg;
}

function fileKeBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res({ name: file.name, mime: file.type, base64: String(r.result).split(',')[1] });
    r.onerror = () => rej(new Error('Berkas tidak bisa dibaca.'));
    r.readAsDataURL(file);
  });
}

// ============================================
// ROUTER
// ============================================

const publikRute = { '': () => viewLanding, demo: () => viewDemo, login: () => viewLogin };
// Dicari saat navigasi (bukan saat file dimuat), sehingga urutan script tidak berpengaruh
function ambilAdminRute(nama) {
  const m = {
    dashboard: viewDashboard, master: viewMaster, transaksi: viewTransaksi, kontak: viewKontak,
    crm: viewCRM, migrasi: viewMigrasi, laporan: viewLaporan, pengaturan: viewPengaturan
  };
  return m[nama];
}

function navigasi() {
  const seq = ++navSeq;
  const [a = '', b = 'dashboard', c = ''] = location.hash.replace(/^#\/?/, '').split('/');
  if (a === 'admin') {
    if (!sesi.token) { setHash('login'); return; }
    const fn = ambilAdminRute(b) || viewDashboard;
    return renderShell(ambilAdminRute(b) ? b : 'dashboard', seq, fn, c);
  }
  const fnPublik = (publikRute[a] || publikRute[''])();
  return fnPublik(seq);
}

function renderShell(aktif, seq, fn, param) {
  if (!$('#admin-shell')) {
    $('#app').innerHTML = shellHTML();
    bindShell();
  }
  $$('.nav-link').forEach(l => {
    const on = l.dataset.page === aktif;
    l.classList.toggle('aktif', on);
    if (on) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current');
  });
  $('#konten').innerHTML = skeletonHTML();
  return fn(seq, param);
}

function shellHTML() {
  const menu = [
    ['dashboard', 'Dasbor'], ['master', 'Data Master'], ['transaksi', 'Transaksi'],
    ['kontak', 'Pesan Kontak'], ['crm', 'CRM'], ['migrasi', 'Migrasi Data'],
    ['laporan', 'Laporan'], ['pengaturan', 'Pengaturan']
  ];
  return `
  <div id="admin-shell" class="shell">
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="#/">${logoMark()}<span>GUDANGKU<small>SuperAdmin</small></span></a>
      <nav aria-label="Menu admin">
        ${menu.map(([k, l]) => `<a class="nav-link" data-page="${k}" href="#/admin/${k}">${l}</a>`).join('')}
      </nav>
      <div class="sidebar-foot">
        <a href="#/">← Lihat landing page</a>
        <button class="btn btn-ghost btn-block" id="btn-logout">Keluar</button>
      </div>
    </aside>
    <div class="main">
      <header class="topbar">
        <button class="btn btn-outline menu-toggle" id="btn-menu" aria-controls="sidebar" aria-expanded="false">Menu</button>
        <span class="sync-pill">Google Sheets &amp; Drive aktif</span>
      </header>
      <main id="konten" class="konten"></main>
    </div>
  </div>`;
}

function bindShell() {
  $('#btn-logout').addEventListener('click', async () => {
    try { await panggilPost('logout'); } catch { /* sesi tetap dihapus lokal */ }
    logoutLokal();
    setHash('login');
  });
  const menuBtn = $('#btn-menu');
  menuBtn.addEventListener('click', () => {
    const open = $('#sidebar').classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $('#sidebar').addEventListener('click', e => {
    if (e.target.closest('.nav-link')) $('#sidebar').classList.remove('open');
  });
}

function logoMark() {
  return '<span class="logo-mark" aria-hidden="true">G</span>';
}

// Gulir halus untuk tautan di dalam landing page (tanpa mengubah hash)
document.addEventListener('click', e => {
  const a = e.target.closest('[data-scroll]');
  if (!a) return;
  e.preventDefault();
  const el = document.getElementById(a.dataset.scroll);
  if (el) el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
});

window.addEventListener('hashchange', navigasi);
document.addEventListener('DOMContentLoaded', navigasi);
