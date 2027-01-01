# PANDUAN INSTALASI — GudangKu

Aplikasi manajemen gudang dengan arsitektur **frontend terpisah + Google Apps Script sebagai REST API**.

```
Frontend (GitHub Pages)  ──fetch JSON──▶  Backend (Google Apps Script)  ──▶  Google Sheets + Drive + Gmail
index.html, css/, js/                    Kode.gs, Modul_CRM.gs, Modul_Migrasi.gs
```

**Fitur:** landing page publik, mode demo, dasbor + grafik, data master (barang, supplier, pelanggan), transaksi masuk/keluar dengan scan barcode dan unggah surat jalan, pesan kontak, **CRM calon pelanggan**, **migrasi data CSV** dengan pratinjau, laporan persediaan, notifikasi stok menipis, dan pengaturan.

---

## Bagian A — Backend (Google Apps Script)

Berkas backend **tidak** masuk ZIP frontend. Ketiganya disalin satu per satu ke editor Apps Script.

1. Buka **https://script.google.com** → **Proyek Baru**. Beri nama **GudangKu**.
2. Di panel kiri, file bawaan `Code.gs` → klik, hapus isinya, lalu tempel isi **`Kode.gs`** dan ganti nama file menjadi **`Kode`**.
3. Klik **+** (Tambah file) → **Script** → beri nama **`Modul_CRM`** → tempel isi **`Modul_CRM.gs`**.
4. Ulangi langkah 3 untuk **`Modul_Migrasi`** → tempel isi **`Modul_Migrasi.gs`**.
5. Simpan semua (Ctrl+S).
6. Pilih fungsi **`setupAppEnvironment`** di dropdown atas → klik **▶ Run**.
7. Klik **Review permissions** → pilih akun Google Anda → **Advanced → Go to GudangKu (unsafe)** → **Allow**.
8. Buka **Execution log** (menu View → Logs). Pastikan muncul `✅ Setup selesai` dan **catat PIN SuperAdmin awal** (6 angka).
   - ⚠️ **JANGAN jalankan setupAppEnvironment lagi.** Jika dijalankan ulang, program hanya memberi peringatan dan tidak mengubah apa pun.
9. Cek Google Drive: folder **📁 GudangKu** dan file **🗃️ Database — GudangKu** sudah ada.
10. Klik **Deploy → New deployment → ⚙ Select type → Web app**:
    - Description: `v1`
    - Execute as: **Me**
    - Who has access: **Anyone**
    - Klik **Deploy**, lalu **salin URL yang berakhiran `/exec`**.

> **Setiap kali kode backend diubah:** Deploy → **Manage deployments** → ikon pensil → Version **New version** → Deploy. URL tetap sama.

---

## Bagian B — Konfigurasi Frontend

Buka **`js/config.js`** dengan Notepad atau VS Code lalu isi:

| Variabel | Isi |
|---|---|
| `GAS_URL` | URL `/exec` dari langkah 10 di atas |
| `WA_NUMBER` | Nomor WhatsApp Anda, format `62812…` tanpa `+` |
| `VIDEO_URL` | Link embed YouTube (opsional). Kosong = bagian video disembunyikan |
| `TESTIMONI` | Testimoni asli pengguna (opsional). Kosong = bagian disembunyikan |

**Screenshot landing page:** letakkan tiga gambar di folder **`img/`** dengan nama `screenshot-1.png`, `screenshot-2.png`, dan `screenshot-3.png`. Ukuran disarankan 1280×800.

**Pertama kali masuk:** buka situs → menu **Masuk SuperAdmin** → isi PIN dari log. Setelah itu segera ganti PIN di menu **Pengaturan → Ubah PIN SuperAdmin**.

---

## Bagian C — Deploy ke GitHub Pages

Ikuti urutan ini. Pastikan **folder yang di-`git init` adalah folder yang berisi `index.html` secara langsung** (folder hasil ekstrak ZIP, bukan folder induknya).

**C1. Install Git** — Windows: https://git-scm.com/download/win (pengaturan default). Mac: ketik `git --version` di Terminal lalu ikuti instalasi otomatis.

**C2. Buat akun GitHub** di https://github.com (jika belum punya). Username akan menjadi bagian alamat situs: `username.github.io`.

**C3. Setup identitas Git** (sekali saja):
```bash
git config --global user.name "Nama Anda"
git config --global user.email "email-akun-github@contoh.com"
```

**C4. Buat repository baru** di GitHub: tombol **+** → **New repository** → nama misalnya `gudangku` → pilih **Public** → **JANGAN** centang README, .gitignore, atau license → **Create repository**. Biarkan halaman ini terbuka.

**C5. Ekstrak ZIP** `gudangku-frontend.zip`. Isi folder hasil ekstrak harus langsung berisi `index.html`, `css/`, `js/`, `img/`.

**C6. Masuk ke folder tersebut lewat terminal** (PowerShell atau Git Bash di Windows; Terminal di Mac):
```bash
cd "C:\Users\NAMA-ANDA\Downloads\gudangku-frontend"
dir
```
Pastikan `index.html` **terlihat di daftar** sebelum lanjut. Jika tidak terlihat, Anda berada di folder yang salah.

**C7. Inisialisasi dan kirim** (jalankan satu per satu):
```bash
git init
git add .
git commit -m "Versi pertama GudangKu"
git branch -M main
git remote add origin https://github.com/USERNAME/gudangku.git
git push -u origin main
```
- Ganti `USERNAME` dengan username GitHub Anda.
- Saat `git push` meminta password: GitHub **tidak** menerima password akun biasa. Buat **Personal Access Token** di GitHub → **Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token**, centang scope **repo**, lalu pakai token tersebut sebagai password. Karakter tidak akan tampak saat mengetik; itu normal.

**C8. Aktifkan GitHub Pages:** repository → **Settings → Pages** → **Build and deployment**: Source **Deploy from a branch** → Branch **main**, folder **/ (root)** → **Save**. Tunggu 1–2 menit.

**C9. Buka situs:** `https://USERNAME.github.io/gudangku/`

**Cara memperbarui setelah ada perubahan file** (di folder yang sama):
```bash
git add .
git commit -m "Update tampilan"
git push
```

---

## Bagian D — Uji Cepat

- [ ] Landing page tampil lengkap dengan styling (bukan teks polos)
- [ ] Tombol **Coba Demo** membuka demo dan data contoh tampil
- [ ] Form **Hubungi Saya** terkirim dan muncul di sheet `Pesan_Kontak`
- [ ] Login PIN berhasil dan dasbor tampil
- [ ] Catat barang masuk → stok di sheet `Barang` bertambah; file surat jalan muncul di folder Uploads
- [ ] Catat barang keluar melebihi stok → sistem menolak
- [ ] Ubah menu dengan klik, dan URL hanya berganti hash (`#/admin/...`) tanpa reload
- [ ] Buka dari HP: menu berubah menjadi tombol **Menu**
- [ ] Migrasi: unduh template, isi 2–3 baris, pratinjau, lalu jalankan
- [ ] Pengaturan → aktifkan notifikasi, isi email, klik **Kirim notifikasi sekarang**

---

## Bagian E — Troubleshooting

| Gejala | Penyebab | Solusi |
|---|---|---|
| Halaman tampil tanpa styling, konsol menunjukkan 404 | File tidak berada di struktur folder yang benar | Pastikan `css/` dan `js/` ada di dalam folder yang sama dengan `index.html` |
| `fatal: not a git repository` | `git init` belum dijalankan atau folder salah | Jalankan `dir`, pastikan `index.html` terlihat, lalu `git init` |
| GitHub Pages menampilkan 404 | Folder atau branch salah di Settings → Pages | Source: branch `main`, folder `/ (root)`. Pastikan `index.html` ada di root repository |
| Data tidak muncul, muncul "Tidak bisa terhubung ke server" | `GAS_URL` belum diisi atau deployment belum "Anyone" | Periksa `js/config.js`, lalu deploy ulang dengan Who has access: **Anyone** |
| "Sesi berakhir" setelah beberapa jam | Sesi admin berlaku 6 jam | Masuk ulang dengan PIN |
| "Terlalu banyak percobaan" saat login | 5 kali PIN salah | Tunggu 10 menit |
| Grafik tidak muncul, muncul pesan Chart.js | CDN Chart.js tidak bisa dimuat | Periksa koneksi internet |
| Email notifikasi tidak terkirim | Notifikasi belum diaktifkan, email belum diisi, atau trigger belum terpasang | Pengaturan → aktifkan, isi email. Di editor GAS jalankan `pasangTrigger` sekali |
| Setelah ubah kode backend, perilaku tidak berubah | Deployment belum diperbarui | Manage deployments → New version → Deploy |
| Impor CSV gagal "Kolom wajib belum ada" | Judul kolom `nama` (atau `kode_sku` untuk barang) tidak ada | Sesuaikan judul kolom dengan template |

---

## Catatan Keamanan & Batasan Versi Ini

- **Login memakai PIN SuperAdmin**, bukan login Google. Ganti PIN secara berkala. Pengunjung hanya bisa membuka landing page dan mode demo (data terpisah di sheet `Demo_*`).
- Kunci login bersifat **global** untuk seluruh pengguna selama 10 menit setelah 5 kali PIN salah. Cocok untuk skala kecil; untuk skala besar, gunakan login Google.
- Kuota Google: email Gmail biasa sekitar 100 email/hari. Notifikasi hanya dikirim sekali sehari, sehingga aman.
- Google Apps Script memiliki batas waktu eksekusi sekitar 6 menit. Impor CSV dibatasi 2.000 baris per proses.
- Versi ini **belum** mencakup: stock opname, laporan PDF otomatis, dan login Google. Bisa ditambahkan di tahap berikutnya.
- Jangan masukkan PIN, token, atau URL GAS ke repository publik selain `GAS_URL` yang memang publik.
