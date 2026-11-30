# 🗄️ Setup Database MIKOWEEKS - Panduan Simpel

Ikuti langkah-langkah ini dengan teliti. Total waktu: **~15 menit**.

---

## 📌 STEP 1: Buat Google Spreadsheet (Database)

1. **Buka browser**, ke: https://sheets.google.com
2. Klik **Blank** (spreadsheet kosong)
3. Beri nama: **`MIKOWEEKS Database`** (klik judul di kiri atas)
4. Lihat URL di address bar:
   ```
   https://docs.google.com/spreadsheets/d/1AbC2DeF3GhI4JkL/edit
                                          ^^^^^^^^^^^^^^^^^
                                          INI SPREADSHEET ID
   ```
5. **Copy ID-nya** (bagian antara `/d/` dan `/edit`)
6. Paste ke notepad dulu, butuh nanti

**✅ Selesai? Spreadsheet masih kosong, nanti diisi otomatis.**

---

## 📁 STEP 2: Buat Google Drive Folder (Penyimpanan File)

1. Buka: https://drive.google.com
2. Klik **+ New** → **Folder**
3. Nama folder: **`MIKOWEEKS Files`**
4. **Klik kanan** folder yang baru dibuat → **Share**
5. Di bagian "General access", klik **Restricted** → ubah jadi **Anyone with the link**
6. Role: **Viewer** (biar customer bisa download tapi gak bisa edit)
7. Klik **Copy link** → **Done**
8. Link yang di-copy bentuknya:
   ```
   https://drive.google.com/drive/folders/1XyZ9AbC8DeF7GhI
                                           ^^^^^^^^^^^^^^^
                                           INI FOLDER ID
   ```
9. **Copy ID-nya** (bagian paling akhir setelah `/folders/`)
10. Paste ke notepad

**✅ Selesai? Folder siap untuk menyimpan file pesanan.**

---

## ⚙️ STEP 3: Buat Google Apps Script Project (Backend API)

1. Buka: https://script.google.com
2. Klik **+ New project** (pojok kiri atas)
3. Ganti nama project: **`MIKOWEEKS Backend`** (klik "Untitled project" di atas)
4. Hapus kode default (`function myFunction() {...}`)

**✅ Selesai? Editor kosong, siap diisi kode.**

---

## 📝 STEP 4: Upload Backend Code (1 FILE SAJA!)

**GAMPANG! Cuma 1 file, ga perlu 8 file!**

1. Buka file: `D:\PROJECTGABUT\New folder (2)\backend\MIKOWEEKS-BACKEND-ALL-IN-ONE.gs`
2. **Select All** (Ctrl+A)
3. **Copy** (Ctrl+C)
4. Balik ke Apps Script editor
5. **Paste** (Ctrl+V) - replace semua kode default
6. **Save** (Ctrl+S)

**✅ Selesai? ID Spreadsheet dan Drive Folder SUDAH OTOMATIS TERISI!**

Karena ID sudah saya masukkan dari link yang Anda kirim:
- Spreadsheet: `1QcwCZThNEFgfnS-tMkQ5NciWYh1RfZZZLybhBxN-cKg` ✅
- Drive Folder: `1FzinIpSg96nc2Oc9C0QMZyoyHt_XT40Q` ✅

---

## 🔧 STEP 5: Inisialisasi Database

Sekarang jalankan fungsi untuk setup sheet otomatis:

1. Di editor Apps Script, cari **dropdown function** di toolbar atas (default: "Select function")
2. Klik dropdown → pilih **`setupDatabase`**
3. Klik tombol **▶️ Run** (di sebelah dropdown)
4. Pop-up "Authorization required" muncul:
   - Klik **Review Permissions**
   - Pilih akun Google Anda
   - Klik **Advanced** → **Go to MIKOWEEKS Backend (unsafe)**
   - Klik **Allow**
5. Tunggu ~5 detik sampai selesai
6. Klik **View** → **Logs** (atau Ctrl+Enter) untuk lihat hasilnya

**Expected output:**
```
Database setup complete! Created 7 sheets.
```

7. **Buka spreadsheet Anda** (dari Step 1)
8. Cek bagian bawah - sekarang ada **7 sheet tab**:
   - ORDERS
   - ADMINS
   - FILES
   - CLAIMS
   - SETTINGS
   - ACTIVITY_LOGS
   - METADATA

**✅ Selesai? Database siap dipakai!**

---

## 👤 STEP 6: Buat Akun Owner (Admin Pertama)

1. Di dropdown function, pilih **`createOwnerAccount`**
2. Klik **▶️ Run**
3. Tunggu selesai
4. Klik **View** → **Logs**

**Expected output:**
```
Owner account created!
Username: owner
Password: owner123
⚠️ CHANGE THIS PASSWORD AFTER FIRST LOGIN!
```

5. **Catat username & password ini** (tapi ganti nanti setelah login pertama)

**✅ Selesai? Akun admin owner sudah dibuat.**

---

## 🌐 STEP 7: Deploy Web App (Publish API)

Sekarang backend perlu di-publish supaya bisa diakses frontend:

1. Klik **Deploy** (pojok kanan atas) → **New deployment**
2. Klik **⚙️ icon** (di sebelah "Select type") → pilih **Web app**
3. Isi konfigurasi:
   - **Description**: `MIKOWEEKS API v1`
   - **Execute as**: **Me** (akun Anda)
   - **Who has access**: **Anyone** ⚠️ (penting!)
4. Klik **Deploy**
5. Pop-up muncul dengan **Web app URL**:
   ```
   https://script.google.com/macros/s/AKfycbz.../exec
   ```
6. **COPY URL INI** → paste ke notepad
7. Klik **Done**

**✅ Selesai? Backend API sudah live dan bisa diakses!**

---

## 🔗 STEP 8: Hubungkan Frontend ke Backend

Sekarang kasih tahu frontend URL backend-nya:

1. Buka folder project: `D:\PROJECTGABUT\New folder (2)\`
2. Cari file **`.env.example`**
3. **Copy** file tersebut, rename jadi **`.env`** (tanpa `.example`)
4. Buka file `.env` dengan text editor
5. Ganti baris ini:
   ```
   VITE_API_URL=YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE
   ```
   Jadi:
   ```
   VITE_API_URL=https://script.google.com/macros/s/AKfycbz.../exec
   ```
   (Paste URL dari Step 7)

6. Ganti juga nomor WhatsApp:
   ```
   VITE_WHATSAPP_ADMIN=6281234567890
   ```
   (Format: kode negara + nomor tanpa 0 di depan)

7. **Save** file `.env`

**✅ Selesai? Frontend sekarang terhubung ke backend!**

---

## ✅ STEP 9: Test Setup

Sekarang test apakah semuanya berfungsi:

### Test 1: Backend API

1. Buka browser
2. Paste **Web App URL** (dari Step 7) ke address bar
3. Tekan Enter
4. Harusnya muncul:
   ```json
   {"success":true,"message":"MIKOWEEKS API is running"}
   ```

**❌ Kalau error?**
- Cek deployment di Apps Script: Deploy → Manage deployments
- Pastikan "Who has access" = Anyone

### Test 2: Frontend Login Admin

1. Buka terminal/PowerShell di folder project
2. Jalankan:
   ```powershell
   npm run dev
   ```
3. Buka browser: http://localhost:3000
4. Klik navbar → **Admin** (atau langsung ke: http://localhost:3000/doni/admin/login)
5. Login dengan:
   - **Username**: `owner`
   - **Password**: `owner123`
6. Harusnya masuk ke **Dashboard Admin**

**❌ Kalau gagal login?**
- Buka browser console (F12) → tab Console
- Lihat error message
- Cek file `.env` sudah benar belum
- Restart dev server: Ctrl+C, lalu `npm run dev` lagi

### Test 3: Buat Pesanan Pertama

1. Di dashboard admin, klik **Pesanan** → **Buat Pesanan**
2. Isi form:
   - Nama: `Test Customer`
   - WhatsApp: `081234567890`
   - Layanan: `Laporan PKL`
   - Deskripsi: `Test pesanan pertama`
   - Status: `Menunggu`
3. Klik **Simpan**
4. **Copy USER ID** yang muncul (contoh: `48213`)
5. Buka halaman: http://localhost:3000/cek-pesanan
6. Masukkan USER ID
7. Klik **Cek Pesanan**
8. Harusnya data pesanan muncul!

**✅ Semua test berhasil? Database setup SELESAI!**

---

## 🎉 SELESAI!

Backend dan database sudah berfungsi! Sekarang Anda bisa:

- ✅ Buat pesanan dari admin dashboard
- ✅ Customer cek pesanan dengan USER ID
- ✅ Upload file ke Google Drive
- ✅ Generate claim code
- ✅ Customer download file dengan claim

---

## 🔐 JANGAN LUPA!

**⚠️ WAJIB dilakukan setelah setup:**

1. **Ganti password owner:**
   - Login sebagai owner
   - Dashboard → Manajemen Admin
   - Edit akun owner
   - Ganti password dari `owner123` ke password kuat

2. **Backup spreadsheet:**
   - Buka spreadsheet
   - File → Make a copy
   - Simpan backup ini sebagai cadangan

---

## 🆘 Troubleshooting Umum

### "Authorization required" terus muncul
- Klik "Review Permissions" → pilih akun → Allow
- Kalau masih error, cek akun Google yang dipakai sama dengan owner spreadsheet

### "Spreadsheet not found"
- Cek SPREADSHEET_ID di Config.gs sudah benar
- Buka spreadsheet, copy ID lagi dari URL

### "Drive folder not accessible"
- Cek DRIVE_FOLDER_ID di Config.gs
- Pastikan folder sharing = "Anyone with the link"

### Frontend tidak connect
- Cek VITE_API_URL di file .env (ada atau tidak?)
- Restart dev server: Ctrl+C, lalu `npm run dev`
- Clear browser cache

### Login gagal terus
- Cek username/password (case-sensitive)
- Cek browser console untuk error
- Pastikan createOwnerAccount() sudah dijalankan

---

## 📚 Next Steps

Setelah database setup berhasil:

1. **Customize website**: Ganti logo, warna, konten
2. **Deploy ke production**: Vercel/Netlify (lihat `DEPLOYMENT.md`)
3. **Buat admin tambahan**: Dashboard → Manajemen Admin
4. **Test semua fitur**: Upload file, claim code, dll

**Dokumentasi lengkap**: Baca `docs/DEPLOYMENT.md`

---

**Happy coding! 🚀**
