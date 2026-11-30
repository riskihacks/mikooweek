# ⚡ MIKOWEEKS - Quick Start (5 Menit!)

Setup database backend dalam 5 menit. Ikuti step ini berurutan.

---

## 🎯 Yang Anda Butuhkan

- [x] Akun Google
- [x] Project frontend sudah di-download
- [x] Browser (Chrome/Edge)

---

## 🚀 Setup Backend (3 Langkah)

### 1️⃣ Buka Google Apps Script

1. Buka: **https://script.google.com**
2. Klik **+ New project**
3. Rename: **MIKOWEEKS Backend**
4. Hapus kode default

### 2️⃣ Copy-Paste Kode Backend

1. Buka file: `backend/MIKOWEEKS-BACKEND-ALL-IN-ONE.gs`
2. **Select All** (Ctrl+A) → **Copy** (Ctrl+C)
3. **Paste** ke Apps Script (Ctrl+V)
4. **Save** (Ctrl+S)

✅ **ID Spreadsheet & Drive Folder sudah otomatis terisi!**

### 3️⃣ Jalankan 2 Function

**A. Setup Database:**
1. Dropdown function → pilih **`setupDatabase`**
2. Klik **Run** (▶️)
3. Pop-up muncul → **Review Permissions** → Allow
4. Tunggu 5 detik
5. Lihat log: `✅ Database setup complete!`

**B. Buat Akun Owner:**
1. Dropdown function → pilih **`createOwnerAccount`**
2. Klik **Run** (▶️)
3. Lihat log:
   ```
   Username: owner
   Password: owner123
   ```

✅ **Backend siap!**

---

## 🌐 Deploy API (1 Langkah)

1. Klik **Deploy** → **New deployment**
2. Klik **⚙️ icon** → pilih **Web app**
3. Settings:
   - Execute as: **Me**
   - Who has access: **Anyone** ⚠️
4. Klik **Deploy**
5. **Copy Web App URL** (contoh: `https://script.google.com/macros/s/AKfy...`)

✅ **API sudah live!**

---

## 🔗 Hubungkan Frontend (2 Langkah)

### 1️⃣ Buat File .env

1. Copy file `.env.example` → rename jadi `.env`
2. Buka `.env` dengan text editor

### 2️⃣ Isi API URL

Ganti baris ini:
```
VITE_API_URL=YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE
```

Jadi (paste URL dari Deploy tadi):
```
VITE_API_URL=https://script.google.com/macros/s/AKfycbz.../exec
```

Ganti juga nomor WhatsApp:
```
VITE_WHATSAPP_ADMIN=6281234567890
```

**Save** file `.env`

✅ **Frontend terhubung!**

---

## ✅ Test (3 Langkah)

### 1️⃣ Test API

Buka Web App URL di browser → harusnya muncul:
```json
{"status":"ok","message":"MIKOWEEKS API is running"}
```

### 2️⃣ Test Frontend Login

```powershell
npm run dev
```

Buka: http://localhost:3000/doni/admin/login

Login:
- Username: `owner`
- Password: `owner123`

Harusnya masuk dashboard! 🎉

### 3️⃣ Test Buat Pesanan

1. Dashboard → Pesanan → Buat Pesanan
2. Isi form test
3. Copy USER ID (contoh: `ORD-00001`)
4. Buka: http://localhost:3000/cek-pesanan
5. Masukkan USER ID → harusnya muncul!

✅ **Semua berfungsi!**

---

## 🎉 SELESAI!

Website MIKOWEEKS sudah berjalan lengkap:

✅ Backend API live di Google Apps Script  
✅ Database di Google Sheets (7 sheets)  
✅ File storage di Google Drive  
✅ Frontend berjalan di localhost  
✅ Login admin berhasil  
✅ Buat pesanan berhasil  

---

## 🔐 Jangan Lupa!

**⚠️ WAJIB setelah setup:**

1. **Ganti password owner:**
   - Dashboard → Manajemen Admin
   - Edit owner → password baru

2. **Backup spreadsheet:**
   - Spreadsheet → File → Make a copy

3. **Copy assets:**
   - Logo: `logo.png` → `public/`
   - Background: `mountain-bg.jpg` → `public/`

---

## 📚 Dokumentasi Lengkap

- **Setup Detail**: `docs/SETUP-DATABASE-SIMPLE.md`
- **Checklist**: `docs/DATABASE-SETUP-CHECKLIST.md`
- **Deployment Full**: `docs/DEPLOYMENT.md`
- **Testing**: `docs/TESTING.md`

---

## 🆘 Troubleshooting

**❌ "Script has been disabled"**
→ Deploy ulang: Deploy → Manage deployments → Edit → Deploy

**❌ Login gagal terus**
→ Cek `.env` file ada atau tidak
→ Restart: `Ctrl+C` lalu `npm run dev` lagi

**❌ "Order ID required"**
→ Pastikan API URL di `.env` benar (harus ada `/exec` di akhir)

**❌ Spreadsheet not found**
→ Cek akun Google yang dipakai sama dengan yang buat spreadsheet

---

**Next Steps:**

1. ✅ Setup selesai
2. 📱 Test semua fitur (upload file, claim code)
3. 🎨 Customize (logo, warna, konten)
4. 🚀 Deploy ke production (Vercel/Netlify)

**Selamat! Website sudah siap dipakai! 🎉**
