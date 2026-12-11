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
   }
   return;
  }
 }));
 window.addEventListener('appinstalled',()=>setLabel('Terpasang'));
 if(standalone())setLabel('Sudah Terpasang');
 showButtons();
})();
