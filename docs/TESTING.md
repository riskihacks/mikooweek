# 🧪 Testing Guide - MIKOWEEKS

Panduan lengkap testing untuk memastikan website MIKOWEEKS berfungsi dengan baik di semua perangkat.

## 📱 Testing Responsivitas

### Desktop (1920px+)
- [ ] Landing page tampil dengan baik
- [ ] Navbar horizontal dengan semua menu
- [ ] Hero section full width
- [ ] Services grid 4 kolom
- [ ] Footer 4 kolom
- [ ] Dashboard admin sidebar fixed
- [ ] Tabel admin full width
- [ ] Modal center screen

### Laptop (1024px - 1919px)
- [ ] Layout menyesuaikan
- [ ] Services grid 3-4 kolom
- [ ] Dashboard tetap nyaman
- [ ] Tabel scrollable horizontal jika perlu

### Tablet (768px - 1023px)
- [ ] Navbar masih horizontal atau hamburger
- [ ] Services grid 2 kolom
- [ ] Footer 2-3 kolom
- [ ] Dashboard sidebar collapsible
- [ ] Form full width
- [ ] Card layout 2 kolom

### Mobile (< 768px)
- [ ] Navbar hamburger menu
- [ ] Mobile menu slide-in smooth
- [ ] Hero text readable
- [ ] Services grid 1 kolom
- [ ] Footer stack vertical
- [ ] Dashboard sidebar overlay
- [ ] Tabel jadi card/list
- [ ] Form stack vertical
- [ ] Button touch-friendly (min 44px)
- [ ] No horizontal scroll
- [ ] Modal fit screen height

## 🔍 Browser Testing

Test di browser utama:

### Desktop Browsers
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### Mobile Browsers
- [ ] Chrome Mobile (Android)
- [ ] Safari Mobile (iOS)
- [ ] Firefox Mobile
- [ ] Samsung Internet

## ✅ Functional Testing

### Landing Page
- [ ] Semua section tampil
- [ ] Smooth scroll ke section
- [ ] WhatsApp button berfungsi
- [ ] Dark/Light mode toggle
- [ ] Link navigasi bekerja
- [ ] Animasi smooth
- [ ] Loading cepat

### Cek Pesanan
- [ ] Input USER ID
- [ ] Search berfungsi
- [ ] Tampil list pesanan
- [ ] Badge status warna benar
- [ ] Tombol claim muncul kondisional
- [ ] Empty state jika tidak ada
- [ ] Error handling baik

### Claim Pesanan
- [ ] Form claim code
- [ ] Validasi 6 karakter
- [ ] Error message jelas
- [ ] Success modal
- [ ] List files muncul
- [ ] Download button berfungsi
- [ ] Loading state jelas

### Admin Login
- [ ] Input username/password
- [ ] Validation berfungsi
- [ ] Error message jelas
- [ ] Redirect ke dashboard
- [ ] Session tersimpan
- [ ] Logout berfungsi

### Admin Dashboard
- [ ] Sidebar navigation
- [ ] Stats card akurat
- [ ] Recent orders tampil
- [ ] Mobile sidebar overlay
- [ ] Theme toggle
- [ ] Notifications (placeholder)

### Create Order
- [ ] Form lengkap
- [ ] USER ID auto-generate
- [ ] Validation bekerja
- [ ] Submit berhasil
- [ ] Redirect setelah sukses
- [ ] Error handling

## 🔐 Security Testing

- [ ] Admin login require credentials
- [ ] Protected routes redirect
- [ ] Session expire setelah logout
- [ ] Session expire setelah timeout
- [ ] Claim code hanya 1x pakai
- [ ] Max attempts tercegah
- [ ] File download butuh claim
- [ ] Admin role permissions

## ⚡ Performance Testing

- [ ] First load < 3 detik
- [ ] Interactive < 1 detik
- [ ] Smooth scroll
- [ ] No layout shift
- [ ] Images optimized
- [ ] Bundle size reasonable
- [ ] API response < 2 detik

## 🌐 Network Testing

Test dengan koneksi berbeda:

- [ ] Fast 3G
- [ ] Slow 3G
- [ ] Offline (error handling)
- [ ] Intermittent connection

## 📊 Testing Checklist per Device

### iPhone (iOS Safari)
- [ ] All pages responsive
- [ ] Touch interactions smooth
- [ ] Forms work (no zoom issues)
- [ ] Modal fit screen
- [ ] File upload works
- [ ] Download works

### Android (Chrome)
- [ ] All pages responsive
- [ ] Navigation smooth
- [ ] Forms work
- [ ] File picker works
- [ ] Download works
- [ ] Back button behavior

### iPad/Tablet
- [ ] Layout tablet-friendly
- [ ] Touch targets adequate
- [ ] Landscape mode works
- [ ] Portrait mode works

## 🐛 Bug Testing

Common issues to check:

- [ ] No console errors
- [ ] No 404 errors
- [ ] No CORS issues
- [ ] Forms validate properly
- [ ] Error messages helpful
- [ ] Loading states present
- [ ] Empty states present
- [ ] No infinite loops
- [ ] Memory leaks checked

## 🎨 UI/UX Testing

- [ ] Color contrast (WCAG AA)
- [ ] Font sizes readable
- [ ] Spacing consistent
- [ ] Alignment proper
- [ ] Icons meaningful
- [ ] Buttons clear purpose
- [ ] Navigation intuitive
- [ ] Feedback immediate
- [ ] Error recovery easy

## 📝 Content Testing

- [ ] No Lorem ipsum
- [ ] No dummy data showing
- [ ] Spelling correct
- [ ] Grammar correct
- [ ] Links work
- [ ] Images load
- [ ] Icons display

## 🔄 Multi-Admin Testing

- [ ] 2 admin login bersamaan
- [ ] Perubahan tersinkronisasi
- [ ] No race conditions
- [ ] No data corruption
- [ ] Activity logs benar
- [ ] Sessions independent

## 📦 Testing Tools

Gunakan tools ini:

1. **Chrome DevTools**
   - Device toolbar (Responsive)
   - Network throttling
   - Performance profiling

2. **Lighthouse**
   ```bash
   npm install -g lighthouse
   lighthouse https://your-site.com
   ```

3. **BrowserStack** (optional)
   - Real device testing
   - Cross-browser testing

4. **Manual Testing**
   - Real phone/tablet
   - Different browsers
   - Different OS

## 🚀 Pre-Launch Checklist

Sebelum go-live:

**Technical**
- [ ] All tests passed
- [ ] No console errors
- [ ] All env vars set
- [ ] API connected
- [ ] Database initialized
- [ ] Files upload working
- [ ] Claim system working

**Content**
- [ ] Logo updated
- [ ] WhatsApp number set
- [ ] Social media links set
- [ ] All text reviewed
- [ ] No placeholder text

**Security**
- [ ] Default password changed
- [ ] Admin accounts secured
- [ ] API keys hidden
- [ ] HTTPS enabled
- [ ] Backup setup

**Performance**
- [ ] Lighthouse score > 90
- [ ] Images optimized
- [ ] Bundle size checked
- [ ] Caching configured

---

## 📸 Screenshot Testing

Ambil screenshot di semua breakpoint:

1. **Desktop (1920x1080)**
   - Landing page
   - Admin dashboard
   - Create order

2. **Tablet (768x1024)**
   - Landing page
   - Cek pesanan
   - Claim page

3. **Mobile (375x667)**
   - Landing page (portrait)
   - Admin login
   - Dashboard (mobile)

---

## ✅ Final Verification

Sebelum dianggap selesai:

- [ ] Owner bisa login
- [ ] Owner bisa buat admin baru
- [ ] Admin bisa buat pesanan
- [ ] Admin bisa upload file
- [ ] Admin bisa generate claim
- [ ] Customer bisa cek pesanan
- [ ] Customer bisa claim
- [ ] Customer bisa download
- [ ] Semua responsive
- [ ] Semua browser OK
- [ ] Performance OK
- [ ] Security OK

---

**Testing selesai! Website siap production! 🎉**
