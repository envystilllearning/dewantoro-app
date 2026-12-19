(function(){
 var LAMA='https://app.dewantoro.vvpp.cc',BARU='https://www.dewantoro.vvpp.cc';
 var msg=document.getElementById('msg'),btn=document.getElementById('mulai');
 function semuaData(){var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);o[k]=localStorage.getItem(k);}return o;}
 if(location.origin===LAMA){
  msg.textContent='Halaman ini siap menyalin aktivasi dan data dari alamat lama. Tekan tombol untuk membuka alamat baru.';
  btn.textContent='Buka alamat baru dan salin data';
  btn.onclick=function(){window.open(BARU+'/migrasi.html?dari=app','_blank');};
  window.addEventListener('message',function(e){
   if(e.origin!==BARU||!e.data||e.data.jenis!=='dewantoro-minta-migrasi')return;
   e.source.postMessage({jenis:'dewantoro-data-migrasi',data:semuaData()},BARU);
   msg.textContent='Data sudah dikirim ke alamat baru. Periksa halaman alamat baru sampai aktivasi dan data terbaca.';
  });
 }else if(location.origin===BARU){
  btn.onclick=function(){
   msg.textContent='Membuka alamat lama untuk mengambil aktivasi dan data...';
   var w=window.open(LAMA+'/migrasi.html','dewantoro-migrasi-lama');
   if(!w){msg.textContent='Popup diblokir browser. Izinkan popup untuk alamat ini, lalu tekan tombol lagi.';return;}
   var coba=0,timer=setInterval(function(){coba++;try{w.postMessage({jenis:'dewantoro-minta-migrasi'},LAMA);}catch(e){}if(coba>40){clearInterval(timer);msg.textContent='Alamat lama belum menjawab. Pastikan Anda memakai browser dan perangkat yang sama, lalu coba lagi.';}},500);
   window.addEventListener('message',function terima(e){
    if(e.origin!==LAMA||!e.data||e.data.jenis!=='dewantoro-data-migrasi')return;
    clearInterval(timer);window.removeEventListener('message',terima);
    var data=e.data.data||{},n=0;
    Object.keys(data).forEach(function(k){if(typeof data[k]==='string'){localStorage.setItem(k,data[k]);n++;}});
    msg.textContent='Selesai. '+n+' bagian data tersalin, termasuk ID instalasi dan aktivasi. Membuka aplikasi...';
    setTimeout(function(){location.href='/';},1200);
   });
  };
  if(new URLSearchParams(location.search).get('dari')==='app')btn.click();
 }else{
  msg.textContent='Halaman migrasi hanya bekerja di app.dewantoro.vvpp.cc dan www.dewantoro.vvpp.cc.';
  btn.disabled=true;
 }
})();
