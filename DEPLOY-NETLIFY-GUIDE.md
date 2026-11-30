# 🚀 CARA DEPLOY KE NETLIFY

## ⚠️ **PENTING: BUILD PROJECT DULU!**

Netlify butuh file **production build**, bukan source code mentah.

---

## 📋 **LANGKAH 1: BUILD PROJECT**

### **Di Terminal/CMD:**

```bash
cd c:\Users\riskidr999\Documents\mikoweeks-fixed

# Install dependencies (kalau belum)
npm install

# Build untuk production
npm run build
```

### **Hasil Build:**

Setelah build selesai, akan ada folder baru:
```
📁 dist/
  ├── index.html
  ├── assets/
  │   ├── index-abc123.js
  │   ├── index-def456.css
  │   └── ...
  └── ...
```

Folder **`dist/`** inilah yang akan di-upload ke Netlify!

---

## 📋 **LANGKAH 2: UPDATE API URL**

### **A. Pastikan Backend Sudah Deploy:**

1. Buka Google Apps Script
2. Deploy backend Code.gs (New version)
3. **COPY URL Web App**:
   ```
   https://script.google.com/macros/s/XXXXXX.../exec
   ```

### **B. Update API URL di Project:**

Buka file: `src/config/api.js`

```javascript
// BEFORE (development)
export const API_BASE_URL = 'http://localhost:3000/api'

// AFTER (production)
export const API_BASE_URL = 'https://script.google.com/macros/s/XXXXXX.../exec'
```

**GANTI `XXXXXX...` dengan URL backend kamu!**

### **C. Build Ulang:**

```bash
npm run build
```

---

## 📋 **LANGKAH 3: DEPLOY KE NETLIFY**

### **CARA 1: Drag & Drop (Paling Mudah!)**

1. **Buka Netlify:**
   - https://app.netlify.com/

2. **Login** dengan akun kamu (atau daftar kalau belum punya)

3. **Klik "Add new site"** → **"Deploy manually"**

4. **Drag & Drop folder `dist/`:**
   - Buka Windows Explorer
   - Pergi ke: `c:\Users\riskidr999\Documents\mikoweeks-fixed\dist`
   - **DRAG folder `dist/` ke kotak upload Netlify**

5. **Tunggu Upload Selesai** (1-2 menit)

6. **SELESAI!** Kamu dapat URL:
   ```
   https://random-name-123456.netlify.app
   ```

---

### **CARA 2: Netlify CLI (Lebih Professional)**

```bash
# Install Netlify CLI global
npm install -g netlify-cli

# Login ke Netlify
netlify login

# Deploy ke Netlify
netlify deploy --prod --dir=dist
```

---

## 📋 **LANGKAH 4: CUSTOM DOMAIN (Opsional)**

### **A. Ganti Random Name:**

1. Di Netlify dashboard, klik **"Site settings"**
2. Klik **"Change site name"**
3. Ketik nama kamu: `mikoweeks` (kalau available)
4. URL jadi: `https://mikoweeks.netlify.app`

### **B. Pakai Domain Sendiri:**

Kalau punya domain (misal: `mikoweeks.com`):

1. Di Netlify, klik **"Domain settings"**
2. Klik **"Add custom domain"**
3. Ketik domain kamu
4. Ikuti instruksi DNS settings
5. Tunggu propagasi (5 menit - 48 jam)

---

## 📋 **LANGKAH 5: ENVIRONMENT VARIABLES (Opsional)**

Kalau mau lebih aman, simpan API URL sebagai environment variable:

### **A. Di Netlify:**

1. Site settings → Build & deploy → Environment
2. Add variable:
   - **Key:** `VITE_API_BASE_URL`
   - **Value:** `https://script.google.com/macros/s/XXXXXX.../exec`

### **B. Update Code:**

File: `src/config/api.js`

```javascript
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
```

### **C. Build & Deploy Ulang**

---

## ⚙️ **NETLIFY CONFIGURATION FILE**

Buat file: `netlify.toml` di root project:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  NODE_VERSION = "18"
```

File ini otomatis configure Netlify settings.

---

## 🔄 **AUTO DEPLOY DARI GITHUB (Recommended!)**

Lebih profesional, otomatis deploy setiap kali push code:

### **LANGKAH:**

1. **Push ke GitHub:**
   ```bash
   cd c:\Users\riskidr999\Documents\mikoweeks-fixed
   
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/USERNAME/mikoweeks.git
   git push -u origin main
   ```

2. **Connect ke Netlify:**
   - Di Netlify, klik **"Add new site"** → **"Import an existing project"**
   - Pilih **GitHub**
   - Authorize Netlify
   - Pilih repository **mikoweeks**
   
3. **Configure Build Settings:**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Klik **"Deploy site"**

4. **SELESAI!**
   - Setiap kali `git push`, otomatis deploy!
   - Preview deploy untuk pull requests
   - Rollback mudah

---

## 🔥 **QUICK DEPLOY CHECKLIST**

Sebelum deploy, pastikan:

- [ ] Backend sudah deploy di Google Apps Script
- [ ] API_BASE_URL di `src/config/api.js` sudah benar
- [ ] `npm run build` jalan tanpa error
- [ ] Folder `dist/` sudah ada
- [ ] File `netlify.toml` sudah dibuat (opsional tapi recommended)

---

## 🧪 **TEST SETELAH DEPLOY**

1. **Buka URL Netlify:** `https://your-site.netlify.app`

2. **Test Fitur:**
   - [ ] Homepage load dengan benar
   - [ ] Background music (kalau udah di-upload)
   - [ ] Carousel orderan
   - [ ] Link WhatsApp berfungsi
   - [ ] Halaman Cek Pesanan
   - [ ] Halaman Claim
   - [ ] Login Admin
   - [ ] Dashboard Admin
   - [ ] Upload music/background/logo
   - [ ] Semua menu admin

3. **Check Console:**
   - Tekan F12 (Dev Tools)
   - Lihat tab Console
   - Tidak boleh ada error merah

---

## ⚠️ **COMMON ISSUES**

### **Issue 1: "Failed to fetch" atau CORS Error**

**Penyebab:** 
- Backend URL salah
- Backend belum deploy
- CORS settings

**Solusi:**
1. Cek `src/config/api.js` → API_BASE_URL sudah benar?
2. Test backend URL di browser langsung
3. Backend harus sudah deploy di Google Apps Script

---

### **Issue 2: "404 Not Found" saat reload halaman**

**Penyebab:** React Router perlu redirect config

**Solusi:** Pastikan file `netlify.toml` ada dan berisi:
```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### **Issue 3: "Build failed" di Netlify**

**Penyebab:** 
- Dependencies error
- Build command salah

**Solusi:**
1. Cek di Netlify build log
2. Test `npm run build` di local dulu
3. Pastikan `package.json` benar

---

### **Issue 4: Gambar/Logo tidak muncul**

**Penyebab:** Path gambar salah

**Solusi:**
Pastikan gambar di folder `public/`:
```
public/
  ├── logo.png
  ├── mountain-bg.jpg
  └── favicon.png
```

Dan di code pakai path absolut:
```jsx
<img src="/logo.png" alt="Logo" />
<img src="/mountain-bg.jpg" alt="Background" />
```

---

## 🎯 **ALTERNATIVE: DEPLOY KE VERCEL**

Kalau mau pakai Vercel (alternative Netlify):

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Settings sama:
- Build command: `npm run build`
- Output directory: `dist`

---

## 📊 **NETLIFY vs VERCEL vs GITHUB PAGES**

| Fitur | Netlify | Vercel | GitHub Pages |
|-------|---------|--------|--------------|
| Free tier | ✅ Generous | ✅ Generous | ✅ Unlimited |
| Custom domain | ✅ Yes | ✅ Yes | ✅ Yes |
| Auto SSL | ✅ Yes | ✅ Yes | ✅ Yes |
| Build time | 🚀 Fast | 🚀 Fast | 🐢 Slower |
| Auto deploy | ✅ Yes | ✅ Yes | ✅ Yes |
| Serverless | ✅ Functions | ✅ Functions | ❌ No |
| Environment vars | ✅ Yes | ✅ Yes | ❌ No |
| **Recommended** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |

**Kesimpulan:** Netlify atau Vercel sama-sama bagus untuk project ini!

---

## 🚀 **LANGKAH CEPAT (TL;DR)**

```bash
# 1. Update API URL
# Edit src/config/api.js → ganti API_BASE_URL

# 2. Build
npm run build

# 3. Deploy ke Netlify
# Drag & drop folder dist/ ke netlify.com/drop

# SELESAI! 🎉
```

---

## 📝 **NEXT STEPS AFTER DEPLOY**

1. **Share Link:** Kasih link ke client/teman
2. **Monitor:** Cek Netlify Analytics
3. **Custom Domain:** Beli domain & connect
4. **SEO:** Tambah meta tags, sitemap, robots.txt
5. **Analytics:** Tambah Google Analytics
6. **Performance:** Monitor speed di PageSpeed Insights

---

**Sudah siap deploy? Ada pertanyaan?** 🚀
