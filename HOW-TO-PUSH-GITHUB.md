# 🚀 CARA PUSH KE GITHUB

## ⚡ CARA TERCEPAT (TINGGAL DOUBLE-KLIK!)

### **Windows:**

**Double-klik file ini:**
```
push-to-github.bat
```

Atau kalau pakai PowerShell:
```
push-to-github.ps1
```

**SELESAI!** Script otomatis akan:
1. ✅ Initialize Git
2. ✅ Add semua files (kecuali yang di .gitignore)
3. ✅ Commit
4. ✅ Add remote origin
5. ✅ Push ke GitHub

---

## 📋 CARA MANUAL (Kalau Script Gagal)

### **1. Buka Terminal/CMD di folder project:**

```bash
cd c:\Users\riskidr999\Documents\mikoweeks-fixed
```

### **2. Jalankan command satu per satu:**

```bash
# Initialize Git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: MIKOWEEKS v2.0"

# Set branch to main
git branch -M main

# Add remote
git remote add origin https://github.com/riskihacks/mikooweek.git

# Push to GitHub
git push -u origin main
```

---

## ⚠️ TROUBLESHOOTING

### **Problem 1: "remote origin already exists"**

```bash
git remote remove origin
git remote add origin https://github.com/riskihacks/mikooweek.git
git push -u origin main
```

---

### **Problem 2: Need authentication**

Kalau muncul:
```
Username for 'https://github.com':
Password for 'https://riskihacks@github.com':
```

**Solusi:** Gunakan **Personal Access Token**, bukan password!

#### **Cara buat Token:**

1. Buka: https://github.com/settings/tokens
2. Klik **"Generate new token"** > **"Generate new token (classic)"**
3. Pilih scope: **"repo"** (centang semua)
4. Klik **"Generate token"**
5. **COPY token** (hanya muncul 1x!)
6. Paste token sebagai password

**Simpan token ini!** Kamu butuh setiap kali push.

---

### **Problem 3: "Git is not recognized"**

**Solusi:** Install Git dulu!

1. Download: https://git-scm.com/download/win
2. Install dengan default settings
3. Restart terminal
4. Test: `git --version`

---

### **Problem 4: "Repository not found"**

**Solusi:** Pastikan repository sudah dibuat di GitHub!

1. Buka: https://github.com/new
2. Repository name: **mikooweek**
3. Public atau Private (pilih salah satu)
4. **JANGAN** centang "Initialize with README"
5. Klik **"Create repository"**

---

### **Problem 5: "Permission denied"**

**Solusi:** Setup SSH key atau pakai HTTPS + token

**Pakai HTTPS (lebih mudah):**
```bash
git remote set-url origin https://github.com/riskihacks/mikooweek.git
```

Lalu pakai **Personal Access Token** sebagai password.

---

## ✅ VERIFY PUSH BERHASIL

1. Buka: https://github.com/riskihacks/mikooweek
2. Refresh page
3. Cek file-file sudah ada
4. Cek commit terakhir

---

## 🎯 AFTER PUSH: SETUP AUTO-DEPLOY

Setelah push berhasil, setup auto-deploy ke Netlify:

### **1. Buka Netlify:**
https://app.netlify.com

### **2. Add new site:**
- Klik **"Add new site"**
- Pilih **"Import from Git"**
- Pilih **GitHub**
- Authorize Netlify

### **3. Select repository:**
- Cari **mikooweek**
- Klik repository

### **4. Configure build:**
- Build command: `npm run build`
- Publish directory: `dist`
- Branch: `main`

### **5. Deploy!**
- Klik **"Deploy site"**
- Tunggu 2-3 menit
- Get live URL! 🎉

---

## 🔄 PUSH PERUBAHAN SELANJUTNYA

Setelah push pertama, untuk push perubahan baru:

```bash
# 1. Add files yang berubah
git add .

# 2. Commit dengan pesan
git commit -m "Update: deskripsi perubahan"

# 3. Push
git push
```

**Super mudah!** Dan otomatis deploy ke Netlify! ✨

---

## 📝 GIT BEST PRACTICES

### **Commit Messages:**

```bash
# Good ✅
git commit -m "Add background music feature"
git commit -m "Fix claim validation bug"
git commit -m "Update admin dashboard UI"

# Bad ❌
git commit -m "update"
git commit -m "fix"
git commit -m "changes"
```

### **Branching (Advanced):**

```bash
# Create new branch for feature
git checkout -b feature/payment-proofs

# Work on feature...
git add .
git commit -m "Add payment proofs page"

# Merge to main
git checkout main
git merge feature/payment-proofs
git push
```

---

## 🎯 QUICK REFERENCE

```bash
# Check status
git status

# See changes
git diff

# View commit history
git log --oneline

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Discard all changes
git reset --hard

# Pull latest changes
git pull

# Clone repository
git clone https://github.com/riskihacks/mikooweek.git
```

---

## 🆘 NEED HELP?

Kalau ada masalah:

1. Check error message
2. Google: "git [error message]"
3. Ask ChatGPT/GitHub Copilot
4. Check Git documentation: https://git-scm.com/doc

---

**Happy coding! 🚀**
