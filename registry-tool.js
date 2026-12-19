/* DewantoroLABS r16 tahap 3: REGISTRY SATU SUMBER Paket -> Tool -> Item.
   File ini satu-satunya definisi hierarki. Dari sini dibangkitkan:
   menu aplikasi (app.js), tab etalase (index/harga), allowedViews,
   peta panel, lokasi breadcrumb, dan teks panel terkunci.
   Aturan:
   1. 19 tool utama + Data dan perangkat pendukung, tiap tool/item satu kali.
   2. Tiap tool satu pemilik paket. Paket Sekolah mewarisi Guru,
      Akreditasi mewarisi Sekolah; tool paket bawah tidak dirender ulang.
   3. jenis 'iframe' = tool lama utuh di tools/<berkas>, dimuat satu iframe
      hanya bila paket membuka tool itu. jenis 'native' = view shell lama.
      jenis 'akreditasi' = 8 tool Paket Akreditasi di atas satu inti/data
      bersama (akreditasi.js, kunci akreditasi.v1.data), dimuat hanya
      sesudah Paket Akreditasi aktif.
   4. Nama tool dan item nama asli dari audit sumber tool lama. */
(function(){
  function it(id,nama,extra){var o={id:id,nama:nama};if(extra)for(var k in extra)o[k]=extra[k];return o;}
  var TOOLS=[
    /* ===== Paket Guru: 4 tool lama utuh (iframe terisolasi) ===== */
    {id:'perangkat-pembelajaran',nama:'Perangkat Pembelajaran',pemilik:'guru',jenis:'iframe',
     berkas:'tools/perangkat-pembelajaran.html',kunciData:['perangkat-pembelajaran.v1.data'],
     ringkasan:'Tujuan pembelajaran, hari efektif, Prota/Promes, modul ajar, jurnal, dan nilai dalam satu tempat.',
     kerja:'Pekerjaan: guru menyusun tujuan pembelajaran, menghitung hari efektif, lalu Prota/Promes, modul ajar, jurnal, dan analisis nilai memakai daftar yang sama.',
     hasil:'Dokumen: Prota/Promes berkode TP/ATP, ATP dan perhitungan hari efektif mandiri, modul ajar terpilih, jurnal, dan analisis nilai siap cetak.',
     items:[it('perangkat-profil','Profil'),it('perangkat-tp','Tujuan Pembelajaran'),
       it('perangkat-hari-efektif','Hari Efektif'),it('perangkat-prota-promes','Prota/Promes'),
       it('perangkat-modul-ajar','Modul Ajar'),it('perangkat-jurnal','Jurnal'),
       it('perangkat-nilai','Nilai & Analisis'),it('perangkat-cadangan','File Cadangan')]},
    {id:'absensi',nama:'Absensi Guru dan Siswa',pemilik:'guru',jenis:'iframe',
     berkas:'tools/absensi.html',kunciData:['absensi.v2.data'],
     ringkasan:'Tandai Hadir, Sakit, Izin, atau Alpa hari ini. Rekap akhir bulan terhitung sendiri dari tanda itu, tidak disalin lagi dari buku absensi.',
     kerja:'Pekerjaan: guru menandai kehadiran siswa dan guru/pegawai setiap hari, menulis jurnal kelas, dan membuat surat izin atau keterangan sakit.',
     hasil:'Dokumen: daftar hadir dan rekap siswa/guru, rekap semester S/I/A bahan rapor, jurnal kelas, serta surat izin/keterangan sakit dari orang tua siap cetak.',
     items:[it('absensi-profil','Profil Sekolah'),it('absensi-periode','Periode'),
       it('absensi-siswa','Absensi Siswa'),it('absensi-guru','Absensi Guru & Pegawai'),
       it('absensi-impor-bulanan','Impor tabel bulanan Excel lama'),it('absensi-jurnal','Jurnal Kelas'),
       it('absensi-surat','Surat Izin/Keterangan Sakit'),it('absensi-cadangan','File Cadangan')]},
    {id:'wali-kelas',nama:'Wali Kelas',pemilik:'guru',jenis:'iframe',
     berkas:'tools/wali-kelas.html',kunciData:['wali-kelas.v1.data','wali-kelas.v1.profile'],
     ringkasan:'Kehadiran, nilai dan leger, catatan, serta kegiatan kelas yang diampu wali kelas.',
     kerja:'Pekerjaan: wali kelas mencatat kehadiran bulanan, nilai per mata pelajaran, catatan dan kegiatan, lalu memeriksa leger sebelum rapor resmi dibuat.',
     hasil:'Dokumen: leger nilai, rekap kehadiran, daftar siswa, catatan wali kelas, dan lembar verifikasi rapor siap cetak. Bukan rapor; rapor resmi tetap dari e-Rapor.',
     items:[it('wali-beranda','Beranda'),it('wali-siswa','Siswa'),it('wali-kehadiran','Kehadiran'),
       it('wali-nilai-leger','Nilai & Leger'),it('wali-catatan','Catatan & Kegiatan'),
       it('wali-cetak-cadangan','Cetak & File Cadangan'),it('wali-profil','Profil')]},
    {id:'tabungan',nama:'Tabungan',pemilik:'guru',jenis:'iframe',
     berkas:'tools/tabungan.html',kunciData:['tabunganSiswa.v1.data'],
     ringkasan:'Setor dan tarik tabungan siswa tercatat per siswa, saldo dan rekap kelas terhitung sendiri.',
     kerja:'Pekerjaan: guru mencatat setoran dan penarikan tabungan siswa; saldo tiap siswa dan rekap per kelas terhitung dari catatan itu.',
     hasil:'Dokumen: buku/kartu tabungan per siswa dan semua siswa satu kelas, rekap kelas, rekap bulanan antar-kelas, dan berita acara serah terima akhir tahun siap cetak.',
     items:[it('tabungan-ringkasan','Ringkasan'),it('tabungan-profil','Profil Sekolah'),
       it('tabungan-data-siswa','Data Siswa'),it('tabungan-setor-tarik','Catatan Setor/Tarik'),
       it('tabungan-rekap','Rekap per Kelas & Cetak'),it('tabungan-cadangan','File Cadangan')]},
    /* ===== Pendukung semua paket ===== */
    {id:'data',nama:'Data dan perangkat',pemilik:'guru',jenis:'native',semuaPaket:true,
     ringkasan:'Bagian pendukung, bukan pekerjaan utama. Salinan cadangan menjaga pekerjaan yang sudah selesai tidak hilang saat ganti perangkat atau browser.',
     kerja:'Pekerjaan: mengunduh salinan cadangan, mengisi kop sekolah, memeriksa lisensi, dan memasang aplikasi di layar utama.',
     hasil:'Hasil: berkas salinan cadangan, kop cetakan yang benar, serta invoice, kwitansi, dan sertifikat lisensi siap cetak.',
     items:[it('salinan-cadangan','Salinan cadangan dan pulihkan',{view:'data',bagian:'data-backup',panel:['data-backup','data-error','panel-reset']}),
       it('kop-sekolah','Kop sekolah',{view:'data',bagian:'data-sekolah',panel:['data-sekolah']}),
       it('pasang-layar-utama','Pasang di layar utama',{view:'data',bagian:'data-simpan',panel:['data-simpan']}),
       it('lisensi-aktivasi','Lisensi dan aktivasi',{view:'data',bagian:'data-lisensi',panel:['data-lisensi','data-error']}),
       it('batas-aplikasi','Batas aplikasi',{view:'data',bagian:'data-batas',panel:['data-batas']})]},
    /* ===== Paket Sekolah: +7 tool lama utuh (iframe terisolasi) ===== */
    {id:'administrasi-tu',nama:'Administrasi TU',pemilik:'sekolah',jenis:'iframe',
     berkas:'tools/administrasi-tu.html',kunciData:['administrasi-tu.v1.data'],
     ringkasan:'Register siswa, agenda surat masuk/keluar, mutasi, dan surat keterangan dari satu register.',
     kerja:'Pekerjaan: tata usaha mencatat register siswa, agenda surat masuk dan keluar, mutasi, lalu membuat surat keterangan dan surat tugas dengan nomor otomatis.',
     hasil:'Dokumen: register siswa lengkap, agenda surat masuk/keluar, rekap TU, surat keterangan, surat pindah/mutasi beserta nilai pendamping, surat tugas, dan SPPD siap cetak.',
     items:[it('tu-profil','Profil'),it('tu-register','Register Siswa'),it('tu-agenda','Agenda Surat'),
       it('tu-mutasi','Mutasi'),it('tu-buat-surat','Buat Surat'),it('tu-rekap','Rekap TU'),
       it('tu-cadangan','File Cadangan')]},
    {id:'laporan-dana-bos',nama:'Laporan Dana BOS',pemilik:'sekolah',jenis:'iframe',
     berkas:'tools/dana-bos.html',kunciData:['spjbosp.demo.v1.data','spjbosp.demo.v1.profile'],
     ringkasan:'Transaksi Dana BOS dicatat atau diimpor dari BKU ARKAS satu kali. BKU, buku pembantu, dan laporan periode tersusun dari transaksi yang sama, tanpa diketik ulang.',
     kerja:'Pekerjaan: bendahara memeriksa profil sekolah dan saldo awal, mencatat transaksi atau mengimpor BKU ARKAS, lalu mencetak laporan per bulan, triwulan/tahap, semester, atau tahunan.',
     hasil:'Dokumen: BKU CSV/XLSX, Buku Pembantu Kas/Bank/Pajak, SPTJM, K7/K7A/K7B/K7C/K8, rekapitulasi dan rincian belanja, RKAS dari pagu yang diisi/diimpor, bukti persiapan/pembandingan/negosiasi, surat tugas/SPPD, dokumen per transaksi, opname kas K7B/K7C, rekap BMD, dan lembar pengesahan internal berlabel jujur siap cetak Legal.',
     contoh:'https://dewantoro.vvpp.cc/contoh-dokumen.html#contoh-bku',
     items:[it('bos-dashboard','Dashboard'),it('bos-profil','Profil Sekolah'),
       it('bos-transaksi','Transaksi'),it('bos-impor-arkas','Import ARKAS'),
       it('bos-laporan','Report / Laporan')]},
    {id:'kepala-sekolah',nama:'Kepala Sekolah',pemilik:'sekolah',jenis:'iframe',
     berkas:'tools/kepala-sekolah.html',kunciData:['kepala-sekolah.v1.data'],
     ringkasan:'RKJM/RKT, supervisi guru, daftar bukti kerja, serta rapat dan notulen kepala sekolah.',
     kerja:'Pekerjaan: kepala sekolah menyusun RKJM/RKT, melakukan supervisi, mengumpulkan daftar bukti kerja, dan mencatat rapat beserta notulennya.',
     hasil:'Dokumen: sampul, RKJM, RKT, lembar pengesahan, instrumen supervisi kosong, hasil supervisi bertanda tangan guru, daftar bukti kerja, dan notulen rapat beserta daftar hadir siap cetak.',
     items:[it('kepsek-beranda','Beranda'),it('kepsek-rkjm','RKJM/RKT'),it('kepsek-supervisi','Supervisi'),
       it('kepsek-bukti-kerja','Daftar Bukti Kerja Kepala Sekolah'),it('kepsek-rapat','Rapat & Notulen'),
       it('kepsek-profil-cadangan','Profil & File Cadangan')]},
    {id:'waka-kurikulum',nama:'Waka Kurikulum',pemilik:'sekolah',jenis:'iframe',
     berkas:'tools/waka-kurikulum.html',kunciData:['wakaKurikulum.v1.data','wakaKurikulum.v1.profile'],
     ringkasan:'Pembagian tugas mengajar, beban guru, dan bentrok jadwal terlihat sebelum SK diterbitkan.',
     kerja:'Pekerjaan: waka kurikulum membagi tugas mengajar per guru, mata pelajaran, dan rombel, lalu memeriksa beban dan bentrok hari, slot, serta ruang.',
     hasil:'Dokumen: SK Pembagian Tugas Mengajar, daftar guru, rekap beban guru, jadwal pelajaran per rombel, dan jadwal mengajar per guru siap cetak. Bentrok overlap guru, rombel, dan ruang diperiksa.',
     items:[it('waka-beranda','Beranda'),it('waka-guru','Guru'),it('waka-mapel-rombel','Mata Pelajaran & Rombel'),
       it('waka-pembagian-tugas','Pembagian Tugas'),it('waka-beban-bentrok','Beban & Bentrok'),
       it('waka-sk-cetak','SK & Cetak'),it('waka-profil-cadangan','Profil & File Cadangan')]},
    {id:'perpustakaan',nama:'Perpustakaan',pemilik:'sekolah',jenis:'iframe',
     berkas:'tools/perpustakaan.html',kunciData:['perpustakaan.v1.data'],
     ringkasan:'Katalog, eksemplar, anggota, serta pinjam dan kembali buku perpustakaan.',
     kerja:'Pekerjaan: petugas perpustakaan mencatat katalog dan eksemplar, anggota, lalu peminjaman dan pengembalian dengan jatuh tempo terhitung.',
     hasil:'Dokumen: label eksemplar, kartu anggota, daftar anggota, slip tanggal kembali/kartu buku, buku induk, katalog koleksi, rekap sirkulasi, dan surat bebas pustaka siap cetak.',
     items:[it('perpus-beranda','Beranda'),it('perpus-katalog','Katalog Judul'),it('perpus-eksemplar','Eksemplar'),
       it('perpus-anggota','Anggota'),it('perpus-pinjam','Pinjam & Kembali'),
       it('perpus-laporan','Laporan & Cetak'),it('perpus-profil-cadangan','Profil & File Cadangan')]},
    {id:'laboratorium',nama:'Laboratorium',pemilik:'sekolah',jenis:'iframe',
     berkas:'tools/laboratorium.html',kunciData:['laboratorium.v1.data'],
     ringkasan:'Inventaris dan kartu stok alat/bahan, peminjaman, jadwal, dan jurnal praktikum.',
     kerja:'Pekerjaan: penanggung jawab laboratorium mencatat inventaris dan kartu stok, peminjaman, jadwal praktikum, dan jurnal, dengan alarm stok minimum dan kedaluwarsa.',
     hasil:'Dokumen: formulir permintaan praktikum, label alat/bahan, BA kerusakan/penghapusan, rekap stok, kartu stok, peminjaman, jadwal, dan jurnal praktikum siap cetak dan CSV.',
     items:[it('lab-beranda','Beranda'),it('lab-inventaris','Inventaris'),it('lab-kartu-stok','Kartu Stok'),
       it('lab-peminjaman','Peminjaman'),it('lab-jadwal','Jadwal Praktikum'),it('lab-jurnal','Jurnal'),
       it('lab-laporan','Laporan & Cetak'),it('lab-profil-cadangan','Profil & File Cadangan')]},
    {id:'sarpras',nama:'Sarpras',pemilik:'sekolah',jenis:'iframe',
     berkas:'tools/sarpras.html',kunciData:['sarpras.v1.data'],
     ringkasan:'Inventaris barang dan ruang, peminjaman, serta pemeliharaan sarana prasarana.',
     kerja:'Pekerjaan: penanggung jawab sarpras mencatat inventaris barang per ruang, peminjaman, dan pemeliharaan, dengan rekap kondisi terhitung.',
     hasil:'Dokumen: KIR per ruang pilihan, KIB A/B/C/D/E/F, label barang, BA serah terima/peminjaman, rekap kondisi, daftar ruang, peminjaman, dan pemeliharaan siap cetak.',
     items:[it('sarpras-beranda','Beranda'),it('sarpras-inventaris','Inventaris Barang'),
       it('sarpras-ruang','Data Ruang'),it('sarpras-peminjaman','Peminjaman'),
       it('sarpras-pemeliharaan','Pemeliharaan'),it('sarpras-laporan','Laporan & Cetak'),
       it('sarpras-profil-cadangan','Profil & File Cadangan')]},
    /* ===== Paket Akreditasi: +8 tool aktif, satu inti/data bersama ===== */
    {id:'kesiapan-akreditasi',nama:'Kesiapan Akreditasi',pemilik:'akreditasi',jenis:'akreditasi',kunciData:['akreditasi.v1.data'],
     ringkasan:'Tenggat, kelengkapan bukti 14 butir, dan daftar yang perlu perhatian lebih dulu.',
     kerja:'Pekerjaan: tim akreditasi melihat tenggat, jumlah butir yang sudah ada buktinya, dan butir terlemah yang perlu dikerjakan lebih dulu.',
     hasil:'Dokumen: register 14 butir siap cetak F4 tanpa tombol navigasi, dengan statusnya. Bukan perkiraan peringkat; hasil visitasi ditentukan asesor.',
     items:[it('kesiapan-tenggat','Tenggat dan hitung mundur'),it('kesiapan-perhatian','Perlu perhatian'),
       it('kesiapan-register','Register 14 butir')]},
    {id:'indeks-bukti',nama:'Indeks Bukti',pemilik:'akreditasi',jenis:'akreditasi',
     kunciData:['akreditasi.v1.data'],
     ringkasan:'Kumpulkan bukti sambil jalan, jangan menunggu tenggat visitasi. Periksa bukti yang bisa ditarik dari Dana BOS, Kepala Sekolah, Perangkat Pembelajaran, Waka Kurikulum, dan Sarpras, atau catat bukti lain sendiri.',
     kerja:'Pekerjaan: memeriksa calon bukti dari lima tool itu sebelum dimasukkan, mencatat bukti lain (nama, tanggal, penanggung jawab, tempat simpan), dan melengkapi tanggal bukti yang belum ada.',
     hasil:'Dokumen: indeks bukti cetak F4 dengan asal, tanggal, penanggung jawab, dan tempat simpan. Bukti dari tool lain belum dipanen otomatis; catat sendiri di Indeks Bukti. Hasil akreditasi keputusan asesor.',
     contoh:'https://dewantoro.vvpp.cc/contoh-dokumen.html#contoh-bukti',
     items:[it('indeks-periksa-alat','Periksa bukti dari alat'),it('indeks-daftar-bukti','Daftar bukti'),
       it('indeks-catat-bukti','Catat bukti lain')]},
    {id:'pemetaan-bukti',nama:'Pemetaan Bukti ke 14 Butir',pemilik:'akreditasi',jenis:'akreditasi',kunciData:['akreditasi.v1.data'],
     ringkasan:'Matriks 14 butir: bukti mana menempel ke butir mana, seberapa kuat, dan siapa penanggung jawabnya.',
     kerja:'Pekerjaan: tim memetakan tiap bukti ke butir yang sesuai, menandai kekuatan tautannya, menulis klaim sekolah, penanggung jawab, dan tenggat per butir.',
     hasil:'Dokumen: matriks pemetaan bukti ke 14 butir dan sampul map 14 butir siap cetak F4.',
     items:[it('pemetaan-matriks','Matriks 14 butir'),it('pemetaan-tautan','Tautan dan kekuatan bukti'),
       it('pemetaan-klaim','Klaim, penanggung jawab, tenggat butir')]},
    {id:'penyusun-dka',nama:'Penyusun DKA',pemilik:'akreditasi',jenis:'akreditasi',kunciData:['akreditasi.v1.data'],
     ringkasan:'Draf Deskripsi Kinerja Asesi per butir disusun dari bukti yang sudah terpetakan.',
     kerja:'Pekerjaan: tim menyusun draf DKA per butir dari rujukan bukti di Indeks Bukti, lalu kepala sekolah memeriksanya.',
     hasil:'Dokumen: draf DKA per butir, gerbang kesiapan final, dan checklist salin berlabel DRAFT INTERNAL. Salin final terkunci; bukan dokumen resmi.',
     items:[it('dka-draf','Draf DKA per butir'),it('dka-rujukan','Rujukan bukti'),
       it('dka-pemeriksaan','Pemeriksaan kepsek'),it('dka-riwayat','Riwayat versi')]},
    {id:'dokumen-utama-iklim',nama:'Dokumen Utama dan Iklim',pemilik:'akreditasi',jenis:'akreditasi',kunciData:['akreditasi.v1.data'],
     ringkasan:'Dokumen utama sekolah dan bukti iklim lingkungan belajar butir 10-14.',
     kerja:'Pekerjaan: tim memeriksa dokumen utama yang diunggah ke Sispena dan kelengkapan bukti iklim butir 10-14.',
     hasil:'Dokumen: daftar dokumen utama dan iklim terpisah dengan nama berkas, lokasi, penanggung jawab, serta kerangka KSP dan kalender akademik berstatus draf belum disahkan.',
     items:[it('dokumen-sispena','Dokumen yang diunggah ke Sispena'),it('dokumen-iklim','Iklim butir 10-14')]},
    {id:'persiapan-visitasi',nama:'Persiapan Visitasi',pemilik:'akreditasi',jenis:'akreditasi',kunciData:['akreditasi.v1.data'],
     ringkasan:'Agenda dua hari, responden wawancara, berkas fisik, dan cari bukti cepat saat hari visitasi.',
     kerja:'Pekerjaan: tim menyiapkan agenda visitasi dua hari, responden wawancara, berkas fisik, dan menutup celah yang masih terbuka.',
     hasil:'Dokumen: agenda visitasi, daftar responden terpisah, dan daftar berkas fisik siap cetak F4 dan masuk paket ekspor, plus pencarian bukti cepat.',
     items:[it('visitasi-agenda','Agenda dua hari'),it('visitasi-responden','Responden wawancara'),
       it('visitasi-berkas','Berkas fisik'),it('visitasi-celah','Celah terbuka'),
       it('visitasi-mode','Mode visitasi: cari bukti cepat')]},
    {id:'ekspor-paket-akreditasi',nama:'Ekspor Paket Akreditasi',pemilik:'akreditasi',jenis:'akreditasi',kunciData:['akreditasi.v1.data'],
     ringkasan:'Isi paket bukti ditinjau, dibekukan, lalu diunduh sebagai satu berkas berversi.',
     kerja:'Pekerjaan: tim meninjau isi paket bukti, membekukannya menjadi versi tertentu, dan memeriksa paket yang sudah terunduh.',
     hasil:'Dokumen: berkas paket bukti berversi dengan manifest ringkasan celah, pilihan ekspor eksplisit, dan kode pemeriksa.',
     items:[it('ekspor-tinjau','Tinjau isi paket'),it('ekspor-bekukan','Bekukan dan unduh ZIP'),
       it('ekspor-riwayat','Riwayat versi'),it('ekspor-periksa','Periksa paket terunduh')]},
    {id:'spmi',nama:'SPMI dan Tindak Lanjut',pemilik:'akreditasi',jenis:'akreditasi',kunciData:['akreditasi.v1.data'],
     ringkasan:'Siklus penjaminan mutu internal tahunan dan tindak lanjut dari celah yang ditemukan.',
     kerja:'Pekerjaan: tim menjalankan siklus SPMI tahunan, mencatat tindak lanjut, dan membaca Rapor Pendidikan sebagai bahan perbaikan.',
     hasil:'Dokumen: catatan siklus SPMI dan tindak lanjut siap unduh dan cetak F4. Bukan laporan resmi SPMI.',
     items:[it('spmi-siklus','Siklus 6M'),it('spmi-tindak-lanjut','Tindak lanjut'),
       it('spmi-rapor','Bacaan Rapor Pendidikan')]}
  ];
  var PAKET=[
    {id:'guru',nama:'Paket Guru',harga:'Rp499.000',hargaAngka:499000,warisan:null,
     onboarding:'aktivasi terbimbing lewat WhatsApp sampai menu terbuka dan salinan cadangan pertama terunduh',
     siapa:'Untuk guru. Masalahnya pekerjaan kelas tersebar di buku dan berkas terpisah. Paket ini berisi 4 tool: Perangkat Pembelajaran, Absensi Guru dan Siswa, Wali Kelas, dan Tabungan, ditambah Data dan perangkat sebagai pendukung. Pekerjaan kelas dicatat di tool-nya, dokumennya siap cetak.',
     layanan:['Pendampingan aktivasi lewat WhatsApp sampai menu terbuka dan salinan cadangan pertama terunduh','Dukungan dan update 12 bulan pertama','Garansi dan update 12 bulan, refund 14 hari sesuai syarat','Invoice dan sertifikat lisensi'],
     tidak:'tool Paket Sekolah dan Paket Akreditasi. Di aplikasi, tool itu terlihat terkunci dan tidak bisa dibuka.'},
    {id:'sekolah',nama:'Paket Sekolah',harga:'Rp999.000',hargaAngka:999000,warisan:'guru',
     onboarding:'sesi pendampingan terjadwal 30 menit',
     siapa:'Untuk bendahara dan tata usaha. Masalahnya pekerjaan sekolah dicatat berulang di banyak buku. Paket ini termasuk Paket Guru, ditambah 7 tool: Administrasi TU, Laporan Dana BOS, Kepala Sekolah, Waka Kurikulum, Perpustakaan, Laboratorium, dan Sarpras. Total 11 tool utama terbuka. Tiap pekerjaan dicatat satu kali di tool-nya, laporannya tersusun dari catatan itu.',
     layanan:['Sesi pendampingan 30 menit','Dukungan dan update 12 bulan pertama','Garansi dan update 12 bulan, refund 14 hari sesuai syarat','Invoice, sertifikat lisensi, ringkasan kepsek/komite/yayasan'],
     tidak:'tool Paket Akreditasi. Di aplikasi, tool itu terlihat terkunci dan tidak bisa dibuka.'},
    {id:'akreditasi',nama:'Paket Akreditasi',harga:'Rp1.499.000',hargaAngka:1499000,warisan:'sekolah',
     onboarding:'sesi tim terjadwal 60 menit',
     siapa:'Untuk sekolah yang akan visitasi. Masalahnya bukti tersebar dan baru dikumpulkan menjelang tenggat. Paket ini termasuk Paket Sekolah, ditambah delapan tool akreditasi (total 19 tool): Kesiapan Akreditasi, Indeks Bukti, Pemetaan Bukti ke 14 Butir, Penyusun DKA, Dokumen Utama dan Iklim, Persiapan Visitasi, Ekspor Paket Akreditasi, serta SPMI dan Tindak Lanjut. Bukti bisa ditarik dari Dana BOS, Kepala Sekolah, Perangkat Pembelajaran, Waka Kurikulum, dan Sarpras; bukti dari tool lain dicatat sendiri. DKA berstatus draf dan salin finalnya terkunci menunggu redaksi indikator resmi; paket ekspor berlabel DRAFT INTERNAL. Bukan janji lolos, hasil visitasi ditentukan asesor, dan aplikasi tidak mengisi Sispena.',
     layanan:['Sesi tim 60 menit','Dukungan dan update 12 bulan pertama','Garansi dan update 12 bulan, refund 14 hari sesuai syarat','Invoice, sertifikat lisensi, ringkasan kepsek/komite/yayasan'],
     tidak:'jaminan lolos atau peringkat, pengisian Sispena, dan salin final DKA. Isi berkas bukti tidak disimpan aplikasi; yang dicatat nama, tanggal, penanggung jawab, dan tempat simpannya.'}
  ];
  var RANK={guru:0,sekolah:1,akreditasi:2};
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
  function toolHtml(tool,paketId){
    var terbuka=RANK[tool.pemilik]<=RANK[paketId];
    var pemilik=PAKET.filter(function(p){return p.id===tool.pemilik;})[0];
    var status=tool.semuaPaket?'Terbuka di semua paket'
      :(!terbuka?'Terkunci '+pemilik.nama:'Terbuka');
    var items=tool.items.map(function(itm){
      var sub=itm.sub?'<ul>'+itm.sub.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'';
      return '<li>'+esc(itm.nama)+sub+'</li>';
    }).join('');
    var beli=terbuka?'':'<p><a class="btn secondary small" href="https://dewantoro.vvpp.cc/harga.html?paket='+tool.pemilik+'#beli">Beli</a></p>';
    var cerita='<p class="tool-cerita">'+esc(tool.ringkasan)+'</p><p class="tool-cerita">'+esc(tool.kerja)+'</p><p class="tool-cerita"><b>'+esc(tool.hasil)+'</b></p>';
    return '<details class="tool'+(terbuka?'':' terkunci')+'"'+(terbuka?' open':'')+'><summary><span>'+esc(tool.nama)+'</span><b>'+esc(status)+'</b></summary>'+cerita+'<ul>'+items+'</ul>'+beli+'</details>';
  }
  function render(root){
    var prefix=root.dataset.prefix||'paket';
    var btns=PAKET.map(function(p,i){
      return '<button type="button" role="tab" id="'+prefix+'-tab-'+p.id+'" aria-controls="'+prefix+'-panel-'+p.id+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'" data-paket-tab="'+p.id+'">'+p.nama+'<b>'+p.harga+'</b></button>';
    }).join('');
    var panels=PAKET.map(function(p,i){
      /* Warisan tanpa duplikasi: tiap tab hanya merender tool milik paket itu. */
      var tools=TOOLS.filter(function(t){return t.pemilik===p.id;});
      var termasuk=p.warisan?'<p class="termasuk-paket"><a href="#'+prefix+'-panel-'+p.warisan+'" data-paket-goto="'+p.warisan+'">Termasuk '+PAKET.filter(function(x){return x.id===p.warisan;})[0].nama+'</a></p>':'';
      return '<section class="paket-panel" role="tabpanel" id="'+prefix+'-panel-'+p.id+'" aria-labelledby="'+prefix+'-tab-'+p.id+'" data-paket-panel="'+p.id+'"'+(i===0?'':' hidden')+'>'
        +'<header class="paket-kepala"><div><h3>'+p.nama+'</h3><p>'+p.siapa+'</p></div>'
        +'<div class="paket-beli"><b>'+p.harga+'</b><a class="btn biru" href="https://dewantoro.vvpp.cc/harga.html?paket='+p.id+'#beli" aria-label="Pilih '+p.nama+'">Pilih</a></div></header>'
        +'<div class="tool-list">'+termasuk+tools.map(function(t){return toolHtml(t,p.id);}).join('')+'</div>'
        +'<div class="paket-layanan"><h4>Layanan yang termasuk</h4><ul>'+p.layanan.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>'
        +'<p><b>Tidak termasuk dalam paket ini:</b> '+p.tidak+'</p></div></section>';
    }).join('');
    root.innerHTML='<div class="paket-tabs" data-paket-tabs><div class="paket-tablist" role="tablist" aria-label="Isi paket">'+btns+'</div>'+panels+'</div>';
  }
  document.querySelectorAll('[data-paket-tabs-root]').forEach(render);
  window.DewantoroRegistry={TOOLS:TOOLS,PAKET:PAKET,RANK:RANK};
  /* Nama lama dipertahankan untuk pembaca lama; sumbernya tetap registry ini. */
  window.DewantoroHierarki=window.DewantoroRegistry;
})();
