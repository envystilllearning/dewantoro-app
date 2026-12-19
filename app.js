const KEY='dewantoro-final-v1';const KEY_LAMA='dewantoro-from0-v1';

const VERSI_BUILD='2026.12.19-r21';
const ERROR_KEY='dewantoro-error-log-v1';
function sanitasiError(v){
  let s=String(v&&v.message?v.message:v||'Error tidak dikenal');
  s=s.replace(/https?:\/\/\S+/gi,'[url]')
     .replace(/\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g,'[email]')
     .replace(/\bTS1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,'[kode]')
     .replace(/\b(?:sk|pk|rk)-[A-Za-z0-9_-]{8,}\b/g,'[token]')
     .replace(/\bBearer\s+\S+/gi,'Bearer [token]')
     .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,'[token]')
     .replace(/Rp\s?[\d.]+(?:,\d+)?/gi,'Rp[nominal]')
     .replace(/\b\d{5,}\b/g,'[angka]')
     .replace(/"[^"]{2,}"/g,'"[teks]"').replace(/'[^']{2,}'/g,"'[teks]'")
     .replace(/\s+/g,' ').trim().slice(0,240);
  return s||'Error tidak dikenal';
}
function bacaErrorLog(){try{const x=JSON.parse(localStorage.getItem(ERROR_KEY)||'[]');return Array.isArray(x)?x:[];}catch(_){return[];}}
function catatError(jenis,err){
  const entri={waktu:new Date().toISOString(),versi:VERSI_BUILD,jenis,tool:typeof viewAktif!=='undefined'?viewAktif:'app',pesan:sanitasiError(err)};
  try{const log=bacaErrorLog();log.push(entri);localStorage.setItem(ERROR_KEY,JSON.stringify(log.slice(-20)));}catch(_){}
  if(document.getElementById('error-status'))renderErrorLog();
}
window.addEventListener('error',e=>catatError('error',e.error||e.message));
window.addEventListener('unhandledrejection',e=>catatError('promise',e.reason));
function renderErrorLog(){
  const status=document.getElementById('error-status'),pre=document.getElementById('error-contoh'),wa=document.getElementById('lapor-error-wa'),versi=document.getElementById('versi-build');
  if(versi)versi.textContent=VERSI_BUILD;
  if(!status||!pre||!wa)return;
  const log=bacaErrorLog(),terakhir=log[log.length-1];
  if(!terakhir){status.textContent='Belum ada error tercatat di browser ini.';pre.hidden=true;
    wa.href='https://wa.me/6287787255806?text='+encodeURIComponent('Halo, saya ingin melaporkan kesalahan pada DewantoroLABS. Versi '+VERSI_BUILD+'. Langkah yang saya lakukan: ');return;}
  const waktu=new Date(terakhir.waktu).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'});
  const isi='Halo, saya ingin melaporkan kesalahan pada DewantoroLABS.\nVersi: '+terakhir.versi+'\nTool: '+terakhir.tool+'\nWaktu: '+waktu+' WIB\nPesan: '+terakhir.pesan+'\nLangkah yang saya lakukan: ';
  status.textContent=log.length+' error tercatat lokal. Yang terakhir di tool '+terakhir.tool+', '+waktu+' WIB.';
  pre.hidden=false;pre.textContent=isi;
  wa.href='https://wa.me/6287787255806?text='+encodeURIComponent(isi);
}
let dialogSelesai=null,dialogPemicu=null;
function konfirmasiOdner(judul,isi,labelYa='Lanjut',pemicu){
  return new Promise(resolve=>{
    dialogSelesai=resolve;dialogPemicu=pemicu||document.activeElement;
    document.getElementById('dialog-judul').textContent=judul;
    document.getElementById('dialog-isi').textContent=isi;
    document.getElementById('dialog-ya').textContent=labelYa;
    document.getElementById('dialog-latar').hidden=false;
    document.getElementById('dialog-odner').hidden=false;
    document.body.classList.add('sheet-terbuka');
    document.getElementById('dialog-batal').focus();
  });
}
function tutupDialogOdner(nilai){
  document.getElementById('dialog-odner').hidden=true;
  document.getElementById('dialog-latar').hidden=true;
  document.body.classList.remove('sheet-terbuka');
  if(dialogPemicu&&document.contains(dialogPemicu))dialogPemicu.focus();
  const selesai=dialogSelesai;dialogSelesai=null;if(selesai)selesai(nilai);
}

const rp=n=>'Rp'+Math.round(n).toLocaleString('id-ID');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const monthOf=d=>String(d).slice(0,7);
const NAMA_BULAN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const tglTampil=d=>{const m=String(d).match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+'-'+m[2]+'-'+m[1]:String(d);};
const bulanTampil=b=>NAMA_BULAN[Number(String(b).slice(5,7))-1]+' '+String(b).slice(0,4);
const kopHtml=()=>`<div class="kop"><strong>${esc(state.sekolah.nama)}</strong>${state.sekolah.alamat?`<br>${esc(state.sekolah.alamat)}`:''}</div>`;
const ttdHtml=(kanan,namaKanan)=>`<div class="ttd"><div>Mengetahui,<br>Kepala Sekolah<br><br><br><strong>${esc(state.sekolah.kepsek||'........................')}</strong></div><div>${esc(state.sekolah.kota||'........................')}, ${tglTampil(today())}<br>${kanan}<br><br><br><strong>${esc(namaKanan||'........................')}</strong></div></div>`;
const validDate=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return false;const[y,m,dd]=d.split('-').map(Number);const x=new Date(Date.UTC(y,m-1,dd));return x.getUTCFullYear()===y&&x.getUTCMonth()===m-1&&x.getUTCDate()===dd;};
function seed(){
  const t=today(),m=monthOf(t);
  const d2=m+'-'+String(Math.min(2,Number(t.slice(8)))).padStart(2,'0');
  const d5=m+'-'+String(Math.min(5,Number(t.slice(8)))).padStart(2,'0');
  return {
    transaksi:[
      {id:'t1',tanggal:d2,bukti:'KW-001',uraian:'Saldo awal kas komite',jenis:'masuk',jumlah:12500000,status:'final'},
      {id:'t2',tanggal:d5,bukti:'KW-002',uraian:'Kertas HVS dan tinta printer',jenis:'keluar',jumlah:150000,status:'final'},
      {id:'t3',tanggal:t,bukti:'KW-003',uraian:'Konsumsi rapat guru',jenis:'keluar',jumlah:275000,status:'draf'}
    ],
    siswa:[
      {id:'s1',nama:'Siswa 01',rombel:'4A'},{id:'s2',nama:'Siswa 02',rombel:'4A'},
      {id:'s3',nama:'Siswa 03',rombel:'4A'},{id:'s4',nama:'Siswa 04',rombel:'4A'}
    ],
    absensi:{[t]:{s1:'H',s2:'H',s3:'S',s4:'H'}},
    butir:[
      {id:'b1',nama:'Pengelolaan keuangan terdokumentasi',tautan:['t1','t2']},
      {id:'b2',nama:'Kehadiran peserta didik terpantau',tautan:['absensi']},
      {id:'b3',nama:'Kegiatan sekolah terdokumentasi',tautan:[]}
    ]
  };
}
let state;
try{state=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(KEY_LAMA))||seed();}catch(e){try{localStorage.setItem(KEY+'-rusak',localStorage.getItem(KEY)||'');}catch(_){}state=seed();}
if(!state.transaksi||!state.siswa||!state.absensi||!state.butir)state=seed();
state.sekolah=state.sekolah||{nama:'Nama sekolah Anda',alamat:'',kepsek:'',bendahara:''};
state.lampiran=Array.isArray(state.lampiran)?state.lampiran:[];
state.terkunciPaket=(state.terkunciPaket&&typeof state.terkunciPaket==='object')?{transaksi:Array.isArray(state.terkunciPaket.transaksi)?state.terkunciPaket.transaksi:[],butir:Array.isArray(state.terkunciPaket.butir)?state.terkunciPaket.butir:[],lampiran:Array.isArray(state.terkunciPaket.lampiran)?state.terkunciPaket.lampiran:[]}:{transaksi:[],butir:[],lampiran:[]};
state.drafBos=Array.isArray(state.drafBos)?state.drafBos:[];
state.karantinaAlat=(state.karantinaAlat&&typeof state.karantinaAlat==='object'&&!Array.isArray(state.karantinaAlat))?state.karantinaAlat:{};
state.karantinaKonflikAlat=(state.karantinaKonflikAlat&&typeof state.karantinaKonflikAlat==='object'&&!Array.isArray(state.karantinaKonflikAlat))?state.karantinaKonflikAlat:{};
let saveWarned=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){if(!saveWarned){saveWarned=true;setTimeout(()=>toast('Penyimpanan browser penuh atau gagal. Unduh salinan cadangan dari menu Data dan perangkat, sebelum mencatat lagi.'),0);}}};
const $=id=>document.getElementById(id);
/* r16 tahap 1: Absensi lama (tools/absensi.html, kunci absensi.v2.data)
   sumber data tunggal tool Absensi. Data absensi native r15
   (state.siswa/state.absensi) dimigrasi sekali jalan ke kunci lama,
   lalu dikosongkan supaya tidak ada dua sumber data hidup bersamaan.
   Salinan mentah state pra-migrasi disimpan sekali sebagai jalan pulang. */
const KUNCI_ABSENSI='absensi.v2.data';
function bacaAbsensiLama(){
  try{const o=JSON.parse(localStorage.getItem(KUNCI_ABSENSI)||'null');
    if(o&&typeof o==='object'&&o.profil&&Array.isArray(o.siswa)&&Array.isArray(o.guru)
      &&o.absensiSiswa&&typeof o.absensiSiswa==='object')return o;}catch(_){}
  return null;
}
function migrasiAbsensiR15(){
  const siswaLama=Array.isArray(state.siswa)?state.siswa:[];
  const absLama=(state.absensi&&typeof state.absensi==='object')?state.absensi:{};
  const adaTanda=Object.values(absLama).some(h=>h&&Object.keys(h).length);
  const seedSaja=siswaLama.length>0&&siswaLama.every(x=>/^Siswa 0[1-4]$/.test(x.nama||''))
    &&(!state.sekolah.nama||/nama sekolah anda/i.test(state.sekolah.nama));
  if(!siswaLama.length&&!adaTanda)return;
  try{if(!localStorage.getItem(KEY+'-pra-migrasi-r16'))
    localStorage.setItem(KEY+'-pra-migrasi-r16',JSON.stringify(state));}catch(_){}
  if(seedSaja){state.siswa=[];state.absensi={};save();return;}
  let dasar=bacaAbsensiLama();
  if(!dasar||dasar.contoh){
    dasar={contoh:false,profil:{sekolah:'',npsn:'',alamat:'',kecamatan:'',kabupaten:'',
      provinsi:'',kelas:'',tahunAjaran:'',wali:'',nipWali:'',kepala:'',nipKepala:'',kota:''},
      siswa:[],guru:[],absensiSiswa:{},absensiGuru:{},jurnal:[],ambangAlpa:3};
  }
  const pf=dasar.profil;
  if(!pf.sekolah&&state.sekolah.nama&&!/nama sekolah anda/i.test(state.sekolah.nama))pf.sekolah=state.sekolah.nama;
  if(!pf.alamat&&state.sekolah.alamat)pf.alamat=state.sekolah.alamat;
  if(!pf.kepala&&state.sekolah.kepsek)pf.kepala=state.sekolah.kepsek;
  if(!pf.kota&&state.sekolah.kota)pf.kota=state.sekolah.kota;
  const rombel=new Set(siswaLama.map(x=>x.rombel).filter(Boolean));
  if(!pf.kelas&&rombel.size===1)pf.kelas=[...rombel][0];
  const petaId={};let tambah=0;
  siswaLama.forEach(x=>{
    let ada=dasar.siswa.find(y=>String(y.nama).toLowerCase()===String(x.nama).toLowerCase());
    if(!ada){ada={id:'s-r15-'+(++tambah)+'-'+Date.now(),nama:x.nama,nis:'',rombel:x.rombel||''};
      dasar.siswa.push(ada);}
    else if(x.rombel&&!ada.rombel)ada.rombel=x.rombel;
    petaId[x.id]=ada.id;
  });
  let tanda=0,konflik=0;
  Object.entries(absLama).forEach(([tgl,hari])=>{
    if(!validDate(tgl)||!hari)return;
    const bulan=tgl.slice(0,7),hariKe=String(Number(tgl.slice(8,10)));
    if(!dasar.absensiSiswa[bulan])dasar.absensiSiswa[bulan]={};
    Object.entries(hari).forEach(([sid,kode])=>{
      const idBaru=petaId[sid];if(!idBaru||!['H','S','I','A'].includes(kode))return;
      if(!dasar.absensiSiswa[bulan][idBaru])dasar.absensiSiswa[bulan][idBaru]={};
      const kini=dasar.absensiSiswa[bulan][idBaru][hariKe];
      if(!kini){dasar.absensiSiswa[bulan][idBaru][hariKe]=kode;tanda++;}
      else if(kini!==kode)konflik++;
    });
  });
  dasar.contoh=false;
  try{localStorage.setItem(KUNCI_ABSENSI,JSON.stringify(dasar));}catch(_){return;}
  state.migrasiAbsensiR16={siswaDitambah:tambah,tandaDipindah:tanda,konflik,
    rombel:[...rombel],pada:new Date().toISOString()};
  state.siswa=[];state.absensi={};save();
}
migrasiAbsensiR15();

/* r16 tahap 2: Laporan Dana BOS lama (tools/dana-bos.html, kunci
   spjbosp.demo.v1.data + spjbosp.demo.v1.profile) sumber data tunggal
   keuangan. BKU/SPJ native r15 dipensiunkan. Transaksi final r15
   dimigrasi sekali jalan ke kunci lama; draf r15 tidak ikut saldo,
   ditahan di state.drafBos dan tampil di antrean beranda supaya
   dicatat/finalkan di tool Laporan Dana BOS. Salinan mentah state
   pra-migrasi disimpan sekali sebagai jalan pulang. */
const KUNCI_BOS_DATA='spjbosp.demo.v1.data',KUNCI_BOS_PROFIL='spjbosp.demo.v1.profile';
function bacaBosData(){
  try{const o=JSON.parse(localStorage.getItem(KUNCI_BOS_DATA)||'null');
    if(o&&typeof o==='object'&&Array.isArray(o.tx))return o;}catch(_){}
  return null;
}
function bacaBosProfil(){
  try{const o=JSON.parse(localStorage.getItem(KUNCI_BOS_PROFIL)||'null');
    if(o&&typeof o==='object'&&o.profile&&typeof o.profile==='object')return o.profile;}catch(_){}
  return null;
}
function saldoBos(){
  const d=bacaBosData();if(!d)return null;
  const p=bacaBosProfil()||{};
  let s=(Number(p.initial_bank_balance)||0)+(Number(p.initial_cash_balance)||0);
  d.tx.forEach(t=>{if(t&&Number.isFinite(Number(t.amount)))
    s+=t.flow==='IN'?Number(t.amount):-Number(t.amount);});
  return s;
}
const NILAI_CONTOH=['nama sekolah anda','kepala sekolah','bendahara','sdn contoh 01 sukamaju','jl. pendidikan no. 12, desa sukamaju',
  'dra. ratna wulandari, m.pd.','budi santoso, s.pd.','20101234'];
function nilaiContoh(v){return NILAI_CONTOH.includes(String(v||'').trim().toLowerCase());}
function migrasiBosR15(){
  const txLama=Array.isArray(state.transaksi)?state.transaksi:[];
  if(!txLama.length)return null;
  const seedSaja=txLama.length===3&&txLama.every(t=>
    (t.bukti==='KW-001'&&t.uraian==='Saldo awal kas komite'&&t.jumlah===12500000&&t.status==='final')
    ||(t.bukti==='KW-002'&&t.uraian==='Kertas HVS dan tinta printer'&&t.jumlah===150000&&t.status==='final')
    ||(t.bukti==='KW-003'&&t.uraian==='Konsumsi rapat guru'&&t.jumlah===275000&&t.status==='draf'));
  try{if(!localStorage.getItem(KEY+'-pra-migrasi-r16-bos'))
    localStorage.setItem(KEY+'-pra-migrasi-r16-bos',JSON.stringify(state));}catch(_){}
  if(seedSaja){state.transaksi=[];save();return null;}
  let data=bacaBosData()||{version:1,source:{type:'file',filename:'migrasi transaksi r15'},tx:[]};
  const kunciTx=t=>[t.date,t.voucher,t.flow,t.amount,t.desc].join('|').toLowerCase();
  const adaPersis=new Set(data.tx.map(kunciTx));
  const buktiAda=new Set(data.tx.map(t=>String(t.voucher||'').toLowerCase()).filter(Boolean));
  let finalDipindah=0,duplikat=0,konflik=0;
  const drafBaru=[];
  txLama.forEach(t=>{
    if(t.status!=='final'){drafBaru.push(t);return;}
    const m=Number(String(t.tanggal).slice(5,7))||1;
    const baru={date:t.tanggal,voucher:t.bukti,code:'',recipient:'',channel:'CASH',
      flow:t.jenis==='masuk'?'IN':'OUT',amount:t.jumlah,kegiatan:'',
      desc:t.uraian+(t.koreksiDari?' (koreksi dari '+t.koreksiDari+')':''),
      month:m,quarter:Math.ceil(m/3),stage:m<=6?1:2,semester:m<=6?1:2};
    if(adaPersis.has(kunciTx(baru))){duplikat++;return;}
    if(t.bukti&&buktiAda.has(String(t.bukti).toLowerCase()))konflik++;
    data.tx.push(baru);adaPersis.add(kunciTx(baru));
    if(t.bukti)buktiAda.add(String(t.bukti).toLowerCase());
    finalDipindah++;
  });
  data.tx.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  /* Profil: isi dari kop hanya field kosong/contoh; beda pengguna
     tidak ditimpa dan dihitung sebagai konflik profil. */
  let profil=bacaBosProfil(),profilKonflik=0;
  if(!profil){
    const tahun=data.tx.length?Number(String(data.tx[data.tx.length-1].date).slice(0,4)):new Date().getFullYear();
    profil={fiscal_year:tahun||new Date().getFullYear(),school_name:'',npsn:'',address:'',
      district:'',regency:'',province:'',fund_source:'BOSP Reguler',principal_name:'',
      principal_nip:'',treasurer_name:'',treasurer_nip:'',sign_city:'',
      initial_bank_balance:0,initial_cash_balance:0,bank_name:'',bank_account_no:'',
      bank_account_name:'',school_code:'',dpa_no:'',dpa_date:''};
  }
  [['school_name',state.sekolah.nama],['address',state.sekolah.alamat],
   ['principal_name',state.sekolah.kepsek],['treasurer_name',state.sekolah.bendahara],
   ['sign_city',state.sekolah.kota]].forEach(([f,v])=>{
    if(!v||/nama sekolah anda/i.test(v))return;
    if(!profil[f]||nilaiContoh(profil[f]))profil[f]=v;
    else if(profil[f]!==v)profilKonflik++;
  });
  try{
    localStorage.setItem(KUNCI_BOS_DATA,JSON.stringify(data));
    localStorage.setItem(KUNCI_BOS_PROFIL,JSON.stringify({version:1,profile:profil}));
  }catch(_){return null;}
  const drafAda=new Set((state.drafBos||[]).map(t=>t.id));
  state.drafBos=(state.drafBos||[]).concat(drafBaru.filter(t=>!drafAda.has(t.id)));
  state.migrasiBosR16={finalDipindah,drafDitahan:drafBaru.length,duplikat,konflik,
    profilKonflik,pada:new Date().toISOString()};
  state.transaksi=[];save();
  return state.migrasiBosR16;
}
/* Propagasi profil kop sekolah ke tool yang punya profil. Field kosong
   atau nilai contoh diisi dari kop. Nilai yang sudah diisi pengguna dan
   berbeda TIDAK ditimpa diam-diam: dikembalikan sebagai daftar beda
   untuk dialog samakan. Kepala Perpustakaan bukan kepala sekolah,
   jadi kepsek tidak diteruskan ke Perpustakaan. */
const PETA_PROFIL={
 'perangkat-pembelajaran':{kunci:'perangkat-pembelajaran.v1.data',wadah:'profile',
   field:{nama:'school',alamat:'address',kepsek:'principal',kota:'citySign'}},
 'absensi':{kunci:'absensi.v2.data',wadah:'profil',
   field:{nama:'sekolah',alamat:'alamat',kepsek:'kepala',kota:'kota'}},
 'wali-kelas':{kunci:'wali-kelas.v1.profile',wadah:null,
   field:{nama:'sekolah',alamat:'alamat',kepsek:'kepala',kota:'kota'}},
 'tabungan':{kunci:'tabunganSiswa.v1.data',wadah:'profile',
   field:{nama:'sekolah',alamat:'alamat',kepsek:'kepsek',bendahara:'bendahara',kota:'kota'}},
 'administrasi-tu':{kunci:'administrasi-tu.v1.data',wadah:'profil',
   field:{nama:'sekolah',alamat:'alamat',kepsek:'kepala',kota:'kota'}},
 'laporan-dana-bos':{kunci:'spjbosp.demo.v1.profile',wadah:'profile',
   field:{nama:'school_name',alamat:'address',kepsek:'principal_name',bendahara:'treasurer_name',kota:'sign_city'}},
 'kepala-sekolah':{kunci:'kepala-sekolah.v1.data',wadah:'profil',
   field:{nama:'sekolah',alamat:'alamat',kepsek:'kepsek',kota:'kota'}},
 'waka-kurikulum':{kunci:'wakaKurikulum.v1.profile',wadah:null,
   field:{nama:'sekolah',alamat:'alamat',kepsek:'kepsek',kota:'kota'}},
 'perpustakaan':{kunci:'perpustakaan.v1.data',wadah:'profil',
   field:{nama:'sekolah',alamat:'alamat',kota:'kota'}},
 'laboratorium':{kunci:'laboratorium.v1.data',wadah:'profil',
   field:{nama:'sekolah',alamat:'alamat',kepsek:'kepalaSekolah',kota:'kota'}},
 'sarpras':{kunci:'sarpras.v1.data',wadah:'profil',
   field:{nama:'sekolah',alamat:'alamat',kepsek:'kepalaSekolah',kota:'kota'}}
};
const LABEL_PROFIL={nama:'nama sekolah',alamat:'alamat',kepsek:'kepala sekolah',
  bendahara:'bendahara',kota:'kota tanda tangan'};

/* r18: profil contoh bawaan tool tidak boleh tampil seolah data aktif.
   Hanya nilai contoh exact pada field profil yang dikosongkan/diganti
   jabatan; data pengguna lama dan register contoh tidak dihapus. */
const PROFIL_CONTOH_EXACT={
 'sdn contoh 01 sukamaju':'Nama sekolah Anda',
 'perpustakaan sdn contoh 01 sukamaju':'Perpustakaan Sekolah',
 'jl. pendidikan no. 12, desa sukamaju':'',
 '20101234':'','bogor':'','kab. bogor':'','jawa barat':'','cibinong':'',
 'dra. ratna wulandari, m.pd.':'Kepala Sekolah',
 '19680512 199303 2 003':'','196805121993032003':'',
 'budi santoso, s.pd.':'Bendahara','198402162008011011':'',
 '19820723 201001 1 005':'','198207232010011005':'',
 'agus wijaya, s.pd.':'Guru','19850505 201001 1 002':'','198505052010011002':'',
 'dewi anggraini, s.pd.':'Kepala Perpustakaan','19900303 201503 2 003':'','199003032015032003':'',
 'rudi hartono':'Kepala TU','198207072008011004':'',
 'andini prameswari, s.pd.':'Waka Sarpras',
 'siti rahayu, s.pd.':'Wali Kelas','19800101 200501 2 001':'','198001012005012001':''};
const KUNCI_PROFIL=/sekolah|school|perpustakaan|alamat|address|kepala|kepsek|principal|bendahara|treasurer|wali|teacher|guru|petugas|penanggung|jabatan|npsn|kota|city|kabupaten|regency|provinsi|province|kecamatan|district|nip/i;
function bersihkanProfilContohObjek(obj,diProfil){
  if(!obj||typeof obj!=='object')return false;
  let berubah=false;
  Object.entries(obj).forEach(([k,v])=>{
    const profilKini=diProfil||/^(profil|profile)$/i.test(k);
    if(v&&typeof v==='object'){if(bersihkanProfilContohObjek(v,profilKini))berubah=true;return;}
    if(typeof v!=='string'||!profilKini||!KUNCI_PROFIL.test(k))return;
    const ganti=PROFIL_CONTOH_EXACT[v.trim().toLowerCase()];
    if(ganti!==undefined&&ganti!==v){obj[k]=ganti;berubah=true;}
  });
  return berubah;
}
function bersihkanContohPenuh(obj){
  if(!obj||typeof obj!=='object')return false;
  let berubah=false;
  Object.entries(obj).forEach(([k,v])=>{
    if(v&&typeof v==='object'){if(bersihkanContohPenuh(v))berubah=true;return;}
    if(typeof v!=='string')return;
    const ganti=PROFIL_CONTOH_EXACT[v.trim().toLowerCase()];
    if(ganti!==undefined&&ganti!==v){obj[k]=ganti;berubah=true;}
  });
  return berubah;
}
function bersihkanProfilContohTersimpan(){
  let berubahTotal=false;
  Object.values(PETA_PROFIL).forEach(peta=>{
    let akar;try{akar=JSON.parse(localStorage.getItem(peta.kunci)||'null');}catch(_){}
    if(!akar||typeof akar!=='object')return;
    const ubahProfil=bersihkanProfilContohObjek(akar,!peta.wadah);
    const ubahPenuh=(akar.example||akar.contoh)?bersihkanContohPenuh(akar):false;
    if(ubahProfil||ubahPenuh){
      try{localStorage.setItem(peta.kunci,JSON.stringify(akar));berubahTotal=true;}catch(_){}
    }
  });
  try{
    const bos=JSON.parse(localStorage.getItem(KUNCI_BOS_DATA)||'null');
    if(bos&&bersihkanContohPenuh(bos)){localStorage.setItem(KUNCI_BOS_DATA,JSON.stringify(bos));berubahTotal=true;}
  }catch(_){}
  return berubahTotal;
}
function propagasiProfil(samakanBeda){
  bersihkanProfilContohTersimpan();
  const kop={nama:state.sekolah.nama,alamat:state.sekolah.alamat,
    kepsek:state.sekolah.kepsek,bendahara:state.sekolah.bendahara,kota:state.sekolah.kota};
  if(kop.nama&&/nama sekolah anda/i.test(kop.nama))kop.nama='';
  const hasil={diisi:0,beda:[],toolBerubah:[]};
  /* Profil BOS belum ada: buat dari kop. Saldo awal nol dan tahun
     anggaran berjalan, bukan saldo/tahun data contoh tool. */
  if(paketAktif&&RANK_PAKET[paketAktif]>=RANK_PAKET.sekolah&&!localStorage.getItem(KUNCI_BOS_PROFIL)){
    try{localStorage.setItem(KUNCI_BOS_PROFIL,JSON.stringify({version:1,profile:{
      fiscal_year:new Date().getFullYear(),school_name:kop.nama||'Nama sekolah Anda',npsn:'',
      address:kop.alamat||'',district:'',regency:'',province:'',
      fund_source:'BOSP Reguler',principal_name:kop.kepsek||'Kepala Sekolah',principal_nip:'',
      treasurer_name:kop.bendahara||'Bendahara',treasurer_nip:'',sign_city:kop.kota||'',
      initial_bank_balance:0,initial_cash_balance:0,bank_name:'',
      bank_account_no:'',bank_account_name:'',school_code:'',dpa_no:'',dpa_date:''}}));
      hasil.diisi++;hasil.toolBerubah.push('laporan-dana-bos');}catch(_){}
  }
  Object.entries(PETA_PROFIL).forEach(([toolId,peta])=>{
    let akar;try{akar=JSON.parse(localStorage.getItem(peta.kunci)||'null');}catch(_){}
    if(!akar||typeof akar!=='object')return;
    const wadah=peta.wadah?akar[peta.wadah]:akar;
    if(!wadah||typeof wadah!=='object')return;
    let berubah=false;
    Object.entries(peta.field).forEach(([asal,tujuan])=>{
      const nilai=kop[asal];if(!nilai)return;
      const kini=wadah[tujuan];
      if(kini===nilai)return;
      if(!kini||nilaiContoh(kini)||samakanBeda){wadah[tujuan]=nilai;hasil.diisi++;berubah=true;}
      else hasil.beda.push({tool:toolId,field:asal,nilaiTool:String(kini),nilaiKop:nilai});
    });
    if(berubah){try{localStorage.setItem(peta.kunci,JSON.stringify(akar));
      hasil.toolBerubah.push(toolId);}catch(_){}}
  });
  /* Sarpras juga membaca profil bersama flat ini. */
  try{localStorage.setItem('toolssekolah.profil.v1',JSON.stringify(
    {sekolah:kop.nama||'',alamat:kop.alamat||'',kepsek:kop.kepsek||'',kota:kop.kota||''}));}catch(_){}
  return hasil;
}

/* Tool yang baru pertama dibuka menanam data contoh di memori dan belum
   menulis kunci datanya. Propagasi menyentuh state hidup iframe
   same-origin (template tidak diubah), mengisi field kosong/contoh
   dari kop, lalu meminta tool menyimpan dengan fungsi simpannya
   sendiri. Nilai pengguna yang berbeda tidak disentuh di jalur ini. */
function propagasiProfilToolHidup(tool){
  const peta=PETA_PROFIL[tool.id];if(!peta)return false;
  const f=$('bingkai-tool');
  let w;try{w=f&&f.contentWindow;}catch(_){return false;}
  if(!w)return false;
  const kop={nama:state.sekolah.nama,alamat:state.sekolah.alamat,
    kepsek:state.sekolah.kepsek,bendahara:state.sekolah.bendahara,kota:state.sekolah.kota};
  if(kop.nama&&/nama sekolah anda/i.test(kop.nama))kop.nama='';
  let akar=null,wadah=null;
  const kandidat=peta.wadah?[w.state,w.data]:[w.prof,w.PROFILE,w.state,w.data];
  for(const k of kandidat){
    if(!k||typeof k!=='object')continue;
    const calon=peta.wadah?k[peta.wadah]:k;
    if(calon&&typeof calon==='object'){akar=k;wadah=calon;break;}
  }
  if(!wadah)return false;
  let berubah=false;
  [w.state,w.data,w.prof,w.PROFILE].forEach(x=>{if(!x||typeof x!=='object')return;
    if(bersihkanProfilContohObjek(x,x===wadah))berubah=true;
    if((x.example||x.contoh||tool.id==='laporan-dana-bos')&&bersihkanContohPenuh(x))berubah=true;});
  Object.entries(peta.field).forEach(([asal,tujuan])=>{
    const nilai=kop[asal];if(!nilai)return;
    const kini=wadah[tujuan];
    if(kini!==nilai&&(!kini||nilaiContoh(kini))){wadah[tujuan]=nilai;berubah=true;}
  });
  /* Waka: seed tugas tanpa jenis membuat validBackup menolak data
     tersimpan dan profil contoh lahir lagi tiap reload. */
  if(tool.id==='waka-kurikulum'&&w.data&&Array.isArray(w.data.tugas)){
    w.data.tugas.forEach(t=>{if(t&&!t.jenis){t.jenis='tatap';berubah=true;}});
  }
  if(!berubah)return false;
  try{
    if(typeof w.save==='function')w.save();
    else if(typeof w.saveState==='function')w.saveState();
    else localStorage.setItem(peta.kunci,JSON.stringify(akar));
  }catch(_){return false;}
  return true;
}

/* Karantina generik data tool iframe di atas paket aktif. Data tool
   terkunci tidak tinggal di kunci tool-nya (tidak tampil, tidak ikut
   backup paket rendah), melainkan di state.karantinaAlat, dan kembali
   ke kunci tool saat upgrade. Beda isi tidak ditimpa: salinan lain
   ditahan di state.karantinaKonflikAlat. */
function pemilikKunciAlat(){
  /* Kunci bersama 8 tool akreditasi (akreditasi.v1.data) satu entri. */
  const peta={};
  REG.TOOLS.forEach(t=>(t.kunciData||[]).forEach(k=>{if(!peta[k])peta[k]=t;}));
  return peta;
}
function pisahkanAlatTerkunci(paket){
  if(!paket)return;
  state.karantinaAlat=(state.karantinaAlat&&typeof state.karantinaAlat==='object')?state.karantinaAlat:{};
  state.karantinaKonflikAlat=(state.karantinaKonflikAlat&&typeof state.karantinaKonflikAlat==='object')?state.karantinaKonflikAlat:{};
  Object.entries(pemilikKunciAlat()).forEach(([k,t])=>{
    const terbuka=RANK_PAKET[t.pemilik]<=RANK_PAKET[paket];
    [k].forEach(k=>{
      let lokal=null;try{lokal=JSON.parse(localStorage.getItem(k)||'null');}catch(_){}
      const karantina=state.karantinaAlat[k];
      if(terbuka){
        if(karantina!==undefined&&!lokal){
          try{localStorage.setItem(k,JSON.stringify(karantina));delete state.karantinaAlat[k];}catch(_){}
        }else if(karantina!==undefined&&lokal
          &&JSON.stringify(karantina)!==JSON.stringify(lokal)){
          (state.karantinaKonflikAlat[k]=state.karantinaKonflikAlat[k]||[]).push(karantina);
          delete state.karantinaAlat[k];
        }else if(karantina!==undefined)delete state.karantinaAlat[k];
      }else if(lokal){
        if(karantina===undefined)state.karantinaAlat[k]=lokal;
        else if(JSON.stringify(karantina)!==JSON.stringify(lokal))
          (state.karantinaKonflikAlat[k]=state.karantinaKonflikAlat[k]||[]).push(lokal);
        try{localStorage.removeItem(k);}catch(_){}
      }
    });
  });
}
function bacaAlatJson(kunci){
  try{const o=JSON.parse(localStorage.getItem(kunci)||'null');
    return (o&&typeof o==='object')?o:null;}catch(_){return null;}
}

let toastTimer;
function toast(msg,aksi){const el=$('toast');el.textContent=msg;
  if(aksi){const b=document.createElement('button');b.type='button';b.textContent=aksi.label;
    b.addEventListener('click',()=>{el.classList.remove('show');aksi.fn();});el.appendChild(b);}
  el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),aksi?6000:2600);}

document.addEventListener('click',e=>{
  if(e.target.id==='dialog-batal'||e.target.id==='dialog-latar')tutupDialogOdner(false);
  if(e.target.id==='dialog-ya')tutupDialogOdner(true);
});
document.addEventListener('keydown',e=>{
  const d=document.getElementById('dialog-odner');if(!d||d.hidden)return;
  if(e.key==='Escape'){e.preventDefault();tutupDialogOdner(false);}
  if(e.key==='Tab'){const f=[document.getElementById('dialog-batal'),document.getElementById('dialog-ya')];
    if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[1].focus();}
    else if(!e.shiftKey&&document.activeElement===f[1]){e.preventDefault();f[0].focus();}}
});
const saldo=()=>{const s=saldoBos();return s===null?0:s;};
let allowedViews=[]; /* fail-closed sampai gate sah */
/* r16: registry-tool.js satu sumber. Peta di bawah DIBANGKITKAN dari
   registry, bukan definisi hierarki kedua. Harga tetap dari registry. */
const REG=window.DewantoroRegistry||{TOOLS:[],PAKET:[],RANK:{guru:0,sekolah:1,akreditasi:2}};
const TOOL_BY_ID={};REG.TOOLS.forEach(t=>TOOL_BY_ID[t.id]=t);
const PAKET_INFO={};REG.PAKET.forEach(p=>PAKET_INFO[p.id]={nama:p.nama,harga:p.hargaAngka,hargaTeks:p.harga,onboarding:p.onboarding,layanan:p.layanan||[]});
const RANK_PAKET=REG.RANK;
const VIEW_TOOL={}; /* view native -> tool pemiliknya */
REG.TOOLS.forEach(t=>t.items.forEach(i=>{if(i.view&&i.view!=='data')VIEW_TOOL[i.view]=t.id;}));
const VIEW_PAKET={};Object.entries(VIEW_TOOL).forEach(([v,tid])=>VIEW_PAKET[v]=TOOL_BY_ID[tid].pemilik);
function toolDariKunci(kunci){ /* terima tool id atau view native lama */
  if(kunci==='bukti')return TOOL_BY_ID['indeks-bukti']||null;
  if(kunci==='akreditasi')return TOOL_BY_ID['kesiapan-akreditasi']||null;
  return TOOL_BY_ID[kunci]||TOOL_BY_ID[VIEW_TOOL[kunci]]||null;
}
function toolTerbuka(tool,paket){return !!tool&&!!paket&&RANK_PAKET[tool.pemilik]<=RANK_PAKET[paket];}
function allowedViewsUntuk(paket){
  const views=['beranda','data'];
  REG.TOOLS.forEach(t=>{if(!toolTerbuka(t,paket))return;
    if(t.jenis==='iframe'&&!views.includes('tool'))views.push('tool');
    if(t.jenis==='akreditasi'&&!views.includes('akreditasi'))views.push('akreditasi');
    t.items.forEach(i=>{if(i.view&&!views.includes(i.view))views.push(i.view);});});
  return views;
}
let paketAktif=null,statusLisensi=null,terkunciTujuan=null,terkunciPemicu=null;
const rpTeks=n=>'Rp'+n.toLocaleString('id-ID');
function jatahTeks(st){
  const maks=st&&st.maksPerangkat;
  if(maks===1)return '';
  if(Number.isInteger(maks)&&maks>1)return maks+' perangkat terdaftar (jatah lisensi lama/perangkat tambahan tetap berlaku, tidak diturunkan, tidak ditagih selisih harga lama)';
  return 'jatah perangkat sesuai lisensi Anda';
}
function statusPaketTeks(st){
  if(!st||!st.aktif)return 'Belum aktif';
  const paket=st.cakupan==='semua'?'akreditasi':(st.paket||'guru');
  const j=jatahTeks(st);return PAKET_INFO[paket].nama+' aktif'+(j?' · '+j:'')+(st.perangkatKe?' · perangkat ke-'+st.perangkatKe:'');
}
function perbaruiWaTerkunci(){
  const q=$('terkunci-qual'),wa=$('terkunci-wa'),msg=$('terkunci-msg');
  if(!q||!wa||!terkunciTujuan||!paketAktif)return;
  const asal=PAKET_INFO[paketAktif],tujuan=PAKET_INFO[terkunciTujuan];
  const selisih=tujuan.harga-asal.harga;
  if(q.value==='bosp'){msg.textContent='Sumber dana yang diterima untuk upgrade: komite, yayasan, atau pribadi.';
    wa.href='#';wa.setAttribute('aria-disabled','true');return;}
  if(!q.value){msg.textContent='Pilih sumber dana: komite, yayasan, atau pribadi.';
    wa.href='#';wa.setAttribute('aria-disabled','true');return;}
  const label=q.options[q.selectedIndex].text;
  msg.textContent='Pesan WhatsApp akan menyebut paket asal, paket tujuan, selisih harga, dan sumber dana: '+label+'.';
  wa.href='https://wa.me/6287787255806?text='+encodeURIComponent('Halo, saya ingin naik paket DewantoroLABS dari '+asal.nama+' ke '+tujuan.nama+'. Selisih harganya '+rpTeks(selisih)+', aktivasi dan perangkat tambahan yang sudah saya beli tetap berlaku. Sumber dana untuk naik paket: '+label+'.');
  wa.removeAttribute('aria-disabled');
}
function bukaPanelTerkunci(kunci,pemicu){
  const tool=toolDariKunci(kunci);if(!tool||!paketAktif)return;
  const tujuan=tool.pemilik;
  terkunciTujuan=tujuan;terkunciPemicu=pemicu||document.activeElement;
  const asal=PAKET_INFO[paketAktif],tuj=PAKET_INFO[tujuan];
  $('terkunci-status').textContent='Terkunci '+tuj.nama+', paket Anda '+asal.nama;
  $('terkunci-judul').textContent=tool.nama+' belum termasuk '+asal.nama;
  $('terkunci-kerja').textContent=tool.kerja;
  $('terkunci-hasil').textContent=tool.hasil;
  $('terkunci-harga').textContent='Menu ini terbuka pada '+tuj.nama+' '+tuj.hargaTeks+'. Naik paket dari '+asal.nama+' membayar selisih '+rpTeks(tuj.harga-asal.harga)+'. Harga selisih termasuk '+tuj.onboarding+', dukungan, garansi, dan update 12 bulan, refund 14 hari sesuai syarat.';
  $('terkunci-contoh').href=tool.contoh||'https://dewantoro.vvpp.cc/contoh-dokumen.html';
  $('terkunci-contoh').textContent='Contoh';
  $('terkunci-form').href='https://dewantoro.vvpp.cc/harga.html?paket='+tujuan+'&asal='+paketAktif+'#beli';
  $('terkunci-wa').textContent='Naik ke '+tuj.nama+' lewat WhatsApp';
  $('terkunci-qual').value='';perbaruiWaTerkunci();
  $('panel-terkunci-latar').hidden=false;$('panel-terkunci').hidden=false;
  document.body.classList.add('sheet-terbuka');
  $('terkunci-tutup').focus();
}
function tutupPanelTerkunci(){
  $('panel-terkunci').hidden=true;$('panel-terkunci-latar').hidden=true;
  document.body.classList.remove('sheet-terbuka');
  if(terkunciPemicu&&document.contains(terkunciPemicu))terkunciPemicu.focus();
}
document.addEventListener('DOMContentLoaded',()=>{});
const _tq=document.getElementById('terkunci-qual');
if(_tq)_tq.addEventListener('change',perbaruiWaTerkunci);
const _tw=document.getElementById('terkunci-wa');
if(_tw)_tw.addEventListener('click',e=>{if(_tw.getAttribute('aria-disabled')==='true'){e.preventDefault();perbaruiWaTerkunci();}});
const _tt=document.getElementById('terkunci-tutup');
if(_tt)_tt.addEventListener('click',tutupPanelTerkunci);
const _tl=document.getElementById('panel-terkunci-latar');
if(_tl)_tl.addEventListener('click',tutupPanelTerkunci);
document.addEventListener('keydown',e=>{
  const panel=$('panel-terkunci');
  if(!panel||panel.hidden)return;
  if(e.key==='Escape'){e.preventDefault();tutupPanelTerkunci();}
  if(e.key==='Tab'){
    const fokus=[...panel.querySelectorAll('a[href],button,select,input')].filter(el=>!el.disabled&&el.offsetParent!==null);
    if(!fokus.length)return;
    const pertama=fokus[0],terakhir=fokus[fokus.length-1];
    if(e.shiftKey&&document.activeElement===pertama){e.preventDefault();terakhir.focus();}
    else if(!e.shiftKey&&document.activeElement===terakhir){e.preventDefault();pertama.focus();}
  }
});
/* Modul akreditasi dimuat dinamis hanya sesudah Paket Akreditasi aktif:
   Guru/Sekolah tidak memuat dan tidak merender isi 8 tool akreditasi. */
let akrToolAktif=null,akrItemAktif=null,akrMuatJanji=null;
function muatModulAkreditasi(){
  if(window.Akreditasi)return Promise.resolve(true);
  if(akrMuatJanji)return akrMuatJanji;
  akrMuatJanji=new Promise(resolve=>{
    const sc=document.createElement('script');
    sc.src='akreditasi.js';
    sc.onload=()=>{
      try{window.Akreditasi.migrasiR15();}catch(e){catatError('migrasi-akreditasi',e);}
      renderAll();
      if(viewAktif==='akreditasi'&&akrToolAktif)
        window.Akreditasi.render(akrToolAktif,akrItemAktif);
      resolve(true);
    };
    sc.onerror=()=>{
      akrMuatJanji=null;
      const isi=$('akreditasi-isi');
      if(isi)isi.innerHTML='<p class="note">Bagian akreditasi gagal dimuat. Muat ulang halaman ini dengan internet sekali, sesudah itu bagian ini tersimpan untuk dipakai tanpa internet.</p>';
      resolve(false);
    };
    document.head.appendChild(sc);
  });
  return akrMuatJanji;
}

/* Navigasi r16: lokasi, panel, dan tujuan item dibangkitkan dari registry.
   Satu view aktif, satu panel item aktif, satu folder tool terbuka,
   di semua jalur: menu, antrean beranda, chips, tombol di dalam panel. */
const ITEM_BY_ID={},LOKASI_ITEM_ID={},PANEL_ITEM={},PANEL_BAGIAN={};
REG.TOOLS.forEach(t=>t.items.forEach(i=>{
  ITEM_BY_ID[i.id]={tool:t,item:i};
  LOKASI_ITEM_ID[i.id]=PAKET_INFO[t.pemilik].nama+' \u203a '+t.nama+' \u203a '+i.nama;
  if(i.panel)PANEL_ITEM[i.id]=i.panel;
  if(i.bagian&&i.panel)PANEL_BAGIAN[i.bagian]=i.panel;
}));
const LOKASI_BAGIAN={'data-backup':'salinan-cadangan',
  'data-sekolah':'kop-sekolah','data-simpan':'pasang-layar-utama',
  'data-lisensi':'lisensi-aktivasi','data-batas':'batas-aplikasi'};
function lokasiTeks(view,bagian,itemId){
  if(itemId&&LOKASI_ITEM_ID[itemId])return LOKASI_ITEM_ID[itemId];
  if(bagian&&LOKASI_BAGIAN[bagian])return LOKASI_ITEM_ID[LOKASI_BAGIAN[bagian]];
  if(view==='beranda')return 'Pekerjaan hari ini';
  const tool=toolDariKunci(view);
  if(tool&&tool.items.length)return LOKASI_ITEM_ID[tool.items[0].id];
  if(view==='data')return LOKASI_ITEM_ID['salinan-cadangan'];
  return 'Pekerjaan hari ini';
}
let viewAktif='beranda',itemAktif=null,toolAktif=null;
function bukaFolder(el,terbuka=true){
  if(!el)return;
  const isi=document.getElementById(el.getAttribute('aria-controls')||'');
  /* Folder tool accordion: membuka satu tool menutup tool lain. */
  if(terbuka&&el.closest('.folder-tool')){
    document.querySelectorAll('#menu .folder-tool > [data-folder-toggle]').forEach(t=>{
      if(t!==el&&t.getAttribute('aria-expanded')==='true'){
        t.setAttribute('aria-expanded','false');
        const lain=document.getElementById(t.getAttribute('aria-controls')||'');
        if(lain)lain.hidden=true;
      }});
  }
  el.setAttribute('aria-expanded',terbuka?'true':'false');
  if(isi)isi.hidden=!terbuka;
}
function bukaJalurAktif(){
  const aktif=document.querySelector('#menu [aria-current="page"]');
  if(!aktif)return;
  /* Jalur non-menu juga accordion: tutup folder tool di luar jalur aktif. */
  const jalurTool=aktif.closest('.folder-tool');
  if(!jalurTool)return; /* Pekerjaan hari ini: folder awal tetap terbuka */
  document.querySelectorAll('#menu .folder-tool > [data-folder-toggle]').forEach(t=>{
    if(!jalurTool||t.closest('.folder-tool')!==jalurTool){
      if(t.getAttribute('aria-expanded')==='true'){
        t.setAttribute('aria-expanded','false');
        const lain=document.getElementById(t.getAttribute('aria-controls')||'');
        if(lain)lain.hidden=true;
      }}});
  let node=aktif.parentElement;
  while(node&&node.id!=='menu'){
    if(node.classList&&node.classList.contains('folder-isi')){
      node.hidden=false;
      const tombol=document.querySelector('#menu [aria-controls="'+node.id+'"]');
      if(tombol)tombol.setAttribute('aria-expanded','true');
    }
    node=node.parentElement;
  }
}
function tandaiAktif(view,bagian,itemId){
  viewAktif=view;itemAktif=itemId||null;
  document.querySelectorAll('#menu [data-item-id],#menu .menu-hari-ini').forEach(b=>{
    let cocok=false;
    if(itemId)cocok=b.dataset.itemId===itemId;
    else if(view==='beranda')cocok=b.classList.contains('menu-hari-ini');
    else cocok=b.dataset.view===view&&((b.dataset.bagian||'')===(bagian||'')||(!bagian&&!b.dataset.bagian));
    if(cocok)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  bukaJalurAktif();
  const lok=$('head-lokasi');if(lok)lok.textContent=lokasiTeks(view,bagian,itemId);
}
/* Satu panel item aktif saja; peta panel lahir dari registry. */
const PANEL_VIEW={'data':['data-backup','data-error','panel-reset']};
function saringPanel(view,opts){
  const wadah=$('view-'+view);if(!wadah)return;
  const panel=[...wadah.querySelectorAll('.panel')].filter(p=>!p.parentElement.closest('.panel'));
  if(panel.length<2)return;
  let tampil=opts.itemId&&PANEL_ITEM[opts.itemId];
  if(!tampil&&opts.bagian){
    const el=$(opts.bagian);
    const induk=el&&(el.classList.contains('panel')?el:el.closest('.panel'));
    tampil=PANEL_BAGIAN[opts.bagian]||(induk&&induk.id?[induk.id]:null);
  }
  if(!tampil)tampil=PANEL_VIEW[view]||[panel[0].id];
  panel.forEach(p=>{p.hidden=!tampil.includes(p.id);});
}
/* Host iframe satu view: satu bingkai untuk semua tool iframe.
   src hanya dimuat bila paket membuka tool; meninggalkan view tool
   mengosongkan bingkai supaya tidak ada tool kedua hidup di belakang. */
function tutupBingkaiTool(){
  const f=$('bingkai-tool');
  if(f&&f.getAttribute('src'))f.removeAttribute('src');
  toolAktif=null;
}
/* r19: satu tema Odner Biru untuk isi 11 tool iframe, sama dengan
   8 tool akreditasi native. Screen-only; area dokumen/pratinjau cetak
   dikecualikan dan CSS print/template tool tidak disentuh. Adapter
   iframe tetap, bukan migrasi native. */
const TEMA_ODNER_TOOL=`@font-face{font-family:"Barlow Condensed";src:url("../fonts/barlow-condensed-600.woff2") format("woff2");font-weight:600;font-display:swap}
@font-face{font-family:"Barlow Condensed";src:url("../fonts/barlow-condensed-700.woff2") format("woff2");font-weight:700;font-display:swap}
@media screen{
:root{color-scheme:light;--tinta:#16265C!important;--tinta2:#101C46!important;--pulpen:#1D3FAE!important;--stabilo:#FFD51E!important;--kertas:#FDFDF8!important;--kartu:#FDFDF8!important;--garis:#C9D6F2!important;--garis-kuat:#16265C!important;--teks:#1A2138!important;--tinta-2:#3D4A73!important;--merah:#C0392B!important;--bahaya:#C0392B!important;--baik:#1D3FAE!important;--aksen:#1D3FAE!important;--aksen-alat:#1D3FAE!important;--aksen-lembut:#EEF1FB!important;--fokus:#FFD51E!important;--pucat:#E4E9F7!important;--pucat2:#EEF1FB!important;--blue:#1D3FAE!important;--blue-d:#16265C!important;--blue-l:#EEF1FB!important;--ink:#1A2138!important;--mut:#3D4A73!important;--line:#C9D6F2!important;--bg:#FDFDF8!important;--ok:#1D3FAE!important;--warn:#16265C!important;--radius:2px!important;--shadow:none!important;--disp:"Barlow Condensed","Arial Narrow","Liberation Sans Narrow",sans-serif;--mono:ui-monospace,"Cascadia Mono",Consolas,"Liberation Mono",monospace;--isi:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
html{background:#FDFDF8!important}
body{background:#FDFDF8!important;color:#1A2138!important;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif!important;font-size:16px;line-height:1.55;margin:0}
.app,main,body>.noPrint{max-width:none!important;margin:0!important;padding:18px!important;box-sizing:border-box}
a{color:#1D3FAE!important}
::selection{background:#FFD51E;color:#16265C}
:focus-visible{outline:3px solid #FFD51E!important;outline-offset:2px}
.card,section.card,main>section,.panel,.blok{background:#FDFDF8!important;border:2px solid #16265C!important;border-radius:2px!important;box-shadow:none!important;padding:20px!important;margin:0 0 18px!important;color:#1A2138!important;min-width:0}
.card .card,.panel .card,.card .panel,.panel .panel{background:#FDFDF8!important;border:1.5px solid #C9D6F2!important;padding:14px 16px!important;margin:0 0 12px!important}
h2:not(.report-paper *):not(.print *):not(.sheet *):not(.formal *):not(.bkp *){font-family:"Barlow Condensed","Arial Narrow",sans-serif!important;font-weight:700!important;font-size:1.55rem!important;line-height:1.05!important;letter-spacing:.01em;text-transform:uppercase!important;color:#16265C!important;margin:0 0 12px!important;padding:0!important;border:0!important}
h3:not(.report-paper *):not(.print *):not(.sheet *):not(.formal *):not(.bkp *){font-family:"Barlow Condensed","Arial Narrow",sans-serif!important;font-weight:700!important;font-size:1.25rem!important;line-height:1.1;letter-spacing:.01em;text-transform:uppercase!important;color:#16265C!important;margin:18px 0 10px!important}
h4:not(.report-paper *):not(.print *):not(.sheet *):not(.formal *){font-family:ui-monospace,Consolas,monospace!important;font-size:.8rem!important;letter-spacing:.08em;text-transform:uppercase!important;color:#1D3FAE!important;margin:16px 0 8px!important}
.small,.hint,.muted,.note{color:#3D4A73!important}
label:not(.report-paper *):not(.print *){display:block;font-weight:700!important;color:#16265C!important;font-size:.95rem!important;margin:0 0 4px!important}
input:not([type=checkbox]):not([type=radio]):not(.report-paper *):not(.print *),select:not(.report-paper *):not(.print *){width:100%;max-width:100%;min-width:0;min-height:46px!important;padding:8px 2px!important;font:inherit!important;color:#1A2138!important;background:transparent!important;border:0!important;border-bottom:2px solid #1D3FAE!important;border-radius:0!important;box-shadow:none!important;box-sizing:border-box}
textarea:not(.report-paper *):not(.print *){width:100%;max-width:100%;min-width:0;min-height:76px;padding:10px!important;font:inherit!important;color:#1A2138!important;background:#fff!important;border:2px solid #C9D6F2!important;border-radius:2px!important;box-sizing:border-box}
input[type=checkbox],input[type=radio]{width:auto!important;min-height:0!important;accent-color:#1D3FAE}
input[type=file]{border:2px dashed #C9D6F2!important;border-radius:2px!important;padding:10px!important;background:#EEF1FB!important}
input:not([type=checkbox]):not([type=radio]):focus,select:focus,textarea:focus{outline:3px solid #FFD51E!important;outline-offset:1px;background:#FFF8D6!important}
fieldset{border:2px solid #C9D6F2!important;border-radius:2px!important;min-width:0}
legend{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;text-transform:uppercase;color:#16265C;padding:0 6px}
button:not(.report-paper *):not(.print *),.btn:not(.report-paper *):not(.print *){font:inherit!important;font-weight:750!important;color:#16265C!important;background:#FDFDF8!important;background-image:none!important;border:2px solid #16265C!important;border-radius:2px!important;padding:10px 16px!important;min-height:44px!important;cursor:pointer;box-shadow:none!important;max-width:100%;white-space:normal}
button:not(.report-paper *):not(.print *):hover,.btn:not(.report-paper *):hover{background:#FFF8D6!important;filter:none!important;transform:none!important}
button.primary:not(.report-paper *),button.utama:not(.report-paper *),.btn:not(.ghost):not(.report-paper *){background:#FFD51E!important;color:#16265C!important;border-color:#16265C!important;box-shadow:3px 3px 0 #16265C!important}
button.primary:hover,button.utama:hover,.btn:not(.ghost):hover{background:#FFD51E!important}
button.danger:not(.report-paper *),button.warn:not(.report-paper *),.btn.danger{background:#FDFDF8!important;color:#C0392B!important;border-color:#C0392B!important;box-shadow:none!important}
button.danger:hover,button.warn:hover{background:#FDECEA!important}
button:disabled,.btn:disabled{background:#E4E9F7!important;color:#5A6B9C!important;border-color:#C9D6F2!important;box-shadow:none!important;cursor:not-allowed;opacity:1!important}
button.small{padding:8px 12px!important;font-size:.9rem!important}
.actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.wrap,.table-wrap,.tblwrap,.table-responsive{overflow-x:auto!important;max-width:100%!important;border:1.5px solid #C9D6F2!important;border-radius:2px!important;background:#FDFDF8!important;-webkit-overflow-scrolling:touch}
table:not(.report-paper *):not(.print *):not(.sheet *):not(.formal *):not(.bkp *){width:100%;border-collapse:collapse!important;background:#FDFDF8!important;box-shadow:none!important;font-variant-numeric:tabular-nums}
th:not(.report-paper *):not(.print *):not(.sheet *):not(.formal *):not(.bkp *){font-family:ui-monospace,Consolas,monospace!important;font-size:.78rem!important;font-weight:700;letter-spacing:.02em;text-transform:uppercase!important;color:#1D3FAE!important;background:transparent!important;background-image:none!important;text-align:left;padding:10px 8px!important;border:0!important;border-bottom:1.5px solid #C9D6F2!important}
td:not(.report-paper *):not(.print *):not(.sheet *):not(.formal *):not(.bkp *){padding:10px 8px!important;border:0!important;border-bottom:1px solid #C9D6F2!important;vertical-align:top;color:#1A2138!important}
tbody tr:nth-child(even) td:not(.report-paper *):not(.print *){background:#F7F9FF!important}
tbody tr:hover td:not(.report-paper *):not(.print *){background:#FFF8D6!important}
tr.total td:not(.report-paper *):not(.print *){background:#E4E9F7!important;color:#16265C!important;font-weight:800}
td.num,th.num,.num{font-family:ui-monospace,Consolas,monospace!important;font-variant-numeric:tabular-nums}
.pill.pill:not(.report-paper *),.tag.tag,.badge.badge,span.status.status{display:inline-block;border:1.5px solid #16265C!important;border-radius:2px!important;background:#EEF1FB!important;background-image:none!important;color:#16265C!important;padding:2px 8px!important;font-size:.85rem!important;font-weight:800!important;white-space:nowrap}
.pill.ok,.ok:not(td){background:#FFF3B0!important;color:#16265C!important}
.pill.bad,.bad:not(td),.low:not(td){background:#FDECEA!important;color:#C0392B!important;border-color:#C0392B!important}
td.ok{background:#FFF3B0!important;color:#16265C!important}
td.bad,td.low{background:#FDECEA!important;color:#C0392B!important}
.H{background:#EEF1FB!important;color:#16265C!important}.S{background:#FFF3B0!important;color:#16265C!important}.I{background:#E4E9F7!important;color:#16265C!important}.A{background:#FDECEA!important;color:#C0392B!important}.DL{background:#EEF1FB!important;color:#3D4A73!important}
.warn:not(button):not(.report-paper *),.alert:not(.summary *){background:#FFF8D6!important;border:2px solid #16265C!important;border-radius:2px!important;color:#1A2138!important;padding:12px 14px!important;margin:0 0 14px!important}
.err-box,.error,.pesan-err{background:#FDECEA!important;border:2px solid #C0392B!important;border-radius:2px!important;color:#7A1F16!important;padding:12px 14px!important}
.ok-box,.success,.msg{background:#EEF1FB!important;border:2px solid #1D3FAE!important;border-radius:2px!important;color:#16265C!important;padding:12px 14px!important}
.summary,.cards{gap:12px!important}
.summary>div,.cards>.card{background:#EEF1FB!important;border:1.5px solid #C9D6F2!important;border-top:3px solid #16265C!important;border-radius:2px!important;box-shadow:none!important;padding:14px 16px!important;min-width:150px}
.summary b,.cards .card b,.card .val{font-family:"Barlow Condensed","Arial Narrow",sans-serif!important;font-size:1.35rem!important;overflow-wrap:normal;word-break:normal;min-width:0;font-weight:700!important;color:#16265C!important;line-height:1.1;font-variant-numeric:tabular-nums}
.card .lbl,.lbl{font-family:ui-monospace,Consolas,monospace!important;font-size:.76rem!important;letter-spacing:.06em;text-transform:uppercase!important;color:#1D3FAE!important}
.summary .alert{border-top-color:#C0392B!important;background:#FDECEA!important}
.pill-grid .pill{display:flex;align-items:center;gap:10px;text-align:left;min-height:44px;padding:10px 14px!important;background:#FDFDF8!important}
.pill-grid .pill:hover{background:#FFF8D6!important}
.pill .ic{background:#E4E9F7!important;color:#16265C!important;border-radius:2px!important}
.panel>b,.card>b:first-child{display:block;font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;font-size:1.25rem;text-transform:uppercase;color:#16265C;margin:0 0 10px}
.card>h2:first-child,.card>h3:first-child,.panel>h2:first-child,.panel>h3:first-child,section>h2:first-child{margin-top:0!important}
details:not(.report-paper *){border:1.5px solid #C9D6F2!important;border-radius:2px!important;background:#FDFDF8!important;padding:10px 14px;margin:10px 0}
summary{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;font-size:1.1rem;text-transform:uppercase;color:#16265C;cursor:pointer;min-height:44px}
progress{accent-color:#1D3FAE;width:100%;height:14px}
.bar,.progress{background:#E4E9F7!important;border:1.5px solid #C9D6F2!important;border-radius:2px!important;overflow:hidden}
.bar>*,.progress-bar{background:#1D3FAE!important;background-image:none!important}
dialog,.modal,.toast,#toast{background:#FDFDF8!important;color:#1A2138!important;border:2px solid #16265C!important;border-radius:2px!important;box-shadow:4px 4px 0 #16265C!important}
dialog::backdrop{background:rgba(22,38,92,.45)}
code,pre{font-family:ui-monospace,Consolas,monospace;background:#EEF1FB;color:#16265C}
hr{border:0;border-top:1.5px solid #C9D6F2}
.report-paper,.sheet{background:#fff!important;color:#000!important;border:1.5px solid #C9D6F2!important;border-radius:2px!important;box-shadow:3px 3px 0 #E4E9F7!important}
.report-paper h2,.report-paper h3,.print h2,.print h3,.sheet h2,.sheet h3,.formal h2,.formal h3{color:#000!important;text-transform:none}
.report-paper th,.print th,.sheet th,.formal th,.bkp th{background:#F3F4F6!important;color:#000!important;font-family:inherit!important}
.report-paper td,.print td,.sheet td,.formal td,.bkp td{color:#000!important}
@media (prefers-color-scheme:dark){
:root{--kertas:#FDFDF8!important;--kartu:#FDFDF8!important;--tinta:#16265C!important;--tinta-2:#3D4A73!important;--garis:#C9D6F2!important;--garis-kuat:#16265C!important;--aksen:#1D3FAE!important;--aksen-alat:#1D3FAE!important;--aksen-lembut:#EEF1FB!important;--fokus:#FFD51E!important;--bahaya:#C0392B!important;--baik:#1D3FAE!important;--blue:#1D3FAE!important;--blue-d:#16265C!important;--blue-l:#EEF1FB!important;--ink:#1A2138!important;--mut:#3D4A73!important;--line:#C9D6F2!important;--bg:#FDFDF8!important;--ok:#1D3FAE!important;--warn:#16265C!important}
body{background:#FDFDF8!important;color:#1A2138!important}
input,select{background:transparent!important;color:#1A2138!important}
textarea,button,.wrap,table{background:#FDFDF8!important;color:#16265C!important}
tbody tr:nth-child(even) td{background:#F7F9FF!important}
tbody tr:hover td{background:#FFF8D6!important}
}
}
`;
/* r18: isi iframe full width di HP/tablet/pointer kasar, termasuk
   viewport desktop-site. Tabel scroll terkendali, form satu kolom. */
function modeDrawer(){return window.matchMedia('(max-width:1199px), (pointer:coarse)').matches;}
function sesuaikanBingkaiTool(){
  const f=$('bingkai-tool');if(!f)return;
  let doc;try{doc=f.contentDocument;}catch(_){return;}
  if(!doc||!doc.head)return;
  ['r17-mobile-tool','r18-mobile-tool'].forEach(id=>{const lama=doc.getElementById(id);if(lama)lama.remove();});
  const bongkar='@media screen{'
    +'.top,header.app,body>header,.merek-banner,footer.app,.side,.group-tabs,.tabs{display:none!important}'
    +'.notice,.example,.label-example,#example,#exampleBanner,#bannerContoh,#src-indicator{display:none!important}'
    +'body>.noPrint>h1,body>.noPrint>nav,body>.noPrint>.warn,h2 .tag{display:none!important}'
    +'[data-nav]{display:none!important}'
    +'.layout{display:block!important}'
    +'}';
  const mobile=modeDrawer()?'@media screen{'
    +'html,body{max-width:100%!important;overflow-x:hidden!important}'
    +'.tabs{display:none!important}[data-nav]{display:none!important}'
    +'body{margin:0!important}'
    +'.app,main,body>.noPrint{width:100%!important;max-width:100%!important;margin:0!important;padding:14px 12px 32px!important;box-sizing:border-box!important}'
    +'*,*:before,*:after{box-sizing:border-box}'
    +'.grid,.cards,.summary,.pill-grid,.form-grid,.grid2{grid-template-columns:minmax(0,1fr)!important}'
    +'.summary,.cards{flex-direction:column!important}'
    +'.summary div,.cards .card{width:100%!important;min-width:0!important;flex:none!important}'
    +'.wrap,.table-wrap,.tblwrap,.table-responsive{max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important}'
    +'table{max-width:none!important;min-width:640px}'
    +'.report-paper table,.print table,.sheet table{min-width:0}'
    +'th,td{overflow-wrap:anywhere}'
    +'.actions{white-space:normal!important}.actions button{margin:2px!important}'
    +'input,select,textarea{max-width:100%!important;font-size:16px!important}'
    +'button,.btn{min-height:44px;max-width:100%;white-space:normal}'
    +'.card,section.card,main>section,.panel{padding:14px 12px!important}'
    +'img,svg,canvas{max-width:100%!important;height:auto}'
    +'}':'';
  const isi=bongkar+TEMA_ODNER_TOOL+mobile;
  let st=doc.getElementById('r19-tema-tool');
  if(!st){st=doc.createElement('style');st.id='r19-tema-tool';doc.head.appendChild(st);}
  if(st.textContent!==isi)st.textContent=isi;
  f.style.opacity='';
}

/* r18: panel kiri satu-satunya navigasi. Tab internal iframe
   disembunyikan; item panel kiri mengklik tab internal / menggulir
   ke bagian yang sesuai. */
const PETA_BAGIAN_TOOL={
 'perangkat-profil':'profil','perangkat-tp':'tp','perangkat-hari-efektif':'kaldik',
 'perangkat-prota-promes':'prota','perangkat-modul-ajar':'modul','perangkat-jurnal':'jurnal',
 'perangkat-nilai':'analisis','perangkat-cadangan':'backup',
 'wali-beranda':'beranda','wali-siswa':'siswa','wali-kehadiran':'hadir',
 'wali-nilai-leger':'nilai','wali-catatan':'catatan','wali-cetak-cadangan':'cetak','wali-profil':'profil',
 'tu-profil':'profil','tu-register':'siswa','tu-agenda':'agenda','tu-mutasi':'mutasi',
 'tu-buat-surat':'surat','tu-rekap':'rekap','tu-cadangan':'backup',
 'bos-dashboard':'dashboard','bos-profil':'profil','bos-transaksi':'transaksi',
 'bos-impor-arkas':'import','bos-laporan':'laporan',
 'kepsek-beranda':'beranda','kepsek-rkjm':'rencana','kepsek-supervisi':'supervisi',
 'kepsek-bukti-kerja':'bukti','kepsek-rapat':'rapat','kepsek-profil-cadangan':'profil',
 'waka-beranda':'beranda','waka-guru':'guru','waka-mapel-rombel':'master',
 'waka-pembagian-tugas':'tugas','waka-beban-bentrok':'beban','waka-sk-cetak':'sk',
 'waka-profil-cadangan':'profil',
 'perpus-beranda':'beranda','perpus-katalog':'katalog','perpus-eksemplar':'eksemplar',
 'perpus-anggota':'anggota','perpus-pinjam':'sirkulasi','perpus-laporan':'laporan',
 'perpus-profil-cadangan':'profil',
 'lab-beranda':'beranda','lab-inventaris':'inventaris','lab-kartu-stok':'stok',
 'lab-peminjaman':'pinjam','lab-jadwal':'jadwal','lab-jurnal':'jurnal',
 'lab-laporan':'laporan','lab-profil-cadangan':'profil',
 'sarpras-beranda':'beranda','sarpras-inventaris':'inventaris','sarpras-ruang':'ruang',
 'sarpras-peminjaman':'pinjam','sarpras-pemeliharaan':'rawat','sarpras-laporan':'laporan',
 'sarpras-profil-cadangan':'profil'};
const PETA_JUDUL_TOOL={
 'absensi-profil':'Profil Sekolah','absensi-periode':'Periode','absensi-siswa':'Absensi Siswa',
 'absensi-guru':'Absensi Guru','absensi-impor-bulanan':'Impor','absensi-jurnal':'Jurnal Kelas',
 'absensi-surat':'Surat Izin','absensi-cadangan':'File Cadangan',
 'tabungan-ringkasan':'Ringkasan','tabungan-profil':'Profil Sekolah',
 'tabungan-data-siswa':'Data Siswa','tabungan-setor-tarik':'Catatan Setor',
 'tabungan-rekap':'Rekap','tabungan-cadangan':'File Cadangan'};
function aktifkanBagianTool(item){
  const f=$('bingkai-tool');let doc;try{doc=f&&f.contentDocument;}catch(_){return;}
  if(!doc||!doc.body)return;
  const tab=PETA_BAGIAN_TOOL[item.id];
  if(tab){
    const btn=doc.querySelector('[data-tab="'+tab+'"],[data-nav="'+tab+'"]');
    if(btn){btn.click();doc.defaultView.scrollTo(0,0);return;}
  }
  const judul=PETA_JUDUL_TOOL[item.id]||item.nama;
  /* Absensi/Tabungan tidak punya tab internal: tampilkan hanya card/
     section item terpilih, bukan semua card ditumpuk lalu scroll.
     printArea tidak disentuh supaya cetak tetap jalan. */
  const wadah=[...doc.querySelectorAll('body>.card,body>.noPrint>.card,main>section')]
    .filter(x=>x.id!=='printArea');
  const target=wadah.find(x=>x.textContent.trim().toLowerCase()
    .startsWith(judul.toLowerCase()));
  if(target){
    wadah.forEach(x=>{x.hidden=x!==target;});
    doc.defaultView.scrollTo(0,0);window.scrollTo(0,0);return;
  }
  const el=[...doc.querySelectorAll('h1,h2,h3,section,div.card,div.panel')]
    .find(x=>x.textContent.trim().toLowerCase().startsWith(judul.toLowerCase()));
  if(el){el.scrollIntoView({block:'start'});window.scrollTo(0,0);}
  else doc.defaultView.scrollTo(0,0);
}
function tampilkanView(view){
  document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!=='view-'+view);
  if(view!=='tool')tutupBingkaiTool();
}
function bukaTool(toolId,itemId,pemicu,opts={}){
  const tool=TOOL_BY_ID[toolId];if(!tool)return false;
  if(RANK_PAKET[tool.pemilik]>RANK_PAKET[paketAktif||'guru']||!paketAktif){
    bukaPanelTerkunci(toolId,pemicu);return false;}
  const item=tool.items.find(i=>i.id===itemId)||tool.items[0];
  if(tool.jenis==='akreditasi'){
    if(!allowedViews.includes('akreditasi')){bukaPanelTerkunci(toolId,pemicu);return false;}
    tampilkanView('akreditasi');
    tutupDrawer(false);
    $('akr-judul').textContent=tool.nama;
    $('akr-lead').textContent=tool.ringkasan;
    akrToolAktif=tool.id;akrItemAktif=item.id;
    tandaiAktif('akreditasi',undefined,item.id);
    /* Gulir ke atas SEBELUM render: render menggulir ke bagian item
       (akrGulirKeItem); scrollTo sesudah render membatalkannya dan
       semua item tampak sama dari atas (bug r21c). */
    window.scrollTo(0,0);
    if(window.Akreditasi)window.Akreditasi.render(tool.id,item.id,opts);
    else{$('akreditasi-isi').innerHTML='<p class="note">Memuat bagian akreditasi…</p>';
      muatModulAkreditasi().then(ok=>{
        if(ok&&viewAktif==='akreditasi'&&akrToolAktif===tool.id)
          window.Akreditasi.render(tool.id,item.id,opts);});}
    return true;
  }
  if(tool.jenis==='native')return go(item.view,{bagian:item.bagian,itemId:item.id,fokus:item.fokus});
  if(!allowedViews.includes('tool')){bukaPanelTerkunci(toolId,pemicu);return false;}
  tampilkanView('tool');
  tutupDrawer(false);
  $('tool-judul').textContent=tool.nama;
  $('tool-lead').textContent=tool.ringkasan;
  const f=$('bingkai-tool');
  f.title=tool.nama;
  if(toolAktif!==tool.id||!f.getAttribute('src')){
    f.onload=()=>{sesuaikanBingkaiTool();aktifkanBagianTool(item);const h=propagasiProfil(false);
      const hidup=h.toolBerubah.includes(tool.id)?false:propagasiProfilToolHidup(tool);
      if((h.toolBerubah.includes(tool.id)||hidup)&&toolAktif===tool.id){f.onload=()=>{sesuaikanBingkaiTool();aktifkanBagianTool(item);};f.style.opacity='0';f.src=tool.berkas;}};
    f.style.opacity='0';f.src=tool.berkas;}else{sesuaikanBingkaiTool();aktifkanBagianTool(item);}
  toolAktif=tool.id;
  tandaiAktif('tool',undefined,item.id);
  window.scrollTo(0,0);
  return true;
}
function go(view,opts={}){
  if(view==='absensi')return bukaTool('absensi',opts.itemId||'absensi-siswa');
  if(view==='bku'||view==='spj')return bukaTool('laporan-dana-bos',opts.itemId||'bos-transaksi');
  if(view==='bukti')return bukaTool('indeks-bukti',opts.itemId||'indeks-daftar-bukti');
  if(view==='akreditasi')return bukaTool(opts.toolId||akrToolAktif||'kesiapan-akreditasi',opts.itemId,undefined,opts);
  if(view==='tool')return toolAktif?bukaTool(toolAktif,opts.itemId):go('beranda');
  if(!allowedViews.includes(view)){bukaPanelTerkunci(view);return false;}
  tampilkanView(view);
  tutupDrawer(false);
  tandaiAktif(view,opts.bagian,opts.itemId);
  renderAll();
  saringPanel(view,opts);
  window.scrollTo(0,0);
  if(opts.bagian){const el=$(opts.bagian);if(el&&el.tagName==='DETAILS')el.open=true;}
  if(opts.fokus){const el=$(opts.fokus);if(el)setTimeout(()=>el.focus(),40);}
  if(opts.sorot){setTimeout(()=>{const row=document.querySelector(`tr[data-row="${opts.sorot}"]`);
    if(row){row.classList.add('sorot');row.scrollIntoView({block:'center'});}},40);}
  return true;
}
document.getElementById('menu').addEventListener('click',e=>{
  if(e.target.closest('#drawer-tutup')){tutupDrawer(true);return;}
  const folder=e.target.closest('[data-folder-toggle]');
  if(folder){bukaFolder(folder,folder.getAttribute('aria-expanded')!=='true');return;}
  const terkunci=e.target.closest('[data-terkunci-tool]');
  if(terkunci){tutupDrawer(false);bukaPanelTerkunci(terkunci.dataset.terkunciTool,terkunci);return;}
  const btn=e.target.closest('[data-item-id]');
  if(btn){bukaTool(btn.dataset.toolId,btn.dataset.itemId,btn);return;}
  const hariIni=e.target.closest('.menu-hari-ini');
  if(hariIni)go('beranda');
});
document.querySelectorAll('.chips a[href^="#data-"]').forEach(a=>{
  a.addEventListener('click',e=>{e.preventDefault();
    const bagian=a.getAttribute('href').slice(1);
    go('data',{bagian,itemId:LOKASI_BAGIAN[bagian]});});
});
document.getElementById('menu').addEventListener('keydown',e=>{
  const kini=e.target.closest('#menu button,#menu a[href]');
  if(!kini)return;
  const terlihat=[...document.querySelectorAll('#menu button,#menu a[href]')].filter(el=>el.offsetParent!==null);
  const idx=terlihat.indexOf(kini);
  if(e.key==='ArrowDown'&&idx>=0&&idx<terlihat.length-1){e.preventDefault();terlihat[idx+1].focus();}
  else if(e.key==='ArrowUp'&&idx>0){e.preventDefault();terlihat[idx-1].focus();}
  else if(e.key==='Home'&&terlihat.length){e.preventDefault();terlihat[0].focus();}
  else if(e.key==='End'&&terlihat.length){e.preventDefault();terlihat[terlihat.length-1].focus();}
  else if(e.key==='ArrowRight'&&kini.hasAttribute('data-folder-toggle')){
    e.preventDefault();
    if(kini.getAttribute('aria-expanded')!=='true')bukaFolder(kini,true);
    else{const isi=document.getElementById(kini.getAttribute('aria-controls'));const anak=isi&&isi.querySelector('button,a[href]');if(anak)anak.focus();}
  }else if(e.key==='ArrowLeft'){
    const isi=kini.closest('.folder-isi');
    if(kini.hasAttribute('data-folder-toggle')&&kini.getAttribute('aria-expanded')==='true'){e.preventDefault();bukaFolder(kini,false);}
    else if(isi){e.preventDefault();const induk=document.querySelector('#menu [aria-controls="'+isi.id+'"]');if(induk)induk.focus();}
  }
});
const _btnAbsensiHariIni=document.getElementById('btn-absensi-hari-ini');
if(_btnAbsensiHariIni)_btnAbsensiHariIni.addEventListener('click',()=>bukaTool('absensi','absensi-siswa',_btnAbsensiHariIni));
/* Drawer HP: nav yang sama dengan sidebar desktop, digeser dari kiri. */
let drawerTerbuka=false;
function tutupDrawer(fokusKembali){
  if(!drawerTerbuka)return;drawerTerbuka=false;
  document.body.classList.remove('drawer-terbuka');
  const latar=$('drawer-latar');if(latar)latar.hidden=true;
  const btn=$('btn-menu');if(btn){btn.setAttribute('aria-expanded','false');if(fokusKembali)btn.focus();}
}
function bukaDrawer(){
  drawerTerbuka=true;document.body.classList.add('drawer-terbuka');
  const latar=$('drawer-latar');if(latar)latar.hidden=false;
  const btn=$('btn-menu');if(btn)btn.setAttribute('aria-expanded','true');
  const aktif=document.querySelector('#menu [aria-current="page"]');
  if(aktif)setTimeout(()=>aktif.scrollIntoView({block:'center'}),30);
  const tutup=$('drawer-tutup');if(tutup)tutup.focus();
}
const _btnMenu=document.getElementById('btn-menu');
if(_btnMenu)_btnMenu.addEventListener('click',()=>{if(drawerTerbuka)tutupDrawer(true);else bukaDrawer();});
const _drawerLatar=document.getElementById('drawer-latar');
if(_drawerLatar)_drawerLatar.addEventListener('click',()=>tutupDrawer(true));
document.addEventListener('keydown',e=>{
  if(!drawerTerbuka)return;
  if(e.key==='Escape'){e.preventDefault();tutupDrawer(true);}
  if(e.key==='Tab'){
    const fokus=[...document.querySelectorAll('#menu a[href],#menu button')].filter(el=>el.offsetParent!==null);
    if(!fokus.length)return;
    const pertama=fokus[0],terakhir=fokus[fokus.length-1];
    if(e.shiftKey&&document.activeElement===pertama){e.preventDefault();terakhir.focus();}
    else if(!e.shiftKey&&document.activeElement===terakhir){e.preventDefault();pertama.focus();}
  }
});
window.addEventListener('resize',()=>{if(!modeDrawer())tutupDrawer(false);sesuaikanBingkaiTool();});

/* Beranda */
function renderBeranda(){
  const bisaKeuangan=!!paketAktif&&RANK_PAKET[paketAktif]>=RANK_PAKET.sekolah;
  const bisaBukti=paketAktif==='akreditasi';
  $('kpi-saldo-wrap').hidden=!bisaKeuangan;$('kpi-draf-wrap').hidden=!bisaKeuangan;$('kpi-bukti-wrap').hidden=!bisaBukti;
  $('kpi-saldo-wrap').classList.toggle('kpi-terkunci',!bisaKeuangan);
  $('kpi-draf-wrap').classList.toggle('kpi-terkunci',!bisaKeuangan);
  $('kpi-bukti-wrap').classList.toggle('kpi-terkunci',!bisaBukti);
  if(bisaKeuangan){const sb=saldoBos();
    $('kpi-saldo').textContent=sb===null?'belum ada data':rp(sb);
    $('kpi-draf').textContent=(state.drafBos||[]).length+' draf r15';}
  
  if(bisaBukti){const kel=window.Akreditasi?window.Akreditasi.kelengkapan():null;
    $('kpi-bukti').textContent=kel?kel.ada+' dari 14 butir ada buktinya':'memuat…';}
  
  const ring=$('beranda-ringkasan');if(ring)ring.hidden=!bisaKeuangan&&!bisaBukti;
  const items=[];
  if(!state.sekolah.nama||/nama sekolah anda|contoh/i.test(state.sekolah.nama))
    items.push({teks:'Kop sekolah belum diisi nama sekolah Anda. Isi nama sekolah, kepsek, dan bendahara sebelum cetak pertama.',label:'Isi kop sekolah',view:'data',bagian:'data-sekolah'});
  let terakhir=null;try{terakhir=localStorage.getItem(KEY+'-backup-terakhir');}catch(_){}
  const hariBackup=terakhir?Math.floor((Date.now()-new Date(terakhir).getTime())/86400000):null;
  if(hariBackup===null||hariBackup>=7)
    items.push({teks:hariBackup===null?'Belum pernah membuat salinan cadangan dari browser ini. Unduh salinan cadangan, simpan di tempat lain.':'Salinan cadangan terakhir '+hariBackup+' hari lalu. Unduh backup lagi.',label:'Unduh salinan cadangan',aksi:'backup'});
  const absLama=bacaAbsensiLama();
  if(!absLama||!absLama.siswa.length)
    items.push({teks:'Daftar siswa absensi belum diisi. Isi daftar siswa lebih dulu, sesudah itu tanda harian dan rekap bulan terhitung sendiri.',label:'Isi daftar siswa',tool:'absensi',item:'absensi-siswa'});
  else if(absLama.contoh)
    items.push({teks:'Absensi masih memakai data contoh. Ganti dengan data sekolah Anda, atau mulai data kosong dari File Cadangan di dalam tool Absensi.',label:'Buka Absensi',tool:'absensi',item:'absensi-siswa'});
  else{
    const bln=today().slice(0,7),hariKe=String(Number(today().slice(8,10)));
    const grid=(absLama.absensiSiswa[bln]||{});
    const belum=absLama.siswa.filter(x=>!(grid[x.id]&&grid[x.id][hariKe])).length;
    if(belum)items.push({teks:'Absensi hari ini belum ditandai untuk '+belum+' dari '+absLama.siswa.length+' siswa. Tandai sekarang supaya rekap akhir bulan tidak disalin ulang.',label:'Tandai absensi hari ini',tool:'absensi',item:'absensi-siswa'});
  }
  if(bisaKeuangan){
    (state.drafBos||[]).forEach(t=>
      items.push({teks:`Draf lama ${t.bukti} belum masuk Laporan Dana BOS: ${t.uraian} (${rp(t.jumlah)}). Draf ini belum ikut saldo; catat dan periksa di Transaksi Laporan Dana BOS.`,label:'Buka Transaksi Dana BOS',tool:'laporan-dana-bos',item:'bos-transaksi'}));
    const bosData=bacaBosData();
    if(!bosData||!bosData.tx.length)
      items.push({teks:'Laporan Dana BOS belum berisi transaksi Anda. Periksa profil dan saldo awal, lalu catat transaksi atau impor BKU ARKAS.',label:'Buka Laporan Dana BOS',tool:'laporan-dana-bos',item:'bos-transaksi'});
    else{
      const tanpaBukti=bosData.tx.filter(x=>!String(x.voucher||'').trim()).length;
      if(tanpaBukti)items.push({teks:tanpaBukti+' transaksi Dana BOS belum bernomor bukti. Lengkapi nomor buktinya supaya laporan periode bisa ditelusur.',label:'Periksa transaksi Dana BOS',tool:'laporan-dana-bos',item:'bos-transaksi'});
    }
    const perpus=bacaAlatJson('perpustakaan.v1.data');
    if(perpus&&!perpus.example&&Array.isArray(perpus.sirkulasi)){
      const lewat=perpus.sirkulasi.filter(x=>x&&!x.kembali&&x.jatuhTempo&&x.jatuhTempo<today()).length;
      if(lewat)items.push({teks:lewat+' peminjaman perpustakaan sudah lewat jatuh tempo dan belum kembali.',label:'Buka Pinjam & Kembali',tool:'perpustakaan',item:'perpus-pinjam'});
    }
    const sarpras=bacaAlatJson('sarpras.v1.data');
    if(sarpras&&!sarpras.example&&Array.isArray(sarpras.pinjam)){
      const belum=sarpras.pinjam.filter(x=>x&&!x.tanggalKembali).length;
      if(belum)items.push({teks:belum+' peminjaman sarpras belum tercatat kembali.',label:'Buka Peminjaman Sarpras',tool:'sarpras',item:'sarpras-peminjaman'});
    }
    const lab=bacaAlatJson('laboratorium.v1.data');
    if(lab&&!lab.example&&Array.isArray(lab.pinjam)){
      const belum=lab.pinjam.filter(x=>x&&!x.tanggalKembali).length;
      if(belum)items.push({teks:belum+' peminjaman laboratorium belum tercatat kembali.',label:'Buka Peminjaman Laboratorium',tool:'laboratorium',item:'lab-peminjaman'});
    }
  }
  if(bisaBukti&&window.Akreditasi){
    const perhatian=window.Akreditasi.perhatian();
    if(perhatian.length)items.push({teks:'Akreditasi perlu perhatian: '+perhatian[0].teks+' Penanggung jawab: '+perhatian[0].nama+'.',
      label:perhatian[0].tombol,tool:'pemetaan-bukti',item:'pemetaan-matriks',butir:perhatian[0].butir});
    const tenggat=window.Akreditasi.tenggat();
    if(!tenggat)items.push({teks:'Tenggat akreditasi belum diisi. Isi tanggal penilaian atau visitasi supaya sisa harinya terlihat.',
      label:'Isi tenggat akreditasi',tool:'kesiapan-akreditasi',item:'kesiapan-tenggat'});
  }
  $('antrean').innerHTML=items.length
    ? '<ul class="check">'+items.map((i,x)=>`<li>${esc(i.teks)} <button class="btn secondary small" data-antrean="${x}">${esc(i.label)}</button></li>`).join('')+'</ul>'
    : '<div class="empty">Tidak ada pekerjaan yang belum selesai.</div>';
  $('antrean').querySelectorAll('[data-antrean]').forEach(b=>b.addEventListener('click',()=>{
    const i=items[Number(b.dataset.antrean)];
    if(i.aksi==='backup')unduhBackup(b);
    else if(i.tool)bukaTool(i.tool,i.item,b,{butir:i.butir});
    else go(i.view,{bagian:i.bagian,sorot:i.sorot});
  }));
}

/* Data */
async function sha256hex(text){
  if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
  let h=0x811c9dc5;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}
  return 'fnv1a-'+h.toString(16).padStart(8,'0')+'-'+text.length;
}
function snapshotAlat(){
  const alat={};
  Object.entries(pemilikKunciAlat()).forEach(([k,t])=>{
    if(!toolTerbuka(t,paketAktif))return;
    try{const v=JSON.parse(localStorage.getItem(k)||'null');
      if(v&&typeof v==='object')alat[k]=v;}catch(_){}});
  return alat;
}
async function unduhBackup(pemicu){
  const bisaKeuangan=!!paketAktif&&RANK_PAKET[paketAktif]>=RANK_PAKET.sekolah,bisaBukti=paketAktif==='akreditasi';
  const tidakIkut=[];
  if(!bisaKeuangan&&(state.transaksi.length||state.terkunciPaket.transaksi.length||(state.drafBos||[]).length))tidakIkut.push('transaksi Laporan Dana BOS');
  Object.entries(pemilikKunciAlat()).forEach(([k,tool])=>{
    if(toolTerbuka(tool,paketAktif))return;
    if(state.karantinaAlat[k]!==undefined||state.karantinaKonflikAlat[k]!==undefined||localStorage.getItem(k))
      tidakIkut.push(k==='akreditasi.v1.data'?'data akreditasi (8 tool)':'data '+tool.nama);});
  if(!bisaBukti&&(state.butir.length||state.lampiran.length||state.terkunciPaket.butir.length||state.terkunciPaket.lampiran.length)&&!tidakIkut.includes('data akreditasi (8 tool)'))tidakIkut.push('data akreditasi (8 tool)');
  const setuju=await konfirmasiOdner('Unduh salinan cadangan',
    'Berkas salinan cadangan ini tidak dilindungi kata sandi. Siapa pun yang mempunyai berkas ini dapat membaca isinya. Simpan berkas di tempat yang hanya dapat Anda akses.'+
    (tidakIkut.length?' Bagian di luar paket Anda tidak ikut diunduh: '+tidakIkut.join(', ')+'. Simpan berkas backup asal bila bagian itu masih diperlukan sesudah upgrade.':''),
    'Unduh backup',pemicu);
  if(!setuju)return false;
  const salinan=JSON.parse(JSON.stringify(state));
  if(!bisaKeuangan){salinan.transaksi=[];salinan.terkunciPaket.transaksi=[];salinan.drafBos=[];}
  const pemilikKunci=pemilikKunciAlat();
  [salinan.karantinaAlat,salinan.karantinaKonflikAlat].forEach(wadah=>{
    if(wadah)Object.keys(wadah).forEach(k=>{const tool=pemilikKunci[k];
      if(!tool||!toolTerbuka(tool,paketAktif))delete wadah[k];});});
  if(!bisaBukti){salinan.butir=[];salinan.lampiran=[];salinan.terkunciPaket.butir=[];salinan.terkunciPaket.lampiran=[];}
  const alat=snapshotAlat();
  const isi=JSON.stringify({state:salinan,alat});
  const paket={app:'dewantoro-final',versi:3,paketAsal:paketAktif||'belum-aktif',bagianTerkunciTidakIkut:tidakIkut,dibuat:new Date().toISOString(),checksum:await sha256hex(isi),state:salinan,alat};
  const blob=new Blob([JSON.stringify(paket,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='dewantoro-backup-'+today()+'.json';a.click();URL.revokeObjectURL(a.href);
  try{localStorage.setItem(KEY+'-backup-terakhir',new Date().toISOString());}catch(_){}renderStorageStatus();
  $('data-msg').textContent='Salinan cadangan sudah terunduh. Berkas ini tidak dilindungi kata sandi. Simpan di luar perangkat ini, di tempat yang hanya dapat Anda akses.';
  toast('Salinan cadangan sudah terunduh. Simpan berkasnya di luar perangkat ini.');
  return true;
}
$('backup-btn').addEventListener('click',e=>unduhBackup(e.currentTarget));
$('restore-file').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>10*1024*1024)throw new Error('berkas salinan cadangan lebih besar dari 10 MB, sehingga tidak dapat dipulihkan di sini');
    let data;
    try{data=JSON.parse(await file.text());}
    catch(_){throw new Error('berkas salinan cadangan tidak terbaca. Isi berkas mungkin terpotong atau berkas ini bukan salinan cadangan DewantoroLABS. Periksa berkasnya, lalu coba lagi');}
    const s=data.state||data;
    if(!data.checksum)throw new Error('berkas ini tidak membawa kode pemeriksa, jadi tidak bisa dipastikan utuh dan ditolak. Unduh backup baru dari aplikasi, lalu pulihkan berkas yang berkode pemeriksa itu');
    const alatRestore=(data.alat&&typeof data.alat==='object'&&!Array.isArray(data.alat))?data.alat:null;
    const cocokBaru=alatRestore&&await sha256hex(JSON.stringify({state:s,alat:alatRestore}))===data.checksum;
    const cocokLama=await sha256hex(JSON.stringify(s))===data.checksum;
    if(!cocokBaru&&!cocokLama)throw new Error('kode pemeriksa tidak cocok, berkas berubah atau rusak');
    if(!s||typeof s!=='object'||!Array.isArray(s.transaksi)||!Array.isArray(s.siswa)||!s.absensi||typeof s.absensi!=='object'||Array.isArray(s.absensi)||!Array.isArray(s.butir))
      throw new Error('isi berkas tidak sesuai dengan format salinan cadangan DewantoroLABS');
    const idOk=v=>typeof v==='string'&&/^[A-Za-z0-9:_-]{1,80}$/.test(v);
    if(s.transaksi.some(t=>!t||!idOk(t.id)||!validDate(t.tanggal)||typeof t.bukti!=='string'||!t.bukti||typeof t.uraian!=='string'||!['masuk','keluar'].includes(t.jenis)||!['draf','final'].includes(t.status)||!Number.isInteger(t.jumlah)||t.jumlah<=0||t.jumlah>1000000000000))
      throw new Error('data transaksi pada berkas tidak lengkap atau tidak sesuai');
    if(s.siswa.some(x=>!x||!idOk(x.id)||typeof x.nama!=='string'||!x.nama||typeof x.rombel!=='string'))
      throw new Error('data siswa pada berkas tidak lengkap atau tidak sesuai');
    if(s.butir.some(x=>!x||!idOk(x.id)||typeof x.nama!=='string'||!Array.isArray(x.tautan)||x.tautan.some(v=>typeof v!=='string')))
      throw new Error('data butir bukti pada berkas tidak lengkap atau tidak sesuai');
    if(Object.entries(s.absensi).some(([d,h])=>!validDate(d)||!h||typeof h!=='object'||Object.values(h).some(v=>!['H','S','I','A'].includes(v))))
      throw new Error('data absensi pada berkas tidak lengkap atau tidak sesuai');
    if(alatRestore&&alatRestore['akreditasi.v1.data']!=null){
      const akrRestore=alatRestore['akreditasi.v1.data'];
      if(!akrRestore||typeof akrRestore!=='object'||Array.isArray(akrRestore)
        ||(akrRestore.artefak!=null&&!Array.isArray(akrRestore.artefak)))
        throw new Error('data akreditasi pada berkas tidak lengkap atau tidak sesuai');
      if(window.Akreditasi){
        const galatAkr=window.Akreditasi.validasiRestore(akrRestore);
        if(galatAkr)throw new Error(galatAkr);
      }
    }
    const tglBerkas=data.dibuat?new Date(data.dibuat).toLocaleString('id-ID'):'tanggal tidak tercatat';
    if(!await konfirmasiOdner('Pulihkan salinan cadangan','Pulihkan salinan cadangan ini? Berkas dibuat '+tglBerkas+', berisi '+s.transaksi.length+' transaksi dan '+s.siswa.length+' siswa. Data yang sekarang tampil ('+state.transaksi.length+' transaksi, '+state.siswa.length+' siswa) akan diganti seluruhnya. Kalau ragu, batalkan lalu unduh salinan cadangan dulu.','Pulihkan salinan cadangan'))
      throw new Error('pemulihan dibatalkan, data lama tidak berubah');
    if(new Set(s.transaksi.map(t=>String(t.bukti).toLowerCase())).size!==s.transaksi.length)
      throw new Error('nomor bukti dobel di dalam backup');
    const unik=(arr,label)=>{if(new Set(arr.map(x=>x.id)).size!==arr.length)throw new Error('ID '+label+' dobel di dalam backup');};
    unik(s.transaksi,'transaksi');unik(s.siswa,'siswa');unik(s.butir,'butir');
    const siswaIds=new Set(s.siswa.map(x=>x.id));
    if(Object.values(s.absensi).some(h=>Object.keys(h).some(id=>!siswaIds.has(id))))
      throw new Error('absensi menunjuk siswa yang tidak ada di backup');
    s.sekolah=(s.sekolah&&typeof s.sekolah==='object')?{nama:String(s.sekolah.nama||''),alamat:String(s.sekolah.alamat||''),kepsek:String(s.sekolah.kepsek||''),bendahara:String(s.sekolah.bendahara||''),kota:String(s.sekolah.kota||'')}:state.sekolah;
    s.lampiran=Array.isArray(s.lampiran)?s.lampiran.filter(l=>l&&idOk(l.id)&&typeof l.nama==='string'&&typeof l.hash==='string'&&Number.isFinite(l.ukuran)&&l.ukuran>=0):[];
    s.terkunciPaket=(s.terkunciPaket&&typeof s.terkunciPaket==='object')?{transaksi:Array.isArray(s.terkunciPaket.transaksi)?s.terkunciPaket.transaksi:[],butir:Array.isArray(s.terkunciPaket.butir)?s.terkunciPaket.butir:[],lampiran:Array.isArray(s.terkunciPaket.lampiran)?s.terkunciPaket.lampiran:[]}:{transaksi:[],butir:[],lampiran:[]};
    s.drafBos=Array.isArray(s.drafBos)?s.drafBos:[];
    s.karantinaAlat=(s.karantinaAlat&&typeof s.karantinaAlat==='object'&&!Array.isArray(s.karantinaAlat))?s.karantinaAlat:{};
    s.karantinaKonflikAlat=(s.karantinaKonflikAlat&&typeof s.karantinaKonflikAlat==='object'&&!Array.isArray(s.karantinaKonflikAlat))?s.karantinaKonflikAlat:{};
    state=s;pisahkanDataTerkunci(paketAktif);save();
    tutupBingkaiTool();
    if(alatRestore){
      const pemilikKunci=pemilikKunciAlat();
      Object.entries(pemilikKunci).forEach(([k,tool])=>{
        const nilai=(alatRestore[k]&&typeof alatRestore[k]==='object')?alatRestore[k]:null;
        if(toolTerbuka(tool,paketAktif)){
          try{if(nilai)localStorage.setItem(k,JSON.stringify(nilai));
            else localStorage.removeItem(k);}catch(_){}
        }else{
          try{localStorage.removeItem(k);}catch(_){}
          if(nilai)state.karantinaAlat[k]=nilai;
        }});
      state.siswa=[];state.absensi={};save();
    }else migrasiAbsensiR15();
    pisahkanAlatTerkunci(paketAktif);
    if(paketAktif&&RANK_PAKET[paketAktif]>=RANK_PAKET.sekolah)migrasiBosR15();
    if(paketAktif==='akreditasi')await muatModulAkreditasi().then(ok=>{
      if(ok)try{window.Akreditasi.migrasiR15();}catch(_){}});
    save();
    if(viewAktif==='tool'||viewAktif==='akreditasi')go('beranda');
    isiFormSekolah();renderAll();
    $('restore-msg').textContent='Backup pulih, kode pemeriksanya cocok.'+((paketAktif&&RANK_PAKET[paketAktif]>=RANK_PAKET.sekolah&&saldoBos()!==null)?' Saldo Dana BOS sekarang '+rp(saldo())+'.':'');
    toast('Salinan cadangan sudah dipulihkan.');
  }catch(err){
    $('restore-msg').textContent='Berkas ditolak: '+err.message+'. Data yang sedang tampil tidak berubah.';
  }
  e.target.value='';
});
$('reset-btn').addEventListener('click',async e=>{
  if(!await konfirmasiOdner('Balik ke catatan awal','Balik ke catatan awal? Data 19 tool (11 tool utama dan 8 tool akreditasi), draf lama, serta data karantina paket di atas akan hilang. Kalau belum backup, batalkan dulu lalu tekan Unduh salinan cadangan.','Hapus catatan dan mulai lagi',e.currentTarget))return;
  state=seed();state.siswa=[];state.absensi={};state.transaksi=[];
  state.butir=[];state.lampiran=[];
  state.drafBos=[];state.karantinaAlat={};state.karantinaKonflikAlat={};
  Object.keys(pemilikKunciAlat()).forEach(k=>{try{localStorage.removeItem(k);}catch(_){}});
  if(window.Akreditasi)window.Akreditasi.bersihkan();
  try{localStorage.removeItem('toolssekolah.profil.v1');}catch(_){}
  tutupBingkaiTool();
  pisahkanDataTerkunci(paketAktif);save();initDates();renderAll();
  $('reset-msg').textContent='Sudah balik ke catatan awal bawaan aplikasi.';toast('Balik ke catatan awal.');
});

function initDates(){}
function renderAll(){
  renderBeranda();
  if(paketAktif!=='akreditasi'){
    const isi=$('akreditasi-isi');if(isi)isi.innerHTML='';
  }
}
initDates();save();renderAll();

/* ===== Final: sekolah, siswa, impor/ekspor, lampiran, cetak, aktivasi ===== */
function isiFormSekolah(){$('s-nama').value=state.sekolah.nama||'';$('s-alamat').value=state.sekolah.alamat||'';$('s-kepsek').value=state.sekolah.kepsek||'';$('s-bendahara').value=state.sekolah.bendahara||'';$('s-kota').value=state.sekolah.kota||'';}
$('sekolah-form').addEventListener('submit',async e=>{e.preventDefault();
  state.sekolah={nama:$('s-nama').value.trim(),alamat:$('s-alamat').value.trim(),kepsek:$('s-kepsek').value.trim(),bendahara:$('s-bendahara').value.trim(),kota:$('s-kota').value.trim()};
  save();
  const hasil=propagasiProfil(false);
  let pesan='Tersimpan. Kop ini diteruskan ke profil tool yang masih kosong atau masih data contoh.';
  if(hasil.beda.length){
    const daftar=hasil.beda.slice(0,8).map(b=>'- '+(TOOL_BY_ID[b.tool]?TOOL_BY_ID[b.tool].nama:b.tool)+', '+LABEL_PROFIL[b.field]+': di tool "'+b.nilaiTool+'", di kop "'+b.nilaiKop+'"').join('\n');
    const samakan=await konfirmasiOdner('Profil tool berbeda dari kop sekolah',
      'Data tool berikut sudah diisi dan berbeda dari kop sekolah, jadi tidak ditimpa:\n'+daftar+(hasil.beda.length>8?'\n- dan '+(hasil.beda.length-8)+' perbedaan lain':'')+'\n\nSamakan profil tool itu dengan kop sekolah? Batal berarti data tool tetap seperti sekarang.',
      'Samakan dengan kop',e.target.querySelector('button[type=submit]'));
    if(samakan){propagasiProfil(true);pesan='Tersimpan. Profil tool yang berbeda sudah disamakan dengan kop sekolah.';}
    else pesan='Tersimpan. Profil tool yang berbeda tidak diubah.';
  }
  if(toolAktif)tutupBingkaiTool();
  renderAll();$('sekolah-msg').textContent=pesan;});
isiFormSekolah();



/* ===== r20: invoice + kwitansi + sertifikat dari aplikasi (AKR-22/SHL-01) =====
   Identitas legal penjual adalah konfigurasi pemilik (localStorage
   dewantoro-penjual-v1). Field kosong tampil garis kosong; aplikasi
   tidak mengarang nama legal, bentuk usaha, pajak, atau rekening. */
const KUNCI_PENJUAL='dewantoro-penjual-v1';
function konfigPenjual(){
  let o={};try{o=JSON.parse(localStorage.getItem(KUNCI_PENJUAL)||'{}')||{}}catch(_){}
  const f=['namaLegal','alamat','email','penandatangan','peran','nomorInvoice',
    'nomorKwitansi','nomorSertifikat','tanggal','jumlah','sumberDana',
    'syarat','pajak','pembayaran'];
  const hasil={};f.forEach(k=>hasil[k]=String(o[k]||'').trim());return hasil;
}
function garisKosong(v){return v?esc(v):'........................'}
function terbilangRupiah(n){
  const satuan=['','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas'];
  function kata(x){
    if(x<12)return satuan[x];
    if(x<20)return kata(x-10)+' belas';
    if(x<100)return kata(Math.floor(x/10))+' puluh'+(x%10?' '+kata(x%10):'');
    if(x<200)return 'seratus'+(x%100?' '+kata(x%100):'');
    if(x<1000)return kata(Math.floor(x/100))+' ratus'+(x%100?' '+kata(x%100):'');
    if(x<2000)return 'seribu'+(x%1000?' '+kata(x%1000):'');
    if(x<1000000)return kata(Math.floor(x/1000))+' ribu'+(x%1000?' '+kata(x%1000):'');
    if(x<1000000000)return kata(Math.floor(x/1000000))+' juta'+(x%1000000?' '+kata(x%1000000):'');
    return String(x);
  }
  const t=kata(Math.round(Math.abs(n))||0);
  return t.charAt(0).toUpperCase()+t.slice(1)+' rupiah';
}
function tglDokumen(iso){
  if(!validDate(iso||''))return '........................';
  const[y,m,d]=iso.split('-');return Number(d)+' '+NAMA_BULAN[Number(m)-1]+' '+y;
}
function kopPenjual(cfg){
  return '<div class="kop dok-lisensi-kop"><strong>DewantoroLABS</strong><br>'+
    garisKosong(cfg.namaLegal)+
    (cfg.alamat?'<br>'+esc(cfg.alamat):'<br>........................')+
    (cfg.email?'<br>'+esc(cfg.email):'')+
    '<br>WhatsApp 0877-8725-5806</div>';
}
function ttdPenjualPembeli(cfg,labelKanan){
  return '<div class="ttd"><div>Penjual,<br><br><br><strong>'+
    garisKosong(cfg.penandatangan)+'</strong>'+
    (cfg.peran?'<br>'+esc(cfg.peran):'')+
    '</div><div>'+esc(labelKanan)+',<br><br><br><strong>........................</strong></div></div>';
}
function renderDokumenLisensi(s,paket){
  const sert=$('sertifikat-lisensi'),inv=$('invoice-lisensi');
  if(!sert&&!inv)return;
  if(!s||!s.aktif||!paket){
    if(sert)sert.innerHTML='<p class="note">Sertifikat lisensi tampil sesudah aktivasi.</p>';
    if(inv)inv.innerHTML='<p class="note">Invoice dan kwitansi tampil sesudah aktivasi.</p>';
    return;
  }
  const cfg=konfigPenjual(),info=PAKET_INFO[paket];
  const idInst=window.ToolsSekolahGate?window.ToolsSekolahGate.instalasiId():'';
  const jumlah=Number(cfg.jumlah)>0?Number(cfg.jumlah):info.harga;
  const tanggal=cfg.tanggal||s.terbit||'';
  const layanan=(info.layanan||[]).map(x=>'<li>'+esc(x)+'</li>').join('');
  const baris=(k,v)=>'<tr><td>'+esc(k)+'</td><td>'+v+'</td></tr>';
  if(inv)inv.innerHTML=
    '<div class="dok-lisensi" id="dok-invoice">'+kopPenjual(cfg)+
    '<p class="dok-lisensi-judul"><strong>INVOICE</strong></p>'+
    '<table aria-label="Invoice lisensi"><tbody>'+
    baris('Nomor invoice',garisKosong(cfg.nomorInvoice))+
    baris('Tanggal',esc(tglDokumen(tanggal)))+
    baris('Pembeli',garisKosong(s.nama))+
    baris('Sekolah pemakai lisensi',garisKosong(state.sekolah.nama))+
    baris('Paket',esc(info.nama)+' ('+esc(info.hargaTeks)+')')+
    baris('ID instalasi',garisKosong(idInst))+
    baris('Jatah perangkat',esc(jatahTeks(s)||'1 perangkat terdaftar'))+
    baris('Jumlah dibayar','<strong>'+esc(rp(jumlah))+'</strong> ('+esc(terbilangRupiah(jumlah))+')')+
    (cfg.sumberDana?baris('Sumber dana dinyatakan',esc(cfg.sumberDana)):'')+
    baris('Layanan termasuk','<ul class="dok-lisensi-layanan">'+layanan+'</ul>')+
    baris('Garansi','12 bulan sejak aktivasi')+
    baris('Dukungan dan update','12 bulan pertama sejak pembelian')+
    (cfg.syarat?baris('Versi syarat',esc(cfg.syarat)):'')+
    (cfg.pajak?baris('Pajak',esc(cfg.pajak)):'')+
    (cfg.pembayaran?baris('Pembayaran',esc(cfg.pembayaran)):'')+
    '</tbody></table>'+
    '<p class="note">Bukan aplikasi resmi pemerintah dan bukan pengganti Dapodik atau ARKAS. Data aplikasi tersimpan di perangkat pembeli; salinan cadangan berkala wajib dibuat pembeli.</p>'+
    ttdPenjualPembeli(cfg,'Pembeli')+'</div>'+
    '<div class="dok-lisensi dok-lembar-baru" id="dok-kwitansi">'+kopPenjual(cfg)+
    '<p class="dok-lisensi-judul"><strong>KWITANSI</strong></p>'+
    '<table aria-label="Kwitansi lisensi"><tbody>'+
    baris('Nomor kwitansi',garisKosong(cfg.nomorKwitansi))+
    baris('Tanggal',esc(tglDokumen(tanggal)))+
    baris('Sudah terima dari',garisKosong(s.nama)+
      (state.sekolah.nama?' ('+esc(state.sekolah.nama)+')':''))+
    baris('Uang sebesar','<strong>'+esc(rp(jumlah))+'</strong>')+
    baris('Terbilang',esc(terbilangRupiah(jumlah)))+
    baris('Untuk pembayaran','Lisensi '+esc(info.nama)+' DewantoroLABS'+
      (cfg.nomorInvoice?', invoice '+esc(cfg.nomorInvoice):'')+
      ', ID instalasi '+garisKosong(idInst))+
    (cfg.sumberDana?baris('Sumber dana dinyatakan',esc(cfg.sumberDana)):'')+
    '</tbody></table>'+
    '<p class="note">Kwitansi ini diterbitkan bersama invoice lisensi sesudah pembayaran cocok.</p>'+
    ttdPenjualPembeli(cfg,'Pembayar')+'</div>';
  if(sert)sert.innerHTML=
    '<div class="dok-lisensi" id="dok-sertifikat">'+
    '<div class="kop dok-lisensi-kop"><strong>Sertifikat Lisensi DewantoroLABS</strong><br>'+
    garisKosong(cfg.namaLegal)+
    (cfg.alamat?'<br>'+esc(cfg.alamat):'')+'</div>'+
    '<table aria-label="Sertifikat lisensi"><tbody>'+
    baris('Nomor sertifikat',garisKosong(cfg.nomorSertifikat)+
      (cfg.nomorInvoice?', merujuk invoice '+esc(cfg.nomorInvoice):''))+
    baris('Nama lisensi',garisKosong(s.nama))+
    baris('Paket',esc(info.nama)+', '+esc(info.hargaTeks))+
    baris('Sekolah pemakai lisensi',garisKosong(state.sekolah.nama))+
    baris('ID instalasi',garisKosong(idInst))+
    baris('Perangkat',esc((s.perangkatKe?'perangkat ke-'+s.perangkatKe:'-')+
      (s.maksPerangkat?' dari jatah '+s.maksPerangkat:'')))+
    baris('Kode diterbitkan',esc(s.terbit?tglDokumen(s.terbit):'-'))+
    baris('Garansi','12 bulan sejak aktivasi')+
    baris('Dukungan dan update','12 bulan pertama sejak pembelian')+
    baris('Layanan termasuk','<ul class="dok-lisensi-layanan">'+layanan+'</ul>')+
    (cfg.syarat?baris('Versi syarat',esc(cfg.syarat)):'')+
    '</tbody></table>'+
    '<p class="note">Bukti lisensi untuk arsip pembeli. Bukan dokumen resmi pemerintah dan bukan pengganti Dapodik atau ARKAS. Lisensi berlaku untuk sekolah pemakai yang tercantum; perangkat tambahan bukan lisensi untuk sekolah kedua.</p>'+
    ttdPenjualPembeli(cfg,'Penerima lisensi')+'</div>';
}
function isiFormPenjual(){
  const cfg=konfigPenjual();
  const peta={'p-nama-legal':'namaLegal','p-alamat':'alamat','p-email':'email',
    'p-penandatangan':'penandatangan','p-peran':'peran',
    'p-nomor-invoice':'nomorInvoice','p-nomor-kwitansi':'nomorKwitansi',
    'p-nomor-sertifikat':'nomorSertifikat','p-tanggal':'tanggal',
    'p-jumlah':'jumlah','p-sumber-dana':'sumberDana','p-syarat':'syarat',
    'p-pajak':'pajak','p-pembayaran':'pembayaran'};
  Object.keys(peta).forEach(id=>{const el=$(id);if(el)el.value=cfg[peta[id]]||'';});
}
function printView(target){
  document.body.dataset.print=target;
  const bersihkan=()=>{if(document.body.dataset.print===target)delete document.body.dataset.print;window.removeEventListener('afterprint',bersihkan);};
  window.addEventListener('afterprint',bersihkan);
  window.print();
  setTimeout(bersihkan,1000);
}
$('sertifikat-print').addEventListener('click',()=>printView('sertifikat'));
$('invoice-print').addEventListener('click',()=>printView('invoice'));
isiFormPenjual();
$('penjual-form').addEventListener('submit',e=>{
  e.preventDefault();
  const ambil=id=>$(id).value.trim();
  const cfg={namaLegal:ambil('p-nama-legal'),alamat:ambil('p-alamat'),
    email:ambil('p-email'),penandatangan:ambil('p-penandatangan'),
    peran:ambil('p-peran'),nomorInvoice:ambil('p-nomor-invoice'),
    nomorKwitansi:ambil('p-nomor-kwitansi'),
    nomorSertifikat:ambil('p-nomor-sertifikat'),tanggal:ambil('p-tanggal'),
    jumlah:ambil('p-jumlah'),sumberDana:ambil('p-sumber-dana'),
    syarat:ambil('p-syarat'),pajak:ambil('p-pajak'),
    pembayaran:ambil('p-pembayaran')};
  try{localStorage.setItem(KUNCI_PENJUAL,JSON.stringify(cfg));}catch(_){}
  if(statusLisensi&&statusLisensi.aktif)
    renderDokumenLisensi(statusLisensi,
      statusLisensi.cakupan==='semua'?'akreditasi':(statusLisensi.paket||'guru'));
  $('penjual-msg').textContent='Identitas penjual tersimpan di browser ini. Invoice, kwitansi, dan sertifikat di bawah memakai isian ini; field kosong tetap garis kosong.';
});
async function renderStorageStatus(){
  const el=$('storage-status'),bs=$('backup-status');if(!el)return;
  let teks='Data tinggal di browser ini.';
  try{
    if(navigator.storage&&navigator.storage.persisted){
      const persisten=await navigator.storage.persisted();
      teks+=persisten?' Browser sudah menandainya jangan dihapus.':' Browser belum berjanji menyimpannya. Kalau ruang perangkat sempit, data bisa dibersihkan.';
    }
    if(navigator.storage&&navigator.storage.estimate){
      const e=await navigator.storage.estimate();
      if(e.usage!=null)teks+=' Terpakai sekitar '+Math.max(1,Math.round(e.usage/1024))+' KB.';
    }
  }catch(_){}
  el.textContent=teks+' Salinan cadangan berkala tetap wajib dibuat.';
  let terakhir=null;try{terakhir=localStorage.getItem(KEY+'-backup-terakhir');}catch(_){}
  const bsAtas=$('backup-status-atas');
  if(bs){
    if(!terakhir){bs.textContent='Belum pernah membuat salinan cadangan dari browser ini. Unduh sekarang, sebelum data penting bertambah.';if(bsAtas)bsAtas.textContent=bs.textContent;}
    else{
      const hari=Math.floor((Date.now()-new Date(terakhir).getTime())/86400000);
      bs.textContent='Salinan cadangan terakhir: '+new Date(terakhir).toLocaleString('id-ID')+(hari>=7?' (sudah '+hari+' hari. Unduh lagi.)':'.');
    }
    if(bsAtas)bsAtas.textContent=bs.textContent;
  }
}
$('persist-btn').addEventListener('click',async()=>{
  if(!(navigator.storage&&navigator.storage.persist)){$('storage-status').textContent='Browser ini tidak bisa diminta menyimpan data secara permanen. Backup berkala satu-satunya pengaman.';return;}
  const ok=await navigator.storage.persist().catch(()=>false);
  await renderStorageStatus();
  toast(ok?'Browser setuju tidak menghapus data ini sembarangan.':'Browser belum setuju. Backup berkala tetap wajib.');
});
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install-btn').hidden=false;});
$('install-btn').addEventListener('click',async()=>{
  if(!installPrompt){$('install-msg').textContent='Browser ini tidak menawarkan pasang otomatis. Pakai menunya: Pasang aplikasi, atau Tambah ke Layar Utama.';return;}
  installPrompt.prompt();const choice=await installPrompt.userChoice;installPrompt=null;$('install-btn').hidden=true;
  $('install-msg').textContent=choice.outcome==='accepted'?'Terpasang. Buka dari ikon di layar utama, tetap pakai browser yang sama.':'Tidak jadi dipasang. Dibuka dari browser juga tetap bisa.';
});
window.addEventListener('appinstalled',()=>{$('install-btn').hidden=true;$('install-msg').textContent='Sudah terpasang di perangkat ini.';});
renderStorageStatus();

/* Aktivasi: gate lama, produk+kunci+ID sama, kode pembeli lama berlaku.
   Paket menentukan menu: guru=kelas, sekolah=+keuangan, akreditasi/cakupan semua=+8 tool akreditasi. */

function pisahkanDataTerkunci(paket){
  if(!state.terkunciPaket)state.terkunciPaket={transaksi:[],butir:[],lampiran:[]};
  pisahkanAlatTerkunci(paket);
  const gabung=(aktif,terkunci)=>{const ids=new Set(aktif.map(x=>x.id));terkunci.forEach(x=>{if(!ids.has(x.id))aktif.push(x);});return aktif;};
  if(paket==='sekolah'||paket==='akreditasi'){state.transaksi=gabung(state.transaksi,state.terkunciPaket.transaksi);state.terkunciPaket.transaksi=[];}
  else if(state.transaksi.length){state.terkunciPaket.transaksi=gabung(state.terkunciPaket.transaksi,state.transaksi);state.transaksi=[];}
  if(paket==='akreditasi'){state.butir=gabung(state.butir,state.terkunciPaket.butir);state.lampiran=gabung(state.lampiran,state.terkunciPaket.lampiran);state.terkunciPaket.butir=[];state.terkunciPaket.lampiran=[];}
  else{
    if(state.butir.length){state.terkunciPaket.butir=gabung(state.terkunciPaket.butir,state.butir);state.butir=[];}
    if(state.lampiran.length){state.terkunciPaket.lampiran=gabung(state.terkunciPaket.lampiran,state.lampiran);state.lampiran=[];}
  }
}
/* Menu dibangkitkan dari registry: folder Paket -> Tool -> Item.
   Tool terbuka = folder berisi item. Tool di luar paket = satu baris
   terkunci (klik membuka panel naik paket, isi tidak dimuat).
   Delapan tool akreditasi terbuka hanya pada Paket Akreditasi. */
function bangunMenu(paket,boleh){
  const statusUntuk=pid=>pid===paket?'Paket Anda':(RANK_PAKET[pid]<RANK_PAKET[paket]?'Sudah termasuk':'Belum termasuk');
  const folder=(id,nama,status,isi,kelas,terbuka=true)=>'<div class="folder '+kelas+'" data-folder="'+id+'">'
    +'<button type="button" class="folder-toggle" data-folder-toggle="'+id+'" aria-expanded="'+terbuka+'" aria-controls="folder-isi-'+id+'">'
    +'<span class="folder-chevron" aria-hidden="true"></span><span class="folder-nama">'+esc(nama)+'</span>'
    +(status?'<span class="folder-status">'+esc(status)+'</span>':'')+'</button>'
    +'<div class="folder-isi" id="folder-isi-'+id+'"'+(terbuka?'':' hidden')+'>'+isi+'</div></div>';
  const itemBtn=(tool,itm)=>'<button type="button" class="folder-item" data-item-id="'+itm.id+'" data-tool-id="'+tool.id+'"'
    +(itm.view?' data-view="'+itm.view+'"':'')
    +(itm.bagian?' data-bagian="'+itm.bagian+'"':'')
    +(itm.fokus?' data-fokus="'+itm.fokus+'"':'')+'>'+esc(itm.nama)+'</button>';
  /* Satu folder tool terbuka awal: tool utama paket sendiri. */
  const awalUntuk={guru:'absensi',sekolah:'laporan-dana-bos',akreditasi:'kesiapan-akreditasi'};
  const toolHtml=tool=>{
    if(RANK_PAKET[tool.pemilik]>RANK_PAKET[paket])
      return '<button type="button" class="menu-terkunci-baris folder-terkunci" data-terkunci-tool="'+tool.id+'" data-tool-terkunci="'+esc(tool.nama)+'" aria-haspopup="dialog"><span class="folder-kunci" aria-hidden="true"></span><span>'+esc(tool.nama)+'</span><span class="terkunci-keterangan">Terkunci \u00b7 terbuka di '+PAKET_INFO[tool.pemilik].nama+'</span></button>';
    return folder('tool-'+tool.id,tool.nama,'',tool.items.map(i=>itemBtn(tool,i)).join(''),
      'folder-tool',tool.id===awalUntuk[paket]);
  };
  const pohon=REG.PAKET.map(p=>folder('paket-'+p.id,p.nama,statusUntuk(p.id),
    REG.TOOLS.filter(t=>t.pemilik===p.id).map(toolHtml).join(''),'folder-paket')).join('');
  $('menu').innerHTML='<div class="drawer-kepala"><span>Menu</span><button type="button" id="drawer-tutup">Tutup</button></div>'
    +'<button type="button" class="menu-hari-ini" data-view="beranda">Pekerjaan hari ini</button>'
    +'<div class="folder-pohon" aria-label="Paket, tool, dan item">'+pohon+'</div>'
    +'<div class="menu-kaki"><a href="https://dewantoro.vvpp.cc/bantuan.html">Bantuan</a><span id="menu-status-paket">'+PAKET_INFO[paket].nama+' aktif</span><a id="btn-upgrade-header" href="https://dewantoro.vvpp.cc/harga.html#beli">Naik paket</a></div>';
  tandaiAktif(viewAktif,undefined,itemAktif||undefined);
}
function tandaiMenuTerkunci(paket,boleh){}
function kepalaAplikasi(s){
  const el=$('head-status'),peran=$('head-peran');
  const namaSekolah=state.sekolah.nama||'';
  if(s&&s.aktif){
    const paket=s.cakupan==='semua'?'akreditasi':(s.paket||'guru');
    if(el)el.textContent=(namaSekolah?namaSekolah+' · ':'')+'Data di browser ini';
    const info=$('lisensi-info');
    if(info)info.textContent='Status: Aktif. '+(s.nama?('Lisensi: '+s.nama+'. '):'')+PAKET_INFO[paket].nama+'. '+(jatahTeks(s)?'Jatah: '+jatahTeks(s)+'. ':'')+(s.perangkatKe?'. Perangkat ini perangkat ke-'+s.perangkatKe:'')+'. ID instalasi: '+(window.ToolsSekolahGate?window.ToolsSekolahGate.instalasiId():'')+'. Menu di luar paket terlihat bertanda terkunci dan tidak bisa dibuka sebelum upgrade.';
    const tujuanBerikut=paket==='guru'?'sekolah':(paket==='sekolah'?'akreditasi':null);
    const hrefUpgrade=tujuanBerikut?('https://dewantoro.vvpp.cc/harga.html?paket='+tujuanBerikut+'&asal='+paket+'#beli'):'https://dewantoro.vvpp.cc/harga.html#paket';
    const labelUpgrade=tujuanBerikut?('Naik ke '+PAKET_INFO[tujuanBerikut].nama):'Harga';
    [['btn-upgrade-header'],['btn-upgrade-data']].forEach(([id])=>{
      const b=$(id);if(b){b.href=hrefUpgrade;b.textContent=labelUpgrade;}
    });
    renderDokumenLisensi(s,paket);
    const up=$('upgrade-info');
    if(up){
      if(paket==='akreditasi')up.innerHTML='<p>Paket Anda sudah yang tertinggi. </p>';
      else{
        const jalur=paket==='guru'
          ?'Naik ke Paket Sekolah +Rp500.000 membuka Administrasi TU, Laporan Dana BOS, Kepala Sekolah, Waka Kurikulum, Perpustakaan, Laboratorium, dan Sarpras. Upgrade langsung ke Paket Akreditasi +Rp1.000.000 membuka ketujuh tool itu dan delapan tool akreditasi.'
          :'Naik ke Paket Akreditasi +Rp500.000 membuka delapan tool akreditasi: Kesiapan Akreditasi, Indeks Bukti, Pemetaan Bukti ke 14 Butir, Penyusun DKA, Dokumen Utama dan Iklim, Persiapan Visitasi, Ekspor Paket Akreditasi, serta SPMI dan Tindak Lanjut.';
        up.innerHTML='<p>'+jalur+' </p>';
      }
    }
  }else{
    if(el)el.textContent='Belum aktif · data di browser ini';
    renderDokumenLisensi(null,null);
  }
}
function terapkanAktivasi(s){
  const aktif=!!(s&&s.aktif);
  statusLisensi=s||null;
  document.body.classList.toggle('terkunci',!aktif);
  $('lock').hidden=aktif;
  const shell=$('shell');if('inert' in shell)shell.inert=!aktif;
  const panel=document.querySelector('.ts-gate-panel');
  if(panel){const slot=$(aktif?'gate-license-slot':'gate-lock-slot');if(slot&&panel.parentElement!==slot)slot.appendChild(panel);}
  kepalaAplikasi(s);
  if(aktif){
    const paket=s.cakupan==='semua'?'akreditasi':(s.paket||'guru');
    /* Ganti paket satu sesi (upgrade) dimuat ulang supaya status paket,
       menu terkunci/terbuka, dan data dibangun bersih. Data tetap. */
    if(window.__paketTerapan&&window.__paketTerapan!==paket){location.reload();return;}
    window.__paketTerapan=paket;
    paketAktif=paket;pisahkanDataTerkunci(paket);
    if(RANK_PAKET[paket]>=RANK_PAKET.sekolah)migrasiBosR15();
    save();
    const boleh=allowedViewsUntuk(paket);
    allowedViews=boleh;
    /* Koreksi sekat r10: semua menu/tools utama terlihat. Yang di luar
       paket bertanda Terkunci Paket X dan kliknya membuka panel upgrade;
       isinya tidak dirender, tidak bisa diisi/diimpor/diekspor/dicetak. */
    tandaiMenuTerkunci(paket,boleh);
    bangunMenu(paket,boleh);
    if(paket==='akreditasi')muatModulAkreditasi();
    renderAll();kepalaAplikasi(s);
    if(!boleh.includes(viewAktif))go('beranda');else tandaiAktif(viewAktif);
  }else{
    paketAktif=null;allowedViews=[];tutupBingkaiTool();
    const isiAkr=$('akreditasi-isi');if(isiAkr)isiAkr.innerHTML='';
    tutupPanelTerkunci();renderAll();
  }
}
document.addEventListener('toolssekolah:aktivasi' ,e=>terapkanAktivasi(e.detail));
if(window.ToolsSekolahGate&&typeof window.ToolsSekolahGate.status==='function')terapkanAktivasi(window.ToolsSekolahGate.status());
else{terapkanAktivasi(null);const lm=$('lock-msg');if(lm)lm.textContent='Bagian aktivasi gagal dimuat, sehingga aplikasi tetap terkunci. Muat ulang halaman ini. Bila tetap gagal, hubungi penjual dan sebutkan versi aplikasi '+VERSI_BUILD+'.';}
renderErrorLog();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  const punyaController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(!punyaController||typeof viewAktif==='undefined'||(viewAktif!=='tool'&&viewAktif!=='akreditasi'))return;
    try{
      if(sessionStorage.getItem('dewantoro-sw-r19-reload'))return;
      sessionStorage.setItem('dewantoro-sw-r19-reload','1');
    }catch(_){}
    location.reload();
  });
  navigator.serviceWorker.register('sw.js?v=20261219-r21c',{updateViaCache:'none'})
    .then(reg=>reg.update()).catch(()=>{});
}
