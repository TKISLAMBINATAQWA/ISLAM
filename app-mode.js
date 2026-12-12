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



  // Menu Sekolah menampilkan bagian asli di area konten khusus, tanpa menggandakan isi.
  const contentView = document.getElementById('schoolContentView');
  const contentSlot = document.getElementById('schoolContentSlot');
  const contentTitle = document.getElementById('schoolContentTitle');
  const contentClose = document.getElementById('schoolContentClose');
  const originalSchoolHub = document.querySelector('.school-app-hub[aria-label="Menu utama sekolah"]');
  const sectionPlaceholders = new WeakMap();
  let activeSchoolSection = null;
  let activeSchoolTile = null;

  const restoreSchoolSection = () => {
    if (!activeSchoolSection) return;
    const placeholder = sectionPlaceholders.get(activeSchoolSection);
    if (placeholder?.parentNode) {
      placeholder.parentNode.insertBefore(activeSchoolSection, placeholder);
      placeholder.remove();
    }
    sectionPlaceholders.delete(activeSchoolSection);
    activeSchoolSection = null;
    if (originalSchoolHub) originalSchoolHub.hidden = false;
  };

  const closeSchoolContent = () => {
    restoreSchoolSection();
    if (contentView) contentView.hidden = true;
    if (activeSchoolTile) {
      activeSchoolTile.classList.remove('is-content-open');
      activeSchoolTile.setAttribute('aria-expanded', 'false');
      activeSchoolTile = null;
    }
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  };

  document.querySelectorAll('.app-quick-tile[data-open-details], .app-quick-tile[data-scroll-profile]').forEach((tile) => {
    tile.setAttribute('aria-expanded', 'false');
    tile.addEventListener('click', (event) => {
      const target = document.querySelector(tile.getAttribute('href'));
      const section = target?.closest('section');
      if (!target || !section || !contentView || !contentSlot) return;
      event.preventDefault();

      if (activeSchoolSection !== section) {
        restoreSchoolSection();
        const placeholder = document.createComment('school-section-original-position');
        section.parentNode.insertBefore(placeholder, section);
        sectionPlaceholders.set(section, placeholder);
        contentSlot.appendChild(section);
        activeSchoolSection = section;
      }

      if (originalSchoolHub) originalSchoolHub.hidden = true;
      const label = tile.querySelector('span:last-child')?.textContent?.trim() || 'Konten Sekolah';
      const heading = section.querySelector('.section-heading h2')?.textContent?.trim();
      if (contentTitle) contentTitle.textContent = heading || label;
      section.querySelectorAll('details').forEach((item) => { item.open = !target.matches('details') || item === target; });
      contentView.hidden = false;

      if (activeSchoolTile && activeSchoolTile !== tile) {
        activeSchoolTile.classList.remove('is-content-open');
        activeSchoolTile.setAttribute('aria-expanded', 'false');
      }
      activeSchoolTile = tile;
      tile.classList.add('is-content-open');
      tile.setAttribute('aria-expanded', 'true');
      history.replaceState(null, '', tile.getAttribute('href'));
      contentView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  contentClose?.addEventListener('click', closeSchoolContent);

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
