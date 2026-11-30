# 🚀 Panduan Deployment MIKOWEEKS

Panduan lengkap untuk setup dan deployment website MIKOWEEKS dari awal hingga siap digunakan.

## 📋 Persyaratan

- Akun Google (untuk Apps Script & Drive)
- Node.js 18+ dan npm
- Akun Vercel/Netlify (opsional, untuk hosting)
- Text editor (VS Code recommended)

---

## BAGIAN 1: Setup Google Backend

### 1.1. Buat Google Spreadsheet Database

1. Buka [Google Sheets](https://sheets.google.com)
2. Buat spreadsheet baru
3. Beri nama: **MIKOWEEKS Database**
4. Copy **Spreadsheet ID** dari URL:
   ```
   https://docs.google.com/spreadsheets/d/SPREADSHEET_ID_INI/edit
   ```
5. Simpan ID ini untuk nanti

### 1.2. Buat Google Drive Folder untuk File Upload

1. Buka [Google Drive](https://drive.google.com)
2. Buat folder baru: **MIKOWEEKS Files**
3. Klik kanan folder → Bagikan → Ubah ke "Siapa saja yang memiliki link dapat melihat"
4. Copy **Folder ID** dari URL:
   ```
   https://drive.google.com/drive/folders/FOLDER_ID_INI
   ```
5. Simpan ID ini untuk nanti

### 1.3. Setup Google Apps Script

1. Buka [Google Apps Script](https://script.google.com)
2. Klik **New Project**
3. Beri nama: **MIKOWEEKS Backend API**

### 1.4. Upload Backend Files

Upload semua file dari folder `backend/` ke Apps Script:

1. `Code.gs` - Main router
2. `Config.gs` - Configuration
3. `Database.gs` - Database utilities
4. `Auth.gs` - Authentication
5. `Orders.gs` - Order management
6. `Files.gs` - File management
7. `Claims.gs` - Claim code system
8. `Admin.gs` - Admin management

**Cara upload:**
- Di Apps Script editor, klik **+** di sebelah Files
- Pilih **Script**
- Paste kode dari masing-masing file
- Beri nama sesuai dengan nama file (tanpa .gs)

### 1.5. Konfigurasi Backend

Edit file `Config.gs`:

```javascript
SPREADSHEET_ID: 'PASTE_SPREADSHEET_ID_ANDA_DI_SINI',
DRIVE_FOLDER_ID: 'PASTE_FOLDER_ID_ANDA_DI_SINI',
```

Ganti dengan ID yang Anda copy tadi.

### 1.6. Inisialisasi Database

1. Di Apps Script editor, pilih function: `setupDatabase`
2. Klik **Run** (▶️)
3. Authorize aplikasi (klik Review Permissions → pilih akun → Allow)
4. Tunggu hingga selesai
5. Cek spreadsheet Anda - seharusnya ada 7 sheet baru

### 1.7. Buat Akun OWNER

1. Di Apps Script editor, pilih function: `createOwnerAccount`
2. Klik **Run** (▶️)
3. Cek log (Ctrl/Cmd + Enter) untuk melihat credentials:
   ```
   Username: owner
   Password: owner123
   ```
4. ⚠️ **PENTING**: Ganti password ini setelah login pertama!

### 1.8. Deploy Web App

1. Klik **Deploy** → **New deployment**
2. Klik ⚙️ (gear icon) → pilih **Web app**
3. Isi konfigurasi:
   - **Description**: MIKOWEEKS API v1
   - **Execute as**: Me
   - **Who has access**: Anyone
4. Klik **Deploy**
5. Copy **Web App URL** yang diberikan
6. Simpan URL ini - Anda akan membutuhkannya untuk frontend

Format URL:
```
https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

---

## BAGIAN 2: Setup Frontend

### 2.1. Install Dependencies

```bash
cd mikoweeks
npm install
```

### 2.2. Konfigurasi Environment

Buat file `.env` dari template:

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_API_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
VITE_APP_NAME=MIKOWEEKS
VITE_WHATSAPP_ADMIN=6281234567890
```

Ganti `DEPLOYMENT_ID` dengan ID dari Web App URL Anda.

### 2.3. Test Development Server

```bash
npm run dev
```

Buka http://localhost:3000

### 2.4. Test Login Admin

1. Buka: http://localhost:3000/doni/admin/login
2. Login dengan:
   - Username: `owner`
   - Password: `owner123`
3. Jika berhasil, Anda akan masuk ke dashboard

---

## BAGIAN 3: Deploy Frontend ke Production

### Option A: Deploy ke Vercel

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Login:
   ```bash
   vercel login
   ```

3. Deploy:
   ```bash
   npm run build
   vercel --prod
   ```

4. Set environment variables di Vercel dashboard:
   - `VITE_API_URL`
   - `VITE_WHATSAPP_ADMIN`

### Option B: Deploy ke Netlify

1. Install Netlify CLI:
   ```bash
   npm i -g netlify-cli
   ```

2. Login:
   ```bash
   netlify login
   ```

3. Deploy:
   ```bash
   npm run build
   netlify deploy --prod --dir=dist
   ```

4. Set environment variables di Netlify dashboard

---

## BAGIAN 4: Konfigurasi Website

### 4.1. Update Kontak WhatsApp

1. Login ke admin dashboard
2. Buka **Pengaturan Website**
3. Masukkan nomor WhatsApp admin
4. Format: 6281234567890 (kode negara + nomor tanpa 0 di depan)

### 4.2. Update Social Media

Edit di Admin Settings atau langsung di `src/components/layout/Footer.jsx`:
- Instagram username
- Facebook page
- Email kontak

### 4.3. Customize Logo

Ganti placeholder logo:
1. Buat logo Anda (format SVG/PNG)
2. Ganti file di `public/favicon.svg`
3. Update logo di `src/components/layout/Navbar.jsx`

---

## BAGIAN 5: Testing

### 5.1. Test Customer Flow

1. Buka landing page
2. Klik "Pesan Sekarang" - pastikan WhatsApp link bekerja
3. Admin login dan buat pesanan baru
4. Copy USER ID yang di-generate
5. Buka halaman "Cek Pesanan"
6. Masukkan USER ID
7. Pastikan pesanan muncul

### 5.2. Test File Upload

1. Login sebagai admin
2. Pilih pesanan
3. Upload file (PDF, Word, etc.)
4. Pastikan file tersimpan di Google Drive
5. Cek di folder Drive Anda

### 5.3. Test Claim System

1. Admin: Generate claim code untuk pesanan yang selesai
2. Copy kode claim (6 karakter)
3. Sebagai customer: buka halaman cek pesanan
4. Klik "CLAIM" pada pesanan
5. Masukkan kode claim
6. Pastikan berhasil dan bisa download file

### 5.4. Test Multi-Admin

1. Owner: buat akun admin baru di "Manajemen Admin"
2. Logout
3. Login dengan akun admin baru
4. Test bahwa kedua admin bisa bekerja bersamaan
5. Test permission (OPERATOR tidak bisa akses menu OWNER)

---

## BAGIAN 6: Keamanan & Maintenance

### 6.1. Ganti Password Default

**WAJIB dilakukan setelah setup!**

1. Login sebagai owner
2. Buka Manajemen Admin
3. Edit akun owner
4. Ganti password dari `owner123` ke password kuat

### 6.2. Backup Database

Setup backup otomatis:

1. Buka Spreadsheet
2. File → Make a copy
3. Setup backup rutin (manual atau otomatis)

Atau gunakan script backup:

```javascript
function backupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const backup = ss.copy('MIKOWEEKS Backup ' + new Date().toISOString());
  Logger.log('Backup created: ' + backup.getId());
}
```

Jalankan manual atau setup trigger otomatis.

### 6.3. Monitor Activity Logs

1. Login admin dashboard
2. Buka "Riwayat Aktivitas"
3. Review aktivitas admin secara berkala
4. Cek akses tidak sah

### 6.4. Update Apps Script Deployment

Jika ada perubahan kode backend:

1. Edit file di Apps Script
2. Klik **Deploy** → **Manage deployments**
3. Klik ✏️ (edit) deployment aktif
4. Pilih **New version**
5. Klik **Deploy**

---

## BAGIAN 7: Troubleshooting

### Error: "Script has been disabled"

**Solusi:**
1. Buka Apps Script project
2. Klik Deploy → Manage deployments
3. Pastikan deployment aktif

### Error: "Spreadsheet not found"

**Solusi:**
1. Cek SPREADSHEET_ID di Config.gs
2. Pastikan akun Apps Script sama dengan owner spreadsheet
3. Re-authorize script

### Error: "Drive folder not accessible"

**Solusi:**
1. Cek DRIVE_FOLDER_ID di Config.gs
2. Pastikan folder sharing settings = "Anyone with link"
3. Re-authorize script

### Frontend tidak connect ke backend

**Solusi:**
1. Cek VITE_API_URL di file .env
2. Pastikan Apps Script deployed sebagai Web App
3. Pastikan "Who has access" = Anyone
4. Test API URL langsung di browser
5. Rebuild frontend: `npm run build`

### Claim code tidak valid terus

**Solusi:**
1. Pastikan kode diketik dengan benar (huruf besar semua)
2. Cek apakah claim sudah expired
3. Cek di sheet CLAIMS apakah attempt_count sudah maximal
4. Generate claim code baru jika perlu

### File upload gagal

**Solusi:**
1. Cek ukuran file (max ~50MB)
2. Pastikan folder Drive accessible
3. Cek quota Google Drive
4. Pastikan format base64 encoding benar

---

## BAGIAN 8: Customization

### Ubah Warna Brand

Edit `tailwind.config.js`:

```javascript
primary: {
  50: '#f0f9ff',
  100: '#e0f2fe',
  // ... dst
  600: '#0284c7', // Warna utama
  // ... dst
}
```

### Tambah Layanan Baru

1. Admin dashboard → Pengaturan Website
2. Atau edit langsung di `src/pages/LandingPage.jsx`:

```javascript
const services = [
  // ... layanan existing
  {
    title: 'Layanan Baru',
    icon: '🆕',
    description: 'Deskripsi layanan',
  },
]
```

### Ubah URL Admin Login

Default: `/doni/admin/login`

Ubah di:
1. `src/App.jsx` - route definition
2. `src/pages/admin/AdminLogin.jsx` - redirect path

---

## ✅ Checklist Deployment

Gunakan checklist ini untuk memastikan semua sudah setup:

**Backend:**
- [ ] Spreadsheet dibuat
- [ ] Drive folder dibuat
- [ ] Apps Script project dibuat
- [ ] Semua file backend di-upload
- [ ] Config.gs diisi dengan ID yang benar
- [ ] setupDatabase() dijalankan
- [ ] createOwnerAccount() dijalankan
- [ ] Web App deployed
- [ ] Test API URL di browser

**Frontend:**
- [ ] npm install berhasil
- [ ] .env file dibuat dan diisi
- [ ] npm run dev berjalan
- [ ] Test login admin berhasil
- [ ] Build production berhasil
- [ ] Deploy ke hosting (Vercel/Netlify)
- [ ] Environment variables di-set di hosting

**Testing:**
- [ ] Customer bisa cek pesanan
- [ ] Admin bisa buat pesanan
- [ ] Admin bisa upload file
- [ ] Generate claim code berhasil
- [ ] Validate claim berhasil
- [ ] Download file berhasil
- [ ] Multi-admin bisa login bersamaan

**Keamanan:**
- [ ] Password owner sudah diganti
- [ ] WhatsApp number sudah diisi
- [ ] Social media links sudah diisi
- [ ] Logo sudah diganti
- [ ] Backup database setup

---

## 📞 Support

Jika mengalami masalah:

1. Cek log error di browser console (F12)
2. Cek log Apps Script (View → Logs)
3. Review dokumentasi ini lagi
4. Cek file README.md untuk info tambahan

---

**Selamat! Website MIKOWEEKS Anda siap digunakan! 🎉**
