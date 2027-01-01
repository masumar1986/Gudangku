// ============================================
// PUBLIK — Landing page, Mode Demo, Login
// ============================================

const FITUR = [
  ['Kelola data barang', 'Nama, kode SKU/barcode, kategori, stok minimum, dan harga. Foto barang bisa dilampirkan.'],
  ['Supplier & pelanggan', 'Simpan kontak pemasok dan pelanggan, lengkap dengan riwayat transaksinya.'],
  ['Barang masuk & keluar', 'Catat setiap transaksi. Stok otomatis bertambah atau berkurang, dan surat jalan bisa diunggah.'],
  ['Dasbor & grafik', 'Ringkasan stok, grafik arus barang per bulan, dan daftar stok yang hampir habis.'],
  ['Notifikasi stok menipis', 'Email otomatis berisi daftar barang yang perlu dipesan ulang. Dikirim maksimal 1x sehari.'],
  ['CRM calon pelanggan', 'Pantau calon pelanggan dari form landing page sampai menjadi pelanggan tetap.']
];

const MASALAH = [
  ['Stok berantakan', 'Jumlah barang fisik di rak sering berbeda dengan catatan di buku atau file terpisah.'],
  ['Barang sulit dicari', 'Data tersebar di banyak catatan manual sehingga lama mencari satu barang.'],
  ['Lupa catat barang keluar', 'Saat gudang sedang ramai, barang yang diambil sering tidak langsung tercatat.'],
  ['Laporan terlambat', 'Rekap datang setelah keputusan belanja sudah terlanjur diambil.']
];

const KEUNGGULAN = [
  ['Pengalaman nyata di gudang', 'Dibuat dari kebutuhan lapangan: toko material, proyek konstruksi, dan UKM.'],
  ['Mudah di HP & komputer', 'Berjalan di browser HP maupun laptop. Tidak perlu install aplikasi.'],
  ['Harga jauh lebih murah', 'Dibanding software gudang komersial yang berlangganan mahal.'],
  ['Berbasis Google', 'Memanfaatkan Google Sheets, Drive, dan Gmail. Tidak perlu server rumit.']
];

const FAQ = [
  ['Apakah bisa dipakai di HP?', 'Ya. Aplikasi berjalan langsung melalui browser (Chrome, Safari, Edge, Firefox) tanpa perlu menginstal aplikasi tambahan.'],
  ['Apakah saya perlu menyewa server?', 'Tidak. Data disimpan di Google Sheets dan Drive milik Anda sendiri.'],
  ['Apakah data usaha saya aman jika ada halaman demo publik?', 'Aman. Demo memakai data contoh yang terpisah dari data usaha asli. Pengunjung tidak bisa membuka data Anda.'],
  ['Bagaimana cara kerja notifikasi stok menipis?', 'Saat stok barang sama dengan atau di bawah stok minimum, email berisi daftar barang dikirim ke alamat yang Anda atur. Dikirim maksimal sekali sehari.'],
  ['Bisakah memindahkan data dari Excel?', 'Bisa. Menu Migrasi Data membaca file CSV, memeriksa kesalahan dan data ganda, lalu menampilkan pratinjau sebelum data ditulis.']
];

// Galeri "Tampilan aplikasi": [nama file di folder img/, keterangan]
const TAMPILAN = [
  ['Screenshot 1 (Dashboard).png', 'Dasbor & grafik'],
  ['Screenshot 2.png', 'Data master barang'],
  ['Screenshot 3.png', 'Transaksi barang'],
  ['Screenshot 4.png', 'Laporan persediaan'],
  ['Screenshot 5.png', 'Pengaturan'],
  ['Screenshot 6.png', 'Migrasi data']
];

function viewLanding(seq) {
  const wa = 'https://wa.me/' + WA_NUMBER;
  tulisApp(seq, `
  <div class="pub">
    <header class="site-head">
      <div class="wrap row between">
        <a class="brand" href="#/">${logoMark()}<span>GUDANGKU</span></a>
        <nav class="site-nav" aria-label="Navigasi halaman">
          <a href="#fitur" data-scroll="fitur">Fitur</a>
          <a href="#masalah" data-scroll="masalah">Masalah</a>
          <a href="#faq" data-scroll="faq">FAQ</a>
          <a href="#kontak" data-scroll="kontak">Kontak</a>
        </nav>
        <a class="btn btn-primary btn-sm" href="#/demo">Coba Demo</a>
      </div>
    </header>

    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <p class="eyebrow">Aplikasi administrasi gudang berbasis Google Workspace</p>
          <h1>Stok rapi.<br>Gudang terkendali.</h1>
          <p class="lead">Catat barang masuk dan keluar, cari barang dalam hitungan detik, dan terima peringatan saat stok menipis.</p>
          <div class="cta-row">
            <a class="btn btn-primary btn-lg" href="#/demo">Coba Demo</a>
            <a class="btn btn-outline btn-lg" href="#kontak" data-scroll="kontak">Hubungi Saya</a>
          </div>
          <ul class="hero-points">
            <li>Stok akurat: setiap barang masuk dan keluar langsung tercatat</li>
            <li>Mudah dipakai dari HP atau laptop</li>
            <li>Data tersimpan di Google Sheets dan Drive Anda</li>
          </ul>
        </div>
        <div class="hero-media">
          <img src="img/hero-gudang.webp" alt="Interior gudang modern dengan rak tinggi berisi kardus" width="1376" height="768" fetchpriority="high">
          <aside class="hero-card" aria-label="Akses demo">
            <p class="eyebrow-light">Akses demo publik</p>
            <h2>Coba tanpa daftar</h2>
            <p>Data contoh sudah disiapkan. Perubahan tidak memengaruhi data usaha siapa pun.</p>
            <a class="btn btn-light btn-block" href="#/demo">Buka Demo</a>
          </aside>
        </div>
      </div>
    </section>

    <section id="masalah" class="section">
      <div class="wrap">
        <h2 class="center">Masalah gudang yang sering terjadi</h2>
        <p class="sub center muted">Apakah Anda masih mengalami hal-hal berikut?</p>
        <div class="cards-4">${MASALAH.map(([t, d]) => `<article class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
      </div>
    </section>

    <section id="fitur" class="section alt">
      <div class="wrap">
        <h2 class="center">Solusi lengkap untuk gudang Anda</h2>
        <p class="sub center muted">Semua pencatatan operasional tersusun rapi dalam satu sistem yang mudah dipelajari.</p>
        <div class="cards-3">${FITUR.map(([t, d]) => `<article class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
      </div>
    </section>

    <section class="band" aria-label="Keunggulan">
      <div class="wrap cards-4 band-cards">
        ${KEUNGGULAN.map(([t, d]) => `<div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}
      </div>
    </section>

    <section id="tampilan" class="section">
      <div class="wrap">
        <h2 class="center">Tampilan aplikasi</h2>
        <p class="sub center muted">Klik gambar untuk memperbesar, atau coba langsung di mode demo.</p>
        <div class="shots shots-2">
          ${TAMPILAN.map(([file, judul]) => `<figure>
            <a href="img/${encodeURIComponent(file)}" target="_blank" rel="noopener" aria-label="Perbesar: ${esc(judul)}">
              <img src="img/${encodeURIComponent(file)}" alt="Tampilan ${esc(judul)} aplikasi GudangKu" width="1918" height="879" style="aspect-ratio:auto;height:auto" loading="lazy">
            </a>
            <figcaption>${esc(judul)}</figcaption>
          </figure>`).join('')}
        </div>
      </div>
    </section>

    ${VIDEO_URL ? `
    <section class="section alt">
      <div class="wrap">
        <h2 class="center">Lihat cara pakainya</h2>
        <div class="video"><iframe src="${esc(VIDEO_URL)}" title="Video demo GudangKu" loading="lazy" allowfullscreen></iframe></div>
      </div>
    </section>` : ''}

    ${TESTIMONI.length ? `
    <section class="section">
      <div class="wrap">
        <h2 class="center">Kata pengguna pertama</h2>
        <div class="cards-3">${TESTIMONI.map(t => `<blockquote class="card"><p>“${esc(t.isi)}”</p><footer><strong>${esc(t.nama)}</strong>${t.usaha ? ', ' + esc(t.usaha) : ''}</footer></blockquote>`).join('')}</div>
      </div>
    </section>` : ''}

    <section id="faq" class="section alt">
      <div class="wrap narrow">
        <h2 class="center">Pertanyaan yang sering ditanyakan</h2>
        ${FAQ.map(([q, a]) => `<details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
      </div>
    </section>

    <section class="cta-photo" aria-label="Ajakan mencoba">
      <div class="wrap cta-photo-grid">
        <div class="cta-photo-text">
          <h2>Siap merapikan gudang Anda?</h2>
          <p>Coba demo sekarang, atau isi formulir di bawah untuk konsultasi kebutuhan usaha Anda.</p>
          <div class="cta-row">
            <a class="btn btn-primary btn-lg" href="#/demo">Coba Demo</a>
            <a class="btn btn-outline btn-lg" href="#kontak" data-scroll="kontak">Pesan / Konsultasi</a>
          </div>
        </div>
        <img src="img/cta-pekerja.webp" alt="Dua petugas gudang memeriksa stok dengan clipboard di lorong rak" width="1376" height="768" loading="lazy">
      </div>
    </section>

    <section id="kontak" class="section">
      <div class="wrap narrow">
        <div class="card form-card">
          <h2>Hubungi saya untuk pemesanan</h2>
          <p class="muted">Isi formulir berikut. Saya akan menghubungi Anda lewat WhatsApp untuk demo langsung dan konsultasi kebutuhan usaha Anda.</p>
          <form id="form-kontak" class="stack" novalidate>
            <div class="form-grid">
              <label>Nama lengkap <span class="req" aria-hidden="true">*</span><input name="nama" autocomplete="name" placeholder="Contoh: Budi Santoso" required></label>
              <label>Nama usaha <span class="muted small">(opsional)</span><input name="usaha" autocomplete="organization" placeholder="Contoh: Toko Bangunan Maju"></label>
              <label class="wide">Nomor WhatsApp <span class="req" aria-hidden="true">*</span><input name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" placeholder="0812-3456-7890" required></label>
              <label class="wide">Keterangan kebutuhan <span class="req" aria-hidden="true">*</span><textarea name="kebutuhan" rows="3" placeholder="Ceritakan singkat jenis barang dan jumlah gudang yang ingin dikelola." required></textarea></label>
            </div>
            <div class="hp-field" aria-hidden="true"><label>Jangan isi <input name="website" tabindex="-1" autocomplete="off"></label></div>
            <p class="error" id="kontak-err" role="alert"></p>
            <p class="ok-text" id="kontak-ok" role="status"></p>
            <button class="btn btn-primary btn-block" type="submit">Kirim pesan</button>
          </form>
        </div>
      </div>
    </section>

    <footer class="site-foot">
      <div class="wrap foot-grid">
        <div><strong>GUDANGKU</strong><p class="muted small">Aplikasi administrasi gudang berbasis Google Sheets &amp; Drive.</p></div>
        <div><strong>Cocok untuk</strong><p class="small">Proyek konstruksi, toko material &amp; kelontong, UKM, distributor kecil</p></div>
        <div><strong>Hubungi kami</strong><p class="small"><a href="${wa}" target="_blank" rel="noopener">WhatsApp: +${esc(WA_NUMBER)}</a></p></div>
      </div>
      <div class="wrap small muted foot-bottom">© 2026 GudangKu. <a href="#/login">Masuk SuperAdmin</a></div>
    </footer>
  </div>`);
  bindLanding(seq);
}

function bindLanding(seq) {
  const form = $('#form-kontak');
  if (!form) return;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.submitter;
    const err = $('#kontak-err'), ok = $('#kontak-ok');
    err.textContent = ''; ok.textContent = '';
    const d = Object.fromEntries(new FormData(form).entries());
    if (!d.nama.trim() || !d.whatsapp.trim() || !d.kebutuhan.trim()) {
      err.textContent = 'Lengkapi kolom yang bertanda *.';
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Mengirim...';
    try {
      const r = await panggilPost('kontakSubmit', d, { auth: false });
      if (seq !== navSeq) return;
      ok.textContent = r.pesan || 'Terima kasih! Pesan Anda sudah kami terima.';
      form.reset();
    } catch (ex) {
      err.textContent = ex.message;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Kirim pesan';
    }
  });
}

// ============================================
// MODE DEMO
// ============================================

let demoState = null;

function kerangkaPublik(judul, isi) {
  return `
  <div class="pub">
    <header class="site-head">
      <div class="wrap row between">
        <a class="brand" href="#/">${logoMark()}<span>GUDANGKU</span></a>
        <span class="muted small">${esc(judul)}</span>
        <a class="btn btn-outline btn-sm" href="#/">← Beranda</a>
      </div>
    </header>
    ${isi}
  </div>`;
}

async function viewDemo(seq) {
  tulisApp(seq, kerangkaPublik('Mode Demo Publik', `<div class="wrap">${skeletonHTML()}</div>`));
  try {
    const d = await panggilGet('demo');
    if (seq !== navSeq) return;
    demoState = d;
    tulisApp(seq, kerangkaPublik('Mode Demo Publik', demoHTML(d)));
    gambarGrafik($('#grafik-demo'), d.dashboard.seri);
    bindDemo(seq);
  } catch (err) {
    tulisApp(seq, kerangkaPublik('Mode Demo Publik', `<div class="wrap">${errorBox(err)}</div>`));
  }
}

function demoHTML(d) {
  const db = d.dashboard;
  return `
  <div class="wrap demo-wrap">
    <div class="notice" role="note"><strong>Anda sedang mencoba Mode Demo.</strong> Perubahan hanya berlaku di data contoh dan tidak memengaruhi data usaha asli.</div>
    <div class="stats">
      ${statCard('Jenis barang', angka(db.jenisBarang))}
      ${statCard('Stok menipis / habis', angka(db.jumlahMenipis), 'danger')}
      ${statCard('Masuk bulan ini', angka(db.masukBulanIni))}
      ${statCard('Keluar bulan ini', angka(db.keluarBulanIni))}
    </div>
    <div class="grid-2">
      <section class="card">
        <h2>Grafik barang masuk &amp; keluar</h2>
        <div class="chart-box"><canvas id="grafik-demo" role="img" aria-label="Grafik barang masuk dan keluar contoh"></canvas></div>
      </section>
      <section class="card">
        <h2>Coba catat transaksi</h2>
        <form id="form-demo" class="stack" novalidate>
          <fieldset class="seg"><legend class="sr-only">Jenis transaksi</legend>
            <label><input type="radio" name="jenis" value="masuk" checked> Barang masuk</label>
            <label><input type="radio" name="jenis" value="keluar"> Barang keluar</label>
          </fieldset>
          <label>Barang<select id="d-barang">${demoOpsi(d.barang)}</select></label>
          <label>Jumlah<input id="d-jumlah" type="number" min="1" step="1" value="5"></label>
          <p class="error" id="d-err" role="alert"></p>
          <button class="btn btn-primary btn-block" type="submit">Simpan transaksi demo</button>
        </form>
      </section>
    </div>
    <section class="card">
      <h2>Daftar barang contoh</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Kode</th><th>Nama barang</th><th>Kategori</th><th class="num">Stok</th><th class="num">Min.</th><th>Status</th></tr></thead>
        <tbody id="tbody-demo">${demoBaris(d.barang)}</tbody>
      </table></div>
    </section>
    <section class="cta-inline">
      <p>Tertarik memakai versi lengkapnya dengan data usaha Anda?</p>
      <a class="btn btn-primary" href="https://wa.me/${WA_NUMBER}" target="_blank" rel="noopener">Hubungi via WhatsApp</a>
    </section>
  </div>`;
}

function demoOpsi(list) {
  return list.map(b => `<option value="${esc(b.id)}">${esc(b.nama)} (stok ${angka(b.stok)} ${esc(b.satuan)})</option>`).join('');
}

function demoBaris(list) {
  return list.map(b => `<tr>
    <td class="mono">${esc(b.kode_sku)}</td><td><strong>${esc(b.nama)}</strong></td><td>${esc(b.kategori)}</td>
    <td class="num">${angka(b.stok)} ${esc(b.satuan)}</td><td class="num">${angka(b.stok_min)}</td><td>${chip(statusStok(b))}</td>
  </tr>`).join('');
}

function bindDemo(seq) {
  const form = $('#form-demo');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('#d-err');
    err.textContent = '';
    const jenis = $('input[name=jenis]:checked').value;
    const barangId = $('#d-barang').value;
    const jumlah = Math.floor(Number($('#d-jumlah').value));
    const b = demoState.barang.find(x => x.id === barangId);

    if (!b || !(jumlah > 0)) { err.textContent = 'Jumlah harus minimal 1.'; return; }
    if (jenis === 'keluar' && jumlah > Number(b.stok)) {
      err.textContent = 'Stok tidak cukup. Sisa ' + b.stok + ' ' + b.satuan + '.';
      return;
    }

    // Optimistic: stok di layar langsung berubah
    const stokSebelum = b.stok;
    b.stok = Number(b.stok) + (jenis === 'masuk' ? jumlah : -jumlah);
    refreshDemo();

    const btn = e.submitter;
    btn.disabled = true;
    try {
      const r = await panggilPost('demoTransaksi', {
        jenis: jenis,
        record: { barang_id: barangId, jumlah: jumlah, tanggal: hariIni() }
      }, { auth: false });
      if (seq !== navSeq) return;
      if (r && r.stokBaru !== undefined) b.stok = r.stokBaru;
      refreshDemo();
      toast('Transaksi demo tersimpan.');
    } catch (ex) {
      b.stok = stokSebelum;
      refreshDemo();
      err.textContent = ex.message;
    } finally {
      btn.disabled = false;
    }
  });
}

function refreshDemo() {
  const sel = $('#d-barang');
  const terpilih = sel ? sel.value : null;
  if (sel) sel.innerHTML = demoOpsi(demoState.barang);
  if (sel && terpilih) sel.value = terpilih;
  const tb = $('#tbody-demo');
  if (tb) tb.innerHTML = demoBaris(demoState.barang);
}

// ============================================
// LOGIN SUPERADMIN (PIN)
// ============================================

function viewLogin(seq) {
  tulisApp(seq, `
  <div class="login-wrap">
    <section class="login-side">
      <a class="brand" href="#/">${logoMark()}<span>GUDANGKU<small>SuperAdmin Panel</small></span></a>
      <div class="login-copy">
        <p class="eyebrow-light">Sistem administrasi gudang</p>
        <h1>Kendali penuh persediaan gudang dalam satu dasbor</h1>
        <p class="lead-light">Pantau arus barang masuk dan keluar, kelola data master, dan kirim peringatan stok menipis.</p>
        <ul class="hero-points light">
          <li>Catat barang masuk dan keluar dengan unggahan surat jalan</li>
          <li>Laporan stok dan grafik per bulan</li>
          <li>Terintegrasi dengan Google Sheets dan Drive</li>
        </ul>
      </div>
      <a class="small" href="#/demo">Lihat demo publik →</a>
    </section>
    <section class="login-main">
      <form id="form-login" class="card login-card" novalidate>
        <p class="eyebrow">Masuk SuperAdmin</p>
        <h1 class="h2">Selamat datang kembali</h1>
        <p class="muted">Masukkan PIN 6 angka untuk melanjutkan.</p>
        <label for="pin">PIN admin</label>
        <input id="pin" name="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6" placeholder="••••••" required>
        <p class="error" id="login-err" role="alert"></p>
        <button class="btn btn-primary btn-block" type="submit">Masuk ke dasbor</button>
      </form>
    </section>
  </div>`);

  $('#form-login').addEventListener('submit', async e => {
    e.preventDefault();
    const pin = $('#pin').value.trim();
    const err = $('#login-err');
    err.textContent = '';
    if (!/^\d{6}$/.test(pin)) { err.textContent = 'PIN harus 6 angka.'; return; }
    const btn = e.submitter;
    btn.disabled = true;
    btn.textContent = 'Memeriksa...';
    try {
      const r = await panggilPost('login', { pin: pin }, { auth: false });
      if (seq !== navSeq) return;
      sesi.token = r.token;
      sessionStorage.setItem('gk_token', r.token);
      setHash('admin/dashboard');
    } catch (ex) {
      err.textContent = ex.message;
      btn.disabled = false;
      btn.textContent = 'Masuk ke dasbor';
    }
  });
}
