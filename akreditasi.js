/* ================= 8 Tool Akreditasi DewantoroLABS r16 tahap 3 =================
   Sumber: all-in-one-v2/src/akreditasi.js (6 layar lama, satu kunci
   akreditasi.v1.data). Dipecah menjadi 8 tool folder Paket Akreditasi:
   Kesiapan, Indeks Bukti, Pemetaan Bukti ke 14 Butir (tampilan baru
   dari data lama), Penyusun DKA, Dokumen Utama dan Iklim, Persiapan
   Visitasi, Ekspor Paket Akreditasi, SPMI dan Tindak Lanjut.
   Inti/data bersama satu kunci, tanpa duplikasi register/status/panen.
   Modul ini dimuat dinamis oleh shell hanya sesudah Paket Akreditasi
   aktif; Guru/Sekolah tidak memuat dan tidak merender isinya.
   Status jujur: DKA draf, salin final terkunci menunggu redaksi
   indikator resmi; ZIP ekspor berlabel DRAFT INTERNAL; SPMI aktif
   sebagai tool ke-8 sesuai struktur 19 tool perintah pengguna
   (keputusan lama "SPMI tidak masuk kalimat jual v1" dicabut oleh
   struktur itu); bukan janji lolos; tidak mengisi/mengunggah Sispena.
   Panen bukti hanya dari 5 tool yang terbukti: Dana BOS, Kepala
   Sekolah, Perangkat Pembelajaran, Waka Kurikulum, Sarpras. */
var K_AKR="akreditasi.v1.data";
function bacaJSON(kunci){
  try{return JSON.parse(localStorage.getItem(kunci)||"null")}catch(_){return null}
}
function tulisJSON(kunci,nilai){
  localStorage.setItem(kunci,JSON.stringify(nilai));
}
function catatSimpan(label){
  var el=document.getElementById("akr-status-simpan");
  if(el)el.textContent=label+" tersimpan di perangkat ini.";
}
function profilBersama(){
  var sekolah=(typeof state!=="undefined"&&state.sekolah)?state.sekolah:{};
  var nama=(typeof statusLisensi!=="undefined"&&statusLisensi&&
    statusLisensi.nama)||sekolah.kepsek||"";
  return{namaPengguna:nama,sekolah:sekolah.nama||"",
    kepala:sekolah.kepsek||"",tahunAjaran:""};
}
function unduhTeks(nama,teks){
  var blob=new Blob([teks],{type:"text/plain;charset=utf-8"});
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=nama;a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href)},1000);
}
function akrEl(){return document.getElementById("akreditasi-isi")}
var AKR_INSTRUMEN="IA2024 / Panduan Asesi 2025";
var AKR_BUTIR=[
 {n:1,komp:"Kinerja Pendidik",nama:"Dukungan sosial-emosional untuk murid"},
 {n:2,komp:"Kinerja Pendidik",nama:"Pengelolaan kelas yang aman dan nyaman"},
 {n:3,komp:"Kinerja Pendidik",nama:"Pembelajaran efektif dan bermakna"},
 {n:4,komp:"Kinerja Pendidik",nama:"Keimanan, kebangsaan, nalar, dan karakter"},
 {n:5,komp:"Kepemimpinan Kepala Sekolah",nama:"Budaya refleksi, evaluasi kinerja, dan pengembangan profesional"},
 {n:6,komp:"Kepemimpinan Kepala Sekolah",nama:"Layanan partisipatif-kolaboratif dan visi-misi sekolah"},
 {n:7,komp:"Kepemimpinan Kepala Sekolah",nama:"Anggaran transparan-akuntabel berbasis data"},
 {n:8,komp:"Kepemimpinan Kepala Sekolah",nama:"Pengelolaan sarana dan prasarana"},
 {n:9,komp:"Kepemimpinan Kepala Sekolah",nama:"Pengembangan kurikulum satuan pendidikan (KSP)"},
 {n:10,komp:"Iklim Lingkungan Belajar",nama:"Iklim kebinekaan"},
 {n:11,komp:"Iklim Lingkungan Belajar",nama:"Lingkungan inklusif bagi kebutuhan belajar beragam"},
 {n:12,komp:"Iklim Lingkungan Belajar",nama:"Iklim aman secara psikis"},
 {n:13,komp:"Iklim Lingkungan Belajar",nama:"Keselamatan peserta didik, pendidik, dan tenaga kependidikan"},
 {n:14,komp:"Iklim Lingkungan Belajar",nama:"Lingkungan sehat dan program kesehatan fisik-mental"},
 {n:"hasil",komp:"Kompetensi Hasil Pembelajaran",nama:"Hasil belajar dari Asesmen Nasional / Rapor Pendidikan (bukan diisi sekolah)"}
];
var AKR_STATUS={
 EVIDENCED:{gloss:"Ada buktinya",kelas:"akr-ok"},
 BASI:{gloss:"Bukti lama, perlu yang baru",kelas:"akr-basi"},
 CLAIMED:{gloss:"Baru diklaim, belum ditunjukkan",kelas:"akr-klaim"},
 HOLLOW:{gloss:"Belum ada buktinya",kelas:"akr-hollow"}
};
var akrFilter={komp:"",status:"",kata:""};
var akrUndo=null,akrPesan="",akrPratinjau=false;
function akrTerbuka(){
  /* Hanya lisensi Paket Akreditasi aktif membuka 8 tool ini.
     Cakupan-semua lama tidak otomatis membuka (keputusan PRD matang).
     Shell adalah penentu paket; modul ini tidak dirender untuk
     Guru/Sekolah dan datanya dikarantina shell. */
  return typeof paketAktif!=="undefined"&&paketAktif==="akreditasi";
}
function akrHariIni(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function akrButir(n){
  for(var i=0;i<AKR_BUTIR.length;i++)if(String(AKR_BUTIR[i].n)===String(n))return AKR_BUTIR[i];
  return null;
}
function akrLabelButir(n){return n==="hasil"?"Hasil belajar":"Butir "+n}
function akrData(){
  var o=bacaJSON(K_AKR);
  if(!o||typeof o!=="object"||Array.isArray(o))o={};
  return{versi:1,instrumen:AKR_INSTRUMEN,
    tenggat:typeof o.tenggat==="string"?o.tenggat:"",
    artefak:Array.isArray(o.artefak)?o.artefak:[],
    klaim:(o.klaim&&typeof o.klaim==="object"&&!Array.isArray(o.klaim))?o.klaim:{},
    penanggung:(o.penanggung&&typeof o.penanggung==="object"&&!Array.isArray(o.penanggung))?o.penanggung:{},
    tenggatButir:(o.tenggatButir&&typeof o.tenggatButir==="object"&&!Array.isArray(o.tenggatButir))?o.tenggatButir:{},
    dka:(o.dka&&typeof o.dka==="object"&&!Array.isArray(o.dka))?o.dka:{},
    dokumen:(o.dokumen&&typeof o.dokumen==="object"&&!Array.isArray(o.dokumen))?o.dokumen:{},
    iklim:(o.iklim&&typeof o.iklim==="object"&&!Array.isArray(o.iklim))?o.iklim:{},
    visitasi:(o.visitasi&&typeof o.visitasi==="object"&&!Array.isArray(o.visitasi))?o.visitasi:{},
    spmi:(o.spmi&&typeof o.spmi==="object"&&!Array.isArray(o.spmi))?o.spmi:{}};
}
function akrSimpan(d){tulisJSON(K_AKR,d);catatSimpan("Indeks akreditasi")}
function akrTanggalValid(t){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(t||"")))return false;
  var d=new Date(t+"T00:00:00");return !isNaN(d.getTime());
}
function akrSegar(t){
  if(!akrTanggalValid(t))return false;
  var batas=new Date();batas.setMonth(batas.getMonth()-24);
  return new Date(t+"T00:00:00")>=batas;
}
function akrTglTampil(t){
  if(!akrTanggalValid(t))return "tanggal belum diisi";
  return new Date(t+"T00:00:00").toLocaleDateString("id-ID",
    {day:"numeric",month:"long",year:"numeric"});
}
function akrArtefakButir(d,n){
  return d.artefak.filter(function(a){
    return (a.tautan||[]).some(function(t){return String(t.butir)===String(n)})});
}
function akrStatusButir(d,n){
  /* Butir iklim 10-14 memakai rollup iklim yang sama di Kesiapan,
     Indeks, DKA, Dokumen dan Iklim, dan Visitasi: satu status. */
  if(Number(n)>=10&&Number(n)<=14&&typeof akrIklimStatusButir==="function")
    return akrIklimStatusButir(d,Number(n));
  var daftar=akrArtefakButir(d,n);
  var segar=daftar.filter(function(a){return a.nama&&akrSegar(a.tanggal)});
  if(segar.length)return{kod:"EVIDENCED",artefak:daftar};
  if(daftar.length&&daftar.every(function(a){return akrTanggalValid(a.tanggal)}))
    return{kod:"BASI",artefak:daftar};
  if(daftar.length)return{kod:"CLAIMED",artefak:daftar,catatan:"bukti tertaut belum ada tanggalnya"};
  var k=d.klaim[String(n)];
  if(k&&String(k.teks||"").trim())return{kod:"CLAIMED",artefak:[]};
  return{kod:"HOLLOW",artefak:[]};
}
function akrStatusHTML(kod){
  var s=AKR_STATUS[kod];
  return '<span class="akr-status '+s.kelas+'">'+esc(s.gloss)+
    ' <small>('+kod+')</small></span>';
}
function akrKelengkapan(d){
  var ada=0;
  AKR_BUTIR.slice(0,14).forEach(function(b){
    if(akrStatusButir(d,b.n).kod==="EVIDENCED")ada++});
  return{ada:ada,total:14,persen:Math.round(ada/14*100)};
}
function akrPerhatian(d){
  var hasil=[];
  AKR_BUTIR.slice(0,14).forEach(function(b){
    var st=akrStatusButir(d,b.n),pj=d.penanggung[String(b.n)]||"";
    var risiko=st.kod==="HOLLOW"?0:st.kod==="BASI"?1:st.kod==="CLAIMED"?2:9;
    if(risiko<9)hasil.push({risiko:risiko,butir:b.n,
      teks:akrLabelButir(b.n)+": "+b.nama+". "+AKR_STATUS[st.kod].gloss+".",
      nama:pj||"penanggung jawab belum diisi",
      tombol:st.kod==="BASI"?"Tambah bukti baru untuk butir ini":"Petakan bukti butir ini",
      tool:"pemetaan-bukti"});
    else if(!pj)hasil.push({risiko:3,butir:b.n,
      teks:akrLabelButir(b.n)+": "+b.nama+". Sudah ada buktinya, penanggung jawabnya belum diisi.",
      nama:"penanggung jawab belum diisi",tombol:"Atur penanggung jawab",
      tool:"pemetaan-bukti"});
  });
  hasil.sort(function(a,b){return a.risiko-b.risiko||a.butir-b.butir});
  return hasil.slice(0,5);
}
function akrKepala(judul,sub){
  return '<h2 class="judul">'+esc(judul)+'</h2><p class="sub">'+sub+'</p>'+
    '<p class="ket">Daftar butir mengikuti <b>'+AKR_INSTRUMEN+'</b>. '+
    'Modul ini alat bantu menyiapkan dan memetakan bukti. Modul ini '+
    'bukan produk resmi BSANP, tidak menjamin status atau peringkat '+
    'akreditasi, dan tidak mengisi atau mengunggah Sispena atas nama '+
    'sekolah.</p><p class="ket" id="akr-status-simpan" role="status"></p>';
}
/* ---------- panen lintas alat (sumber terlingkup saja) ---------- */
var AKR_SUMBER_PANEN=["dana-bos","kepala-sekolah","perangkat-pembelajaran",
  "waka-kurikulum","sarpras"];
function akrIdPanen(sumber,identitas){
  return "akr-"+sumber+"-"+String(identitas).toLowerCase()
    .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,64);
}
function akrKandidat(){
  var d=akrData(),sudah={};
  d.artefak.forEach(function(a){sudah[a.id]=1});
  var masuk=[],lewat=[];
  function tambah(a){
    if(AKR_SUMBER_PANEN.indexOf(a.sumberSlug)<0){
      lewat.push({nama:a.nama,alasan:"asal bukti ini belum bisa ditarik otomatis pada versi uji"});return}
    if(sudah[a.id]){lewat.push({nama:a.nama,alasan:"sudah masuk Indeks Bukti"});return}
    sudah[a.id]=1;masuk.push(a);
  }
  function lewati(nama,alasan){lewat.push({nama:nama,alasan:alasan})}
  var pencatat=(profilBersama().namaPengguna||"Pengguna perangkat ini");
  function buat(sumberSlug,sumber,identitas,nama,tanggal,owner,lokasi,tautan){
    return{id:akrIdPanen(sumberSlug,identitas),nama:nama,sumber:sumber,
      sumberSlug:sumberSlug,tanggal:tanggal||"",owner:owner||"",
      lokasi:lokasi||"",dicatatSiapa:pencatat,
      dicatatKapan:akrHariIni(),tautan:tautan};
  }
  /* Dana BOS (SPJ): BKU/SPJ per bulan dari transaksi -> butir 7 */
  var bos=bacaJSON("spjbosp.demo.v1.data");
  if(bos&&Array.isArray(bos.tx)&&bos.tx.length){
    var perBulan={},tanpaTanggal=0;
    bos.tx.forEach(function(t){
      if(!akrTanggalValid(t.date)){tanpaTanggal++;return}
      var mk=String(t.date).slice(0,7);
      (perBulan[mk]=perBulan[mk]||[]).push(t);
    });
    Object.keys(perBulan).sort().forEach(function(mk){
      var daftar=perBulan[mk];
      var maks=daftar.map(function(t){return t.date}).sort().pop();
      var label=new Date(mk+"-01T00:00:00").toLocaleDateString("id-ID",
        {month:"long",year:"numeric"});
      tambah(buat("dana-bos","Dana BOS (SPJ)","bku-"+mk,
        "BKU/SPJ Dana BOS "+label+" ("+daftar.length+" transaksi)",
        maks,"Bendahara","Alat Dana BOS (SPJ)",
        [{butir:7,kekuatan:"langsung"}]));
    });
    if(tanpaTanggal)lewati(tanpaTanggal+" transaksi Dana BOS",
      "tanggal transaksi tidak terbaca");
  }
  /* Kepala Sekolah: RKJM/RKT, supervisi, notulen, daftar bukti dasar */
  var kep=bacaJSON("kepala-sekolah.v1.data");
  if(kep&&!kep.example){
    (kep.rencana||[]).forEach(function(r){
      if(!r.program){lewati("Rencana kepala sekolah","nama program belum diisi di alat Kepala Sekolah");return}
      tambah(buat("kepala-sekolah","Kepala Sekolah","rencana-"+(r.id||r.program),
        (r.jenis||"Rencana")+": "+r.program,r.mulai||"",r.pj||"Kepala Sekolah",
        "Alat Kepala Sekolah",
        r.jenis==="RKJM"?[{butir:6,kekuatan:"langsung"},{butir:9,kekuatan:"sebagian"}]
                        :[{butir:6,kekuatan:"langsung"},{butir:5,kekuatan:"sebagian"}]));
    });
    (kep.supervisi||[]).forEach(function(s){
      tambah(buat("kepala-sekolah","Kepala Sekolah","supervisi-"+(s.id||s.tanggal),
        "Supervisi "+(s.jenis||"guru")+(s.mapel?", "+s.mapel:"")+
          (s.kelas?" ("+s.kelas+")":""),
        s.tanggal||"","Kepala Sekolah","Alat Kepala Sekolah",
        [{butir:5,kekuatan:"langsung"}]));
    });
    (kep.rapat||[]).forEach(function(r){
      if(!r.judul){lewati("Rapat kepala sekolah","judul rapat belum diisi di alat Kepala Sekolah");return}
      tambah(buat("kepala-sekolah","Kepala Sekolah","rapat-"+(r.id||r.judul),
        "Notulen rapat: "+r.judul,r.tanggal||"","Kepala Sekolah",
        r.tempat||"Alat Kepala Sekolah",
        [{butir:6,kekuatan:"sebagian"},{butir:5,kekuatan:"sebagian"}]));
    });
    (kep.bukti||[]).forEach(function(b){
      if(!b.nama){lewati("Daftar bukti dasar","nama dokumen belum diisi di Daftar Bukti Kerja Kepsek (dasar)");return}
      if(b.status==="Belum ada"){
        lewati(b.nama,"di Daftar Bukti Kerja Kepsek (dasar) statusnya Belum ada");return}
      tambah(buat("kepala-sekolah","Kepala Sekolah, Daftar Bukti Kerja Kepsek (dasar)",
        "bukti-dasar-"+(b.id||b.nama),b.nama,"","Kepala Sekolah",
        b.lokasi||"Daftar Bukti Kerja Kepsek (dasar)",
        [{butir:b.kategori==="Supervisi"?5:6,kekuatan:"sebagian"}]));
    });
  }else if(kep&&kep.example)lewati("Kepala Sekolah","alat ini masih berisi data contoh, isi data sekolah Anda dulu");
  /* Perangkat Pembelajaran: modul ajar + prota/promes -> butir 3 */
  var per=bacaJSON("perangkat-pembelajaran.v1.data");
  if(per&&!per.example){
    var guru=(per.profile&&per.profile.teacher)||"Guru";
    (per.modules||[]).forEach(function(m){
      if(!m.title){lewati("Modul ajar","judul modul ajar belum diisi di alat Perangkat Pembelajaran");return}
      tambah(buat("perangkat-pembelajaran","Perangkat Pembelajaran",
        "modul-"+(m.id||m.title),
        "Modul ajar: "+m.title+(m.className?" ("+m.className+")":""),
        "",guru,"Alat Perangkat Pembelajaran",
        [{butir:3,kekuatan:"langsung"}]));
    });
    if(Array.isArray(per.tps)&&per.tps.length){
      var tapel=(per.profile&&per.profile.academicYear)||"";
      var mapel=(per.profile&&per.profile.subject)||"";
      tambah(buat("perangkat-pembelajaran","Perangkat Pembelajaran",
        "prota-promes-"+mapel+"-"+tapel,
        "Program tahunan dan semester (Prota/Promes)"+(mapel?" "+mapel:"")+
          (tapel?" "+tapel:"")+", "+per.tps.length+" tujuan pembelajaran",
        "",guru,"Alat Perangkat Pembelajaran",
        [{butir:3,kekuatan:"langsung"}]));
    }
  }else if(per&&per.example)lewati("Perangkat Pembelajaran","alat ini masih berisi data contoh, isi data sekolah Anda dulu");
  /* Waka Kurikulum: SK pembagian tugas -> butir 9/5 pendukung */
  var waka=bacaJSON("wakaKurikulum.v1.data");
  var wakaProf=bacaJSON("wakaKurikulum.v1.profile");
  if(waka&&!(wakaProf&&wakaProf.contoh)){
    if(Array.isArray(waka.tugas)&&waka.tugas.length){
      var cfg=waka.config||{};
      if(!akrTanggalValid(cfg.skTanggal))
        lewati("SK pembagian tugas mengajar","tanggal SK belum diisi di alat Waka Kurikulum");
      else tambah(buat("waka-kurikulum","Waka Kurikulum",
        "sk-pembagian-tugas-"+(cfg.skNomor||cfg.skTanggal),
        "SK pembagian tugas mengajar"+(cfg.skNomor?" "+cfg.skNomor:"")+
          " ("+waka.tugas.length+" penugasan)",
        cfg.skTanggal,"Kepala Sekolah / Waka Kurikulum","Alat Waka Kurikulum",
        [{butir:9,kekuatan:"sebagian"},{butir:5,kekuatan:"sebagian"}]));
    }
  }else if(waka)lewati("Waka Kurikulum","alat ini masih berisi data contoh, isi data sekolah Anda dulu");
  /* Sarpras: inventaris + KIR per ruang -> butir 8 */
  var sar=bacaJSON("sarpras.v1.data");
  if(sar&&!sar.example){
    if(Array.isArray(sar.aset)&&sar.aset.length)
      tambah(buat("sarpras","Sarpras","inventaris",
        "Daftar inventaris sarpras ("+sar.aset.length+" barang, "+
          (sar.ruang||[]).length+" ruangan)",
        "",(sar.profil&&sar.profil.petugas)||"Petugas Sarpras","Alat Sarpras",
        [{butir:8,kekuatan:"langsung"}]));
    (sar.ruang||[]).forEach(function(r){
      var n=(sar.aset||[]).filter(function(a){return a.ruangId===r.id}).length;
      tambah(buat("sarpras","Sarpras","kir-"+(r.id||r.nama),
        "Kartu Inventaris Ruangan (KIR) "+(r.nama||r.kode||"")+", "+n+" barang",
        "",r.penanggungJawab||"Petugas Sarpras",r.lokasi||"Alat Sarpras",
        [{butir:8,kekuatan:"langsung"}]));
    });
  }else if(sar&&sar.example)lewati("Sarpras","alat ini masih berisi data contoh, isi data sekolah Anda dulu");
  return{masuk:masuk,lewat:lewat};
}
/* ---------- Layar 1: Kesiapan ---------- */
function gambarAkreditasi(){
  var el=akrEl();if(!el)return;
  if(!akrTerbuka()){el.innerHTML="";return}
  var d=akrData(),k=akrKelengkapan(d),perhatian=akrPerhatian(d);
  var kosong=!d.artefak.length&&!Object.keys(d.klaim).length;
  var hitung="";
  if(d.tenggat&&akrTanggalValid(d.tenggat)){
    var hari=Math.ceil((new Date(d.tenggat+"T00:00:00")-
      new Date(akrHariIni()+"T00:00:00"))/86400000);
    hitung="Tenggat akreditasi: <b>"+esc(akrTglTampil(d.tenggat))+"</b>, "+
      (hari>0?hari+" hari lagi":hari===0?"hari ini":
       "sudah lewat "+Math.abs(hari)+" hari")+".";
  }else hitung="Tanggal tenggat akreditasi belum diisi. Isi tanggal "+
    "penilaian atau visitasi sekolah Anda supaya sisa harinya terlihat.";
  var terlemah=null;
  for(var i=0;i<14;i++){
    if(akrStatusButir(d,AKR_BUTIR[i].n).kod!=="EVIDENCED"){
      terlemah=AKR_BUTIR[i];break}
  }
  var tombolUtama=kosong
    ?'<button type="button" class="btn utama" data-akr-buka-tool="indeks-bukti" data-akr-item="indeks-periksa-alat">Petakan bukti pertama</button>'
    :terlemah?'<button type="button" class="btn utama" data-akr-buka-tool="pemetaan-bukti" data-akr-butir="'+terlemah.n+'">Petakan bukti '+
      akrLabelButir(terlemah.n).toLowerCase()+"</button>"
    :'<button type="button" class="btn utama" data-akr-buka-tool="indeks-bukti" data-akr-item="indeks-daftar-bukti">Lihat Indeks Bukti</button>';
  var ringkas=k.ada+" dari 14 butir ada buktinya ("+
    k.persen+"% kelengkapan bukti, bukan perkiraan peringkat). "+
    d.artefak.length+" bukti sudah dipetakan.";
  var html=akrKepala("Kesiapan Akreditasi",
    "Butir mana yang sudah ada buktinya, mana yang belum, dan siapa yang mengerjakannya.")+
    akrNavAkr("kesiapan-akreditasi")+
    '<section class="blok" data-akr-item-section="kesiapan-tenggat"><h3>Tenggat</h3><p class="ket">'+hitung+'</p>'+
    '<form id="akrFormTenggat" class="form"><label>Tanggal tenggat akreditasi'+
    '<input type="date" name="tenggat" value="'+esc(d.tenggat)+'"></label>'+
    '<div><button type="submit">Simpan tanggal tenggat</button></div></form>'+
    '<div class="aksi">'+tombolUtama+
    '<button type="button" class="btn" data-akr-buka-tool="indeks-bukti" data-akr-item="indeks-daftar-bukti">Lihat Indeks Bukti</button></div>'+
    '<p class="ket" style="margin-top:10px">'+esc(ringkas)+'</p>'+
    '<p class="ket">Dokumen Utama: '+akrDokRingkasan(d).ada+
    ' dari 6 kategori unggahan ada buktinya (KSP, RKT, RKAS, kalender '+
    'akademik, contoh perencanaan pembelajaran, foto atau video '+
    'lingkungan belajar; RKJM pendukung, bukan unggahan wajib). '+
    'Penyusun DKA: '+AKR_BUTIR.slice(0,14).filter(function(x){
      return akrDkaStatusTampil(d,x.n).indexOf("Diperiksa")===0}).length+
    ' dari 14 butir diperiksa kepsek, salin final terkunci selama '+
    'redaksi indikator belum terkunci. Iklim butir 10 sampai 14: '+
    [10,11,12,13,14].filter(function(n){
      return akrStatusButir(d,n).kod==="EVIDENCED"}).length+
    ' dari 5 butir ada buktinya. Paket visitasi terakhir: '+
    (function(){var e=akrObj(d.visitasi).ekspor;
      return Array.isArray(e)&&e.length?"versi "+e[e.length-1].versi+
        ", dibekukan "+akrTglTampil(String(e[e.length-1].kapan||"").slice(0,10))
        :"belum pernah dibekukan"})()+
    '. SPMI dan Tindak Lanjut: '+(function(){
      var s=akrSpmi(d),terakhir=s.siklus.length
        ?s.siklus[s.siklus.length-1]:null;
      if(!terakhir)return "siklus belum dimulai";
      var r=akrSpmiRingkasan(d,terakhir);
      return "siklus "+terakhir.tahun+" "+(terakhir.status==="selesai"
        ?"sudah ditutup":"berjalan")+", "+r.belumSelesai+
        " tindak lanjut belum selesai, "+r.lewat+" lewat target"})()+
    '. Periksa ketentuan terbaru di Sispena sebelum mengunggah. '+
    'Aplikasi ini tidak mengunggah dokumen untuk Anda.</p>'+
    '<div class="aksi">'+
    '<button type="button" class="btn" data-akr-buka-tool="pemetaan-bukti" data-akr-item="pemetaan-matriks">Buka Pemetaan Bukti ke 14 Butir</button>'+
    '<button type="button" class="btn" data-akr-buka-tool="penyusun-dka">Buka Penyusun DKA</button>'+
    '<button type="button" class="btn" data-akr-buka-tool="dokumen-utama-iklim">Buka Dokumen Utama dan Iklim</button>'+
    '<button type="button" class="btn" data-akr-buka-tool="persiapan-visitasi">Buka Persiapan Visitasi</button>'+
    '<button type="button" class="btn" data-akr-buka-tool="ekspor-paket-akreditasi">Buka Ekspor Paket Akreditasi</button>'+
    '<button type="button" class="btn" data-akr-buka-tool="spmi">Buka SPMI dan Tindak Lanjut</button>'+
    '</div></section>';
  if(kosong)html+='<section class="blok" data-akr-item-section="kesiapan-perhatian"><h3>Belum ada bukti yang dipetakan</h3>'+
    '<p class="ket">Belum ada bukti yang ditautkan ke butir mana pun. '+
    'Mulai dari Indeks Bukti: periksa bukti yang bisa ditarik dari '+
    'Dana BOS, Kepala Sekolah, Perangkat Pembelajaran, Waka '+
    'Kurikulum, dan Sarpras, atau catat bukti lain sendiri. Bukti '+
    'tanpa tanggal tetap perlu dilengkapi tanggalnya.</p><div class="aksi">'+
    '<button type="button" class="btn utama" data-akr-buka-tool="indeks-bukti" data-akr-item="indeks-periksa-alat">Petakan bukti pertama</button>'+
    '</div></section>';
  html+='<section class="blok" data-akr-item-section="kesiapan-perhatian"><h3>Perlu perhatian</h3>'+
    (perhatian.length?perhatian.map(function(p){
      return '<div class="baris-perhatian"><p>'+esc(p.teks)+
        ' <span class="ket">Penanggung jawab: '+esc(p.nama)+'.</span></p>'+
        '<button type="button" class="btn" data-akr-buka-tool="pemetaan-bukti" data-akr-butir="'+p.butir+'">'+esc(p.tombol)+'</button></div>';
    }).join(""):'<p class="ket">Semua butir ada buktinya dan penanggung '+
      'jawabnya terisi.</p>')+'</section>';
  var kompTerakhir="";
  html+='<section class="blok" data-akr-item-section="kesiapan-register"><h3>Register 14 butir dan hasil belajar</h3>'+
    '<div class="aksi"><button type="button" data-akr-cetak="register">Cetak register 14 butir siap tunjuk (F4)</button></div>'+
    '<p class="ket">Versi cetak register hanya berisi tabel register, kop sekolah, dan tanda tangan. Tombol navigasi layar tidak ikut tercetak.</p>';
  AKR_BUTIR.forEach(function(b){
    if(b.komp!==kompTerakhir){
      kompTerakhir=b.komp;
      html+='<h4>'+esc(b.komp)+'</h4>';
    }
    var st=akrStatusButir(d,b.n),pj=d.penanggung[String(b.n)]||"";
    var jalur=b.n==="hasil"?"data Asesmen Nasional dan Rapor Pendidikan":
      b.n<=4?"observasi kelas, wawancara, dan bukti dokumen":
      b.n<=9?"wawancara dan bukti dokumen":"observasi lingkungan, wawancara, dan bukti dokumen";
      html+='<div class="baris-perhatian"><p><b>'+esc(akrLabelButir(b.n))+
      ': '+esc(b.nama)+'</b><br>'+akrStatusHTML(st.kod)+
      (st.catatan?' <span class="ket">('+esc(st.catatan)+')</span>':"")+
      '<br><span class="ket">'+st.artefak.length+' bukti tertaut. '+
      'Penanggung jawab: '+esc(pj||"belum diisi")+'. Cara membuktikannya: '+
      jalur+'.</span></p>'+
      '<button type="button" class="btn" data-akr-buka-tool="pemetaan-bukti" data-akr-butir="'+b.n+'">Lihat bukti butir ini di Pemetaan</button></div>';
  });
  html+='</section>';
  el.innerHTML=html;
  akrPasangTombolCetak(el,d);
  $("akrFormTenggat").addEventListener("submit",function(e){
    e.preventDefault();
    var dd=akrData();dd.tenggat=e.target.tenggat.value||"";
    akrSimpan(dd);gambarAkreditasi();
  });
}
/* ---------- Layar 2: Indeks Bukti ---------- */
function akrPilihanButir(nama,terpilih){
  return '<select name="'+nama+'">'+AKR_BUTIR.map(function(b){
    return '<option value="'+b.n+'"'+
      (String(terpilih)===String(b.n)?" selected":"")+'>'+
      esc(akrLabelButir(b.n)+": "+b.nama)+'</option>';
  }).join("")+'</select>';
}
/* ---------- Tool 2: Indeks Bukti (daftar per artefak) ----------
   Kepemilikan tulis: Indeks menulis artefak[] (nama, tanggal, owner,
   lokasi, berkas) dan menambah artefak dari panen/manual. Tautan
   artefak<->butir sesudah masuk diubah di Pemetaan Bukti; tautan awal
   hasil panen adalah preset dari akrKandidat(). */
var akrIndeksFilter={kata:"",sumber:""};
function akrSumberTampil(a){
  return a.sumber==="manual"?"dicatat sendiri":(a.sumber||"dicatat sendiri");
}
function akrTanggalChip(a){
  if(!akrTanggalValid(a.tanggal))
    return '<span class="akr-status akr-klaim">tanggal belum diisi</span>';
  return akrSegar(a.tanggal)
    ?'<span class="akr-status akr-ok">bukti segar</span>'
    :'<span class="akr-status akr-basi">bukti lama</span>';
}
function gambarAkreditasiIndeks(){
  var el=akrEl();if(!el)return;
  if(!akrTerbuka()){el.innerHTML="";return}
  var d=akrData(),kand=akrKandidat();
  var html=akrKepala("Indeks Bukti",
    "Bukti yang sudah terkumpul, asal, tanggal, penanggung jawab, dan tempat menyimpannya. Tautan ke butir diatur di Pemetaan Bukti ke 14 Butir.")+
    akrNavAkr("indeks-bukti")+
    (akrPesan?'<p class="pesan ok" role="status">'+esc(akrPesan)+'</p>':"");
  /* Periksa bukti dari alat (panen 5 tool terbukti) */
  html+='<section class="blok" data-akr-item-section="indeks-periksa-alat"><h3>Periksa bukti dari alat</h3>'+
    '<p class="ket">Bukti yang bisa ditarik otomatis hanya berasal dari '+
    'Dana BOS, Kepala Sekolah, Perangkat Pembelajaran, Waka Kurikulum, '+
    'dan Sarpras. Bukti dari tool lain belum dipanen otomatis; catat '+
    'sendiri pada formulir Catat bukti lain di bawah. Bukti yang sudah '+
    'masuk tidak akan dimasukkan dua kali.</p>'+
    '<div class="aksi"><button type="button" class="utama" id="akrBtnTarik">'+
    (kand.masuk.length
      ?"Periksa bukti dari alat ("+kand.masuk.length+" belum masuk)"
      :"Periksa bukti dari alat")+'</button></div>';
  if(akrPratinjau){
    html+='<h4>Pratinjau sebelum dimasukkan</h4>'+
      '<p class="ket">Bukti di bawah belum masuk Indeks Bukti. Periksa '+
      'nama, tanggal, dan butir tautan awalnya. Bukti yang dilewati '+
      'disebut alasannya.</p>';
    if(kand.masuk.length){
      html+='<div class="tblwrap"><table><thead><tr><th>Bukti</th>'+
        '<th>Tanggal bukti</th><th>Ditautkan ke</th><th>Asal bukti</th></tr></thead><tbody>'+
        kand.masuk.map(function(a){
          return '<tr><td>'+esc(a.nama)+'</td><td>'+esc(akrTglTampil(a.tanggal))+
            '</td><td>'+a.tautan.map(function(t){
              return esc(akrLabelButir(t.butir))+" ("+esc(t.kekuatan)+")";
            }).join(", ")+'</td><td>'+esc(a.sumber)+'</td></tr>';
        }).join("")+'</tbody></table></div>'+
        '<div class="aksi"><button type="button" class="utama" '+
        'id="akrBtnKonfirmasiTarik">Masukkan '+kand.masuk.length+
        ' bukti ke Indeks Bukti</button>'+
        '<button type="button" id="akrBtnBatalTarik">Tutup pratinjau</button></div>';
    }else html+='<p class="ket">Tidak ada bukti baru dari alat. '+
      'Bukti yang sudah masuk tidak akan dimasukkan dua kali.</p>'+
      '<div class="aksi"><button type="button" id="akrBtnBatalTarik">'+
      'Tutup pratinjau</button></div>';
    if(kand.lewat.length)html+='<h4>Bukti yang dilewati</h4><ul>'+
      kand.lewat.map(function(l){
        return '<li>'+esc(l.nama)+': '+esc(l.alasan)+'.</li>'}).join("")+
      '</ul>';
  }
  html+='</section>';
  /* Daftar per artefak + edit metadata */
  var sumberUnik=[];
  d.artefak.forEach(function(a){
    var s=akrSumberTampil(a);
    if(sumberUnik.indexOf(s)<0)sumberUnik.push(s);});
  var daftar=d.artefak.filter(function(a){
    if(akrIndeksFilter.sumber&&akrSumberTampil(a)!==akrIndeksFilter.sumber)
      return false;
    if(akrIndeksFilter.kata){
      var teks=(a.nama+" "+(a.lokasi||"")+" "+(a.owner||"")+" "+
        akrSumberTampil(a)).toLowerCase();
      if(teks.indexOf(akrIndeksFilter.kata.toLowerCase())<0)return false;
    }
    return true;
  });
  html+='<section class="blok" data-akr-item-section="indeks-daftar-bukti"><h3>Daftar bukti</h3>'+
    '<div class="aksi"><button type="button" data-akr-cetak="indeks">Cetak indeks bukti per butir (F4)</button></div>'+
    '<form id="akrFormFilterIndeks" class="form">'+
    '<label>Saring asal bukti<select name="sumber"><option value="">Semua asal</option>'+
    sumberUnik.map(function(s){
      return '<option'+(akrIndeksFilter.sumber===s?" selected":"")+'>'+
        esc(s)+'</option>';}).join("")+'</select></label>'+
    '<label>Kata kunci<input type="search" name="kata" value="'+
    esc(akrIndeksFilter.kata)+'" placeholder="nama bukti, tempat simpan, penanggung jawab"></label>'+
    '<div class="aksi"><button type="submit">Terapkan saringan</button>'+
    '<button type="button" id="akrBtnBersihFilterIndeks">Bersihkan saringan</button>'+
    '</div></form>';
  if(!d.artefak.length)
    html+='<p class="ket">Indeks Bukti masih kosong. Periksa bukti dari '+
      'alat yang sudah berisi, atau catat bukti lain pada formulir di bawah.</p>';
  else if(!daftar.length)
    html+='<p class="ket">Tidak ada bukti yang cocok dengan saringan ini. '+
      'Bersihkan saringan untuk melihat semua bukti lagi sebelum mencatat '+
      'bukti baru, supaya bukti yang sudah ada tidak dobel.</p>';
  else html+='<p class="ket">'+daftar.length+' dari '+d.artefak.length+
    ' bukti tampil.</p>'+daftar.map(function(a){
    var tautan=a.tautan||[],over=tautan.length>=8;
    return '<div class="akr-dok-baris"><p><b>'+esc(a.nama)+'</b> '+
      akrTanggalChip(a)+
      (over?' <span class="akr-status akr-basi">perlu diperiksa: bukti ini '+
        'ditautkan ke '+tautan.length+' butir</span>':"")+
      '<br><span class="ket">Asal: '+esc(akrSumberTampil(a))+
      '. Tanggal bukti: '+esc(akrTglTampil(a.tanggal))+
      '. Penanggung jawab bukti: '+esc(a.owner||"belum diisi")+
      '. Tempat simpan: '+esc(a.lokasi||"belum diisi")+
      '. Dicatat oleh '+esc(a.dicatatSiapa||"pengguna perangkat ini")+
      ' pada '+esc(akrTglTampil(a.dicatatKapan))+'.</span>'+
      '<br><span class="ket">'+(tautan.length
        ?"Tertaut ke "+tautan.map(function(t){
            return esc(akrLabelButir(t.butir))+" ("+esc(t.kekuatan)+")";
          }).join(", ")+"."
        :"Belum dipetakan ke butir mana pun.")+'</span>'+
      (a.berkas&&a.berkas.hash
        ?'<br><span class="ket">Berkas dicatat: '+esc(a.berkas.nama||a.nama)+
          ', '+Math.round((a.berkas.ukuran||0)/1024)+' KB, kode pemeriksa '+
          esc(String(a.berkas.hash).slice(0,12))+'… Isi berkas tidak '+
          'disimpan aplikasi.</span>':"")+
      (a.migrasiR15
        ?'<br><span class="ket">Dipindah dari Indeks Bukti versi lama '+
          'tanpa dihapus. Tautan lamanya: '+
          esc((a.migrasiR15.tautan||[]).join(", ")||"tidak ada")+
          '. Petakan ulang ke 14 butir di Pemetaan Bukti.</span>':"")+
      '</p><div class="aksi">'+
      '<button type="button" data-akr-buka-tool="pemetaan-bukti" '+
      'data-akr-artefak="'+esc(a.id)+'">Petakan bukti ini</button>'+
      '<button type="button" data-akr-hapus="'+esc(a.id)+'">'+
      'Hapus bukti dari Indeks Bukti</button></div>'+
      '<details><summary>Ubah nama, tanggal, penanggung jawab, tempat simpan</summary>'+
      '<form class="form" data-akr-edit-form="'+esc(a.id)+'">'+
      '<label>Nama bukti *<input name="nama" required value="'+esc(a.nama)+'"></label>'+
      '<label>Tanggal bukti<input type="date" name="tanggal" value="'+
      esc(akrTanggalValid(a.tanggal)?a.tanggal:"")+'"></label>'+
      '<label>Penanggung jawab bukti<input name="owner" value="'+
      esc(a.owner||"")+'"></label>'+
      '<label>Tempat simpan (map, lemari, folder)<input name="lokasi" value="'+
      esc(a.lokasi||"")+'"></label>'+
      '<div class="aksi"><button type="submit">Simpan perubahan bukti</button>'+
      '</div></form></details></div>';
  }).join("");
  html+='</section>';
  /* Catat manual */
  html+='<section class="blok" id="akrTambahManual" data-akr-item-section="indeks-catat-bukti"><h3>Catat bukti lain</h3>'+
    '<p class="ket">Catat nama dokumen, tanggal dokumen, penanggung '+
    'jawabnya, dan tempat menyimpannya. Dokumennya sendiri tidak '+
    'diunggah ke aplikasi ini. Jangan masukkan nama atau data pribadi '+
    'siswa. Sesudah tersimpan, tautkan bukti ini ke butirnya di '+
    'Pemetaan Bukti ke 14 Butir.</p>'+
    '<form id="akrFormManual" class="form">'+
    '<label>Nama bukti<input name="nama"></label>'+
    '<label>Tanggal bukti<input type="date" name="tanggal"></label>'+
    '<label>Penanggung jawab bukti<input name="owner"></label>'+
    '<label>Tempat simpan (map, lemari, folder)<input name="lokasi"></label>'+
    '<label>Berkas lampiran (opsional, hanya nama, ukuran, dan kode '+
    'pemeriksanya yang dicatat)<input type="file" name="berkas"></label>'+
    '<div class="aksi"><button type="submit" class="utama">Simpan bukti ke Indeks Bukti</button>'+
    '<span class="pesan" id="akrPesanManual" role="status"></span></div></form></section>';
  el.innerHTML=html;
  akrPesan="";
  akrPasangTombolCetak(el,d);
  function segarkan(){gambarAkreditasiIndeks()}
  var btnTarik=$("akrBtnTarik");
  if(btnTarik)btnTarik.addEventListener("click",function(){
    akrPratinjau=true;segarkan()});
  var btnBatal=$("akrBtnBatalTarik");
  if(btnBatal)btnBatal.addEventListener("click",function(){
    akrPratinjau=false;segarkan()});
  var btnKonf=$("akrBtnKonfirmasiTarik");
  if(btnKonf)btnKonf.addEventListener("click",function(){
    var dd=akrData(),ada={};
    dd.artefak.forEach(function(a){ada[a.id]=1});
    var n=0;
    akrKandidat().masuk.forEach(function(a){
      if(!ada[a.id]){dd.artefak.push(a);ada[a.id]=1;n++}});
    akrSimpan(dd);akrPratinjau=false;
    akrPesan=n+" bukti masuk Indeks Bukti. Bukti yang sama tidak akan "+
      "dimasukkan dua kali. Periksa tautannya di Pemetaan Bukti ke 14 Butir.";
    segarkan();
  });
  $("akrFormFilterIndeks").addEventListener("submit",function(e){
    e.preventDefault();
    akrIndeksFilter={sumber:e.target.sumber.value,
      kata:e.target.kata.value.trim()};
    segarkan();
  });
  $("akrBtnBersihFilterIndeks").addEventListener("click",function(){
    akrIndeksFilter={kata:"",sumber:""};segarkan()});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-edit-form]"),
    function(form){form.addEventListener("submit",function(e){
      e.preventDefault();
      var id=form.getAttribute("data-akr-edit-form"),f=e.target;
      var dd=akrData();
      var a=dd.artefak.filter(function(x){return x.id===id})[0];
      if(!a)return;
      a.nama=f.nama.value.trim()||a.nama;
      a.tanggal=f.tanggal.value||"";
      a.owner=f.owner.value.trim();
      a.lokasi=f.lokasi.value.trim();
      akrSimpan(dd);
      akrPesan="Bukti "+a.nama+" diperbarui. Tautannya ke butir tidak berubah.";
      segarkan();
    })});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-hapus]"),
    function(btn){btn.addEventListener("click",async function(){
      var dd=akrData(),id=btn.getAttribute("data-akr-hapus");
      var a=dd.artefak.filter(function(x){return x.id===id})[0];
      if(!a)return;
      var n=(a.tautan||[]).length;
      var setuju=await konfirmasiOdner("Hapus bukti dari Indeks Bukti",
        "Hapus bukti \""+a.nama+"\" dari Indeks Bukti? "+n+" tautan ke "+
        "butir ikut hilang dan status butir bisa berubah. Dokumen "+
        "aslinya di tool asal atau di map tidak ikut terhapus.",
        "Hapus bukti ini",btn);
      if(!setuju)return;
      dd.artefak=dd.artefak.filter(function(x){return x.id!==id});
      akrSimpan(dd);akrUndo=null;
      akrPesan="Bukti "+a.nama+" dihapus dari Indeks Bukti beserta "+n+" tautannya.";
      segarkan();
    })});
  $("akrFormManual").addEventListener("submit",async function(e){
    e.preventDefault();
    var f=e.target,berkas=f.berkas.files&&f.berkas.files[0];
    var nama=f.nama.value.trim()||(berkas?berkas.name:"");
    if(!nama){
      $("akrPesanManual").textContent=
        "Isi nama bukti, atau pilih berkas lampirannya.";
      return;
    }
    var catatanBerkas=null;
    if(berkas){
      var hash="";
      try{
        var buf=await berkas.arrayBuffer();
        if(window.crypto&&crypto.subtle)
          hash=[].slice.call(new Uint8Array(
            await crypto.subtle.digest("SHA-256",buf)))
            .map(function(x){return x.toString(16).padStart(2,"0")}).join("");
      }catch(_){}
      catatanBerkas={nama:berkas.name,ukuran:berkas.size,hash:hash};
    }
    var dd=akrData();
    var baru={id:"akr-manual-"+Date.now().toString(36)+"-"+
        Math.random().toString(36).slice(2,7),
      nama:nama,sumber:"manual",sumberSlug:"manual",
      tanggal:f.tanggal.value||"",owner:f.owner.value.trim(),
      lokasi:f.lokasi.value.trim(),
      dicatatSiapa:(profilBersama().namaPengguna||"Pengguna perangkat ini"),
      dicatatKapan:akrHariIni(),tautan:[]};
    if(catatanBerkas)baru.berkas=catatanBerkas;
    dd.artefak.push(baru);
    akrSimpan(dd);
    akrPesan="Bukti "+nama+" tersimpan di Indeks Bukti. Tautkan ke "+
      "butirnya di Pemetaan Bukti ke 14 Butir.";
    segarkan();
  });
}
/* ---------- Tool 3: Pemetaan Bukti ke 14 Butir (tampilan baru) ----------
   Kepemilikan tulis: Pemetaan menulis artefak[].tautan[], klaim{},
   penanggung{}, tenggatButir{}. Register bukti tetap milik Indeks;
   di sini tidak ada register bukti kedua. */
var akrPemetaanButir=null,akrPemetaanArtefak=null;
function akrCelahButir(d,b,st){
  var pj=d.penanggung[String(b.n)]||"";
  var iklim=Number(b.n)>=10&&Number(b.n)<=14;
  var teks;
  if(st.kod==="EVIDENCED")
    teks=iklim
      ?"Ada bukti langsung segar dan jejak atau fasilitas segar pada checklist iklim."
      :"Ada bukti segar yang tertaut ke butir ini.";
  else if(st.kod==="BASI")
    teks="Bukti tertaut sudah lama. Tambahkan bukti periode berjalan, atau lengkapi tanggal bukti yang belum ada di Indeks Bukti.";
  else if(st.kod==="CLAIMED")
    teks=iklim
      ?"Checklist iklim belum lengkap: status Ada buktinya butuh bukti langsung segar dan jejak atau fasilitas segar. Tautan dari Pemetaan saja tidak menaikkan status butir iklim; kerjakan checklistnya di Dokumen Utama dan Iklim."
      :"Baru diklaim atau bukti tertaut belum bertanggal segar. Tautkan bukti langsung yang bertanggal, atau lengkapi tanggalnya di Indeks Bukti.";
  else
    teks=iklim
      ?"Belum ada buktinya. Mulai dari checklist iklim di Dokumen Utama dan Iklim, lalu tautkan bukti pendukungnya di sini."
      :"Belum ada bukti tertaut. Catat atau tarik bukti di Indeks Bukti, lalu pasang tautannya ke butir ini.";
  if(!pj)teks+=" Penanggung jawab butir belum diisi.";
  if(!d.tenggatButir[String(b.n)]&&b.n!=="hasil")
    teks+=" Tenggat butir belum diisi.";
  return teks;
}
function gambarAkreditasiPemetaan(){
  var el=akrEl();if(!el)return;
  if(!akrTerbuka()){el.innerHTML="";return}
  var d=akrData(),k=akrKelengkapan(d);
  var html=akrKepala("Pemetaan Bukti ke 14 Butir",
    k.ada+" dari 14 butir ada buktinya ("+k.persen+"% kelengkapan bukti, "+
    "bukan perkiraan peringkat). Di sini bukti dari Indeks Bukti "+
    "ditautkan ke butirnya, kekuatan tautannya diatur, dan celah tiap "+
    "butir terlihat.")+
    akrNavAkr("pemetaan-bukti")+
    (akrPesan?'<p class="pesan ok" role="status">'+esc(akrPesan)+'</p>':"")+
    (akrUndo?'<div class="note" role="status">'+esc(akrUndo.teks)+
      ' <button type="button" id="akrBtnUndo">Urungkan pelepasan tautan</button></div>':"");
  /* Pasang tautan */
  html+='<section class="blok" id="akrPasangTautan" data-akr-item-section="pemetaan-tautan"><h3>Pasang tautan bukti ke butir</h3>';
  if(!d.artefak.length)
    html+='<p class="ket">Belum ada bukti di Indeks Bukti. Catat atau '+
      'tarik bukti dulu, sesudah itu tautannya dipasang di sini.</p>'+
      '<div class="aksi"><button type="button" class="utama" '+
      'data-akr-buka-tool="indeks-bukti" data-akr-item="indeks-periksa-alat">'+
      'Periksa bukti dari alat di Indeks Bukti</button></div>';
  else html+='<p class="ket">Langsung berarti bukti ini menunjukkan '+
    'butir itu. Sebagian berarti bukti ini baru mendukung sebagian. '+
    'Tidak langsung berarti bukti ini hanya pendukung tambahan. '+
    'Memasang tautan yang sudah ada memperbarui kekuatan dan bagiannya.</p>'+
    '<form id="akrFormPasang" class="form">'+
    '<label>Bukti dari Indeks Bukti<select name="artefak">'+
    d.artefak.map(function(a){
      return '<option value="'+esc(a.id)+'"'+
        (akrPemetaanArtefak===a.id?" selected":"")+'>'+esc(a.nama)+
        ' ('+esc(akrSumberTampil(a))+', '+esc(akrTglTampil(a.tanggal))+')'+
        '</option>';}).join("")+'</select></label>'+
    '<label>Butir'+akrPilihanButir("butir",
      akrPemetaanButir==null?1:akrPemetaanButir)+'</label>'+
    '<label>Kekuatan tautan<select name="kekuatan"><option>langsung</option>'+
    '<option>sebagian</option><option>tidak langsung</option></select></label>'+
    '<label>Bagian dokumen yang ditunjuk<input name="bagian" '+
    'placeholder="Bab, tabel, atau halaman yang menunjukkan butir ini"></label>'+
    '<div class="aksi"><button type="submit" class="utama">'+
    'Pasang tautan bukti ke butir ini</button></div></form>';
  html+='</section>';
  /* Saringan matriks */
  html+='<section class="blok" data-akr-item-section="pemetaan-matriks"><h3>Saring matriks</h3><form id="akrFormFilter" '+
    'class="form"><label>Komponen<select name="komp"><option value="">'+
    'Semua komponen</option>'+
    ["Kinerja Pendidik","Kepemimpinan Kepala Sekolah",
     "Iklim Lingkungan Belajar","Kompetensi Hasil Pembelajaran"].map(function(c){
      return '<option'+(akrFilter.komp===c?" selected":"")+'>'+esc(c)+'</option>';
    }).join("")+'</select></label>'+
    '<label>Status<select name="status"><option value="">Semua status</option>'+
    Object.keys(AKR_STATUS).map(function(kod){
      return '<option value="'+kod+'"'+(akrFilter.status===kod?" selected":"")+
        '>'+esc(AKR_STATUS[kod].gloss)+'</option>';
    }).join("")+'</select></label>'+
    '<label>Kata kunci<input type="search" name="kata" value="'+
    esc(akrFilter.kata)+'" placeholder="nama butir, bukti, penanggung jawab"></label>'+
    '<div class="aksi"><button type="submit">Terapkan saringan</button>'+
    '<button type="button" id="akrBtnBersihFilter">Bersihkan saringan</button>'+
    '</div></form></section>';
  /* Matriks 14 butir + hasil belajar */
  html+='<section class="blok" data-akr-item-section="pemetaan-matriks"><h3>Matriks 14 butir dan hasil belajar</h3>'+
    '<div class="aksi"><button type="button" data-akr-cetak="matriks">Cetak matriks pemetaan 14 butir (F4)</button>'+
    '<button type="button" data-akr-cetak="sampul-semua">Cetak sampul map 14 butir (F4)</button></div>';
  var kompTerakhir="",tampil=0;
  AKR_BUTIR.forEach(function(b){
    var st=akrStatusButir(d,b.n);
    if(akrFilter.komp&&b.komp!==akrFilter.komp)return;
    if(akrFilter.status&&st.kod!==akrFilter.status)return;
    var pj=d.penanggung[String(b.n)]||"";
    var klaim=d.klaim[String(b.n)];
    if(akrFilter.kata){
      var teks=(b.nama+" "+pj+" "+((klaim&&klaim.teks)||"")+" "+
        st.artefak.map(function(a){return a.nama}).join(" ")).toLowerCase();
      if(teks.indexOf(akrFilter.kata.toLowerCase())<0)return;
    }
    tampil++;
    if(b.komp!==kompTerakhir){
      kompTerakhir=b.komp;
      html+='<h4>'+esc(b.komp)+'</h4>';
    }
    var konteks=String(akrPemetaanButir)===String(b.n);
    html+='<div class="akr-dok-baris'+(konteks?" akr-konteks":"")+
      '" id="akr-butir-'+b.n+'"><p><b>'+esc(akrLabelButir(b.n))+': '+
      esc(b.nama)+'</b> '+akrStatusHTML(st.kod)+
      (st.catatan?' <span class="ket">('+esc(st.catatan)+')</span>':"")+
      '<br><span class="ket">Celah: '+esc(akrCelahButir(d,b,st))+'</span>'+
      '<br><span class="ket">Penanggung jawab: '+esc(pj||"belum diisi")+
      '. Tenggat butir: '+esc(d.tenggatButir[String(b.n)]
        ?akrTglTampil(d.tenggatButir[String(b.n)]):"belum diisi")+'.</span>'+
      (klaim&&klaim.teks
        ?'<br><span class="ket">Klaim sekolah: '+esc(klaim.teks)+' ('+
          esc(klaim.oleh||"")+', '+esc(akrTglTampil(klaim.kapan))+')</span>'
        :"")+'</p>';
    if(st.artefak.length)html+=st.artefak.map(function(a){
      var t=(a.tautan||[]).filter(function(x){
        return String(x.butir)===String(b.n)})[0]||{};
      var over=(a.tautan||[]).length>=8;
      return '<div class="akr-ref-kartu"><p><b>'+esc(a.nama)+'</b> '+
        akrTanggalChip(a)+
        (over?' <span class="akr-status akr-basi">perlu diperiksa: bukti '+
          'ini ditautkan ke '+(a.tautan||[]).length+' butir</span>':"")+
        '<br><span class="ket">Asal: '+esc(akrSumberTampil(a))+
        '. Tanggal: '+esc(akrTglTampil(a.tanggal))+
        '. Tempat simpan: '+esc(a.lokasi||"belum diisi")+
        '. Kekuatan tautan: '+esc(t.kekuatan||"belum diatur")+
        (t.bagian?'. Bagian: '+esc(t.bagian):"")+'.</span></p>'+
        '<form class="form" data-akr-ubah-tautan="'+esc(a.id)+
        '" data-akr-butir="'+b.n+'">'+
        '<label>Kekuatan tautan '+esc(a.nama)+' ke '+
        esc(akrLabelButir(b.n).toLowerCase())+
        '<select name="kekuatan">'+
        ["langsung","sebagian","tidak langsung"].map(function(x){
          return '<option'+(t.kekuatan===x?" selected":"")+'>'+x+'</option>';
        }).join("")+'</select></label>'+
        '<label>Bagian dokumen<input name="bagian" value="'+
        esc(t.bagian||"")+'"></label>'+
        '<div class="aksi"><button type="submit">Simpan kekuatan dan bagian</button>'+
        '<button type="button" data-akr-lepas="'+esc(a.id)+
        '" data-akr-butir="'+b.n+'">Lepas tautan dari '+
        esc(akrLabelButir(b.n).toLowerCase())+'</button></div></form></div>';
    }).join("");
    else html+='<p class="ket">Belum ada bukti tertaut ke butir ini.</p>';
    html+='<div class="aksi">'+
      '<button type="button" data-akr-pilih-butir="'+b.n+'">'+
      'Pasang tautan ke '+esc(akrLabelButir(b.n).toLowerCase())+'</button>'+
      '<button type="button" data-akr-buka-tool="indeks-bukti" '+
      'data-akr-item="indeks-catat-bukti">Tambah bukti di Indeks Bukti</button>'+
      (b.n!=="hasil"
        ?'<button type="button" data-akr-buka-tool="penyusun-dka" '+
          'data-akr-butir="'+b.n+'">Susun DKA '+
          esc(akrLabelButir(b.n).toLowerCase())+'</button>':"")+
      (Number(b.n)>=10&&Number(b.n)<=14
        ?'<button type="button" data-akr-buka-tool="dokumen-utama-iklim" '+
          'data-akr-item="dokumen-iklim">Kerjakan checklist iklim butir '+
          b.n+'</button>':"")+
      (b.n!=="hasil"
        ?'<button type="button" data-akr-cetak="sampul-'+b.n+'">Cetak sampul map butir '+b.n+' (F4)</button>':"")+
      '</div></div>';
  });
  if(!tampil)html+='<p class="ket">Tidak ada butir yang cocok dengan '+
    'saringan ini. Bersihkan saringan untuk melihat semua butir lagi.</p>';
  html+='</section>';
  /* Klaim + penanggung jawab + tenggat butir */
  html+='<section class="blok" data-akr-item-section="pemetaan-klaim"><h3>Klaim, penanggung jawab, dan tenggat butir</h3>'+
    '<p class="ket">Pernyataan sekolah tanpa bukti yang ditautkan '+
    'tampil sebagai Baru diklaim, belum ditunjukkan. Pernyataan itu '+
    'tidak dihitung sebagai bukti. Tenggat akreditasi keseluruhan '+
    'diatur di Kesiapan Akreditasi.</p>'+
    '<form id="akrFormKlaim" class="form"><label>Butir'+
    akrPilihanButir("butir",akrPemetaanButir==null?1:akrPemetaanButir)+
    '</label><label>Pernyataan sekolah<input name="teks" required '+
    'placeholder="mis. supervisi berjalan tiap semester"></label>'+
    '<div class="aksi"><button type="submit">Simpan pernyataan</button></div></form>'+
    '<form id="akrFormPJ" class="form"><label>Butir'+
    akrPilihanButir("butir",akrPemetaanButir==null?1:akrPemetaanButir)+
    '</label><label>Penanggung jawab butir<input name="nama"></label>'+
    '<label>Tenggat butir ini<input type="date" name="tenggatButir"></label>'+
    '<div class="aksi"><button type="submit">'+
    'Simpan penanggung jawab dan tenggat butir</button></div></form></section>';
  el.innerHTML=html;
  akrPesan="";
  akrPasangTombolCetak(el,d);
  function segarkan(){gambarAkreditasiPemetaan()}
  var btnUndo=$("akrBtnUndo");
  if(btnUndo)btnUndo.addEventListener("click",function(){
    if(akrUndo&&akrUndo.pulihkan)akrUndo.pulihkan();
    akrUndo=null;akrPesan="Tautan bukti dikembalikan seperti semula.";segarkan();
  });
  var formPasang=$("akrFormPasang");
  if(formPasang)formPasang.addEventListener("submit",function(e){
    e.preventDefault();
    var f=e.target,dd=akrData();
    var a=dd.artefak.filter(function(x){return x.id===f.artefak.value})[0];
    if(!a)return;
    var butir=f.butir.value==="hasil"?"hasil":Number(f.butir.value);
    a.tautan=a.tautan||[];
    var lama=a.tautan.filter(function(t){
      return String(t.butir)===String(butir)})[0];
    if(lama){lama.kekuatan=f.kekuatan.value;lama.bagian=f.bagian.value.trim();}
    else a.tautan.push({butir:butir,kekuatan:f.kekuatan.value,
      bagian:f.bagian.value.trim()});
    akrSimpan(dd);
    akrPemetaanButir=butir;akrPemetaanArtefak=a.id;
    akrPesan="Bukti "+a.nama+" tertaut ke "+
      akrLabelButir(butir).toLowerCase()+" ("+f.kekuatan.value+"). Status "+
      "butir sekarang "+AKR_STATUS[akrStatusButir(dd,butir).kod].gloss+".";
    segarkan();
  });
  $("akrFormFilter").addEventListener("submit",function(e){
    e.preventDefault();
    akrFilter={komp:e.target.komp.value,status:e.target.status.value,
      kata:e.target.kata.value.trim()};
    segarkan();
  });
  $("akrBtnBersihFilter").addEventListener("click",function(){
    akrFilter={komp:"",status:"",kata:""};segarkan()});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-pilih-butir]"),
    function(btn){btn.addEventListener("click",function(){
      akrPemetaanButir=btn.getAttribute("data-akr-pilih-butir");
      segarkan();
      var blok=$("akrPasangTautan");
      if(blok){blok.scrollIntoView();
        var sel=blok.querySelector('select[name="artefak"]');
        if(sel)sel.focus();}
    })});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-ubah-tautan]"),
    function(form){form.addEventListener("submit",function(e){
      e.preventDefault();
      var id=form.getAttribute("data-akr-ubah-tautan"),
        butir=form.getAttribute("data-akr-butir"),f=e.target;
      var dd=akrData();
      var a=dd.artefak.filter(function(x){return x.id===id})[0];
      if(!a)return;
      var t=(a.tautan||[]).filter(function(x){
        return String(x.butir)===String(butir)})[0];
      if(!t)return;
      t.kekuatan=f.kekuatan.value;t.bagian=f.bagian.value.trim();
      akrSimpan(dd);
      akrPesan="Kekuatan tautan "+a.nama+" ke "+
        akrLabelButir(butir).toLowerCase()+" disimpan ("+t.kekuatan+").";
      segarkan();
    })});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-lepas]"),
    function(btn){btn.addEventListener("click",function(){
      var dd=akrData(),id=btn.getAttribute("data-akr-lepas"),
        butir=btn.getAttribute("data-akr-butir");
      var a=dd.artefak.filter(function(x){return x.id===id})[0];
      if(!a)return;
      var tautanLama=JSON.parse(JSON.stringify(a.tautan||[]));
      a.tautan=(a.tautan||[]).filter(function(t){
        return String(t.butir)!==String(butir)});
      akrSimpan(dd);
      akrUndo={teks:"Tautan "+a.nama+" ke "+akrLabelButir(butir).toLowerCase()+
          " dilepas. Buktinya tetap ada di Indeks Bukti.",
        pulihkan:function(){
          var d2=akrData();
          var a2=d2.artefak.filter(function(x){return x.id===id})[0];
          if(a2){a2.tautan=tautanLama;akrSimpan(d2)}
        }};
      segarkan();
    })});
  $("akrFormKlaim").addEventListener("submit",function(e){
    e.preventDefault();
    var dd=akrData(),butir=e.target.butir.value;
    dd.klaim[String(butir)]={teks:e.target.teks.value.trim(),
      oleh:(profilBersama().namaPengguna||"Pengguna perangkat ini"),
      kapan:akrHariIni()};
    akrSimpan(dd);akrPemetaanButir=butir;
    akrPesan="Pernyataan untuk "+akrLabelButir(butir).toLowerCase()+
      " tersimpan. Pernyataan ini belum dihitung sebagai bukti.";
    segarkan();
  });
  $("akrFormPJ").addEventListener("submit",function(e){
    e.preventDefault();
    var dd=akrData(),butir=String(e.target.butir.value);
    if(e.target.nama.value.trim())dd.penanggung[butir]=e.target.nama.value.trim();
    if(e.target.tenggatButir.value)dd.tenggatButir[butir]=e.target.tenggatButir.value;
    akrSimpan(dd);akrPemetaanButir=butir;
    akrPesan="Penanggung jawab dan tenggat "+
      akrLabelButir(butir).toLowerCase()+" tersimpan.";
    segarkan();
  });
}

/* ================= Tahap 2: Penyusun DKA + Dokumen Utama =================
   Rancangan 15 Des 2026 tahap 2a. Mode draf internal: redaksi indikator
   belum terkunci teks primer, salin final terkunci, draf tim berlabel.
   Rem tiga lapis: struktural (blokir), rangka penuntun, pindai kata.
   rule/one-primary-action, rule/cover-reachable-states,
   rule/preserve-user-input, rule/no-redundant-entry,
   rule/name-object-scope-consequence, rule/error-states-recovery,
   rule/keyboard-complete-flow, rule/reads-without-seeing. */
var AKR_RUAS=[["konteks","Konteks","Keadaan sekolah apa yang melatarbelakangi butir ini?"],
 ["strategi","Strategi","Apa yang sekolah putuskan untuk menjawab keadaan itu?"],
 ["proses","Proses","Apa yang benar-benar dikerjakan, kapan, oleh siapa?"],
 ["hasil","Hasil","Perubahan apa yang terlihat dan dari mana tahunya?"],
 ["rujukan","Rujukan","Dokumen mana, bagian mana, yang menunjukkan semua itu?"]];
var AKR_KATA_PEMICU=["semua","seluruh","selalu","terbukti","sangat baik",
 "unggul","terbaik","peringkat","pasti lolos"];
var akrDkaButirAktif=1,akrDkaPesan="",akrDokPesan="",akrDokBuka="",
 akrDkaLihatVersi=null,akrDkaBanding=null,akrDkaPulih=null;
function akrObj(v){return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}
function akrDkaKosong(){return{ruas:{konteks:"",strategi:"",proses:"",
 hasil:"",rujukan:""},rujukan:[],celah:{rasional:"",langkah:"",
 penanggung:"",mulai:"",target:""},batas:"",status:"belum",
 diminta:null,diperiksa:null,catatanKembali:"",peringatanDiakui:[],
 versi:[],peristiwa:[],buktiLainHapus:[],buktiLainManual:[],
 snapshot:null,diperbarui:""}}
function akrDka(d,n){
  var x=akrObj(akrObj(d.dka)[String(n)]),k=akrDkaKosong();
  Object.keys(k).forEach(function(f){if(x[f]!=null)k[f]=x[f]});
  k.ruas=Object.assign(akrDkaKosong().ruas,akrObj(x.ruas));
  k.celah=Object.assign(akrDkaKosong().celah,akrObj(x.celah));
  if(!Array.isArray(k.rujukan))k.rujukan=[];
  if(!Array.isArray(k.versi))k.versi=[];
  if(!Array.isArray(k.peristiwa))k.peristiwa=[];
  if(!Array.isArray(k.peringatanDiakui))k.peringatanDiakui=[];
  if(!Array.isArray(k.buktiLainHapus))k.buktiLainHapus=[];
  if(!Array.isArray(k.buktiLainManual))k.buktiLainManual=[];
  return k;
}
function akrDkaTulis(d,n,k){d.dka=akrObj(d.dka);d.dka[String(n)]=k}
function akrArtefakId(d,id){
  return d.artefak.filter(function(a){return a.id===id})[0]||null}
function akrTautan(a,n){
  return a?(a.tautan||[]).filter(function(t){
    return String(t.butir)===String(n)})[0]||null:null}
function akrRefTeks(d,r){
  var a=akrArtefakId(d,r.artefakId);
  if(!a)return "Lihat rujukan yang buktinya tidak ada lagi di Indeks Bukti.";
  var t=akrTautan(a,akrDkaButirAktif);
  var bagian=(t&&t.bagian)||r.bagian||"bagian belum ditunjuk";
  return "Lihat "+a.nama+" ("+akrTglTampil(a.tanggal)+"), "+bagian+
    ", tersimpan di "+(a.lokasi||"tempat simpan belum diisi")+".";
}
function akrDkaBagianTeks(d,n){
  var k=akrDka(d,n),st=akrStatusButir(d,n).kod,bagian=[];
  AKR_RUAS.forEach(function(r){
    var isi=String(k.ruas[r[0]]||"").trim();
    var refs=k.rujukan.filter(function(x){return (x.ruas||"rujukan")===r[0]})
      .map(function(x){return akrRefTeks(d,x)});
    if(r[0]==="proses"&&st==="HOLLOW"){
      var c=k.celah;
      if(c.rasional||c.langkah||c.penanggung||c.target)
        isi="Butir ini belum kami laksanakan karena "+(c.rasional||"[rasional]")+
          ". "+(c.penanggung||"[penanggung jawab]")+" mengerjakan "+
          (c.langkah||"[langkah terkecil]")+
          (c.mulai?" mulai "+akrTglTampil(c.mulai):"")+
          ", ditargetkan terdokumentasi "+
          (c.target?akrTglTampil(c.target):"[tanggal target]")+".";
    }
    if(r[0]==="hasil"&&(st==="CLAIMED"||st==="BASI"||
        (st==="EVIDENCED"&&!akrDkaAdaLangsung(d,n)))&&String(k.batas||"").trim())
      isi=(isi?isi+" ":"")+String(k.batas).trim();
    var gabung=[isi].concat(refs).filter(Boolean).join(" ");
    if(gabung)bagian.push({ruas:r[0],nama:r[1],teks:gabung});
  });
  return bagian;
}
function akrDkaAdaLangsung(d,n){
  var k=akrDka(d,n);
  return k.rujukan.some(function(r){
    var a=akrArtefakId(d,r.artefakId),t=akrTautan(a,n);
    return t&&t.kekuatan==="langsung"&&String(t.bagian||r.bagian||"").trim()});
}
function akrDkaTeks(d,n){
  return akrDkaBagianTeks(d,n).map(function(b){return b.teks}).join("\n\n")}
function akrDkaPeringatan(d,n){
  var k=akrDka(d,n),hasil=[];
  [["proses",k.ruas.proses],["hasil",k.ruas.hasil]].forEach(function(p){
    var teks=String(p[1]||"").toLowerCase();
    AKR_KATA_PEMICU.forEach(function(w){
      if(new RegExp("(^|[^a-z])"+w.replace(/ /g,"\\s+")+"([^a-z]|$)")
          .test(teks))hasil.push({kata:w,ruas:p[0],
        kunci:p[0]+":"+w})});
  });
  return hasil;
}
function akrDkaSnapshot(d,n){
  var k=akrDka(d,n),s={};
  k.rujukan.forEach(function(r){
    var a=akrArtefakId(d,r.artefakId),t=akrTautan(a,n);
    s[r.artefakId]={ada:!!a,taut:!!t,nama:a?a.nama:"",
      tanggal:a?a.tanggal:"",lokasi:a?a.lokasi:"",
      bagian:t?(t.bagian||""):(r.bagian||""),
      kod:akrStatusButir(d,n).kod}});
  return s;
}
function akrDkaRefBerubah(d,n){
  var k=akrDka(d,n);if(!k.snapshot)return[];
  var kini=akrDkaSnapshot(d,n),hasil=[];
  Object.keys(k.snapshot).forEach(function(id){
    var lama=k.snapshot[id],baru=kini[id];
    var namaRef=lama.nama||baru.nama||"bukti";
    if(!baru||!baru.ada)hasil.push("Rujukan "+namaRef+
      " tidak ada lagi di Indeks Bukti. Kalimat yang menyebutnya perlu diperiksa.");
    else if(!baru.taut)hasil.push("Rujukan "+namaRef+" dilepas dari butir "+n+
      " di Indeks Bukti. Kalimat yang menyebutnya perlu diperiksa.");
    else if(lama.bagian!==baru.bagian||lama.tanggal!==baru.tanggal||
        lama.lokasi!==baru.lokasi||lama.nama!==baru.nama)
      hasil.push("Rujukan "+namaRef+" berubah di Indeks Bukti (nama, tanggal, "+
        "bagian, atau tempat simpan). Periksa kalimat yang menyebutnya.");
    else if(lama.kod!==baru.kod)hasil.push("Status bukti butir "+n+
      " berubah dari "+AKR_STATUS[lama.kod].gloss+" menjadi "+
      AKR_STATUS[baru.kod].gloss+" sejak DKA ditulis. Periksa kekuatan kalimatnya.");
  });
  return hasil;
}
function akrDkaPenghalang(d,n){
  var k=akrDka(d,n),st=akrStatusButir(d,n).kod,teks=akrDkaTeks(d,n),h=[];
  var bagian=akrDkaBagianTeks(d,n);
  if(teks.length>1000){
    var terpanjang=bagian.slice().sort(function(a,b){
      return b.teks.length-a.teks.length})[0];
    h.push({kod:"panjang",teks:"Lebih "+(teks.length-1000)+
      " karakter dari batas 1.000. Pendekkan ruas terpanjang: "+
      (terpanjang?terpanjang.nama+", "+terpanjang.teks.length+" karakter":"")+
      ". Teks tidak dipotong otomatis."});
  }
  AKR_RUAS.forEach(function(r){
    if(/\[|\]/.test(String(k.ruas[r[0]]||"")))
      h.push({kod:"rangka",ruas:r[0],teks:"Rangka kosong di ruas "+r[1]+
        " belum diganti. Ganti kurung sikunya dengan isi sekolah Anda."})});
  if(/\[|\]/.test(String(k.batas||"")))
    h.push({kod:"rangka",ruas:"hasil",teks:"Rangka kosong pada penanda batas belum diganti."});
  k.rujukan.forEach(function(r){
    var a=akrArtefakId(d,r.artefakId),t=akrTautan(a,n);
    if(!a||!t)h.push({kod:"rujukan-berubah",teks:"Rujukan "+
      (a?akrLabelBukti(d,a)+": "+a.nama:"yang buktinya sudah dihapus")+
      " tidak tertaut lagi ke butir "+n+" di Indeks Bukti."});
    else if(!String(t.bagian||r.bagian||"").trim())
      h.push({kod:"bagian",teks:"Rujukan "+akrLabelBukti(d,a)+" ("+a.nama+
        ") belum menunjuk bagian dokumen. Isi bab, halaman, tabel, atau butir keputusannya."});
  });
  if(st==="HOLLOW"){
    var c=k.celah,kurang=[];
    if(!String(c.rasional).trim())kurang.push("rasional");
    if(!String(c.langkah).trim())kurang.push("langkah terkecil");
    if(!String(c.penanggung).trim())kurang.push("penanggung jawab");
    if(!akrTanggalValid(c.target))kurang.push("tanggal target");
    if(kurang.length)h.push({kod:"celah",teks:"Rangka celah belum lengkap: "+
      kurang.join(", ")+". Butir tanpa bukti hanya bisa dinyatakan celahnya."});
  }
  if(st==="CLAIMED"||st==="BASI"){
    if(!String(k.batas||"").trim())h.push({kod:"batas",teks:st==="CLAIMED"
      ?"Penanda batas belum diisi: teks harus menyatakan bukti belum ditunjukkan dan rencana penunjukannya."
      :"Penanda batas belum diisi: teks harus menyebut tanggal bukti terakhir dan rencana pembaruannya."});
  }
  if(st==="EVIDENCED"&&!akrDkaAdaLangsung(d,n)){
    if(!k.rujukan.length)h.push({kod:"rujukan",teks:"Belum ada rujukan disisipkan. Sisipkan minimal satu bukti langsung yang menunjuk bagian dokumen."});
    else if(!String(k.batas||"").trim())h.push({kod:"batas",teks:"Rujukan yang ada baru sebagian atau tidak langsung. Isi penanda batas cakupan: bagian mana yang ditopang bukti dan bagian mana yang belum terdokumentasi."});
  }
  akrDkaRefBerubah(d,n).forEach(function(t){
    if(!h.some(function(x){return x.teks===t}))
      h.push({kod:"rujukan-berubah",teks:t})});
  if(!teks.trim())h.push({kod:"kosong",teks:"DKA butir "+n+" belum ditulis."});
  return h;
}
function akrDkaStatusTampil(d,n){
  var k=akrDka(d,n),st=akrStatusButir(d,n).kod;
  var celah=st!=="EVIDENCED"||!akrDkaAdaLangsung(d,n);
  if(k.status==="diperiksa")return celah
    ?"Diperiksa kepsek, siap salin dengan celah dinyatakan (salin final terkunci redaksi indikator)"
    :"Diperiksa kepsek, siap salin (salin final terkunci redaksi indikator)";
  if(k.status==="diminta")return "Menunggu pemeriksaan kepsek";
  if(!akrDkaTeks(d,n).trim()&&!k.rujukan.length)return "Belum ditulis";
  if(st==="HOLLOW"&&akrDkaPenghalang(d,n).some(function(x){return x.kod==="celah"}))
    return "Draf, terhalang celah";
  return "Draf";
}
function akrDkaRangka(st){
  if(st==="HOLLOW")return{konteks:"Keadaan sekolah yang melatarbelakangi butir ini: [keadaan yang bisa ditunjuk sumbernya].",
   strategi:"Keputusan sekolah: [keputusan dan penanggung jawabnya].",
   proses:"",hasil:""};
  if(st==="CLAIMED")return{konteks:"",strategi:"",
   proses:"Tim mencatat [kegiatan] berjalan sejak [waktu].",
   hasil:"",batas:"Bukti pendukung belum ditunjukkan di Indeks Bukti. [Penanggung jawab] menyiapkan [artefak] paling lambat [tanggal]."};
  if(st==="BASI")return{konteks:"",strategi:"",
   proses:"Terakhir terdokumentasi pada [tanggal artefak], [kegiatan] dilaksanakan [penanggung jawab].",
   hasil:"",batas:"Bukti periode berjalan belum ada di Indeks Bukti. [Penanggung jawab] menyiapkan artefak baru paling lambat [tanggal]."};
  return{konteks:"",strategi:"",
   proses:"Pada [periode], [penanggung jawab] melaksanakan [kegiatan].",
   hasil:"Perubahan yang terlihat: [hasil yang ditopang artefak].",
   batas:"Bukti yang ada baru menjangkau [bagian atau kelompok]. Bagian lain belum terdokumentasi."};
}
function akrNavAkr(aktif){return '';/* r18: panel kiri satu-satunya navigasi */}
function akrDkaSimpanOtomatis(n){
  var d=akrData(),k=akrDka(d,n),sebelum=akrDkaTeks(d,n);
  AKR_RUAS.forEach(function(r){
    var el=document.querySelector('[data-akr-ruas="'+r[0]+'"]');
    if(el)k.ruas[r[0]]=el.value});
  ["rasional","langkah","penanggung","mulai","target"].forEach(function(f){
    var el=document.querySelector('[data-akr-celah="'+f+'"]');
    if(el)k.celah[f]=el.value});
  var batas=document.querySelector("[data-akr-batas]");
  if(batas)k.batas=batas.value;
  akrDkaTulis(d,n,k);
  var sesudah=akrDkaTeks(d,n);
  if(sesudah!==sebelum&&(k.status==="diperiksa"||k.status==="diminta")){
    k.peristiwa.push({kapan:new Date().toISOString(),
      teks:"Status turun ke Draf karena teks disunting sesudah "+
        (k.status==="diperiksa"?"pemeriksaan kepsek":"permintaan pemeriksaan")+"."});
    k.status="draf";k.diminta=null;
  }else if(sesudah.trim()&&k.status==="belum")k.status="draf";
  k.diperbarui=new Date().toISOString();
  akrDkaTulis(d,n,k);akrSimpan(d);
  return d;
}
function akrDkaPerbaruiHitung(n){
  var d=akrDkaSimpanOtomatis(n),teks=akrDkaTeks(d,n);
  var el=$("akrDkaHitung");if(!el)return;
  var bagian=akrDkaBagianTeks(d,n);
  var terpanjang=bagian.slice().sort(function(a,b){
    return b.teks.length-a.teks.length})[0];
  el.textContent=teks.length.toLocaleString("id-ID")+
    " dari 1.000 karakter, termasuk spasi dan rujukan."+
    (teks.length>1000?" Lebih "+(teks.length-1000)+
      " karakter. Pendekkan ruas terpanjang: "+
      (terpanjang?terpanjang.nama+", "+terpanjang.teks.length+" karakter":"")+"."
     :teks.length>900?" Sisa "+(1000-teks.length)+" karakter.":"");
  el.classList.toggle("err",teks.length>1000);
  var pr=$("akrDkaPratinjau");if(pr)pr.textContent=teks||"(belum ada teks)";
  var pw=$("akrDkaPeringatan");
  if(pw){var per=akrDkaPeringatan(d,n);
    pw.innerHTML=per.length?'<div class="note"><h4>Peringatan kata</h4>'+
      per.map(function(p){return "<p>Kata <b>"+esc(p.kata)+"</b> di ruas "+
        esc(p.ruas)+" belum tentu ditopang rujukan langsung. Persempit "+
        "cakupannya, tambahkan rujukan, atau minta kepsek mengakuinya "+
        "saat pemeriksaan.</p>"}).join("")+"</div>":"";}
  var ph=$("akrDkaPenghalang");
  if(ph){var peng=akrDkaPenghalang(d,n);
    ph.innerHTML=peng.length?'<div class="kunci"><h4>Penghalang butir '+n+
      "</h4><ul>"+peng.map(function(p){return "<li>"+esc(p.teks)+"</li>"})
      .join("")+"</ul></div>":"";
    var minta=$("akrDkaMinta");if(minta)minta.disabled=peng.length>0;
    var catatB=$("akrDkaCatatPeriksa");if(catatB)catatB.disabled=peng.length>0;}
  var st=$("akrDkaSimpanOtomatis");
  if(st)st.textContent="Draf butir "+n+" tersimpan otomatis di perangkat ini "+
    new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"})+".";
}
function akrDkaEksporDraf(d,n){
  var k=akrDka(d,n),b=akrButir(n);
  var lain=akrDkaBuktiLain(d,n);
  var bagian=akrDkaBagianTeks(d,n);
  var isi=bagian.map(function(x){return x.nama+":\n"+x.teks}).join("\n\n");
  return akrBungkusTeks("DRAFT INTERNAL - DRAFT DKA BUTIR "+n+": "+b.nama+
    "\nInstrumen "+AKR_INSTRUMEN+
    ". Redaksi indikator belum terkunci dari Panduan Penjelasan resmi.\n"+
    "Tanggal ekspor draf: "+akrTglTampil(akrHariIni())+
    ". Status bukti: "+AKR_STATUS[akrStatusButir(d,n).kod].gloss+
    ". Status DKA: "+akrDkaStatusTampil(d,n)+
    ". Panjang teks DKA: "+akrDkaTeks(d,n).length+
    " dari 1.000 karakter.\n\n"+isi+
    "\n\nIdentifikasi Bukti Kinerja Lain butir "+n+
    " (disebut, tidak diunggah, ditunjukkan saat visitasi):\n"+
    (lain.length?lain.map(function(x){return "- "+x}).join("\n")
      :"- belum ada yang dicatat")+
    "\n\nDokumen utama terkait butir "+n+
    " (diunggah terpisah oleh sekolah, tidak masuk daftar sebut di atas):\n"+
    (akrDkaDokumenUtamaTerkait(d,n).length
      ?akrDkaDokumenUtamaTerkait(d,n).map(function(x){return "- "+x}).join("\n")
      :"- belum ada artefak kategori dokumen utama tertaut ke butir ini")+
    "\n\nDokumen ini alat bantu persiapan bukti DewantoroLABS, bukan produk "+
    "resmi BSANP. Isinya tidak menjamin status, peringkat, atau kenaikan "+
    "peringkat akreditasi. Keputusan mengisi dan mengirim Sispena milik sekolah.\n");
}
function akrDkaDokumenUtamaTerkait(d,n){
  /* r21 AKR-07: artefak kategori dokumen utama memang bukan bukti
     kinerja lain (diunggah terpisah ke Sispena), tetapi tidak boleh
     hilang diam-diam dari daftar sebut. Tampilkan terpisah. */
  var hasil=[];
  akrArtefakButir(d,n).forEach(function(a){
    var katId=akrDokKategoriArtefak(a);if(!katId)return;
    var kat=AKR_DOK.filter(function(k){return k.id===katId})[0];
    hasil.push(akrLabelBukti(d,a)+": "+a.nama+", "+akrTglTampil(a.tanggal)+
      ", tersimpan di "+(a.lokasi||"tempat simpan belum diisi")+
      " (kategori dokumen utama: "+(kat?kat.nama:katId)+
      ", diunggah terpisah oleh sekolah, bukan bukti kinerja lain)");
  });
  return hasil;
}
function akrDkaBuktiLain(d,n){
  var k=akrDka(d,n),hasil=[];
  akrArtefakButir(d,n).forEach(function(a){
    if(akrDokKategoriArtefak(a))return;
    if(k.buktiLainHapus.indexOf(a.id)>=0)return;
    hasil.push(akrLabelBukti(d,a)+": "+a.nama+", "+akrTglTampil(a.tanggal)+
      ", tersimpan di "+(a.lokasi||"tempat simpan belum diisi"));
  });
  k.buktiLainManual.forEach(function(x){hasil.push(x)});
  return hasil;
}
function akrDkaKesiapanFinal(d,n){
  /* r21 AKR-17: gerbang kesiapan salin final. Redaksi indikator
     belum terkunci dari Panduan Penjelasan resmi adalah penghalang
     keras yang tidak bisa dilewati dari aplikasi ini: tidak ada
     tombol, pilihan, atau keadaan data yang membuka salin final.
     Checklist ini hanya menunjukkan kesiapan lain di luar itu. */
  var k=akrDka(d,n),teks=akrDkaTeks(d,n);
  var lain=akrDkaBuktiLain(d,n);
  return [
   {label:"Redaksi indikator resmi terkunci dari Panduan Penjelasan resmi",
    ok:false,keras:true,
    catatan:"BELUM TERKUNCI. Ini penghalang keras: salin final dan ekspor gabungan tetap terkunci dan tidak bisa dilewati dari aplikasi ini."},
   {label:"Teks DKA tidak kosong, tidak lebih dari 1.000 karakter, tanpa rangka [..]",
    ok:!akrDkaGateEkspor(d,n).length,
    catatan:teks.length+" dari 1.000 karakter."},
   {label:"Diperiksa kepala sekolah dan tercatat",
    ok:akrDkaStatusTampil(d,n).indexOf("Diperiksa")===0,
    catatan:akrDkaStatusTampil(d,n)+"."},
   {label:"Bukti tertaut ke butir ini di Indeks Bukti",
    ok:akrArtefakButir(d,n).length>0,
    catatan:akrArtefakButir(d,n).length+" bukti tertaut, keadaan "+
      AKR_STATUS[akrStatusButir(d,n).kod].gloss+"."},
   {label:"Identifikasi Bukti Kinerja Lain siap disebut dan ditunjukkan saat visitasi",
    ok:lain.length>0,
    catatan:lain.length+" sebutan bukti lain, "+
      akrDkaDokumenUtamaTerkait(d,n).length+
      " dokumen utama terkait diunggah terpisah."},
   {label:"Penghalang DKA lain bersih (celah, batas, rujukan berubah)",
    ok:!akrDkaPenghalang(d,n).length,
    catatan:akrDkaPenghalang(d,n).length
      ?akrDkaPenghalang(d,n).length+" penghalang masih terbuka."
      :"Tidak ada penghalang lain tercatat."}
  ];
}
function akrDkaChecklistTeks(d,n){
  var b=akrButir(n);
  return akrBungkusTeks("DRAFT INTERNAL - CHECKLIST KESIAPAN SALIN FINAL DKA BUTIR "+
    n+": "+b.nama+"\nInstrumen "+AKR_INSTRUMEN+
    ". Checklist ini bukan teks DKA final dan bukan dokumen resmi.\n"+
    "Salin final ke Sispena TERKUNCI selama redaksi indikator belum "+
    "terkunci dari Panduan Penjelasan resmi. Kunci itu tidak bisa "+
    "dilewati dari aplikasi ini.\n\n"+
    akrDkaKesiapanFinal(d,n).map(function(x,i){
      return (i+1)+". ["+(x.ok?"siap":"belum siap")+"] "+x.label+". "+x.catatan;
    }).join("\n")+
    "\n\nSesudah redaksi resmi terkunci dan checklist ini siap semua, "+
    "sekolah menyalin teksnya sendiri ke Sispena. Aplikasi ini tidak "+
    "mengisi atau mengirim Sispena.\n");
}
function gambarAkreditasiDka(){
  var el=akrEl();if(!el)return;
  if(!akrTerbuka()){el.innerHTML="";return}
  var d=akrData(),n=akrDkaButirAktif,b=akrButir(n),k=akrDka(d,n);
  var st=akrStatusButir(d,n),penghalang=akrDkaPenghalang(d,n);
  var peringatan=akrDkaPeringatan(d,n);
  var siap=0,draf=0,terhalang=0;
  AKR_BUTIR.slice(0,14).forEach(function(x){
    var s=akrDkaStatusTampil(d,x.n);
    if(s.indexOf("Diperiksa")===0)siap++;
    else if(s.indexOf("terhalang")>=0){draf++;terhalang++}
    else if(s!=="Belum ditulis")draf++});
  var artefak=akrArtefakButir(d,n);
  var pita={
   EVIDENCED:"Butir "+n+" ada buktinya. Tulis deklaratif sebatas cakupan bukti itu dan sisipkan rujukannya yang menunjuk bagian dokumen.",
   CLAIMED:"Butir "+n+" baru diklaim, belum ditunjukkan buktinya. Tulis sebagai catatan tim dan rencana penunjukan bukti, bukan sebagai praktik yang sudah terbukti.",
   HOLLOW:"Butir "+n+" belum ada buktinya. Tulis celahnya apa adanya, rasionalnya, dan rencana perbaikannya. Butir ini tidak bisa ditandai selesai sebagai praktik.",
   BASI:"Bukti terakhir butir "+n+" sudah melewati ambang kesegaran Indeks Bukti. Sebut tanggal itu di teks, atau tambahkan artefak periode berjalan di Indeks Bukti."
  }[st.kod];
  var html=akrKepala("Penyusun DKA",
    "Tulis deskripsi tiap butir sebatas bukti yang sekolah punya. Anda menyalin teks akhirnya sendiri ke Sispena. Aplikasi ini tidak mengirim apa pun ke Sispena.")+
    akrNavAkr("penyusun-dka")+
    '<p class="ket">'+siap+" dari 14 butir diperiksa kepsek, "+draf+
    " draf, "+terhalang+" terhalang celah. Instrumen "+AKR_INSTRUMEN+
    ". DRAFT. Menulis DKA panjang lebih nyaman di komputer. Di HP Anda bisa membaca, menyisipkan rujukan, dan menyunting pendek.</p>"+
    '<p class="kunci">Redaksi indikator butir ini belum dikunci dari Panduan Penjelasan resmi. Draf boleh disusun, disimpan versinya, dan diperiksa kepsek. Salin final terkunci sampai redaksi resmi terkunci. Jangan mengutip bunyi indikator sebagai bunyi resmi di DKA.</p>'+
    (akrDkaPesan?'<p class="pesan ok" role="status">'+esc(akrDkaPesan)+"</p>":"")+
    '<div class="akr-dka-grid"><div class="akr-dka-pilih" role="group" aria-label="Pilih butir DKA">';
  var komp="";
  AKR_BUTIR.slice(0,14).forEach(function(x){
    if(x.komp!==komp){komp=x.komp;html+="<h4>"+esc(komp)+"</h4>"}
    html+='<button type="button" data-akr-dka-butir="'+x.n+'"'+
      (x.n===n?' class="utama" aria-current="true"':"")+">Butir "+x.n+": "+
      esc(x.nama)+"<br><small>"+esc(AKR_STATUS[akrStatusButir(d,x.n).kod].gloss)+
      " | "+esc(akrDkaStatusTampil(d,x.n))+"</small></button>";
  });
  html+='</div><div class="akr-dka-tulis"><section class="blok" data-akr-item-section="dka-draf">'+
    "<h3>Butir "+n+": "+esc(b.nama)+"</h3><p>"+akrStatusHTML(st.kod)+
    ' <span class="ket">Status DKA: '+esc(akrDkaStatusTampil(d,n))+
    ". Penanggung jawab butir: "+esc(d.penanggung[String(n)]||"belum diisi")+
    ".</span></p><p class=\"note\">"+esc(pita)+
    " Teks ini akan dicocokkan asesor dengan praktik dan jawaban orang saat visitasi.</p>"+
    (k.catatanKembali?'<p class="kunci">Catatan pengembalian kepsek: '+
      esc(k.catatanKembali)+"</p>":"")+
    '<p id="akrDkaHitung" class="akr-hitung" role="status"></p>'+
    '<p class="ket" id="akrDkaSimpanOtomatis">Draf tersimpan otomatis di perangkat ini saat Anda mengetik.</p>';
  AKR_RUAS.forEach(function(r){
    html+='<label class="akr-ruas">'+r[1]+'<span class="ket"> '+esc(r[2])+
      '</span><textarea data-akr-ruas="'+r[0]+'" rows="4" aria-label="Ruas '+
      r[1]+' DKA butir '+n+'">'+esc(k.ruas[r[0]]||"")+"</textarea></label>";
    var refs=k.rujukan.filter(function(x){return (x.ruas||"rujukan")===r[0]});
    refs.forEach(function(x){
      html+='<p class="akr-keping">'+
        esc(akrRefTeks(d,x))+
        ' <button type="button" data-akr-lepas-ref="'+esc(x.artefakId)+
        '">Lepas rujukan ini dari DKA butir '+n+
        " (tautan Indeks tetap ada)</button></p>"});
  });
  if(st.kod==="HOLLOW"){
    html+='<fieldset class="akr-ruas"><legend>Rangka celah wajib butir '+n+
      '</legend><label>Rasional belum dilaksanakan<input data-akr-celah="rasional" value="'+
      esc(k.celah.rasional)+'"></label><label>Langkah terkecil<input data-akr-celah="langkah" value="'+
      esc(k.celah.langkah)+'"></label><label>Penanggung jawab<input data-akr-celah="penanggung" value="'+
      esc(k.celah.penanggung||d.penanggung[String(n)]||"")+
      '"></label><label>Mulai<input type="date" data-akr-celah="mulai" value="'+
      esc(k.celah.mulai)+'"></label><label>Target terdokumentasi<input type="date" data-akr-celah="target" value="'+
      esc(k.celah.target||d.tenggatButir[String(n)]||"")+'"></label></fieldset>';
  }
  if(st.kod==="CLAIMED"||st.kod==="BASI"||(st.kod==="EVIDENCED"&&!akrDkaAdaLangsung(d,n))){
    html+='<label class="akr-ruas">Penanda batas kekuatan kalimat'+
      '<span class="ket"> Wajib untuk status bukti ini. Kalimat ini ikut teks ekspor.</span>'+
      '<textarea data-akr-batas rows="3" aria-label="Penanda batas DKA butir '+n+'">'+
      esc(k.batas||"")+"</textarea></label>";
  }
  html+='<div class="aksi"><button type="button" id="akrDkaRangka">Isi rangka kosong sesuai status bukti butir '+n+
    '</button></div>';
  html+='<div id="akrDkaPeringatan"></div>';
  if(peringatan.length)html+='<div class="note"><h4>Peringatan kata</h4>'+
    peringatan.map(function(p){
      return "<p>Kata <b>"+esc(p.kata)+"</b> di ruas "+esc(p.ruas)+
        " belum tentu ditopang rujukan langsung. Persempit cakupannya, tambahkan rujukan, atau minta kepsek mengakuinya saat pemeriksaan."+
        (k.peringatanDiakui.indexOf(p.kunci)>=0?" Sudah diakui kepsek.":"")+"</p>"}).join("")+
    '<p class="ket">Daftar kata yang dipindai: '+AKR_KATA_PEMICU.join(", ")+
    ". Peringatan tidak mengubah teks dan tidak memblokir penulisan.</p></div>";
  html+='<div id="akrDkaPenghalang"></div>';
  if(penghalang.length)html+='<div class="kunci"><h4>Penghalang butir '+n+"</h4><ul>"+
    penghalang.map(function(p){return "<li>"+esc(p.teks)+"</li>"}).join("")+"</ul></div>";
  html+='<h4>Teks draf yang akan disalin kelak <span class="akr-status akr-klaim">DRAFT INTERNAL</span></h4>'+
    '<p class="ket">Pratinjau di bawah ini draf internal tim, bukan teks final. Label DRAFT INTERNAL tidak bisa dihilangkan dari unduhan draf selama salin final terkunci.</p>'+
    '<pre id="akrDkaPratinjau" class="akr-pratinjau"></pre>'+
    '<div class="aksi">'+
    '<button type="button" class="utama" id="akrDkaSimpanVersi">Simpan versi draf DKA butir '+n+"</button>"+
    '<button type="button" id="akrDkaMinta" '+(penghalang.length?"disabled":"")+
    ">Minta kepsek memeriksa DKA butir "+n+"</button>"+
    '<button type="button" id="akrDkaUnduh">Unduh draf DKA butir '+n+" untuk tim</button>"+
    '<button type="button" disabled title="Redaksi indikator belum terkunci">Salin teks DKA butir '+n+
    " untuk Sispena (terkunci: redaksi indikator belum terkunci)</button></div>"+
    '<p class="ket">Salin final dan ekspor gabungan 14 butir terkunci selama redaksi indikator belum dikunci dari Panduan Penjelasan resmi, jadi berkas gabungan tidak ikut paket ZIP. Draf per butir untuk tim bisa diunduh berlabel DRAFT INTERNAL bila teksnya tidak kosong, tidak lebih dari 1.000 karakter, dan tidak lagi memuat rangka kosong [..].</p>';
  html+='</section><section class="blok" data-akr-item-section="dka-pemeriksaan"><h3>Gerbang kesiapan salin final butir '+n+' (terkunci)</h3>'+
    '<p class="kunci">Salin final DKA butir '+n+' ke Sispena terkunci. Penghalang kerasnya redaksi indikator belum terkunci dari Panduan Penjelasan resmi, dan kunci itu tidak bisa dilewati dari aplikasi ini. Checklist di bawah hanya menunjukkan kesiapan lain; checklist siap semua pun tidak membuka salin final.</p><ul>'+
    akrDkaKesiapanFinal(d,n).map(function(x){
      return "<li><b>"+(x.ok?"Siap":"Belum siap")+"</b> — "+esc(x.label)+
        ". <span class=\"ket\">"+esc(x.catatan)+"</span></li>"}).join("")+
    '</ul><div class="aksi"><button type="button" id="akrDkaSalinChecklist">Salin checklist kesiapan salin final butir '+n+'</button>'+
    '<button type="button" disabled title="Redaksi indikator belum terkunci">Salin teks DKA final butir '+n+' untuk Sispena (terkunci)</button></div>'+
    '<p class="ket">Yang disalin tombol checklist hanya daftar kesiapan berlabel DRAFT INTERNAL, bukan teks DKA. Teks DKA final tidak disalin aplikasi ini.</p></section>';
  /* pemeriksaan kepsek */
  html+='<section class="blok" data-akr-item-section="dka-pemeriksaan"><h3>Pemeriksaan kepsek butir '+n+"</h3>"+
    (k.diperiksa?'<p class="ket">Pemeriksaan tercatat atas nama '+
      esc(k.diperiksa.nama)+", "+esc(akrTglTampil(String(k.diperiksa.kapan).slice(0,10)))+".</p>":"")+
    '<label>Nama pemeriksa<input id="akrDkaNamaPeriksa" value="'+
    esc((k.diperiksa&&k.diperiksa.nama)||"")+'"></label>'+
    peringatan.filter(function(p){
      return k.peringatanDiakui.indexOf(p.kunci)<0}).map(function(p){
      return '<label style="display:flex;gap:8px;align-items:center;min-height:44px">'+
        '<input type="checkbox" data-akr-ack="'+esc(p.kunci)+
        '" style="width:auto;min-height:44px"> Saya mengakui kata '+
        esc(p.kata)+" di ruas "+esc(p.ruas)+" apa adanya.</label>"}).join("")+
    '<label>Catatan pengembalian (wajib bila dikembalikan)<input id="akrDkaCatatanKembali"></label>'+
    '<div class="aksi"><button type="button" id="akrDkaCatatPeriksa" '+
    (penghalang.length?"disabled":"")+">Catat pemeriksaan DKA butir "+n+
    ' atas nama saya</button><button type="button" id="akrDkaKembalikan">'+
    "Kembalikan DKA butir "+n+" ke penulis dengan catatan</button></div>"+
    '<p class="ket">Catatan ini tersimpan di perangkat ini. Catatan ini bukan tanda tangan digital dan tidak dikirim ke mana pun.</p></section>';
  /* bukti kinerja lain */
  var lainArtefak=artefak.filter(function(a){return !akrDokKategoriArtefak(a)});
  html+='<section class="blok" data-akr-item-section="dka-rujukan"><h3>Identifikasi Bukti Kinerja Lain butir '+n+"</h3>"+
    '<p class="ket">Bukti yang disebut di sini tidak diunggah. Bukti ini ditunjukkan ke asesor saat visitasi. Bagian ini di luar hitungan 1.000 karakter dan diekspor terpisah.</p>'+
    (lainArtefak.length?lainArtefak.map(function(a){
      var hapus=k.buktiLainHapus.indexOf(a.id)>=0;
      return "<p>"+esc(akrLabelBukti(d,a))+": "+esc(a.nama)+", "+esc(akrTglTampil(a.tanggal))+
        ", "+esc(a.lokasi||"tempat simpan belum diisi")+
        (hapus?' <span class="ket">(dihapus dari daftar sebut)</span>':
        ' <button type="button" data-akr-lain-hapus="'+esc(a.id)+
        '">Hapus dari daftar sebut butir '+n+" (bukti tetap di Indeks)</button>")+"</p>"}).join("")
      :'<p class="ket">Belum ada bukti tertaut di luar 6 kategori unggahan.</p>')+
    '<form id="akrDkaLainForm" class="form"><label>Sebutan manual bukti lain<input name="sebutan" required></label>'+
    '<div><button type="submit">Tambah sebutan bukti lain butir '+n+"</button></div></form>"+
    (k.buktiLainManual.length?"<ul>"+k.buktiLainManual.map(function(x){
      return "<li>"+esc(x)+"</li>"}).join("")+"</ul>":"")+
    '<h4>Dokumen utama terkait butir '+n+'</h4>'+
    '<p class="ket">Artefak kategori dokumen utama di bawah ini diunggah terpisah oleh sekolah ke Sispena, jadi tidak masuk daftar sebut bukti kinerja lain. Daftar ini ditampilkan supaya tidak hilang diam-diam.</p>'+
    (akrDkaDokumenUtamaTerkait(d,n).length?"<ul>"+
      akrDkaDokumenUtamaTerkait(d,n).map(function(x){
        return "<li>"+esc(x)+"</li>"}).join("")+"</ul>"
      :'<p class="ket">Belum ada artefak kategori dokumen utama tertaut ke butir ini.</p>')+
    "</section>";
  /* riwayat */
  html+='<section class="blok" data-akr-item-section="dka-riwayat"><h3>Riwayat versi DKA butir '+n+"</h3>"+
    (k.versi.length?k.versi.slice().reverse().map(function(v){
      return '<p>Versi '+v.nomor+", "+esc(akrTglTampil(String(v.kapan).slice(0,10)))+
        ", "+esc(v.oleh)+", "+v.karakter+" karakter, status DKA "+
        esc(v.statusDka)+", status bukti "+esc(v.statusBukti)+". "+
        '<button type="button" data-akr-lihat-versi="'+v.nomor+'">Lihat versi '+v.nomor+"</button> "+
        '<button type="button" data-akr-banding-versi="'+v.nomor+'">Bandingkan versi '+v.nomor+" dengan teks sekarang</button> "+
        '<button type="button" data-akr-pulih-versi="'+v.nomor+'">Pulihkan versi '+v.nomor+" sebagai draf baru butir "+n+"</button></p>"}).join("")
      :'<p class="ket">Belum ada versi tersimpan. Simpan versi membuat potret tetap yang tidak bisa diubah atau dihapus dari layar ini.</p>')+
    (akrDkaLihatVersi!=null?'<pre class="akr-pratinjau">'+
      esc((k.versi.filter(function(v){return v.nomor===akrDkaLihatVersi})[0]||{}).teks||"")+"</pre>":"")+
    (akrDkaBanding!=null?'<div class="note">'+akrDkaBandingHtml(d,n,akrDkaBanding)+"</div>":"")+
    (akrDkaPulih!=null?'<div class="kunci"><p>Pulihkan versi '+akrDkaPulih+
      " sebagai draf baru butir "+n+"? Teks sekarang akan tersimpan sebagai versi sebelum pulihkan. Versi lama tetap utuh.</p>"+
      '<button type="button" id="akrDkaPulihYa">Ya, pulihkan versi '+akrDkaPulih+" sebagai draf baru</button> "+
      '<button type="button" id="akrDkaPulihBatal">Batal pulihkan</button></div>':"")+
    (k.peristiwa.length?"<h4>Peristiwa</h4><ul>"+k.peristiwa.slice().reverse()
      .map(function(p){return "<li>"+esc(akrTglTampil(String(p.kapan).slice(0,10)))+
        ": "+esc(p.teks)+"</li>"}).join("")+"</ul>":"")+"</section>";
  html+='</div><aside class="akr-dka-ref"><section class="blok" data-akr-item-section="dka-rujukan">'+
    "<h3>Bukti tertaut butir "+n+"</h3>"+
    (artefak.length?artefak.map(function(a){
      var t=akrTautan(a,n),over=(a.tautan||[]).length>=8;
      var sudah=k.rujukan.some(function(r){return r.artefakId===a.id});
      return '<div class="akr-ref-kartu"><p><b>'+esc(akrLabelBukti(d,a))+": "+esc(a.nama)+
        "</b><br>"+esc(akrTglTampil(a.tanggal))+" | kaitan "+esc(t?t.kekuatan:"")+
        " | "+esc(a.lokasi||"tempat simpan belum diisi")+
        (over?'<br><span class="akr-status akr-basi">perlu diperiksa: bukti ini ditautkan ke '+
          (a.tautan||[]).length+" butir</span>":"")+"</p>"+
        '<label>Bagian dokumen yang ditunjuk<input data-akr-bagian="'+esc(a.id)+
        '" value="'+esc((t&&t.bagian)||"")+
        '" placeholder="Bab [nomor], tabel [nomor], halaman [nomor]"></label>'+
        '<div class="aksi"><button type="button" data-akr-simpan-bagian="'+esc(a.id)+
        '">Simpan bagian dokumen ini</button>'+
        (sudah?'<span class="ket">Sudah disisipkan.</span>':
        '<button type="button" data-akr-sisip="'+esc(a.id)+
        '">Sisipkan rujukan bukti ini ke ruas Rujukan</button>')+
        "</div></div>"}).join("")
      :'<p class="ket">Belum ada artefak tertaut ke butir '+n+' di Indeks Bukti.</p>'+
        '<button type="button" class="btn" data-akr-buka-tool="pemetaan-bukti" data-akr-butir="'+n+'">Petakan bukti butir '+n+" di Pemetaan</button>")+
    "</section></aside></div>";
  el.innerHTML=html;akrDkaPesan="";
  akrDkaPerbaruiHitung(n);
  function segarkan(){gambarAkreditasiDka()}
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-dka-butir]"),
    function(btn){btn.addEventListener("click",function(){
      akrDkaSimpanOtomatis(n);akrDkaButirAktif=Number(btn.getAttribute("data-akr-dka-butir"));
      akrDkaLihatVersi=akrDkaBanding=akrDkaPulih=null;segarkan()})});
  Array.prototype.forEach.call(el.querySelectorAll(
    "[data-akr-ruas],[data-akr-celah],[data-akr-batas]"),function(inp){
    inp.addEventListener("input",function(){akrDkaPerbaruiHitung(n)})});
  $("akrDkaRangka").addEventListener("click",function(){
    var dd=akrDkaSimpanOtomatis(n),kk=akrDka(dd,n),r=akrDkaRangka(st.kod);
    ["konteks","strategi","proses","hasil"].forEach(function(f){
      if(r[f]&&!String(kk.ruas[f]).trim())kk.ruas[f]=r[f]});
    if(r.batas&&!String(kk.batas).trim())kk.batas=r.batas;
    akrDkaTulis(dd,n,kk);akrSimpan(dd);segarkan()});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-sisip]"),
    function(btn){btn.addEventListener("click",function(){
      var dd=akrDkaSimpanOtomatis(n),kk=akrDka(dd,n),id=btn.getAttribute("data-akr-sisip");
      if(!kk.rujukan.some(function(r){return r.artefakId===id}))
        kk.rujukan.push({artefakId:id,ruas:"rujukan"});
      if(kk.status==="diperiksa"||kk.status==="diminta"){
        kk.peristiwa.push({kapan:new Date().toISOString(),
          teks:"Status turun ke Draf karena rujukan ditambah sesudah pemeriksaan atau permintaan pemeriksaan."});
        kk.status="draf";kk.diminta=null}
      akrDkaTulis(dd,n,kk);akrSimpan(dd);segarkan()})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-lepas-ref]"),
    function(btn){btn.addEventListener("click",function(){
      var dd=akrDkaSimpanOtomatis(n),kk=akrDka(dd,n),id=btn.getAttribute("data-akr-lepas-ref");
      kk.rujukan=kk.rujukan.filter(function(r){return r.artefakId!==id});
      akrDkaTulis(dd,n,kk);akrSimpan(dd);
      akrDkaPesan="Rujukan dilepas dari DKA butir "+n+". Tautan di Indeks Bukti tetap ada.";
      segarkan()})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-simpan-bagian]"),
    function(btn){btn.addEventListener("click",function(){
      var id=btn.getAttribute("data-akr-simpan-bagian");
      var inp=el.querySelector('[data-akr-bagian="'+id+'"]');
      var dd=akrDkaSimpanOtomatis(n),a=akrArtefakId(dd,id),t=akrTautan(a,n);
      if(t)t.bagian=inp.value.trim();
      akrSimpan(dd);akrDkaPesan="Bagian dokumen tersimpan: "+(inp.value.trim()||"belum ditunjuk")+".";
      segarkan()})});
  function simpanVersi(dd,oleh){
    var kk=akrDka(dd,n),teks=akrDkaTeks(dd,n);
    var nomor=kk.versi.length?Math.max.apply(null,kk.versi.map(function(v){return v.nomor}))+1:1;
    kk.versi.push({nomor:nomor,kapan:new Date().toISOString(),oleh:oleh,
      karakter:teks.length,statusDka:akrDkaStatusTampil(dd,n),
      statusBukti:AKR_STATUS[akrStatusButir(dd,n).kod].gloss,teks:teks,
      ruas:JSON.parse(JSON.stringify(kk.ruas)),celah:JSON.parse(JSON.stringify(kk.celah)),
      batas:kk.batas,rujukan:JSON.parse(JSON.stringify(kk.rujukan)),
      peringatanDiakui:kk.peringatanDiakui.slice()});
    kk.snapshot=akrDkaSnapshot(dd,n);
    akrDkaTulis(dd,n,kk);akrSimpan(dd);return nomor;
  }
  $("akrDkaSimpanVersi").addEventListener("click",function(){
    var dd=akrDkaSimpanOtomatis(n),teks=akrDkaTeks(dd,n);
    if(teks.length>1000){akrDkaPesan="Versi tidak disimpan: teks "+teks.length+
      " karakter, lebih dari batas 1.000. Pendekkan dulu, teks tidak dipotong otomatis.";
      segarkan();return}
    if(!teks.trim()){akrDkaPesan="Versi tidak disimpan: DKA butir "+n+" belum ditulis.";segarkan();return}
    if(/\[|\]/.test(teks)){akrDkaPesan="Versi tidak disimpan: DKA butir "+n+" masih memuat rangka kosong [..]. Ganti kurung sikunya dengan isi sekolah Anda.";segarkan();return}
    var nomor=simpanVersi(dd,profilBersama().namaPengguna||"Pengguna perangkat ini");
    akrDkaPesan="Versi "+nomor+" DKA butir "+n+" tersimpan, "+teks.length+
      " karakter, "+akrDka(dd,n).rujukan.length+" rujukan.";
    segarkan()});
  $("akrDkaMinta").addEventListener("click",function(){
    var dd=akrDkaSimpanOtomatis(n);
    if(akrDkaPenghalang(dd,n).length){segarkan();return}
    var kk=akrDka(dd,n);kk.status="diminta";
    kk.diminta={kapan:new Date().toISOString(),
      oleh:profilBersama().namaPengguna||"Pengguna perangkat ini"};
    kk.catatanKembali="";akrDkaTulis(dd,n,kk);akrSimpan(dd);
    akrDkaPesan="DKA butir "+n+" diminta diperiksa kepsek.";
    segarkan()});
  $("akrDkaUnduh").addEventListener("click",function(){
    var dd=akrDkaSimpanOtomatis(n);
    var sebab=akrDkaGateEkspor(dd,n);
    if(sebab.length){
      akrDkaPesan="Unduh ditolak. "+sebab.join(" ");
      segarkan();return;}
    unduhTeks("draf-dka-butir-"+n+".txt",akrDkaEksporDraf(dd,n));
    akrDkaPesan="Draf DKA butir "+n+" terunduh berlabel DRAFT INTERNAL dan redaksi indikator belum terkunci.";
    segarkan()});
  var btnChecklist=$("akrDkaSalinChecklist");
  if(btnChecklist)btnChecklist.addEventListener("click",async function(){
    var dd=akrDkaSimpanOtomatis(n),teksCheck=akrDkaChecklistTeks(dd,n);
    try{await navigator.clipboard.writeText(teksCheck);
      akrDkaPesan="Checklist kesiapan salin final butir "+n+" tersalin berlabel DRAFT INTERNAL. Teks DKA final tidak ikut tersalin dan salin final tetap terkunci.";
    }catch(e){unduhTeks("checklist-kesiapan-dka-butir-"+n+".txt",teksCheck);
      akrDkaPesan="Browser menolak menyalin otomatis, checklist kesiapan butir "+n+" diunduh sebagai berkas teks berlabel DRAFT INTERNAL.";}
    segarkan()});
  $("akrDkaCatatPeriksa").addEventListener("click",function(){
    var nama=$("akrDkaNamaPeriksa").value.trim();
    if(!nama){akrDkaPesan="Isi nama pemeriksa dulu. Nama itu catatan pemeriksaan di perangkat ini.";segarkan();return}
    var dd=akrDkaSimpanOtomatis(n);
    if(akrDkaPenghalang(dd,n).length){segarkan();return}
    var kk=akrDka(dd,n);
    var belumAck=akrDkaPeringatan(dd,n).filter(function(p){
      return kk.peringatanDiakui.indexOf(p.kunci)<0&&
        !el.querySelector('[data-akr-ack="'+p.kunci+'"]:checked')});
    if(belumAck.length){akrDkaPesan="Peringatan kata belum ditanggapi: "+
      belumAck.map(function(p){return p.kata+" di ruas "+p.ruas}).join(", ")+
      ". Sunting teksnya atau akui satu per satu saat pemeriksaan.";segarkan();return}
    Array.prototype.forEach.call(el.querySelectorAll("[data-akr-ack]:checked"),
      function(c){if(kk.peringatanDiakui.indexOf(c.getAttribute("data-akr-ack"))<0)
        kk.peringatanDiakui.push(c.getAttribute("data-akr-ack"))});
    kk.status="diperiksa";kk.diperiksa={nama:nama,kapan:new Date().toISOString()};
    kk.diminta=null;kk.catatanKembali="";
    akrDkaTulis(dd,n,kk);akrSimpan(dd);
    simpanVersi(akrData(),nama);
    akrDkaPesan="Pemeriksaan DKA butir "+n+" tercatat atas nama "+nama+".";
    segarkan()});
  $("akrDkaKembalikan").addEventListener("click",function(){
    var catatan=$("akrDkaCatatanKembali").value.trim();
    if(!catatan){akrDkaPesan="Isi catatan pengembalian dulu supaya penulis tahu yang diperbaiki.";segarkan();return}
    var dd=akrDkaSimpanOtomatis(n),kk=akrDka(dd,n);
    kk.status="draf";kk.diminta=null;kk.catatanKembali=catatan;
    kk.peristiwa.push({kapan:new Date().toISOString(),
      teks:"DKA dikembalikan ke penulis dengan catatan: "+catatan});
    akrDkaTulis(dd,n,kk);akrSimpan(dd);segarkan()});
  var lainForm=$("akrDkaLainForm");
  if(lainForm)lainForm.addEventListener("submit",function(e){
    e.preventDefault();
    var dd=akrDkaSimpanOtomatis(n),kk=akrDka(dd,n);
    kk.buktiLainManual.push(e.target.sebutan.value.trim());
    akrDkaTulis(dd,n,kk);akrSimpan(dd);segarkan()});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-lain-hapus]"),
    function(btn){btn.addEventListener("click",function(){
      var dd=akrDkaSimpanOtomatis(n),kk=akrDka(dd,n);
      kk.buktiLainHapus.push(btn.getAttribute("data-akr-lain-hapus"));
      akrDkaTulis(dd,n,kk);akrSimpan(dd);segarkan()})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-lihat-versi]"),
    function(btn){btn.addEventListener("click",function(){
      akrDkaLihatVersi=Number(btn.getAttribute("data-akr-lihat-versi"));segarkan()})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-banding-versi]"),
    function(btn){btn.addEventListener("click",function(){
      akrDkaBanding=Number(btn.getAttribute("data-akr-banding-versi"));segarkan()})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-pulih-versi]"),
    function(btn){btn.addEventListener("click",function(){
      akrDkaPulih=Number(btn.getAttribute("data-akr-pulih-versi"));segarkan()})});
  var pulihYa=$("akrDkaPulihYa");
  if(pulihYa)pulihYa.addEventListener("click",function(){
    var dd=akrDkaSimpanOtomatis(n);
    if(akrDkaTeks(dd,n).trim())simpanVersi(dd,
      profilBersama().namaPengguna||"Pengguna perangkat ini");
    dd=akrData();var kk=akrDka(dd,n);
    var v=kk.versi.filter(function(x){return x.nomor===akrDkaPulih})[0];
    if(v){kk.ruas=JSON.parse(JSON.stringify(v.ruas||kk.ruas));
      kk.celah=JSON.parse(JSON.stringify(v.celah||kk.celah));
      kk.batas=v.batas||"";kk.rujukan=JSON.parse(JSON.stringify(v.rujukan||[]));
      kk.status="draf";kk.diminta=null;
      kk.peristiwa.push({kapan:new Date().toISOString(),
        teks:"Versi "+v.nomor+" dipulihkan sebagai draf baru."});
      akrDkaTulis(dd,n,kk);akrSimpan(dd)}
    akrDkaPesan="Versi "+akrDkaPulih+" dipulihkan sebagai draf baru butir "+n+".";
    akrDkaPulih=null;segarkan()});
  var pulihBatal=$("akrDkaPulihBatal");
  if(pulihBatal)pulihBatal.addEventListener("click",function(){
    akrDkaPulih=null;segarkan()});
}
function akrDkaBandingHtml(d,n,nomor){
  var k=akrDka(d,n);
  var v=k.versi.filter(function(x){return x.nomor===nomor})[0];
  if(!v)return "Versi tidak ditemukan.";
  function kata(t){return String(t||"").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)}
  var lama=kata(v.teks),kini=kata(akrDkaTeks(d,n));
  var tambah=kini.filter(function(w){return lama.indexOf(w)<0});
  var hilang=lama.filter(function(w){return kini.indexOf(w)<0});
  function unik(a){return a.filter(function(w,i){return a.indexOf(w)===i}).slice(0,40)}
  function namaRef(id){var a=akrArtefakId(d,id);
    return a?akrLabelBukti(d,a)+": "+a.nama:"bukti yang sudah dihapus"}
  var refLama=(v.rujukan||[]).map(function(r){return r.artefakId});
  var refKini=k.rujukan.map(function(r){return r.artefakId});
  return "<h4>Beda versi "+nomor+" dengan teks sekarang</h4>"+
    "<p>Kata baru: "+esc(unik(tambah).join(", ")||"tidak ada")+
    ". Kata hilang: "+esc(unik(hilang).join(", ")||"tidak ada")+".</p>"+
    "<p>Rujukan ditambah: "+esc(refKini.filter(function(id){
      return refLama.indexOf(id)<0}).map(namaRef).join(", ")||"tidak ada")+
    ". Rujukan dilepas: "+esc(refLama.filter(function(id){
      return refKini.indexOf(id)<0}).map(namaRef).join(", ")||"tidak ada")+".</p>";
}
/* ---------- Dokumen Utama: 6 kategori unggahan + RKJM pendukung ---------- */
var AKR_DOK=[
 {id:"ksp",nama:"KSP (Kurikulum Satuan Pendidikan)",sifat:"Inti",butir:[9,6],
  pola:/\bksp\b|kurikulum satuan/i,draf:true},
 {id:"rkt",nama:"RKT (Rencana Kerja Tahunan)",sifat:"Inti",butir:[6,5],
  pola:/^RKT\b|rencana kerja tahunan/i},
 {id:"rkas",nama:"RKAS",sifat:"Inti",butir:[7],
  pola:/\brkas\b|bku\/spj dana bos/i},
 {id:"kalender",nama:"Kalender akademik",sifat:"Inti",butir:[9,6],
  pola:/kalender akademik/i,draf:true},
 {id:"perencanaan",nama:"Contoh perencanaan pembelajaran",sifat:"Pelengkap",
  butir:[3],pola:/modul ajar|program tahunan dan semester/i},
 {id:"foto",nama:"Foto/video lingkungan belajar",sifat:"Pelengkap",
  butir:[10,11,12,13,14],pola:/foto|video/i},
 {id:"rkjm",nama:"RKJM",sifat:"Pendukung, bukan unggahan wajib",butir:[6,9],
  pola:/\brkjm\b/i,pendukung:true}
];
function akrDokKategoriArtefak(a){
  for(var i=0;i<AKR_DOK.length;i++)
    if(!AKR_DOK[i].pendukung&&AKR_DOK[i].pola.test(a.nama||""))
      return AKR_DOK[i].id;
  return null;
}
function akrDokRecord(d,id){return akrObj(akrObj(d.dokumen)[id])}
function akrDokStatus(d,kat){
  var r=akrDokRecord(d,kat.id);
  var panen=d.artefak.filter(function(a){return kat.pola.test(a.nama||"")});
  var manual=akrObj(r.manual);
  var adaManual=!!String(manual.nama||"").trim();
  var draf=!!r.drafKerangka&&!akrObj(r.pengesahan).tanggal;
  var kandidat=panen.map(function(a){return{nama:a.nama,tanggal:a.tanggal,
    lokasi:a.lokasi,owner:a.owner,sumber:"Ditarik dari alat "+(a.sumber||""),
    artefakId:a.id}});
  if(adaManual)kandidat.push({nama:manual.nama,tanggal:manual.tanggal,
    lokasi:manual.lokasi,owner:manual.owner,
    sumber:draf?"Draf kerangka dicatat manual":"Ditambah manual"});
  var lengkap=kandidat.filter(function(x){
    return x.nama&&akrTanggalValid(x.tanggal)&&String(x.lokasi||"").trim()});
  var kod;
  if(draf)kod="CLAIMED";
  else if(lengkap.some(function(x){return akrSegar(x.tanggal)}))kod="EVIDENCED";
  else if(lengkap.length)kod="BASI";
  else if(kandidat.length||r.klaim)kod="CLAIMED";
  else kod="HOLLOW";
  return{kod:kod,kandidat:kandidat,panen:panen,manual:manual,draf:draf,
    record:r};
}
function akrDokRingkasan(d){
  var ada=0;
  AKR_DOK.filter(function(k){return !k.pendukung}).forEach(function(k){
    if(akrDokStatus(d,k).kod==="EVIDENCED")ada++});
  return{ada:ada,total:6};
}
function akrKerangkaIsi(d,kat){
  /* r21 AKR-21: kerangka draf KSP / kalender akademik disusun dari
     data sekolah yang sudah tercatat (identitas, artefak terkait,
     tenggat, tanggal visitasi, catatan kerangka). Bagian yang belum
     ada datanya dinyatakan belum diisi, tidak dikarang. Hasilnya
     draf kerangka belum disahkan, bukan dokumen resmi. */
  var sek=(typeof state!=="undefined"&&state.sekolah)?state.sekolah:{};
  var r=akrDokRecord(d,kat.id),kr=akrObj(r.kerangka);
  var tahun=kr.tahunAjaran||"tahun ajaran belum diisi";
  var catatan=String(kr.catatan||"").trim();
  var modul=d.artefak.filter(function(a){return /modul ajar/i.test(a.nama||"")});
  var terkait=AKR_DOK.filter(function(k){return k.id!==kat.id}).map(function(k){
    var m=akrObj(akrDokRecord(d,k.id).manual);
    return k.nama+": "+(m.nama?m.nama+", tersimpan di "+
      (m.lokasi||"tempat simpan belum diisi"):"belum dicatat")});
  var v=akrVisitasi(d);
  if(kat.id==="ksp"){
    return [
     ["Identitas satuan pendidikan",
      "Nama sekolah: "+(profilBersama().sekolah||sek.nama||"belum diisi")+
      ". Alamat: "+(sek.alamat||"belum diisi")+
      ". Kepala sekolah: "+(sek.kepsek||"belum diisi")+
      ". Tahun ajaran: "+tahun+"."],
     ["Bab 1 Karakteristik satuan pendidikan",
      catatan||"Belum diisi. Tulis karakteristik peserta didik, pendidik dan tenaga kependidikan, sarana, dan konteks lingkungan sekolah dari data sekolah sendiri."],
     ["Bab 2 Visi, misi, dan tujuan",
      "Belum diisi dari aplikasi ini. Salin visi, misi, dan tujuan resmi sekolah yang sudah ditetapkan, jangan mengarang rumusan baru di draf ini."],
     ["Bab 3 Pengorganisasian pembelajaran",
      "Intrakurikuler, kokurikuler, dan ekstrakurikuler diatur sekolah mengikuti struktur kurikulum yang berlaku. Kalender akademik sekolah menjadi lampiran dan mengikuti kalender dinas pendidikan setempat. Mekanisme kenaikan kelas dan kelulusan ditulis sekolah sesuai peraturan akademiknya."],
     ["Bab 4 Perencanaan pembelajaran",
      modul.length?modul.length+" modul ajar tercatat di Indeks Bukti: "+
        modul.map(function(a){return a.nama}).join("; ")+"."
        :"Belum ada modul ajar tercatat di Indeks Bukti. Contoh perencanaan pembelajaran dicatat di kategori dokumen utama tersendiri."],
     ["Bab 5 Evaluasi, pendampingan, dan pengembangan profesional",
      "Evaluasi pelaksanaan kurikulum, pendampingan guru, dan pengembangan profesional dicatat sekolah dari program dan catatan supervisi yang ada. Bagian ini belum diisi otomatis."],
     ["Lampiran dokumen terkait",terkait.join(". ")+"."],
     ["Lembar pengesahan",
      "Draf kerangka ini belum disahkan. Pengesahan final mengikuti tata cara sekolah dan pihak berwenang setempat; tanggal, penandatangan, dan tempat simpan berkas final dicatat di catatan kategori ini."]
    ];
  }
  var bulan=["Juli","Agustus","September","Oktober","November","Desember",
    "Januari","Februari","Maret","April","Mei","Juni"];
  var peristiwa=[];
  if(d.tenggat)peristiwa.push("Tenggat akreditasi "+akrTglTampil(d.tenggat));
  if(v.tanggal1)peristiwa.push("Visitasi hari 1 "+akrTglTampil(v.tanggal1));
  if(v.tanggal2)peristiwa.push("Visitasi hari 2 "+akrTglTampil(v.tanggal2));
  AKR_DOK.forEach(function(k){
    var rr=akrDokRecord(d,k.id);
    if(rr.target)peristiwa.push("Target "+k.nama+" "+akrTglTampil(rr.target));});
  return [
   ["Identitas dan tahun ajaran",
    "Sekolah: "+(profilBersama().sekolah||sek.nama||"belum diisi")+
    ". Tahun ajaran: "+tahun+
    ". Kalender akademik sekolah mengikuti kalender dinas pendidikan setempat; hari libur dan hari efektif tidak dikarang aplikasi ini."],
   ["Catatan kerangka sekolah",
    catatan||"Belum diisi. Tulis awal dan akhir semester, masa pengenalan lingkungan sekolah, dan kegiatan pokok sekolah dari kalender dinas."],
   ["Susunan bulan tahun ajaran",
    bulan.map(function(b){return b+": kegiatan dan hari efektif diisi sekolah"}).join("; ")+"."],
   ["Tanggal penting yang sudah tercatat di aplikasi",
    peristiwa.length?peristiwa.join(". ")+"."
      :"Belum ada tenggat akreditasi, tanggal visitasi, atau target dokumen tercatat."],
   ["Lampiran dokumen terkait",terkait.join(". ")+"."],
   ["Lembar pengesahan",
    "Draf kerangka ini belum disahkan. Kalender final ditetapkan sekolah mengikuti kalender dinas; tanggal pengesahan dan tempat simpan berkas final dicatat di catatan kategori ini."]
  ];
}
function akrKerangkaTeks(d,kat){
  return akrBungkusTeks("DRAFT INTERNAL - DRAF KERANGKA "+kat.nama.toUpperCase()+
    "\nDraf kerangka belum disahkan, bukan dokumen resmi. Format final "+
    "mengikuti contoh resmi sekolah dan pengesahan kepala sekolah.\n"+
    "Instrumen "+AKR_INSTRUMEN+". Disusun "+akrTglTampil(akrHariIni())+
    " dari data sekolah yang tercatat di aplikasi.\n\n"+
    akrKerangkaIsi(d,kat).map(function(x,i){
      return (i+1)+". "+x[0]+"\n"+x[1]}).join("\n\n")+
    "\n\nDokumen ini alat bantu persiapan bukti DewantoroLABS, bukan "+
    "produk resmi BSANP dan tidak menjamin hasil akreditasi. Unggah ke "+
    "Sispena dilakukan sekolah sendiri sesudah dokumen final disahkan.\n");
}
function akrKerangkaCatat(d,kat){
  /* Idempoten: hanya mengisi kolom kosong, tidak menimpa catatan,
     pengesahan, atau unggahan yang sudah ada. */
  d.dokumen=akrObj(d.dokumen);
  var r=akrObj(d.dokumen[kat.id]),m=akrObj(r.manual),kr=akrObj(r.kerangka);
  if(!String(m.nama||"").trim())
    m.nama="Draf kerangka "+kat.nama+(kr.tahunAjaran?" "+kr.tahunAjaran:"");
  if(!String(m.tanggal||"").trim())m.tanggal=akrHariIni();
  if(!String(m.owner||"").trim())m.owner=r.penanggung||"";
  r.manual=m;r.drafKerangka=true;d.dokumen[kat.id]=r;
  return d;
}
function gambarAkreditasiDokumen(){
  var el=akrEl();if(!el)return;
  if(!akrTerbuka()){el.innerHTML="";return}
  var d=akrData(),ringkas=akrDokRingkasan(d);
  /* Tombol utama mengikuti penghalang terbesar rancangan tahap 3:
     inti kosong, inti lama, iklim kosong, pelengkap kosong atau lama,
     iklim diklaim atau lama, kategori diklaim, lalu Visitasi. */
  var calon=[];
  AKR_DOK.filter(function(k){return !k.pendukung}).forEach(function(k,i){
    var s=akrDokStatus(d,k);
    var risiko=k.sifat==="Inti"&&s.kod==="HOLLOW"?0:
      k.sifat==="Inti"&&s.kod==="BASI"?1:
      k.sifat!=="Inti"&&(s.kod==="HOLLOW"||s.kod==="BASI")?3:
      s.kod==="CLAIMED"?5:9;
    if(risiko<9)calon.push({risiko:risiko,urut:i,jenis:"dok",k:k,s:s,
      label:(s.kod==="BASI"?"Perbarui ":"Siapkan ")+k.nama})});
  [10,11,12,13,14].forEach(function(n){
    var s=akrStatusButir(d,n);
    var risiko=s.kod==="HOLLOW"?2:(s.kod==="CLAIMED"||s.kod==="BASI")?4:9;
    if(risiko<9)calon.push({risiko:risiko,urut:n,jenis:"iklim",n:n,s:s,
      label:s.kod==="HOLLOW"?"Kerjakan butir "+n+": "+akrButir(n).nama
        :"Tunjukkan bukti pelaksanaan butir "+n})});
  calon.sort(function(a,b){return a.risiko-b.risiko||a.urut-b.urut});
  var halangan=calon[0];
  var iklimAda=[10,11,12,13,14].filter(function(n){
    return akrStatusButir(d,n).kod==="EVIDENCED"}).length;
  var html=akrKepala("Dokumen Utama dan Iklim",
    ringkas.ada+" dari 6 kategori unggahan ada buktinya. Iklim butir 10 sampai 14: "+iklimAda+" dari 5 butir ada buktinya. Diunggah ke Sispena oleh sekolah sendiri: 6 kategori (5 dokumen + 1 foto/video). Ditunjukkan dan diobservasi saat visitasi: butir 10 sampai 14.")+
    akrNavAkr("dokumen-utama-iklim")+
    (akrDokPesan?'<p class="pesan ok" role="status">'+esc(akrDokPesan)+"</p>":"")+
    '<div class="aksi" style="margin:0 0 14px" data-akr-item-section="'+(halangan&&halangan.jenis==="iklim"?"dokumen-iklim":"dokumen-sispena")+'">'+
    (halangan?(halangan.jenis==="dok"
      ?'<button type="button" class="utama" data-akr-dok-buka="'+
        halangan.k.id+'">'+esc(halangan.label)+"</button>"
      :'<button type="button" class="utama" data-akr-buka-tool="dokumen-utama-iklim" data-akr-item="dokumen-iklim">'+esc(halangan.label)+"</button>")
      :'<button type="button" class="btn utama" data-akr-buka-tool="ekspor-paket-akreditasi" data-akr-item="ekspor-tinjau">Tinjau paket bukti untuk diekspor</button>')+
    "</div>"+
    '<section class="blok" data-akr-item-section="dokumen-sispena"><h3>Dokumen yang diunggah ke Sispena</h3>'+
    '<p class="ket">Unggah dilakukan sekolah sendiri di Sispena. Cek batas ukuran dan format berkas di Sispena saat mengunggah, batasnya bisa berubah. Aplikasi ini tidak mengunggah dokumen untuk Anda.</p>';
  AKR_DOK.forEach(function(kat){
    var s=akrDokStatus(d,kat),r=s.record;
    var unggah=akrObj(r.unggah);
    html+='<div class="akr-dok-baris"><p><b>'+esc(kat.nama)+'</b> '+
      '<span class="tag paket">'+esc(kat.sifat)+"</span> "+
      akrStatusHTML(s.kod)+
      (s.draf?' <span class="akr-status akr-klaim">Draf kerangka, belum disahkan</span>':"")+
      "<br>"+(s.kandidat.length?s.kandidat.map(function(x){
        return esc(x.nama)+", "+esc(akrTglTampil(x.tanggal))+", "+
          esc(x.lokasi||"tempat simpan belum diisi")+" ("+esc(x.sumber)+")"
      }).join("<br>"):'<span class="ket">Belum ada artefak tercatat untuk kategori ini.</span>')+
      '<br><span class="ket">Penanggung jawab: '+esc(r.penanggung||"belum diisi")+
      ". Target: "+esc(r.target?akrTglTampil(r.target):"belum diisi")+
      ". Butir terkait: "+kat.butir.map(function(n){
        return '<button type="button" class="akr-tautan-butir" data-akr-buka-tool="pemetaan-bukti" data-akr-butir="'+n+'">butir '+n+"</button>"}).join(", ")+
      ". "+(unggah.tanggal?"Diunggah ke Sispena "+akrTglTampil(unggah.tanggal)+
        " oleh "+esc(unggah.oleh||"sekolah")+", dicatat manual."
        :"Belum dicatat diunggah.")+"</span></p>"+
      '<button type="button" data-akr-dok-buka="'+kat.id+'" aria-expanded="'+
      (akrDokBuka===kat.id)+'">'+(akrDokBuka===kat.id?"Tutup":"Buka")+
      " catatan "+esc(kat.nama)+"</button></div>";
    if(akrDokBuka===kat.id){
      var m=s.manual,pengesahan=akrObj(r.pengesahan);
      html+='<form class="form akr-dok-form" data-akr-dok-form="'+kat.id+'">'+
        (kat.id==="foto"?'<p class="kunci lebar">Periksa foto dan video sebelum diunggah: hindari nama siswa, papan nama kelas berisi nama, dan dokumen yang terbaca di latar. Berkasnya tidak ditelan aplikasi ini, yang dicatat hanya keterangan dan tempat simpannya.</p>':"")+
        (kat.draf?'<p class="kunci lebar">Draf kerangka '+esc(kat.nama)+
          " bisa disusun aplikasi dari data sekolah yang tercatat: identitas sekolah, artefak terkait, tenggat, dan catatan kerangka di bawah. Bagian yang belum ada datanya dinyatakan belum diisi. Format final mengikuti contoh resmi sekolah Anda dan pengesahan kepala sekolah. Draf ini belum dokumen resmi dan statusnya paling tinggi Baru diklaim sampai pengesahan dicatat.</p>":"")+
        '<label>Nama dokumen<input name="nama" value="'+esc(m.nama||"")+'"></label>'+
        '<label>Tanggal dokumen<input type="date" name="tanggal" value="'+esc(m.tanggal||"")+'"></label>'+
        '<label>Penanggung jawab dokumen<input name="owner" value="'+esc(m.owner||"")+'"></label>'+
        '<label>Tempat simpan berkas<input name="lokasi" value="'+esc(m.lokasi||"")+'"></label>'+
        '<label>Penanggung jawab kategori<input name="penanggung" value="'+esc(r.penanggung||"")+'"></label>'+
        '<label>Target selesai<input type="date" name="target" value="'+esc(r.target||"")+'"></label>'+
        (kat.draf?'<label>Tahun ajaran kerangka<input name="kerangkaTahun" value="'+
          esc(akrObj(r.kerangka).tahunAjaran||"")+'" placeholder="2026/2027"></label>'+
          '<label class="lebar">Catatan kerangka dari data sekolah<textarea name="kerangkaCatatan" rows="3" placeholder="'+
          (kat.id==="ksp"?"Karakteristik sekolah, konteks peserta didik, dan hal pokok lain":"Awal dan akhir semester serta kegiatan pokok dari kalender dinas")+
          '">'+esc(akrObj(r.kerangka).catatan||"")+'</textarea></label>'+
          '<div class="aksi lebar"><button type="button" data-akr-kerangka-unduh="'+kat.id+'">Unduh draf kerangka '+esc(kat.nama)+' (.txt)</button>'+
          '<button type="button" data-akr-kerangka-cetak="'+kat.id+'">Cetak draf kerangka '+esc(kat.nama)+' (F4)</button></div>'+
          '<p class="ket lebar">Unduh atau cetak kerangka mencatatnya sebagai draf kerangka pada kategori ini bila nama dokumennya masih kosong. Catatan dan pengesahan yang sudah ada tidak ditimpa. Simpan catatan kategori ini dulu bila tahun ajaran atau catatan kerangka baru diubah.</p>':"")+
        (kat.draf?'<label style="display:flex;gap:8px;align-items:center;min-height:44px">'+
          '<input type="checkbox" name="drafKerangka" style="width:auto;min-height:44px"'+
          (r.drafKerangka?" checked":"")+"> Catatan ini draf kerangka, belum disahkan</label>"+
          '<label>Tanggal pengesahan final<input type="date" name="pengesahanTanggal" value="'+esc(pengesahan.tanggal||"")+'"></label>'+
          '<label>Peran penandatangan pengesahan<input name="pengesahanPeran" value="'+esc(pengesahan.peran||"")+'"></label>'+
          '<label>Tempat simpan berkas final<input name="pengesahanLokasi" value="'+esc(pengesahan.lokasi||"")+'"></label>':"")+
        '<label>Tanggal sudah diunggah ke Sispena (catatan manual)<input type="date" name="unggahTanggal" value="'+esc(unggah.tanggal||"")+'"></label>'+
        '<label>Diunggah oleh<input name="unggahOleh" value="'+esc(unggah.oleh||"")+'"></label>'+
        '<div class="aksi"><button type="submit" class="utama">Simpan catatan '+esc(kat.nama)+"</button></div></form>";
    }
  });
  html+="</section>"+akrIklimGrupHTML(d);
  el.innerHTML=html;akrDokPesan="";
  akrIklimPasang(el);
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-dok-buka]"),
    function(btn){btn.addEventListener("click",function(){
      var id=btn.getAttribute("data-akr-dok-buka");
      akrDokBuka=akrDokBuka===id?"":id;gambarAkreditasiDokumen();
      var f=el.querySelector("[data-akr-dok-form]");
      if(f){var inp=f.querySelector("input");if(inp)inp.focus()}})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-dok-form]"),
    function(form){form.addEventListener("submit",function(e){
      e.preventDefault();
      var id=form.getAttribute("data-akr-dok-form"),f=e.target;
      var dd=akrData();dd.dokumen=akrObj(dd.dokumen);
      var r=akrObj(dd.dokumen[id]);
      r.manual={nama:f.nama.value.trim(),tanggal:f.tanggal.value||"",
        owner:f.owner.value.trim(),lokasi:f.lokasi.value.trim()};
      r.penanggung=f.penanggung.value.trim();r.target=f.target.value||"";
      if(f.drafKerangka)r.drafKerangka=f.drafKerangka.checked;
      if(f.kerangkaTahun)r.kerangka={tahunAjaran:f.kerangkaTahun.value.trim(),
        catatan:f.kerangkaCatatan?f.kerangkaCatatan.value.trim():""};
      if(f.pengesahanTanggal)r.pengesahan={tanggal:f.pengesahanTanggal.value||"",
        peran:f.pengesahanPeran.value.trim(),lokasi:f.pengesahanLokasi.value.trim()};
      r.unggah={tanggal:f.unggahTanggal.value||"",oleh:f.unggahOleh.value.trim()};
      dd.dokumen[id]=r;akrSimpan(dd);
      var kat=AKR_DOK.filter(function(k){return k.id===id})[0];
      akrDokPesan="Catatan "+kat.nama+" tersimpan. Statusnya sekarang "+
        AKR_STATUS[akrDokStatus(dd,kat).kod].gloss+".";
      gambarAkreditasiDokumen()})});
  Array.prototype.forEach.call(el.querySelectorAll(
    "[data-akr-kerangka-unduh],[data-akr-kerangka-cetak]"),
    function(btn){btn.addEventListener("click",function(){
      var id=btn.getAttribute("data-akr-kerangka-unduh")||
        btn.getAttribute("data-akr-kerangka-cetak");
      var kat=AKR_DOK.filter(function(k){return k.id===id})[0];
      if(!kat)return;
      var dd=akrKerangkaCatat(akrData(),kat);akrSimpan(dd);
      if(btn.hasAttribute("data-akr-kerangka-unduh")){
        unduhTeks("draf-kerangka-"+kat.id+".txt",akrKerangkaTeks(dd,kat));
        akrDokPesan="Draf kerangka "+kat.nama+" terunduh berlabel DRAFT INTERNAL dan tercatat sebagai draf kerangka belum disahkan.";
        gambarAkreditasiDokumen();
      }else akrCetakDokumen(akrHtmlKerangka(dd,kat));
    })});
}

/* ================= Tahap 3: Iklim 10-14 + Visitasi dan Ekspor =================
   Rancangan 15 Des 2026 tahap 3. Checklist iklim terpandu dengan status
   yang sama seperti Indeks Bukti. Isi kasus TPPK dan BK tidak punya
   field sama sekali: yang dicatat hanya metadata keberadaan SK, SOP,
   jadwal, jumlah agregat, dan lokasi arsip resmi.
   rule/one-primary-action, rule/cover-reachable-states,
   rule/preserve-mental-model, rule/no-redundant-entry,
   rule/name-object-scope-consequence, rule/irreversible-action-safeguard,
   rule/undo-only-when-honest, rule/keyboard-complete-flow,
   rule/accessible-name-required, rule/reads-without-seeing. */
var AKR_IKLIM={
 10:{peran:"Waka kesiswaan atau guru piket program",
  tindakan:"Tetapkan satu kegiatan bersama lintas kelompok semester ini, catat tanggal dan penanggung jawabnya.",
  observasi:"interaksi antarwarga sekolah",
  tanya:"guru dan siswa tentang kegiatan bersama",
  artefak:"tata tertib dan catatan kegiatan",
  item:[
   {id:"tata-tertib",nama:"Tata tertib atau kesepakatan sekolah anti diskriminasi",jenis:"dokumen"},
   {id:"program",nama:"Program kegiatan keberagaman tahun berjalan",jenis:"dokumen"},
   {id:"catatan-kegiatan",nama:"Catatan kegiatan bersama (tanggal dan jumlah peserta)",jenis:"jejak"},
   {id:"jadwal",nama:"Jadwal kegiatan bersama berikutnya",jenis:"jejak"}]},
 11:{peran:"Guru pendamping khusus atau waka kurikulum",
  tindakan:"Periksa dan catat kondisi akses masuk, toilet, dan ruang kelas lantai dasar; tetapkan siapa menerima rujukan guru.",
  observasi:"akses dan layanan di kelas",
  tanya:"guru pendamping dan guru kelas",
  artefak:"SOP dan catatan layanan agregat",
  item:[
   {id:"sk-tim",nama:"SK tim atau guru pendamping inklusi",jenis:"dokumen",sensitif:true},
   {id:"sop",nama:"SOP identifikasi dan akomodasi belajar (prosedur saja)",jenis:"dokumen",sensitif:true},
   {id:"fasilitas-akses",nama:"Daftar fasilitas akses dan tanggal pemeriksaannya",jenis:"fasilitas"},
   {id:"catatan-layanan",nama:"Catatan layanan agregat per semester (jumlah layanan)",jenis:"jejak",sensitif:true}]},
 12:{peran:"Ketua TPPK atau guru BK",
  tindakan:"Sosialisasikan kanal pelaporan ke guru dan siswa bulan ini, catat tanggal dan jumlah pesertanya.",
  observasi:"suasana sekolah dan kanal pelaporan yang terlihat",
  tanya:"guru, siswa, dan orang tua tentang rasa aman dan cara melapor",
  artefak:"SK TPPK, SOP, dan catatan sosialisasi",
  item:[
   {id:"sk-tppk",nama:"SK TPPK (nomor dan tanggal SK)",jenis:"dokumen",sensitif:true},
   {id:"sop-tppk",nama:"SOP pencegahan dan penanganan perundungan serta kekerasan",jenis:"dokumen",sensitif:true},
   {id:"kanal",nama:"Kanal pelaporan yang diketahui warga sekolah",jenis:"dokumen",sensitif:true},
   {id:"sosialisasi",nama:"Catatan sosialisasi (tanggal dan jumlah peserta)",jenis:"jejak"},
   {id:"arsip",nama:"Lokasi arsip resmi penanganan (ruang, lemari, atau map)",jenis:"dokumen",sensitif:true}]},
 13:{peran:"Waka sarpras atau tim keselamatan sekolah",
  tindakan:"Jadwalkan satu simulasi evakuasi semester ini dan periksa tanggal kedaluwarsa APAR.",
  observasi:"jalur evakuasi, rambu, dan fasilitas keselamatan",
  tanya:"guru dan siswa tentang prosedur darurat",
  artefak:"SOP, catatan simulasi, dan pemeriksaan fasilitas",
  item:[
   {id:"sop",nama:"SOP keselamatan dan evakuasi",jenis:"dokumen"},
   {id:"denah",nama:"Denah jalur evakuasi dan titik kumpul",jenis:"dokumen"},
   {id:"fasilitas",nama:"Daftar fasilitas keselamatan dan tanggal pemeriksaannya",jenis:"fasilitas"},
   {id:"simulasi",nama:"Catatan simulasi evakuasi (tanggal dan jumlah peserta)",jenis:"jejak"},
   {id:"pemeriksaan",nama:"Catatan pemeriksaan fasilitas berkala",jenis:"jejak"}]},
 14:{peran:"Pembina UKS atau guru olahraga",
  tindakan:"Catat kondisi sanitasi dan air bersih bulan ini dan tetapkan jadwal kegiatan fisik bersama berikutnya.",
  observasi:"UKS, sanitasi, dan area kegiatan fisik",
  tanya:"pembina UKS dan siswa",
  artefak:"program, catatan kegiatan, dan pemeriksaan sanitasi",
  item:[
   {id:"program-uks",nama:"Program UKS dan kegiatan fisik tahun berjalan",jenis:"dokumen"},
   {id:"sop-periksa",nama:"SOP atau jadwal pemeriksaan kesehatan berkala",jenis:"dokumen"},
   {id:"program-mental",nama:"Program kesejahteraan mental warga sekolah",jenis:"dokumen"},
   {id:"sanitasi",nama:"Kondisi sanitasi dan air bersih tercatat",jenis:"fasilitas"},
   {id:"catatan-kegiatan",nama:"Catatan kegiatan (tanggal dan jumlah peserta)",jenis:"jejak"},
   {id:"pemeriksaan-sanitasi",nama:"Hasil pemeriksaan sanitasi bertanggal",jenis:"jejak"}]}
};
var akrIklimBukaButir="",akrIklimBukaItem="";
function akrIklimRecord(d,n){return akrObj(akrObj(d.iklim)[String(n)])}
function akrIklimItemRecord(d,n,id){
  return akrObj(akrObj(akrIklimRecord(d,n).item)[id])}
function akrIklimStatusButir(d,n){
  var daftar=akrArtefakButir(d,n);
  function taut(a){return akrTautan(a,n)}
  function segar(a){return a.nama&&akrSegar(a.tanggal)}
  var langsungSegar=daftar.filter(function(a){
    var t=taut(a);return t&&t.kekuatan==="langsung"&&segar(a)});
  var jejakSegar=daftar.filter(function(a){
    return (a.iklimJenis==="jejak"||a.iklimJenis==="fasilitas")&&segar(a)});
  var sebagianSegar=daftar.filter(function(a){
    var t=taut(a);return t&&t.kekuatan==="sebagian"&&segar(a)});
  var lama=daftar.filter(function(a){
    return a.nama&&akrTanggalValid(a.tanggal)&&!akrSegar(a.tanggal)});
  if(langsungSegar.length&&jejakSegar.length)
    return{kod:"EVIDENCED",artefak:daftar};
  if(lama.length&&!langsungSegar.length&&!jejakSegar.length&&!sebagianSegar.length)
    return{kod:"BASI",artefak:daftar,
      catatan:"bukti terakhir "+akrTglTampil(lama.map(function(a){
        return a.tanggal}).sort().pop())};
  if(langsungSegar.length)
    return{kod:"CLAIMED",artefak:daftar,
      catatan:"Ada dokumen, belum ada jejak pelaksanaan"};
  if(jejakSegar.length)
    return{kod:"CLAIMED",artefak:daftar,
      catatan:"Ada jejak pelaksanaan, dokumen pengatur langsung belum ada"};
  if(sebagianSegar.length)
    return{kod:"CLAIMED",artefak:daftar,
      catatan:"bukti yang ada baru mendukung sebagian"};
  if(daftar.length&&daftar.some(function(a){return !akrTanggalValid(a.tanggal)}))
    return{kod:"CLAIMED",artefak:daftar,
      catatan:"bukti tertaut belum ada tanggalnya"};
  var k=d.klaim[String(n)];
  if(k&&String(k.teks||"").trim())return{kod:"CLAIMED",artefak:daftar};
  if(daftar.length)
    return{kod:"HOLLOW",artefak:daftar,
      catatan:"bukti pendukung tidak langsung saja belum menaikkan status"};
  return{kod:"HOLLOW",artefak:[]};
}
function akrIklimStatusItem(d,n,item){
  var r=akrIklimItemRecord(d,n,item.id);
  if(r.na)return{kod:"NA",teks:"Tidak berlaku untuk item ini, beralasan: "+
    (r.alasanNA||"alasan belum diisi"),record:r,artefak:null};
  var a=r.artefakId?akrArtefakId(d,r.artefakId):null;
  if(!a)return{kod:"HOLLOW",teks:"Belum ada buktinya (HOLLOW)",
    record:r,artefak:null};
  var t=akrTautan(a,n),kekuatan=t?t.kekuatan:"langsung";
  if(a.nama&&akrSegar(a.tanggal)&&kekuatan==="langsung")
    return{kod:"EVIDENCED",teks:"Ada buktinya (EVIDENCED), kaitan langsung",
      record:r,artefak:a};
  if(a.nama&&akrTanggalValid(a.tanggal)&&!akrSegar(a.tanggal))
    return{kod:"BASI",teks:"Bukti lama, perlu yang baru (BASI), kaitan "+kekuatan,
      record:r,artefak:a};
  return{kod:"CLAIMED",teks:"Baru diklaim, belum ditunjukkan (CLAIMED), kaitan "+
    kekuatan,record:r,artefak:a};
}
function akrIklimGrupHTML(d){
  var html='<section class="blok" data-akr-item-section="dokumen-iklim"><h3>Iklim lingkungan belajar, butir 10 sampai 14</h3>'+
   '<p class="ket">Isi kasus TPPK dan BK tidak dicatat di aplikasi ini. '+
   'Yang dicatat hanya keberadaannya: SK, SOP, jadwal sosialisasi, jumlah '+
   'peserta, dan lokasi arsip resmi sekolah. Redaksi indikator rinci '+
   'butir iklim belum dikunci dari Panduan Penjelasan resmi, jadi '+
   'checklist ini daftar jenis bukti untuk persiapan, bukan bunyi resmi.</p>';
  [10,11,12,13,14].forEach(function(n){
    var b=akrButir(n),def=AKR_IKLIM[n],st=akrStatusButir(d,n);
    var rec=akrIklimRecord(d,n);
    var pj=rec.penanggung||d.penanggung[String(n)]||"";
    var target=rec.target||d.tenggatButir[String(n)]||"";
    var terbuka=String(akrIklimBukaButir)===String(n);
    html+='<div class="akr-iklim-baris"><p><b>Butir '+n+': '+esc(b.nama)+
     '</b> '+akrStatusHTML(st.kod)+
     (st.catatan?' <span class="ket">'+esc(st.catatan)+'.</span>':"")+
     '<br><span class="ket">Penanggung jawab: '+esc(pj||"belum diisi")+
     '. Target: '+esc(target?akrTglTampil(target):"belum diisi")+
     '. Saran peran: '+esc(def.peran)+'.</span></p>'+
     '<button type="button" data-akr-iklim-buka="'+n+'" aria-expanded="'+
     terbuka+'">'+(terbuka?"Tutup":"Buka")+' checklist butir '+n+" "+
     esc(b.nama)+"</button>";
    if(terbuka){
      html+='<div class="note"><p><b>Diobservasi:</b> '+esc(def.observasi)+
       '.<br><b>Ditanya saat wawancara:</b> '+esc(def.tanya)+
       '.<br><b>Artefak pendukung:</b> '+esc(def.artefak)+'.</p>'+
       (st.kod!=="EVIDENCED"?'<p><b>Tindakan nyata terkecil:</b> '+
        esc(def.tindakan)+"</p>":"")+"</div>"+
       '<form class="form" data-akr-iklim-butir-form="'+n+'">'+
       '<label>Penanggung jawab butir '+n+'<input name="penanggung" value="'+
       esc(pj)+'"></label>'+
       '<label>Target butir '+n+'<input type="date" name="target" value="'+
       esc(target)+'"></label>'+
       '<div class="aksi"><button type="submit">Simpan penanggung jawab butir '+
       n+"</button></div></form>";
      var tertaut=akrArtefakButir(d,n);
      if(tertaut.length)html+='<p class="ket">Bukti yang sudah tertaut ke '+
       'butir ini di Indeks Bukti: '+tertaut.map(function(a){
         var iklim=(a.tautan||[]).filter(function(t){
           return Number(t.butir)>=10&&Number(t.butir)<=14}).length;
         return esc(a.nama)+(iklim>=5?' (perlu diperiksa: bukti ini '+
           'tertaut ke '+iklim+' dari 5 butir iklim)':"")}).join("; ")+".</p>";
      def.item.forEach(function(item){
        var si=akrIklimStatusItem(d,n,item),r=si.record;
        var kunci=n+":"+item.id,itemTerbuka=akrIklimBukaItem===kunci;
        html+='<div class="akr-iklim-baris"><p><b>'+esc(item.nama)+'</b> '+
         '<span class="tag paket">'+esc(item.jenis)+"</span><br>"+
         esc(si.teks)+
         (si.artefak?'<br><span class="ket">'+esc(si.artefak.nama)+", "+
          esc(akrTglTampil(si.artefak.tanggal))+", tersimpan di "+
          esc(si.artefak.lokasi||"tempat simpan belum diisi")+
          (si.artefak.jumlahAgregat!=null&&si.artefak.jumlahAgregat!==""
            ?". Jumlah tercatat: "+esc(si.artefak.jumlahAgregat):"")+
          "</span>":"")+
         (r.penanggung||r.target?'<br><span class="ket">Penanggung jawab item: '+
          esc(r.penanggung||"belum diisi")+". Target item: "+
          esc(r.target?akrTglTampil(r.target):"belum diisi")+".</span>":"")+
         '</p><button type="button" data-akr-iklim-item-buka="'+kunci+
         '" aria-expanded="'+itemTerbuka+'">'+
         (itemTerbuka?"Tutup":"Catat bukti")+" item "+esc(item.nama)+
         "</button>";
        if(itemTerbuka){
          var a=si.artefak;
          html+='<form class="form" data-akr-iklim-item-form="'+kunci+'">'+
           '<label class="lebar">Pakai bukti yang sudah ada di Indeks Bukti'+
           '<select name="pilihBukti"><option value="">Catat bukti baru di bawah</option>'+
           d.artefak.map(function(x){
             return '<option value="'+esc(x.id)+'"'+
              (r.artefakId===x.id?" selected":"")+">"+esc(x.nama)+" ("+
              esc(akrTglTampil(x.tanggal))+")</option>"}).join("")+
           "</select></label>"+
           '<label>Nama bukti<input name="namaBukti" value="'+
           esc(a&&a.id==="akr-iklim-"+n+"-"+item.id?a.nama:"")+'"></label>'+
           '<label>Tanggal bukti<input type="date" name="tanggalBukti" value="'+
           esc(a&&a.id==="akr-iklim-"+n+"-"+item.id?a.tanggal:"")+'"></label>'+
           '<label>Penanggung jawab bukti<input name="ownerBukti" value="'+
           esc(a&&a.id==="akr-iklim-"+n+"-"+item.id?(a.owner||""):"")+'"></label>'+
           '<label>Tempat simpan (map, lemari, folder)<input name="lokasiBukti" value="'+
           esc(a&&a.id==="akr-iklim-"+n+"-"+item.id?(a.lokasi||""):"")+'"></label>'+
           '<label>Kaitan dengan butir '+n+'<select name="kekuatan">'+
           ["langsung","sebagian","tidak langsung"].map(function(kk){
             var t=a?akrTautan(a,n):null;
             return "<option"+(t&&t.kekuatan===kk?" selected":"")+">"+kk+
              "</option>"}).join("")+"</select></label>"+
           (item.jenis==="jejak"
             ?'<label>Jumlah peserta atau layanan tercatat<input type="number" min="0" name="jumlahAgregat" value="'+
              esc(a&&a.jumlahAgregat!=null?a.jumlahAgregat:"")+'"></label>':"")+
           '<label>Penanggung jawab item<input name="penanggungItem" value="'+
           esc(r.penanggung||"")+'"></label>'+
           '<label>Target item<input type="date" name="targetItem" value="'+
           esc(r.target||"")+'"></label>'+
           '<label style="display:flex;gap:8px;align-items:center;min-height:44px">'+
           '<input type="checkbox" name="na" style="width:auto;min-height:44px"'+
           (r.na?" checked":"")+"> Item ini tidak berlaku di sekolah kami</label>"+
           '<label>Alasan tidak berlaku (wajib bila dicentang)<input name="alasanNA" value="'+
           esc(r.alasanNA||"")+'"></label>'+
           '<div class="aksi"><button type="submit" class="utama">Simpan bukti item '+
           esc(item.nama)+'</button></div></form>';
        }
        html+="</div>";
      });
    }
    html+="</div>";
  });
  return html+"</section>";
}
function akrIklimPasang(el){
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-iklim-buka]"),
   function(btn){btn.addEventListener("click",function(){
     var n=btn.getAttribute("data-akr-iklim-buka");
     akrIklimBukaButir=String(akrIklimBukaButir)===String(n)?"":n;
     akrIklimBukaItem="";gambarAkreditasiDokumen();
     var f=el.querySelector("[data-akr-iklim-butir-form]");
     if(f){var inp=f.querySelector("input");if(inp)inp.focus()}})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-iklim-item-buka]"),
   function(btn){btn.addEventListener("click",function(){
     var kunci=btn.getAttribute("data-akr-iklim-item-buka");
     akrIklimBukaItem=akrIklimBukaItem===kunci?"":kunci;
     gambarAkreditasiDokumen();
     var f=el.querySelector("[data-akr-iklim-item-form]");
     if(f){var inp=f.querySelector("select,input");if(inp)inp.focus()}})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-iklim-butir-form]"),
   function(form){form.addEventListener("submit",function(e){
     e.preventDefault();
     var n=form.getAttribute("data-akr-iklim-butir-form"),dd=akrData();
     dd.iklim=akrObj(dd.iklim);
     var rec=akrObj(dd.iklim[n]);
     rec.penanggung=e.target.penanggung.value.trim();
     rec.target=e.target.target.value||"";
     dd.iklim[n]=rec;
     if(rec.penanggung)dd.penanggung[n]=rec.penanggung;
     if(rec.target)dd.tenggatButir[n]=rec.target;
     akrSimpan(dd);
     akrDokPesan="Penanggung jawab butir "+n+" tersimpan.";
     gambarAkreditasiDokumen()})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-iklim-item-form]"),
   function(form){form.addEventListener("submit",function(e){
     e.preventDefault();
     var kunci=form.getAttribute("data-akr-iklim-item-form").split(":");
     var n=Number(kunci[0]),itemId=kunci[1],f=e.target;
     var item=AKR_IKLIM[n].item.filter(function(x){return x.id===itemId})[0];
     if(f.na.checked&&!f.alasanNA.value.trim()){
       akrDokPesan="Item "+item.nama+" belum tersimpan: alasan tidak "+
        "berlaku wajib diisi. Isian Anda tetap di formulir ini.";
       var p=document.createElement("p");p.className="pesan err";
       p.setAttribute("role","alert");p.textContent=akrDokPesan;
       form.appendChild(p);akrDokPesan="";return}
     var dd=akrData();dd.iklim=akrObj(dd.iklim);
     var rec=akrObj(dd.iklim[String(n)]);rec.item=akrObj(rec.item);
     var ir={penanggung:f.penanggungItem.value.trim(),
       target:f.targetItem.value||"",na:f.na.checked,
       alasanNA:f.alasanNA.value.trim(),artefakId:""};
     if(!f.na.checked){
       var artefakId=f.pilihBukti.value;
       if(artefakId){
         var a=akrArtefakId(dd,artefakId);
         if(a){a.iklimJenis=item.jenis;
           var t=akrTautan(a,n);
           if(t)t.kekuatan=f.kekuatan.value;
           else{a.tautan=a.tautan||[];
             a.tautan.push({butir:n,kekuatan:f.kekuatan.value})}
           ir.artefakId=artefakId}
       }else if(f.namaBukti.value.trim()){
         artefakId="akr-iklim-"+n+"-"+itemId;
         var lama=akrArtefakId(dd,artefakId);
         var baru={id:artefakId,nama:f.namaBukti.value.trim(),
           sumber:"manual",sumberSlug:"manual",
           tanggal:f.tanggalBukti.value||"",
           owner:f.ownerBukti.value.trim(),
           lokasi:f.lokasiBukti.value.trim(),
           dicatatSiapa:(profilBersama().namaPengguna||"Pengguna perangkat ini"),
           dicatatKapan:akrHariIni(),iklimJenis:item.jenis,
           jumlahAgregat:f.jumlahAgregat?f.jumlahAgregat.value:"",
           tautan:[{butir:n,kekuatan:f.kekuatan.value}]};
         if(lama)dd.artefak[dd.artefak.indexOf(lama)]=baru;
         else dd.artefak.push(baru);
         ir.artefakId=artefakId;
       }
     }
     rec.item[itemId]=ir;dd.iklim[String(n)]=rec;akrSimpan(dd);
     akrDokPesan="Bukti item "+item.nama+" butir "+n+" tersimpan. "+
      "Status butir "+n+" sekarang "+
      AKR_STATUS[akrStatusButir(dd,n).kod].gloss+".";
     gambarAkreditasiDokumen()})});
}
/* ---------- Visitasi dan Ekspor: paket berversi, manifest, checksum ----
   ZIP tanpa kompresi dan SHA-256 dihitung di perangkat ini, tanpa
   jaringan. Checksum membuktikan berkas tidak berubah sejak ekspor,
   bukan membuktikan isi bukti benar. */
function akrSha256(teks){
  var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,
   0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,
   0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,
   0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
   0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,
   0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,
   0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,
   0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
   0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,
   0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,
   0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,
   0x1f83d9ab,0x5be0cd19];
  var bytes=new TextEncoder().encode(String(teks));
  var bitLen=bytes.length*8;
  var total=Math.ceil((bytes.length+9)/64)*64;
  var buf=new Uint8Array(total);buf.set(bytes);buf[bytes.length]=0x80;
  var dv=new DataView(buf.buffer);
  dv.setUint32(total-4,bitLen>>>0);
  dv.setUint32(total-8,Math.floor(bitLen/4294967296));
  function rr(x,n){return (x>>>n)|(x<<(32-n))}
  var w=new Uint32Array(64);
  for(var off=0;off<total;off+=64){
    for(var i=0;i<16;i++)w[i]=dv.getUint32(off+i*4);
    for(i=16;i<64;i++){
      var s0=rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3);
      var s1=rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10);
      w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
    var a=H[0],b=H[1],c=H[2],dd=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(i=0;i<64;i++){
      var S1=rr(e,6)^rr(e,11)^rr(e,25);
      var ch=(e&f)^(~e&g);
      var t1=(h+S1+ch+K[i]+w[i])|0;
      var S0=rr(a,2)^rr(a,13)^rr(a,22);
      var maj=(a&b)^(a&c)^(b&c);
      var t2=(S0+maj)|0;
      h=g;g=f;f=e;e=(dd+t1)|0;dd=c;c=b;b=a;a=(t1+t2)|0}
    H=[(H[0]+a)|0,(H[1]+b)|0,(H[2]+c)|0,(H[3]+dd)|0,(H[4]+e)|0,
       (H[5]+f)|0,(H[6]+g)|0,(H[7]+h)|0];
  }
  return H.map(function(x){
    return ("00000000"+(x>>>0).toString(16)).slice(-8)}).join("");
}
var AKR_CRC_TABEL=null;
function akrCrc32(bytes){
  if(!AKR_CRC_TABEL){AKR_CRC_TABEL=[];
    for(var n=0;n<256;n++){var c=n;
      for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;
      AKR_CRC_TABEL[n]=c>>>0}}
  var crc=0xFFFFFFFF;
  for(var i=0;i<bytes.length;i++)
    crc=AKR_CRC_TABEL[(crc^bytes[i])&0xFF]^(crc>>>8);
  return (crc^0xFFFFFFFF)>>>0;
}
function akrZipBuat(berkas){
  /* berkas: [{nama, isi}] teks. ZIP metode simpan, tanggal tetap dari
     nama paket tidak dipakai: cap waktu DOS tetap agar unduh ulang
     versi lama menghasilkan byte yang sama persis. */
  var enc=new TextEncoder(),potongan=[],pusat=[],offset=0;
  berkas.forEach(function(b){
    var nama=enc.encode(b.nama),isi=enc.encode(b.isi);
    var crc=akrCrc32(isi);
    var kepala=new DataView(new ArrayBuffer(30));
    kepala.setUint32(0,0x04034b50,true);kepala.setUint16(4,20,true);
    kepala.setUint16(6,0x0800,true);kepala.setUint16(8,0,true);
    kepala.setUint16(10,0,true);kepala.setUint16(12,0x21,true);
    kepala.setUint32(14,crc,true);
    kepala.setUint32(18,isi.length,true);
    kepala.setUint32(22,isi.length,true);
    kepala.setUint16(26,nama.length,true);kepala.setUint16(28,0,true);
    potongan.push(new Uint8Array(kepala.buffer),nama,isi);
    var tengah=new DataView(new ArrayBuffer(46));
    tengah.setUint32(0,0x02014b50,true);tengah.setUint16(4,20,true);
    tengah.setUint16(6,20,true);tengah.setUint16(8,0x0800,true);
    tengah.setUint16(10,0,true);tengah.setUint16(12,0,true);
    tengah.setUint16(14,0x21,true);tengah.setUint32(16,crc,true);
    tengah.setUint32(20,isi.length,true);
    tengah.setUint32(24,isi.length,true);
    tengah.setUint16(28,nama.length,true);
    tengah.setUint32(42,offset,true);
    pusat.push(new Uint8Array(tengah.buffer),nama);
    offset+=30+nama.length+isi.length;
  });
  var ukuranPusat=pusat.reduce(function(s,p){return s+p.length},0);
  var akhir=new DataView(new ArrayBuffer(22));
  akhir.setUint32(0,0x06054b50,true);
  akhir.setUint16(8,berkas.length,true);
  akhir.setUint16(10,berkas.length,true);
  akhir.setUint32(12,ukuranPusat,true);
  akhir.setUint32(16,offset,true);
  return new Blob(potongan.concat(pusat,[new Uint8Array(akhir.buffer)]),
    {type:"application/zip"});
}
function akrZipBaca(buffer){
  var bytes=new Uint8Array(buffer),dv=new DataView(buffer),hasil=[],pos=0;
  var dec=new TextDecoder();
  while(pos+30<=bytes.length&&dv.getUint32(pos,true)===0x04034b50){
    var metode=dv.getUint16(pos+8,true);
    var ukuran=dv.getUint32(pos+18,true);
    var namaLen=dv.getUint16(pos+26,true);
    var extraLen=dv.getUint16(pos+28,true);
    var nama=dec.decode(bytes.slice(pos+30,pos+30+namaLen));
    var mulai=pos+30+namaLen+extraLen;
    var isi=bytes.slice(mulai,mulai+ukuran);
    hasil.push({nama:nama,metode:metode,isi:dec.decode(isi),
      crc:akrCrc32(isi),crcTercatat:dv.getUint32(pos+14,true)});
    pos=mulai+ukuran;
  }
  return hasil;
}
function akrMuridAman(nama){
  /* r21 AKR-09: responden murid hanya kelompok/kelas. Nama pribadi
     tidak ditampilkan di cetak/ZIP dan ditolak saat dicatat baru. */
  return /kelompok|kelas|rombongan|grup|perwakilan|peserta didik/i
    .test(String(nama||""));
}
function akrNamaResponden(grup,r){
  if(grup==="murid"&&!akrMuridAman(r&&r.nama))
    return "Kelompok murid (nama pribadi tidak ditampilkan, ubah catatan jadi kelompok atau kelas)";
  return String((r&&r.nama)||"");
}
function akrVisitasi(d){
  var v=akrObj(d.visitasi);
  function blok(mulai,selesai,kegiatan){
    return{mulai:mulai,selesai:selesai,kegiatan:kegiatan,tempat:"",
      pendamping:""}}
  return{
   tanggal1:v.tanggal1||"",tanggal2:v.tanggal2||"",
   agenda:(v.agenda&&typeof v.agenda==="object")?v.agenda:{
     hari1:[blok("08.00","09.00","Temu awal"),
       blok("09.00","10.30","Presentasi kepala sekolah"),
       blok("10.30","12.00","Observasi kelas"),
       blok("13.00","15.00","Wawancara guru")],
     hari2:[blok("08.00","10.00","Observasi lingkungan"),
       blok("10.00","12.00","Wawancara orang tua dan murid"),
       blok("13.00","14.30","Telaah dokumen"),
       blok("14.30","16.00","Temu akhir dan berita acara")]},
   responden:(v.responden&&typeof v.responden==="object")?v.responden:
     {kepsek:[],guru:[],orangtua:[],murid:[]},
   berkas:akrObj(v.berkas),
   ekspor:Array.isArray(v.ekspor)?v.ekspor:[]};
}
function akrCelahTerbuka(d){
  var celah=[];
  AKR_BUTIR.slice(0,14).forEach(function(b){
    var st=akrStatusButir(d,b.n);
    if(st.kod!=="EVIDENCED")celah.push("Butir "+b.n+" "+b.nama+": "+
      AKR_STATUS[st.kod].gloss+(st.catatan?" ("+st.catatan+")":"")+
      ". Penanggung jawab: "+(d.penanggung[String(b.n)]||"belum diisi")+
      ". Target: "+(d.tenggatButir[String(b.n)]
        ?akrTglTampil(d.tenggatButir[String(b.n)]):"belum diisi")+".");
    var dka=akrDkaStatusTampil(d,b.n);
    if(dka.indexOf("Diperiksa")!==0)
      celah.push("DKA butir "+b.n+" belum diperiksa kepsek ("+dka+").");
    akrDkaGateEkspor(d,b.n).forEach(function(sebab){
      celah.push(sebab+" Berkas DKA butir ini tidak ikut paket ZIP.");});
  });
  AKR_DOK.filter(function(k){return !k.pendukung}).forEach(function(kat){
    var s=akrDokStatus(d,kat),r=s.record,unggah=akrObj(r.unggah);
    if(s.kod!=="EVIDENCED")celah.push("Dokumen utama "+kat.nama+": "+
      AKR_STATUS[s.kod].gloss+(s.draf?" (draf kerangka, belum disahkan)":"")+".");
    if(!unggah.tanggal)celah.push("Dokumen utama "+kat.nama+
      " belum dicatat diunggah ke Sispena oleh sekolah.");
  });
  var fisik=akrDaftarBerkasFisik(d);
  var fisikBelum=fisik.filter(function(b){return !b.siap});
  if(fisikBelum.length)celah.push("Berkas fisik belum siap: "+
    fisikBelum.length+" dari "+fisik.length+" ("+
    fisikBelum.map(function(b){return b.nama}).join("; ")+").");
  [10,11,12,13,14].forEach(function(n){
    AKR_IKLIM[n].item.forEach(function(item){
      var si=akrIklimStatusItem(d,n,item);
      if(si.kod==="NA")celah.push("Item iklim butir "+n+" "+item.nama+
        " tidak berlaku, alasan: "+(si.record.alasanNA||"belum diisi")+".");
    });
  });
  return celah;
}
function akrSnapshotPaket(d){
  var v=akrVisitasi(d);
  return JSON.parse(JSON.stringify({
    artefak:d.artefak,klaim:d.klaim,penanggung:d.penanggung,
    tenggat:d.tenggat,tenggatButir:d.tenggatButir,dka:d.dka,
    dokumen:d.dokumen,iklim:d.iklim,
    visitasi:{tanggal1:v.tanggal1,tanggal2:v.tanggal2,agenda:v.agenda,
      responden:v.responden,berkas:v.berkas},
    sekolah:profilBersama().sekolah||""}));
}
function akrDataDariSnapshot(s){
  return{versi:1,instrumen:AKR_INSTRUMEN,tenggat:s.tenggat||"",
    artefak:s.artefak||[],klaim:s.klaim||{},penanggung:s.penanggung||{},
    tenggatButir:s.tenggatButir||{},dka:s.dka||{},dokumen:s.dokumen||{},
    iklim:s.iklim||{},visitasi:s.visitasi||{}};
}
function akrKepalaBerkas(judul,meta){
  return judul+"\nDRAFT INTERNAL, label draf persiapan sekolah.\n"+
   "Instrumen "+AKR_INSTRUMEN+". Redaksi indikator belum terkunci dari "+
   "Panduan Penjelasan resmi.\nPaket visitasi versi "+meta.versi+
   ", dibekukan "+meta.kapanTampil+" oleh "+meta.oleh+".\n"+
   "Sekolah: "+(meta.sekolah||"nama sekolah belum diisi")+"\n\n";
}
function akrKakiBerkas(){
  return "\nDokumen ini alat bantu persiapan bukti DewantoroLABS, bukan "+
   "produk resmi BSANP. Isinya tidak menjamin status, peringkat, atau "+
   "kenaikan peringkat akreditasi. Pengisian dan pengiriman di Sispena "+
   "dilakukan sekolah sendiri.\n";
}
/* ================= r20: dokumen fisik F4, gerbang DKA, ZIP jujur =================
   Audit template r19 AKR-02/03/04/05/06/10/14/15/16/18/19.
   Keputusan: cetak indeks/sampul/matriks/agenda/berkas fisik/SPMI F4
   215x330mm dari area dokumen khusus (bukan layar kerja); DKA kosong,
   >1.000 karakter, atau masih memuat rangka [..] ditolak unduh dan
   tidak masuk ZIP; ekspor gabungan DKA keluar dari ZIP selama salin
   final terkunci; semua berkas DKA/ZIP berlabel DRAFT INTERNAL; id
   internal artefak tidak tampil di dokumen (nomor bukti urut dipakai). */
function akrBungkusTeks(teks,lebar,indent){
  lebar=lebar||100;indent=indent||"";
  var hasil=[];
  String(teks==null?"":teks).split("\n").forEach(function(baris){
    if(!baris.trim()){hasil.push("");return}
    var kata=baris.trim().split(/\s+/),kini=indent;
    kata.forEach(function(w){
      while(w.length>lebar-indent.length){
        if(kini.trim())hasil.push(kini);
        hasil.push(indent+w.slice(0,lebar-indent.length));
        w=w.slice(lebar-indent.length);kini=indent;}
      if(kini.trim()&&(kini+" "+w).length>lebar){hasil.push(kini);kini=indent+w}
      else kini=kini.trim()?kini+" "+w:indent+w;});
    if(kini.trim())hasil.push(kini);});
  return hasil.join("\n");
}
function akrNomorBukti(d){
  var peta={};
  (d.artefak||[]).forEach(function(a,i){peta[a.id]=i+1});
  return peta;
}
function akrLabelBukti(d,a){
  var n=akrNomorBukti(d)[a&&a.id];
  return n?"Bukti "+n:"Bukti";
}
function akrDkaGateEkspor(d,n){
  /* Gerbang unduh/ZIP r20: hanya tiga sebab ini yang menolak berkas.
     Penghalang lain (celah, batas, rujukan) tetap memblokir minta/
     catat periksa seperti sebelumnya, bukan unduh draf tim. */
  var teks=akrDkaTeks(d,n),sebab=[];
  if(!teks.trim())sebab.push("DKA butir "+n+" masih kosong, belum ada teks yang bisa diunduh.");
  if(teks.length>1000)sebab.push("DKA butir "+n+" "+teks.length.toLocaleString("id-ID")+
    " karakter, lebih "+(teks.length-1000)+" dari batas 1.000 karakter. Pendekkan dulu; teks tidak dipotong otomatis.");
  if(/\[|\]/.test(teks))sebab.push("DKA butir "+n+
    " masih memuat rangka kosong [..] yang belum diganti isi sekolah.");
  return sebab;
}
function akrDaftarBerkasFisik(d){
  var v=akrVisitasi(d);
  return AKR_BUTIR.slice(0,14).map(function(b){
      return{id:"map-"+b.n,nama:"Map butir "+b.n+": "+b.nama,
        kelompok:"Map bukti per butir"}})
    .concat(AKR_DOK.filter(function(k){return !k.pendukung})
      .map(function(k){return{id:"dok-"+k.id,nama:k.nama,
        kelompok:"Dokumen utama"}}))
    .concat([{id:"ibkl",nama:"Identifikasi Bukti Kinerja Lain",
      kelompok:"Bukti kinerja lain"}])
    .map(function(b){
      var r=akrObj(v.berkas[b.id]);
      return{id:b.id,nama:b.nama,kelompok:b.kelompok,
        siap:!!r.siap,lokasi:String(r.lokasi||"")};});
}
function akrKopDokumen(judul,sub){
  var sek=(typeof state!=="undefined"&&state.sekolah)?state.sekolah:{};
  var nama=profilBersama().sekolah||sek.nama||"";
  return '<div class="akr-dok-kop"><div><strong>'+
    esc(nama||"Nama sekolah belum diisi")+"</strong>"+
    (sek.alamat?"<br>"+esc(sek.alamat):"")+
    "</div><span class=\"akr-dok-cap\">DRAFT INTERNAL</span></div>"+
    '<h1 class="akr-dok-judul">'+esc(judul)+"</h1>"+
    '<p class="akr-dok-sub">'+esc(sub||"")+"</p>"+
    '<p class="akr-dok-meta">Instrumen '+AKR_INSTRUMEN+
    ". Redaksi indikator belum terkunci dari Panduan Penjelasan resmi. "+
    "Dicetak "+esc(akrTglTampil(akrHariIni()))+
    ". Kertas F4 215 x 330 mm, skala 100%.</p>";
}
function akrKakiDokumen(peranKanan,namaKanan){
  var sek=(typeof state!=="undefined"&&state.sekolah)?state.sekolah:{};
  return '<p class="akr-dok-kaki">Dokumen ini alat bantu persiapan bukti '+
    "DewantoroLABS, bukan produk resmi BSANP. Isinya tidak menjamin "+
    "status, peringkat, atau kenaikan peringkat akreditasi. Pengisian "+
    "dan pengiriman di Sispena dilakukan sekolah sendiri.</p>"+
    '<div class="akr-dok-ttd"><div>Mengetahui,<br>Kepala Sekolah'+
    '<span class="akr-dok-ruang-ttd"></span><strong>'+
    esc(sek.kepsek||"........................")+"</strong></div>"+
    "<div>"+esc(sek.kota||"........................")+", "+
    esc(akrTglTampil(akrHariIni()))+"<br>"+esc(peranKanan||"Penanggung jawab")+
    '<span class="akr-dok-ruang-ttd"></span><strong>'+
    esc(namaKanan||"........................")+"</strong></div></div>";
}
function akrTabelDokumen(kepala,baris,kelas){
  return '<table class="akr-dok-tabel '+(kelas||"")+'"><thead><tr>'+
    kepala.map(function(k){return "<th>"+esc(k)+"</th>"}).join("")+
    "</tr></thead><tbody>"+
    (baris.length?baris.map(function(r){
      return "<tr>"+r.map(function(c){return "<td>"+c+"</td>"}).join("")+"</tr>"})
      .join("")
      :'<tr><td colspan="'+kepala.length+'">Belum ada data.</td></tr>')+
    "</tbody></table>";
}
function akrHtmlIndeks(d){
  var nomor=akrNomorBukti(d),baris=[],no=0;
  AKR_BUTIR.slice(0,14).forEach(function(b){
    var st=akrStatusButir(d,b.n),daftar=akrArtefakButir(d,b.n);
    if(!daftar.length){no++;baris.push([String(no),
      esc("Butir "+b.n+": "+b.nama),"<i>Belum ada bukti tertaut. Celah ini terbuka.</i>",
      "-",esc(AKR_STATUS[st.kod].gloss),
      esc(d.penanggung[String(b.n)]||"belum diisi"),"-"]);}
    daftar.forEach(function(a){
      var t=akrTautan(a,b.n);no++;
      baris.push([String(no),esc("Butir "+b.n+": "+b.nama),
        esc("Bukti "+nomor[a.id]+": "+a.nama),
        esc(akrTglTampil(a.tanggal)),
        esc((t?t.kekuatan:"belum diatur")+(t&&t.bagian?"; bagian "+t.bagian:"")+
          ". "+AKR_STATUS[st.kod].gloss),
        esc(a.owner||d.penanggung[String(b.n)]||"belum diisi"),
        esc(a.lokasi||"tempat simpan belum diisi")]);});});
  return akrKopDokumen("Indeks Bukti per Butir",
    "Daftar bukti yang ditunjukkan saat visitasi, urut butir 1 sampai 14.")+
    akrTabelDokumen(["No","Butir","Bukti","Tanggal bukti","Kaitan dan keadaan butir",
      "Penanggung jawab","Tempat simpan"],baris)+
    akrKakiDokumen("Ketua tim akreditasi","");
}
function akrHtmlSampul(d,n){
  var nomor=akrNomorBukti(d);
  var daftar=n?AKR_BUTIR.filter(function(b){return String(b.n)===String(n)})
    :AKR_BUTIR.slice(0,14);
  return daftar.map(function(b,idx){
    var st=akrStatusButir(d,b.n),bukti=akrArtefakButir(d,b.n);
    var baris=bukti.map(function(a,i){
      var t=akrTautan(a,b.n);
      return[String(i+1),esc("Bukti "+nomor[a.id]+": "+a.nama),
        esc(akrTglTampil(a.tanggal)),
        esc((t?t.kekuatan:"belum diatur")+(t&&t.bagian?"; bagian "+t.bagian:"")),
        esc(a.lokasi||"tempat simpan belum diisi")];});
    return '<section class="akr-sampul'+(idx<daftar.length-1?" akr-lembar-baru":"")+'">'+
      akrKopDokumen("Sampul Map Butir "+String(b.n).padStart(2,"0"),
        "Tempel atau selipkan lembar ini di map odner butir "+b.n+".")+
      '<table class="akr-dok-tabel akr-dok-identitas"><tbody>'+
      "<tr><td>Butir</td><td><strong>Butir "+b.n+": "+esc(b.nama)+"</strong></td></tr>"+
      "<tr><td>Komponen</td><td>"+esc(b.komp)+"</td></tr>"+
      "<tr><td>Keadaan bukti</td><td>"+esc(AKR_STATUS[st.kod].gloss)+
        (st.catatan?" ("+esc(st.catatan)+")":"")+"</td></tr>"+
      "<tr><td>Penanggung jawab butir</td><td>"+
        esc(d.penanggung[String(b.n)]||"belum diisi")+"</td></tr>"+
      "<tr><td>Tenggat butir</td><td>"+
        esc(d.tenggatButir[String(b.n)]?akrTglTampil(d.tenggatButir[String(b.n)]):"belum diisi")+
        "</td></tr></tbody></table>"+
      "<h2 class=\"akr-dok-h2\">Bukti di map ini ("+bukti.length+")</h2>"+
      (bukti.length?akrTabelDokumen(["No","Bukti","Tanggal","Kaitan","Tempat simpan"],baris)
        :'<p class="akr-dok-celah">Belum ada bukti tertaut. Celah ini terbuka.</p>')+
      '<div class="akr-dok-stempel">Ruang stempel / paraf pemeriksa map</div>'+
      akrKakiDokumen("Penanggung jawab butir "+b.n,d.penanggung[String(b.n)]||"")+
      "</section>";}).join("");
}
function akrHtmlMatriks(d){
  var nomor=akrNomorBukti(d);
  var baris=AKR_BUTIR.slice(0,14).map(function(b){
    var st=akrStatusButir(d,b.n),bukti=akrArtefakButir(d,b.n);
    var klaim=d.klaim[String(b.n)];
    return[esc("Butir "+b.n),esc(b.komp+" — "+b.nama),
      esc(AKR_STATUS[st.kod].gloss),
      bukti.length?bukti.map(function(a){
        var t=akrTautan(a,b.n);
        return esc("Bukti "+nomor[a.id]+": "+a.nama+" ("+akrTglTampil(a.tanggal)+
          ", "+(t?t.kekuatan:"belum diatur")+
          (t&&t.bagian?", "+t.bagian:"")+")")}).join("<br>")
        :"<i>Belum ada bukti tertaut.</i>",
      esc(akrCelahButir(d,b,st)),
      esc(d.penanggung[String(b.n)]||"belum diisi"),
      esc(d.tenggatButir[String(b.n)]?akrTglTampil(d.tenggatButir[String(b.n)]):"belum diisi"),
      esc(klaim&&klaim.teks?klaim.teks:"-")];});
  return akrKopDokumen("Matriks Pemetaan Bukti ke 14 Butir",
    "Satu tabel untuk tim dan asesor: keadaan, bukti tertaut, celah, penanggung jawab, dan tenggat tiap butir. Bukan perkiraan peringkat.")+
    akrTabelDokumen(["Butir","Komponen dan nama butir","Keadaan","Bukti tertaut",
      "Celah","Penanggung jawab","Tenggat","Klaim sekolah"],baris,"akr-dok-tabel-padat")+
    akrKakiDokumen("Ketua tim akreditasi","");
}
function akrHtmlKerangka(d,kat){
  return akrKopDokumen("Draf Kerangka "+kat.nama,
    "Draf kerangka belum disahkan, bukan dokumen resmi. Disusun dari data sekolah yang tercatat; bagian yang belum ada datanya dinyatakan belum diisi.")+
    akrKerangkaIsi(d,kat).map(function(x){
      return '<h2 class="akr-dok-h2">'+esc(x[0])+'</h2><p class="akr-dok-sub">'+
        esc(x[1])+"</p>"}).join("")+
    akrKakiDokumen("Penanggung jawab "+kat.nama,
      akrDokRecord(d,kat.id).penanggung||"");
}
function akrHtmlRegister(d){
  /* r21 AKR-01: register siap tunjuk, tanpa tombol navigasi layar. */
  var k=akrKelengkapan(d);
  var baris=AKR_BUTIR.map(function(b){
    var st=akrStatusButir(d,b.n);
    var jalur=b.n==="hasil"?"Data Asesmen Nasional dan Rapor Pendidikan, bukan diisi sekolah":
      b.n<=4?"Observasi kelas, wawancara, dan bukti dokumen":
      b.n<=9?"Wawancara dan bukti dokumen":
      "Observasi lingkungan, wawancara, dan bukti dokumen";
    return[esc(akrLabelButir(b.n)),esc(b.komp+" — "+b.nama),
      esc(AKR_STATUS[st.kod].gloss+(st.catatan?" ("+st.catatan+")":"")),
      String(st.artefak.length),
      esc(d.penanggung[String(b.n)]||"belum diisi"),
      esc(d.tenggatButir[String(b.n)]?akrTglTampil(d.tenggatButir[String(b.n)]):"belum diisi"),
      esc(jalur)];});
  return akrKopDokumen("Register 14 Butir dan Hasil Belajar",
    k.ada+" dari 14 butir ada buktinya ("+k.persen+
    "% kelengkapan bukti, bukan perkiraan peringkat). "+
    d.artefak.length+" bukti sudah dipetakan. Tenggat akreditasi: "+
    (d.tenggat?akrTglTampil(d.tenggat):"belum diisi")+".")+
    akrTabelDokumen(["Butir","Komponen dan nama butir","Keadaan bukti",
      "Bukti tertaut","Penanggung jawab","Tenggat butir","Cara membuktikannya"],
      baris,"akr-dok-tabel-padat")+
    akrKakiDokumen("Ketua tim akreditasi","");
}
function akrHtmlAgenda(d,bagian){
  var v=akrVisitasi(d);
  var judulAgenda=bagian==="responden"?"Responden Wawancara Visitasi":"Agenda Visitasi";
  var html=akrKopDokumen(judulAgenda,
    bagian==="responden"
      ?"Daftar responden yang disiapkan sekolah. Murid dicatat sebagai kelompok atau kelas, tanpa nama pribadi."
      :"Susunan awal dari sekolah, ubah sesuai kesepakatan dengan asesor. Jadwal resmi dari asesor yang berlaku.");
  if(bagian!=="responden"){
  [["hari1","Hari 1",v.tanggal1],["hari2","Hari 2",v.tanggal2]].forEach(function(h){
    html+='<h2 class="akr-dok-h2">'+h[1]+" — "+
      esc(h[2]?akrTglTampil(h[2]):"tanggal belum diisi")+"</h2>"+
      akrTabelDokumen(["Jam","Kegiatan","Tempat","Pendamping"],
        (v.agenda[h[0]]||[]).map(function(blok){
          return[esc((blok.mulai||"-")+"–"+(blok.selesai||"-")),
            esc(blok.kegiatan||""),esc(blok.tempat||"-"),
            esc(blok.pendamping||"-")]}));});}
  if(bagian==="agenda"){
    html+=akrKakiDokumen("Ketua tim akreditasi","");return html;}
  html+='<h2 class="akr-dok-h2">Responden yang disiapkan</h2>';
  var baris=[];
  [["kepsek","Kepala sekolah"],["guru","Guru"],["orangtua","Orang tua"],
   ["murid","Murid (kelompok atau kelas, tanpa nama)"]].forEach(function(g){
    var daftar=v.responden[g[0]]||[];
    if(!daftar.length)baris.push([esc(g[1]),"<i>Belum dicatat.</i>","-","-"]);
    daftar.forEach(function(r){
      baris.push([esc(g[1]),esc(akrNamaResponden(g[0],r)),
        esc(g[0]==="murid"?"Kelompok murid":(r.peran||"-")),
        esc(r.butir?"Butir "+r.butir:"-")]);});});
  html+=akrTabelDokumen(["Kelompok","Nama / kelompok","Peran","Butir terkait"],baris)+
    akrKakiDokumen("Ketua tim akreditasi","");
  return html;
}
function akrHtmlBerkasFisik(d){
  var daftar=akrDaftarBerkasFisik(d);
  var siap=daftar.filter(function(b){return b.siap}).length;
  return akrKopDokumen("Daftar Berkas Fisik Siap Ditunjukkan",
    siap+" dari "+daftar.length+" berkas ditandai siap. Centang ulang di kertas saat berkas masuk map.")+
    akrTabelDokumen(["No","Kelompok","Berkas","Siap","Lokasi simpan","Cek ulang"],
      daftar.map(function(b,i){
        return[String(i+1),esc(b.kelompok),esc(b.nama),
          b.siap?"Siap":"Belum siap",
          esc(b.lokasi||"lokasi belum diisi"),"☐"];}))+
    akrKakiDokumen("Penanggung jawab berkas","");
}
function akrHtmlSpmi(d,siklus){
  var r=akrSpmiRingkasan(d,siklus);
  var html=akrKopDokumen("Catatan Tindak Lanjut SPMI Tahun Ajaran "+siklus.tahun,
    "Catatan tindak lanjut sekolah, bukan laporan resmi SPMI. Dokumen dan keputusan SPMI tetap milik sekolah.");
  html+='<table class="akr-dok-tabel akr-dok-identitas"><tbody>'+
    "<tr><td>Siklus</td><td>Dimulai "+esc(akrTglTampil(siklus.mulai))+
      ", status "+(siklus.status==="selesai"?"sudah ditutup":"berjalan")+"</td></tr>"+
    "<tr><td>Tim penjaminan mutu</td><td>"+
      esc((siklus.tim||[]).length?siklus.tim.map(function(x){
        return x.nama+" ("+x.peran+")"}).join("; "):"belum dicatat")+"</td></tr>"+
    "<tr><td>Ringkasan tindak lanjut</td><td>"+r.selesai+
      " selesai ada dasarnya, "+r.berjalan+" belum atau sedang dikerjakan, "+
      r.klaimSelesai+" klaim selesai belum ditunjukkan dasarnya, "+
      r.lewat+" lewat target.</td></tr></tbody></table>";
  AKR_SPMI_TAHAP.forEach(function(th){
    var t=akrSpmiTahap(siklus,th[0]);
    html+='<h2 class="akr-dok-h2">Tahap '+esc(th[1])+"</h2>"+
      '<p class="akr-dok-sub">'+esc(th[2])+"</p>";
    if(!t.catatan.length&&!t.tindak.length)
      html+='<p class="akr-dok-celah">Belum dicatat.'+
        (siklus.ditutup&&siklus.ditutup.celah&&siklus.ditutup.celah[th[0]]
          ?" Pernyataan celah saat siklus ditutup: "+
            esc(siklus.ditutup.celah[th[0]]):"")+"</p>";
    if(t.catatan.length)html+=akrTabelDokumen(["Tanggal","Pencatat","Catatan"],
      t.catatan.map(function(c){
        return[esc(akrTglTampil(c.tanggal)),esc(c.oleh||"-"),esc(c.teks||"")]}));
    if(t.tindak.length)html+=akrTabelDokumen(
      ["Tindak lanjut","Penanggung jawab","Target","Status","Butir terkait","Bukti / dasar"],
      t.tindak.map(function(x){
        return[esc(x.teks||""),esc(x.pj||"belum diisi"),
          esc(akrTanggalValid(x.tenggat)?akrTglTampil(x.tenggat):"belum diisi"),
          esc(akrSpmiStatusTampil(d,x)),esc(akrSpmiButirTeks(d,x)),
          esc(akrSpmiBuktiTeks(d,x)+(x.dasar?". Catatan hasil: "+x.dasar:"")+
            (x.asalTahun?". Terbawa dari siklus "+x.asalTahun:""))]}),
      "akr-dok-tabel-padat");
  });
  html+='<h2 class="akr-dok-h2">Bacaan Rapor Pendidikan (dicatat manual oleh sekolah)</h2>';
  html+=(siklus.rapor||[]).length
    ?akrTabelDokumen(["Indikator yang dibaca","Tanggal dibaca","Tindak lanjut terkait"],
      siklus.rapor.map(function(x){
        return[esc(x.indikator||""),esc(akrTglTampil(x.tanggal)),
          esc(x.tindakLanjut||"belum dicatat")]}))
    :'<p class="akr-dok-celah">Belum ada bacaan dicatat.</p>';
  if(siklus.ditutup)html+='<p class="akr-dok-sub">Siklus ditutup oleh '+
    esc(siklus.ditutup.oleh)+" pada "+esc(akrTglTampil(siklus.ditutup.kapan))+".</p>";
  (siklus.dibukaKembali||[]).forEach(function(x){
    html+='<p class="akr-dok-sub">Siklus dibuka kembali oleh '+esc(x.oleh)+
      " pada "+esc(akrTglTampil(x.kapan))+".</p>";});
  var ketua=(siklus.tim||[])[0];
  html+=akrKakiDokumen("Ketua tim penjaminan mutu",ketua?ketua.nama:"");
  return html;
}
function akrCetakDokumen(isiHtml){
  var area=document.getElementById("akr-area-cetak");
  if(!area){
    area=document.createElement("div");
    area.id="akr-area-cetak";area.setAttribute("aria-hidden","true");
    document.body.appendChild(area);}
  area.innerHTML='<div class="akr-dok">'+isiHtml+"</div>";
  document.body.dataset.printAkr="f4";
  var token=String(Date.now())+"-"+Math.random();
  document.body.dataset.printAkrToken=token;
  var bersihkan=function(){
    if(document.body.dataset.printAkrToken===token){
      delete document.body.dataset.printAkr;
      delete document.body.dataset.printAkrToken;}
    window.removeEventListener("afterprint",bersihkan);};
  window.addEventListener("afterprint",bersihkan);
  window.print();
  setTimeout(bersihkan,1000);
}
function akrPasangTombolCetak(el,d){
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-cetak]"),
   function(btn){btn.addEventListener("click",function(){
     var jenis=btn.getAttribute("data-akr-cetak"),dd=akrData();
     if(jenis==="register")akrCetakDokumen(akrHtmlRegister(dd));
     else if(jenis==="indeks")akrCetakDokumen(akrHtmlIndeks(dd));
     else if(jenis==="matriks")akrCetakDokumen(akrHtmlMatriks(dd));
     else if(jenis==="sampul-semua")akrCetakDokumen(akrHtmlSampul(dd,null));
     else if(jenis.indexOf("sampul-")===0)
       akrCetakDokumen(akrHtmlSampul(dd,jenis.slice(7)));
     else if(jenis==="agenda")akrCetakDokumen(akrHtmlAgenda(dd,"agenda"));
     else if(jenis==="responden")akrCetakDokumen(akrHtmlAgenda(dd,"responden"));
     else if(jenis==="berkas-fisik")akrCetakDokumen(akrHtmlBerkasFisik(dd));
   })});
}
function akrPilihanNormal(pilihan){
  /* r21 AKR-08/09/12: pilihan lama {indeks,sampul,dka,agenda} tetap
     terbaca persis (berkas gabungan lama), pilihan baru memisahkan
     dokumen utama, iklim, agenda, dan responden. */
  var p=akrObj(pilihan);
  if(typeof p.baru==="boolean")return p; /* sudah ternormalisasi */
  var baru=("dokumen" in p)||("iklim" in p)||("responden" in p);
  return{baru:baru,indeks:!!p.indeks,
    dokumen:baru?!!p.dokumen:!!p.indeks,
    iklim:baru?!!p.iklim:!!p.indeks,
    sampul:!!p.sampul,dka:!!p.dka,agenda:!!p.agenda,
    responden:baru?!!p.responden:!!p.agenda};
}
function akrBerkasPaket(snapshot,meta,pilihanMentah){
  var pilihan=akrPilihanNormal(pilihanMentah);
  var d=akrDataDariSnapshot(snapshot),berkas=[];
  var nomor=akrNomorBukti(d);
  function bungkus(isi){return akrBungkusTeks(isi,100)}
  if(pilihan.indeks){
    var isi=akrKepalaBerkas("INDEKS BUKTI PER BUTIR",meta)+
     "Kolom: No | Bukti | Tanggal | Kaitan dan bagian | "+
     "Penanggung jawab bukti | Tempat simpan.\n"+
     "Versi cetak F4 tersedia dari tombol Cetak indeks bukti di "+
     "Indeks Bukti.\n\n";
    var no=0;
    AKR_BUTIR.slice(0,14).forEach(function(b){
      var st=akrStatusButir(d,b.n);
      isi+="Butir "+b.n+": "+b.nama+" ["+b.komp+"]\nStatus: "+
       AKR_STATUS[st.kod].gloss+(st.catatan?", "+st.catatan:"")+
       ". Penanggung jawab butir: "+
       (d.penanggung[String(b.n)]||"belum diisi")+".\n";
      var daftar=akrArtefakButir(d,b.n);
      if(!daftar.length){no++;isi+="  "+no+". Belum ada bukti tertaut. "+
        "Celah ini terbuka.\n";}
      daftar.forEach(function(a){
        var t=akrTautan(a,b.n);no++;
        isi+="  "+no+". Bukti "+nomor[a.id]+": "+a.nama+" | "+
         akrTglTampil(a.tanggal)+" | kaitan "+(t?t.kekuatan:"belum diatur")+
         (t&&t.bagian?", bagian "+t.bagian:"")+
         " | penanggung jawab bukti "+(a.owner||"belum diisi")+
         " | tersimpan di "+(a.lokasi||"tempat simpan belum diisi")+".\n";});
      isi+="\n";});
    berkas.push({nama:"00-indeks-bukti.txt",isi:bungkus(isi+akrKakiBerkas())});
    var mat=akrKepalaBerkas("MATRIKS PEMETAAN BUKTI KE 14 BUTIR",meta)+
     "Bukan perkiraan peringkat. Versi cetak F4 tersedia dari tombol "+
     "Cetak matriks pemetaan di Pemetaan Bukti ke 14 Butir.\n\n";
    AKR_BUTIR.slice(0,14).forEach(function(b){
      var st=akrStatusButir(d,b.n),daftar=akrArtefakButir(d,b.n);
      var klaim=d.klaim[String(b.n)];
      mat+="Butir "+b.n+": "+b.nama+" ["+b.komp+"]\n"+
       "Keadaan: "+AKR_STATUS[st.kod].gloss+". Penanggung jawab: "+
       (d.penanggung[String(b.n)]||"belum diisi")+". Tenggat: "+
       (d.tenggatButir[String(b.n)]?akrTglTampil(d.tenggatButir[String(b.n)])
         :"belum diisi")+".\n"+
       "Celah: "+akrCelahButir(d,b,st)+"\n"+
       (klaim&&klaim.teks?"Klaim sekolah: "+klaim.teks+"\n":"")+
       "Bukti tertaut ("+daftar.length+"):\n";
      if(!daftar.length)mat+="  - Belum ada bukti tertaut.\n";
      daftar.forEach(function(a){
        var t=akrTautan(a,b.n);
        mat+="  - Bukti "+nomor[a.id]+": "+a.nama+", "+
         akrTglTampil(a.tanggal)+", kaitan "+(t?t.kekuatan:"belum diatur")+
         (t&&t.bagian?", bagian "+t.bagian:"")+", tersimpan di "+
         (a.lokasi||"tempat simpan belum diisi")+".\n";});
      mat+="\n";});
    berkas.push({nama:"matriks-pemetaan-14-butir.txt",
      isi:bungkus(mat+akrKakiBerkas())});
  }
  /* r21 AKR-08: dokumen utama dan iklim dipilih terpisah; pilihan
     lama tanpa kunci baru menghasilkan berkas gabungan lama persis. */
  function isiDokumenUtama(){
    var dok="Kelompok dokumen yang diunggah ke Sispena oleh sekolah sendiri:\n";
    AKR_DOK.forEach(function(kat){
      var s=akrDokStatus(d,kat),r=s.record,unggah=akrObj(r.unggah);
      var manual=akrObj(r.manual);
      dok+="- "+kat.nama+" ("+kat.sifat+"): "+AKR_STATUS[s.kod].gloss+
       (s.draf?", draf kerangka belum disahkan":"")+". "+
       "Penanggung jawab kategori: "+(r.penanggung||"belum diisi")+
       ". Target: "+(r.target?akrTglTampil(r.target):"belum diisi")+". "+
       (manual.nama?"Berkas dicatat manual: "+manual.nama+
         (manual.tanggal?", "+akrTglTampil(manual.tanggal):"")+
         ", tersimpan di "+(manual.lokasi||"tempat simpan belum diisi")+
         ", penanggung jawab berkas "+(manual.owner||"belum diisi")+". "
         :"Nama berkas manual belum dicatat. ")+
       (s.panen.length?"Artefak terkait di Indeks Bukti: "+
         s.panen.map(function(a){return "Bukti "+nomor[a.id]+": "+a.nama+
           ", "+akrTglTampil(a.tanggal)+", tersimpan di "+
           (a.lokasi||"tempat simpan belum diisi")+", penanggung jawab "+
           (a.owner||"belum diisi")}).join("; ")+". "
         :"Belum ada artefak kategori ini di Indeks Bukti. ")+
       (unggah.tanggal?"Diunggah ke Sispena "+akrTglTampil(unggah.tanggal)+
         " oleh "+(unggah.oleh||"sekolah")+", dicatat manual."
         :"Belum dicatat diunggah.")+"\n";});
    return dok;
  }
  function isiIklim(){
    var dok="Kelompok iklim butir 10 sampai 14, ditunjukkan dan "+
     "diobservasi saat visitasi. Isi kasus TPPK dan BK tidak dicatat "+
     "di aplikasi ini.\n";
    [10,11,12,13,14].forEach(function(n){
      var st=akrStatusButir(d,n);
      dok+="Butir "+n+" "+akrButir(n).nama+": "+AKR_STATUS[st.kod].gloss+
       (st.catatan?" ("+st.catatan+")":"")+
       ". Penanggung jawab butir: "+(d.penanggung[String(n)]||"belum diisi")+".\n";
      AKR_IKLIM[n].item.forEach(function(item){
        var si=akrIklimStatusItem(d,n,item);
        dok+="  - "+item.nama+": "+si.teks+
         (si.artefak?", Bukti "+nomor[si.artefak.id]+": "+si.artefak.nama+
          ", "+akrTglTampil(si.artefak.tanggal)+", tersimpan di "+
          (si.artefak.lokasi||"tempat simpan belum diisi")+
          ", penanggung jawab "+(si.artefak.owner||"belum diisi"):"")+".\n";});});
    return dok;
  }
  if(!pilihan.baru){
    if(pilihan.indeks)berkas.push({nama:"dokumen-utama-dan-iklim.txt",
      isi:bungkus(akrKepalaBerkas("DOKUMEN UTAMA DAN IKLIM",meta)+
        isiDokumenUtama()+"\n"+isiIklim()+akrKakiBerkas())});
  }else{
    if(pilihan.dokumen)berkas.push({nama:"dokumen-utama.txt",
      isi:bungkus(akrKepalaBerkas("DOKUMEN UTAMA",meta)+
        isiDokumenUtama()+akrKakiBerkas())});
    if(pilihan.iklim)berkas.push({nama:"iklim-butir-10-14.txt",
      isi:bungkus(akrKepalaBerkas("IKLIM BUTIR 10 SAMPAI 14",meta)+
        isiIklim()+akrKakiBerkas())});
  }
  if(pilihan.sampul){
    AKR_BUTIR.slice(0,14).forEach(function(b){
      var st=akrStatusButir(d,b.n);
      var isi=akrKepalaBerkas("SAMPUL MAP BUTIR "+
        String(b.n).padStart(2,"0"),meta)+
       "Versi cetak F4 satu lembar per butir tersedia dari tombol "+
       "Cetak sampul map di Pemetaan Bukti ke 14 Butir.\n\n"+
       "Butir "+b.n+": "+b.nama+"\nKomponen: "+b.komp+"\nStatus: "+
       AKR_STATUS[st.kod].gloss+(st.catatan?", "+st.catatan:"")+
       "\nPenanggung jawab: "+(d.penanggung[String(b.n)]||"belum diisi")+
       "\nTenggat butir: "+(d.tenggatButir[String(b.n)]
         ?akrTglTampil(d.tenggatButir[String(b.n)]):"belum diisi")+
       "\n\nBukti di map ini:\n";
      var daftar=akrArtefakButir(d,b.n);
      if(!daftar.length)isi+="Belum ada bukti tertaut. Celah ini terbuka.\n";
      daftar.forEach(function(a,i){
        var t=akrTautan(a,b.n);
        isi+=(i+1)+". Bukti "+nomor[a.id]+": "+a.nama+", "+
         akrTglTampil(a.tanggal)+", kaitan "+(t?t.kekuatan:"belum diatur")+
         (t&&t.bagian?", bagian "+t.bagian:"")+", tersimpan di "+
         (a.lokasi||"tempat simpan belum diisi")+".\n";});
      isi+="\nRuang stempel / paraf pemeriksa map: ....................\n";
      berkas.push({nama:"sampul-map/sampul-map-butir-"+
        String(b.n).padStart(2,"0")+".txt",
        isi:bungkus(isi+akrKakiBerkas())});
    });
  }
  if(pilihan.dka){
    /* r20: hanya DKA lolos gerbang yang masuk ZIP. Ekspor gabungan
       tidak dibuat selama salin final terkunci (AKR-06). */
    AKR_BUTIR.slice(0,14).forEach(function(b){
      if(akrDkaGateEkspor(d,b.n).length)return;
      berkas.push({nama:"dka/dka-butir-"+String(b.n).padStart(2,"0")+".txt",
        isi:bungkus(akrDkaEksporDraf(d,b.n))});
    });
    var lain=akrKepalaBerkas("IDENTIFIKASI BUKTI KINERJA LAIN",meta)+
     "Bukti yang disebut di sini tidak diunggah. Bukti ini ditunjukkan "+
     "ke asesor saat visitasi.\n\n";
    AKR_BUTIR.slice(0,14).forEach(function(b){
      lain+="Butir "+b.n+": "+b.nama+"\n";
      var daftar=akrDkaBuktiLain(d,b.n);
      lain+=(daftar.length?daftar.map(function(x){return "- "+x}).join("\n")
        :"- belum ada yang dicatat")+"\n"+
        "Dokumen utama terkait butir "+b.n+" (diunggah terpisah, tidak masuk daftar sebut):\n"+
        (akrDkaDokumenUtamaTerkait(d,b.n).length
          ?akrDkaDokumenUtamaTerkait(d,b.n).map(function(x){return "- "+x}).join("\n")
          :"- belum ada artefak kategori dokumen utama tertaut")+"\n\n";});
    berkas.push({nama:"dka/identifikasi-bukti-kinerja-lain.txt",
      isi:bungkus(lain+akrKakiBerkas())});
  }
  /* r21 AKR-09/20: agenda dan responden dipilih terpisah; murid
     hanya kelompok/kelas. Pilihan lama menggabungkan keduanya dalam
     agenda-visitasi.txt seperti sebelumnya. */
  var v=akrVisitasi(d);
  function isiAgenda(){
    var isi2="Susunan awal dari kami, ubah sesuai kesepakatan dengan asesor. "+
     "Jadwal resmi dari asesor yang berlaku. Versi cetak F4 tersedia "+
     "dari tombol Cetak agenda visitasi saja di Persiapan Visitasi.\n"+
     "Tanggal hari 1: "+
     (v.tanggal1?akrTglTampil(v.tanggal1):"belum diisi")+
     ". Tanggal hari 2: "+(v.tanggal2?akrTglTampil(v.tanggal2):"belum diisi")+
     ".\n\n";
    [["hari1","Hari 1"],["hari2","Hari 2"]].forEach(function(h){
      isi2+=h[1]+":\n";
      var blok=v.agenda[h[0]]||[];
      if(!blok.length)isi2+="- belum ada kegiatan dicatat\n";
      blok.forEach(function(b,i){
        isi2+=(i+1)+". "+(b.mulai||"-")+" sampai "+(b.selesai||"-")+": "+
         b.kegiatan+(b.tempat?", di "+b.tempat:"")+
         (b.pendamping?", pendamping "+b.pendamping:"")+".\n";});
      isi2+="\n";});
    return isi2;
  }
  function isiResponden(){
    var isi2="Responden yang disiapkan. Murid dicatat sebagai kelompok "+
     "atau kelas, tanpa nama pribadi. Versi cetak F4 tersedia dari "+
     "tombol Cetak daftar responden saja di Persiapan Visitasi.\n\n";
    [["kepsek","Kepala sekolah"],["guru","Guru"],["orangtua","Orang tua"],
     ["murid","Murid (kelompok atau kelas, tanpa nama)"]].forEach(function(g){
      isi2+=g[1]+":\n";
      var daftar=v.responden[g[0]]||[];
      if(!daftar.length)isi2+="- belum dicatat\n";
      daftar.forEach(function(r,i){
        isi2+=(i+1)+". "+akrNamaResponden(g[0],r)+
         (g[0]!=="murid"&&r.peran?", "+r.peran:"")+
         (r.butir?", butir terkait "+r.butir:"")+".\n";});});
    return isi2;
  }
  if(!pilihan.baru){
    if(pilihan.agenda)berkas.push({nama:"agenda-visitasi.txt",
      isi:bungkus(akrKepalaBerkas("AGENDA VISITASI",meta)+isiAgenda()+
        isiResponden()+akrKakiBerkas())});
  }else{
    if(pilihan.agenda)berkas.push({nama:"agenda-visitasi.txt",
      isi:bungkus(akrKepalaBerkas("AGENDA VISITASI",meta)+isiAgenda()+
        akrKakiBerkas())});
    if(pilihan.responden)berkas.push({nama:"responden-visitasi.txt",
      isi:bungkus(akrKepalaBerkas("RESPONDEN WAWANCARA VISITASI",meta)+
        isiResponden()+akrKakiBerkas())});
  }
  if(pilihan.agenda){
    var fisik=akrDaftarBerkasFisik(d);
    var siap=fisik.filter(function(b){return b.siap}).length;
    var isi3=akrKepalaBerkas("DAFTAR BERKAS FISIK SIAP DITUNJUKKAN",meta)+
     siap+" dari "+fisik.length+" berkas ditandai siap. Versi cetak F4 "+
     "tersedia dari tombol Cetak daftar berkas fisik di Persiapan "+
     "Visitasi.\n\n";
    fisik.forEach(function(b,i){
      isi3+=(i+1)+". ["+(b.siap?"siap":"belum siap")+"] "+b.nama+
       " ("+b.kelompok+"). Lokasi simpan: "+
       (b.lokasi||"lokasi belum diisi")+".\n";});
    berkas.push({nama:"daftar-berkas-fisik.txt",
      isi:bungkus(isi3+akrKakiBerkas())});
  }
  return berkas;
}
function akrRingkasanCelah(celah){
  var r={total:celah.length,butir:0,dka:0,dokumenUtama:0,
    berkasFisik:0,iklim:0,lainnya:0};
  celah.forEach(function(c){
    if(/^DKA butir/.test(c))r.dka++;
    else if(/^Butir \d/.test(c))r.butir++;
    else if(/^Dokumen utama/.test(c))r.dokumenUtama++;
    else if(/^Berkas fisik/.test(c))r.berkasFisik++;
    else if(/^Item iklim/.test(c))r.iklim++;
    else r.lainnya++;});
  return r;
}
var AKR_PILIHAN_LABEL={indeks:"Indeks bukti dan matriks pemetaan 14 butir",
  dokumen:"Dokumen utama (nama berkas, lokasi, penanggung jawab)",
  iklim:"Iklim butir 10 sampai 14",sampul:"Sampul map butir 01 sampai 14",
  dka:"Teks DKA per butir yang lolos gerbang dan Identifikasi Bukti Kinerja Lain",
  agenda:"Agenda visitasi dan daftar berkas fisik",
  responden:"Daftar responden wawancara (murid kelompok/kelas)"};
function akrManifestPaket(snapshot,meta,pilihanMentah){
  var pilihan=akrPilihanNormal(pilihanMentah);
  var d=akrDataDariSnapshot(snapshot);
  var berkas=akrBerkasPaket(snapshot,meta,pilihan);
  var daftar=berkas.map(function(b){
    return{nama:b.nama,ukuran:new TextEncoder().encode(b.isi).length,
      sha256:akrSha256(b.isi)}});
  var gabungan=akrSha256(daftar.map(function(x){
    return x.nama+":"+x.sha256}).join("\n"));
  var celah=akrCelahTerbuka(d);
  var manifest={
    paket:"Paket visitasi DewantoroLABS, draf internal",
    versiPaket:meta.versi,dibekukan:meta.kapan,oleh:meta.oleh,
    sekolah:meta.sekolah||"",instrumen:AKR_INSTRUMEN,
    redaksiIndikator:"belum terkunci dari Panduan Penjelasan resmi",
    label:"DRAFT INTERNAL",
    pilihanEkspor:{indeks:pilihan.indeks,dokumen:pilihan.dokumen,
      iklim:pilihan.iklim,sampul:pilihan.sampul,dka:pilihan.dka,
      agenda:pilihan.agenda,responden:pilihan.responden},
    ringkasanCelah:akrRingkasanCelah(celah),
    checksumMencakup:daftar.map(function(x){return x.nama}),
    checksumTidakMencakup:["MANIFEST.txt","manifest.json"],
    dkaGabungan:"tidak ikut paket: salin final dan ekspor gabungan "+
      "terkunci selama redaksi indikator belum dikunci",
    hitungan:{artefak:d.artefak.length,
      tautan:d.artefak.reduce(function(s,a){
        return s+(a.tautan||[]).length},0),berkas:daftar.length},
    berkas:daftar,checksumGabungan:gabungan,celahTerbuka:celah,
    catatan:"Checksum membuktikan berkas tidak berubah sejak ekspor, "+
      "bukan membuktikan isi bukti benar. Berkas MANIFEST.txt dan "+
      "manifest.json tidak masuk daftar checksum karena daftar itu ada "+
      "di dalam keduanya. Pengisian dan pengiriman di Sispena "+
      "dilakukan sekolah sendiri.",
    disclaimer:"Alat bantu persiapan bukti DewantoroLABS, bukan produk "+
      "resmi BSANP. Tidak menjamin status, peringkat, atau kenaikan "+
      "peringkat akreditasi."};
  var txt="MANIFEST PAKET VISITASI VERSI "+meta.versi+"\n"+
   "DRAFT INTERNAL, label draf persiapan sekolah.\nInstrumen "+
   AKR_INSTRUMEN+". Redaksi indikator belum terkunci dari Panduan "+
   "Penjelasan resmi.\nDibekukan "+meta.kapanTampil+" oleh "+meta.oleh+
   ".\nSekolah: "+(meta.sekolah||"nama sekolah belum diisi")+
   "\nArtefak: "+manifest.hitungan.artefak+". Tautan: "+
   manifest.hitungan.tautan+". Berkas isi: "+daftar.length+
   ".\nChecksum gabungan SHA-256: "+gabungan+
   "\nChecksum gabungan mencakup "+daftar.length+
   " berkas isi di bawah. MANIFEST.txt dan manifest.json tidak masuk "+
   "checksum gabungan karena daftar checksum ada di dalam keduanya; "+
   "itu dinyatakan apa adanya, bukan berarti manifest terverifikasi."+
   "\n\nPilihan ekspor yang dipilih eksplisit saat membekukan:\n"+
   Object.keys(AKR_PILIHAN_LABEL).map(function(k){
     return "- "+AKR_PILIHAN_LABEL[k]+": "+
       (pilihan[k]?"ikut paket":"tidak ikut paket")}).join("\n")+
   "\n\nRingkasan celah terbuka: "+celah.length+" catatan (butir "+
   manifest.ringkasanCelah.butir+", DKA "+manifest.ringkasanCelah.dka+
   ", dokumen utama "+manifest.ringkasanCelah.dokumenUtama+
   ", berkas fisik "+manifest.ringkasanCelah.berkasFisik+
   ", iklim "+manifest.ringkasanCelah.iklim+", lainnya "+
   manifest.ringkasanCelah.lainnya+"). Rincian lengkapnya di bawah."+
   "\n\nDaftar berkas:\n"+
   daftar.map(function(x){return "- "+x.nama+" ("+x.ukuran+
     " byte) SHA-256 "+x.sha256}).join("\n")+
   "\n\nCelah terbuka saat paket dibekukan ("+celah.length+"):\n"+
   (celah.length?celah.map(function(c){return "- "+c}).join("\n")
     :"- tidak ada celah tercatat")+
   "\n\n"+manifest.catatan+"\n"+manifest.disclaimer+"\n";
  txt=akrBungkusTeks(txt,100);
  return{berkas:berkas,daftar:daftar,gabungan:gabungan,celah:celah,
    manifest:manifest,manifestTxt:txt,
    manifestJson:JSON.stringify(manifest,null,2)+"\n"};
}
function akrUnduhPaket(ekspor){
  var meta={versi:ekspor.versi,kapan:ekspor.kapan,oleh:ekspor.oleh,
    sekolah:ekspor.snapshot.sekolah||"",
    kapanTampil:akrTglTampil(String(ekspor.kapan).slice(0,10))};
  var hasil=akrManifestPaket(ekspor.snapshot,meta,ekspor.pilihan);
  var awalan="paket-visitasi-v"+ekspor.versi+"/";
  var semua=[{nama:awalan+"MANIFEST.txt",isi:hasil.manifestTxt},
    {nama:awalan+"manifest.json",isi:hasil.manifestJson}]
    .concat(hasil.berkas.map(function(b){
      return{nama:awalan+b.nama,isi:b.isi}}));
  var blob=akrZipBuat(semua);
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="paket-visitasi-v"+ekspor.versi+"-"+
    String(ekspor.kapan).slice(0,10)+".zip";
  a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},800);
  return hasil;
}
var akrVisFase="persiapan",akrVisPesan="",akrVisUndo=null;
var akrCariKata="",akrCariStatus="",akrCariButir="",akrCariRiwayat=[];
var akrEksporPilihan={indeks:true,dokumen:true,iklim:true,sampul:true,
  dka:true,agenda:true,responden:true};
var akrPeriksaHasil="";
function akrDurasiHari(blok){
  var total=0;
  (blok||[]).forEach(function(b){
    function menit(t){var p=String(t||"").replace(".",":").split(":");
      return p.length===2?Number(p[0])*60+Number(p[1]):NaN}
    var a=menit(b.mulai),z=menit(b.selesai);
    if(!isNaN(a)&&!isNaN(z)&&z>a)total+=z-a});
  return total;
}
function akrCariBukti(d,kata,status,butir){
  var q=String(kata||"").trim().toLowerCase(),hasil=[];
  function masuk(skor,obj){hasil.push(Object.assign({skor:skor},obj))}
  d.artefak.forEach(function(a){
    (a.tautan||[]).forEach(function(t){
      var b=akrButir(t.butir);if(!b)return;
      var st=akrStatusButir(d,t.butir).kod;
      if(status&&st!==status)return;
      if(butir&&String(t.butir)!==String(butir))return;
      var skor=null;
      if(!q)skor=3;
      else if(String(t.butir)===q)skor=0;
      else if(String(a.id).toLowerCase()===q)skor=0;
      else if(String(a.nama||"").toLowerCase().indexOf(q)>=0)skor=1;
      else if(String(t.bagian||"").toLowerCase().indexOf(q)>=0)skor=1;
      else if((b.nama+" "+b.komp+" "+(a.lokasi||"")+" "+(a.owner||""))
        .toLowerCase().indexOf(q)>=0)skor=2;
      if(skor!==null)masuk(skor,{id:a.id,nama:a.nama,tanggal:a.tanggal,
        lokasi:a.lokasi||"",owner:a.owner||"",butir:t.butir,
        namaButir:b.nama,kekuatan:t.kekuatan,bagian:t.bagian||"",
        status:st,jumlahAgregat:a.jumlahAgregat});
    });
  });
  AKR_DOK.filter(function(k){return !k.pendukung}).forEach(function(kat){
    var s=akrDokStatus(d,kat),m=s.manual;
    if(!m||!m.nama)return;
    if(status&&s.kod!==status)return;
    if(butir&&kat.butir.indexOf(Number(butir))<0)return;
    if(q&&(kat.nama+" "+m.nama+" "+(m.lokasi||"")).toLowerCase()
        .indexOf(q)<0)return;
    masuk(2,{id:"dokumen-"+kat.id,nama:m.nama,tanggal:m.tanggal,
      lokasi:m.lokasi||"",owner:m.owner||"",butir:kat.butir[0],
      namaButir:kat.nama+" (dokumen utama)",kekuatan:"langsung",
      bagian:"",status:s.kod});
  });
  hasil.sort(function(x,y){return x.skor-y.skor||
    Number(x.butir)-Number(y.butir)||x.nama.localeCompare(y.nama)});
  return hasil;
}
var akrVisAlat="persiapan";
function gambarAkreditasiVisitasi(alat){
  var el=akrEl();if(!el)return;
  if(!akrTerbuka()){el.innerHTML="";return}
  if(alat==="ekspor"||alat==="persiapan")akrVisAlat=alat;
  if(akrVisAlat==="ekspor")akrVisFase="ekspor";
  else if(akrVisFase==="ekspor")akrVisFase="persiapan";
  var d=akrData(),v=akrVisitasi(d);
  var terakhir=v.ekspor.length?v.ekspor[v.ekspor.length-1]:null;
  var celah=akrCelahTerbuka(d);
  var ringkas=(v.tanggal1&&v.tanggal2
    ?"Visitasi "+akrTglTampil(v.tanggal1)+" sampai "+akrTglTampil(v.tanggal2)+". "
    :"Tanggal visitasi belum diisi. ")+
   (terakhir?"Paket terakhir versi "+terakhir.versi+", dibekukan "+
     akrTglTampil(String(terakhir.kapan).slice(0,10))+". "
     :"Paket belum pernah dibekukan. ")+
   "Celah terbuka "+celah.length+" catatan.";
  var html=(akrVisAlat==="ekspor"
   ?akrKepala("Ekspor Paket Akreditasi",
    "Tinjau isi paket bukti, bekukan menjadi versi tertentu, lalu unduh dan periksa berkasnya. "+ringkas)
   :akrKepala("Persiapan Visitasi",
    "Siapkan agenda dua hari, responden wawancara, dan berkas fisik, lalu cari bukti dengan cepat saat hari visitasi. "+ringkas))+
   akrNavAkr(akrVisAlat==="ekspor"?"ekspor-paket-akreditasi":"persiapan-visitasi")+
   (akrVisAlat==="ekspor"?""
   :'<div class="akr-fase" role="group" aria-label="Fase persiapan visitasi" data-akr-item-section="__sembunyi">'+
   [["persiapan","1. Persiapan"],
    ["mode","2. Mode Visitasi: cari bukti cepat"]].map(function(f){
      return '<button type="button" data-akr-vis-fase="'+f[0]+
       '" aria-pressed="'+(akrVisFase===f[0])+'">'+f[1]+"</button>"}).join("")+
   "</div>")+
   (akrVisPesan?'<p class="pesan ok" role="status">'+esc(akrVisPesan)+"</p>":"")+
   (akrVisUndo?'<div class="note" role="status">'+esc(akrVisUndo.teks)+
     ' <button type="button" id="akrVisBtnUndo">Urungkan penghapusan kegiatan</button></div>':"");
  if(akrVisFase==="persiapan"){
    html+='<section class="blok" data-akr-item-section="visitasi-agenda"><h3>Agenda dua hari visitasi</h3>'+
     '<div class="aksi"><button type="button" data-akr-cetak="agenda">Cetak agenda visitasi saja (F4)</button>'+
     '<button type="button" data-akr-cetak="responden">Cetak daftar responden saja (F4)</button></div>'+
     '<p class="ket">Agenda dan responden dicetak terpisah. Responden murid tampil sebagai kelompok atau kelas, tanpa nama pribadi.</p>'+
     '<p class="ket">Susunan awal dari kami, ubah sesuai kesepakatan '+
     'dengan asesor. Jadwal resmi dari asesor yang berlaku. Visitasi '+
     'berlangsung dua hari, minimal lima jam per hari.</p>'+
     '<form class="form" id="akrVisFormTanggal">'+
     '<label>Tanggal hari 1<input type="date" name="tanggal1" value="'+
     esc(v.tanggal1)+'"></label>'+
     '<label>Tanggal hari 2<input type="date" name="tanggal2" value="'+
     esc(v.tanggal2)+'"></label>'+
     '<div class="aksi"><button type="submit">Simpan tanggal visitasi</button></div></form>';
    [["hari1","Hari 1"],["hari2","Hari 2"]].forEach(function(h){
      var blok=v.agenda[h[0]]||[],durasi=akrDurasiHari(blok);
      html+="<h4>"+h[1]+" ("+(durasi/60).toFixed(1).replace(".",",")+
       " jam terjadwal)</h4>"+
       (durasi<300?'<p class="kunci">Total kegiatan '+h[1]+
        ' masih di bawah lima jam. Tambah atau panjangkan kegiatan '+
        'sesuai kesepakatan dengan asesor.</p>':"");
      blok.forEach(function(b,i){
        html+='<form class="form akr-vis-baris" data-akr-vis-blok="'+
         h[0]+":"+i+'">'+
         '<label>Jam mulai<input name="mulai" value="'+esc(b.mulai)+
         '" placeholder="08.00"></label>'+
         '<label>Jam selesai<input name="selesai" value="'+esc(b.selesai)+
         '" placeholder="09.00"></label>'+
         '<label>Kegiatan<input name="kegiatan" value="'+esc(b.kegiatan)+
         '"></label>'+
         '<label>Tempat<input name="tempat" value="'+esc(b.tempat||"")+
         '"></label>'+
         '<label>Pendamping<input name="pendamping" value="'+
         esc(b.pendamping||"")+'"></label>'+
         '<div class="aksi"><button type="submit">Simpan kegiatan '+
         esc(b.kegiatan)+'</button>'+
         '<button type="button" data-akr-vis-naik="'+h[0]+":"+i+
         '" aria-label="Pindah kegiatan '+esc(b.kegiatan)+' ke atas">Naik</button>'+
         '<button type="button" data-akr-vis-turun="'+h[0]+":"+i+
         '" aria-label="Pindah kegiatan '+esc(b.kegiatan)+' ke bawah">Turun</button>'+
         '<button type="button" data-akr-vis-hapus="'+h[0]+":"+i+
         '">Hapus kegiatan '+esc(b.kegiatan)+"</button></div></form>";
      });
      html+='<div class="aksi"><button type="button" data-akr-vis-tambah="'+
       h[0]+'">Tambah kegiatan '+h[1].toLowerCase()+"</button></div>";
    });
    html+="</section>";
    html+='<section class="blok" data-akr-item-section="visitasi-responden"><h3>Responden wawancara</h3>'+
     '<p class="ket">Wawancara dilakukan acak dan dicocokkan antar '+
     'responden. Siapkan orang yang bisa menjawab sesuai bukti dan DKA. '+
     'Nomor telepon tidak dicatat di aplikasi ini. Responden murid '+
     'hanya dicatat sebagai kelompok atau kelas, tanpa nama pribadi; '+
     'catatan nama pribadi ditolak dan tidak ditampilkan di cetak '+
     'maupun paket.</p>';
    [["kepsek","Kepala sekolah","Nama responden"],
     ["guru","Guru","Nama responden"],
     ["orangtua","Orang tua","Nama responden"],
     ["murid","Murid","Kelompok atau kelas"]].forEach(function(g){
      html+="<h4>"+g[1]+"</h4>";
      var daftar=v.responden[g[0]]||[];
      if(!daftar.length)html+='<p class="ket">Belum ada responden '+
       g[1].toLowerCase()+" dicatat.</p>";
      daftar.forEach(function(r,i){
        html+='<div class="akr-vis-baris"><p><b>'+esc(akrNamaResponden(g[0],r))+"</b>"+
         (g[0]!=="murid"&&r.peran?", "+esc(r.peran):"")+
         (g[0]==="murid"&&!akrMuridAman(r.nama)
           ?' <span class="ket">Catatan lama ini tidak ditampilkan sebagai nama pribadi di cetak dan paket. Hapus lalu catat ulang sebagai kelompok atau kelas.</span>':"")+
         (r.butir?", butir terkait "+esc(r.butir):"")+
         (r.butir?' <button type="button" data-akr-buka-tool="penyusun-dka" data-akr-butir="'+esc(r.butir)+'">Lihat DKA butir '+esc(r.butir)+'</button>':"")+
         '</p><button type="button" data-akr-vis-responden-hapus="'+
         g[0]+":"+i+'">Hapus responden '+esc(akrNamaResponden(g[0],r))+"</button></div>"});
      html+='<form class="form" data-akr-vis-responden="'+g[0]+'">'+
       '<label>'+g[2]+'<input name="nama" required></label>'+
       '<label>Peran<input name="peran"></label>'+
       '<label>Butir yang mungkin ditanyakan<select name="butir">'+
       '<option value="">Belum ditentukan</option>'+
       AKR_BUTIR.slice(0,14).map(function(b){
         return '<option value="'+b.n+'">Butir '+b.n+": "+esc(b.nama)+
          "</option>"}).join("")+"</select></label>"+
       '<div class="aksi"><button type="submit">Tambah responden '+
       g[1].toLowerCase()+"</button></div></form>";
    });
    html+="</section>";
    html+='<section class="blok" data-akr-item-section="visitasi-berkas"><h3>Berkas fisik siap ditunjukkan</h3>'+
     '<div class="aksi"><button type="button" data-akr-cetak="berkas-fisik">Cetak daftar berkas fisik (F4)</button></div>'+
     '<p class="ket">Centang yang sudah siap dan catat lokasi simpannya. '+
     'Bukti pendukung ditunjukkan saat visitasi, tidak diunggah.</p>'+
     '<form id="akrVisFormBerkas">';
    var daftarBerkas=AKR_BUTIR.slice(0,14).map(function(b){
        return{id:"map-"+b.n,nama:"Map butir "+b.n+": "+b.nama}})
      .concat(AKR_DOK.filter(function(k){return !k.pendukung})
        .map(function(k){return{id:"dok-"+k.id,nama:k.nama}}))
      .concat([{id:"ibkl",nama:"Identifikasi Bukti Kinerja Lain"}]);
    daftarBerkas.forEach(function(b){
      var r=akrObj(v.berkas[b.id]);
      html+='<div class="akr-vis-baris"><label style="display:flex;gap:8px;'+
       'align-items:center;min-height:44px">'+
       '<input type="checkbox" name="siap-'+b.id+'" style="width:auto;'+
       'min-height:44px"'+(r.siap?" checked":"")+"> Siap: "+esc(b.nama)+
       '</label><label>Lokasi simpan '+esc(b.nama)+
       '<input name="lokasi-'+b.id+'" value="'+esc(r.lokasi||"")+
       '" style="width:100%;min-height:44px;padding:9px 11px;border:1px '+
       'solid var(--garis-kuat);border-radius:8px;background:var(--kartu);'+
       'color:var(--tinta);font:inherit"></label></div>'});
    html+='<div class="aksi"><button type="submit" class="utama">Simpan daftar berkas fisik</button></div></form></section>';
    html+='<section class="blok" data-akr-item-section="visitasi-celah"><h3>Celah terbuka sebelum hari visitasi</h3>'+
     (celah.length?"<ul>"+celah.map(function(c){
        return "<li>"+esc(c)+"</li>"}).join("")+"</ul>"
      :'<p class="ket">Tidak ada celah tercatat dari data saat ini.</p>')+
     '<div class="aksi"><button type="button" class="utama" '+
     'data-akr-buka-tool="ekspor-paket-akreditasi" data-akr-item="ekspor-tinjau">Tinjau paket bukti untuk diekspor</button></div></section>';
  }
  if(akrVisFase==="ekspor"){
    var snapshot=akrSnapshotPaket(d);
    var meta={versi:(terakhir?terakhir.versi+1:1),kapan:new Date().toISOString(),
      oleh:(profilBersama().namaPengguna||"Pengguna perangkat ini"),
      sekolah:snapshot.sekolah,kapanTampil:akrTglTampil(akrHariIni())};
    var pratinjau=akrManifestPaket(snapshot,meta,akrEksporPilihan);
    var berubah=terakhir&&terakhir.dataHash!==
      akrSha256(JSON.stringify(snapshot));
    html+='<section class="blok" data-akr-item-section="ekspor-tinjau"><h3>Ekspor paket bukti versi '+meta.versi+'</h3>'+
     '<p class="ket">Paket ini untuk dicetak dan ditunjukkan. Pengisian '+
     'dan pengiriman di Sispena dilakukan sekolah sendiri. Aplikasi ini '+
     'tidak mengirim apa pun ke Sispena. Berkas paket berlabel DRAFT '+
     'INTERNAL dan instrumen '+AKR_INSTRUMEN+'.</p>'+
     '<p class="ket">Mencetak map dan indeks lebih enak dari komputer. '+
     'Di HP Anda bisa meninjau isi dan mengunduh paketnya.</p>'+
     (berubah?'<p class="kunci">Data berubah sejak versi '+
       terakhir.versi+' dibekukan. Ekspor ulang sebelum mencetak supaya '+
       'cetakan sama dengan data yang Anda lihat.</p>':"")+
     '<h4>Isi paket yang akan dibekukan</h4>'+
     [["indeks","Indeks bukti dan matriks pemetaan 14 butir"],
      ["dokumen","Dokumen utama: nama berkas, lokasi, dan penanggung jawab tiap kategori"],
      ["iklim","Iklim butir 10 sampai 14"],
      ["sampul","Sampul map butir 01 sampai 14"],
      ["dka","Teks DKA per butir yang lolos gerbang dan Identifikasi Bukti Kinerja Lain"],
      ["agenda","Agenda visitasi dan daftar berkas fisik"],
      ["responden","Daftar responden wawancara, murid sebagai kelompok atau kelas"]].map(function(p){
        return '<label style="display:flex;gap:8px;align-items:center;'+
         'min-height:44px"><input type="checkbox" data-akr-ekspor-pilihan="'+
         p[0]+'" style="width:auto;min-height:44px"'+
         (akrEksporPilihan[p[0]]?" checked":"")+"> "+p[1]+"</label>"}).join("")+
     '<p class="ket">Ekspor gabungan DKA tidak ikut paket selama salin final terkunci. DKA yang kosong, lebih dari 1.000 karakter, atau masih memuat rangka [..] tidak ikut paket dan sebabnya tercatat di celah terbuka. Semua berkas paket berlabel DRAFT INTERNAL.</p>'+
     '<p class="ket">Manifest selalu ikut. Daftar berkas isi ('+
     pratinjau.daftar.length+" berkas):</p><ul>"+
     pratinjau.daftar.map(function(x){
       return "<li>"+esc(x.nama)+" ("+x.ukuran+" byte)</li>"}).join("")+
     "</ul>"+
     '<h4>Celah terbuka yang ikut tercatat di manifest ('+celah.length+')</h4>'+
     (celah.length?"<ul>"+celah.map(function(c){
        return "<li>"+esc(c)+"</li>"}).join("")+"</ul>"
      :'<p class="ket">Tidak ada celah tercatat dari data saat ini.</p>')+
     '<p class="kunci">Periksa sebelum mengunduh: paket memuat nama '+
     'responden, penanggung jawab, dan lokasi berkas termasuk lokasi '+
     'arsip resmi. Isi kasus TPPK dan BK tidak ada di aplikasi ini dan '+
     'tidak ikut paket. Simpan paket hanya di tempat pribadi sekolah.</p>'+
     '</section><section class="blok" data-akr-item-section="ekspor-bekukan"><h3>Bekukan dan unduh ZIP</h3>'+
     '<p class="ket">Paket bukti versi '+meta.versi+' berlabel DRAFT INTERNAL. Periksa isi paket pada item Tinjau isi paket sebelum membekukan.</p>'+
     '<label style="display:flex;gap:8px;align-items:center;min-height:44px">'+
     '<input type="checkbox" id="akrEksporSadar" style="width:auto;'+
     'min-height:44px"> Saya sudah memeriksa isi paket dan celah '+
     'terbukanya</label>'+
     '<form class="form" id="akrVisFormEkspor">'+
     '<label>Nama pengekspor<input name="oleh" value="'+esc(meta.oleh)+
     '"></label><div class="aksi">'+
     '<button type="submit" class="utama" id="akrBtnBekukan"'+
     (d.artefak.length?"":" disabled")+'>Bekukan dan unduh paket bukti versi '+
     meta.versi+"</button></div></form>"+
     (d.artefak.length?"":'<p class="ket">Belum ada bukti di Indeks Bukti. '+
       'Petakan bukti pertama di Indeks Bukti sebelum membekukan paket.</p>')+
     '<p class="ket" id="akrEksporSebab">Centang pernyataan pemeriksaan '+
     'di atas untuk membuka tombol bekukan.</p></section>';
    html+='<section class="blok" data-akr-item-section="ekspor-riwayat"><h3>Riwayat versi paket</h3>'+
     (v.ekspor.length?v.ekspor.slice().reverse().map(function(e){
        return '<div class="akr-vis-baris"><p><b>Versi '+e.versi+"</b>, "+
         esc(akrTglTampil(String(e.kapan).slice(0,10)))+", oleh "+
         esc(e.oleh)+". Celah saat itu: "+(e.celah||[]).length+
         ' catatan.<br><span class="akr-mono">Checksum gabungan: '+
         esc(e.checksumGabungan)+"</span></p>"+
         '<button type="button" data-akr-ekspor-unduh="'+e.versi+
         '">Unduh ulang paket versi '+e.versi+"</button></div>"}).join("")
      :'<p class="ket">Belum ada versi paket yang dibekukan.</p>')+
     '</section><section class="blok" data-akr-item-section="ekspor-periksa"><h3>Periksa paket terunduh</h3>'+
     '<p class="ket">Pilih berkas ZIP paket dari perangkat ini. Aplikasi '+
     'menghitung ulang checksum tiap berkas dan membandingkannya dengan '+
     'manifest di dalam paket.</p>'+
     '<label>Pilih berkas ZIP paket<input type="file" id="akrPeriksaFile" '+
     'accept=".zip" style="width:100%;min-height:44px"></label>'+
     (akrPeriksaHasil?'<div class="note" role="status">'+akrPeriksaHasil+
       "</div>":"")+
     '<div class="aksi"><button type="button" class="utama" '+
     'data-akr-buka-tool="persiapan-visitasi" data-akr-item="visitasi-mode">Mulai mode visitasi: cari bukti cepat</button></div></section>';
  }
  if(akrVisFase==="mode"){
    var sumber=terakhir?akrDataDariSnapshot(terakhir.snapshot):d;
    var hasil=akrCariBukti(sumber,akrCariKata,akrCariStatus,akrCariButir);
    html+='<section class="blok" data-akr-item-section="visitasi-mode"><h3>Mode visitasi: cari bukti</h3>'+
     '<p class="ket">'+(terakhir
       ?"Data paket versi "+terakhir.versi+", dibekukan "+
        akrTglTampil(String(terakhir.kapan).slice(0,10))+"."
       :"Belum ada paket beku, yang dicari data saat ini.")+
     ' Mode ini hanya membaca. Tidak ada edit, hapus, atau tambah bukti '+
     'dari mode ini.</p>'+
     '<form id="akrCariForm"><label for="akrCariInput">Cari nomor butir, '+
     'kata kunci, bagian dokumen, atau ID bukti</label>'+
     '<input class="akr-cari-besar" id="akrCariInput" type="search" '+
     'value="'+esc(akrCariKata)+'" autocomplete="off">'+
     '<div class="aksi"><button type="submit" class="utama">Cari bukti</button>'+
     '<button type="button" id="akrCariBersih">Bersihkan cari</button>'+
     '<button type="button" data-akr-buka-tool="persiapan-visitasi" data-akr-item="visitasi-agenda">Keluar dari mode visitasi</button></div></form>'+
     '<div class="akr-butir-grid" role="group" aria-label="Pilih nomor butir">'+
     AKR_BUTIR.slice(0,14).map(function(b){
       return '<button type="button" data-akr-cari-butir="'+b.n+
        '" aria-pressed="'+(String(akrCariButir)===String(b.n))+
        '" aria-label="Cari bukti butir '+b.n+" "+esc(b.nama)+'">'+b.n+
        "</button>"}).join("")+"</div>"+
     '<div class="akr-fase" role="group" aria-label="Saring status bukti">'+
     [["","Semua status"],["EVIDENCED","Ada buktinya"],
      ["CLAIMED","Baru diklaim"],["HOLLOW","Belum ada"],
      ["BASI","Bukti lama"]].map(function(s){
        return '<button type="button" data-akr-cari-status="'+s[0]+
         '" aria-pressed="'+(akrCariStatus===s[0])+'">'+s[1]+
         "</button>"}).join("")+"</div>"+
     (akrCariRiwayat.length?'<p class="ket">Cari terakhir sesi ini: '+
       akrCariRiwayat.map(function(k){
         return '<button type="button" data-akr-cari-ulang="'+esc(k)+'">'+
          esc(k)+"</button>"}).join(" ")+"</p>":"");
    if(akrCariStatus==="HOLLOW"){
      var hollow=AKR_BUTIR.slice(0,14).filter(function(b){
        return akrStatusButir(sumber,b.n).kod==="HOLLOW"});
      html+=hollow.length?hollow.map(function(b){
        return '<div class="akr-hasil"><p class="nama">Butir '+b.n+": "+
         esc(b.nama)+'</p><p>'+akrStatusHTML("HOLLOW")+
         '</p><p class="lokasi">Belum ada bukti tertaut.</p>'+
         '<p class="ket">Penanggung jawab: '+
         esc(sumber.penanggung[String(b.n)]||"belum diisi")+".</p></div>"}).join("")
       :'<p class="ket">Tidak ada butir berstatus Belum ada buktinya.</p>';
    }else if(!hasil.length){
      html+='<p class="ket">Tidak ada bukti yang cocok dengan kata "'+
       esc(akrCariKata||akrCariButir||"")+'". Lihat daftar butir 1 sampai '+
       '14 di atas, atau cari kata lain.</p>';
    }else{
      html+='<p class="ket">'+hasil.length+' hasil. Lokasi fisik tampil '+
       'paling besar.</p>'+hasil.map(function(r){
        var teksDka=akrDkaTeks(sumber,r.butir);
        return '<div class="akr-hasil"><p class="nama">'+esc(r.nama)+
         '</p><p class="lokasi">Lokasi: '+
         esc(r.lokasi||"tempat simpan belum diisi")+"</p><p>"+
         akrStatusHTML(r.status)+' <span class="ket">Butir '+r.butir+": "+
         esc(r.namaButir)+". Kaitan "+esc(r.kekuatan)+
         (r.bagian?", bagian "+esc(r.bagian):"")+". Tanggal "+
         esc(akrTglTampil(r.tanggal))+". Penanggung jawab "+
         esc(r.owner||sumber.penanggung[String(r.butir)]||"belum diisi")+
         ". ID "+esc(r.id)+".</span></p>"+
         (teksDka?'<details><summary>Lihat DKA butir '+r.butir+
           '</summary><pre class="akr-pratinjau">'+esc(teksDka)+
           "</pre></details>":"")+"</div>"}).join("");
    }
    html+="</section>";
  }
  el.innerHTML=html;akrVisPesan="";
  akrVisitasiPasang(el);
}
function akrVisitasiSimpanUbah(fn,pesan){
  var dd=akrData();dd.visitasi=akrVisitasi(dd);fn(dd,dd.visitasi);
  akrSimpan(dd);akrVisPesan=pesan;gambarAkreditasiVisitasi(akrVisAlat);
}
function akrVisitasiPasang(el){
  akrPasangTombolCetak(el,akrData());
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-vis-fase]"),
   function(btn){btn.addEventListener("click",function(){
     akrVisFase=btn.getAttribute("data-akr-vis-fase");
     gambarAkreditasiVisitasi(akrVisAlat);
     if(akrVisFase==="mode"){var inp=$("akrCariInput");
       if(inp)inp.focus()}})});
  var btnUndo=$("akrVisBtnUndo");
  if(btnUndo)btnUndo.addEventListener("click",function(){
    if(akrVisUndo&&akrVisUndo.pulihkan)akrVisUndo.pulihkan();
    akrVisUndo=null;akrVisPesan="Kegiatan agenda dikembalikan.";
    gambarAkreditasiVisitasi()});
  var formTanggal=$("akrVisFormTanggal");
  if(formTanggal)formTanggal.addEventListener("submit",function(e){
    e.preventDefault();
    akrVisitasiSimpanUbah(function(dd,v){
      v.tanggal1=e.target.tanggal1.value||"";
      v.tanggal2=e.target.tanggal2.value||"";
      if(v.tanggal1)dd.tenggat=v.tanggal1;
    },"Tanggal visitasi tersimpan.")});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-vis-blok]"),
   function(form){form.addEventListener("submit",function(e){
     e.preventDefault();
     var p=form.getAttribute("data-akr-vis-blok").split(":");
     akrVisitasiSimpanUbah(function(dd,v){
       v.agenda[p[0]][Number(p[1])]={mulai:e.target.mulai.value.trim(),
         selesai:e.target.selesai.value.trim(),
         kegiatan:e.target.kegiatan.value.trim(),
         tempat:e.target.tempat.value.trim(),
         pendamping:e.target.pendamping.value.trim()};
     },"Kegiatan agenda tersimpan.")})});
  function geser(attr,arah){
    Array.prototype.forEach.call(el.querySelectorAll("["+attr+"]"),
     function(btn){btn.addEventListener("click",function(){
       var p=btn.getAttribute(attr).split(":");
       akrVisitasiSimpanUbah(function(dd,v){
         var daftar=v.agenda[p[0]],i=Number(p[1]),j=i+arah;
         if(j<0||j>=daftar.length)return;
         var tmp=daftar[i];daftar[i]=daftar[j];daftar[j]=tmp;
       },"Urutan kegiatan agenda diubah.")})});
  }
  geser("data-akr-vis-naik",-1);geser("data-akr-vis-turun",1);
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-vis-hapus]"),
   function(btn){btn.addEventListener("click",function(){
     var p=btn.getAttribute("data-akr-vis-hapus").split(":");
     var dd=akrData();dd.visitasi=akrVisitasi(dd);
     var terhapus=dd.visitasi.agenda[p[0]].splice(Number(p[1]),1)[0];
     akrSimpan(dd);
     akrVisUndo={teks:"Kegiatan "+(terhapus?terhapus.kegiatan:"")+" dihapus dari agenda.",
       pulihkan:function(){
         var d2=akrData();d2.visitasi=akrVisitasi(d2);
         d2.visitasi.agenda[p[0]].splice(Number(p[1]),0,terhapus);
         akrSimpan(d2)}};
     gambarAkreditasiVisitasi()})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-vis-tambah]"),
   function(btn){btn.addEventListener("click",function(){
     var hari=btn.getAttribute("data-akr-vis-tambah");
     akrVisitasiSimpanUbah(function(dd,v){
       v.agenda[hari].push({mulai:"",selesai:"",kegiatan:"Kegiatan baru",
         tempat:"",pendamping:""});
     },"Kegiatan baru ditambahkan. Isi jam dan kegiatannya.")})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-vis-responden]"),
   function(form){form.addEventListener("submit",function(e){
     e.preventDefault();
     var grup=form.getAttribute("data-akr-vis-responden");
     if(grup==="murid"&&!akrMuridAman(e.target.nama.value)){
       akrVisPesan="Responden murid tidak disimpan sebagai nama pribadi. Catat sebagai kelompok atau kelas, misalnya Kelompok murid kelas 5.";
       gambarAkreditasiVisitasi(akrVisAlat);return;}
     akrVisitasiSimpanUbah(function(dd,v){
       v.responden[grup]=v.responden[grup]||[];
       v.responden[grup].push({nama:e.target.nama.value.trim(),
         peran:e.target.peran.value.trim(),butir:e.target.butir.value});
     },"Responden tersimpan.")})});
  Array.prototype.forEach.call(
   el.querySelectorAll("[data-akr-vis-responden-hapus]"),
   function(btn){btn.addEventListener("click",function(){
     var p=btn.getAttribute("data-akr-vis-responden-hapus").split(":");
     akrVisitasiSimpanUbah(function(dd,v){
       v.responden[p[0]].splice(Number(p[1]),1);
     },"Responden dihapus dari daftar persiapan.")})});
  var formBerkas=$("akrVisFormBerkas");
  if(formBerkas)formBerkas.addEventListener("submit",function(e){
    e.preventDefault();
    akrVisitasiSimpanUbah(function(dd,v){
      Array.prototype.forEach.call(
       e.target.querySelectorAll('input[name^="lokasi-"]'),function(inp){
         var id=inp.name.slice(7);
         var siap=e.target.querySelector('input[name="siap-'+id+'"]');
         v.berkas[id]={siap:!!(siap&&siap.checked),
           lokasi:inp.value.trim()}});
    },"Daftar berkas fisik tersimpan.")});
  Array.prototype.forEach.call(
   el.querySelectorAll("[data-akr-ekspor-pilihan]"),function(cb){
     cb.addEventListener("change",function(){
       akrEksporPilihan[cb.getAttribute("data-akr-ekspor-pilihan")]=cb.checked;
       gambarAkreditasiVisitasi()})});
  var sadar=$("akrEksporSadar"),btnBekukan=$("akrBtnBekukan");
  function perbaruiBekukan(){
    if(!btnBekukan)return;
    var adaBukti=akrData().artefak.length>0;
    btnBekukan.disabled=!(adaBukti&&sadar&&sadar.checked);
    var sebab=$("akrEksporSebab");
    if(sebab)sebab.textContent=btnBekukan.disabled
      ?(adaBukti?"Centang pernyataan pemeriksaan di atas untuk membuka tombol bekukan."
        :"Belum ada bukti di Indeks Bukti.")
      :"Siap dibekukan. Versi ini tidak menimpa versi sebelumnya.";
  }
  if(sadar)sadar.addEventListener("change",perbaruiBekukan);
  perbaruiBekukan();
  var formEkspor=$("akrVisFormEkspor");
  if(formEkspor)formEkspor.addEventListener("submit",function(e){
    e.preventDefault();
    if(!sadar||!sadar.checked){perbaruiBekukan();return}
    var dd=akrData();dd.visitasi=akrVisitasi(dd);
    var snapshot=akrSnapshotPaket(dd);
    var versi=dd.visitasi.ekspor.length
      ?dd.visitasi.ekspor[dd.visitasi.ekspor.length-1].versi+1:1;
    var ekspor={versi:versi,kapan:new Date().toISOString(),
      oleh:e.target.oleh.value.trim()||"Pengguna perangkat ini",
      pilihan:JSON.parse(JSON.stringify(akrEksporPilihan)),
      snapshot:snapshot,dataHash:akrSha256(JSON.stringify(snapshot)),
      celah:[],checksumGabungan:""};
    var hasil=akrUnduhPaket(ekspor);
    ekspor.celah=hasil.celah;ekspor.checksumGabungan=hasil.gabungan;
    dd.visitasi.ekspor.push(ekspor);akrSimpan(dd);
    akrVisPesan="Paket bukti versi "+versi+" dibekukan dan terunduh, "+
      hasil.daftar.length+" berkas isi, "+hasil.celah.length+
      " celah terbuka tercatat di manifest.";
    gambarAkreditasiVisitasi()});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-ekspor-unduh]"),
   function(btn){btn.addEventListener("click",function(){
     var versi=Number(btn.getAttribute("data-akr-ekspor-unduh"));
     var v=akrVisitasi(akrData());
     var ekspor=v.ekspor.filter(function(e){return e.versi===versi})[0];
     if(!ekspor)return;
     akrUnduhPaket(ekspor);
     akrVisPesan="Paket versi "+versi+" diunduh ulang persis sama.";
     gambarAkreditasiVisitasi()})});
  var filePeriksa=$("akrPeriksaFile");
  if(filePeriksa)filePeriksa.addEventListener("change",function(){
    var file=filePeriksa.files[0];if(!file)return;
    file.arrayBuffer().then(function(buffer){
      var entri=akrZipBaca(buffer);
      var mf=entri.filter(function(x){
        return /manifest\.json$/.test(x.nama)})[0];
      if(!mf){akrPeriksaHasil="<p>Paket ini tidak memuat manifest.json, "+
        "jadi checksumnya tidak bisa diperiksa. Unduh ulang paket dari "+
        "riwayat versi.</p>";gambarAkreditasiVisitasi(akrVisAlat);return}
      var manifest;
      try{manifest=JSON.parse(mf.isi)}catch(e){
        akrPeriksaHasil="<p>Manifest di paket ini rusak dan tidak bisa "+
         "dibaca. Unduh ulang paket dari riwayat versi.</p>";
        gambarAkreditasiVisitasi(akrVisAlat);return}
      var awalan=mf.nama.replace(/manifest\.json$/,"");
      var baris=(manifest.berkas||[]).map(function(b){
        var x=entri.filter(function(e){
          return e.nama===awalan+b.nama})[0];
        if(!x)return "<li>"+esc(b.nama)+": tidak ada di paket, beda.</li>";
        var cocok=akrSha256(x.isi)===b.sha256&&x.crc===x.crcTercatat;
        return "<li>"+esc(b.nama)+": "+(cocok?"cocok":"beda")+".</li>"});
      var ekstra=entri.filter(function(x){
        return x.nama!==awalan+"MANIFEST.txt"&&x.nama!==awalan+"manifest.json"&&
         !(manifest.berkas||[]).some(function(b){
           return awalan+b.nama===x.nama})});
      akrPeriksaHasil="<p>Hasil periksa paket versi "+
       esc(manifest.versiPaket)+":</p><ul>"+baris.join("")+"</ul>"+
       (ekstra.length?"<p>Berkas tambahan di luar manifest: "+
         ekstra.map(function(x){return esc(x.nama)}).join(", ")+".</p>":"");
      gambarAkreditasiVisitasi(akrVisAlat);
    }).catch(function(){
      akrPeriksaHasil="<p>Berkas paket belum bisa dibaca. Pilih berkas "+
       "ZIP paket yang benar, lalu coba lagi.</p>";
      gambarAkreditasiVisitasi()});
  });
  var formCari=$("akrCariForm");
  if(formCari)formCari.addEventListener("submit",function(e){
    e.preventDefault();
    akrCariKata=$("akrCariInput").value.trim();akrCariButir="";
    if(akrCariKata&&akrCariRiwayat.indexOf(akrCariKata)<0){
      akrCariRiwayat.unshift(akrCariKata);
      akrCariRiwayat=akrCariRiwayat.slice(0,5)}
    gambarAkreditasiVisitasi(akrVisAlat);
    var inp=$("akrCariInput");if(inp)inp.focus()});
  var bersih=$("akrCariBersih");
  if(bersih)bersih.addEventListener("click",function(){
    akrCariKata="";akrCariButir="";akrCariStatus="";
    gambarAkreditasiVisitasi()});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-cari-butir]"),
   function(btn){btn.addEventListener("click",function(){
     akrCariButir=btn.getAttribute("data-akr-cari-butir");
     akrCariKata="";gambarAkreditasiVisitasi()})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-cari-status]"),
   function(btn){btn.addEventListener("click",function(){
     akrCariStatus=btn.getAttribute("data-akr-cari-status");
     gambarAkreditasiVisitasi()})});
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-cari-ulang]"),
   function(btn){btn.addEventListener("click",function(){
     akrCariKata=btn.getAttribute("data-akr-cari-ulang");akrCariButir="";
     gambarAkreditasiVisitasi()})});
}
/* ---------- SPMI dan Tindak Lanjut: catatan tindak lanjut saja ----------
   Siklus 6M satu cerita gulir, bukan enam menu. Layar ini mencatat
   rencana, pelaksanaan, evaluasi, dan tindak lanjutnya per tahun
   ajaran, tertaut ke butir dan bukti Indeks yang sama. Layar ini
   tidak menilai mutu sekolah, tidak membuat perkiraan hasil
   akreditasi, dan bukan laporan resmi SPMI. Selesai wajib berdasar:
   rujukan bukti Indeks atau catatan hasil (accreditation-mapper:
   klaim dan bukti dipisah; coverage-audit: celah sama terlihatnya).
   Rule: rule/one-primary-action, rule/cover-reachable-states,
   rule/empty-state-action, rule/name-object-scope-consequence,
   rule/no-redundant-entry, rule/preserve-user-input,
   rule/irreversible-action-safeguard, rule/undo-only-when-honest,
   rule/smallest-intervention, rule/preserve-mental-model. */
var AKR_SPMI_TAHAP=[
 ["menetapkan","Menetapkan","Tetapkan standar mutu yang dipakai sekolah tahun ini."],
 ["memetakan","Memetakan","Petakan keadaan sekolah terhadap standar itu, termasuk celah buktinya."],
 ["merencanakan","Merencanakan","Susun rencana perbaikan dari hasil pemetaan."],
 ["melaksanakan","Melaksanakan","Jalankan rencana dan catat pelaksanaannya."],
 ["mengevaluasi","Mengevaluasi","Periksa hasil pelaksanaan dari bukti dan bacaan Rapor Pendidikan."],
 ["mengendalikan","Mengendalikan","Tindak lanjuti hasil evaluasi supaya perbaikan berlanjut tahun berikutnya."]];
var akrSpmiPilih="",akrSpmiFilter="semua",akrSpmiPesan="",
 akrSpmiGalat="",akrSpmiUndo=null,akrSpmiDraf={};
function akrSpmi(d){
  var s=akrObj(d.spmi);
  return{siklus:Array.isArray(s.siklus)?s.siklus:[]};
}
function akrSpmiId(awalan){
  return awalan+"-"+Date.now().toString(36)+"-"+
    Math.floor(Math.random()*1000000).toString(36);
}
function akrSpmiTahap(siklus,kode){
  var t=akrObj(akrObj(siklus.tahap)[kode]);
  return{catatan:Array.isArray(t.catatan)?t.catatan:[],
    tindak:Array.isArray(t.tindak)?t.tindak:[]};
}
function akrSpmiTahapKosong(siklus,kode){
  var t=akrSpmiTahap(siklus,kode);
  return !t.catatan.length&&!t.tindak.length;
}
function akrSpmiTindakSemua(siklus){
  var hasil=[];
  AKR_SPMI_TAHAP.forEach(function(th){
    akrSpmiTahap(siklus,th[0]).tindak.forEach(function(t){
      hasil.push({tahap:th[0],namaTahap:th[1],tindak:t})})});
  return hasil;
}
function akrSpmiDasarSelesai(d,t){
  return !!((t.artefakId&&akrArtefakId(d,t.artefakId))||
    String(t.dasar||"").trim());
}
function akrSpmiSelesaiBerdasar(d,t){
  return t.status==="selesai"&&akrSpmiDasarSelesai(d,t);
}
function akrSpmiLewat(d,t){
  return !akrSpmiSelesaiBerdasar(d,t)&&akrTanggalValid(t.tenggat)&&
    t.tenggat<akrHariIni();
}
function akrSpmiStatusTampil(d,t){
  if(t.status==="selesai")return akrSpmiDasarSelesai(d,t)
    ?"Selesai, ada dasarnya":"Klaim selesai, belum ditunjukkan dasarnya";
  if(akrSpmiLewat(d,t))return "Lewat target";
  return t.status==="sedang"?"Sedang dikerjakan":"Belum dikerjakan";
}
function akrSpmiRingkasan(d,siklus){
  var semua=akrSpmiTindakSemua(siklus),r={total:semua.length,
    selesai:0,berjalan:0,lewat:0,belumSelesai:0,klaimSelesai:0};
  semua.forEach(function(x){
    var t=x.tindak;
    if(akrSpmiSelesaiBerdasar(d,t))r.selesai++;
    else{
      r.belumSelesai++;
      if(t.status==="selesai")r.klaimSelesai++;
      else r.berjalan++;
      if(akrSpmiLewat(d,t))r.lewat++;
    }});
  return r;
}
function akrSpmiButirTeks(d,t){
  if(!t.butir)return "tidak terkait butir tertentu";
  var b=akrButir(t.butir);
  return akrLabelButir(t.butir)+(b?": "+b.nama:"")+" ("+
    AKR_STATUS[akrStatusButir(d,t.butir).kod].gloss+")";
}
function akrSpmiBuktiTeks(d,t){
  if(!t.artefakId)return "bukti terkait belum dipilih";
  var a=akrArtefakId(d,t.artefakId);
  return a?akrLabelBukti(d,a)+": "+a.nama+", "+akrTglTampil(a.tanggal)+
    ", tersimpan di "+(a.lokasi||"tempat simpan belum diisi")
    :"rujukan yang buktinya tidak ada lagi di Indeks Bukti";
}
function akrSpmiEksporTeks(d,siklus){
  var r=akrSpmiRingkasan(d,siklus),baris=[];
  baris.push("DRAFT INTERNAL - CATATAN TINDAK LANJUT SPMI TAHUN AJARAN "+siklus.tahun);
  baris.push("Catatan tindak lanjut sekolah, bukan laporan resmi SPMI.");
  baris.push("Diunduh "+akrTglTampil(akrHariIni())+
    ". Berkas teks ini dibungkus per baris supaya terbaca saat dicetak; "+
    "versi cetak F4 tersedia dari tombol Cetak catatan siklus SPMI.");
  baris.push("Instrumen "+AKR_INSTRUMEN+
    " untuk nama butir yang disebut di catatan ini.");
  baris.push("Sekolah: "+(profilBersama().sekolah||
    "nama sekolah belum diisi"));
  baris.push("Siklus dimulai "+akrTglTampil(siklus.mulai)+
    ", status "+(siklus.status==="selesai"?"sudah ditutup":"berjalan")+".");
  baris.push("Tim penjaminan mutu: "+((siklus.tim||[]).length
    ?siklus.tim.map(function(x){return x.nama+" ("+x.peran+")"}).join("; ")
    :"belum dicatat"));
  baris.push("Ringkasan tindak lanjut: "+r.selesai+
    " selesai ada dasarnya, "+r.berjalan+" belum atau sedang dikerjakan, "+
    r.klaimSelesai+" klaim selesai belum ditunjukkan dasarnya, "+
    r.lewat+" lewat target.");
  AKR_SPMI_TAHAP.forEach(function(th){
    var t=akrSpmiTahap(siklus,th[0]);
    baris.push("");
    baris.push("------------------------------------------------------------");
    baris.push("TAHAP "+th[1].toUpperCase()+" - "+th[2]);
    if(!t.catatan.length&&!t.tindak.length)
      baris.push("Belum dicatat."+(siklus.ditutup&&siklus.ditutup.celah&&
        siklus.ditutup.celah[th[0]]
        ?" Pernyataan celah saat siklus ditutup: "+
          siklus.ditutup.celah[th[0]]:""));
    t.catatan.forEach(function(c,i){
      baris.push("  Catatan "+(i+1)+" ("+akrTglTampil(c.tanggal)+
        ", oleh "+c.oleh+"): "+c.teks)});
    t.tindak.forEach(function(x,i){
      baris.push("  Tindak lanjut "+(i+1)+": "+x.teks+". Penanggung jawab: "+
        (x.pj||"belum diisi")+". Target: "+
        (akrTanggalValid(x.tenggat)?akrTglTampil(x.tenggat):"belum diisi")+
        ". Status: "+akrSpmiStatusTampil(d,x)+
        ". Terkait "+akrSpmiButirTeks(d,x)+
        ". Bukti terkait: "+akrSpmiBuktiTeks(d,x)+
        (x.dasar?". Catatan hasil: "+x.dasar:"")+
        (x.asalTahun?". Terbawa dari siklus "+x.asalTahun:"")+".")});
  });
  baris.push("");
  baris.push("BACAAN RAPOR PENDIDIKAN (dicatat manual oleh sekolah)");
  if(!(siklus.rapor||[]).length)baris.push("Belum ada bacaan dicatat.");
  (siklus.rapor||[]).forEach(function(x){
    baris.push("Indikator yang dibaca: "+x.indikator+
      ". Tanggal dibaca: "+akrTglTampil(x.tanggal)+
      ". Tindak lanjut terkait: "+(x.tindakLanjut||"belum dicatat")+".")});
  if(siklus.ditutup)baris.push("\nSiklus ditutup oleh "+
    siklus.ditutup.oleh+" pada "+akrTglTampil(siklus.ditutup.kapan)+".");
  (siklus.dibukaKembali||[]).forEach(function(x){
    baris.push("Siklus dibuka kembali oleh "+x.oleh+" pada "+
      akrTglTampil(x.kapan)+".")});
  baris.push("\nLayar ini mencatat tindak lanjut SPMI sekolah. Dokumen "+
    "dan keputusan SPMI tetap milik sekolah. Catatan ini alat bantu "+
    "persiapan bukti DewantoroLABS, bukan produk resmi BSANP, dan "+
    "tidak menjamin status atau peringkat akreditasi.");
  return akrBungkusTeks(baris.join("\n"),100)+"\n";
}
function akrSpmiPilihanButir(d,terpilih){
  return '<option value="">Tidak terkait butir tertentu</option>'+
   AKR_BUTIR.map(function(b){
    return '<option value="'+b.n+'"'+
     (String(terpilih||"")===String(b.n)?" selected":"")+'>'+
     esc(akrLabelButir(b.n)+": "+b.nama+" ("+
       AKR_STATUS[akrStatusButir(d,b.n).kod].gloss+")")+"</option>"}).join("");
}
function akrSpmiPilihanBukti(d,terpilih){
  return '<option value="">Bukti terkait belum dipilih</option>'+
   d.artefak.map(function(a){
    return '<option value="'+esc(a.id)+'"'+
     (terpilih===a.id?" selected":"")+'>'+
     esc(akrLabelBukti(d,a)+": "+a.nama+", "+akrTglTampil(a.tanggal))+"</option>"}).join("");
}
function akrSpmiTahunBerikut(tahun){
  var m=String(tahun||"").match(/^(\d{4})\/(\d{4})$/);
  return m?(Number(m[1])+1)+"/"+(Number(m[2])+1):"";
}
function gambarAkreditasiSpmi(){
  var el=akrEl();if(!el)return;
  if(!akrTerbuka()){el.innerHTML="";return}
  var d=akrData(),s=akrSpmi(d),prof=profilBersama();
  var siklus=s.siklus.filter(function(x){
    return x.id===akrSpmiPilih})[0]||
    (s.siklus.length?s.siklus[s.siklus.length-1]:null);
  if(siklus)akrSpmiPilih=siklus.id;
  var bisaUbah=!!siklus&&siklus.status!=="selesai"&&
    s.siklus[s.siklus.length-1]===siklus;
  var ringkas=siklus?(function(){
      var r=akrSpmiRingkasan(d,siklus);
      return "Siklus "+siklus.tahun+" "+
        (siklus.status==="selesai"?"sudah ditutup":"berjalan")+": "+
        r.selesai+" tindak lanjut selesai ada dasarnya, "+r.berjalan+
        " belum atau sedang dikerjakan, "+r.lewat+" lewat target."})()
    :"Belum ada siklus SPMI yang dicatat di perangkat ini.";
  var html=akrKepala("SPMI dan Tindak Lanjut",
    "Catat tindak lanjut penjaminan mutu sekolah tahun ini, dari "+
    "rencana sampai tindak lanjutnya. "+ringkas)+
    akrNavAkr("spmi")+
    '<p class="ket">Tool ini aktif sebagai tool kedelapan Paket '+
    'Akreditasi. Catatannya adalah catatan tindak lanjut sekolah, '+
    'bukan laporan resmi SPMI. Dokumen dan keputusan SPMI tetap milik '+
    'sekolah. Tool ini tidak menilai mutu sekolah dan tidak membuat '+
    'perkiraan hasil akreditasi.</p>'+
    (akrSpmiPesan?'<p class="pesan ok" role="status">'+
      esc(akrSpmiPesan)+"</p>":"")+
    (akrSpmiGalat?'<p class="pesan err" role="alert">'+
      esc(akrSpmiGalat)+"</p>":"")+
    (akrSpmiUndo?'<div class="note" role="status">'+
      esc(akrSpmiUndo.teks)+' <button type="button" '+
      'id="akrSpmiBtnUndo">Urungkan penghapusan</button></div>':"");
  if(!siklus){
    html+='<section class="blok" data-akr-item-section="spmi-siklus"><h3>Mulai siklus SPMI tahunan</h3>'+
     '<p class="ket">Siklus SPMI berjalan enam tahap: menetapkan, '+
     'memetakan, merencanakan, melaksanakan, mengevaluasi, lalu '+
     'mengendalikan. Tiap tahap mencatat apa yang dicatat, siapa '+
     'penanggung jawab tindak lanjutnya, dan kapan ditengok lagi. '+
     'Catatan tahun ini menjadi dasar tahun berikutnya, dan tindak '+
     'lanjut yang belum selesai terbawa dengan asal tahunnya.</p>'+
     AKR_SPMI_TAHAP.map(function(th){
       return '<p class="ket"><b>'+th[1]+'.</b> '+th[2]+"</p>"}).join("")+
     '<form class="form" id="akrSpmiFormMulai">'+
     '<label>Tahun ajaran siklus<input name="tahun" required value="'+
     esc(prof.tahunAjaran||"2026/2027")+'"></label>'+
     '<label>Tanggal mulai siklus<input type="date" name="mulai" '+
     'required value="'+akrHariIni()+'"></label>'+
     '<label>Nama anggota tim penjaminan mutu pertama'+
     '<input name="timNama" value="'+
     esc(prof.namaPengguna||prof.kepala||"")+'"></label>'+
     '<label>Peran anggota tim pertama<input name="timPeran" '+
     'value="Ketua tim penjaminan mutu"></label>'+
     '<div class="aksi"><button type="submit" class="utama">'+
     'Mulai siklus SPMI '+esc(prof.tahunAjaran||"2026/2027")+
     "</button></div></form></section>";
    el.innerHTML=html;akrSpmiPasang(el,d,null,false);return;
  }
  var r=akrSpmiRingkasan(d,siklus);
  var semuaTahapTerisi=AKR_SPMI_TAHAP.every(function(th){
    return !akrSpmiTahapKosong(siklus,th[0])});
  html+='<section class="blok" data-akr-item-section="spmi-siklus"><h3>Siklus '+esc(siklus.tahun)+'</h3>'+
   '<form class="form" id="akrSpmiFormPilih"><label>Siklus SPMI '+
   'yang ditampilkan<select name="siklus" id="akrSpmiPilihSiklus">'+
   s.siklus.map(function(x){
     return '<option value="'+esc(x.id)+'"'+
      (x.id===siklus.id?" selected":"")+">Siklus "+esc(x.tahun)+
      (x.status==="selesai"?" (sudah ditutup, hanya dibaca)":" (berjalan)")+
      "</option>"}).join("")+"</select></label></form>"+
   '<p class="ket">Dimulai '+esc(akrTglTampil(siklus.mulai))+
   '. Status siklus: '+(siklus.status==="selesai"
     ?"sudah ditutup"+(siklus.ditutup?" oleh "+esc(siklus.ditutup.oleh)+
       " pada "+esc(akrTglTampil(siklus.ditutup.kapan)):"")+
       ". Catatan siklus ini hanya dibaca."
     :"berjalan")+".</p>"+
   ((siklus.dibukaKembali||[]).length?siklus.dibukaKembali.map(
     function(x){return '<p class="ket">Siklus ini pernah dibuka '+
       'kembali oleh '+esc(x.oleh)+" pada "+
       esc(akrTglTampil(x.kapan))+".</p>"}).join(""):"")+
   '<p class="ket"><b>Tim penjaminan mutu:</b> '+
   ((siklus.tim||[]).length?siklus.tim.map(function(x){
      return esc(x.nama)+" ("+esc(x.peran)+")"}).join("; ")
    :"belum dicatat")+".</p>";
  if(bisaUbah){
    html+='<form class="form" id="akrSpmiFormTim">'+
     '<label>Nama anggota tim penjaminan mutu<input name="nama" '+
     'required></label><label>Peran anggota tim'+
     '<input name="peran" required placeholder="Anggota tim"></label>'+
     '<div class="aksi"><button type="submit">Tambah anggota tim '+
     'penjaminan mutu</button></div></form>';
    (siklus.tim||[]).forEach(function(x,i){
      html+='<p class="ket">'+esc(x.nama)+" ("+esc(x.peran)+
       ') <button type="button" data-akr-spmi-hapus-tim="'+i+
       '">Hapus '+esc(x.nama)+' dari tim</button></p>'});
  }
  html+='<div class="aksi">'+
   (bisaUbah?(semuaTahapTerisi
     ?'<button type="button" class="utama" id="akrSpmiBtnKeTutup">'+
      'Tutup siklus dan mulai tahun berikutnya</button>'
     :'<button type="button" class="utama" id="akrSpmiBtnKeTindak">'+
      'Tambah tindak lanjut</button>'):"")+
   '<button type="button" id="akrSpmiBtnEkspor">Unduh catatan '+
   'siklus SPMI '+esc(siklus.tahun)+'</button>'+
   '<button type="button" id="akrSpmiBtnCetak">Cetak catatan '+
   'siklus SPMI '+esc(siklus.tahun)+"</button></div></section>";
  var terbawa=akrSpmiTindakSemua(siklus).filter(function(x){
    return x.tindak.asalTahun&&!akrSpmiSelesaiBerdasar(d,x.tindak)});
  if(terbawa.length)html+='<section class="blok" data-akr-item-section="spmi-tindak-lanjut"><h3>Tindak lanjut '+
   'belum selesai dari siklus sebelumnya</h3>'+terbawa.map(function(x){
     return '<p class="ket"><b>'+esc(x.tindak.teks)+"</b> (tahap "+
      esc(x.namaTahap)+", terbawa dari siklus "+
      esc(x.tindak.asalTahun)+"). Penanggung jawab: "+
      esc(x.tindak.pj||"belum diisi")+". Target: "+
      esc(akrTglTampil(x.tindak.tenggat))+". Status: "+
      esc(akrSpmiStatusTampil(d,x.tindak))+".</p>"}).join("")+"</section>";
  html+='<div class="akr-fase" role="group" data-akr-item-section="spmi-tindak-lanjut" '+
   'aria-label="Saringan status tindak lanjut">'+
   [["semua","Semua tindak lanjut"],["belum","Belum dikerjakan"],
    ["sedang","Sedang dikerjakan"],["selesai","Selesai ada dasarnya"],
    ["lewat","Lewat target"]].map(function(f){
     return '<button type="button" data-akr-spmi-filter="'+f[0]+
      '" aria-pressed="'+(akrSpmiFilter===f[0])+'">'+f[1]+
      "</button>"}).join("")+
   (akrSpmiFilter!=="semua"
     ?'<button type="button" id="akrSpmiFilterBersih">Bersihkan '+
      'saringan status</button>':"")+"</div>";
  if(bisaUbah){
    var dr=akrSpmiDraf.tindak||{};
    html+='<section class="blok" id="akrSpmiPanelTindak" data-akr-item-section="spmi-tindak-lanjut"><h3>Tambah '+
     'tindak lanjut SPMI</h3><p class="ket">Tindak lanjut bisa '+
     'ditautkan ke butir akreditasi dan bukti Indeks yang sama, '+
     'termasuk butir yang buktinya belum ada. Nama bukti dipilih '+
     'dari Indeks, tidak diketik ulang.</p>'+
     '<form class="form" id="akrSpmiFormTindak">'+
     '<label>Tahap siklus<select name="tahap">'+
     AKR_SPMI_TAHAP.map(function(th){
       return '<option value="'+th[0]+'"'+
        (dr.tahap===th[0]?" selected":"")+">"+th[1]+"</option>"}).join("")+
     '</select></label>'+
     '<label>Isi tindak lanjut<input name="teks" '+
     'id="akrSpmiTindakTeks" required value="'+esc(dr.teks||"")+'"></label>'+
     '<label>Penanggung jawab tindak lanjut<input name="pj" required '+
     'value="'+esc(dr.pj||"")+'"></label>'+
     '<label>Target tanggal tindak lanjut<input type="date" '+
     'name="tenggat" required value="'+esc(dr.tenggat||"")+'"></label>'+
     '<label>Butir akreditasi terkait<select name="butir">'+
     akrSpmiPilihanButir(d,dr.butir)+"</select></label>"+
     '<label>Bukti Indeks terkait<select name="artefakId">'+
     akrSpmiPilihanBukti(d,dr.artefakId)+"</select></label>"+
     '<div class="aksi"><button type="submit">Simpan tindak lanjut '+
     "SPMI</button></div></form></section>";
  }
  AKR_SPMI_TAHAP.forEach(function(th){
    var t=akrSpmiTahap(siklus,th[0]);
    html+='<section class="blok" data-akr-item-section="spmi-siklus"><h3>Tahap '+th[1]+"</h3>"+
     '<p class="ket">'+th[2]+"</p>";
    if(!t.catatan.length&&!t.tindak.length)
      html+='<p class="kunci">Tahap '+th[1]+' belum dicatat. '+
       'Siklus tidak bisa ditutup sebagai selesai penuh tanpa '+
       'pernyataan celah untuk tahap ini.</p>';
    t.catatan.forEach(function(c){
      html+='<div class="akr-spmi-baris"><p>'+esc(c.teks)+
       '<br><span class="ket">Dicatat '+esc(c.oleh)+" pada "+
       esc(akrTglTampil(c.tanggal))+".</span></p>"+
       (bisaUbah?'<button type="button" data-akr-spmi-hapus-catatan="'+
        th[0]+":"+esc(c.id)+'">Hapus catatan tahap '+th[1]+
        "</button>":"")+"</div>"});
    var tampil=t.tindak.filter(function(x){
      if(akrSpmiFilter==="semua")return true;
      if(akrSpmiFilter==="lewat")return akrSpmiLewat(d,x);
      if(akrSpmiFilter==="selesai")return akrSpmiSelesaiBerdasar(d,x);
      return x.status===akrSpmiFilter});
    if(t.tindak.length&&!tampil.length)
      html+='<p class="ket">Tidak ada tindak lanjut berstatus '+
       'saringan ini di tahap '+th[1]+'.</p>';
    tampil.forEach(function(x){
      var drafStatus=(akrSpmiDraf.status||{})[x.id]||{};
      html+='<div class="akr-spmi-baris"><p><b>'+esc(x.teks)+"</b>"+
       (x.asalTahun?' <span class="ket">(terbawa dari siklus '+
         esc(x.asalTahun)+")</span>":"")+
       '<br><span class="ket">Penanggung jawab: '+
       esc(x.pj||"belum diisi")+". Target: "+
       esc(akrTglTampil(x.tenggat))+
       (akrSpmiLewat(d,x)?" (lewat target)":"")+
       ". Status: <b>"+esc(akrSpmiStatusTampil(d,x))+"</b>."+
       "<br>Terkait "+esc(akrSpmiButirTeks(d,x))+
       (x.butir?' <button type="button" data-akr-buka-tool="pemetaan-bukti" data-akr-butir="'+esc(x.butir)+'">Lihat celah dan '+
         'bukti butir ini di Pemetaan</button>':"")+
       "<br>Bukti terkait: "+esc(akrSpmiBuktiTeks(d,x))+
       (x.dasar?"<br>Catatan hasil: "+esc(x.dasar):"")+
       "</span></p>";
      if(bisaUbah)html+='<form class="form" '+
       'data-akr-spmi-status-form="'+th[0]+":"+esc(x.id)+'">'+
       '<label>Status tindak lanjut<select name="status">'+
       [["belum","Belum dikerjakan"],["sedang","Sedang dikerjakan"],
        ["selesai","Selesai"]].map(function(o){
          var pilih=drafStatus.status||x.status;
          return '<option value="'+o[0]+'"'+
           (pilih===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")+
       '</select></label>'+
       '<label>Catatan hasil bila selesai<input name="dasar" value="'+
       esc(drafStatus.dasar!=null?drafStatus.dasar:(x.dasar||""))+
       '" placeholder="Hasil yang terlihat dan dari mana tahunya"></label>'+
       '<label>Bukti Indeks dasar selesai<select name="artefakId">'+
       akrSpmiPilihanBukti(d,drafStatus.artefakId!=null
         ?drafStatus.artefakId:x.artefakId)+"</select></label>"+
       '<div class="aksi"><button type="submit">Simpan status '+
       'tindak lanjut ini</button>'+
       '<button type="button" data-akr-spmi-hapus-tindak="'+
       th[0]+":"+esc(x.id)+'">Hapus tindak lanjut ini</button>'+
       "</div></form>";
      html+="</div>"});
    if(bisaUbah)html+='<form class="form" '+
     'data-akr-spmi-catatan-form="'+th[0]+'">'+
     '<label>Catatan tahap '+th[1]+'<textarea name="teks" rows="3" '+
     'required></textarea></label>'+
     '<label>Nama pencatat catatan<input name="oleh" required value="'+
     esc(prof.namaPengguna||"")+'"></label>'+
     '<label>Tanggal catatan<input type="date" name="tanggal" '+
     'required value="'+akrHariIni()+'"></label>'+
     '<div class="aksi"><button type="submit">Simpan catatan tahap '+
     th[1]+"</button></div></form>";
    html+="</section>";
  });
  html+='<section class="blok" data-akr-item-section="spmi-rapor"><h3>Bacaan Rapor Pendidikan</h3>'+
   '<p class="ket">Hasil belajar dibaca dari Asesmen Nasional dan '+
   'Rapor Pendidikan, bukan dihitung aplikasi ini. Catat indikator '+
   'yang dibaca tim, tanggal membacanya, dan tindak lanjut '+
   'terkaitnya. Jangan mencatat nama atau data pribadi murid di '+
   'sini.</p>';
  if(!(siklus.rapor||[]).length)
    html+='<p class="ket">Belum ada bacaan Rapor Pendidikan dicatat '+
     'pada siklus ini.</p>';
  (siklus.rapor||[]).forEach(function(x){
    html+='<div class="akr-spmi-baris"><p><b>'+esc(x.indikator)+
     '</b><br><span class="ket">Dibaca '+esc(akrTglTampil(x.tanggal))+
     ". Tindak lanjut terkait: "+esc(x.tindakLanjut||"belum dicatat")+
     ".</span></p>"+
     (bisaUbah?'<button type="button" data-akr-spmi-hapus-rapor="'+
      esc(x.id)+'">Hapus bacaan Rapor ini</button>':"")+"</div>"});
  if(bisaUbah)html+='<form class="form" id="akrSpmiFormRapor">'+
   '<label>Indikator Rapor Pendidikan yang dibaca'+
   '<input name="indikator" required></label>'+
   '<label>Tanggal membaca Rapor Pendidikan<input type="date" '+
   'name="tanggal" required value="'+akrHariIni()+'"></label>'+
   '<label>Tindak lanjut terkait bacaan ini'+
   '<input name="tindakLanjut"></label>'+
   '<div class="aksi"><button type="submit">Simpan bacaan Rapor '+
   "Pendidikan</button></div></form>";
  html+="</section>";
  if(bisaUbah){
    var kosong=AKR_SPMI_TAHAP.filter(function(th){
      return akrSpmiTahapKosong(siklus,th[0])});
    var drafTutup=akrSpmiDraf.tutup||{};
    html+='<section class="blok" id="akrSpmiPanelTutup" data-akr-item-section="spmi-siklus"><h3>Tutup '+
     'siklus SPMI '+esc(siklus.tahun)+'</h3>'+
     '<p class="ket">Sesudah ditutup, catatan siklus ini hanya '+
     'dibaca. Tindak lanjut yang belum selesai terbawa ke siklus '+
     'berikutnya dengan asal tahunnya. Siklus yang salah ditutup '+
     'bisa dibuka kembali, dan pembukaan kembali itu tercatat '+
     'siapa dan kapan. Ringkasan sebelum menutup: '+r.selesai+
     ' selesai ada dasarnya, '+r.belumSelesai+' belum selesai, '+
     r.lewat+' lewat target.</p>'+
     (kosong.length?'<p class="kunci">Tahap yang belum dicatat: '+
       kosong.map(function(th){return th[1]}).join(", ")+
       '. Pernyataan celah tiap tahap itu wajib diisi sebelum '+
       'siklus ditutup.</p>':"")+
     '<form class="form" id="akrSpmiFormTutup">'+
     '<label>Nama penutup siklus<input name="oleh" required value="'+
     esc(drafTutup.oleh||prof.namaPengguna||"")+'"></label>'+
     kosong.map(function(th){
       return '<label>Pernyataan celah tahap '+th[1]+
        '<textarea name="celah-'+th[0]+'" rows="2" required>'+
        esc((drafTutup.celah||{})[th[0]]||"")+"</textarea></label>"}).join("")+
     '<div class="aksi"><button type="submit">Tutup siklus SPMI '+
     esc(siklus.tahun)+"</button></div></form></section>";
  }else if(siklus.status==="selesai"&&
      s.siklus[s.siklus.length-1]===siklus){
    html+='<section class="blok" data-akr-item-section="spmi-siklus"><h3>Siklus berikutnya</h3>'+
     '<form class="form" id="akrSpmiFormBerikut">'+
     '<label>Tahun ajaran siklus berikutnya<input name="tahun" '+
     'required value="'+esc(akrSpmiTahunBerikut(siklus.tahun))+'"></label>'+
     '<label>Tanggal mulai siklus berikutnya<input type="date" '+
     'name="mulai" required value="'+akrHariIni()+'"></label>'+
     '<div class="aksi"><button type="submit" class="utama">Mulai '+
     'siklus SPMI berikutnya</button></div></form>'+
     '<form class="form" id="akrSpmiFormBukaKembali">'+
     '<label>Nama pembuka kembali siklus<input name="oleh" required '+
     'value="'+esc(prof.namaPengguna||"")+'"></label>'+
     '<div class="aksi"><button type="submit">Buka kembali siklus '+
     'SPMI '+esc(siklus.tahun)+' dan catat pembukanya</button>'+
     "</div></form></section>";
  }
  el.innerHTML=html;
  akrSpmiPasang(el,d,siklus,bisaUbah);
}
function akrSpmiSimpanUbah(fn,pesan){
  var dd=akrData();dd.spmi=akrSpmi(dd);fn(dd,dd.spmi);
  akrSimpan(dd);akrSpmiPesan=pesan;akrSpmiGalat="";
  gambarAkreditasiSpmi();
}
function akrSpmiSiklusDari(s,id){
  return s.siklus.filter(function(x){return x.id===id})[0]||null;
}
function akrSpmiPasang(el,d,siklus,bisaUbah){
  var undo=$("akrSpmiBtnUndo");
  if(undo)undo.addEventListener("click",function(){
    if(akrSpmiUndo&&akrSpmiUndo.pulihkan)akrSpmiUndo.pulihkan();
    akrSpmiUndo=null;akrSpmiPesan="Penghapusan diurungkan.";
    akrSpmiGalat="";gambarAkreditasiSpmi()});
  var formMulai=$("akrSpmiFormMulai");
  if(formMulai)formMulai.addEventListener("submit",function(e){
    e.preventDefault();
    var f=e.target,tahun=f.tahun.value.trim();
    akrSpmiSimpanUbah(function(dd,s){
      var baru={id:akrSpmiId("siklus"),tahun:tahun,
        mulai:f.mulai.value,status:"berjalan",
        tim:f.timNama.value.trim()?[{nama:f.timNama.value.trim(),
          peran:f.timPeran.value.trim()||"Anggota tim"}]:[],
        tahap:{},rapor:[],ditutup:null,dibukaKembali:[]};
      s.siklus.push(baru);akrSpmiPilih=baru.id;
    },"Siklus SPMI "+tahun+" dimulai. Catat tahap menetapkan lebih dulu.");
  });
  if(!siklus)return;
  var pilih=$("akrSpmiPilihSiklus");
  if(pilih)pilih.addEventListener("change",function(){
    akrSpmiPilih=pilih.value;akrSpmiPesan="";akrSpmiGalat="";
    gambarAkreditasiSpmi()});
  var keTindak=$("akrSpmiBtnKeTindak");
  if(keTindak)keTindak.addEventListener("click",function(){
    if(typeof bukaTool==="function")bukaTool("spmi","spmi-tindak-lanjut",keTindak);
    var inp=$("akrSpmiTindakTeks");if(inp)inp.focus()});
  var keTutup=$("akrSpmiBtnKeTutup");
  if(keTutup)keTutup.addEventListener("click",function(){
    var panel=$("akrSpmiPanelTutup");
    if(panel)panel.scrollIntoView()});
  var ekspor=$("akrSpmiBtnEkspor");
  if(ekspor)ekspor.addEventListener("click",function(){
    var dd=akrData(),sk=akrSpmiSiklusDari(akrSpmi(dd),siklus.id);
    unduhTeks("catatan-tindak-lanjut-spmi-"+
      String(sk.tahun).replace(/[^0-9]+/g,"-")+".txt",
      akrSpmiEksporTeks(dd,sk));
    akrSpmiPesan="Catatan siklus SPMI "+sk.tahun+" terunduh.";
    akrSpmiGalat="";gambarAkreditasiSpmi()});
  var cetak=$("akrSpmiBtnCetak");
  if(cetak)cetak.addEventListener("click",function(){
    var dd=akrData(),ss=akrSpmi(dd);
    var sk=ss.siklus.filter(function(x){return x.id===akrSpmiPilih})[0]||
      ss.siklus[ss.siklus.length-1];
    if(sk)akrCetakDokumen(akrHtmlSpmi(dd,sk));});
  Array.prototype.forEach.call(
   el.querySelectorAll("[data-akr-spmi-filter]"),function(btn){
    btn.addEventListener("click",function(){
      akrSpmiFilter=btn.getAttribute("data-akr-spmi-filter");
      gambarAkreditasiSpmi()})});
  var bersih=$("akrSpmiFilterBersih");
  if(bersih)bersih.addEventListener("click",function(){
    akrSpmiFilter="semua";gambarAkreditasiSpmi()});
  if(!bisaUbah){
    var formBerikut=$("akrSpmiFormBerikut");
    if(formBerikut)formBerikut.addEventListener("submit",function(e){
      e.preventDefault();
      var f=e.target,tahun=f.tahun.value.trim(),terbawa=0;
      akrSpmiSimpanUbah(function(dd,s){
        var lama=akrSpmiSiklusDari(s,siklus.id);
        var baru={id:akrSpmiId("siklus"),tahun:tahun,
          mulai:f.mulai.value,status:"berjalan",
          tim:JSON.parse(JSON.stringify(lama.tim||[])),
          tahap:{},rapor:[],ditutup:null,dibukaKembali:[]};
        AKR_SPMI_TAHAP.forEach(function(th){
          var sisa=akrSpmiTahap(lama,th[0]).tindak.filter(function(x){
            return !akrSpmiSelesaiBerdasar(dd,x)});
          if(sisa.length)baru.tahap[th[0]]={catatan:[],
            tindak:sisa.map(function(x){
              terbawa++;
              var salin=JSON.parse(JSON.stringify(x));
              salin.id=akrSpmiId("tindak");
              if(!salin.asalTahun)salin.asalTahun=lama.tahun;
              return salin})};
        });
        s.siklus.push(baru);akrSpmiPilih=baru.id;
      },"Siklus SPMI "+tahun+" dimulai. Tindak lanjut belum selesai "+
        "dari siklus sebelumnya terbawa dengan asal tahunnya.");
    });
    var formBuka=$("akrSpmiFormBukaKembali");
    if(formBuka)formBuka.addEventListener("submit",function(e){
      e.preventDefault();
      var oleh=e.target.oleh.value.trim();
      akrSpmiSimpanUbah(function(dd,s){
        var sk=akrSpmiSiklusDari(s,siklus.id);
        sk.status="berjalan";
        sk.dibukaKembali=Array.isArray(sk.dibukaKembali)
          ?sk.dibukaKembali:[];
        sk.dibukaKembali.push({oleh:oleh,kapan:akrHariIni()});
      },"Siklus SPMI "+siklus.tahun+" dibuka kembali oleh "+oleh+
        " dan pembukaan itu tercatat.");
    });
    return;
  }
  var formTim=$("akrSpmiFormTim");
  if(formTim)formTim.addEventListener("submit",function(e){
    e.preventDefault();
    var nama=e.target.nama.value.trim(),peran=e.target.peran.value.trim();
    akrSpmiSimpanUbah(function(dd,s){
      var sk=akrSpmiSiklusDari(s,siklus.id);
      sk.tim=Array.isArray(sk.tim)?sk.tim:[];
      sk.tim.push({nama:nama,peran:peran});
    },nama+" ditambahkan ke tim penjaminan mutu.");
  });
  Array.prototype.forEach.call(
   el.querySelectorAll("[data-akr-spmi-hapus-tim]"),function(btn){
    btn.addEventListener("click",function(){
      var i=Number(btn.getAttribute("data-akr-spmi-hapus-tim"));
      var terhapus=null;
      akrSpmiSimpanUbah(function(dd,s){
        var sk=akrSpmiSiklusDari(s,siklus.id);
        terhapus=sk.tim.splice(i,1)[0];
      },"Anggota tim dihapus dari siklus ini.");
      akrSpmiUndo={teks:"Anggota tim "+(terhapus?terhapus.nama:"")+
        " dihapus.",pulihkan:function(){
        var dd=akrData();dd.spmi=akrSpmi(dd);
        var sk=akrSpmiSiklusDari(dd.spmi,siklus.id);
        sk.tim.splice(i,0,terhapus);akrSimpan(dd)}};
      gambarAkreditasiSpmi();
    })});
  var formTindak=$("akrSpmiFormTindak");
  if(formTindak)formTindak.addEventListener("submit",function(e){
    e.preventDefault();
    var f=e.target;
    var isi={tahap:f.tahap.value,teks:f.teks.value.trim(),
      pj:f.pj.value.trim(),tenggat:f.tenggat.value,
      butir:f.butir.value,artefakId:f.artefakId.value};
    if(!isi.teks||!isi.pj||!akrTanggalValid(isi.tenggat)){
      akrSpmiDraf.tindak=isi;
      akrSpmiGalat="Tindak lanjut belum tersimpan: isi tindak lanjut, "+
        "penanggung jawab, dan target tanggal wajib diisi. Isian Anda "+
        "tetap ada di formulir.";
      akrSpmiPesan="";gambarAkreditasiSpmi();return;
    }
    akrSpmiDraf.tindak={};
    akrSpmiSimpanUbah(function(dd,s){
      var sk=akrSpmiSiklusDari(s,siklus.id);
      sk.tahap=akrObj(sk.tahap);
      var t=akrSpmiTahap(sk,isi.tahap);
      t.tindak.push({id:akrSpmiId("tindak"),teks:isi.teks,pj:isi.pj,
        tenggat:isi.tenggat,status:"belum",
        butir:isi.butir===""?"":(isi.butir==="hasil"?"hasil"
          :Number(isi.butir)),
        artefakId:isi.artefakId,dasar:"",asalTahun:"",
        dibuat:akrHariIni()});
      sk.tahap[isi.tahap]=t;
    },"Tindak lanjut tersimpan: "+isi.teks+", penanggung jawab "+
      isi.pj+", target "+akrTglTampil(isi.tenggat)+".");
  });
  Array.prototype.forEach.call(
   el.querySelectorAll("[data-akr-spmi-catatan-form]"),function(form){
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var kode=form.getAttribute("data-akr-spmi-catatan-form");
      var teks=form.teks.value.trim(),oleh=form.oleh.value.trim(),
        tanggal=form.tanggal.value;
      akrSpmiSimpanUbah(function(dd,s){
        var sk=akrSpmiSiklusDari(s,siklus.id);
        sk.tahap=akrObj(sk.tahap);
        var t=akrSpmiTahap(sk,kode);
        t.catatan.push({id:akrSpmiId("catatan"),teks:teks,oleh:oleh,
          tanggal:tanggal});
        sk.tahap[kode]=t;
      },"Catatan tahap tersimpan, dicatat "+oleh+" pada "+
        akrTglTampil(tanggal)+".");
    })});
  Array.prototype.forEach.call(
   el.querySelectorAll("[data-akr-spmi-status-form]"),function(form){
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var bagian=form.getAttribute("data-akr-spmi-status-form").split(":");
      var kode=bagian[0],id=bagian.slice(1).join(":");
      var isi={status:form.status.value,
        dasar:form.dasar.value.trim(),artefakId:form.artefakId.value};
      if(isi.status==="selesai"&&!isi.dasar&&!isi.artefakId){
        akrSpmiDraf.status=akrSpmiDraf.status||{};
        akrSpmiDraf.status[id]=isi;
        akrSpmiGalat="Status selesai belum tersimpan: tindak lanjut "+
          "selesai wajib menyebut dasarnya, rujukan bukti Indeks atau "+
          "catatan hasil. Tanpa dasar, statusnya klaim selesai yang "+
          "belum ditunjukkan. Isian Anda tetap ada di formulir.";
        akrSpmiPesan="";gambarAkreditasiSpmi();return;
      }
      if(akrSpmiDraf.status)delete akrSpmiDraf.status[id];
      akrSpmiSimpanUbah(function(dd,s){
        var sk=akrSpmiSiklusDari(s,siklus.id);
        var t=akrSpmiTahap(sk,kode);
        t.tindak.forEach(function(x){
          if(x.id===id){x.status=isi.status;x.dasar=isi.dasar;
            x.artefakId=isi.artefakId}});
        sk.tahap=akrObj(sk.tahap);sk.tahap[kode]=t;
      },"Status tindak lanjut tersimpan.");
    })});
  function pasangHapus(selector,ambil){
    Array.prototype.forEach.call(el.querySelectorAll(selector),
     function(btn){btn.addEventListener("click",function(){
       var hasil=ambil(btn);
       akrSpmiUndo=hasil.undo;
       akrSpmiPesan=hasil.pesan;akrSpmiGalat="";
       gambarAkreditasiSpmi();
     })});
  }
  pasangHapus("[data-akr-spmi-hapus-tindak]",function(btn){
    var bagian=btn.getAttribute("data-akr-spmi-hapus-tindak").split(":");
    var kode=bagian[0],id=bagian.slice(1).join(":");
    var dd=akrData();dd.spmi=akrSpmi(dd);
    var sk=akrSpmiSiklusDari(dd.spmi,siklus.id);
    var t=akrSpmiTahap(sk,kode),indeks=-1,terhapus=null;
    t.tindak.forEach(function(x,i){
      if(x.id===id){indeks=i;terhapus=x}});
    t.tindak.splice(indeks,1);sk.tahap=akrObj(sk.tahap);
    sk.tahap[kode]=t;akrSimpan(dd);
    return{pesan:"Tindak lanjut dihapus dari siklus ini.",
      undo:{teks:"Tindak lanjut \""+(terhapus?terhapus.teks:"")+
        "\" dihapus.",pulihkan:function(){
        var d2=akrData();d2.spmi=akrSpmi(d2);
        var sk2=akrSpmiSiklusDari(d2.spmi,siklus.id);
        var t2=akrSpmiTahap(sk2,kode);
        t2.tindak.splice(indeks,0,terhapus);
        sk2.tahap=akrObj(sk2.tahap);sk2.tahap[kode]=t2;
        akrSimpan(d2)}}};
  });
  pasangHapus("[data-akr-spmi-hapus-catatan]",function(btn){
    var bagian=btn.getAttribute("data-akr-spmi-hapus-catatan").split(":");
    var kode=bagian[0],id=bagian.slice(1).join(":");
    var dd=akrData();dd.spmi=akrSpmi(dd);
    var sk=akrSpmiSiklusDari(dd.spmi,siklus.id);
    var t=akrSpmiTahap(sk,kode),indeks=-1,terhapus=null;
    t.catatan.forEach(function(x,i){
      if(x.id===id){indeks=i;terhapus=x}});
    t.catatan.splice(indeks,1);sk.tahap=akrObj(sk.tahap);
    sk.tahap[kode]=t;akrSimpan(dd);
    return{pesan:"Catatan tahap dihapus.",
      undo:{teks:"Catatan tahap dihapus.",pulihkan:function(){
        var d2=akrData();d2.spmi=akrSpmi(d2);
        var sk2=akrSpmiSiklusDari(d2.spmi,siklus.id);
        var t2=akrSpmiTahap(sk2,kode);
        t2.catatan.splice(indeks,0,terhapus);
        sk2.tahap=akrObj(sk2.tahap);sk2.tahap[kode]=t2;
        akrSimpan(d2)}}};
  });
  var formRapor=$("akrSpmiFormRapor");
  if(formRapor)formRapor.addEventListener("submit",function(e){
    e.preventDefault();
    var f=e.target,indikator=f.indikator.value.trim();
    akrSpmiSimpanUbah(function(dd,s){
      var sk=akrSpmiSiklusDari(s,siklus.id);
      sk.rapor=Array.isArray(sk.rapor)?sk.rapor:[];
      sk.rapor.push({id:akrSpmiId("rapor"),indikator:indikator,
        tanggal:f.tanggal.value,
        tindakLanjut:f.tindakLanjut.value.trim()});
    },"Bacaan Rapor Pendidikan tersimpan: "+indikator+".");
  });
  pasangHapus("[data-akr-spmi-hapus-rapor]",function(btn){
    var id=btn.getAttribute("data-akr-spmi-hapus-rapor");
    var dd=akrData();dd.spmi=akrSpmi(dd);
    var sk=akrSpmiSiklusDari(dd.spmi,siklus.id);
    sk.rapor=Array.isArray(sk.rapor)?sk.rapor:[];
    var indeks=-1,terhapus=null;
    sk.rapor.forEach(function(x,i){
      if(x.id===id){indeks=i;terhapus=x}});
    sk.rapor.splice(indeks,1);akrSimpan(dd);
    return{pesan:"Bacaan Rapor Pendidikan dihapus.",
      undo:{teks:"Bacaan Rapor Pendidikan dihapus.",
        pulihkan:function(){
        var d2=akrData();d2.spmi=akrSpmi(d2);
        var sk2=akrSpmiSiklusDari(d2.spmi,siklus.id);
        sk2.rapor=Array.isArray(sk2.rapor)?sk2.rapor:[];
        sk2.rapor.splice(indeks,0,terhapus);akrSimpan(d2)}}};
  });
  var formTutup=$("akrSpmiFormTutup");
  if(formTutup)formTutup.addEventListener("submit",function(e){
    e.preventDefault();
    var f=e.target,oleh=f.oleh.value.trim(),celah={},kurang=[];
    AKR_SPMI_TAHAP.forEach(function(th){
      var input=f["celah-"+th[0]];
      if(input){
        celah[th[0]]=input.value.trim();
        if(!celah[th[0]])kurang.push(th[1]);
      }});
    if(!oleh||kurang.length){
      akrSpmiDraf.tutup={oleh:oleh,celah:celah};
      akrSpmiGalat="Siklus belum ditutup: nama penutup wajib diisi"+
        (kurang.length?" dan pernyataan celah tahap "+
          kurang.join(", ")+" wajib diisi":"")+
        ". Isian Anda tetap ada di formulir.";
      akrSpmiPesan="";gambarAkreditasiSpmi();return;
    }
    akrSpmiDraf.tutup={};
    akrSpmiSimpanUbah(function(dd,s){
      var sk=akrSpmiSiklusDari(s,siklus.id);
      sk.status="selesai";
      sk.ditutup={oleh:oleh,kapan:akrHariIni(),celah:celah};
    },"Siklus SPMI "+siklus.tahun+" ditutup oleh "+oleh+
      ". Catatannya sekarang hanya dibaca.");
  });
}
function akrValidasiRestore(o){
  if(o.akreditasi==null)return null;
  var a=o.akreditasi;
  if(typeof a!=="object"||Array.isArray(a))return"isi file cadangan rusak pada bagian akreditasi";
  if(a.artefak!=null&&!Array.isArray(a.artefak))return"isi file cadangan rusak pada daftar bukti akreditasi";
  var ids={};
  var daftar=a.artefak||[];
  for(var i=0;i<daftar.length;i++){
    var x=daftar[i];
    if(!x||typeof x!=="object"||Array.isArray(x)||typeof x.nama!=="string"||!x.nama.trim())
      return"isi file cadangan rusak: ada bukti akreditasi tanpa nama";
    if(x.id){if(ids[x.id])return"isi file cadangan rusak: ada bukti akreditasi yang dobel";ids[x.id]=1}
    if(x.tautan!=null&&!Array.isArray(x.tautan))
      return"isi file cadangan rusak pada tautan bukti akreditasi";
  }
  if(a.dka!=null&&(typeof a.dka!=="object"||Array.isArray(a.dka)))
    return"isi file cadangan rusak pada draf DKA akreditasi";
  if(a.dka)for(var kd in a.dka){
    var xd=a.dka[kd];
    if(!xd||typeof xd!=="object"||Array.isArray(xd))
      return"isi file cadangan rusak pada draf DKA akreditasi";
    if(xd.versi!=null&&!Array.isArray(xd.versi))
      return"isi file cadangan rusak pada riwayat versi DKA";
    if(xd.rujukan!=null&&!Array.isArray(xd.rujukan))
      return"isi file cadangan rusak pada rujukan DKA";
  }
  if(a.dokumen!=null&&(typeof a.dokumen!=="object"||Array.isArray(a.dokumen)))
    return"isi file cadangan rusak pada dokumen utama akreditasi";
  if(a.iklim!=null&&(typeof a.iklim!=="object"||Array.isArray(a.iklim)))
    return"isi file cadangan rusak pada checklist iklim akreditasi";
  if(a.visitasi!=null&&(typeof a.visitasi!=="object"||Array.isArray(a.visitasi)))
    return"isi file cadangan rusak pada visitasi akreditasi";
  if(a.visitasi&&a.visitasi.ekspor!=null&&!Array.isArray(a.visitasi.ekspor))
    return"isi file cadangan rusak pada riwayat ekspor akreditasi";
  if(a.spmi!=null&&(typeof a.spmi!=="object"||Array.isArray(a.spmi)))
    return"isi file cadangan rusak pada catatan SPMI akreditasi";
  if(a.spmi&&a.spmi.siklus!=null&&!Array.isArray(a.spmi.siklus))
    return"isi file cadangan rusak pada daftar siklus SPMI";
  if(a.spmi&&Array.isArray(a.spmi.siklus))
    for(var ks=0;ks<a.spmi.siklus.length;ks++){
      var xs=a.spmi.siklus[ks];
      if(!xs||typeof xs!=="object"||Array.isArray(xs)||
         typeof xs.tahun!=="string"||!xs.tahun.trim())
        return"isi file cadangan rusak: ada siklus SPMI tanpa tahun ajaran";
      if(xs.tahap!=null&&(typeof xs.tahap!=="object"||
         Array.isArray(xs.tahap)))
        return"isi file cadangan rusak pada tahap siklus SPMI";
      if(xs.rapor!=null&&!Array.isArray(xs.rapor))
        return"isi file cadangan rusak pada bacaan Rapor SPMI";
      if(xs.tim!=null&&!Array.isArray(xs.tim))
        return"isi file cadangan rusak pada tim penjaminan mutu SPMI";
    }
  return null;
}

/* ================= Interface 8 tool akreditasi r16 tahap 3 =================
   Satu inti, satu kunci data. Pecahan 8 tool adalah pecahan pekerjaan
   dan tampilan, bukan pecahan data. Kepemilikan tulis per field:
   Kesiapan: tenggat. Indeks: artefak[] (metadata + tambah/hapus).
   Pemetaan: artefak[].tautan[], klaim{}, penanggung{}, tenggatButir{}.
   DKA: dka{} (menunjuk artefakId; bagian dokumen di tautan boleh
   disunting dari DKA seperti kode lama). Dokumen-Iklim: dokumen{},
   iklim{}, artefak iklim. Persiapan: visitasi agenda/responden/berkas.
   Ekspor: visitasi.ekspor[] + snapshot. SPMI: spmi{} (menunjuk
   artefakId). Tidak ada tool yang menyalin register bukti sendiri. */
/* r21e: item panel kiri membuka hanya section item terpilih.
   Semua section 8 tool diberi data-akr-item-section; render ulang
   internal memakai item aktif yang sama, bukan menumpuk semua section. */
var AKR_ITEM_AWAL={
 "kesiapan-akreditasi":"kesiapan-tenggat","indeks-bukti":"indeks-periksa-alat",
 "pemetaan-bukti":"pemetaan-matriks","penyusun-dka":"dka-draf",
 "dokumen-utama-iklim":"dokumen-sispena","persiapan-visitasi":"visitasi-agenda",
 "ekspor-paket-akreditasi":"ekspor-tinjau","spmi":"spmi-siklus"};
var akrToolItemAktif=null,akrItemSectionAktif=null,akrDrafForm={};
function akrKunciField(el,urutan){
  var form=el.closest("form");
  var formKunci=form?(form.id||form.getAttribute("data-akr-dok-form")||
    form.getAttribute("data-akr-vis-blok")||form.getAttribute("data-akr-vis-responden")||
    form.getAttribute("data-akr-spmi-status-form")||form.getAttribute("data-akr-spmi-catatan-form")||
    form.className):"tanpa-form";
  var field=el.id||el.name||el.getAttribute("data-akr-ruas")||
    el.getAttribute("data-akr-celah")||el.getAttribute("data-akr-bagian")||
    el.getAttribute("data-akr-ekspor-pilihan")||el.type||"field";
  return formKunci+"|"+field+"|"+urutan;
}
function akrTangkapDrafForm(){
  var el=akrEl();if(!el)return;
  var hitung={};
  Array.prototype.forEach.call(el.querySelectorAll("input,select,textarea"),function(f){
    if(f.type==="file"||f.type==="submit"||f.type==="button")return;
    var dasar=akrKunciField(f,0);hitung[dasar]=(hitung[dasar]||0)+1;
    akrDrafForm[akrKunciField(f,hitung[dasar]-1)]=
      (f.type==="checkbox"||f.type==="radio")?{checked:!!f.checked}:{value:f.value};
  });
}
function akrPulihkanDrafForm(){
  var el=akrEl();if(!el)return;
  var hitung={};
  Array.prototype.forEach.call(el.querySelectorAll("input,select,textarea"),function(f){
    if(f.type==="file"||f.type==="submit"||f.type==="button")return;
    var dasar=akrKunciField(f,0);hitung[dasar]=(hitung[dasar]||0)+1;
    var draf=akrDrafForm[akrKunciField(f,hitung[dasar]-1)];
    if(!draf)return;
    if(f.type==="checkbox"||f.type==="radio")f.checked=!!draf.checked;
    else if(document.activeElement!==f)f.value=draf.value;
  });
}
function akrSaringItemAktif(){
  var el=akrEl();if(!el||!akrItemSectionAktif)return;
  Array.prototype.forEach.call(el.querySelectorAll("[data-akr-item-section]"),function(sec){
    sec.hidden=sec.getAttribute("data-akr-item-section")!==akrItemSectionAktif;
  });
  /* Pemilih butir DKA hanya konteks item Draf; item lain judul
     section-nya sudah menyebut butir aktif. */
  Array.prototype.forEach.call(el.querySelectorAll(".akr-dka-pilih"),function(pilih){
    pilih.hidden=akrItemSectionAktif!=="dka-draf";
  });
  Array.prototype.forEach.call(el.querySelectorAll(".akr-dka-grid"),function(grid){
    var ada=Array.prototype.some.call(grid.querySelectorAll("[data-akr-item-section]"),
      function(sec){return !sec.hidden});
    grid.hidden=!ada;
    grid.style.gridTemplateColumns=akrItemSectionAktif==="dka-draf"?"":"minmax(0,1fr)";
  });
  Array.prototype.forEach.call(el.querySelectorAll(".akr-dka-tulis,.akr-dka-ref"),function(wadah){
    wadah.hidden=!Array.prototype.some.call(
      wadah.querySelectorAll("[data-akr-item-section]"),
      function(sec){return !sec.hidden});
  });
}
function akrBungkusGambar(nama,toolId){
  var asli=window[nama];if(typeof asli!=="function")return;
  window[nama]=function(){
    if(!akrItemSectionAktif||akrToolItemAktif!==toolId){
      akrToolItemAktif=toolId;
      akrItemSectionAktif=AKR_ITEM_AWAL[toolId];
    }
    if(toolId==="persiapan-visitasi"){
      if(akrVisFase==="mode")akrItemSectionAktif="visitasi-mode";
      else if(akrItemSectionAktif==="visitasi-mode")
        akrItemSectionAktif="visitasi-agenda";
    }
    var hasil=asli.apply(this,arguments);
    akrSaringItemAktif();
    return hasil;
  };
}
akrBungkusGambar("gambarAkreditasi","kesiapan-akreditasi");
akrBungkusGambar("gambarAkreditasiIndeks","indeks-bukti");
akrBungkusGambar("gambarAkreditasiPemetaan","pemetaan-bukti");
akrBungkusGambar("gambarAkreditasiDka","penyusun-dka");
akrBungkusGambar("gambarAkreditasiDokumen","dokumen-utama-iklim");
akrBungkusGambar("gambarAkreditasiSpmi","spmi");
(function(){
  var asli=window.gambarAkreditasiVisitasi;
  window.gambarAkreditasiVisitasi=function(alat){
    var toolId=(alat==="ekspor"||(!alat&&akrVisAlat==="ekspor"))
      ?"ekspor-paket-akreditasi":"persiapan-visitasi";
    if(akrToolItemAktif!==toolId||!akrItemSectionAktif){
      akrToolItemAktif=toolId;akrItemSectionAktif=AKR_ITEM_AWAL[toolId];
    }
    if(toolId==="persiapan-visitasi"){
      if(akrVisFase==="mode")akrItemSectionAktif="visitasi-mode";
      else if(akrItemSectionAktif==="visitasi-mode")
        akrItemSectionAktif="visitasi-agenda";
    }
    var hasil=asli.apply(this,arguments);
    akrSaringItemAktif();
    return hasil;
  };
})();
var AKR_ITEM_GULIR={
 "kesiapan-tenggat":"Tenggat","kesiapan-perhatian":"Perlu perhatian",
 "kesiapan-register":"Register 14 butir",
 "indeks-periksa-alat":"Periksa bukti dari alat",
 "indeks-daftar-bukti":"Daftar bukti","indeks-catat-bukti":"Catat bukti lain",
 "pemetaan-matriks":"Matriks 14 butir",
 "pemetaan-tautan":"Pasang tautan bukti ke butir",
 "pemetaan-klaim":"Klaim, penanggung jawab, dan tenggat butir",
 "dka-rujukan":"Bukti tertaut butir","dka-pemeriksaan":"Pemeriksaan kepsek",
 "dka-riwayat":"Riwayat versi DKA",
 "dokumen-sispena":"Dokumen yang diunggah ke Sispena",
 "dokumen-iklim":"Iklim lingkungan belajar",
 "visitasi-agenda":"Agenda dua hari visitasi",
 "visitasi-responden":"Responden wawancara",
 "visitasi-berkas":"Berkas fisik siap ditunjukkan",
 "visitasi-celah":"Celah terbuka sebelum hari visitasi",
 "visitasi-mode":"Mode visitasi: cari bukti",
 "ekspor-tinjau":"Isi paket yang akan dibekukan",
 "ekspor-bekukan":"Ekspor paket bukti versi",
 "ekspor-riwayat":"Riwayat versi paket",
 "ekspor-periksa":"Periksa paket yang sudah terunduh",
 "spmi-siklus":"Siklus","spmi-tindak-lanjut":"Tambah tindak lanjut",
 "spmi-rapor":"Bacaan Rapor Pendidikan"
};
function akrGulirKeItem(itemId){
  if(!itemId)return;
  var kata=AKR_ITEM_GULIR[itemId];
  if(itemId==="dka-draf")kata="Butir "+akrDkaButirAktif+":";
  if(!kata)return;
  var el=akrEl();if(!el)return;
  var judul=el.querySelectorAll("h3,h4");
  for(var i=0;i<judul.length;i++){
    if(judul[i].textContent.indexOf(kata)>=0){
      judul[i].scrollIntoView({block:"start"});return;
    }
  }
}
function akrRenderTool(toolId,itemId,opts){
  opts=opts||{};
  var el=akrEl();if(!el)return false;
  if(!akrTerbuka()){el.innerHTML="";return false}
  if(opts.butir!=null&&opts.butir!==""){
    akrPemetaanButir=opts.butir;
    var nb=Number(opts.butir);
    if(nb>=1&&nb<=14)akrDkaButirAktif=nb;
  }
  if(opts.artefakId)akrPemetaanArtefak=opts.artefakId;
  akrTangkapDrafForm();
  if(!itemId&&toolId==="pemetaan-bukti"&&opts.butir!=null)
    itemId="pemetaan-tautan";
  itemId=itemId||AKR_ITEM_AWAL[toolId];
  akrToolItemAktif=toolId;akrItemSectionAktif=itemId;
  if(toolId==="kesiapan-akreditasi")gambarAkreditasi();
  else if(toolId==="indeks-bukti")gambarAkreditasiIndeks();
  else if(toolId==="pemetaan-bukti")gambarAkreditasiPemetaan();
  else if(toolId==="penyusun-dka")gambarAkreditasiDka();
  else if(toolId==="dokumen-utama-iklim")gambarAkreditasiDokumen();
  else if(toolId==="persiapan-visitasi"){
    akrVisFase=itemId==="visitasi-mode"?"mode":"persiapan";
    gambarAkreditasiVisitasi("persiapan");
  }
  else if(toolId==="ekspor-paket-akreditasi"){
    akrVisFase="ekspor";gambarAkreditasiVisitasi("ekspor");
  }
  else if(toolId==="spmi")gambarAkreditasiSpmi();
  else return false;
  akrSaringItemAktif();
  akrPulihkanDrafForm();
  window.scrollTo(0,0);
  return true;
}
/* Delegasi tautan antar-tool berkonteks butir/artefak. Didaftarkan
   sekali saat modul dimuat; render ulang tidak menggandakannya. */
document.addEventListener("click",function(e){
  var btn=e.target.closest?e.target.closest("[data-akr-buka-tool]"):null;
  if(!btn)return;
  if(typeof bukaTool!=="function")return;
  bukaTool(btn.getAttribute("data-akr-buka-tool"),
    btn.getAttribute("data-akr-item")||undefined,btn,
    {butir:btn.getAttribute("data-akr-butir"),
     artefakId:btn.getAttribute("data-akr-artefak")});
});
/* Migrasi Indeks Bukti native r15 (state.butir + state.lampiran) ke
   data akreditasi lama, sekali jalan saat Paket Akreditasi aktif atau
   restore sebagai Paket Akreditasi. Butir contoh bawaan yang belum
   disentuh tidak dimigrasi. Butir/lampiran nyata menjadi artefak
   belum terpetakan dengan tautan lama dicatat apa adanya, supaya
   tidak ada yang hilang; pemetaan ulang ke 14 butir pekerjaan tim
   di Pemetaan Bukti. Salinan mentah state pra-migrasi disimpan sekali. */
function akrMigrasiR15(){
  if(typeof state==="undefined")return null;
  var butir=Array.isArray(state.butir)?state.butir:[];
  var lampiran=Array.isArray(state.lampiran)?state.lampiran:[];
  if(!butir.length&&!lampiran.length)return null;
  var seed={
    b1:{nama:"Pengelolaan keuangan terdokumentasi",tautan:["t1","t2"]},
    b2:{nama:"Kehadiran peserta didik terpantau",tautan:["absensi"]},
    b3:{nama:"Kegiatan sekolah terdokumentasi",tautan:[]}};
  function butirContoh(b){
    var s=seed[b.id];
    return !!s&&b.nama===s.nama&&
      JSON.stringify(b.tautan||[])===JSON.stringify(s.tautan);
  }
  var butirNyata=butir.filter(function(b){return !butirContoh(b)});
  try{
    if(!localStorage.getItem(KEY+"-pra-migrasi-r16-akreditasi"))
      localStorage.setItem(KEY+"-pra-migrasi-r16-akreditasi",
        JSON.stringify(state));
  }catch(_){}
  if(!butirNyata.length&&!lampiran.length){
    state.butir=[];state.lampiran=[];save();return null;
  }
  var d=akrData(),ada={};
  d.artefak.forEach(function(a){ada[a.id]=1});
  var pindahButir=0,pindahLampiran=0,duplikat=0;
  var namaButir={};
  butir.forEach(function(b){namaButir[b.id]=b.nama});
  butirNyata.forEach(function(b){
    var id="akr-r15-butir-"+String(b.id).toLowerCase()
      .replace(/[^a-z0-9]+/g,"-");
    if(ada[id]){duplikat++;return}
    ada[id]=1;pindahButir++;
    d.artefak.push({id:id,nama:"Butir versi lama: "+b.nama,
      sumber:"Indeks Bukti versi lama (migrasi)",sumberSlug:"migrasi-r15",
      tanggal:"",owner:"",lokasi:"Dipindah dari aplikasi versi lama",
      dicatatSiapa:(profilBersama().namaPengguna||"Pengguna perangkat ini"),
      dicatatKapan:akrHariIni(),tautan:[],
      migrasiR15:{butirId:b.id,tautan:(b.tautan||[]).slice()}});
  });
  lampiran.forEach(function(l){
    var id="akr-r15-lampiran-"+String(l.id).toLowerCase()
      .replace(/[^a-z0-9]+/g,"-");
    if(ada[id]){duplikat++;return}
    ada[id]=1;pindahLampiran++;
    d.artefak.push({id:id,nama:l.nama,
      sumber:"Lampiran versi lama (migrasi)",sumberSlug:"migrasi-r15",
      tanggal:"",owner:"",
      lokasi:"Berkas asli disimpan sendiri; kode pemeriksa "+
        String(l.hash||"").slice(0,12)+"…, "+
        Math.round((l.ukuran||0)/1024)+" KB",
      dicatatSiapa:(profilBersama().namaPengguna||"Pengguna perangkat ini"),
      dicatatKapan:akrHariIni(),tautan:[],
      berkas:{nama:l.nama,ukuran:l.ukuran||0,hash:l.hash||""},
      migrasiR15:{lampiranId:l.id,hash:l.hash||"",ukuran:l.ukuran||0,
        butirR15:l.butir?(namaButir[l.butir]||l.butir):"",
        tautan:l.butir?["lampiran tertaut ke butir lama: "+
          (namaButir[l.butir]||l.butir)]:[]}});
  });
  try{tulisJSON(K_AKR,d)}catch(_){return null}
  state.migrasiAkreditasiR16={butirDipindah:pindahButir,
    lampiranDipindah:pindahLampiran,duplikat:duplikat,
    pada:new Date().toISOString()};
  state.butir=[];state.lampiran=[];save();
  return state.migrasiAkreditasiR16;
}
window.Akreditasi={
  terbuka:akrTerbuka,
  render:akrRenderTool,
  bersihkan:function(){var el=akrEl();if(el)el.innerHTML=""},
  kelengkapan:function(){return akrTerbuka()?akrKelengkapan(akrData()):null},
  perhatian:function(){return akrTerbuka()?akrPerhatian(akrData()):[]},
  tenggat:function(){return akrTerbuka()?akrData().tenggat:""},
  migrasiR15:akrMigrasiR15,
  validasiRestore:function(a){
    return akrValidasiRestore({akreditasi:a})},
  hariIni:akrHariIni,
  tglTampil:akrTglTampil
};
