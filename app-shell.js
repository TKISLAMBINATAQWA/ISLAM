/* App navigation and PWA installation support. */
(() => {
 const items=[...document.querySelectorAll('.app-nav-item')];
 const sections=items.map(item=>document.getElementById(item.dataset.appTarget)).filter(Boolean);
 const activate=id=>items.forEach(item=>{const active=item.dataset.appTarget===id;item.classList.toggle('is-active',active);if(active)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current');});
 if('IntersectionObserver' in window && sections.length){
  const observer=new IntersectionObserver(entries=>{const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(visible)activate(visible.target.id);},{rootMargin:'-22% 0px -58% 0px',threshold:[0,.15,.35,.6]});
  sections.forEach(section=>observer.observe(section));
 }
 items.forEach(item=>item.addEventListener('click',()=>activate(item.dataset.appTarget)));
 const install=document.getElementById('appInstallButton');if(!install)return;
 let deferredPrompt=null;
 // Keep the button visible on mobile; browser support determines whether native prompt is available.
 install.hidden=false;
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredPrompt=event;install.hidden=false;});
 install.addEventListener('click',async()=>{
  if(deferredPrompt){deferredPrompt.prompt();const choice=await deferredPrompt.userChoice;deferredPrompt=null;if(choice&&choice.outcome==='accepted')install.hidden=false;return;}
  window.alert('Jika pemasangan otomatis belum tersedia, buka menu Chrome (⋮), lalu pilih Install app atau Tambahkan ke layar utama. Pastikan situs dibuka melalui Chrome.');
 });
 window.addEventListener('appinstalled',()=>{deferredPrompt=null;install.hidden=false;});
})();