/* Register the school's installable app shell. */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
 window.addEventListener('load', () => {
  navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
   .then(registration => registration.update())
   .catch(error => console.warn('PWA service worker registration failed:', error));
 });
}

/* Reliable mobile PWA install control */
(() => {
 const items=[...document.querySelectorAll('.app-nav-item[data-app-target]')];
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
})();


/* Install the app when the browser supports native PWA installation. */
(() => {
 const button = document.getElementById('appInstallButton');
 if (!button) return;

 const isInstalled = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.matchMedia('(display-mode: fullscreen)').matches ||
  window.navigator.standalone === true;

 const syncButton = () => {
  const installed = isInstalled();
  button.hidden = installed || !window.__tkInstallPrompt;
  button.disabled = false;
 };

 const promptInstall = async () => {
  if (isInstalled()) {
   button.hidden = true;
   return;
  }
  const promptEvent = window.__tkInstallPrompt;
  if (!promptEvent) {
   const note = document.createElement('div');
   note.className = 'app-install-toast';
   note.setAttribute('role', 'status');
   note.textContent = 'Instalasi belum tersedia di browser ini. Buka situs melalui Chrome dan coba lagi.';
   document.body.appendChild(note);
   window.setTimeout(() => note.remove(), 4200);
   return;
  }
  button.disabled = true;
  try {
   await promptEvent.prompt();
   await promptEvent.userChoice;
  } catch (error) {
   console.warn('PWA install prompt was not completed:', error);
  } finally {
   window.__tkInstallPrompt = null;
   syncButton();
  }
 };

 button.addEventListener('click', promptInstall);
 window.addEventListener('tk-install-ready', syncButton);
 window.addEventListener('appinstalled', () => {
  window.__tkInstallPrompt = null;
  button.hidden = true;
  button.disabled = false;
 });
 const standaloneQuery = window.matchMedia('(display-mode: standalone)');
 if (standaloneQuery.addEventListener) standaloneQuery.addEventListener('change', syncButton);
 else if (standaloneQuery.addListener) standaloneQuery.addListener(syncButton);
 syncButton();
})();
