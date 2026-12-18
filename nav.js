/* DewantoroLABS r15: penanda aktif chip + tab paket. Menu aplikasi ada di app.js. */
/* Item aktif di grup rel: hash bila cocok, selain itu item pertama grup halaman ini. */
(function(){
  document.querySelectorAll('.rel .grup-btn[aria-current="true"]').forEach(function(btn){
    var panel=document.getElementById(btn.getAttribute('aria-controls'));if(!panel)return;
    var links=[].slice.call(panel.querySelectorAll('a'));
    var cocok=links.filter(function(a){return location.hash&&a.getAttribute('href').endsWith(location.hash);})[0]||links[0];
    if(cocok)cocok.setAttribute('aria-current','page');
  });
})();

/* r11: tab paket Guru/Sekolah/Akreditasi, keyboard panah/Home/End. */
(function(){
  document.querySelectorAll('[data-paket-tabs]').forEach(function(root){
    var tabs=[].slice.call(root.querySelectorAll('[data-paket-tab]'));
    var panels=[].slice.call(root.querySelectorAll('[data-paket-panel]'));
    function pilih(tab,fokus){
      tabs.forEach(function(t){var on=t===tab;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;});
      panels.forEach(function(p){p.hidden=p.dataset.paketPanel!==tab.dataset.paketTab;});
      if(fokus)tab.focus();
    }
    tabs.forEach(function(tab,i){
      tab.addEventListener('click',function(){pilih(tab,false);});
      tab.addEventListener('keydown',function(e){
        var j=null;
        if(e.key==='ArrowRight')j=(i+1)%tabs.length;
        if(e.key==='ArrowLeft')j=(i-1+tabs.length)%tabs.length;
        if(e.key==='Home')j=0;
        if(e.key==='End')j=tabs.length-1;
        if(j!==null){e.preventDefault();pilih(tabs[j],true);}
      });
    });
    var awal=new URLSearchParams(location.search).get('paket');
    var t=tabs.filter(function(x){return x.dataset.paketTab===awal;})[0];
    if(t)pilih(t,false);
  });
})();

/* r11: rujukan "Termasuk Paket ..." berpindah tab tanpa duplikasi isi. */
(function(){
  document.querySelectorAll('[data-paket-goto]').forEach(function(a){
    a.addEventListener('click',function(e){
      var root=a.closest('[data-paket-tabs]');if(!root)return;
      var tab=root.querySelector('[data-paket-tab="'+a.dataset.paketGoto+'"]');
      if(tab){e.preventDefault();tab.click();tab.focus();}
    });
  });
})();
