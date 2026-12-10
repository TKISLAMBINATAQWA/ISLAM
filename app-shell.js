/* App-style navigation and optional PWA installation; separate from school data logic. */
(() => {
 const items=[...document.querySelectorAll('.app-nav-item')];
 const sections=items.map(item=>document.getElementById(item.dataset.appTarget)).filter(Boolean);
 const activate=id=>items.forEach(item=>{const active=item.dataset.appTarget===id;item.classList.toggle('is-active',active);if(active)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current')});
 if('IntersectionObserver' in window && sections.length){
  const observer=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(visible)activate(visible.target.id)},{rootMargin:'-22% 0px -58% 0px',threshold:[0,.15,.35,.6]});
  sections.forEach(section=>observer.observe(section));
 }
 items.forEach(item=>item.addEventListener('click',()=>activate(item.dataset.appTarget)));
 let deferredPrompt=null;
 const install=document.getElementById('appInstallButton');
 if(!install)return;
 const isStandalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
 if(isStandalone)install.hidden=true;
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredPrompt=event;install.hidden=false});
 install.addEventListener('click',async()=>{
  if(deferredPrompt){
   deferredPrompt.prompt();
   const choice=await deferredPrompt.userChoice;
   deferredPrompt=null;
   if(choice&&choice.outcome==='accepted')install.hidden=true;
   return;
  }
  const isApple=/iphone|ipad|ipod/i.test(navigator.userAgent);
  const steps=isApple
   ? 'Di Safari, tekan tombol Bagikan, lalu pilih “Tambahkan ke Layar Utama”.'
   : 'Di Chrome Android, tekan menu ⋮ di pojok kanan atas, lalu pilih “Instal aplikasi” atau “Tambahkan ke layar utama”.';
  window.alert('Cara memasang aplikasi TK Islam Bina Taqwa:\\n\\n'+steps+'\\n\\nJika pilihan belum muncul, buka website ini langsung melalui browser Chrome atau Safari.');
 });
 window.addEventListener('appinstalled',()=>{deferredPrompt=null;install.hidden=true});
})();