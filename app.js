const KEY='dewantoro-final-v1';const KEY_LAMA='dewantoro-from0-v1';

const VERSI_BUILD='2026.12.18-r15';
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
let saveWarned=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){if(!saveWarned){saveWarned=true;setTimeout(()=>toast('Penyimpanan browser penuh atau gagal. Unduh salinan cadangan dari menu Data dan perangkat, sebelum mencatat lagi.'),0);}}};
const $=id=>document.getElementById(id);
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
const saldo=()=>state.transaksi.filter(t=>t.status==='final').reduce((a,t)=>a+(t.jenis==='masuk'?t.jumlah:-t.jumlah),0);
let allowedViews=[]; /* fail-closed sampai gate sah */
/* Tangga penawaran r10 lokal: satu angka yang sama di kartu, matriks,
   form beli, panel terkunci, panduan, contoh invoice/sertifikat. */
const PAKET_INFO={
  guru:{nama:'Paket Guru',harga:499000,hargaTeks:'Rp499.000',onboarding:'aktivasi terbimbing lewat WhatsApp sampai menu terbuka dan salinan cadangan pertama terunduh'},
  sekolah:{nama:'Paket Sekolah',harga:999000,hargaTeks:'Rp999.000',onboarding:'sesi pendampingan terjadwal 30 menit'},
  akreditasi:{nama:'Paket Akreditasi',harga:1499000,hargaTeks:'Rp1.499.000',onboarding:'sesi tim terjadwal 60 menit'}};
const VIEW_PAKET={bku:'sekolah',spj:'sekolah',bukti:'akreditasi'};
const VIEW_NAMA={beranda:'Pekerjaan hari ini',bku:'BKU dan saldo',spj:'SPJ periode',absensi:'Absensi Guru dan Siswa',bukti:'Akreditasi',data:'Data dan perangkat'};
const VIEW_KERJA={
  bku:{kerja:'Pekerjaan: bendahara mencatat kwitansi sebagai draf, memeriksa, lalu memfinalkan. Sesudah final baris terkunci, saldo terhitung dari transaksi final, dan nomor bukti yang sama ditolak.',
       hasil:'Dokumen: Buku Kas Umum dan saldo kas siap cetak dengan kop sekolah. Transaksi final yang sama menjadi dasar SPJ periode.',contoh:'https://dewantoro.vvpp.cc/contoh-dokumen.html#contoh-bku'},
  spj:{kerja:'Pekerjaan: bendahara memilih periode, memeriksa transaksi final, lalu mencetak SPJ dengan kop sekolah dan ruang tanda tangan kepala sekolah serta bendahara.',
       hasil:'Dokumen: SPJ periode berisi saldo awal, penerimaan, pengeluaran final, dan saldo akhir. Baris BKU tidak disalin ulang.',contoh:'https://dewantoro.vvpp.cc/contoh-dokumen.html#contoh-spj'},
  bukti:{kerja:'Pekerjaannya: menautkan transaksi final dan lampiran ke butir contoh sedikit demi sedikit, lalu memeriksa butir yang masih kurang sebelum tenggat visitasi.',
       hasil:'Dokumen: daftar bukti untuk setiap butir contoh dan jumlah butir yang sudah ada buktinya. Butir ini contoh, bukan instrumen resmi. Hasil akreditasi keputusan asesor.',contoh:'https://dewantoro.vvpp.cc/contoh-dokumen.html#contoh-bukti'}};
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
function bukaPanelTerkunci(view,pemicu){
  const tujuan=VIEW_PAKET[view];if(!tujuan||!paketAktif)return;
  terkunciTujuan=tujuan;terkunciPemicu=pemicu||document.activeElement;
  const asal=PAKET_INFO[paketAktif],tuj=PAKET_INFO[tujuan],info=VIEW_KERJA[view];
  $('terkunci-status').textContent='Terkunci '+tuj.nama+', paket Anda '+asal.nama;
  $('terkunci-judul').textContent=(view==='bku'||view==='spj'?'Laporan Dana BOS':VIEW_NAMA[view])+' belum termasuk '+asal.nama;
  $('terkunci-kerja').textContent=info.kerja;
  $('terkunci-hasil').textContent=info.hasil;
  $('terkunci-harga').textContent='Menu ini terbuka pada '+tuj.nama+' '+tuj.hargaTeks+'. Naik paket dari '+asal.nama+' membayar selisih '+rpTeks(tuj.harga-asal.harga)+'. Harga selisih termasuk '+tuj.onboarding+', dukungan dan update 12 bulan pertama, garansi teknis 7 hari sejak aktivasi.';
  $('terkunci-contoh').href=info.contoh;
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
const buktiSiap=()=>state.butir.filter(b=>b.tautan.length>0).length;

/* Navigasi r9: nama kanonik, grup dropdown, mendarat dengan konteks. */
const LOKASI_ITEM={'panel-rekap':'Rekap bulan ini','daftar-siswa':'Daftar siswa','lampiran-panel':'Lampiran',
  'data-backup':'Salinan cadangan dan pulihkan','data-sekolah':'Kop sekolah',
  'data-simpan':'Pasang di layar utama','data-lisensi':'Lisensi dan aktivasi','data-batas':'Batas aplikasi'};
const LOKASI_ITEM_ID={'tandai-absensi':'Paket Guru \u203a Absensi Guru dan Siswa \u203a Tandai absensi',
  'rekap-bulan-ini':'Paket Guru \u203a Absensi Guru dan Siswa \u203a Rekap bulan ini',
  'daftar-siswa':'Paket Guru \u203a Absensi Guru dan Siswa \u203a Daftar siswa',
  'impor-siswa-csv':'Paket Guru \u203a Absensi Guru dan Siswa \u203a Impor siswa CSV',
  'ekspor-rekap-csv':'Paket Guru \u203a Absensi Guru dan Siswa \u203a Ekspor rekap CSV',
  'cetak-rekap':'Paket Guru \u203a Absensi Guru dan Siswa \u203a Cetak rekap',
  'impor-transaksi-csv':'Paket Sekolah \u203a Laporan Dana BOS \u203a Impor transaksi CSV',
  'ekspor-transaksi-csv':'Paket Sekolah \u203a Laporan Dana BOS \u203a Ekspor transaksi CSV'};
function lokasiTeks(view,bagian,itemId){
  if(itemId&&LOKASI_ITEM_ID[itemId])return LOKASI_ITEM_ID[itemId];
  if(view==='beranda')return 'Pekerjaan hari ini';
  if(view==='absensi')return 'Paket Guru \u203a Absensi Guru dan Siswa \u203a '+(LOKASI_ITEM[bagian]||'Tandai absensi');
  if(view==='bku')return 'Paket Sekolah \u203a Laporan Dana BOS \u203a BKU dan saldo';
  if(view==='spj')return 'Paket Sekolah \u203a Laporan Dana BOS \u203a SPJ periode';
  if(view==='bukti')return 'Paket Akreditasi \u203a Akreditasi \u203a '+(LOKASI_ITEM[bagian]||'Bukti akreditasi');
  if(view==='data')return 'Paket Guru \u203a Data dan perangkat \u203a '+(LOKASI_ITEM[bagian]||'Salinan cadangan dan pulihkan');
  return 'Pekerjaan hari ini';
}
let viewAktif='beranda',itemAktif=null;
function bukaFolder(el,terbuka=true){
  if(!el)return;
  const isi=document.getElementById(el.getAttribute('aria-controls')||'');
  el.setAttribute('aria-expanded',terbuka?'true':'false');
  if(isi)isi.hidden=!terbuka;
}
function bukaJalurAktif(){
  const aktif=document.querySelector('#menu [aria-current="page"]');
  if(!aktif)return;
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
  document.querySelectorAll('#menu [data-view]').forEach(b=>{
    const cocok=itemId?b.dataset.itemId===itemId:(b.dataset.view===view&&((b.dataset.bagian||'')===(bagian||'')||(!bagian&&!b.dataset.bagian)));
    if(cocok)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  bukaJalurAktif();
  const lok=$('head-lokasi');if(lok)lok.textContent=lokasiTeks(view,bagian,itemId);
}
function go(view,opts={}){
  if(!allowedViews.includes(view)){bukaPanelTerkunci(view);return false;}
  document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!=='view-'+view);
  tutupDrawer(false);
  tandaiAktif(view,opts.bagian,opts.itemId);
  renderAll();
  if(opts.bagian){const el=$(opts.bagian);if(el){if(el.tagName==='DETAILS')el.open=true;
    setTimeout(()=>el.scrollIntoView({block:'start'}),30);}}
  if(opts.fokus){const el=$(opts.fokus);if(el)setTimeout(()=>el.focus(),40);}
  if(opts.sorot){setTimeout(()=>{const row=document.querySelector(`tr[data-row="${opts.sorot}"]`);
    if(row){row.classList.add('sorot');row.scrollIntoView({block:'center'});}},40);}
}
document.getElementById('menu').addEventListener('click',e=>{
  if(e.target.closest('#drawer-tutup')){tutupDrawer(true);return;}
  const folder=e.target.closest('[data-folder-toggle]');
  if(folder){bukaFolder(folder,folder.getAttribute('aria-expanded')!=='true');return;}
  const terkunci=e.target.closest('[data-terkunci-view]');
  if(terkunci){tutupDrawer(false);bukaPanelTerkunci(terkunci.dataset.terkunciView,terkunci);return;}
  const btn=e.target.closest('[data-view]');
  if(btn)go(btn.dataset.view,{bagian:btn.dataset.bagian||undefined,itemId:btn.dataset.itemId||undefined,fokus:btn.dataset.fokus||undefined});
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
if(_btnAbsensiHariIni)_btnAbsensiHariIni.addEventListener('click',()=>go('absensi'));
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
window.addEventListener('resize',()=>{if(window.innerWidth>820)tutupDrawer(false);});
document.querySelectorAll('#menu [data-terkunci-view]').forEach(btn=>{
  btn.addEventListener('click',()=>bukaPanelTerkunci(btn.dataset.terkunciView,btn));
});

/* Beranda */
function renderBeranda(){
  const bisaKeuangan=allowedViews.includes('bku');
  const bisaBukti=allowedViews.includes('bukti');
  $('kpi-saldo-wrap').hidden=!bisaKeuangan;$('kpi-draf-wrap').hidden=!bisaKeuangan;$('kpi-bukti-wrap').hidden=!bisaBukti;
  $('kpi-saldo-wrap').classList.toggle('kpi-terkunci',!bisaKeuangan);
  $('kpi-draf-wrap').classList.toggle('kpi-terkunci',!bisaKeuangan);
  $('kpi-bukti-wrap').classList.toggle('kpi-terkunci',!bisaBukti);
  if(bisaKeuangan){$('kpi-saldo').textContent=rp(saldo());
    $('kpi-draf').textContent=state.transaksi.filter(t=>t.status==='draf').length+' transaksi';}
  
  if(bisaBukti)$('kpi-bukti').textContent=buktiSiap()+' dari '+state.butir.length+' butir';
  
  const ring=$('beranda-ringkasan');if(ring)ring.hidden=!bisaKeuangan&&!bisaBukti;
  const items=[];
  if(!state.sekolah.nama||/nama sekolah anda|contoh/i.test(state.sekolah.nama))
    items.push({teks:'Kop sekolah belum diisi nama sekolah Anda. Isi nama sekolah, kepsek, dan bendahara sebelum cetak pertama.',label:'Isi kop sekolah',view:'data',bagian:'data-sekolah'});
  let terakhir=null;try{terakhir=localStorage.getItem(KEY+'-backup-terakhir');}catch(_){}
  const hariBackup=terakhir?Math.floor((Date.now()-new Date(terakhir).getTime())/86400000):null;
  if(hariBackup===null||hariBackup>=7)
    items.push({teks:hariBackup===null?'Belum pernah membuat salinan cadangan dari browser ini. Unduh salinan cadangan, simpan di tempat lain.':'Salinan cadangan terakhir '+hariBackup+' hari lalu. Unduh backup lagi.',label:'Unduh salinan cadangan',aksi:'backup'});
  if(bisaKeuangan)state.transaksi.filter(t=>t.status==='draf').forEach(t=>
    items.push({teks:`Draf ${t.bukti} belum final: ${t.uraian} (${rp(t.jumlah)})`,label:'Finalkan draf ini',view:'bku',sorot:t.id}));
  if(bisaBukti)state.butir.filter(b=>!b.tautan.length).forEach(b=>
    items.push({teks:`Bukti belum ada: ${b.nama}`,label:'Lengkapi bukti ini',view:'bukti'}));
  $('antrean').innerHTML=items.length
    ? '<ul class="check">'+items.map((i,x)=>`<li>${esc(i.teks)} <button class="btn secondary small" data-antrean="${x}">${esc(i.label)}</button></li>`).join('')+'</ul>'
    : '<div class="empty">Tidak ada pekerjaan yang belum selesai.</div>';
  $('antrean').querySelectorAll('[data-antrean]').forEach(b=>b.addEventListener('click',()=>{
    const i=items[Number(b.dataset.antrean)];
    if(i.aksi==='backup')unduhBackup(b);
    else go(i.view,{bagian:i.bagian,sorot:i.sorot});
  }));
}

/* BKU */
function renderBku(){
  $('bku-head').innerHTML=`<div class="kop"><strong>${esc(state.sekolah.nama)}</strong>${state.sekolah.alamat?`<br>${esc(state.sekolah.alamat)}`:''}</div><p><strong>Buku Kas Umum (BKU)</strong></p>`;
  const q=($('bku-search').value||'').toLowerCase();
  const rows=state.transaksi
    .filter(t=>!q||t.uraian.toLowerCase().includes(q)||t.bukti.toLowerCase().includes(q))
    .slice().sort((a,b)=>a.tanggal.localeCompare(b.tanggal));
  $('bku-body').innerHTML=rows.length?rows.map(t=>`<tr data-row="${t.id}">
    <td>${esc(t.tanggal)}</td><td>${esc(t.bukti)}</td><td>${esc(t.uraian)}${t.koreksiDari?` <span class="note">(koreksi dari ${esc(t.koreksiDari)})</span>`:''}</td>
    <td class="num">${t.jenis==='masuk'?rp(t.jumlah):'-'}</td>
    <td class="num">${t.jenis==='keluar'?rp(t.jumlah):'-'}</td>
    <td><span class="pill ${t.status}">${t.status}</span></td>
    <td class="no-print">${t.status==='draf'
      ?`<button class="btn small" data-final="${t.id}">Finalkan</button> <button class="btn secondary small" data-edit="${t.id}">Ubah</button> <button class="btn danger small aksi-jauh" style="margin-left:24px" data-del="${t.id}">Hapus siswa draf</button>`
      :`<button class="btn secondary small" data-koreksi="${t.id}">Buat koreksi</button>`}</td></tr>`).join('')
    :'<tr><td colspan="7"><div class="empty">Transaksi tidak ditemukan. Periksa kata pencarian atau nomor kwitansi.</div></td></tr>';
  $('bku-saldo').textContent=rp(saldo());const sa=$('bku-saldo-atas');if(sa)sa.textContent=rp(saldo());
  $('bku-body').querySelectorAll('[data-final]').forEach(b=>b.addEventListener('click',async()=>{
    const t=state.transaksi.find(x=>x.id===b.dataset.final);if(!await konfirmasiOdner('Finalkan transaksi','Finalkan '+t.bukti+'? Sesudah final, baris ini terkunci dan masuk SPJ. Bila nanti ditemukan kesalahan, buat koreksi sebagai baris baru.','Finalkan',b))return;t.status='final';save();renderAll();
    const row=document.querySelector(`tr[data-row="${t.id}"]`);if(row)row.classList.add('sorot');
    if(t.koreksiDari){$('koreksi-panduan').hidden=false;$('koreksi-lanjut').hidden=false;
      $('bku-msg').textContent='Langkah 1 selesai: koreksi '+t.bukti+' sudah final. Lanjut langkah 2, catat transaksi penggantinya. Berhenti di sini membuat saldo salah.';
      toast('Koreksi final. Lanjut langkah 2: catat transaksi pengganti.');}
    else toast('Transaksi sudah final. Saldo kas sekarang '+rp(saldo())+'. Baris ini masuk SPJ periode tersebut.');
  }));
  $('bku-body').querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>{
    const t=state.transaksi.find(x=>x.id===b.dataset.edit);
    $('f-id').value=t.id;$('f-tanggal').value=t.tanggal;$('f-bukti').value=t.bukti;
    $('f-uraian').value=t.uraian;$('f-jenis').value=t.jenis;$('f-jumlah').value=t.jumlah;
    $('bku-form-title').textContent='Ubah draf '+t.bukti;$('f-cancel').textContent='Batal ubah draf';$('f-cancel').hidden=false;$('f-uraian').focus();
  }));
  $('bku-body').querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',async()=>{
    const t=state.transaksi.find(x=>x.id===b.dataset.del);if(!await konfirmasiOdner('Hapus siswa draf','Hapus siswa draf '+(t?t.bukti:'')+'? Draf ini belum masuk saldo dan SPJ.','Hapus siswa draf',b))return;state.transaksi=state.transaksi.filter(x=>x.id!==b.dataset.del);save();renderAll();toast('Draf sudah dihapus.');
  }));
  $('bku-body').querySelectorAll('[data-koreksi]').forEach(b=>b.addEventListener('click',()=>{
    const t=state.transaksi.find(x=>x.id===b.dataset.koreksi);
    $('f-id').value='';$('f-koreksi-dari').value=t.bukti;$('f-tanggal').value=today();$('f-bukti').value=t.bukti+'-K';
    $('f-uraian').value='Koreksi: '+t.uraian;$('f-jenis').value=t.jenis==='masuk'?'keluar':'masuk';$('f-jumlah').value=t.jumlah;
    $('bku-form-title').textContent='Koreksi '+t.bukti+': langkah 1 dari 2';
    $('f-cancel').textContent='Batal koreksi';$('f-cancel').hidden=false;
    $('koreksi-panduan').hidden=false;$('koreksi-lanjut').hidden=true;$('f-uraian').focus();
  }));
}
$('bku-search').addEventListener('input',renderBku);
$('f-cancel').addEventListener('click',resetForm);
function resetForm(){$('bku-form').reset();$('f-id').value='';$('f-koreksi-dari').value='';$('f-tanggal').value=today();$('bku-form-title').textContent='Tulis transaksi baru';$('f-cancel').hidden=true;const kp=$('koreksi-panduan');if(kp&&$('koreksi-lanjut').hidden)kp.hidden=true;}
$('koreksi-lanjut').addEventListener('click',()=>{resetForm();$('koreksi-panduan').hidden=true;$('koreksi-lanjut').hidden=true;
  $('bku-form-title').textContent='Langkah 2: catat transaksi pengganti';$('f-bukti').focus();
  $('bku-msg').textContent='Tulis transaksi yang benar sebagai draf baru, periksa, lalu finalkan.';});
$('bku-form').addEventListener('submit',e=>{
  e.preventDefault();
  if(!allowedViews.includes('bku')){bukaPanelTerkunci('bku');return;}
  const id=$('f-id').value,tanggal=$('f-tanggal').value,bukti=$('f-bukti').value.trim(),
        uraian=$('f-uraian').value.trim(),jenis=$('f-jenis').value,jumlah=Number($('f-jumlah').value);
  const msg=$('bku-msg');
  if(!validDate(tanggal)||!bukti||!uraian){msg.textContent='Periksa tanggal, nomor kwitansi, dan uraian transaksi. Ketiganya wajib diisi.';return;}
  if(!Number.isInteger(jumlah)||jumlah<=0||jumlah>1000000000000){msg.textContent='Jumlah harus berupa angka bulat lebih dari nol, tanpa titik dan tanpa koma.';return;}
  if(state.transaksi.some(t=>t.bukti.toLowerCase()===bukti.toLowerCase()&&t.id!==id)){
    msg.textContent='Nomor kwitansi '+bukti+' sudah dipakai transaksi lain. Gunakan nomor lain, atau periksa apakah transaksi ini sudah pernah dicatat.';return;}
  const koreksiDari=$('f-koreksi-dari').value||null;
  if(id){
    const t=state.transaksi.find(x=>x.id===id);
    if(t.status!=='draf'){msg.textContent='Transaksi ini sudah final dan tidak dapat diubah. Buat koreksi sebagai baris baru.';return;}
    Object.assign(t,{tanggal,bukti,uraian,jenis,jumlah});
    toast('Draf '+bukti+' diubah.');
  }else{
    state.transaksi.push({id:'t'+Date.now(),tanggal,bukti,uraian,jenis,jumlah,status:'draf',...(koreksiDari?{koreksiDari}:{})});
    toast('Draf '+bukti+' tersimpan. Draf belum mengubah saldo. Finalkan sesudah diperiksa.');
  }
  msg.textContent='';save();const idBaru=id||state.transaksi[state.transaksi.length-1].id;resetForm();renderAll();
  const rowBaru=document.querySelector(`tr[data-row="${idBaru}"]`);
  if(rowBaru){rowBaru.classList.add('sorot');rowBaru.scrollIntoView({block:'center'});}
});

/* SPJ */
function renderSpj(){
  const bulan=$('spj-bulan').value||monthOf(today());
  const rows=state.transaksi.filter(t=>t.status==='final'&&t.jenis==='keluar'&&monthOf(t.tanggal)===bulan)
    .sort((a,b)=>a.tanggal.localeCompare(b.tanggal));
  $('spj-head').innerHTML=`<div class="kop"><strong>${esc(state.sekolah.nama)}</strong>${state.sekolah.alamat?`<br>${esc(state.sekolah.alamat)}`:''}</div><p><strong>SPJ pengeluaran periode ${esc(bulan)}</strong></p>`;
  $('spj-ttd').innerHTML=`<div>Mengetahui,<br>Kepala Sekolah<br><br><br><strong>${esc(state.sekolah.kepsek||'........................')}</strong></div><div>Bendahara<br><br><br><br><strong>${esc(state.sekolah.bendahara||'........................')}</strong></div>`;
  $('spj-body').innerHTML=rows.length?rows.map(t=>`<tr><td>${esc(t.tanggal)}</td><td>${esc(t.bukti)}</td><td>${esc(t.uraian)}</td><td class="num">${rp(t.jumlah)}</td></tr>`).join('')
    :'<tr><td colspan="4"><div class="empty">Belum ada pengeluaran final pada periode ini, sehingga SPJ masih kosong. Periksa draf di BKU dan saldo. <button type="button" class="btn secondary small" id="spj-ke-bku">Periksa draf di BKU dan saldo</button></div></td></tr>';
  const keBku=$('spj-ke-bku');if(keBku)keBku.addEventListener('click',()=>go('bku'));
  const fin=state.transaksi.filter(t=>t.status==='final');
  const awal=fin.filter(t=>monthOf(t.tanggal)<bulan).reduce((a,t)=>a+(t.jenis==='masuk'?t.jumlah:-t.jumlah),0);
  const masuk=fin.filter(t=>t.jenis==='masuk'&&monthOf(t.tanggal)===bulan).reduce((a,t)=>a+t.jumlah,0);
  const keluar=rows.reduce((a,t)=>a+t.jumlah,0);
  $('spj-total').innerHTML=`Saldo awal periode: ${rp(awal)}. Penerimaan final: ${rp(masuk)}. <strong>Total pengeluaran final: ${rp(keluar)}</strong> dari ${rows.length} baris. Saldo akhir periode: ${rp(awal+masuk-keluar)}.`;
}
$('spj-bulan').addEventListener('change',renderSpj);
$('spj-print').addEventListener('click',()=>{if(!allowedViews.includes('spj')){bukaPanelTerkunci('spj');return;}printView('spj');});

/* Absensi */
function renderAbsensi(){
  const tgl=$('abs-tanggal').value||today();
  const hari=state.absensi[tgl]||{};
  $('abs-body').innerHTML=state.siswa.length?state.siswa.map(s=>`<tr><td>${esc(s.nama)}</td><td>${esc(s.rombel)}</td>
    <td>${['H','S','I','A'].map(k=>`<button type="button" class="att-btn" data-siswa="${esc(s.id)}" data-kode="${k}" aria-pressed="${hari[s.id]===k}" aria-label="${esc(s.nama)} ${{H:'hadir',S:'sakit',I:'izin',A:'alpa'}[k]}">${k}</button>`).join('')}</td></tr>`).join('')
    :'<tr><td colspan="3"><div class="empty">Daftar siswa masih kosong. Tambah siswa satu per satu atau impor daftar siswa dari berkas CSV. <button type="button" class="btn secondary small" id="abs-tambah">Tambah siswa</button> <button type="button" class="btn secondary small" id="abs-impor">Impor siswa CSV</button></div></td></tr>';
  const at=$('abs-tambah');if(at)at.addEventListener('click',()=>{const d=$('daftar-siswa');d.open=true;d.scrollIntoView();$('sw-nama').focus();});
  const ai=$('abs-impor');if(ai)ai.addEventListener('click',()=>go('data',{bagian:'data-impor'}));
  const dl=$('daftar-siswa-list');
  if(dl){dl.innerHTML=state.siswa.length?'<ul class="check">'+state.siswa.map(s=>`<li>${esc(s.nama)} (${esc(s.rombel)}) <button type="button" class="btn danger small" data-hapus-siswa="${esc(s.id)}">Hapus siswa siswa ini</button></li>`).join('')+'</ul>':'<p class="note">Daftar siswa masih kosong.</p>';}
  document.querySelectorAll('#daftar-siswa-list [data-hapus-siswa]').forEach(b=>b.addEventListener('click',async()=>{
    const sw=state.siswa.find(x=>x.id===b.dataset.hapusSiswa);
    if(!await konfirmasiOdner('Hapus siswa siswa','Hapus siswa '+(sw?sw.nama:'siswa')+'? Tanda absensi siswa ini juga akan dihapus.','Hapus siswa siswa',b))return;
    state.siswa=state.siswa.filter(x=>x.id!==b.dataset.hapusSiswa);
    Object.values(state.absensi).forEach(h=>delete h[b.dataset.hapusSiswa]);
    save();renderAll();toast('Siswa dihapus.');}));
  $('abs-body').querySelectorAll('.att-btn').forEach(b=>b.addEventListener('click',()=>{
    if(!state.absensi[tgl])state.absensi[tgl]={};
    const sebelum=state.absensi[tgl][b.dataset.siswa];
    state.absensi[tgl][b.dataset.siswa]=b.dataset.kode;save();renderAll();
    toast('Tanda absensi tersimpan. Rekap bulan ini sudah diperbarui.',{label:'Urungkan',fn:()=>{
      if(sebelum)state.absensi[tgl][b.dataset.siswa]=sebelum;else delete state.absensi[tgl][b.dataset.siswa];
      save();renderAll();toast('Tanda absensi dikembalikan seperti sebelumnya.');}});
  }));
  const bulan=monthOf(tgl);
  $('rekap-head').innerHTML=`<div class="kop"><strong>${esc(state.sekolah.nama)}</strong>${state.sekolah.alamat?`<br>${esc(state.sekolah.alamat)}`:''}</div>`;
  const namaBulan=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  $('rekap-title').textContent='Rekap '+namaBulan[Number(bulan.slice(5))-1]+' '+bulan.slice(0,4);
  $('rekap-body').innerHTML=state.siswa.map(s=>{
    const c={H:0,S:0,I:0,A:0};
    Object.entries(state.absensi).filter(([d])=>monthOf(d)===bulan).forEach(([,hari])=>{if(hari[s.id])c[hari[s.id]]++;});
    return `<tr><td>${esc(s.nama)}</td><td class="num">${c.H}</td><td class="num">${c.S}</td><td class="num">${c.I}</td><td class="num">${c.A}</td></tr>`;
  }).join('');
}
$('abs-tanggal').addEventListener('change',renderAbsensi);

/* Bukti */
function renderBukti(){
  const finalTx=state.transaksi.filter(t=>t.status==='final');
  $('bukti-list').innerHTML=state.butir.map(b=>`
    <div class="panel" style="margin:12px 0">
      <h3>${esc(b.nama)}</h3>
      <p>${b.tautan.length?`<span class="pill final">sudah ada bukti</span> ${b.tautan.length} tautan`:'<span class="pill draft">belum ada bukti</span>'}</p>
      <div class="toolbar">
        <div class="field"><label for="taut-${b.id}">Tautkan transaksi final</label>
        <select id="taut-${b.id}">${finalTx.length?finalTx.map(t=>`<option value="${t.id}">${esc(t.bukti)}, ${esc(t.uraian)}</option>`).join(''):'<option value="">Belum ada transaksi final</option>'}</select></div>
        <button class="btn small" data-taut="${b.id}">Tautkan transaksi ini</button>
      </div>
    </div>`).join('');
  $('bukti-list').querySelectorAll('[data-taut]').forEach(btn=>btn.addEventListener('click',()=>{
    const b=state.butir.find(x=>x.id===btn.dataset.taut);
    const val=$('taut-'+b.id).value;
    if(!val){toast('Belum ada transaksi final yang dapat ditautkan. Finalkan transaksi pada menu BKU dan saldo lebih dulu.');go('bku');return;}
    if(!b.tautan.includes(val))b.tautan.push(val);
    save();renderAll();toast('Transaksi sudah ditautkan ke butir bukti. Sekarang '+buktiSiap()+' dari '+state.butir.length+' butir sudah ada buktinya.');
  }));
}

/* Data */
async function sha256hex(text){
  if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
  let h=0x811c9dc5;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}
  return 'fnv1a-'+h.toString(16).padStart(8,'0')+'-'+text.length;
}
async function unduhBackup(pemicu){
  const bisaKeuangan=allowedViews.includes('bku'),bisaBukti=allowedViews.includes('bukti');
  const tidakIkut=[];
  if(!bisaKeuangan&&(state.transaksi.length||state.terkunciPaket.transaksi.length))tidakIkut.push('transaksi Laporan Dana BOS');
  if(!bisaBukti&&(state.butir.length||state.lampiran.length||state.terkunciPaket.butir.length||state.terkunciPaket.lampiran.length))tidakIkut.push('butir dan lampiran Akreditasi');
  const setuju=await konfirmasiOdner('Unduh salinan cadangan',
    'Berkas salinan cadangan ini tidak dilindungi kata sandi. Siapa pun yang mempunyai berkas ini dapat membaca isinya. Simpan berkas di tempat yang hanya dapat Anda akses.'+
    (tidakIkut.length?' Bagian di luar paket Anda tidak ikut diunduh: '+tidakIkut.join(', ')+'. Simpan berkas backup asal bila bagian itu masih diperlukan sesudah upgrade.':''),
    'Unduh backup',pemicu);
  if(!setuju)return false;
  const salinan=JSON.parse(JSON.stringify(state));
  if(!bisaKeuangan){salinan.transaksi=[];salinan.terkunciPaket.transaksi=[];}
  if(!bisaBukti){salinan.butir=[];salinan.lampiran=[];salinan.terkunciPaket.butir=[];salinan.terkunciPaket.lampiran=[];}
  const isi=JSON.stringify(salinan);
  const paket={app:'dewantoro-final',versi:3,paketAsal:paketAktif||'belum-aktif',bagianTerkunciTidakIkut:tidakIkut,dibuat:new Date().toISOString(),checksum:await sha256hex(isi),state:salinan};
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
    if(await sha256hex(JSON.stringify(s))!==data.checksum)throw new Error('kode pemeriksa tidak cocok, berkas berubah atau rusak');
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
    s.sekolah=(s.sekolah&&typeof s.sekolah==='object')?{nama:String(s.sekolah.nama||''),alamat:String(s.sekolah.alamat||''),kepsek:String(s.sekolah.kepsek||''),bendahara:String(s.sekolah.bendahara||'')}:state.sekolah;
    s.lampiran=Array.isArray(s.lampiran)?s.lampiran.filter(l=>l&&idOk(l.id)&&typeof l.nama==='string'&&typeof l.hash==='string'&&Number.isFinite(l.ukuran)&&l.ukuran>=0):[];
    s.terkunciPaket=(s.terkunciPaket&&typeof s.terkunciPaket==='object')?{transaksi:Array.isArray(s.terkunciPaket.transaksi)?s.terkunciPaket.transaksi:[],butir:Array.isArray(s.terkunciPaket.butir)?s.terkunciPaket.butir:[],lampiran:Array.isArray(s.terkunciPaket.lampiran)?s.terkunciPaket.lampiran:[]}:{transaksi:[],butir:[],lampiran:[]};
    state=s;pisahkanDataTerkunci(paketAktif);save();isiFormSekolah();renderAll();
    $('restore-msg').textContent='Backup pulih, kode pemeriksanya cocok.'+(allowedViews.includes('bku')?' Saldo kas sekarang '+rp(saldo())+'.':'');
    toast('Salinan cadangan sudah dipulihkan.');
  }catch(err){
    $('restore-msg').textContent='Berkas ditolak: '+err.message+'. Data yang sedang tampil tidak berubah.';
  }
  e.target.value='';
});
$('reset-btn').addEventListener('click',async e=>{
  if(!await konfirmasiOdner('Balik ke catatan awal','Balik ke catatan awal? '+state.transaksi.length+' transaksi, '+state.siswa.length+' siswa, dan seluruh absensi serta bukti yang sudah dicatat akan hilang. Kalau belum backup, batalkan dulu lalu tekan Unduh salinan cadangan.','Hapus siswa dan mulai lagi',e.currentTarget))return;
  state=seed();pisahkanDataTerkunci(paketAktif);save();resetForm();initDates();renderAll();
  $('reset-msg').textContent='Sudah balik ke catatan awal bawaan aplikasi.';toast('Balik ke catatan awal.');
});

function initDates(){
  $('f-tanggal').value=today();
  $('spj-bulan').value=monthOf(today());
  $('abs-tanggal').value=today();
}
function renderAll(){
  renderBeranda();
  if(allowedViews.includes('bku')){renderBku();renderSpj();}
  else{const bb=$('bku-body');if(bb)bb.innerHTML='';const sb=$('spj-body');if(sb)sb.innerHTML='';
    const bh=$('bku-head');if(bh)bh.innerHTML='';const sh=$('spj-head');if(sh)sh.innerHTML='';
    const st=$('spj-total');if(st)st.textContent='';}
  renderAbsensi();
  if(allowedViews.includes('bukti')){renderBukti();renderLampiran();}
  else{const bl=$('bukti-list');if(bl)bl.innerHTML='';const ll=$('lampiran-list');if(ll)ll.innerHTML='';}
}
initDates();save();renderAll();

/* ===== Final: sekolah, siswa, impor/ekspor, lampiran, cetak, aktivasi ===== */
function isiFormSekolah(){$('s-nama').value=state.sekolah.nama||'';$('s-alamat').value=state.sekolah.alamat||'';$('s-kepsek').value=state.sekolah.kepsek||'';$('s-bendahara').value=state.sekolah.bendahara||'';}
$('sekolah-form').addEventListener('submit',e=>{e.preventDefault();
  state.sekolah={nama:$('s-nama').value.trim(),alamat:$('s-alamat').value.trim(),kepsek:$('s-kepsek').value.trim(),bendahara:$('s-bendahara').value.trim()};
  save();renderAll();$('sekolah-msg').textContent='Tersimpan. Kop dan tanda tangan di cetakan memakai nama ini.';});
$('siswa-form').addEventListener('submit',e=>{e.preventDefault();
  const nama=$('sw-nama').value.trim(),rombel=$('sw-rombel').value.trim();if(!nama||!rombel)return;
  if(state.siswa.some(s=>s.nama.toLowerCase()===nama.toLowerCase()&&s.rombel.toLowerCase()===rombel.toLowerCase())){toast('Nama tersebut sudah ada pada rombel yang sama, sehingga tidak ditambahkan lagi.');return;}
  state.siswa.push({id:'s'+Date.now(),nama,rombel});save();e.target.reset();renderAll();toast(nama+' sudah masuk daftar siswa.');});
function parseCsv(text){
  const rows=[];let row=[],cell='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=c;}
    else if(c==='"')q=true;
    else if(c===','||c===';'){row.push(cell.trim());cell='';}
    else if(c==='\n'){row.push(cell.trim());rows.push(row);row=[];cell='';}
    else if(c!=='\r')cell+=c;}
  if(cell||row.length){row.push(cell.trim());rows.push(row);}
  return rows.filter(r=>r.some(c=>c!==''));
}
function parseJumlahCsv(raw){
  let t=String(raw??'').trim().replace(/^rp\.?\s*/i,'').replace(/\s+/g,'');
  if(!t||t.startsWith('-')||t.startsWith('+'))return NaN;
  if(/^\d{1,3}(\.\d{3})+(,0{1,2})?$/.test(t))t=t.replace(/\./g,'').replace(/,0{1,2}$/,'');
  else if(/^\d+(,0{1,2})?$/.test(t))t=t.replace(/,0{1,2}$/,'');
  else if(/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');
  else return NaN;
  const n=Number(t);
  return Number.isInteger(n)&&n>0?n:NaN;
}
const isHeader=r=>/nama|tanggal|bukti|uraian/i.test(r.join(' '))&&!/^\d{4}-\d{2}-\d{2}/.test(r[0]||'');
$('impor-siswa').addEventListener('change',async e=>{
  const f=e.target.files[0];if(!f)return;let ok=0,lewat=0;
  try{if(f.size>2*1024*1024)throw new Error('CSV lebih dari 2 MB');let rows=parseCsv(await f.text());if(rows.length&&isHeader(rows[0]))rows=rows.slice(1);
    rows.forEach(r=>{const[nama,rombel]=r;
      if(!nama||!rombel||state.siswa.some(s=>s.nama.toLowerCase()===nama.toLowerCase()&&s.rombel.toLowerCase()===rombel.toLowerCase())){lewat++;return;}
      state.siswa.push({id:'s'+Date.now()+ok,nama,rombel});ok++;});
    save();renderAll();$('impor-msg').textContent=`Impor siswa: ${ok} masuk, ${lewat} dilewati (dobel/kosong).`;
  }catch(err){$('impor-msg').textContent='Impor siswa gagal: berkasnya tidak terbaca atau terlalu besar. Periksa berkas CSV-nya, lalu coba lagi. Data yang sedang tampil tidak berubah.';}
  e.target.value='';});
$('impor-tx').addEventListener('change',async e=>{
  if(!allowedViews.includes('bku')){e.target.value='';bukaPanelTerkunci('bku');return;}
  const f=e.target.files[0];if(!f)return;let ok=0,lewat=0;
  try{if(f.size>2*1024*1024)throw new Error('CSV lebih dari 2 MB');let rows=parseCsv(await f.text());if(rows.length&&isHeader(rows[0]))rows=rows.slice(1);
    rows.forEach(r=>{let[tanggal,bukti,uraian,jenisRaw,jumlahRaw]=r;
      const dm=String(tanggal||'').match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
      if(dm)tanggal=dm[3]+'-'+dm[2].padStart(2,'0')+'-'+dm[1].padStart(2,'0');
      const jenis=/^\s*(masuk|terima|penerimaan)\s*$/i.test(jenisRaw||'')?'masuk':(/^\s*(keluar|pengeluaran)\s*$/i.test(jenisRaw||'')?'keluar':null);
      const jumlah=parseJumlahCsv(jumlahRaw);
      if(!validDate(tanggal)||!bukti||!uraian||!jenis||!Number.isInteger(jumlah)||jumlah<=0||jumlah>1000000000000||state.transaksi.some(t=>t.bukti.toLowerCase()===bukti.toLowerCase())){lewat++;return;}
      state.transaksi.push({id:'t'+Date.now()+ok,tanggal,bukti,uraian,jenis,jumlah,status:'draf'});ok++;});
    save();renderAll();$('impor-msg').textContent=`Impor transaksi: ${ok} masuk sebagai draf, ${lewat} dilewati (dobel/rusak). Periksa lalu finalkan satu per satu.`;
  }catch(err){$('impor-msg').textContent='Impor transaksi gagal: berkasnya tidak terbaca atau terlalu besar. Periksa berkas CSV-nya, lalu coba lagi. Data yang sedang tampil tidak berubah.';}
  e.target.value='';});
const csvCell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
function unduhCsv(nama,rows){const blob=new Blob(['\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\n')],{type:'text/csv'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nama;a.click();URL.revokeObjectURL(a.href);}
$('ekspor-tx').addEventListener('click',e=>{if(!allowedViews.includes('bku')){bukaPanelTerkunci('bku',e.currentTarget);return;}unduhCsv('transaksi-'+today()+'.csv',[['tanggal','bukti','uraian','jenis','jumlah','status'],...state.transaksi.map(t=>[t.tanggal,t.bukti,t.uraian,t.jenis,t.jumlah,t.status])]);toast('Transaksi terunduh sebagai CSV.');});
$('ekspor-rekap').addEventListener('click',()=>{const bulan=monthOf($('abs-tanggal').value||today());
  unduhCsv('rekap-'+bulan+'.csv',[['nama','rombel','hadir','sakit','izin','alpa'],...state.siswa.map(s=>{const c={H:0,S:0,I:0,A:0};
    Object.entries(state.absensi).filter(([d])=>monthOf(d)===bulan).forEach(([,h])=>{if(h[s.id])c[h[s.id]]++;});
    return [s.nama,s.rombel,c.H,c.S,c.I,c.A];})]);toast('Rekap terunduh sebagai CSV.');});
function renderLampiran(){
  const el=$('lampiran-list');if(!el)return;
  el.innerHTML=state.lampiran.length?'<ul class="check">'+state.lampiran.map(l=>`<li>${esc(l.nama)} (${Math.round(l.ukuran/1024)} KB) kode pemeriksa ${esc(l.hash.slice(0,12))}… ${l.butir?('tertaut: '+esc((state.butir.find(b=>b.id===l.butir)||{}).nama||'')):''}
    <select data-lamp-butir="${l.id}" aria-label="Butir untuk ${esc(l.nama)}">${state.butir.map(b=>`<option value="${b.id}">${esc(b.nama)}</option>`).join('')}</select>
    <button class="btn secondary small" data-lamp-taut="${l.id}">Tautkan lampiran ini</button></li>`).join('')+'</ul>'
    :'<div class="empty">Belum ada lampiran yang dicatat. Catat nama berkas lampiran pada formulir di atas.</div>';
  el.querySelectorAll('[data-lamp-taut]').forEach(b=>b.addEventListener('click',()=>{
    const l=state.lampiran.find(x=>x.id===b.dataset.lampTaut);
    const butir=el.querySelector(`[data-lamp-butir="${l.id}"]`).value;
    l.butir=butir;const bb=state.butir.find(x=>x.id===butir);
    if(bb&&!bb.tautan.includes('lamp:'+l.id))bb.tautan.push('lamp:'+l.id);
    save();renderAll();toast('Lampiran sudah ditautkan ke butir yang dipilih.');}));
}
$('lampiran-file').addEventListener('change',async e=>{
  if(!allowedViews.includes('bukti')){e.target.value='';bukaPanelTerkunci('bukti');return;}
  const f=e.target.files[0];if(!f)return;
  const buf=await f.arrayBuffer();
  const hash=(window.crypto&&crypto.subtle)
    ?[...new Uint8Array(await crypto.subtle.digest('SHA-256',buf))].map(x=>x.toString(16).padStart(2,'0')).join('')
    :await sha256hex(f.name+':'+f.size+':'+f.lastModified);
  if(state.lampiran.some(l=>l.hash===hash)){$('lampiran-msg').textContent='Berkas ini sudah pernah dicatat. Kode pemeriksa berkasnya sama.';e.target.value='';return;}
  state.lampiran.push({id:'l'+Date.now(),nama:f.name,ukuran:f.size,hash,butir:null});
  save();renderAll();$('lampiran-msg').textContent='Tercatat: '+f.name+'. Berkas asli tetap Anda simpan sendiri.';
  e.target.value='';});
$('bku-print').addEventListener('click',()=>{if(!allowedViews.includes('bku')){bukaPanelTerkunci('bku');return;}printView('bku');});
$('rekap-print').addEventListener('click',()=>printView('rekap'));
isiFormSekolah();renderLampiran();
const _contohTx=$('contoh-tx-link');
if(_contohTx)_contohTx.addEventListener('click',e=>{
  if(!allowedViews.includes('bku')){e.preventDefault();bukaPanelTerkunci('bku',_contohTx);}
});
const _wrapTx=$('impor-tx-wrap');
if(_wrapTx)_wrapTx.addEventListener('click',e=>{
  if(!allowedViews.includes('bku')){e.preventDefault();bukaPanelTerkunci('bku',_wrapTx.querySelector('label')||_wrapTx);}
});

function printView(target){
  if(target==='bku'&&!allowedViews.includes('bku')){bukaPanelTerkunci('bku');return;}
  if(target==='spj'&&!allowedViews.includes('spj')){bukaPanelTerkunci('spj');return;}
  document.body.dataset.print=target;
  const bersihkan=()=>{delete document.body.dataset.print;window.removeEventListener('afterprint',bersihkan);};
  window.addEventListener('afterprint',bersihkan);
  window.print();
  setTimeout(bersihkan,1000);
}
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
   Paket menentukan menu: guru=kelas, sekolah=+keuangan, akreditasi/cakupan semua=+bukti. */

function pisahkanDataTerkunci(paket){
  if(!state.terkunciPaket)state.terkunciPaket={transaksi:[],butir:[],lampiran:[]};
  const gabung=(aktif,terkunci)=>{const ids=new Set(aktif.map(x=>x.id));terkunci.forEach(x=>{if(!ids.has(x.id))aktif.push(x);});return aktif;};
  if(paket==='sekolah'||paket==='akreditasi'){state.transaksi=gabung(state.transaksi,state.terkunciPaket.transaksi);state.terkunciPaket.transaksi=[];}
  else if(state.transaksi.length){state.terkunciPaket.transaksi=gabung(state.terkunciPaket.transaksi,state.transaksi);state.transaksi=[];}
  if(paket==='akreditasi'){state.butir=gabung(state.butir,state.terkunciPaket.butir);state.lampiran=gabung(state.lampiran,state.terkunciPaket.lampiran);state.terkunciPaket.butir=[];state.terkunciPaket.lampiran=[];}
  else{
    if(state.butir.length){state.terkunciPaket.butir=gabung(state.terkunciPaket.butir,state.butir);state.butir=[];}
    if(state.lampiran.length){state.terkunciPaket.lampiran=gabung(state.terkunciPaket.lampiran,state.lampiran);state.lampiran=[];}
  }
}
const MENU_PAKET={guru:['beranda','absensi','data'],sekolah:['beranda','bku','spj','absensi','data'],
  akreditasi:['beranda','bku','spj','absensi','bukti','data']};
const NAMA_PAKET={guru:'Paket Guru',sekolah:'Paket Sekolah',akreditasi:'Paket Akreditasi'};
const MENU_PAKET_TEKS={guru:'Paket Guru: Absensi Guru dan Siswa, Data dan perangkat',
  sekolah:'Paket Sekolah: Absensi Guru dan Siswa, Laporan Dana BOS, Data dan perangkat',
  akreditasi:'Paket Akreditasi: Absensi Guru dan Siswa, Laporan Dana BOS, Akreditasi, Data dan perangkat'};
function badgeKunci(view){
  return ' <span class="badge-kunci">Terkunci '+PAKET_INFO[VIEW_PAKET[view]].nama+'</span>';
}
const RANK_PAKET={guru:0,sekolah:1,akreditasi:2};
function bangunMenu(paket,boleh){
  const statusUntuk=pid=>pid===paket?'Paket Anda':(RANK_PAKET[pid]<RANK_PAKET[paket]?'Sudah termasuk':'Belum termasuk');
  const item=(id,view,label,bagian,fokus)=>'<button type="button" class="folder-item" data-item-id="'+id+'" data-view="'+view+'"'+(bagian?' data-bagian="'+bagian+'"':'')+(fokus?' data-fokus="'+fokus+'"':'')+'>'+label+'</button>';
  const folder=(id,nama,status,isi,kelas,terbuka=true)=>'<div class="folder '+kelas+'" data-folder="'+id+'">'
    +'<button type="button" class="folder-toggle" data-folder-toggle="'+id+'" aria-expanded="'+terbuka+'" aria-controls="folder-isi-'+id+'">'
    +'<span class="folder-chevron" aria-hidden="true"></span><span class="folder-nama">'+nama+'</span>'
    +(status?'<span class="folder-status">'+status+'</span>':'')+'</button>'
    +'<div class="folder-isi" id="folder-isi-'+id+'"'+(terbuka?'':' hidden')+'>'+isi+'</div></div>';
  const toolFolder=(id,nama,items,terbuka)=>folder('tool-'+id,nama,'',items,'folder-tool',terbuka);
  const terkunci=(view,nama,pemilik)=>'<button type="button" class="menu-terkunci-baris folder-terkunci" data-terkunci-view="'+view+'" data-tool-terkunci="'+nama+'" aria-haspopup="dialog"><span class="folder-kunci" aria-hidden="true"></span><span>'+nama+'</span><span class="terkunci-keterangan">Terkunci \u00b7 terbuka di '+PAKET_INFO[pemilik].nama+'</span></button>';
  const toolAbsensi=()=>toolFolder('absensi','Absensi Guru dan Siswa',
    item('tandai-absensi','absensi','Tandai absensi')
    +item('rekap-bulan-ini','absensi','Rekap bulan ini','panel-rekap')
    +item('daftar-siswa','absensi','Daftar siswa','daftar-siswa')
    +item('impor-siswa-csv','data','Impor siswa CSV','data-impor','impor-siswa')
    +item('ekspor-rekap-csv','data','Ekspor rekap CSV','data-impor','ekspor-rekap')
    +item('cetak-rekap','absensi','Cetak rekap','panel-rekap','rekap-print'),paket==='guru');
  const toolData=()=>toolFolder('data','Data dan perangkat',
    item('salinan-cadangan','data','Salinan cadangan dan pulihkan','data-backup')
    +item('kop-sekolah','data','Kop sekolah','data-sekolah')
    +item('pasang-layar-utama','data','Pasang di layar utama','data-simpan')
    +item('lisensi-aktivasi','data','Lisensi dan aktivasi','data-lisensi')
    +item('batas-aplikasi','data','Batas aplikasi','data-batas'),false);
  const toolLaporan=()=>boleh.includes('bku')
    ?toolFolder('laporan-dana-bos','Laporan Dana BOS',
      item('bku-saldo','bku','BKU dan saldo')
      +item('spj-periode','spj','SPJ periode')
      +item('impor-transaksi-csv','data','Impor transaksi CSV','data-impor','impor-tx')
      +item('ekspor-transaksi-csv','data','Ekspor transaksi CSV','data-impor','ekspor-tx'),paket==='sekolah')
    :terkunci('bku','Laporan Dana BOS','sekolah');
  const toolAkreditasi=()=>boleh.includes('bukti')
    ?toolFolder('akreditasi','Akreditasi',
      item('bukti-akreditasi','bukti','Bukti akreditasi')
      +item('lampiran','bukti','Lampiran','lampiran-panel'),paket==='akreditasi')
    :terkunci('bukti','Akreditasi','akreditasi');
  const folderGuru=()=>folder('paket-guru','Paket Guru',statusUntuk('guru'),toolAbsensi()+toolData(),'folder-paket');
  const folderSekolah=()=>folder('paket-sekolah','Paket Sekolah',statusUntuk('sekolah'),
    toolLaporan(),'folder-paket');
  const folderAkreditasi=()=>folder('paket-akreditasi','Paket Akreditasi',statusUntuk('akreditasi'),
    toolAkreditasi(),'folder-paket');
  /* Tiga folder paket sejajar. Warisan dibaca dari status Sudah termasuk;
     tool/item paket bawah tidak disalin ke paket atas. */
  const pohon=folderGuru()+folderSekolah()+folderAkreditasi();
  let h='<div class="drawer-kepala"><span>Menu</span><button type="button" id="drawer-tutup">Tutup</button></div>'
    +'<button type="button" class="menu-hari-ini" data-view="beranda">Pekerjaan hari ini</button>'
    +'<div class="folder-pohon" aria-label="Paket, tool, dan item">'+pohon+'</div>'
    +'<div class="menu-kaki"><a href="https://dewantoro.vvpp.cc/bantuan.html">Bantuan</a><span id="menu-status-paket">'+PAKET_INFO[paket].nama+' aktif</span><a id="btn-upgrade-header" href="https://dewantoro.vvpp.cc/harga.html#beli">Naik paket</a></div>';
  $('menu').innerHTML=h;
  tandaiAktif(viewAktif,undefined,itemAktif||undefined);
}
function tandaiMenuTerkunci(paket,boleh){
  /* Impor/ekspor transaksi terlihat terkunci untuk Guru, tidak bisa dipakai. */
  const txTerkunci=!boleh.includes('bku');
  const wrap=$('impor-tx-wrap'),ekspor=$('ekspor-tx'),contoh=$('contoh-tx-link'),impor=$('impor-tx');
  [wrap,ekspor,contoh].forEach(el=>{if(el)el.classList.toggle('menu-terkunci',txTerkunci);});
  if(impor)impor.disabled=txTerkunci;
  if(ekspor){ekspor.setAttribute('aria-disabled',txTerkunci?'true':'false');
    if(!ekspor.dataset.labelAsli)ekspor.dataset.labelAsli=ekspor.textContent.trim();
    ekspor.innerHTML=esc(ekspor.dataset.labelAsli)+(txTerkunci?badgeKunci('bku'):'');}
  if(contoh){contoh.setAttribute('aria-disabled',txTerkunci?'true':'false');
    if(!contoh.dataset.labelAsli)contoh.dataset.labelAsli=contoh.textContent.trim();
    contoh.innerHTML=esc(contoh.dataset.labelAsli)+(txTerkunci?badgeKunci('bku'):'');}
  if(wrap){
    let badge=wrap.querySelector(':scope > .badge-kunci');
    if(txTerkunci&&!badge){badge=document.createElement('span');badge.className='badge-kunci';
      badge.textContent='Terkunci Paket Sekolah';wrap.appendChild(badge);}
    if(!txTerkunci&&badge)badge.remove();
  }
}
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
    const up=$('upgrade-info');
    if(up){
      if(paket==='akreditasi')up.innerHTML='<p>Paket Anda sudah yang tertinggi. Perangkat tambahan Rp149.000 per perangkat untuk sekolah pemakai yang sama.</p>';
      else{
        const jalur=paket==='guru'
          ?'Naik ke Paket Sekolah +Rp500.000 membuka Laporan Dana BOS. Upgrade langsung ke Paket Akreditasi +Rp1.000.000 membuka Laporan Dana BOS dan Akreditasi.'
          :'Naik ke Paket Akreditasi +Rp500.000 membuka Akreditasi.';
        up.innerHTML='<p>'+jalur+' Perangkat tambahan Rp149.000 per perangkat.</p>';
      }
    }
  }else{
    if(el)el.textContent='Belum aktif · data di browser ini';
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
    paketAktif=paket;pisahkanDataTerkunci(paket);save();
    const boleh=MENU_PAKET[paket]||MENU_PAKET.guru;
    allowedViews=boleh;
    /* Koreksi sekat r10: semua menu/tools utama terlihat. Yang di luar
       paket bertanda Terkunci Paket X dan kliknya membuka panel upgrade;
       isinya tidak dirender, tidak bisa diisi/diimpor/diekspor/dicetak. */
    tandaiMenuTerkunci(paket,boleh);
    bangunMenu(paket,boleh);
    renderAll();kepalaAplikasi(s);
    if(!boleh.includes(viewAktif))go('beranda');else tandaiAktif(viewAktif);
  }else{
    paketAktif=null;allowedViews=[];
    tutupPanelTerkunci();renderAll();
  }
}
document.addEventListener('toolssekolah:aktivasi' ,e=>terapkanAktivasi(e.detail));
if(window.ToolsSekolahGate&&typeof window.ToolsSekolahGate.status==='function')terapkanAktivasi(window.ToolsSekolahGate.status());
else{terapkanAktivasi(null);const lm=$('lock-msg');if(lm)lm.textContent='Bagian aktivasi gagal dimuat, sehingga aplikasi tetap terkunci. Muat ulang halaman ini. Bila tetap gagal, hubungi penjual dan sebutkan versi aplikasi '+VERSI_BUILD+'.';}
renderErrorLog();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))
  navigator.serviceWorker.register('sw.js').catch(()=>{});
