/* DewantoroLABS r15: SATU sumber data hierarki Paket -> Tool -> Item.
   Aturan build/QA (jangan dilanggar):
   1. Tiap tool dan item hanya didefinisikan satu kali di file ini.
   2. Tiap tool punya satu pemilik paket (pemilik). Item hanya hidup di tool pemiliknya.
   3. Paket Sekolah mewarisi Paket Guru; Paket Akreditasi mewarisi Paket Sekolah.
      Tab warisan hanya merender baris "Termasuk Paket ..." + tool tambahan paket itu.
      Tool/item paket bawah tidak dirender ulang.
   4. Nama tool wajib nama asli. Akreditasi adalah bagian tambahan Paket Akreditasi.
   5. QA menolak: tool/item ganda, item tanpa tool pemilik, nama tool bukan
      nama asli, dan tab Akreditasi hilang. */
(function(){
  var TOOLS=[
    {id:'absensi',nama:'Absensi Guru dan Siswa',pemilik:'guru',items:[
      {nama:'Tandai absensi',sub:['Hadir','Sakit','Izin','Alpa']},
      {nama:'Rekap bulan ini'},{nama:'Daftar siswa'},{nama:'Impor siswa CSV'},
      {nama:'Ekspor rekap CSV'},{nama:'Cetak rekap'}]},
    {id:'data',nama:'Data dan perangkat',pemilik:'guru',semuaPaket:true,items:[
      {nama:'Salinan cadangan dan pulihkan'},{nama:'Kop sekolah'},{nama:'Pasang di layar utama'},
      {nama:'Lisensi dan aktivasi'},{nama:'Batas aplikasi'}]},
    {id:'laporan-dana-bos',nama:'Laporan Dana BOS',pemilik:'sekolah',items:[
      {nama:'BKU dan saldo',sub:['Catat transaksi sebagai draf','Final terkunci','Koreksi dua langkah','Saldo dari transaksi final','Cetak BKU']},
      {nama:'SPJ periode',sub:['Dibuat dari transaksi final','Saldo awal sampai saldo akhir','Kop dan tanda tangan','Cetak SPJ']},
      {nama:'Impor transaksi CSV'},{nama:'Ekspor transaksi CSV'}]},
    {id:'akreditasi',nama:'Akreditasi',pemilik:'akreditasi',items:[
      {nama:'Bukti akreditasi',sub:['Butir contoh','Tautkan transaksi final','Tautkan lampiran','Kesiapan terhitung']},
      {nama:'Lampiran',sub:['Nama berkas','Ukuran berkas','Kode pemeriksa berkas']}]}
  ];
  var PAKET=[
    {id:'guru',nama:'Paket Guru',harga:'Rp499.000',warisan:null,
     siapa:'Untuk guru. Isi paket ini adalah Absensi Guru dan Siswa serta Data dan perangkat.',
     layanan:['Pendampingan aktivasi lewat WhatsApp sampai menu terbuka dan salinan cadangan pertama terunduh','Dukungan dan update 12 bulan pertama','Garansi teknis 7 hari sejak aktivasi','Invoice dan sertifikat lisensi'],
     tidak:'Laporan Dana BOS dan Akreditasi. Di aplikasi, kedua menu itu terlihat terkunci dan tidak bisa dibuka.'},
    {id:'sekolah',nama:'Paket Sekolah',harga:'Rp999.000',warisan:'guru',
     siapa:'Untuk bendahara. Tambahan pada paket ini adalah Laporan Dana BOS: BKU dan saldo serta SPJ periode siap cetak.',
     layanan:['Sesi pendampingan 30 menit','Dukungan dan update 12 bulan pertama','Garansi teknis 7 hari sejak aktivasi','Invoice, sertifikat lisensi, ringkasan kepsek/komite/yayasan'],
     tidak:'Akreditasi. Di aplikasi, menu itu terlihat terkunci dan tidak bisa dibuka.'},
    {id:'akreditasi',nama:'Paket Akreditasi',harga:'Rp1.499.000',warisan:'sekolah',
     siapa:'Untuk sekolah yang akan visitasi. Tambahan pada paket ini adalah Bukti akreditasi dan Lampiran. Butirnya contoh, bukan instrumen resmi; hasil visitasi ditentukan asesor.',
     layanan:['Sesi tim 60 menit','Dukungan dan update 12 bulan pertama','Garansi teknis 7 hari sejak aktivasi','Invoice, sertifikat lisensi, ringkasan kepsek/komite/yayasan'],
     tidak:'instrumen akreditasi resmi dan jaminan lolos. Isi berkas lampiran tidak disimpan aplikasi; yang dicatat nama, ukuran, dan kode pemeriksa berkas.'}
  ];
  var RANK={guru:0,sekolah:1,akreditasi:2};
  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;');}
  function toolHtml(tool,paketId){
    var terbuka=RANK[tool.pemilik]<=RANK[paketId];
    var pemilik=PAKET.filter(function(p){return p.id===tool.pemilik;})[0];
    var status=tool.semuaPaket?'Terbuka di semua paket':(terbuka?'Terbuka':'Terkunci '+pemilik.nama);
    var items=tool.items.map(function(it){
      var sub=it.sub?'<ul>'+it.sub.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'';
      return '<li>'+esc(it.nama)+sub+'</li>';
    }).join('');
    var beli=terbuka?'':'<p><a class="btn secondary small" href="https://dewantoro.vvpp.cc/harga.html?paket='+tool.pemilik+'#beli">Beli</a></p>';
    return '<details class="tool'+(terbuka?'':' terkunci')+'"'+(terbuka?' open':'')+'><summary><span>'+esc(tool.nama)+'</span><b>'+esc(status)+'</b></summary><ul>'+items+'</ul>'+beli+'</details>';
  }
  function render(root){
    var prefix=root.dataset.prefix||'paket';
    var btns=PAKET.map(function(p,i){
      return '<button type="button" role="tab" id="'+prefix+'-tab-'+p.id+'" aria-controls="'+prefix+'-panel-'+p.id+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'" data-paket-tab="'+p.id+'">'+p.nama+'<b>'+p.harga+'</b></button>';
    }).join('');
    var panels=PAKET.map(function(p,i){
      /* Warisan tanpa duplikasi: tiap tab hanya merender menu milik paket itu.
         Menu paket bawah cukup disebut pada baris Termasuk Paket ... */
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
  window.DewantoroHierarki={TOOLS:TOOLS,PAKET:PAKET};
})();
