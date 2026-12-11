/* App-like behaviours for mobile: splash, greeting, quick menu, standalone mode. */
(() => {
  const root = document.documentElement;
  const splash = document.getElementById('appSplash');

  const hideSplash = () => {
    if (!root.classList.contains('show-splash')) return;
    root.classList.add('splash-leaving');
    sessionStorage.setItem('tkSplashShown', '1');
    window.setTimeout(() => {
      root.classList.remove('show-splash', 'splash-leaving');
      splash?.remove();
    }, 450);
  };
  if (root.classList.contains('show-splash')) {
    const minDelay = new Promise((resolve) => window.setTimeout(resolve, 900));
    const loaded = document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
    Promise.race([Promise.all([minDelay, loaded]), new Promise((r) => window.setTimeout(r, 2200))]).then(hideSplash);
  } else {
    splash?.remove();
  }

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isStandalone) root.classList.add('is-standalone');

  const greetingText = document.getElementById('appGreetingText');
  const greetingDate = document.getElementById('appGreetingDate');
  if (greetingText && greetingDate) {
    const hourFormatter = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', hourCycle: 'h23' });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const timeFormatter = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const updateGreeting = () => {
      const now = new Date();
      const hour = Number(hourFormatter.format(now));
      const period = hour < 11 ? 'pagi' : hour < 15 ? 'siang' : hour < 18 ? 'sore' : 'malam';
      greetingText.textContent = `Selamat ${period}, Ayah & Bunda`;
      greetingDate.textContent = dateFormatter.format(now);
      const clock = document.getElementById('appGreetingClock');
      if (clock) clock.textContent = timeFormatter.format(now);
    };
    updateGreeting();
    window.setInterval(updateGreeting, 1000);
  }



  // Menu Profil harus berhenti tepat di kartu Profil Sekolah, bukan di Sambutan.
  const profileTile = document.querySelector('.app-quick-tile[data-scroll-profile]');
  profileTile?.addEventListener('click', (event) => {
    const section = document.getElementById('profilSekolah');
    if (!section) return;
    event.preventDefault();
    history.replaceState(null, '', '#profilSekolah');
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.querySelectorAll('.app-quick-tile[data-open-details]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const target = document.querySelector(tile.getAttribute('href'));
      const details = target?.matches('details') ? target : target?.querySelector('details');
      if (details) details.open = true;
    });
  });

  const poemTile = document.querySelector('.app-quick-tile[data-play-poem]');
  poemTile?.addEventListener('click', () => {
    const toggle = document.getElementById('tkMusicToggle');
    const audio = document.getElementById('tkSchoolMusic');
    if (toggle && audio?.paused) toggle.click();
  });

  document.querySelectorAll('.app-quick-tile, .app-nav-item, .app-install-button').forEach((element) => {
    element.addEventListener('click', () => {
      if ('vibrate' in navigator && window.matchMedia('(max-width: 700px)').matches) navigator.vibrate(8);
    });
  });
})();
