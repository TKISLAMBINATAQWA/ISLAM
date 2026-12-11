/* Register the school's installable app shell. */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
 window.addEventListener('load', () => {
  navigator.serviceWorker.register('/sw.js', { scope: '/' })
   .catch(error => console.warn('PWA service worker registration failed:', error));
 });
}

/* Reliable mobile PWA install control */
(() => {
 const items=[...document.querySelectorAll('.app-nav-item')];
 const sections=items.map(item=>document.getElementById(item.dataset.appTarget)).filter(Boolean);
 const activate=id=>items.forEach(item=>{
  const active=item.dataset.appTarget===id;
  item.classList.toggle('is-active',active);
  if(active)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current');
 });
 if('IntersectionObserver' in window && sections.length){
  const observer=new IntersectionObserver(entries=>{
   const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
   if(visible)activate(visible.target.id);
  },{rootMargin:'-22% 0px -58% 0px',threshold:[0,.15,.35,.6]});
  sections.forEach(section=>observer.observe(section));
 }
 items.forEach(item=>item.addEventListener('click',()=>activate(item.dataset.appTarget)));
 const installButtons=[...document.querySelectorAll('#appInstallButton')];
 if(!installButtons.length)return;
 let deferredPrompt=null;
 const showButtons=()=>installButtons.forEach(button=>{button.hidden=false;button.style.display='flex';});
 showButtons();
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();deferredPrompt=event;showButtons();
 });
 installButtons.forEach(button=>button.addEventListener('click',async()=>{
  if(deferredPrompt){
   deferredPrompt.prompt();
   const choice=await deferredPrompt.userChoice;
   deferredPrompt=null;
   if(choice?.outcome==='accepted')button.querySelector('span')?.replaceChildren('Terpasang');
   return;
  }
  const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  if(standalone){window.alert('Aplikasi TK ISLAM BINA TAQWA sudah terpasang di perangkat ini.');return;}
  window.alert('Untuk memasang aplikasi: buka menu Chrome (⋮), lalu pilih “Install app” atau “Tambahkan ke layar utama”. Jika pilihan belum muncul, buka situs ini langsung melalui Google Chrome dan pastikan koneksi internet aktif.');
 }));
 window.addEventListener('appinstalled',()=>installButtons.forEach(button=>{const label=button.querySelector('span');if(label)label.textContent='Terpasang';}));
})();
