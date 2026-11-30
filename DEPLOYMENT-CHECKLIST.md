# ✅ DEPLOYMENT CHECKLIST

Gunakan checklist ini untuk memastikan deploy berjalan lancar!

---

## 📋 **PRE-DEPLOYMENT CHECKLIST**

### **Backend (Google Apps Script):**

- [ ] File `backend/Code.gs` sudah di-update dengan perubahan terbaru
- [ ] Copy semua isi `backend/Code.gs` ke Google Apps Script
- [ ] Save di Apps Script (Ctrl+S)
- [ ] Deploy **New Version** (BUKAN "Head")
- [ ] Copy **Web App URL** yang baru
- [ ] Test Web App URL di browser (harus muncul JSON)

**Web App URL contoh:**
```
https://script.google.com/macros/s/AKfycbxXXXXXXXXXXXXX.../exec
```

---

### **Frontend Configuration:**

- [ ] Buka file `src/config/api.js`
- [ ] Update `API_BASE_URL` dengan Web App URL dari Apps Script
- [ ] Pastikan tidak ada URL `localhost` atau development
- [ ] Save file

**Example:**
```javascript
// ❌ WRONG (development)
export const API_BASE_URL = 'http://localhost:3000/api'

// ✅ CORRECT (production)
export const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbxXXXX.../exec'
```

---

### **Environment Files:**

- [ ] File `.env` **JANGAN** di-commit ke Git
- [ ] File `.env.example` sudah ada
- [ ] Tambah `.env` ke `.gitignore`
- [ ] Semua secrets/API keys aman

---

### **Build Test:**

- [ ] Run `npm install` (kalau belum)
- [ ] Run `npm run build`
- [ ] Build selesai tanpa error
- [ ] Folder `dist/` terbentuk
- [ ] Check file di `dist/index.html` ada

---

## 🚀 **DEPLOYMENT TO NETLIFY**

### **Option 1: Drag & Drop (Paling Mudah)**

- [ ] Buka https://app.netlify.com/drop
- [ ] Login atau daftar akun Netlify
- [ ] Drag folder `dist/` ke kotak upload
- [ ] Tunggu upload selesai (1-2 menit)
- [ ] Copy URL site: `https://XXXXX.netlify.app`
- [ ] Test URL di browser

---

### **Option 2: Netlify CLI**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod --dir=dist
```

- [ ] CLI installed
- [ ] Login berhasil
- [ ] Deploy berhasil
- [ ] Copy production URL

---

### **Option 3: GitHub Auto Deploy (Recommended)**

- [ ] Push code ke GitHub
- [ ] Connect repository ke Netlify
- [ ] Configure build settings:
  - Build command: `npm run build`
  - Publish directory: `dist`
- [ ] Deploy otomatis jalan
- [ ] Setup berhasil

---

## 🧪 **POST-DEPLOYMENT TESTING**

### **Basic Functionality:**

- [ ] Site load tanpa error
- [ ] Homepage tampil dengan benar
- [ ] Logo & images muncul
- [ ] Background image tampil
- [ ] Navigation menu berfungsi
- [ ] Dark mode toggle berfungsi

---

### **User Features:**

- [ ] Link WhatsApp berfungsi (dengan custom text)
- [ ] Halaman "Cek Pesanan" berfungsi
  - [ ] Input USER ID
  - [ ] Tampil data pesanan
  - [ ] Stepper status benar
- [ ] Halaman "Claim" berfungsi
  - [ ] Input Order ID & kode claim
  - [ ] Claim berhasil (unlimited attempts)
  - [ ] Download file berfungsi

---

### **Admin Panel:**

- [ ] Login admin berfungsi
- [ ] Dashboard load dengan data
- [ ] Total Pendapatan bisa diedit
- [ ] Menu "Semua Pesanan" tampil data
- [ ] Buat pesanan baru berfungsi
- [ ] Upload file ke pesanan berfungsi
- [ ] Generate kode claim berfungsi
- [ ] Regenerate kode claim (unlimited) berfungsi

---

### **New Features Testing:**

#### **1. Custom WhatsApp Text:**
- [ ] Admin > Pengaturan Website
- [ ] Edit WhatsApp text
- [ ] Save berhasil
- [ ] Link WA di homepage pakai text baru
- [ ] Preview format (*tebal*, _miring_) berfungsi

#### **2. Background Music:**
- [ ] Admin > Pengaturan Website > Background Music
- [ ] Upload MP3 (max 10MB)
- [ ] File masuk ke Google Drive
- [ ] Music autoplay di homepage
- [ ] Floating button play/pause muncul
- [ ] Toggle ON/OFF berfungsi

#### **3. Order Carousel:**
- [ ] Carousel muncul di homepage
- [ ] Tampil data pesanan terbaru
- [ ] Auto-slide setiap 5 detik
- [ ] Swipe/drag berfungsi
- [ ] Prev/Next button berfungsi
- [ ] Responsive mobile

#### **4. Custom Background & Logo:**
- [ ] Admin > Customize Beranda
- [ ] Upload background (max 5MB)
- [ ] File masuk ke Google Drive
- [ ] Background tampil di homepage
- [ ] Upload logo (max 2MB)
- [ ] Logo muncul di navbar
- [ ] Reset ke default berfungsi

#### **5. Custom Text Beranda:**
- [ ] Admin > Customize Beranda
- [ ] Edit semua teks (hero, services, etc)
- [ ] Save berhasil
- [ ] Teks berubah di homepage
- [ ] Reset default berfungsi

#### **6. Catatan Admin:**
- [ ] Admin > Catatan
- [ ] Buat catatan baru
- [ ] Edit catatan
- [ ] Hapus catatan
- [ ] Data tersimpan

#### **7. Bukti Transfer:**
- [ ] Admin > Bukti Transfer
- [ ] Upload screenshot (max 5MB)
- [ ] Preview gambar
- [ ] Tambah info (Order ID, nama, jumlah)
- [ ] Search berfungsi
- [ ] Download gambar
- [ ] Hapus bukti

---

### **Performance Testing:**

- [ ] PageSpeed Insights score > 80
- [ ] First Contentful Paint < 2s
- [ ] Time to Interactive < 3s
- [ ] Lazy loading images berfungsi
- [ ] No console errors (F12 > Console)
- [ ] No 404 errors (F12 > Network)

Test di: https://pagespeed.web.dev/

---

### **Mobile Responsive:**

- [ ] Test di Chrome mobile view (F12 > Toggle device)
- [ ] Test di smartphone fisik
- [ ] Layout responsive
- [ ] Touch gestures berfungsi
- [ ] Carousel swipe smooth
- [ ] Forms mudah diisi
- [ ] Buttons ukuran cukup besar

---

### **Browser Compatibility:**

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

---

## 🔧 **TROUBLESHOOTING COMMON ISSUES**

### **Issue: "Failed to fetch" di console**

**Check:**
- [ ] API_BASE_URL di `src/config/api.js` sudah benar?
- [ ] Backend sudah deploy New Version?
- [ ] Test backend URL langsung di browser

**Fix:**
```javascript
// File: src/config/api.js
export const API_BASE_URL = 'https://script.google.com/macros/s/YOUR_ACTUAL_ID/exec'
```

---

### **Issue: "404 Not Found" saat refresh halaman**

**Check:**
- [ ] File `netlify.toml` ada?
- [ ] Redirect rule sudah benar?

**Fix:**
Pastikan `netlify.toml` berisi:
```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### **Issue: Gambar/Logo tidak muncul**

**Check:**
- [ ] File gambar ada di folder `public/`?
- [ ] Path gambar pakai absolute path: `/logo.png`?
- [ ] File gambar sudah di-commit ke Git?

**Fix:**
```jsx
// ❌ Wrong
<img src="./logo.png" />

// ✅ Correct
<img src="/logo.png" />
```

---

### **Issue: Build error "Cannot find module"**

**Check:**
- [ ] `npm install` sudah jalan?
- [ ] File import path benar?
- [ ] Package ada di `package.json`?

**Fix:**
```bash
# Hapus node_modules dan reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

### **Issue: Backend unauthorized error**

**Check:**
- [ ] Deploy backend dengan "Anyone" access?
- [ ] Execute as "Me"?

**Fix:**
1. Apps Script > Deploy > Manage deployments
2. Edit deployment
3. Who has access: **Anyone**
4. Execute as: **Me**
5. Deploy

---

## 📊 **PERFORMANCE OPTIMIZATION**

After deployment, optimize:

- [ ] Compress images (use TinyPNG)
- [ ] Enable Netlify Asset Optimization
- [ ] Add CDN if needed
- [ ] Monitor with Lighthouse
- [ ] Check loading time
- [ ] Optimize largest images

---

## 🎯 **FINAL CHECKLIST**

Before announcing to users:

- [ ] All features tested and working
- [ ] No console errors
- [ ] Mobile responsive
- [ ] Fast loading (< 3s)
- [ ] Custom domain setup (optional)
- [ ] SSL/HTTPS working
- [ ] Sitemap added (optional)
- [ ] Google Analytics setup (optional)
- [ ] Error tracking setup (optional)
- [ ] Backup code to GitHub

---

## 🎉 **DEPLOYMENT COMPLETE!**

Congratulations! Your site is live! 🚀

**Share your site:**
```
🌐 Live Site: https://your-site.netlify.app
📱 Share: [Copy link and send to clients]
📊 Analytics: Check Netlify dashboard
```

---

## 📝 **POST-DEPLOYMENT TASKS**

- [ ] Share link with users
- [ ] Monitor for errors
- [ ] Setup uptime monitoring
- [ ] Regular backups
- [ ] Security updates
- [ ] Performance monitoring

---

**Need help? Check DEPLOY-NETLIFY-GUIDE.md for detailed instructions!**
