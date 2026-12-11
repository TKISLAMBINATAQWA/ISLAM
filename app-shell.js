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
 let deferredPrompt=window.__tkBinaTaqwaInstallPrompt||null;
 const showButtons=()=>installButtons.forEach(button=>{button.hidden=false;button.style.display='flex';});
 showButtons();
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  deferredPrompt=event;
  window.__tkBinaTaqwaInstallPrompt=event;
  showButtons();
 });
 installButtons.forEach(button=>button.addEventListener('click',async()=>{
  const installEvent=deferredPrompt||window.__tkBinaTaqwaInstallPrompt;
  if(installEvent){
   deferredPrompt=null;
   window.__tkBinaTaqwaInstallPrompt=null;
   try{
    const promptResult=installEvent.prompt();
    const choicePromise=installEvent.userChoice;
    await promptResult;
    const choice=await choicePromise;
    if(choice?.outcome==='accepted'){
     button.querySelector('span')?.replaceChildren('Terpasang');
    }
    return;
   }catch(error){
    console.warn('Native app installation prompt was not available:',error);
   }
  }
  openInstallSheet();
 }));
 const sheet=document.getElementById('appInstallSheet');
 const steps=document.getElementById('appInstallSteps');
 const backdrop=document.getElementById('appSheetBackdrop');
 const closeButton=document.getElementById('appInstallClose');
 const closeInstallSheet=()=>{
  if(!sheet)return;
  sheet.classList.remove('is-open');
  document.body.classList.remove('install-sheet-open');
  if(backdrop&&!document.body.classList.contains('menu-sheet-open'))backdrop.hidden=true;
  window.setTimeout(()=>{if(!sheet.classList.contains('is-open'))sheet.hidden=true;},260);
 };
 function openInstallSheet(){
  if(!sheet||!steps)return;
  const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const items=standalone
   ?['Aplikasi TK Islam Bina Taqwa sudah terpasang di perangkat ini.','Buka kapan saja dari ikon di layar utama.']
   :isIOS
    ?['Buka situs ini melalui Safari.','Ketuk tombol Bagikan (kotak dengan panah ke atas).','Pilih “Tambah ke Layar Utama”, lalu ketuk “Tambah”.']
    :['Buka menu browser Chrome (titik tiga di pojok kanan atas).','Pilih “Instal aplikasi” atau “Tambahkan ke layar utama”.','Ketuk “Instal”. Ikon sekolah akan muncul di layar utama.'];
  steps.replaceChildren(...items.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
  sheet.hidden=false;
  if(backdrop)backdrop.hidden=false;
  document.body.classList.add('install-sheet-open');
  requestAnimationFrame(()=>sheet.classList.add('is-open'));
  closeButton?.focus({preventScroll:true});
 }
 closeButton?.addEventListener('click',closeInstallSheet);
 backdrop?.addEventListener('click',closeInstallSheet);
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&sheet?.classList.contains('is-open'))closeInstallSheet();});
 window.addEventListener('appinstalled',()=>installButtons.forEach(button=>{const label=button.querySelector('span');if(label)label.textContent='Terpasang';}));
})();
