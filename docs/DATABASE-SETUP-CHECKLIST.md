# ✅ Database Setup Checklist - MIKOWEEKS

Print dokumen ini dan centang satu-satu sambil setup.

---

## 📋 PERSIAPAN

- [ ] Browser sudah login ke akun Google
- [ ] Project frontend sudah di-download
- [ ] Node.js sudah terinstall
- [ ] Text editor siap (VS Code, Notepad++, dll)
- [ ] Notepad terbuka untuk nyatet ID

---

## 🗄️ GOOGLE SPREADSHEET

- [ ] Buka https://sheets.google.com
- [ ] Klik Blank (spreadsheet baru)
- [ ] Rename jadi: **MIKOWEEKS Database**
- [ ] Copy Spreadsheet ID dari URL
- [ ] Paste ID ke notepad (label: SPREADSHEET_ID)

**Spreadsheet ID saya:**
```
_________________________________
```

---

## 📁 GOOGLE DRIVE FOLDER

- [ ] Buka https://drive.google.com
- [ ] Buat folder baru: **MIKOWEEKS Files**
- [ ] Klik kanan folder → Share
- [ ] Ubah access jadi: **Anyone with the link**
- [ ] Role: **Viewer**
- [ ] Copy link
- [ ] Copy Folder ID dari link
- [ ] Paste ID ke notepad (label: FOLDER_ID)

**Folder ID saya:**
```
_________________________________
```

---

## ⚙️ GOOGLE APPS SCRIPT

- [ ] Buka https://script.google.com
- [ ] Klik **+ New project**
- [ ] Rename project: **MIKOWEEKS Backend**
- [ ] Hapus kode default

---

## 📝 UPLOAD BACKEND CODE (1 FILE!)

- [ ] Buka file: `backend/MIKOWEEKS-BACKEND-ALL-IN-ONE.gs`
- [ ] Select All (Ctrl+A)
- [ ] Copy (Ctrl+C)
- [ ] Paste ke Apps Script editor (Ctrl+V)
- [ ] Save (Ctrl+S)

**✅ ID sudah otomatis terisi!**
- Spreadsheet: `1QcwCZThNEFgfnS-tMkQ5NciWYh1RfZZZLybhBxN-cKg`
- Drive Folder: `1FzinIpSg96nc2Oc9C0QMZyoyHt_XT40Q`

---

## 🔧 INISIALISASI DATABASE

- [ ] Dropdown function → pilih **setupDatabase**
- [ ] Klik Run (▶️)
- [ ] Klik Review Permissions → Allow
- [ ] Tunggu selesai (~5 detik)
- [ ] View → Logs untuk lihat hasil
- [ ] Buka spreadsheet, cek ada 7 sheet:
  - [ ] ORDERS
  - [ ] ADMINS
  - [ ] FILES
  - [ ] CLAIMS
  - [ ] SETTINGS
  - [ ] ACTIVITY_LOGS
  - [ ] METADATA

---

## 👤 BUAT AKUN OWNER

- [ ] Dropdown function → pilih **createOwnerAccount**
- [ ] Klik Run (▶️)
- [ ] View → Logs
- [ ] Catat credentials:
  - Username: **owner**
  - Password: **owner123**

**⚠️ Reminder: Ganti password setelah login pertama!**

---

## 🌐 DEPLOY WEB APP

- [ ] Klik Deploy → New deployment
- [ ] Klik ⚙️ icon → pilih Web app
- [ ] Description: `MIKOWEEKS API v1`
- [ ] Execute as: **Me**
- [ ] Who has access: **Anyone**
- [ ] Klik Deploy
- [ ] Copy Web App URL
- [ ] Paste URL ke notepad (label: API_URL)

**Web App URL saya:**
```
_______________________________________________________
```

---

## 🔗 HUBUNGKAN FRONTEND

- [ ] Buka folder project
- [ ] Copy file `.env.example` → rename jadi `.env`
- [ ] Buka file `.env`
- [ ] Ganti VITE_API_URL dengan Web App URL
- [ ] Ganti VITE_WHATSAPP_ADMIN dengan nomor WA
- [ ] Save file

**Nomor WhatsApp saya (format: 6281234567890):**
```
_________________________________
```

---

## ✅ TESTING

### Test 1: Backend API
- [ ] Buka browser
- [ ] Paste Web App URL ke address bar
- [ ] Harusnya muncul: `{"success":true,"message":"MIKOWEEKS API is running"}`

### Test 2: Frontend Login
- [ ] Buka terminal di folder project
- [ ] Jalankan: `npm run dev`
- [ ] Buka: http://localhost:3000/doni/admin/login
- [ ] Login: username `owner`, password `owner123`
- [ ] Harusnya masuk dashboard admin

### Test 3: Buat Pesanan
- [ ] Dashboard → Pesanan → Buat Pesanan
- [ ] Isi form test
- [ ] Copy USER ID yang di-generate
- [ ] Buka: http://localhost:3000/cek-pesanan
- [ ] Masukkan USER ID
- [ ] Harusnya data pesanan muncul

---

## 🔐 POST-SETUP (WAJIB!)

- [ ] Ganti password owner:
  - [ ] Dashboard → Manajemen Admin
  - [ ] Edit owner
  - [ ] Password baru: **_________________**
- [ ] Backup spreadsheet:
  - [ ] File → Make a copy
  - [ ] Simpan di Drive

---

## 🎉 SELESAI!

Setup database selesai! Website siap dipakai.

**Tanggal setup:** __________________

**Catatan tambahan:**
```




```

---

## 📞 Support Docs

Kalau ada masalah, baca:
- `docs/SETUP-DATABASE-SIMPLE.md` - Panduan detail
- `docs/DEPLOYMENT.md` - Dokumentasi lengkap
- `backend/README.md` - Info backend API

---

**Dibuat dengan ❤️ untuk MIKOWEEKS**
