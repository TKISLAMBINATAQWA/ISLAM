/* Register the school's installable app shell. */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
 window.addEventListener('load', () => {
  navigator.serviceWorker.register('/sw.js', { scope: '/' })
   .catch(error => console.warn('PWA service worker registration failed:', error));
 });
}

/* App navigation and native PWA installation */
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
 const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
 const showButtons=()=>installButtons.forEach(button=>{button.hidden=false;button.style.display='flex';});
 const setLabel=value=>installButtons.forEach(button=>{const label=button.querySelector('span');if(label)label.textContent=value;});
 const showInstallHelp=()=>{
  let panel=document.getElementById('pwaInstallHelp');
  if(!panel){
   panel=document.createElement('div');
   panel.id='pwaInstallHelp';
   panel.setAttribute('role','dialog');
   panel.setAttribute('aria-modal','true');
   panel.setAttribute('aria-labelledby','pwaInstallTitle');
   panel.innerHTML='<div class="pwa-install-backdrop" data-close-install></div><section class="pwa-install-card"><button class="pwa-install-close" type="button" aria-label="Tutup" data-close-install>×</button><div class="pwa-install-symbol" aria-hidden="true">↓</div><h2 id="pwaInstallTitle">Pasang Aplikasi TK ISLAM BINA TAQWA</h2><p>Aplikasi dapat dipasang langsung jika browser menyediakan tombol instalasi.</p><ol><li>Buka situs ini melalui Google Chrome.</li><li>Tekan menu titik tiga <strong>⋮</strong> di kanan atas.</li><li>Pilih <strong>Install app</strong> atau <strong>Tambahkan ke layar utama</strong>.</li><li>Konfirmasi pemasangan.</li></ol><p class="pwa-install-note">Jika pilihan belum tersedia, pastikan koneksi internet aktif dan coba lagi beberapa saat kemudian.</p></section>';
   document.body.appendChild(panel);
   panel.addEventListener('click',event=>{if(event.target.closest('[data-close-install]'))panel.remove();});
  }
 };
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  deferredPrompt=event;
  showButtons();
  setLabel('Pasang Aplikasi');
 });
 installButtons.forEach(button=>button.addEventListener('click',async()=>{
  if(standalone()){setLabel('Sudah Terpasang');return;}
  if(deferredPrompt){
   try{
    deferredPrompt.prompt();
    const choice=await deferredPrompt.userChoice;
    deferredPrompt=null;
    if(choice?.outcome==='accepted')setLabel('Terpasang');
   }catch(error){
    console.warn('PWA install prompt unavailable:',error);
    deferredPrompt=null;
    showInstallHelp();
   }
   return;
  }
  showInstallHelp();
 }));
 window.addEventListener('appinstalled',()=>setLabel('Terpasang'));
 if(standalone())setLabel('Sudah Terpasang');
 showButtons();
})();
