/**
 * ═══════════════════════════════════════════════════════════════════
 * BACKEND UPDATES - PASTE INI KE CODE.GS YANG SUDAH ADA
 * ═══════════════════════════════════════════════════════════════════
 * 
 * CARA PAKAI:
 * 1. Buka backend/Code.gs yang asli
 * 2. CARI function handleValidateClaim
 * 3. REPLACE DENGAN yang di bawah ini (UNLIMITED CLAIM)
 * 4. CARI function handleGetSettings
 * 5. REPLACE DENGAN yang di bawah ini (SUPPORT DRIVE FILES)
 * 6. CARI function handleUpdateSettings
 * 7. REPLACE DENGAN yang di bawah ini (AUTO UPLOAD TO DRIVE)
 * 8. TAMBAHKAN 2 functions baru di bawah handleUpdateSettings
 * 
 * ═══════════════════════════════════════════════════════════════════
 */


// ═══════════════════════════════════════════════════════════════════
// 1. REPLACE handleValidateClaim - UNLIMITED CLAIM
// ═══════════════════════════════════════════════════════════════════

function handleValidateClaim(params) {
  const orderId = str(params.orderId);
  const code = str(params.claimCode).toUpperCase();
  if (!orderId || !code) return fail('Order ID dan kode claim wajib diisi');

  return withLock(function () {
    const cfg = getConfig();
    const claimSheet = getSheet(cfg.SHEETS.CLAIMS);
    const claims = getRowsAsObjects(claimSheet, function (c) { return same(c.order_id, orderId) && c.claim_status === 'PENDING'; });
    if (claims.length === 0) return fail('Tidak ada kode claim aktif. Hubungi admin.');
    const claim = claims[claims.length - 1];

    if (Date.now() > toMs(claim.expires_at)) {
      updateRowById(claimSheet, 'claim_id', claim.claim_id, { claim_status: 'EXPIRED' });
      return fail('Kode claim sudah kedaluwarsa. Minta kode baru ke admin.');
    }

    // Update attempt count tapi TIDAK ADA BATASAN (unlimited attempts)
    const attempts = toNum(claim.attempt_count, 0);
    updateRowById(claimSheet, 'claim_id', claim.claim_id, { attempt_count: attempts + 1 });
    
    if (hashClaimCode(code) !== claim.claim_code_hash) {
      return fail('Kode claim tidak valid. Coba lagi atau hubungi admin.');
    }
    
    updateRowById(claimSheet, 'claim_id', claim.claim_id, { claim_status: 'CLAIMED', claimed_at: new Date() });
    updateRowById(getSheet(cfg.SHEETS.ORDERS), 'order_id', orderId, { claim_status: 'CLAIMED' });
    logActivity('SYSTEM', 'CLAIM_SUCCESS', orderId, 'Pelanggan berhasil claim ' + orderId);
    return { success: true, message: 'Claim berhasil', files: activeFiles(orderId).map(function (f) { return pick(f, PUBLIC_FILE_FIELDS); }) };
  });
}


// ═══════════════════════════════════════════════════════════════════
// 2. REPLACE handleGetSettings - SUPPORT DRIVE FILES
// ═══════════════════════════════════════════════════════════════════

function handleGetSettings() {
  const out = {};
  getRowsAsObjects(getSheet(getConfig().SHEETS.SETTINGS)).forEach(function (s) { 
    let value = s.setting_value;
    
    // Jika file ada di Drive, convert ke URL download
    if (typeof value === 'string' && value.startsWith('drive:')) {
      const fileId = value.slice(6);
      try {
        const file = DriveApp.getFileById(fileId);
        value = 'https://drive.google.com/uc?export=download&id=' + fileId;
      } catch (e) {
        Logger.log('File tidak ditemukan: ' + fileId);
        value = ''; // File hilang dari Drive
      }
    }
    
    out[s.setting_key] = value;
  });
  return { success: true, settings: out };
}


// ═══════════════════════════════════════════════════════════════════
// 3. REPLACE handleUpdateSettings - AUTO UPLOAD TO DRIVE
// ═══════════════════════════════════════════════════════════════════

function handleUpdateSettings(params) {
  const denied = requireOwner(params); if (denied) return denied;
  const settings = params.settings;
  if (!settings || typeof settings !== 'object') return fail('Data pengaturan diperlukan');
  const sheet = getSheet(getConfig().SHEETS.SETTINGS);
  
  withLock(function () {
    Object.keys(settings).forEach(function (key) {
      let value = settings[key];
      
      // Untuk file besar (music, background, logo), simpan ke Drive dan simpan ID nya
      if (key === 'background_music_url' || key === 'custom_background' || key === 'custom_logo') {
        if (value && value.length > 50000 && value.startsWith('data:')) {
          // Upload ke Drive
          try {
            const fileId = uploadSettingFile(key, value, params._admin.username);
            value = 'drive:' + fileId; // Simpan reference ke Drive
          } catch (e) {
            Logger.log('Upload to Drive gagal: ' + e);
            // Fallback: tetap simpan sebagai base64 jika gagal
          }
        }
      }
      
      const row = { setting_key: key, setting_value: value, updated_at: new Date(), updated_by: params._admin.username };
      if (!updateRowById(sheet, 'setting_key', key, row)) insertRow(sheet, row);
    });
  });
  logActivity(params._admin.admin_id, 'UPDATE_SETTINGS', '', 'Ubah pengaturan website');
  return { success: true, message: 'Pengaturan berhasil disimpan' };
}


// ═══════════════════════════════════════════════════════════════════
// 4. TAMBAHKAN 2 FUNCTIONS BARU INI (PASTE DI BAWAH handleUpdateSettings)
// ═══════════════════════════════════════════════════════════════════

// Upload file setting (music, background, logo) ke Drive
function uploadSettingFile(type, dataUrl, username) {
  const comma = dataUrl.indexOf('base64,');
  if (comma === -1) return '';
  
  const base64Data = dataUrl.slice(comma + 7);
  const mimeType = dataUrl.slice(5, comma - 1);
  
  const bytes = Utilities.base64Decode(base64Data);
  const fileName = type + '_' + new Date().getTime() + getFileExtension(mimeType);
  const blob = Utilities.newBlob(bytes, mimeType, fileName);
  
  const folder = getDriveFolder();
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  
  return file.getId();
}

function getFileExtension(mimeType) {
  const map = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'audio/mpeg': '.mp3',
    'audio/mp3': '.mp3',
    'audio/wav': '.wav',
    'audio/ogg': '.ogg'
  };
  return map[mimeType] || '';
}


// ═══════════════════════════════════════════════════════════════════
// SELESAI! JANGAN LUPA DEPLOY VERSI BARU!
// ═══════════════════════════════════════════════════════════════════
