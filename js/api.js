// ============================================
// API CLIENT — fetch ke GAS (REST) + cache lokal
// ============================================

const sesi = { token: sessionStorage.getItem('gk_token') };
const CACHE_PREFIX = 'gk_cache_';

async function fetchDenganTimeout(url, opsi, ms = 20000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { ...opsi, signal: ctl.signal });
  } catch (err) {
    throw new Error(err.name === 'AbortError' ? 'Koneksi lambat. Coba lagi.' : 'Tidak bisa terhubung ke server.');
  } finally {
    clearTimeout(timer);
  }
}

function ambilData(json) {
  if (!json.success) {
    if (json.auth) {
      logoutLokal();
      location.hash = '#/login';
    }
    throw new Error(json.message || 'Terjadi kesalahan.');
  }
  return json.data;
}

async function panggilGet(action) {
  const res = await fetchDenganTimeout(GAS_URL + '?action=' + encodeURIComponent(action), { method: 'GET' });
  return ambilData(await res.json());
}

async function panggilPost(action, data = {}, { auth = true } = {}) {
  const res = await fetchDenganTimeout(GAS_URL, {
    method: 'POST',
    // WAJIB text/plain agar tidak memicu preflight CORS yang diblokir GAS
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: action, data: data, token: auth ? sesi.token : undefined })
  });
  return ambilData(await res.json());
}

function logoutLokal() {
  sesi.token = null;
  sessionStorage.removeItem('gk_token');
}

// Cache lokal (localStorage) untuk tampilan instan
function bacaCache(kunci) {
  try { return JSON.parse(localStorage.getItem(CACHE_PREFIX + kunci)); }
  catch { return null; }
}

function simpanCache(kunci, nilai) {
  try { localStorage.setItem(CACHE_PREFIX + kunci, JSON.stringify(nilai)); }
  catch { /* kuota penuh: abaikan */ }
}

/**
 * Stale-while-revalidate: tampilkan cache dulu (instan),
 * lalu ambil data terbaru dari server dan tampilkan ulang.
 */
function muatCepat(kunci, ambil, tampil) {
  const c = bacaCache(kunci);
  if (c !== null) tampil(c, true);
  return ambil().then(d => {
    simpanCache(kunci, d);
    tampil(d, false);
    return d;
  });
}
