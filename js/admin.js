// ============================================
// ADMIN — halaman SuperAdmin
// ============================================

const FIELD_KONTAK = [
  { k: 'nama', l: 'Nama', req: true, wide: true },
  { k: 'kontak', l: 'Kontak / WhatsApp', type: 'tel' },
  { k: 'alamat', l: 'Alamat', wide: true, area: true }
];

const UI_ENTITAS = {
  barang: {
    label: 'Barang',
    fields: [
      { k: 'kode_sku', l: 'Kode SKU / barcode', req: true },
      { k: 'nama', l: 'Nama barang', req: true, wide: true },
      { k: 'kategori', l: 'Kategori' },
      { k: 'satuan', l: 'Satuan (Sak, Batang, Pcs, dst.)' },
      { k: 'stok', l: 'Stok awal', type: 'number', hanyaBaru: true },
      { k: 'stok_min', l: 'Stok minimum', type: 'number' },
      { k: 'harga', l: 'Harga satuan (Rp)', type: 'number' }
    ]
  },
  supplier: { label: 'Supplier', fields: FIELD_KONTAK },
  pelanggan: { label: 'Pelanggan', fields: FIELD_KONTAK }
};

const STATUS_KONTAK = ['Baru', 'Dihubungi', 'Masuk CRM', 'Selesai'];
const TAHAP_CRM = ['Baru', 'Dihubungi', 'Demo', 'Negosiasi', 'Menang', 'Kalah'];
const JENIS_INTERAKSI = ['WA', 'Telepon', 'Email', 'Kunjungan', 'Demo'];
const MIGRASI_TEMPLATE = {
  barang: 'kode_sku,nama,kategori,satuan,stok,stok_min,harga',
  supplier: 'nama,kontak,alamat',
  pelanggan: 'nama,kontak,alamat'
};

let chartRef = null;
let chartKategori = null;
const pustaka = {};
const URL_XLSX = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
const URL_JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
const URL_AUTOTABLE = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js';

/** Muat pustaka hanya saat dibutuhkan, agar halaman lain tetap ringan. */
function muatScript(url) {
  if (!pustaka[url]) {
    pustaka[url] = new Promise((res, rej) => {
      const el = document.createElement('script');
      el.src = url;
      el.onload = res;
      el.onerror = () => { delete pustaka[url]; el.remove(); rej(new Error('Gagal memuat pustaka. Periksa koneksi internet.')); };
      document.head.appendChild(el);
    });
  }
  return pustaka[url];
}
let masterData = {};

/** Grafik batang masuk vs keluar (Chart.js dari CDN, dengan fallback bila gagal dimuat) */
function gambarGrafik(el, seri, tipe = 'bar') {
  if (!el) return;
  if (typeof Chart === 'undefined') {
    el.insertAdjacentHTML('afterend', '<p class="muted small">Grafik butuh koneksi internet untuk memuat Chart.js.</p>');
    el.remove();
    return;
  }
  if (chartRef) chartRef.destroy();
  chartRef = new Chart(el, {
    type: tipe,
    data: {
      labels: seri.map(s => s.label),
      datasets: [
        { label: 'Barang masuk', data: seri.map(s => s.masuk), backgroundColor: '#186A2E', borderColor: '#186A2E', borderRadius: 6, tension: 0.3, pointRadius: 4 },
        { label: 'Barang keluar', data: seri.map(s => s.keluar), backgroundColor: warnaKeluar(), borderColor: warnaKeluar(), borderRadius: 6, tension: 0.3, pointRadius: 4 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: reduceMotion() ? false : { duration: 220 },
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

function warnaKeluar() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? '#7C9CCB' : '#0B1A2B';
}

function gambarDonat(el, kategori) {
  if (chartKategori) { chartKategori.destroy(); chartKategori = null; }
  if (!el || typeof Chart === 'undefined' || !kategori.length) return;
  const total = kategori.reduce((s, k) => s + k.nilai, 0);
  const data = kategori.slice(0, 7);
  const sisa = kategori.slice(7).reduce((s, k) => s + k.nilai, 0);
  if (sisa > 0) data.push({ nama: 'Kategori lainnya', nilai: sisa });
  const persen = v => (v / total * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%';

  chartKategori = new Chart(el, {
    type: 'doughnut',
    data: {
      labels: data.map(k => k.nama + ' (' + persen(k.nilai) + ')'),
      datasets: [{
        data: data.map(k => k.nilai),
        backgroundColor: ['#186A2E', '#2E5B8A', '#B45309', '#6EBC76', '#7C3AED', '#BA1A1A', '#0F766E', '#94A3B8']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      animation: reduceMotion() ? false : { duration: 220 },
      plugins: {
        legend: { position: 'bottom' },
        tooltip: { callbacks: { label: c => ' ' + rupiah(c.raw) + ' · ' + persen(c.raw) } }
      }
    }
  });
}

// ============================================
// DASBOR
// ============================================

async function viewDashboard(seq) {
  const tampil = (d, sementara) => {
    if (seq !== navSeq) return;
    tulis(seq, dashboardHTML(d, sementara));
    gambarGrafik($('#grafik'), d.seri, 'line');
    gambarDonat($('#donat'), d.kategori || []);
  };
  try {
    await muatCepat('dashboard_v2', () => panggilPost('dashboard'), tampil);
  } catch (err) {
    tulis(seq, errorBox(err));
  }
}

function dashboardHTML(d, sementara) {
  const daftar = d.daftarMenipis.length
    ? `<ul class="list">${d.daftarMenipis.map(b => `
        <li><div><strong>${esc(b.nama)}</strong>
          <span class="muted small">Sisa ${angka(b.stok)} ${esc(b.satuan)} · minimum ${angka(b.stok_min)}</span></div>
          ${chip(statusStok(b))}</li>`).join('')}</ul>`
    : '<p class="muted">Semua stok aman.</p>';

  const lama = d.totalAset === undefined;
  const uang = n => (lama ? '–' : rupiah(n));

  return `
  <div class="page-head">
    <div><h1>Dasbor administrasi gudang</h1>
    <p class="muted">Ringkasan nilai aset, arus barang, dan daftar stok yang perlu dipesan ulang.</p></div>
  </div>
  ${lama ? '<div class="notice">Backend belum diperbarui. Ganti Kode.gs lalu deploy versi baru agar nilai aset tampil.</div>' : ''}
  <div class="stats stats-uang">
    ${statCard('Jumlah total aset', uang(d.totalAset))}
    ${statCard('Stok menipis / habis', angka(d.jumlahMenipis), 'danger')}
    ${statCard('Nilai aset masuk bulan ini', uang(d.nilaiMasuk), 'ok')}
    ${statCard('Nilai aset keluar bulan ini', uang(d.nilaiKeluar))}
  </div>
  <div class="grid-2">
    <section class="card">
      <h2>Grafik barang masuk &amp; keluar</h2>
      <p class="muted small">Jumlah unit, 6 bulan terakhir</p>
      <div class="chart-box"><canvas id="grafik" role="img" aria-label="Grafik garis barang masuk dan keluar 6 bulan terakhir"></canvas></div>
    </section>
    <section class="card">
      <h2>Nilai aset per kategori</h2>
      <p class="muted small">Persentase dari total nilai aset</p>
      ${(d.kategori || []).length
        ? '<div class="chart-box"><canvas id="donat" role="img" aria-label="Diagram donat persentase nilai aset per kategori"></canvas></div>'
        : '<p class="muted">Belum ada nilai aset. Isi stok dan harga satuan di Data Master.</p>'}
    </section>
  </div>
  <section class="card">
    <div class="row between"><h2>Daftar stok menipis</h2><a href="#/admin/transaksi/masuk">Catat masuk →</a></div>
    ${daftar}
    <p class="muted small">Notifikasi email dikirim maksimal 1x sehari.</p>
  </section>
  ${sementara ? '<p class="muted small">Menampilkan data terakhir, sedang diperbarui…</p>' : ''}`;
}

// ============================================
// DATA MASTER (barang, supplier, pelanggan)
// ============================================

function statusFromRow(b) { return statusStok(b); }

async function viewMaster(seq, entitas) {
  entitas = UI_ENTITAS[entitas] ? entitas : 'barang';
  const tampil = (rows) => {
    if (seq !== navSeq) return;
    masterData[entitas] = rows;
    const tb = $('#tbody');
    if (!tb || tb.dataset.entitas !== entitas) {
      tulis(seq, masterShell(entitas));
      bindMaster(seq, entitas);
    }
    redrawMaster(seq, entitas);
  };
  try {
    await muatCepat('master_' + entitas, () => panggilPost('listMaster', { entitas: entitas }), tampil);
  } catch (err) {
    tulis(seq, errorBox(err));
  }
}

function masterShell(entitas) {
  const tabs = Object.keys(UI_ENTITAS).map(k =>
    `<a class="tab ${k === entitas ? 'aktif' : ''}" href="#/admin/master/${k}" ${k === entitas ? 'aria-current="page"' : ''}>${UI_ENTITAS[k].label}</a>`).join('');
  const head = entitas === 'barang'
    ? '<th>Kode SKU</th><th>Nama barang</th><th>Kategori</th><th class="num">Stok</th><th class="num">Min.</th><th class="num">Harga</th><th>Status</th><th>Aksi</th>'
    : '<th>Nama</th><th>Kontak</th><th>Alamat</th><th>Aksi</th>';
  return `
  <div class="page-head">
    <div><h1>Data master</h1><p class="muted">Kelola data barang, supplier, dan pelanggan. Stok berubah lewat menu Transaksi.</p></div>
    <button class="btn btn-primary" id="btn-tambah">+ Tambah ${UI_ENTITAS[entitas].label}</button>
  </div>
  <div class="toolbar">
    <nav class="tabs" aria-label="Jenis data">${tabs}</nav>
    <label class="search"><span class="sr-only">Cari data</span>
      <input id="cari" type="search" placeholder="Cari nama, kode SKU, atau kontak…"></label>
    ${entitas === 'barang' ? '<label>Kategori<select id="f-kategori"><option value="">Semua kategori</option></select></label>' : ''}
  </div>
  <p class="muted small" id="jumlah-master"></p>
  <div class="table-wrap"><table>
    <thead><tr>${head}</tr></thead>
    <tbody id="tbody" data-entitas="${entitas}"></tbody>
  </table></div>`;
}

function redrawMaster(seq, entitas) {
  if (seq !== navSeq) return;
  const tb = $('#tbody');
  if (!tb) return;
  const q = ($('#cari')?.value || '').toLowerCase().trim();
  const kat = isiOpsiKategori(entitas);
  const rows = (masterData[entitas] || []).filter(r =>
    (!kat || String(r.kategori || '').trim() === kat) &&
    (!q || `${r.nama} ${r.kode_sku || ''} ${r.kontak || ''}`.toLowerCase().includes(q)));
  tb.innerHTML = masterBaris(entitas, rows);
  $('#jumlah-master').textContent = rows.length + ' data';
}

/** Segarkan pilihan kategori sesuai data, lalu kembalikan pilihan aktif. */
function isiOpsiKategori(entitas) {
  const sel = $('#f-kategori');
  if (!sel) return '';
  const aktif = sel.value;
  const daftar = [...new Set((masterData[entitas] || []).map(r => String(r.kategori || '').trim()).filter(Boolean))].sort();
  sel.innerHTML = '<option value="">Semua kategori</option>' + daftar.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
  sel.value = daftar.includes(aktif) ? aktif : '';
  return sel.value;
}

function masterBaris(entitas, rows) {
  if (!rows.length) return '<tr><td colspan="8" class="empty">Belum ada data. Tekan “Tambah” untuk mulai.</td></tr>';
  const aksi = r => `<td class="aksi"><button class="link" data-ubah="${esc(r.id)}">Ubah</button>
    <button class="link danger" data-hapus="${esc(r.id)}">Hapus</button></td>`;
  if (entitas === 'barang') {
    return rows.map(b => `<tr>
      <td class="mono">${esc(b.kode_sku)}</td><td><strong>${esc(b.nama)}</strong></td><td>${esc(b.kategori)}</td>
      <td class="num">${angka(b.stok)} ${esc(b.satuan)}</td><td class="num">${angka(b.stok_min)}</td>
      <td class="num">${rupiah(b.harga)}</td><td>${chip(statusFromRow(b))}</td>${aksi(b)}</tr>`).join('');
  }
  return rows.map(r => `<tr><td><strong>${esc(r.nama)}</strong></td><td>${esc(r.kontak)}</td><td>${esc(r.alamat)}</td>${aksi(r)}</tr>`).join('');
}

function bindMaster(seq, entitas) {
  $('#cari').addEventListener('input', () => redrawMaster(seq, entitas));
  $('#f-kategori')?.addEventListener('change', () => redrawMaster(seq, entitas));
  $('#btn-tambah').addEventListener('click', () => openFormMaster(seq, entitas, null));
  $('#tbody').addEventListener('click', e => {
    const u = e.target.closest('[data-ubah]');
    const h = e.target.closest('[data-hapus]');
    if (u) openFormMaster(seq, entitas, (masterData[entitas] || []).find(x => x.id === u.dataset.ubah));
    if (h) hapusMaster(seq, entitas, h.dataset.hapus);
  });
}

function fieldHTML(f, rec) {
  const nilai = rec && rec[f.k] !== undefined ? rec[f.k] : '';
  const nonaktif = f.hanyaBaru && rec ? 'disabled' : '';
  const hint = f.hanyaBaru && rec ? '<small class="muted">Stok berubah lewat transaksi.</small>' : '';
  const input = f.area
    ? `<textarea id="f-${f.k}" rows="2">${esc(nilai)}</textarea>`
    : `<input id="f-${f.k}" type="${f.type || 'text'}" value="${esc(nilai)}" ${f.type === 'number' ? 'min="0" step="any"' : ''} ${nonaktif}>`;
  return `<label class="${f.wide ? 'wide' : ''}">${esc(f.l)}${f.req ? ' <span class="req" aria-hidden="true">*</span>' : ''}${input}${hint}</label>`;
}

function openFormMaster(seq, entitas, rec) {
  const cfg = UI_ENTITAS[entitas];
  const dlg = bukaDialog(`${rec ? 'Ubah' : 'Tambah'} ${cfg.label}`,
    `<div class="form-grid">${cfg.fields.map(f => fieldHTML(f, rec)).join('')}</div>`,
    async (form, btn, el) => {
      const data = {};
      cfg.fields.forEach(f => {
        const inp = $('#f-' + f.k, form);
        if (!inp || inp.disabled) return;
        data[f.k] = f.type === 'number' ? Number(inp.value || 0) : inp.value.trim();
      });
      if (!data.nama || (entitas === 'barang' && !data.kode_sku)) {
        $('[data-err]', form).textContent = 'Lengkapi kolom yang bertanda *.';
        return;
      }
      if (rec) data.id = rec.id;

      // Optimistic: tampilkan langsung, sinkron ke server di belakang
      const tmpId = rec ? rec.id : 'tmp-' + Date.now();
      const temp = { ...(rec || {}), ...data, id: tmpId };
      const backup = (masterData[entitas] || []).slice();
      masterData[entitas] = rec
        ? backup.map(x => (x.id === rec.id ? temp : x))
        : [temp, ...backup];
      redrawMaster(seq, entitas);
      el.close();

      try {
        const saved = await panggilPost('simpanMaster', { entitas: entitas, record: data });
        masterData[entitas] = masterData[entitas].map(x => (x.id === tmpId ? saved : x));
        simpanCache('master_' + entitas, masterData[entitas]);
        redrawMaster(seq, entitas);
        toast('Data tersimpan.');
      } catch (err) {
        masterData[entitas] = backup;
        redrawMaster(seq, entitas);
        toast(err.message, 'error');
      }
    });
  return dlg;
}

async function hapusMaster(seq, entitas, id) {
  if (!confirm('Hapus data ini? Riwayat transaksi yang sudah ada tetap tersimpan.')) return;
  const backup = masterData[entitas] || [];
  masterData[entitas] = backup.filter(x => x.id !== id);
  redrawMaster(seq, entitas);
  try {
    await panggilPost('hapusMaster', { entitas: entitas, id: id });
    simpanCache('master_' + entitas, masterData[entitas]);
    toast('Data dihapus.');
  } catch (err) {
    masterData[entitas] = backup;
    redrawMaster(seq, entitas);
    toast(err.message, 'error');
  }
}

// ============================================
// TRANSAKSI — barang masuk & keluar
// ============================================

async function viewTransaksi(seq, jenis) {
  jenis = jenis === 'keluar' ? 'keluar' : 'masuk';
  const partnerKey = jenis === 'masuk' ? 'supplier' : 'pelanggan';
  const cache = {
    barang: bacaCache('master_barang') || [],
    partner: bacaCache('master_' + partnerKey) || [],
    trx: bacaCache('trx_' + jenis) || []
  };
  const render = () => {
    if (seq !== navSeq) return;
    tulis(seq, transaksiHTML(jenis, cache));
    bindTransaksi(seq, jenis, cache);
  };
  render();

  try {
    const [b, p, t] = await Promise.all([
      panggilPost('listMaster', { entitas: 'barang' }),
      panggilPost('listMaster', { entitas: partnerKey }),
      panggilPost('listTransaksi', { jenis: jenis })
    ]);
    if (seq !== navSeq) return;
    Object.assign(cache, { barang: b, partner: p, trx: t });
    simpanCache('master_barang', b);
    simpanCache('master_' + partnerKey, p);
    simpanCache('trx_' + jenis, t);
    if ($('#form-trx')) renderRecent(cache, jenis);
    else render();
  } catch (err) {
    toast(err.message, 'error');
  }
}

function transaksiHTML(jenis, cache) {
  const partnerLabel = jenis === 'masuk' ? 'Supplier' : 'Pelanggan';
  const opsiBarang = cache.barang.map(b =>
    `<option value="${esc(b.id)}" data-kode="${esc(b.kode_sku)}">${esc(b.nama)} (stok ${angka(b.stok)})</option>`).join('');
  const opsiPartner = `<option value="">— tidak dipilih —</option>` + cache.partner.map(p =>
    `<option value="${esc(p.id)}">${esc(p.nama)}</option>`).join('');
  return `
  <div class="page-head">
    <div><h1>Transaksi barang</h1>
    <p class="muted">Catat arus barang beserta unggahan surat jalan atau bukti terima ke Google Drive.</p></div>
  </div>
  <div class="grid-2 trx-grid">
    <section class="card">
      <nav class="tabs" aria-label="Jenis transaksi">
        <a class="tab ${jenis === 'masuk' ? 'aktif' : ''}" href="#/admin/transaksi/masuk">Barang masuk</a>
        <a class="tab ${jenis === 'keluar' ? 'aktif' : ''}" href="#/admin/transaksi/keluar">Barang keluar</a>
      </nav>
      <form id="form-trx" class="stack" novalidate>
        <label>Scan barcode / SKU
          <input id="scan" type="text" placeholder="Arahkan scanner lalu tekan Enter, atau ketik kode" autocomplete="off"></label>
        <label>Barang<select id="t-barang">${opsiBarang}</select></label>
        <p class="info-barang muted small" id="info-barang" aria-live="polite"></p>
        <div class="form-grid">
          <label>Jumlah<input id="t-jumlah" type="number" min="1" step="1" value="1"></label>
          <label>Tanggal<input id="t-tanggal" type="date" value="${hariIni()}"></label>
        </div>
        <label>${partnerLabel}<select id="t-partner">${opsiPartner}</select></label>
        <label>Surat jalan / bukti terima <span class="muted small">(JPG, PNG, PDF, maks 5 MB)</span>
          <input id="t-berkas" type="file" accept="image/jpeg,image/png,application/pdf"></label>
        <p class="error" id="t-err" role="alert"></p>
        <button class="btn btn-primary btn-block" type="submit">Simpan &amp; perbarui stok</button>
      </form>
    </section>
    <section class="card">
      <h2>Riwayat transaksi terbaru</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Tanggal</th><th>Barang</th><th class="num">Jumlah</th><th>${partnerLabel}</th><th>Berkas</th><th>Aksi</th></tr></thead>
        <tbody id="recent"></tbody>
      </table></div>
    </section>
  </div>`;
}

function renderRecent(cache, jenis) {
  const tb = $('#recent');
  if (!tb) return;
  const partnerKey = jenis === 'masuk' ? 'supplier_id' : 'pelanggan_id';
  // Terbaru di atas (baris yang sedang disimpan dianggap paling baru)
  const urut = r => (String(r.id).startsWith('tmp-') ? '9999' : String(r.dibuat || r.tanggal).replace('T', ' '));
  const rows = cache.trx.slice().sort((a, b) => urut(b).localeCompare(urut(a))).slice(0, 20);
  tb.innerHTML = rows.length ? rows.map(r => {
    const pihak = cache.partner.find(p => p.id === r[partnerKey]);
    const berkas = r.link_berkas ? `<a href="${esc(r.link_berkas)}" target="_blank" rel="noopener">Lihat</a>` : '–';
    return `<tr${String(r.id).startsWith('tmp-') ? ' class="pending"' : ''}>
      <td>${esc(String(r.tanggal).slice(0, 10))}</td><td>${esc(r.nama_barang)}</td>
      <td class="num">${jenis === 'masuk' ? '+' : '−'}${angka(r.jumlah)}</td>
      <td>${esc(pihak ? pihak.nama : '–')}</td><td>${berkas}</td>
      <td class="aksi">${String(r.id).startsWith('tmp-') ? '–' : `<button type="button" class="link" data-trx-ubah="${esc(r.id)}">Ubah</button>
        <button type="button" class="link danger" data-trx-hapus="${esc(r.id)}">Hapus</button>`}</td></tr>`;
  }).join('') : '<tr><td colspan="6" class="empty">Belum ada transaksi.</td></tr>';

  const sel = $('#t-barang');
  if (sel) {
    const terpilih = sel.value;
    sel.innerHTML = cache.barang.map(b =>
      `<option value="${esc(b.id)}" data-kode="${esc(b.kode_sku)}">${esc(b.nama)} (stok ${angka(b.stok)})</option>`).join('');
    if (terpilih) sel.value = terpilih;
    updateInfoBarang(cache);
  }
}

function updateInfoBarang(cache) {
  const sel = $('#t-barang');
  const b = cache.barang.find(x => x.id === (sel && sel.value));
  const info = $('#info-barang');
  if (info) info.textContent = b ? `Kode ${b.kode_sku} · stok saat ini ${angka(b.stok)} ${b.satuan || ''} · minimum ${angka(b.stok_min)}` : '';
}

function bindTransaksi(seq, jenis, cache) {
  renderRecent(cache, jenis);
  const partnerKey = jenis === 'masuk' ? 'supplier_id' : 'pelanggan_id';
  const sel = $('#t-barang');
  sel.addEventListener('change', () => updateInfoBarang(cache));
  $('#recent').addEventListener('click', e => {
    const u = e.target.closest('[data-trx-ubah]');
    const h = e.target.closest('[data-trx-hapus]');
    if (u) openFormTrx(seq, jenis, cache, u.dataset.trxUbah);
    if (h) hapusTrx(seq, jenis, cache, h.dataset.trxHapus);
  });
  updateInfoBarang(cache);

  // Scanner barcode USB mengetik kode lalu Enter
  $('#scan').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const kode = e.target.value.trim().toUpperCase();
    const b = cache.barang.find(x => String(x.kode_sku).toUpperCase() === kode);
    if (!b) { toast('Kode “' + kode + '” tidak ditemukan.', 'error'); return; }
    sel.value = b.id;
    updateInfoBarang(cache);
    e.target.value = '';
    $('#t-jumlah').focus();
    $('#t-jumlah').select();
  });

  $('#form-trx').addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('#t-err');
    err.textContent = '';
    const barangId = sel.value;
    const jumlah = Math.floor(Number($('#t-jumlah').value));
    const tanggal = $('#t-tanggal').value || hariIni();
    const partnerId = $('#t-partner').value;
    const file = $('#t-berkas').files[0];
    const b = cache.barang.find(x => x.id === barangId);

    if (!b || !(jumlah > 0)) { err.textContent = 'Pilih barang dan isi jumlah minimal 1.'; return; }
    if (jenis === 'keluar' && jumlah > Number(b.stok)) {
      err.textContent = `Stok tidak cukup. Sisa ${b.stok} ${b.satuan || ''}.`;
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) { err.textContent = 'Ukuran berkas maksimal 5 MB.'; return; }

    // Optimistic: stok dan riwayat langsung berubah
    const stokSebelum = b.stok;
    const tmpId = 'tmp-' + Date.now();
    b.stok = Number(b.stok) + (jenis === 'masuk' ? jumlah : -jumlah);
    cache.trx = [{ id: tmpId, tanggal: tanggal, barang_id: barangId, nama_barang: b.nama, jumlah: jumlah, [partnerKey]: partnerId }, ...cache.trx];
    renderRecent(cache, jenis);
    $('#t-jumlah').value = 1;
    $('#t-berkas').value = '';

    const btn = e.submitter;
    btn.disabled = true;
    try {
      const berkas = file ? await fileKeBase64(file) : null;
      const hasil = await panggilPost('catatTransaksi', {
        jenis: jenis,
        record: { barang_id: barangId, jumlah: jumlah, tanggal: tanggal, partner_id: partnerId },
        berkas: berkas
      });
      if (seq !== navSeq) return;
      b.stok = hasil.stokBaru;
      cache.trx = cache.trx.map(x => (x.id === tmpId ? hasil.transaksi : x));
      simpanCache('master_barang', cache.barang);
      simpanCache('trx_' + jenis, cache.trx);
      toast('Transaksi tersimpan. Stok diperbarui.');
    } catch (ex) {
      b.stok = stokSebelum;
      cache.trx = cache.trx.filter(x => x.id !== tmpId);
      toast(ex.message, 'error');
    } finally {
      btn.disabled = false;
      renderRecent(cache, jenis);
    }
  });
}

/** Samakan stok lokal dengan hasil server, lalu gambar ulang riwayat. */
function terapkanKoreksi(seq, jenis, cache, hasil) {
  const b = cache.barang.find(x => x.id === hasil.barangId);
  if (b && hasil.stokBaru !== null) b.stok = hasil.stokBaru;
  simpanCache('master_barang', cache.barang);
  simpanCache('trx_' + jenis, cache.trx);
  if (seq === navSeq) renderRecent(cache, jenis);
}

function openFormTrx(seq, jenis, cache, id) {
  const trx = cache.trx.find(x => x.id === id);
  if (!trx) return;
  const kolom = jenis === 'masuk' ? 'supplier_id' : 'pelanggan_id';
  bukaDialog('Ubah barang ' + jenis, `
    <p class="muted">${esc(trx.nama_barang)}. Untuk mengganti barang, hapus transaksi ini lalu catat ulang.</p>
    <div class="form-grid">
      <label>Jumlah<input name="jumlah" type="number" min="1" step="1" value="${esc(trx.jumlah)}"></label>
      <label>Tanggal<input name="tanggal" type="date" value="${esc(String(trx.tanggal).slice(0, 10))}"></label>
      <label class="wide">${jenis === 'masuk' ? 'Supplier' : 'Pelanggan'}<select name="partner_id"><option value="">— tidak dipilih —</option>
        ${cache.partner.map(p => `<option value="${esc(p.id)}" ${p.id === trx[kolom] ? 'selected' : ''}>${esc(p.nama)}</option>`).join('')}</select></label>
    </div>`,
    async (form, btn, el) => {
      const d = Object.fromEntries(new FormData(form).entries());
      d.jumlah = Math.floor(Number(d.jumlah));
      if (!(d.jumlah > 0) || !d.tanggal) { $('[data-err]', form).textContent = 'Isi jumlah minimal 1 dan tanggal.'; return; }
      btn.disabled = true;
      try {
        const hasil = await panggilPost('ubahTransaksi', { jenis: jenis, id: id, record: d });
        cache.trx = cache.trx.map(x => (x.id === id ? { ...x, jumlah: d.jumlah, tanggal: d.tanggal, [kolom]: d.partner_id } : x));
        el.close();
        terapkanKoreksi(seq, jenis, cache, hasil);
        toast('Transaksi diperbarui. Stok disesuaikan.');
      } catch (err) {
        $('[data-err]', form).textContent = err.message;
        btn.disabled = false;
      }
    });
}

async function hapusTrx(seq, jenis, cache, id) {
  const trx = cache.trx.find(x => x.id === id);
  if (!trx || !confirm(`Hapus transaksi ${trx.nama_barang} (${trx.jumlah})? Stok akan disesuaikan.`)) return;
  const tombol = $$('[data-trx-hapus]').find(x => x.dataset.trxHapus === id);
  if (tombol) tombol.disabled = true;
  try {
    const hasil = await panggilPost('hapusTransaksi', { jenis: jenis, id: id });
    cache.trx = cache.trx.filter(x => x.id !== id);
    terapkanKoreksi(seq, jenis, cache, hasil);
    toast('Transaksi dihapus. Stok disesuaikan.');
  } catch (err) {
    if (tombol) tombol.disabled = false;
    toast(err.message, 'error');
  }
}

// ============================================
// PESAN KONTAK
// ============================================

async function viewKontak(seq) {
  let rows = [];
  const tampil = d => {
    if (seq !== navSeq) return;
    rows = d.slice().sort((a, b) => String(b.waktu).localeCompare(String(a.waktu)));
    tulis(seq, kontakHTML(rows));
    bindKontak(seq, rows);
  };
  try {
    await muatCepat('kontak', () => panggilPost('listKontak'), tampil);
  } catch (err) {
    tulis(seq, errorBox(err));
  }
}

function kontakHTML(rows) {
  const isi = rows.length ? rows.map(k => `<tr>
    <td>${esc(String(k.waktu).slice(0, 16))}</td>
    <td><strong>${esc(k.nama)}</strong><br><span class="muted small">${esc(k.usaha || '')}</span></td>
    <td class="mono">${esc(k.whatsapp)}</td>
    <td>${esc(k.kebutuhan)}</td>
    <td><select data-status="${esc(k.id)}" aria-label="Status ${esc(k.nama)}">
      ${STATUS_KONTAK.map(s => `<option ${s === k.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
    <td><a class="link" href="https://wa.me/${esc(k.whatsapp).replace(/^0/, '62')}" target="_blank" rel="noopener">Hubungi WA →</a></td>
  </tr>`).join('') : '<tr><td colspan="6" class="empty">Belum ada pesan masuk.</td></tr>';

  return `
  <div class="page-head">
    <div><h1>Pesan kontak &amp; pemesanan</h1>
    <p class="muted">Tindak lanjuti calon pelanggan yang mengisi formulir di landing page.</p></div>
    <button class="btn btn-outline" id="btn-impor">Masukkan ke CRM</button>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Waktu</th><th>Nama &amp; usaha</th><th>WhatsApp</th><th>Kebutuhan</th><th>Status</th><th>Aksi</th></tr></thead>
    <tbody>${isi}</tbody>
  </table></div>`;
}

function bindKontak(seq, rows) {
  $('#btn-impor').addEventListener('click', async () => {
    try {
      const r = await panggilPost('crmImportKontak');
      toast(r.diimpor ? r.diimpor + ' calon pelanggan masuk CRM.' : 'Tidak ada pesan baru.');
    } catch (err) { toast(err.message, 'error'); }
  });
  $$('[data-status]').forEach(sel => sel.addEventListener('change', async () => {
    const id = sel.dataset.status;
    const item = rows.find(x => x.id === id);
    const sebelum = item.status;
    item.status = sel.value;
    try {
      await panggilPost('updateKontak', { id: id, status: sel.value });
      simpanCache('kontak', rows);
      toast('Status diperbarui.');
    } catch (err) {
      item.status = sebelum;
      sel.value = sebelum;
      toast(err.message, 'error');
    }
  }));
}

// ============================================
// CRM — pipeline calon pelanggan
// ============================================

async function viewCRM(seq) {
  const ambil = async () => {
    const [ringkasan, leads] = await Promise.all([panggilPost('crmRingkasan'), panggilPost('crmListLeads')]);
    return { ringkasan: ringkasan, leads: leads };
  };
  const tampil = d => {
    if (seq !== navSeq) return;
    crmState = d;
    if (!$('#crm-tabel')) {
      tulis(seq, crmShell(d));
      bindCRM(seq);
    } else {
      $('#crm-pipeline').innerHTML = crmPipeline(d.ringkasan);
      redrawLeads();
    }
  };
  try {
    await muatCepat('crm', ambil, tampil);
  } catch (err) {
    tulis(seq, errorBox(err));
  }
}

let crmState = { ringkasan: { total: 0, tahap: [] }, leads: [] };

function crmPipeline(r) {
  return r.tahap.map(t => `<div class="stat">
    <span class="stat-label">${esc(t.tahap)}</span>
    <strong class="stat-val">${angka(t.jumlah)}</strong>
    <span class="muted small">${rupiah(t.nilai)}</span></div>`).join('');
}

function crmShell(d) {
  return `
  <div class="page-head">
    <div><h1>CRM calon pelanggan</h1><p class="muted">Pantau calon pelanggan dari tahap awal sampai menjadi pelanggan tetap.</p></div>
    <div class="row gap">
      <button class="btn btn-outline" id="crm-impor">Impor dari pesan kontak</button>
      <button class="btn btn-primary" id="crm-tambah">+ Tambah calon</button>
    </div>
  </div>
  <div class="stats crm-pipeline" id="crm-pipeline">${crmPipeline(d.ringkasan)}</div>
  <div class="toolbar">
    <label class="search"><span class="sr-only">Cari calon pelanggan</span>
      <input id="crm-cari" type="search" placeholder="Cari nama, usaha, atau WhatsApp…"></label>
    <label>Tahap <select id="crm-filter"><option value="">Semua tahap</option>
      ${TAHAP_CRM.map(t => `<option>${t}</option>`).join('')}</select></label>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Calon pelanggan</th><th>WhatsApp</th><th>Tahap</th><th class="num">Nilai potensi</th><th>Aksi</th></tr></thead>
    <tbody id="crm-tabel"></tbody>
  </table></div>
  <section class="card" id="crm-detail" hidden></section>`;
}

function redrawLeads() {
  const tb = $('#crm-tabel');
  if (!tb) return;
  const q = ($('#crm-cari')?.value || '').toLowerCase().trim();
  const tahap = $('#crm-filter')?.value || '';
  const rows = crmState.leads.filter(l =>
    (!tahap || l.tahap === tahap) &&
    (!q || `${l.nama} ${l.usaha || ''} ${l.whatsapp || ''}`.toLowerCase().includes(q)));
  tb.innerHTML = rows.length ? rows.map(l => `<tr>
    <td><strong>${esc(l.nama)}</strong><br><span class="muted small">${esc(l.usaha || '')}${l.sumber ? ' · ' + esc(l.sumber) : ''}</span></td>
    <td class="mono">${esc(l.whatsapp)}</td>
    <td><select data-tahap="${esc(l.id)}" aria-label="Tahap ${esc(l.nama)}">
      ${TAHAP_CRM.map(t => `<option ${t === l.tahap ? 'selected' : ''}>${t}</option>`).join('')}</select></td>
    <td class="num">${rupiah(l.nilai_potensi)}</td>
    <td class="aksi"><button class="link" data-detail="${esc(l.id)}">Detail</button>
      <button class="link" data-ubah-lead="${esc(l.id)}">Ubah</button>
      <button class="link danger" data-hapus-lead="${esc(l.id)}">Hapus</button></td>
  </tr>`).join('') : '<tr><td colspan="5" class="empty">Belum ada calon pelanggan.</td></tr>';
}

function bindCRM(seq) {
  $('#crm-cari').addEventListener('input', redrawLeads);
  $('#crm-filter').addEventListener('change', redrawLeads);
  $('#crm-tambah').addEventListener('click', () => openFormLead(seq, null));

  $('#crm-impor').addEventListener('click', async () => {
    try {
      const r = await panggilPost('crmImportKontak');
      toast(r.diimpor ? r.diimpor + ' calon pelanggan diimpor.' : 'Tidak ada pesan baru.');
      viewCRM(seq);
    } catch (err) { toast(err.message, 'error'); }
  });

  $('#crm-tabel').addEventListener('change', async e => {
    const sel = e.target.closest('[data-tahap]');
    if (!sel) return;
    const lead = crmState.leads.find(x => x.id === sel.dataset.tahap);
    const sebelum = lead.tahap;
    lead.tahap = sel.value;
    redrawLeads();
    try {
      await panggilPost('crmSimpanLead', { record: lead });
      toast('Tahap diperbarui.');
      viewCRM(seq);
    } catch (err) {
      lead.tahap = sebelum;
      redrawLeads();
      toast(err.message, 'error');
    }
  });

  $('#crm-tabel').addEventListener('click', async e => {
    const d = e.target.closest('[data-detail]');
    const u = e.target.closest('[data-ubah-lead]');
    const h = e.target.closest('[data-hapus-lead]');
    if (d) openDetailLead(seq, d.dataset.detail);
    if (u) openFormLead(seq, crmState.leads.find(x => x.id === u.dataset.ubahLead));
    if (h) await hapusLead(seq, h.dataset.hapusLead);
  });
}

function openFormLead(seq, lead) {
  const f = (k, l, extra = '') => `<label>${l}<input name="${k}" value="${esc(lead ? lead[k] : '')}" ${extra}></label>`;
  bukaDialog(lead ? 'Ubah calon pelanggan' : 'Tambah calon pelanggan', `
    <div class="form-grid">
      ${f('nama', 'Nama', 'required')}
      ${f('usaha', 'Nama usaha')}
      ${f('whatsapp', 'WhatsApp', 'type="tel"')}
      ${f('pic', 'PIC / penanggung jawab')}
      <label>Tahap <select name="tahap">${TAHAP_CRM.map(t => `<option ${lead && lead.tahap === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${f('nilai_potensi', 'Nilai potensi (Rp)', 'type="number" min="0"')}
      <label class="wide">Catatan<textarea name="catatan" rows="3">${esc(lead ? lead.catatan : '')}</textarea></label>
    </div>`,
    async (form, btn, el) => {
      const d = Object.fromEntries(new FormData(form).entries());
      if (!d.nama.trim()) { $('[data-err]', form).textContent = 'Nama wajib diisi.'; return; }
      if (lead) d.id = lead.id;
      btn.disabled = true;
      try {
        await panggilPost('crmSimpanLead', { record: d });
        el.close();
        toast('Calon pelanggan tersimpan.');
        viewCRM(seq);
      } catch (err) {
        $('[data-err]', form).textContent = err.message;
      } finally {
        btn.disabled = false;
      }
    });
}

async function hapusLead(seq, id) {
  if (!confirm('Hapus calon pelanggan ini beserta riwayat interaksinya dari daftar?')) return;
  try {
    await panggilPost('crmHapusLead', { id: id });
    toast('Calon pelanggan dihapus.');
    viewCRM(seq);
  } catch (err) { toast(err.message, 'error'); }
}

async function openDetailLead(seq, id) {
  const lead = crmState.leads.find(x => x.id === id);
  const box = $('#crm-detail');
  if (!lead || !box) return;
  box.hidden = false;
  box.innerHTML = `<div class="row between"><h2>${esc(lead.nama)}${lead.usaha ? ' · ' + esc(lead.usaha) : ''}</h2>
    <button class="btn btn-ghost" id="crm-tutup-detail">Tutup</button></div>
    <p class="muted small">Memuat riwayat interaksi…</p>`;
  $('#crm-tutup-detail').addEventListener('click', () => { box.hidden = true; });

  let riwayat = [];
  try { riwayat = await panggilPost('crmListInteraksi', { leadId: id }); } catch (err) { toast(err.message, 'error'); }
  if (seq !== navSeq) return;

  box.innerHTML = `
    <div class="row between"><h2>${esc(lead.nama)}${lead.usaha ? ' · ' + esc(lead.usaha) : ''}</h2>
      <button class="btn btn-ghost" id="crm-tutup-detail">Tutup</button></div>
    <p class="muted">${esc(lead.catatan || 'Belum ada catatan.')}</p>
    <div class="row gap">
      <button class="btn btn-primary" id="crm-jadi-pelanggan" ${lead.tahap === 'Menang' ? 'disabled' : ''}>Jadikan pelanggan</button>
      <a class="btn btn-outline" href="https://wa.me/${esc(lead.whatsapp).replace(/^0/, '62')}" target="_blank" rel="noopener">Hubungi WA</a>
    </div>
    <form id="form-interaksi" class="stack" novalidate>
      <h3>Catat interaksi</h3>
      <div class="form-grid">
        <label>Jenis<select name="jenis">${JENIS_INTERAKSI.map(j => `<option>${j}</option>`).join('')}</select></label>
        <label class="wide">Ringkasan<input name="ringkasan" placeholder="Contoh: minta penawaran 2 cabang" required></label>
      </div>
      <p class="error" data-err role="alert"></p>
      <button class="btn btn-outline" type="submit">Simpan interaksi</button>
    </form>
    <h3>Riwayat</h3>
    ${riwayat.length ? `<ul class="list">${riwayat.map(r => `<li><div><strong>${esc(r.jenis)}</strong>
      <span class="muted small">${esc(String(r.tanggal).slice(0, 16))}</span><br>${esc(r.ringkasan)}</div></li>`).join('')}</ul>`
      : '<p class="muted">Belum ada riwayat.</p>'}`;

  $('#crm-tutup-detail').addEventListener('click', () => { box.hidden = true; });
  $('#crm-jadi-pelanggan').addEventListener('click', async () => {
    try {
      await panggilPost('crmKePelanggan', { id: id });
      toast(lead.nama + ' sekarang tercatat sebagai pelanggan.');
      viewCRM(seq);
    } catch (err) { toast(err.message, 'error'); }
  });
  $('#form-interaksi').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target;
    const d = Object.fromEntries(new FormData(form).entries());
    if (!d.ringkasan.trim()) { $('[data-err]', form).textContent = 'Tulis ringkasan singkat.'; return; }
    try {
      await panggilPost('crmTambahInteraksi', { leadId: id, jenis: d.jenis, ringkasan: d.ringkasan });
      toast('Interaksi tersimpan.');
      openDetailLead(seq, id);
    } catch (err) { $('[data-err]', form).textContent = err.message; }
  });
}

// ============================================
// MIGRASI DATA — CSV dengan pratinjau
// ============================================

let migrasiCsv = '';

async function viewMigrasi(seq) {
  if (seq !== navSeq) return;
  tulis(seq, `
  <div class="page-head">
    <div><h1>Migrasi data</h1><p class="muted">Pindahkan data dari Excel atau CSV. Periksa pratinjau sebelum data benar-benar ditulis.</p></div>
  </div>
  <div class="grid-2">
    <section class="card stack">
      <h2>1. Siapkan file</h2>
      <label>Jenis data
        <select id="m-entitas">${Object.keys(MIGRASI_TEMPLATE).map(k => `<option value="${k}">${UI_ENTITAS[k].label}</option>`).join('')}</select></label>
      <div class="row gap">
        <a class="btn btn-outline" id="m-template" download="template-gudangku.csv" href="#">Template CSV</a>
        <button class="btn btn-outline" id="m-template-xlsx" type="button">Template Excel</button>
      </div>
      <p class="muted small">File Excel (.xlsx) bisa langsung diunggah. Data dibaca dari sheet pertama, dan baris pertama harus berisi judul kolom.</p>
      <label>Pilih file CSV atau Excel <input id="m-file" type="file" accept=".csv,.xlsx,.xls,text/csv"></label>
      <label>Atau tempel isi CSV di sini<textarea id="m-csv" rows="6" class="mono" placeholder="nama;kode_sku;stok&#10;Semen 50kg;SMN-50;120"></textarea></label>
    </section>
    <section class="card stack">
      <h2>2. Pratinjau &amp; jalankan</h2>
      <div class="row gap">
        <button class="btn btn-outline" id="m-pratinjau" type="button">Periksa &amp; pratinjau</button>
        <button class="btn btn-primary" id="m-jalankan" type="button" disabled>Jalankan impor</button>
      </div>
      <div id="m-hasil" aria-live="polite"><p class="muted">Belum ada pratinjau.</p></div>
    </section>
  </div>
  <section class="card">
    <h2>Riwayat impor</h2>
    <div class="table-wrap" id="m-log"><p class="muted">Memuat…</p></div>
  </section>`);
  bindMigrasi(seq);
  try {
    const log = await panggilPost('migrasiLog');
    if (seq === navSeq) $('#m-log').innerHTML = logMigrasiTabel(log);
  } catch (err) { $('#m-log').innerHTML = `<p class="error">${esc(err.message)}</p>`; }
}

function logMigrasiTabel(log) {
  if (!log.length) return '<p class="muted">Belum ada riwayat impor.</p>';
  return `<table><thead><tr><th>Waktu</th><th>Jenis</th><th class="num">Berhasil</th><th class="num">Dilewati</th><th class="num">Gagal</th></tr></thead>
    <tbody>${log.map(l => `<tr><td>${esc(String(l.waktu).slice(0, 16))}</td><td>${esc(UI_ENTITAS[l.entitas]?.label || l.entitas)}</td>
    <td class="num">${angka(l.berhasil)}</td><td class="num">${angka(l.dilewati)}</td><td class="num">${angka(l.gagal)}</td></tr>`).join('')}</tbody></table>`;
}

function bindMigrasi(seq) {
  const setTemplate = () => {
    const k = $('#m-entitas').value;
    const url = URL.createObjectURL(new Blob(['\uFEFF' + MIGRASI_TEMPLATE[k] + '\n'], { type: 'text/csv;charset=utf-8' }));
    const a = $('#m-template');
    a.href = url;
    a.download = 'template-' + k + '.csv';
  };
  setTemplate();
  $('#m-entitas').addEventListener('change', setTemplate);

  $('#m-template-xlsx').addEventListener('click', async () => {
    try { await unduhTemplateExcel($('#m-entitas').value); }
    catch (err) { toast(err.message, 'error'); }
  });

  $('#m-file').addEventListener('change', async e => {
    const f = e.target.files[0];
    if (!f) return;
    $('#m-jalankan').disabled = true;
    $('#m-csv').value = '';
    try {
      $('#m-csv').value = /\.xlsx?$/i.test(f.name) ? await excelKeCsv(f) : await f.text();
      migrasiCsv = f.name;
    } catch (err) { toast(err.message || 'File tidak bisa dibaca.', 'error'); }
  });

  $('#m-pratinjau').addEventListener('click', async () => {
    const csv = $('#m-csv').value;
    const hasil = $('#m-hasil');
    $('#m-jalankan').disabled = true;
    hasil.innerHTML = '<p class="muted">Memeriksa data…</p>';
    try {
      const r = await panggilPost('migrasiPratinjau', { entitas: $('#m-entitas').value, csv: csv });
      if (seq !== navSeq) return;
      hasil.innerHTML = pratinjauHTML(r);
      $('#m-jalankan').disabled = r.valid === 0;
    } catch (err) {
      hasil.innerHTML = `<p class="error" role="alert">${esc(err.message)}</p>`;
    }
  });

  $('#m-jalankan').addEventListener('click', async () => {
    if (!confirm('Tulis data yang valid ke database sekarang?')) return;
    const btn = $('#m-jalankan');
    btn.disabled = true;
    try {
      const r = await panggilPost('migrasiJalankan', {
        entitas: $('#m-entitas').value, csv: $('#m-csv').value, catatan: migrasiCsv
      });
      toast(r.ditulis + ' data berhasil diimpor.');
      $('#m-hasil').innerHTML = `<p class="ok-text" role="status">Selesai: ${angka(r.ditulis)} ditulis, ${angka(r.dilewati)} dilewati (duplikat), ${angka(r.gagal)} gagal.</p>`;
      localStorage.removeItem('gk_cache_master_' + $('#m-entitas').value);
      const log = await panggilPost('migrasiLog');
      if (seq === navSeq) $('#m-log').innerHTML = logMigrasiTabel(log);
    } catch (err) {
      toast(err.message, 'error');
      btn.disabled = false;
    }
  });
}

async function unduhTemplateExcel(entitas) {
  await muatScript(URL_XLSX);
  const kolom = MIGRASI_TEMPLATE[entitas].split(',');
  const wb = XLSX.utils.book_new();
  const data = XLSX.utils.aoa_to_sheet([kolom]);
  data['!cols'] = kolom.map(k => ({ wch: k === 'nama' || k === 'alamat' ? 32 : 16 }));
  XLSX.utils.book_append_sheet(wb, data, 'Data');
  const contoh = entitas === 'barang'
    ? ['SMN-50', 'Semen Portland 50kg', 'Material Bangunan', 'Sak', 120, 30, 68000]
    : ['PT Contoh Sejahtera', '081234567890', 'Jl. Contoh No. 1'];
  const petunjuk = XLSX.utils.aoa_to_sheet([
    ['Isi data di sheet "Data". Jangan ubah judul kolom.'],
    [entitas === 'barang' ? 'Kolom wajib: kode_sku dan nama. Angka ditulis tanpa "Rp".' : 'Kolom wajib: nama. Format kolom kontak sebagai Teks agar angka 0 di depan tidak hilang.'],
    [],
    ['Contoh pengisian:'],
    kolom,
    contoh
  ]);
  petunjuk['!cols'] = kolom.map(() => ({ wch: 22 }));
  XLSX.utils.book_append_sheet(wb, petunjuk, 'Petunjuk');
  XLSX.writeFile(wb, 'template-' + entitas + '.xlsx');
}

/** Ubah sheet pertama Excel menjadi teks CSV berpemisah ; yang dipahami backend. */
async function excelKeCsv(file) {
  await muatScript(URL_XLSX);
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: '' });
  if (!rows.length) throw new Error('Sheet pertama kosong.');
  const judul = rows[0].map(x => String(x).toLowerCase());
  return rows.map((r, i) => r.map((v, c) => {
    let t = String(v);
    if (i > 0 && typeof v === 'number') {
      t = t.replace('.', ',');
      // Excel membuang angka 0 di depan nomor HP
      if (/kontak|hp|telepon|whatsapp|wa/.test(judul[c] || '') && t.startsWith('8')) t = '0' + t;
    }
    return '"' + t.replace(/"/g, '""') + '"';
  }).join(';')).join('\n');
}

function pratinjauHTML(r) {
  const errs = r.errors.length
    ? `<details><summary>${r.errors.length} baris bermasalah${r.gagal > r.errors.length ? ' (50 pertama)' : ''}</summary>
       <ul class="list small">${r.errors.map(x => `<li>Baris ${x.baris}: ${esc(x.pesan)}</li>`).join('')}</ul></details>` : '';
  const tidak = r.kolomTidakDikenali.length
    ? `<p class="muted small">Kolom diabaikan: ${r.kolomTidakDikenali.map(esc).join(', ')}</p>` : '';
  return `
    <div class="stats">
      ${statCard('Total baris', angka(r.total))}
      ${statCard('Siap diimpor', angka(r.valid), 'ok')}
      ${statCard('Dilewati (duplikat)', angka(r.dilewati))}
      ${statCard('Gagal validasi', angka(r.gagal), r.gagal ? 'danger' : '')}
    </div>
    <p class="small">Kolom dikenali: ${r.kolomDikenali.map(esc).join(', ') || '–'}</p>
    ${tidak}${errs}`;
}

// ============================================
// LAPORAN — ringkasan per bulan + ekspor CSV
// ============================================

let laporanData = null;

async function viewLaporan(seq) {
  tulis(seq, `
  <div class="page-head">
    <div><h1>Laporan persediaan</h1><p class="muted">Rekap barang masuk dan keluar per bulan, beserta stok saat ini.</p></div>
    <div class="row gap">
      <label>Bulan <input id="l-bulan" type="month" value="${hariIni().slice(0, 7)}"></label>
      <button class="btn btn-outline" id="l-pdf" type="button">Unduh PDF</button>
      <button class="btn btn-primary" id="l-excel" type="button">Unduh Excel</button>
    </div>
  </div>
  <div class="table-wrap"><table>
    <thead><tr><th>Kode SKU</th><th>Nama barang</th><th>Kategori</th><th class="num">Masuk</th><th class="num">Keluar</th><th class="num">Stok saat ini</th><th>Status</th></tr></thead>
    <tbody id="l-tbody"><tr><td colspan="7" class="empty">Memuat…</td></tr></tbody>
  </table></div>`);
  try {
    const [barang, masuk, keluar] = await Promise.all([
      panggilPost('listMaster', { entitas: 'barang' }),
      panggilPost('listTransaksi', { jenis: 'masuk' }),
      panggilPost('listTransaksi', { jenis: 'keluar' })
    ]);
    if (seq !== navSeq) return;
    laporanData = { barang, masuk, keluar };
    $('#l-bulan').addEventListener('change', () => redrawLaporan());
    $('#l-pdf').addEventListener('click', () => eksporLaporan('pdf'));
    $('#l-excel').addEventListener('click', () => eksporLaporan('excel'));
    redrawLaporan();
  } catch (err) {
    $('#l-tbody').innerHTML = `<tr><td colspan="7" class="error">${esc(err.message)}</td></tr>`;
  }
}

function laporanRows() {
  const bulan = $('#l-bulan').value;
  const total = (rows, id) => rows
    .filter(r => String(r.tanggal).slice(0, 7) === bulan && r.barang_id === id)
    .reduce((s, r) => s + Number(r.jumlah || 0), 0);
  return laporanData.barang.map(b => ({
    kode: b.kode_sku, nama: b.nama, kategori: b.kategori || '',
    masuk: total(laporanData.masuk, b.id), keluar: total(laporanData.keluar, b.id),
    stok: Number(b.stok), satuan: b.satuan || '', status: statusStok(b)
  }));
}

function redrawLaporan() {
  const rows = laporanRows();
  $('#l-tbody').innerHTML = rows.length ? rows.map(r => `<tr>
    <td class="mono">${esc(r.kode)}</td><td><strong>${esc(r.nama)}</strong></td><td>${esc(r.kategori)}</td>
    <td class="num">+${angka(r.masuk)}</td><td class="num">−${angka(r.keluar)}</td>
    <td class="num">${angka(r.stok)} ${esc(r.satuan)}</td><td>${chip(r.status)}</td></tr>`).join('')
    : '<tr><td colspan="7" class="empty">Belum ada data barang.</td></tr>';
}

async function eksporLaporan(format) {
  const bulan = $('#l-bulan').value;
  const judul = ['Kode SKU', 'Nama barang', 'Kategori', 'Masuk', 'Keluar', 'Stok saat ini', 'Satuan', 'Status'];
  const isi = laporanRows().map(r => [r.kode, r.nama, r.kategori, r.masuk, r.keluar, r.stok, r.satuan, r.status]);
  const namaFile = 'laporan-persediaan-' + bulan;
  try {
    if (format === 'excel') {
      await muatScript(URL_XLSX);
      const ws = XLSX.utils.aoa_to_sheet([judul, ...isi]);
      ws['!cols'] = [14, 34, 20, 10, 10, 14, 10, 14].map(w => ({ wch: w }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Laporan ' + bulan);
      XLSX.writeFile(wb, namaFile + '.xlsx');
    } else {
      await muatScript(URL_JSPDF);
      await muatScript(URL_AUTOTABLE);
      const doc = new window.jspdf.jsPDF({ orientation: 'landscape' });
      doc.setFontSize(15);
      doc.text('GudangKu - Laporan Persediaan', 14, 15);
      doc.setFontSize(10);
      doc.text('Periode: ' + bulan + '   |   Dicetak: ' + hariIni(), 14, 22);
      doc.autoTable({ head: [judul], body: isi, startY: 27, styles: { fontSize: 9 }, headStyles: { fillColor: [11, 26, 43] } });
      doc.save(namaFile + '.pdf');
    }
  } catch (err) { toast(err.message, 'error'); }
}

// ============================================
// PENGATURAN — notifikasi, PIN
// ============================================

async function viewPengaturan(seq) {
  try {
    const p = await panggilPost('ambilPengaturan');
    if (seq !== navSeq) return;
    tulis(seq, pengaturanHTML(p));
    bindPengaturan(seq);
  } catch (err) {
    tulis(seq, errorBox(err));
  }
}

function pengaturanHTML(p) {
  return `
  <div class="page-head"><div><h1>Pengaturan</h1><p class="muted">Notifikasi email dan keamanan akses.</p></div></div>
  <div class="grid-2">
    <section class="card">
      <h2>Notifikasi stok menipis</h2>
      <form id="form-set" class="stack" novalidate>
        <label class="check"><input type="checkbox" name="aktif" ${p.email_notif === 'ya' ? 'checked' : ''}> Kirim email otomatis setiap hari (08.00)</label>
        <label>Email penerima<input name="email_pemilik" type="email" value="${esc(p.email_pemilik)}" placeholder="nama@email.com"></label>
        <label>Stok minimum default (untuk barang baru dan migrasi)<input name="stok_min_default" type="number" min="0" value="${esc(p.stok_min_default)}"></label>
        <p class="error" data-err role="alert"></p>
        <div class="row gap">
          <button class="btn btn-primary" type="submit">Simpan pengaturan</button>
          <button class="btn btn-outline" type="button" id="btn-kirim-sekarang">Kirim notifikasi sekarang</button>
        </div>
      </form>
    </section>
    <section class="card">
      <h2>Ubah PIN SuperAdmin</h2>
      <form id="form-pin" class="stack" novalidate>
        <label>PIN lama<input name="pinLama" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" required></label>
        <label>PIN baru (6 angka)<input name="pinBaru" type="password" inputmode="numeric" maxlength="6" autocomplete="new-password" required></label>
        <p class="error" data-err role="alert"></p>
        <button class="btn btn-primary" type="submit">Ganti PIN</button>
      </form>
    </section>
  </div>`;
}

function bindPengaturan(seq) {
  $('#form-set').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target;
    const btn = e.submitter;
    btn.disabled = true;
    try {
      const d = {
        email_notif: form.aktif.checked ? 'ya' : 'tidak',
        email_pemilik: form.email_pemilik.value.trim(),
        stok_min_default: form.stok_min_default.value
      };
      await panggilPost('simpanPengaturan', d);
      localStorage.removeItem('gk_cache_pengaturan');
      toast('Pengaturan disimpan.');
      $('[data-err]', form).textContent = '';
    } catch (err) {
      $('[data-err]', form).textContent = err.message;
    } finally { btn.disabled = false; }
  });

  $('#btn-kirim-sekarang').addEventListener('click', async () => {
    try {
      const r = await panggilPost('kirimAlertSekarang');
      toast(r.terkirim ? 'Email terkirim: ' + r.terkirim + ' barang menipis.' : 'Tidak ada barang yang menipis.');
    } catch (err) { toast(err.message, 'error'); }
  });

  $('#form-pin').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target;
    const btn = e.submitter;
    btn.disabled = true;
    try {
      await panggilPost('ubahPin', { pinLama: form.pinLama.value, pinBaru: form.pinBaru.value });
      form.reset();
      $('[data-err]', form).textContent = '';
      toast('PIN berhasil diganti.');
    } catch (err) {
      $('[data-err]', form).textContent = err.message;
    } finally { btn.disabled = false; }
  });
}
