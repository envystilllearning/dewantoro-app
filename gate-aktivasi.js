/*
 * Gate aktivasi Tools Sekolah All-in-One — ECDSA P-256, terikat ID instalasi.
 * Nol dependensi. Tanam di shell: <script src="gate-aktivasi.js"></script>
 * (atau inline isinya ke file satu-file). Opsional sebelum script ini:
 *   window.TOOLS_SEKOLAH_PRODUK = 'tools-sekolah-all-in-one'; // default
 *
 * Cara kerja:
 * - ID instalasi acak dibuat sekali, persisten di localStorage
 *   'toolssekolah.instalasi.v1'. Pembeli mengirim ID ini ke penjual.
 *   Khusus aplikasi desktop: bila shell menyuntik
 *   window.__TS_SIDIK_PERANGKAT__ (hex 64 char, hash identitas mesin,
 *   SEBELUM script ini dimuat dan stabil tiap aplikasi dibuka), ID
 *   instalasi diturunkan deterministik dari sidik itu (SHA-256) dan ID
 *   tersimpan lama diabaikan — folder aplikasi disalin ke PC lain
 *   menghasilkan ID lain, jadi lisensi tersimpan ditolak perangkat-lain.
 * - Kode aktivasi format TS1.<payload base64url>.<tanda tangan base64url>,
 *   payload {v, produk, paket, maksPerangkat, perangkatKe, nama,
 *   instalasi, terbit}, tanda tangan ECDSA
 *   P-256/SHA-256 raw r||s atas byte payload JSON. Verifikasi offline
 *   penuh via WebCrypto dengan public key tertanam di bawah.
 * - Kode sah TIDAK disimpan plaintext: disimpan sebagai blob
 *   'TSL1.<iv>.<ciphertext>' AES-GCM-256 (WebCrypto), kunci
 *   PBKDF2-SHA256 dari ID instalasi + salt aplikasi. Di dalam blob:
 *   kode TS1, tanggal aktivasi, dan (mode file) hash per sinyal
 *   perangkat (platform, inti CPU, sentuh, layar, zona waktu, bahasa).
 *   Blob disalin ke ID instalasi lain tidak bisa didekripsi; blob/payload
 *   diedit -> tag GCM/verifikasi gagal -> terkunci + penjelasan.
 *   Lisensi plaintext lama (sebelum blob) yang tanda tangannya sah
 *   dimigrasi otomatis ke blob, tidak ditolak.
 * - Mode file tanpa sidik desktop: saat mulai, bila >=3 dari 6 sinyal
 *   perangkat berbeda dari saat aktivasi, lisensi dikunci dan wajib
 *   tempel ulang kode sah untuk ikat ulang (salinan localStorage tanpa
 *   kode tidak bisa membuka). Perubahan 1-2 sinyal ditoleransi dan
 *   ikatan sinyal diperbarui diam-diam.
 * - Lisensi diverifikasi ulang tiap aplikasi dibuka, berkala tiap
 *   60 detik, dan saat jendela fokus/tab terlihat lagi: lisensi yang
 *   dihapus/diubah di penyimpanan saat aktif menurunkan status jadi
 *   terkunci + event. Jam perangkat mundur >2 hari dari tanggal
 *   terakhir terlihat hanya jadi peringatan di status (lisensi tanpa
 *   kedaluwarsa, tidak dikunci).
 * - Gate TIDAK menggambar watermark di body. Watermark CONTOH hanya ada
 *   di contoh dokumen pada build contoh (overlay build-all-in-one.py).
 *   Aktif: nama lisensi tampil di kepala aplikasi dan panel Lisensi dan aktivasi.
 * - Paket di payload: 'guru' maks 2 perangkat, 'sekolah' maks 5,
 *   'akreditasi' (Paket Akreditasi: isi Paket Sekolah + Bukti akreditasi) maks 5. Kode lama tanpa field
 *   paket tetap diterima sebagai Paket Guru (migrasi: tidak ada kode
 *   lama yang tiba-tiba ditolak). Paket tidak dikenal ditolak.
 * - Field opsional cakupan:'semua' = grandfather janji lama: membuka
 *   semua menu di paket apa pun (ditegakkan shell dari status().cakupan).
 *   Nilai cakupan lain ditolak; tanpa cakupan, cakupan alat mengikuti
 *   paketnya (Guru menu kelas, Sekolah menu keuangan dan kelas, Akreditasi ditambah Bukti akreditasi).
 *
 * API: window.ToolsSekolahGate = { instalasiId(), status(), aktifkan(kode),
 *        verifikasiKode(kode, instalasiId), normalisasiKode(kode),
 *        periksaUlang() }
 * Kode dari WhatsApp boleh ditempel utuh beserta teks di sekitarnya,
 * tanda kutip/backtick, spasi, dan baris baru; yang diverifikasi tetap
 * tanda tangannya, jadi normalisasi tidak pernah menerima kode rusak.
 * Error verifikasi membawa e.sebab (kosong/format/terpotong/ganda/rusak/
 * tidak-sah/perangkat-lain/produk-lain/versi/paket/perangkat) agar UI bisa
 * memberi langkah berikutnya yang spesifik.
 * status() -> { aktif, nama, instalasi, paket, cakupan, maksPerangkat,
 *   perangkatKe, terbit, diaktifkanPada, penyimpanan, peringatan,
 *   modePerangkat ('desktop'|'file'|'contoh'), sinyalTerkunci,
 *   jamMundur, peringatanJam }
 * API tambahan: periksaUlang() -> Promise<status> (cek lisensi tersimpan
 *   sekarang juga, sama seperti pemicu fokus/berkala).
 * Event: document.dispatchEvent(new CustomEvent('toolssekolah:aktivasi',
 *        { detail: status })) tiap status berubah / selesai dicek.
 *
 * Batas jujur: ini gesekan + penangkal berbagi, bukan kunci anti-bajak.
 * Kode tidak bisa dipalsukan tanpa private key penjual, tapi cek di HTML
 * selalu bisa dihapus orang yang membuka DevTools. Enkripsi blob juga
 * bukan rahasia dari orang yang membaca source: kuncinya diturunkan dari
 * ID instalasi (tampil di layar) + salt aplikasi, jadi gunanya mengikat
 * blob ke ID itu, membuat edit/salinan kasual gagal, dan membuat kode
 * tidak terbaca/tertempel ulang dari penyimpanan — bukan menyembunyikan
 * kode dari penyerang yang paham kriptografi. Sinyal perangkat mode
 * perangkat sama: penangkal salin-tempel antarperangkat, bukan sidik jari
 * yang tidak bisa dipalsukan. Jangan janjikan "anti-bajak" di halaman
 * jualan.
 */
(function (global) {
  'use strict';

  var PUBLIC_JWK = {"kty":"EC","x":"RqhTpCsNPydCtlr0jRppFhYHLxTo29QEn4wfbxopuZc","y":"7SKdP3ZK8hQx1xSGO1omLvR9iRZldZDmSO4i9WHgt9M","crv":"P-256"};
  var PRODUK = global.TOOLS_SEKOLAH_PRODUK || 'tools-sekolah-all-in-one';
  /* Build contoh read-only menyetel flag ini sebelum gate dimuat: contoh ini
     tidak membuat/menyimpan ID instalasi, tidak memeriksa atau menghapus
     lisensi tersimpan di origin yang sama, dan tidak bisa diaktivasi. */
  var CONTOH = !!global.TOOLS_SEKOLAH_CONTOH;
  var KUNCI_INSTALASI = 'toolssekolah.instalasi.v1';
  var KUNCI_LISENSI = 'toolssekolah.lisensi.v1';
  var KUNCI_META = 'toolssekolah.lisensi-meta.v1';
  var KUNCI_PERINGATAN = 'toolssekolah.aktivasi-peringatan.v1';
  var KUNCI_JAM = 'toolssekolah.jam-terakhir.v1';
  /* Alfabet ID instalasi tanpa huruf ambigu (0/O, 1/I/L dibuang). */
  var ALFABET_ID = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  /* Blob lisensi tersimpan: 'TSL1.<iv base64url>.<ciphertext base64url>'.
     Awalan ini yang membedakan blob dari lisensi plaintext lama 'TS1.…'
     yang harus dimigrasi, bukan ditolak. */
  var AWALAN_BLOB = 'TSL1.';
  var SALT_LISENSI = 'DewantoroLABS|tools-sekolah-all-in-one|lisensi-tersimpan-v1';
  var ITERASI_PBKDF2 = 100000;
  var AMBANG_BEDA_SINYAL = 3; // dari 6 sinyal: >=3 beda = perangkat lain
  var PAKET = { guru: { label: 'Paket Guru', maks: 2 },
                sekolah: { label: 'Paket Sekolah', maks: 5 },
                akreditasi: { label: 'Paket Akreditasi', maks: 5 } };

  // --- penyimpanan (localStorage bisa gagal di mode privat; fallback memori) ---
  var memori = {};
  /* Kunci yang terbukti pernah persisten di localStorage: bila sesudah
     itu hilang dari localStorage, itu penghapusan sungguhan (pengguna/
     tab lain), BUKAN alasan jatuh ke salinan memori — kalau tidak,
     lisensi yang dihapus saat aplikasi aktif tidak pernah terkunci. */
  var pernahPersisten = {};
  function simpan(k, v) {
    memori[k] = v;
    try {
      global.localStorage.setItem(k, v);
      pernahPersisten[k] = true;
      return true;
    } catch (e) {
      pernahPersisten[k] = false;
      return false; /* hanya memori: hilang saat reload */
    }
  }
  var penyimpananCache = null;
  function penyimpananTersedia() {
    if (CONTOH) return false;
    if (penyimpananCache !== null) return penyimpananCache;
    try {
      var k = 'toolssekolah.probe.v1';
      global.localStorage.setItem(k, '1');
      var ok = global.localStorage.getItem(k) === '1';
      global.localStorage.removeItem(k);
      penyimpananCache = ok;
    } catch (e) { penyimpananCache = false; }
    return penyimpananCache;
  }
  function baca(k) {
    try {
      var v = global.localStorage.getItem(k);
      if (v !== null) { pernahPersisten[k] = true; return v; }
      if (pernahPersisten[k]) return null; // pernah ada, kini dihapus
    } catch (e) { /* localStorage tidak terbaca: pakai memori */ }
    return Object.prototype.hasOwnProperty.call(memori, k) ? memori[k] : null;
  }
  function hapus(k) {
    delete memori[k];
    pernahPersisten[k] = false;
    try { global.localStorage.removeItem(k); } catch (e) { /* abaikan */ }
  }

  function teksKeBytes(teks) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(teks);
    var utf8 = unescape(encodeURIComponent(teks));
    var bytes = new Uint8Array(utf8.length);
    for (var i = 0; i < utf8.length; i++) bytes[i] = utf8.charCodeAt(i);
    return bytes;
  }

  /* SHA-256 sinkron (FIPS 180-4). WebCrypto hanya async, sedangkan
     instalasiId() dan hash sinyal harus sinkron. Implementasi standar,
     bukan karangan: konstanta K/H0 baku, padding baku. Dipakai untuk
     turunan ID dari sidik desktop dan hash sinyal perangkat — bukan
     untuk tanda tangan/enkripsi (itu tetap WebCrypto). */
  var SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  function sha256Bytes(teks) {
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    var pesan = teksKeBytes(teks);
    var panjangBit = pesan.length * 8;
    var total = ((pesan.length + 9 + 63) >> 6) << 6;
    var buf = new Uint8Array(total);
    buf.set(pesan);
    buf[pesan.length] = 0x80;
    // Panjang pesan 64-bit big-endian; pesan di sini jauh di bawah 2^32 bit.
    buf[total - 4] = (panjangBit >>> 24) & 0xff;
    buf[total - 3] = (panjangBit >>> 16) & 0xff;
    buf[total - 2] = (panjangBit >>> 8) & 0xff;
    buf[total - 1] = panjangBit & 0xff;
    var h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
             0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Uint32Array(64);
    for (var blok = 0; blok < total; blok += 64) {
      var t;
      for (t = 0; t < 16; t++) {
        var o = blok + t * 4;
        w[t] = (buf[o] << 24) | (buf[o + 1] << 16) | (buf[o + 2] << 8) | buf[o + 3];
      }
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
      }
      var a = h[0], b = h[1], c = h[2], d = h[3];
      var e = h[4], f = h[5], g = h[6], hh = h[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (hh + S1 + ch + SHA256_K[t] + w[t]) >>> 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) >>> 0;
        hh = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h[0] = (h[0] + a) >>> 0; h[1] = (h[1] + b) >>> 0;
      h[2] = (h[2] + c) >>> 0; h[3] = (h[3] + d) >>> 0;
      h[4] = (h[4] + e) >>> 0; h[5] = (h[5] + f) >>> 0;
      h[6] = (h[6] + g) >>> 0; h[7] = (h[7] + hh) >>> 0;
    }
    var keluar = new Uint8Array(32);
    for (var i = 0; i < 8; i++) {
      keluar[i * 4] = (h[i] >>> 24) & 0xff;
      keluar[i * 4 + 1] = (h[i] >>> 16) & 0xff;
      keluar[i * 4 + 2] = (h[i] >>> 8) & 0xff;
      keluar[i * 4 + 3] = h[i] & 0xff;
    }
    return keluar;
  }
  function sha256Hex(teks) {
    var bytes = sha256Bytes(teks), hex = '';
    for (var i = 0; i < bytes.length; i++) {
      hex += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    }
    return hex;
  }

  function buatIdInstalasi() {
    // 12 karakter dari alfabet tanpa huruf ambigu (0/O, 1/I/L dibuang).
    var acak = new Uint8Array(12);
    global.crypto.getRandomValues(acak);
    var id = 'TS-';
    for (var i = 0; i < acak.length; i++) id += ALFABET_ID[acak[i] % ALFABET_ID.length];
    return id;
  }

  /* Sidik perangkat desktop: shell (Tauri) menyuntik hash identitas
     mesin sebagai hex 64 char sebelum gate dimuat. Format lain =
     dianggap tidak ada (jatuh ke ID acak tersimpan mode file). */
  function sidikPerangkat() {
    var s = global.__TS_SIDIK_PERANGKAT__;
    if (typeof s !== 'string') return null;
    s = s.trim().toLowerCase();
    return /^[0-9a-f]{64}$/.test(s) ? s : null;
  }
  var sidikCache = null, idSidikCache = null;
  function idDariSidik(sidik) {
    if (sidikCache === sidik && idSidikCache) return idSidikCache;
    // Domain separation: ID tidak membocorkan potongan sidik mentah dan
    // beda aplikasi tidak menghasilkan ID yang sama dari mesin yang sama.
    var hash = sha256Bytes('DewantoroLABS|instalasi-desktop-v1|' + sidik);
    var id = 'TS-';
    for (var i = 0; i < 12; i++) id += ALFABET_ID[hash[i] % ALFABET_ID.length];
    sidikCache = sidik; idSidikCache = id;
    return id;
  }

  function instalasiId() {
    if (CONTOH) return 'TS-CONTOH';
    var sidik = sidikPerangkat();
    if (sidik) {
      /* Desktop: ID murni turunan sidik mesin. ID tersimpan lama
         diabaikan dan ID turunan sengaja TIDAK ditulis ke penyimpanan:
         folder disalin ke PC lain -> sidik beda -> ID beda -> lisensi
         tersimpan gagal dekripsi/verifikasi perangkat-lain. Menulis ID
         turunan justru membuat salinan folder yang dibuka sebagai HTML
         biasa ikut memakai ID desktop. */
      return idDariSidik(sidik);
    }
    var id = baca(KUNCI_INSTALASI);
    if (!id || !/^TS-[A-Z0-9-]{4,}$/i.test(String(id).trim())) {
      id = buatIdInstalasi();
      simpan(KUNCI_INSTALASI, id);
      return id;
    }
    id = String(id).trim().toUpperCase();
    if (baca(KUNCI_INSTALASI) !== id) simpan(KUNCI_INSTALASI, id);
    return id;
  }

  function b64uKeBytes(s) {
    var b64 = s.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var bin = global.atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function bytesKeB64u(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return global.btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  /* --- sinyal perangkat (mode file, tanpa sidik desktop) ---
     Enam sinyal kasar yang stabil di perangkat yang sama tapi biasanya
     beda antarperangkat. Yang disimpan hanya hash per sinyal (di dalam
     blob terenkripsi), bukan nilai mentahnya. Pilihan toleransi:
     layar memakai sisi pendek x sisi panjang (rotasi tablet tidak
     dihitung beda, zoom/taskbar tidak ikut), platform dari
     navigator.platform (konsisten antar-aplikasi di mesin sama). */
  function sinyalMentah() {
    var nav = global.navigator || {};
    var scr = global.screen || {};
    var platform = '';
    try {
      platform = nav.platform ||
        (nav.userAgentData && nav.userAgentData.platform) || '';
    } catch (e) { platform = ''; }
    var lebar = scr.width || 0, tinggi = scr.height || 0;
    var zona = '';
    try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; }
    catch (e) { zona = ''; }
    return {
      platform: String(platform),
      inti: String(nav.hardwareConcurrency || 0),
      sentuh: String(nav.maxTouchPoints || 0),
      layar: Math.min(lebar, tinggi) + 'x' + Math.max(lebar, tinggi),
      zona: String(zona),
      bahasa: String(nav.language || '')
    };
  }
  function hashSinyal() {
    var mentah = sinyalMentah(), hasil = {};
    for (var k in mentah) {
      if (Object.prototype.hasOwnProperty.call(mentah, k)) {
        hasil[k] = sha256Hex('DewantoroLABS|sinyal-v1|' + k + '|' + mentah[k]).slice(0, 16);
      }
    }
    return hasil;
  }
  /* null bila tidak ada ikatan sinyal tersimpan; selain itu
     { beda, total } atas sinyal yang memang tercatat. */
  function hitungBedaSinyal(tersimpan) {
    if (!tersimpan || typeof tersimpan !== 'object' || Array.isArray(tersimpan)) return null;
    var kini = hashSinyal(), beda = 0, total = 0;
    for (var k in kini) {
      if (Object.prototype.hasOwnProperty.call(kini, k) &&
          typeof tersimpan[k] === 'string') {
        total++;
        if (tersimpan[k] !== kini[k]) beda++;
      }
    }
    return total ? { beda: beda, total: total } : null;
  }

  /* --- blob lisensi terenkripsi AES-GCM, kunci PBKDF2-SHA256 ---
     Kata sandi PBKDF2 = ID instalasi, salt = salt aplikasi. AAD mengikat
     ciphertext ke slot penyimpanan + ID ini. IV acak 12 byte per tulis. */
  var kunciLisensiCache = { id: null, janji: null };
  function kunciLisensi(id) {
    if (kunciLisensiCache.id === id && kunciLisensiCache.janji) {
      return kunciLisensiCache.janji;
    }
    var janji = global.crypto.subtle.importKey(
      'raw', teksKeBytes(id), 'PBKDF2', false, ['deriveKey']
    ).then(function (bahan) {
      return global.crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: teksKeBytes(SALT_LISENSI),
          iterations: ITERASI_PBKDF2, hash: 'SHA-256' },
        bahan, { name: 'AES-GCM', length: 256 }, false,
        ['encrypt', 'decrypt']);
    });
    kunciLisensiCache = { id: id, janji: janji };
    return janji;
  }
  function enkripsiLisensi(obj, id) {
    var iv = new Uint8Array(12);
    global.crypto.getRandomValues(iv);
    return kunciLisensi(id).then(function (kunci) {
      return global.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv,
          additionalData: teksKeBytes(KUNCI_LISENSI + '|' + id) },
        kunci, teksKeBytes(JSON.stringify(obj)));
    }).then(function (ct) {
      return AWALAN_BLOB + bytesKeB64u(iv) + '.' + bytesKeB64u(new Uint8Array(ct));
    });
  }
  var PESAN_BLOB_RUSAK =
    'Aktivasi lama tidak berlaku di perangkat ini. Aplikasi tidak bisa ' +
    'membaca aktivasi yang tersimpan, biasanya karena ID instalasi ' +
    'berubah atau aktivasi tersalin dari perangkat lain. Tempel ulang ' +
    'kode aktivasi dari penjual. Bila kode itu ditolak sebagai kode ' +
    'perangkat lain, kirim ID instalasi perangkat ini ke penjual lewat ' +
    'WhatsApp dan minta kode pengganti.';
  function dekripsiLisensi(blob, id) {
    var bagian = String(blob).split('.');
    var iv, ct;
    try {
      if (bagian.length !== 3 || bagian[0] + '.' !== AWALAN_BLOB) throw new Error('bentuk');
      iv = b64uKeBytes(bagian[1]);
      ct = b64uKeBytes(bagian[2]);
      if (iv.length !== 12 || ct.length < 17) throw new Error('bentuk');
    } catch (e) {
      return Promise.reject(galat('blob-rusak', PESAN_BLOB_RUSAK));
    }
    return kunciLisensi(id).then(function (kunci) {
      return global.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv,
          additionalData: teksKeBytes(KUNCI_LISENSI + '|' + id) },
        kunci, ct);
    }).then(function (polos) {
      var obj;
      try { obj = JSON.parse(new TextDecoder().decode(polos)); }
      catch (e) { throw galat('blob-rusak', PESAN_BLOB_RUSAK); }
      if (!obj || typeof obj !== 'object' || Array.isArray(obj) ||
          obj.v !== 1 || typeof obj.kode !== 'string' || !obj.kode) {
        throw galat('blob-rusak', PESAN_BLOB_RUSAK);
      }
      return obj;
    }, function () {
      // Tag GCM gagal: ID beda (salinan perangkat lain) atau blob diedit.
      throw galat('blob-rusak', PESAN_BLOB_RUSAK);
    });
  }

  /* --- jam mundur: peringatan saja, tidak pernah mengunci ---
     Tanggal terakhir terlihat hanya maju. Mundur >2 hari = peringatan
     di status; lisensi tanpa kedaluwarsa tetap aktif. Contoh tidak
     menyimpan apa pun, termasuk tanggal ini. */
  var jamMundur = false, peringatanJam = null;
  function tanggalLokal(d) {
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function tanggalTampil(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return String(iso || '');
    var bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return Number(m[3]) + ' ' + bulan[Number(m[2]) - 1] + ' ' + m[1];
  }
  function cekJam() {
    if (CONTOH) { jamMundur = false; peringatanJam = null; return; }
    var hariIni = tanggalLokal(new Date());
    var terakhir = baca(KUNCI_JAM);
    if (terakhir && /^\d{4}-\d{2}-\d{2}$/.test(terakhir)) {
      var selisihHari = Math.round(
        (Date.parse(hariIni + 'T00:00:00Z') -
         Date.parse(terakhir + 'T00:00:00Z')) / 86400000);
      if (selisihHari < -2) {
        jamMundur = true;
        peringatanJam = 'Tanggal perangkat tampak mundur. Tanggal ' +
          'terakhir yang tercatat ' + tanggalTampil(terakhir) +
          ', tanggal perangkat sekarang ' + tanggalTampil(hariIni) +
          '. Lisensi Anda tetap aktif. Perbaiki tanggal dan jam perangkat ' +
          'supaya catatan tanggal di aplikasi benar.';
        return; // tanggal terakhir tidak ikut mundur
      }
      if (selisihHari > 0) simpan(KUNCI_JAM, hariIni);
    } else {
      simpan(KUNCI_JAM, hariIni);
    }
    jamMundur = false;
    peringatanJam = null;
  }

  var kunciPublikPromise = null;
  function kunciPublik() {
    if (!kunciPublikPromise) {
      kunciPublikPromise = global.crypto.subtle.importKey(
        'jwk', PUBLIC_JWK, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']
      );
    }
    return kunciPublikPromise;
  }

  function galat(sebab, pesan, detail) {
    var e = new Error(pesan);
    e.sebab = sebab;
    if (detail) e.detail = detail;
    return e;
  }

  // Ekstrak kandidat kode dari teks tempelan apa adanya (pesan WhatsApp
  // utuh, tanda kutip/backtick/bintang di sekelilingnya, spasi dan baris
  // baru di tengah kode, awalan "ts1." huruf kecil). Ini hanya soal
  // bentuk: kandidat tetap harus lulus verifikasi tanda tangan, jadi
  // kode yang berubah satu huruf pun tetap ditolak. Huruf di dalam kode
  // peka besar/kecil (base64url) dan tidak pernah diubah di sini.
  function ekstrakKandidat(input) {
    var teks = String(input == null ? '' : input)
      .replace(/[\u200b-\u200d\ufeff]/g, '');
    if (!teks.trim()) {
      return { kandidat: [], sebab: 'kosong',
        pesan: 'Kotak kode aktivasi masih kosong. Tempel kode aktivasi dari penjual yang diawali TS1., lalu tekan Aktifkan aplikasi.' };
    }
    var pola = /TS1\s*\.\s*([A-Za-z0-9_-]+(?:\s+(?!TS1\s*\.)[A-Za-z0-9_-]+)*?)\s*\.\s*([A-Za-z0-9_-]+(?:\s+(?!TS1\s*\.)[A-Za-z0-9_-]+)*)/gi;
    var kandidat = [], terlihat = {}, adaTs1 = /TS1\s*\./i.test(teks);
    var sebabGagal = null, m;
    while ((m = pola.exec(teks)) !== null) {
      var payloadSeg = m[1].replace(/\s+/g, '');
      // Segmen tanda tangan sah selalu 86 karakter (64 byte). Kata-kata
      // sesudah kode dalam pesan yang sama tidak ikut tertelan: akumulasi
      // berhenti tepat di 86; token yang melompati batas = kode rusak/
      // terpotong, bukan kode yang diam-diam dipotong di sini.
      var token = m[2].split(/\s+/), sigSeg = '', pas = false;
      for (var i = 0; i < token.length; i++) {
        if (sigSeg.length + token[i].length === 86) { sigSeg += token[i]; pas = true; break; }
        if (sigSeg.length + token[i].length > 86) break;
        sigSeg += token[i];
      }
      if (!pas) { sebabGagal = sebabGagal || 'terpotong'; continue; }
      if (payloadSeg.length < 20 || payloadSeg.length % 4 === 1) {
        sebabGagal = sebabGagal || 'rusak'; continue;
      }
      var kode = 'TS1.' + payloadSeg + '.' + sigSeg;
      if (!terlihat[kode]) { terlihat[kode] = 1; kandidat.push(kode); }
    }
    if (!kandidat.length) {
      if (sebabGagal === 'terpotong' || adaTs1) {
        return { kandidat: [], sebab: 'terpotong',
          pesan: 'Kode aktivasi tampak terpotong atau belum lengkap, jadi belum bisa diperiksa. Salin ulang kode utuh dari pesan penjual, tempel tanpa mengubah hurufnya, lalu tekan Aktifkan aplikasi.' };
      }
      if (sebabGagal === 'rusak') {
        return { kandidat: [], sebab: 'rusak',
          pesan: 'Kode aktivasi terbaca rusak, jadi belum bisa diperiksa. Salin ulang kode lengkap dari penjual dan tempel apa adanya. Jangan ketik ulang kode itu.' };
      }
      return { kandidat: [], sebab: 'format',
        pesan: 'Format kode belum benar. Kode aktivasi adalah teks panjang yang diawali TS1. Tempel kode lengkap dari penjual, lalu tekan Aktifkan aplikasi.' };
    }
    return { kandidat: kandidat };
  }

  // Bentuk kanonik satu kode dari tempelan; melempar galat bersebab bila
  // tidak ada kandidat utuh atau ada lebih dari satu kode berbeda.
  function normalisasiKode(input) {
    var hasil = ekstrakKandidat(input);
    if (!hasil.kandidat.length) throw galat(hasil.sebab, hasil.pesan);
    if (hasil.kandidat.length > 1) {
      throw galat('ganda',
        'Ada lebih dari satu kode aktivasi pada tempelan itu, jadi belum ada yang diperiksa. Tempel satu kode saja, yaitu kode terbaru dari penjual untuk perangkat ini.');
    }
    return hasil.kandidat[0];
  }

  function verifikasiSatu(kode, instalasiDiharapkan) {
    var bagian = kode.split('.');
    var payloadBytes, sigBytes;
    try {
      payloadBytes = b64uKeBytes(bagian[1]);
      sigBytes = b64uKeBytes(bagian[2]);
    } catch (e) {
      return Promise.reject(galat('rusak',
        'Kode aktivasi terbaca rusak, jadi belum bisa diperiksa. Salin ulang kode lengkap dari penjual dan tempel apa adanya. Jangan ketik ulang kode itu.'));
    }
    if (sigBytes.length !== 64) {
      return Promise.reject(galat('terpotong',
        'Kode aktivasi tampak terpotong, jadi belum bisa diperiksa. Salin ulang kode utuh dari penjual, lalu tempel tanpa mengubah hurufnya.'));
    }
    return kunciPublik().then(function (key) {
      return global.crypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' }, key, sigBytes, payloadBytes
      );
    }).then(function (sah) {
      if (!sah) throw galat('tidak-sah',
        'Kode aktivasi ditolak karena isinya tidak cocok dengan tanda tangan penjual. Biasanya ada huruf yang berubah, hilang, atau huruf besar dan kecilnya berubah saat menyalin. Jangan ketik ulang kode itu. Salin persis seperti dikirim penjual, lalu tempel. Bila tetap ditolak, minta penjual mengirim ulang kode aktivasi untuk ID instalasi perangkat ini.');
      var data;
      try { data = JSON.parse(new TextDecoder().decode(payloadBytes)); }
      catch (e) { throw galat('rusak', 'Kode aktivasi tidak bisa dibaca aplikasi ini. Minta penjual mengirim ulang kode aktivasi untuk ID instalasi perangkat ini.'); }
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw galat('rusak', 'Kode aktivasi tidak bisa dibaca aplikasi ini. Minta penjual mengirim ulang kode aktivasi untuk ID instalasi perangkat ini.');
      }
      if (data.v !== 1) throw galat('versi', 'Kode aktivasi ini versi lama atau tidak dikenal aplikasi ini. Kirim ID instalasi perangkat ini ke penjual lewat WhatsApp dan minta kode aktivasi baru.');
      if (data.produk !== PRODUK) throw galat('produk-lain', 'Kode aktivasi ini untuk produk lain, bukan DewantoroLABS. Periksa lagi pesan penjual, mungkin kodenya tertukar. Bila tetap gagal, kirim ID instalasi perangkat ini ke penjual lewat WhatsApp.');
      // Paket: kode lama tanpa paket = Paket Guru (migrasi diterima).
      var paket = data.paket === undefined ? 'guru' : data.paket;
      if (!PAKET[paket]) throw galat('paket', 'Paket pada kode aktivasi ini tidak dikenal aplikasi ini. Kirim ID instalasi perangkat ini ke penjual lewat WhatsApp dan minta kode aktivasi baru.');
      // Cakupan grandfather: hanya 'semua' yang dikenal; nilai lain =
      // kode rusak, jangan diam-diam dianggap mengikuti paket.
      if (data.cakupan !== undefined && data.cakupan !== 'semua') {
        throw galat('paket', 'Alat yang dibuka kode aktivasi ini tidak dikenal aplikasi ini. Kirim ID instalasi perangkat ini ke penjual lewat WhatsApp dan minta kode aktivasi baru.');
      }
      // Jatah perangkat penawaran baru (maksPerangkat:1
      // eksplisit pada kode). Kode lama tanpa maksPerangkat memakai
      // jatah dasar paketnya (Guru 2, Sekolah/Akreditasi 5) dan tidak
      // diturunkan. Perangkat tambahan berbayar menaikkan jatah
      // (maks 15 tambahan di atas jatah dasar lama).
      var maksDasar = PAKET[paket].maks;
      var maks = data.maksPerangkat === undefined ? maksDasar
        : data.maksPerangkat;
      if (!Number.isInteger(maks) || maks < 1 ||
          maks > maksDasar + 15) {
        throw galat('paket', 'Jumlah perangkat terdaftar pada kode aktivasi ini tidak cocok dengan paketnya. Kirim ID instalasi perangkat ini ke penjual lewat WhatsApp dan minta kode aktivasi baru.');
      }
      if (data.perangkatKe !== undefined &&
          (!Number.isInteger(data.perangkatKe) || data.perangkatKe < 1 || data.perangkatKe > maks)) {
        throw galat('paket', 'Nomor perangkat terdaftar pada kode aktivasi ini tidak masuk akal. Kirim ID instalasi perangkat ini ke penjual lewat WhatsApp dan minta kode aktivasi baru.');
      }
      if (typeof data.nama !== 'string' || !data.nama.trim() || data.nama.length > 120) {
        throw galat('rusak', 'Nama lisensi pada kode aktivasi ini kosong atau tidak wajar. Kirim ID instalasi perangkat ini ke penjual lewat WhatsApp dan minta kode aktivasi baru.');
      }
      if (typeof data.terbit !== 'string' ||
          !/^\d{4}-\d{2}-\d{2}$/.test(data.terbit) ||
          isNaN(Date.parse(data.terbit + 'T00:00:00Z'))) {
        throw galat('rusak', 'Tanggal kode aktivasi ini diterbitkan tidak bisa dibaca. Kirim ID instalasi perangkat ini ke penjual lewat WhatsApp dan minta kode aktivasi baru.');
      }
      var idKode = String(data.instalasi || '').toUpperCase();
      var idIni = String(instalasiDiharapkan || '').toUpperCase();
      if (idKode !== idIni) {
        throw galat('perangkat-lain',
          'Kode aktivasi ini diterbitkan untuk perangkat lain (' + (idKode || 'ID tidak terbaca') +
          '), sedangkan ID instalasi perangkat ini ' + (idIni || '-') +
          '. Salin ID instalasi perangkat ini, kirim ke penjual lewat WhatsApp, lalu tempel kode aktivasi baru untuk ID tersebut. ' +
          PAKET[paket].label + ' untuk ' + maks + ' perangkat terdaftar. Tiap perangkat memakai ID instalasi dan kode aktivasinya sendiri.',
          { instalasiKode: idKode, instalasiIni: idIni, paket: paket, maksPerangkat: maks });
      }
      data.paket = paket;
      data.cakupan = data.cakupan === 'semua' ? 'semua' : null;
      data.maksPerangkat = maks;
      data.nama = data.nama.trim();
      // Bentuk kanonik: bit padding di karakter terakhir segmen tidak
      // boleh melahirkan banyak ejaan untuk kode yang sama.
      data.kodeBersih = 'TS1.' + bytesKeB64u(payloadBytes) + '.' + bytesKeB64u(sigBytes);
      return data;
    });
  }

  // Verifikasi murni (tanpa DOM): kembalikan payload bila sah, lempar galat
  // bersebab bila tidak. Tempelan boleh memuat teks lain di sekitar kode;
  // bila ada beberapa kandidat, yang diterima hanya yang tanda tangannya
  // sah untuk perangkat ini, dan hanya bila tepat satu yang sah.
  function verifikasiKode(kode, instalasiDiharapkan) {
    if (!global.crypto || !global.crypto.subtle) {
      return Promise.reject(galat('browser',
        'Browser ini tidak bisa memeriksa kode aktivasi. Buka file aplikasi ini dengan Chrome atau Edge versi terbaru di browser biasa, bukan mode privat. Kode aktivasi Anda tidak dihapus.'));
    }
    var hasil = ekstrakKandidat(kode);
    if (!hasil.kandidat.length) {
      return Promise.reject(galat(hasil.sebab, hasil.pesan));
    }
    var sah = [], galatList = [];
    var rantai = Promise.resolve();
    hasil.kandidat.forEach(function (k) {
      rantai = rantai.then(function () {
        return verifikasiSatu(k, instalasiDiharapkan).then(
          function (data) { sah.push(data); },
          function (e) { galatList.push(e); });
      });
    });
    return rantai.then(function () {
      if (sah.length === 1) return sah[0];
      if (sah.length > 1) {
        throw galat('ganda',
          'Ada lebih dari satu kode aktivasi yang sah pada tempelan itu, jadi belum ada yang dipakai. Tempel satu kode saja, yaitu kode terbaru dari penjual untuk perangkat ini.');
      }
      // Laporkan sebab paling informatif, bukan sekadar yang pertama.
      var urutan = ['perangkat-lain', 'produk-lain', 'versi', 'paket',
                    'tidak-sah', 'terpotong', 'rusak', 'format', 'kosong'];
      for (var i = 0; i < urutan.length; i++) {
        for (var j = 0; j < galatList.length; j++) {
          if (galatList[j].sebab === urutan[i]) throw galatList[j];
        }
      }
      throw galatList[0] || galat('rusak', 'Kode aktivasi terbaca rusak. Salin ulang kode lengkap dari penjual, lalu tempel apa adanya.');
    });
  }

  var statusSekarang = { aktif: false, nama: null, instalasi: null,
    paket: null, cakupan: null, maksPerangkat: null, perangkatKe: null, terbit: null,
    diaktifkanPada: null, peringatan: null };
  var urutanCek = 0; // anti-race: hasil cek lama tidak menimpa aktivasi baru
  /* Kunci sinyal: blob tetap tersimpan tapi terkunci sampai pengguna
     menempel ulang kode sah (aktifkan membersihkan kunci ini). Cek
     berkala tidak membuka kunci ini sendiri. */
  var sinyalTerkunci = false, blobSinyalTerkunci = null;

  function status() {
    return { aktif: statusSekarang.aktif, nama: statusSekarang.nama,
      instalasi: instalasiId(), paket: statusSekarang.paket,
      cakupan: statusSekarang.cakupan || null,
      maksPerangkat: statusSekarang.maksPerangkat,
      perangkatKe: statusSekarang.perangkatKe,
      terbit: statusSekarang.terbit,
      diaktifkanPada: statusSekarang.diaktifkanPada,
      penyimpanan: penyimpananTersedia(),
      peringatan: statusSekarang.peringatan || baca(KUNCI_PERINGATAN),
      modePerangkat: CONTOH ? 'contoh' : (sidikPerangkat() ? 'desktop' : 'file'),
      sinyalTerkunci: sinyalTerkunci,
      jamMundur: jamMundur, peringatanJam: peringatanJam };
  }
  function metaDiaktifkanPada() {
    var meta = null;
    try { meta = JSON.parse(baca(KUNCI_META) || 'null'); } catch (e) { meta = null; }
    return (meta && meta.diaktifkanPada) || null;
  }
  function terapkanData(data, diaktifkanPada) {
    statusSekarang = { aktif: true, nama: data.nama, instalasi: instalasiId(),
      paket: data.paket, cakupan: data.cakupan || null,
      maksPerangkat: data.maksPerangkat,
      perangkatKe: data.perangkatKe || null, terbit: data.terbit,
      diaktifkanPada: diaktifkanPada || metaDiaktifkanPada(),
      peringatan: null };
  }
  function terapkanTerkunci(peringatan) {
    statusSekarang = { aktif: false, nama: null, instalasi: instalasiId(),
      paket: null, cakupan: null, maksPerangkat: null, perangkatKe: null, terbit: null,
      diaktifkanPada: null, peringatan: peringatan || null };
  }
  function ringkasStatus() {
    return [statusSekarang.aktif, statusSekarang.nama,
      statusSekarang.peringatan || baca(KUNCI_PERINGATAN),
      sinyalTerkunci, jamMundur].join('|');
  }

  function umumkan() {
    if (typeof document !== 'undefined' && typeof CustomEvent !== 'undefined') {
      document.dispatchEvent(new CustomEvent('toolssekolah:aktivasi', { detail: status() }));
    }
  }

  function aktifkan(kode) {
    if (CONTOH) {
      return Promise.reject(galat('contoh',
        'Aktivasi dilakukan di aplikasi versi berbayar, bukan di contoh ini. ID instalasi yang dikirim ke penjual adalah ID dari aplikasi versi berbayar, bukan ID contoh ini.'));
    }
    var id = instalasiId();
    return verifikasiKode(kode, id).then(function (data) {
      var hariIni = tanggalLokal(new Date());
      /* Ikat ulang: sinyal perangkat saat ini dicatat di dalam blob
         (mode file). Mode desktop tidak perlu sinyal: ID-nya sendiri
         turunan sidik mesin. */
      var obj = { v: 1, kode: data.kodeBersih, diaktifkanPada: hariIni,
        sinyal: sidikPerangkat() ? null : hashSinyal() };
      return enkripsiLisensi(obj, id).then(
        function (blob) { return { data: data, blob: blob, hariIni: hariIni }; },
        function () { return { data: data, blob: null, hariIni: hariIni }; });
    }).then(function (hasil) {
      var data = hasil.data;
      var tersimpan = !!hasil.blob &&
        simpan(KUNCI_LISENSI, hasil.blob) &&
        baca(KUNCI_LISENSI) === hasil.blob;
      simpan(KUNCI_META, JSON.stringify({ diaktifkanPada: hasil.hariIni }));
      hapus(KUNCI_PERINGATAN);
      sinyalTerkunci = false;
      blobSinyalTerkunci = null;
      urutanCek++; // batalkan hasil cek lama yang masih berjalan
      cekJam();
      terapkanData(data, hasil.hariIni);
      gambarUlang();
      umumkan();
      if (!tersimpan) {
        data.peringatanPenyimpanan = 'Kode aktivasi sah dan aplikasi aktif sekarang, tetapi browser menolak menyimpan aktivasi. Penyebabnya bisa mode privat, penyimpanan diblokir, atau ruang simpan penuh. Aktivasi ini bisa hilang saat halaman dimuat ulang. Buka file aplikasi yang sama di browser biasa, lalu tempel kode aktivasi yang sama sekali lagi. Bila kode ditolak sebagai kode perangkat lain, kirim ID instalasi yang tampil di sana ke penjual.';
      }
      return data;
    });
  }

  // --- UI: panel aktivasi + watermark CONTOH / badge nama lisensi ---
  var el = {};
  function buatEl(tag, kelas, teks) {
    var n = document.createElement(tag);
    if (kelas) n.className = kelas;
    if (teks !== undefined) n.textContent = teks;
    return n;
  }

  function pasangUi() {
    if (el.panel) return;
    /* r9: tidak ada tombol/badge/panel melayang. Panel tinggal di layar kunci
       atau panel Lisensi dan aktivasi (slot di app.html), gaya dari style.css. */


    el.panel = buatEl('section', 'ts-gate-panel');
    el.panel.setAttribute('aria-label', 'Aktivasi aplikasi');
    el.panel.appendChild(buatEl('h2', null, 'Lisensi dan aktivasi'));
    el.panelStatus = buatEl('p');
    el.panel.appendChild(el.panelStatus);
    el.panel.appendChild(buatEl('p', null,
      'ID instalasi perangkat ini. Kirim ID ini ke penjual sesudah membayar supaya penjual membuat kode aktivasi untuk perangkat ini. ' +
      'Selalu buka file aplikasi yang sama di browser yang sama. Jangan pakai mode privat dan jangan hapus data situs, karena ID instalasi bisa berubah.'));
    el.panelId = buatEl('p', 'ts-gate-id');
    el.panel.appendChild(el.panelId);
    var label = buatEl('label', null, 'Kode aktivasi dari penjual');
    label.htmlFor = 'ts-gate-kode';
    el.panel.appendChild(label);
    el.input = buatEl('textarea');
    el.input.id = 'ts-gate-kode';
    el.input.placeholder = 'Tempel kode aktivasi dari penjual di sini';
    el.panel.appendChild(el.input);
    var aksi = buatEl('div', 'ts-gate-aksi');
    el.btnAktifkan = buatEl('button', null, 'Aktifkan aplikasi');
    el.btnAktifkan.type = 'button';
    el.btnSalin = buatEl('button', 'ts-gate-ringan', 'Salin ID instalasi');
    el.btnSalin.type = 'button';
    el.btnTempel = buatEl('button', 'ts-gate-ringan', 'Tempel dari salinan');
    el.btnTempel.type = 'button';
    aksi.appendChild(el.btnSalin);
    aksi.appendChild(el.btnTempel);
    aksi.appendChild(el.btnAktifkan);
    el.panel.appendChild(aksi);
    el.msg = buatEl('p', 'ts-gate-msg');
    el.msg.setAttribute('aria-live', 'polite');
    el.panel.appendChild(el.msg);
    el.panel.appendChild(buatEl('p', null,
      'Isi paket tersusun Paket, lalu tool, lalu item. Tool di luar paket bertanda Terkunci dan tidak bisa dibuka sebelum upgrade: Paket Guru membuka Absensi Guru dan Siswa dan Data dan perangkat; Laporan Dana BOS terkunci Paket Sekolah; Akreditasi terkunci Paket Akreditasi. Aktivasi sekali per perangkat/peramban. Jatah lisensi lama tetap berlaku. Sesudah dibuka sekali saat online, aplikasi jalan offline di peramban yang sama.'));
    var slot = document.getElementById('gate-lock-slot') || document.getElementById('gate-license-slot');
    (slot || document.body).appendChild(el.panel);

    el.btnSalin.addEventListener('click', function () {
      var id = instalasiId();
      function selesai() { tampilPesan('ID instalasi tersalin: ' + id + '. Kirim ID itu ke penjual lewat WhatsApp.', 'ok'); }
      function manual() {
        var ok = false;
        try {
          var r = document.createRange();
          r.selectNodeContents(el.panelId);
          var sel = global.getSelection();
          sel.removeAllRanges(); sel.addRange(r);
          ok = document.execCommand && document.execCommand('copy');
        } catch (e) { ok = false; }
        if (ok) selesai();
        else tampilPesan('ID instalasi sudah ditandai. Salin ID yang ditandai itu, atau ketik persis seperti ini: ' + id, '');
      }
      if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
        global.navigator.clipboard.writeText(id).then(selesai, manual);
      } else manual();
    });
    el.btnTempel.addEventListener('click', function () {
      function gagal() {
        el.input.focus();
        tampilPesan('Kode aktivasi belum tertempel. Ketuk atau klik kotak kode aktivasi, lalu tempel kode dari penjual.', '');
      }
      if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.readText) {
        global.navigator.clipboard.readText().then(function (teks) {
          if (!teks) { gagal(); return; }
          el.input.value = teks;
          tampilPesan('Kode aktivasi sudah ditempel. Tekan Aktifkan aplikasi.', 'ok');
          el.btnAktifkan.focus();
        }, gagal);
      } else gagal();
    });
    el.btnAktifkan.addEventListener('click', function () {
      tampilPesan('Memeriksa kode aktivasi.', '');
      aktifkan(el.input.value).then(function (data) {
        tampilPesan(data.peringatanPenyimpanan ||
          ('Aktif. Lisensi: ' + data.nama + '. Mulai dari Hari ini.'),
          data.peringatanPenyimpanan ? 'err' : 'ok');
        el.input.value = '';
      }).catch(function (e) {
        tampilPesan(e.message, 'err');
      });
    });

    gambarUlang();
  }

  function tampilPesan(teks, kelas) {
    if (!el.msg) return;
    el.msg.textContent = teks;
    el.msg.className = 'ts-gate-msg' + (kelas ? ' ' + kelas : '');
  }

  function gambarUlang() {
    if (!el.panel) return;
    var s = statusSekarang;
    el.panelStatus.textContent = s.aktif
      ? 'Status: Aktif. Lisensi: ' + s.nama +
        (peringatanJam ? ' ' + peringatanJam : '')
      : 'Status: belum aktif. Tempel kode aktivasi dari penjual, lalu tekan Aktifkan aplikasi.' +
        ((s.peringatan || baca(KUNCI_PERINGATAN))
          ? ' ' + (s.peringatan || baca(KUNCI_PERINGATAN)) : '');
    el.panelId.textContent = instalasiId();
  }

  /* Cek lisensi tersimpan: saat mulai, berkala, fokus/visibility, dan
     event storage. Sumber 'awal' selalu mengumumkan status; sumber lain
     hanya mengumumkan bila status berubah (aktif/peringatan/kunci/jam),
     supaya cek berkala tidak membanjiri pendengar event. */
  function cekLisensiTersimpan(sumber) {
    if (CONTOH) return Promise.resolve(status());
    cekJam();
    var sebelum = ringkasStatus();
    function selesai() {
      gambarUlang();
      if (sumber === 'awal' || ringkasStatus() !== sebelum) umumkan();
      return status();
    }
    var tersimpan = baca(KUNCI_LISENSI);
    if (!tersimpan) {
      if (statusSekarang.aktif) {
        // Lisensi dihapus dari penyimpanan saat aplikasi aktif.
        var pesanHilang =
          'Aktivasi yang tersimpan sudah tidak ada di perangkat ini, jadi ' +
          'aplikasi kembali belum aktif. Tempel ulang kode aktivasi dari ' +
          'penjual untuk mengaktifkan lagi. Bila Anda tidak menghapus apa ' +
          'pun, data aplikasi mungkin dibersihkan atau file aplikasi ' +
          'dibuka di perangkat lain. Bila kode ditolak sebagai kode ' +
          'perangkat lain, kirim ID instalasi perangkat ini ke penjual ' +
          'lewat WhatsApp.';
        simpan(KUNCI_PERINGATAN, pesanHilang);
        sinyalTerkunci = false;
        blobSinyalTerkunci = null;
        terapkanTerkunci(pesanHilang);
      }
      return Promise.resolve(selesai());
    }
    if (sinyalTerkunci && tersimpan === blobSinyalTerkunci) {
      return Promise.resolve(selesai()); // tetap terkunci sampai tempel ulang
    }
    var urutan = ++urutanCek;
    var kodeDicek = tersimpan;
    var id = instalasiId();
    var janji;
    if (tersimpan.indexOf(AWALAN_BLOB) === 0) {
      janji = dekripsiLisensi(tersimpan, id).then(function (obj) {
        return verifikasiKode(obj.kode, id).then(function (data) {
          return { data: data, obj: obj, migrasi: false };
        });
      });
    } else if (/TS1\s*\./i.test(tersimpan)) {
      // Lisensi plaintext lama: verifikasi dulu, migrasi sesudah sah.
      janji = verifikasiKode(tersimpan, id).then(function (data) {
        return { data: data, obj: null, migrasi: true };
      });
    } else {
      janji = Promise.reject(galat('blob-rusak', PESAN_BLOB_RUSAK));
    }
    return janji.then(function (hasil) {
      if (urutan !== urutanCek) return status(); // ada aktivasi/cek lebih baru
      var data = hasil.data, obj = hasil.obj;
      var desktop = !!sidikPerangkat();
      if (!desktop && obj && !obj.sinyal) {
        // Blob aktivasi desktop (tanpa ikatan sinyal) dibuka di file:
        // jangan ikat diam-diam ke file ini, wajib tempel kode.
        sinyalTerkunci = true;
        blobSinyalTerkunci = kodeDicek;
        var pesanDesktop =
          'Aktivasi yang tersimpan ini untuk aplikasi Windows di perangkat ' +
          'lain, bukan untuk file aplikasi ini, jadi aplikasi belum aktif ' +
          'di sini. Buka aplikasi Windows itu, atau tempel kode aktivasi ' +
          'untuk perangkat ini. Bila kode ditolak sebagai kode perangkat ' +
          'lain, kirim ID instalasi yang tampil di sini ke penjual lewat ' +
          'WhatsApp.';
        simpan(KUNCI_PERINGATAN, pesanDesktop);
        terapkanTerkunci(pesanDesktop);
        return selesai();
      }
      var beda = (!desktop && obj) ? hitungBedaSinyal(obj.sinyal) : null;
      if (beda && beda.beda >= AMBANG_BEDA_SINYAL) {
        sinyalTerkunci = true;
        blobSinyalTerkunci = kodeDicek;
        var pesanSinyal =
          'Aplikasi belum mengenali perangkat ini sebagai perangkat yang ' +
          'sama saat aktivasi, jadi lisensi belum dibuka. Tempel ulang ' +
          'kode aktivasi Anda untuk mengaktifkan perangkat ini. Bila kode ' +
          'ditolak sebagai kode perangkat lain, kirim ID instalasi ' +
          'perangkat ini ke penjual lewat WhatsApp dan minta kode ' +
          'pengganti.';
        simpan(KUNCI_PERINGATAN, pesanSinyal);
        terapkanTerkunci(pesanSinyal);
        return selesai();
      }
      var diaktifkanPada = (obj && obj.diaktifkanPada) || metaDiaktifkanPada();
      function terapkanAktif() {
        hapus(KUNCI_PERINGATAN);
        sinyalTerkunci = false;
        blobSinyalTerkunci = null;
        terapkanData(data, diaktifkanPada);
        return selesai();
      }
      /* Migrasi plaintext lama, atau perubahan sinyal kecil (1-2):
         tulis ulang blob dengan ikatan sinyal perangkat saat ini.
         Kegagalan menulis (penyimpanan ditolak) tidak membatalkan
         status aktif sesi ini; cek berikutnya mencoba lagi. */
      if (hasil.migrasi || (beda && beda.beda > 0)) {
        var objBaru = { v: 1, kode: data.kodeBersih,
          diaktifkanPada: diaktifkanPada || tanggalLokal(new Date()),
          sinyal: desktop ? null : hashSinyal() };
        return enkripsiLisensi(objBaru, id).then(function (blob) {
          if (urutan === urutanCek && baca(KUNCI_LISENSI) === kodeDicek) {
            simpan(KUNCI_LISENSI, blob);
          }
        }).then(terapkanAktif, terapkanAktif);
      }
      return terapkanAktif();
    }).catch(function (e) {
      if (urutan !== urutanCek) return status();
      // Kode tersimpan tidak sah untuk perangkat ini (ID instalasi berubah
      // karena data aplikasi terhapus / ganti perangkat, storage tersalin
      // dari perangkat lain, atau blob diedit). Buang kodenya TAPI
      // tinggalkan penjelasan yang tampil di halaman aktivasi — jangan
      // diam-diam kembali belum aktif.
      if (e && e.sebab === 'browser') {
        // Browser tidak bisa memeriksa kode bukan berarti kodenya mati:
        // jangan hapus lisensi tersimpan, cukup beri tahu jalan keluarnya.
        simpan(KUNCI_PERINGATAN, e.message +
          ' Kode aktivasi Anda tidak dihapus.');
        terapkanTerkunci(baca(KUNCI_PERINGATAN));
      } else if (baca(KUNCI_LISENSI) === kodeDicek) {
        hapus(KUNCI_LISENSI);
        hapus(KUNCI_META);
        sinyalTerkunci = false;
        blobSinyalTerkunci = null;
        var pesan = (e && e.sebab === 'blob-rusak')
          ? PESAN_BLOB_RUSAK
          : 'Aktivasi lama tidak berlaku di perangkat ini. ' +
            (e && e.message ? e.message : 'Kode aktivasi tidak sah.') + ' ' +
            'Bila Anda sudah membeli, ini biasanya karena ganti perangkat, file aplikasi dibuka dari tempat lain, atau data browser terhapus. Kirim ID instalasi perangkat ini ke penjual dan minta kode pengganti.';
        simpan(KUNCI_PERINGATAN, pesan);
        terapkanTerkunci(pesan);
      } else {
        // Penyimpanan berubah di tengah cek (aktivasi baru/tab lain):
        // jangan hapus yang baru, status mengikuti peringatan terakhir
        // sampai cek berikutnya membaca isi terbaru.
        terapkanTerkunci(baca(KUNCI_PERINGATAN));
      }
      return selesai();
    });
  }

  var pemicuTerpasang = false;
  function pasangPemicuCekUlang() {
    if (pemicuTerpasang || CONTOH || typeof document === 'undefined') return;
    pemicuTerpasang = true;
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') cekLisensiTersimpan('fokus');
    });
    if (global.addEventListener) {
      global.addEventListener('focus', function () {
        cekLisensiTersimpan('fokus');
      });
      global.addEventListener('storage', function (e) {
        if (!e || !e.key || e.key === KUNCI_LISENSI ||
            e.key === KUNCI_INSTALASI) {
          cekLisensiTersimpan('storage');
        }
      });
    }
    if (global.setInterval) {
      global.setInterval(function () {
        cekLisensiTersimpan('berkala');
      }, 60000);
    }
  }

  function mulai() {
    pasangUi();
    if (CONTOH) { umumkan(); return; } // contoh tidak menyimpan/memeriksa apa pun
    pasangPemicuCekUlang();
    cekLisensiTersimpan('awal');
  }

  var api = {
    instalasiId: instalasiId,
    status: status,
    aktifkan: aktifkan,
    verifikasiKode: verifikasiKode,
    normalisasiKode: normalisasiKode,
    periksaUlang: function () { return cekLisensiTersimpan('manual'); },
    PRODUK: PRODUK
  };
  global.ToolsSekolahGate = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mulai);
    } else {
      mulai();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
