/* App navigation and PWA installation support. */
(() => {
  const items = [...document.querySelectorAll('.app-nav-item')];
  const sections = items.map(item => document.getElementById(item.dataset.appTarget)).filter(Boolean);
  const activate = id => items.forEach(item => {
    const active = item.dataset.appTarget === id;
    item.classList.toggle('is-active', active);
    if (active) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current');
  });
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
      if (visible) activate(visible.target.id);
    }, {rootMargin:'-22% 0px -58% 0px', threshold:[0,.15,.35,.6]});
    sections.forEach(section => observer.observe(section));
  }
  items.forEach(item => item.addEventListener('click', () => activate(item.dataset.appTarget)));
  const install = document.getElementById('appInstallButton');
  if (!install) return;
  let deferredPrompt = null;
  install.hidden = window.matchMedia('(display-mode: standalone)').matches;
  window.addEventListener('beforeinstallprompt', event => {event.preventDefault(); deferredPrompt=event; install.hidden=false;});
  install.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      deferredPrompt=null;
      if (choice && choice.outcome==='accepted') install.hidden=true;
      return;
    }
    window.alert('Untuk memasang aplikasi TK Islam Bina Taqwa, buka menu browser (⋮), lalu pilih Tambahkan ke layar utama atau Install app. Jika pilihan belum muncul, buka situs ini melalui Chrome dan coba kembali.');
  });
  window.addEventListener('appinstalled', () => {deferredPrompt=null; install.hidden=true;});
})();