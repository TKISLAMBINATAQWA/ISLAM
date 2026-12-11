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
 let statusTimer=null;
 const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
 const showButtons=()=>installButtons.forEach(button=>{button.hidden=false;button.style.display='flex';});
 const setLabel=value=>installButtons.forEach(button=>{const label=button.querySelector('span');if(label)label.textContent=value;});
 const showInstallStatus=message=>{
  let status=document.getElementById('appInstallStatus');
  if(!status){
   status=document.createElement('div');
   status.id='appInstallStatus';
   status.setAttribute('role','status');
   status.setAttribute('aria-live','polite');
   Object.assign(status.style,{
    position:'fixed',left:'50%',bottom:'calc(86px + env(safe-area-inset-bottom, 0px))',
    transform:'translateX(-50%)',width:'min( calc(100% - 32px), 420px)',
    padding:'14px 16px',borderRadius:'16px',background:'#123f2b',color:'#fff',
    font:'600 14px/1.5 system-ui,sans-serif',textAlign:'center',
    boxShadow:'0 10px 30px rgba(0,0,0,.22)',zIndex:'99999'
   });
   document.body.appendChild(status);
  }
  status.textContent=message;
  status.hidden=false;
  clearTimeout(statusTimer);
  statusTimer=setTimeout(()=>{status.hidden=true;},6500);
 };
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  deferredPrompt=event;
  showButtons();
 });
 installButtons.forEach(button=>button.addEventListener('click',async()=>{
  if(standalone()){setLabel('Sudah Terpasang');showInstallStatus('Aplikasi TK ISLAM BINA TAQWA sudah terpasang di perangkat ini.');return;}
  if(!deferredPrompt){
   showInstallStatus('Chrome belum menyediakan pemasangan langsung saat ini. Buka menu Chrome (⋮), lalu pilih “Tambahkan ke layar utama” atau “Install app”.');
   return;
  }
  try{
   const promptEvent=deferredPrompt;
   deferredPrompt=null;
   await promptEvent.prompt();
   const choice=await promptEvent.userChoice;
   if(choice?.outcome==='accepted'){
    setLabel('Terpasang');
    showInstallStatus('Aplikasi berhasil ditambahkan. Silakan buka dari ikon aplikasi di layar utama.');
   }else{
    showInstallStatus('Pemasangan belum dilanjutkan. Kamu bisa menekan Pasang lagi kapan saja jika Chrome menyediakan opsi tersebut.');
   }
  }catch(error){
   console.warn('PWA install prompt unavailable:',error);
   showInstallStatus('Chrome belum dapat membuka pemasangan langsung. Coba melalui menu Chrome (⋮) → “Tambahkan ke layar utama”.');
  }
 }));
 window.addEventListener('appinstalled',()=>{
  setLabel('Terpasang');
  showInstallStatus('Aplikasi TK ISLAM BINA TAQWA berhasil dipasang.');
 });
 if(standalone())setLabel('Terpasang');
 showButtons();
})();
