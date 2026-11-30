# MIKOWEEKS Backend (Google Apps Script) v2

Seluruh backend ada di **satu file: `Code.gs`**. File lama ada di `_old/` (jangan dipaste ke Apps Script, nama fungsinya bentrok).

## Pasang / update
1. Buka project Apps Script → hapus semua isi `Code.gs` → paste isi `backend/Code.gs`.
2. Buka `appsscript.json` (Project Settings → centang "Show appsscript.json") → samakan dengan `backend/appsscript.json`.
3. Jalankan `setupDatabase()` (klik Run, izinkan akses Sheets & Drive). Aman dijalankan ulang: menambah kolom yang kurang dan memperbaiki format kolom teks.
4. Belum ada admin? Jalankan `createOwnerAccount()` → `owner` / `owner123`. Lupa password? Jalankan `resetOwnerPassword()`.
5. **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.** Setiap ubah kode wajib deploy versi baru. URL `/exec` tetap sama.

## Cara kerja API
- Frontend memakai POST (`text/plain`) dan JSONP sebagai cadangan. Upload file hanya lewat POST.
- Route publik (pelanggan): `getOrdersByUserId`, `getOrderById`, `getFiles`, `getDownloadUrl`, `validateClaim`, `getClaimStatus`, `getSettings`. Data yang keluar sudah disaring (tanpa nomor WhatsApp / ID Drive).
- Route lain butuh `sessionToken` dari `login`.

## Fungsi manual
`setupDatabase` · `createOwnerAccount` · `resetOwnerPassword` · `fixSheetFormats` · `cleanupSessions` (boleh dipasang trigger harian)
