/* Register the PWA service worker as soon as the app shell loads. */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
 navigator.serviceWorker.register('/sw.js', { scope: '/' })
  .catch(error => console.warn('PWA service worker registration failed:', error));
}

/* App navigation and one-tap native installation */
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
 let installPrompt=null;
 const setInstalled=()=>installButtons.forEach(button=>{
  const label=button.querySelector('span');
  if(label)label.textContent='Terpasang';
 });
 const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;

 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  installPrompt=event;
  installButtons.forEach(button=>{button.hidden=false;button.style.display='flex';});
 });

 installButtons.forEach(button=>button.addEventListener('click',event=>{
  event.preventDefault();
  event.stopPropagation();
  if(isStandalone()){setInstalled();return;}
  if(!installPrompt){console.info('Install prompt is not available in this browser session.');return;}
  const promptEvent=installPrompt;
  installPrompt=null;
  try{
   const result=promptEvent.prompt();
   Promise.resolve(result).then(()=>promptEvent.userChoice).then(choice=>{
    if(choice && choice.outcome==='accepted')setInstalled();
   }).catch(error=>console.warn('PWA install prompt failed:',error));
  }catch(error){
   console.warn('PWA install prompt failed:',error);
  }
 }));

 window.addEventListener('appinstalled',setInstalled);
 if(isStandalone())setInstalled();
 installButtons.forEach(button=>{button.hidden=false;button.style.display='flex';});
})();
