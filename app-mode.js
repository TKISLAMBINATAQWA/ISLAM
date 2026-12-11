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


  // Compact live weather for the school's location (Sikur, Lombok Timur).
  const weatherRoot = document.getElementById('appWeather');
  if (weatherRoot) {
    const weatherText = (code) => {
      if (code === 0) return 'Cerah';
      if ([1, 2].includes(code)) return 'Cerah berawan';
      if (code === 3) return 'Berawan';
      if ([45, 48].includes(code)) return 'Berkabut';
      if ([51, 53, 55, 56, 57].includes(code)) return 'Gerimis';
      if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Hujan';
      if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Hujan salju';
      if ([95, 96, 99].includes(code)) return 'Badai petir';
      return 'Kondisi berubah';
    };
    const weatherSvg = (code) => {
      if ([0, 1].includes(code)) return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="8"/><path d="M24 3v6M24 39v6M3 24h6M39 24h6M9.2 9.2l4.3 4.3m21 21 4.3 4.3m0-29.6-4.3 4.3m-21 21-4.3 4.3"/></svg>';
      if ([2, 3, 45, 48].includes(code)) return '<svg viewBox="0 0 48 48"><path d="M13 34h23a8 8 0 0 0 0-16 12 12 0 0 0-23-2 9 9 0 0 0 0 18Z"/></svg>';
      if ([95, 96, 99].includes(code)) return '<svg viewBox="0 0 48 48"><path d="M12 29h24a8 8 0 0 0 0-16 12 12 0 0 0-23-2 9 9 0 0 0-1 18Z"/><path d="m26 27-7 11h7l-3 8 10-13h-7l3-6"/></svg>';
      if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return '<svg viewBox="0 0 48 48"><path d="M12 29h24a8 8 0 0 0 0-16 12 12 0 0 0-23-2 9 9 0 0 0-1 18Z"/><path d="m17 35-2 5m12-5-2 5m12-5-2 5"/></svg>';
      return '<svg viewBox="0 0 48 48"><path d="M13 34h23a8 8 0 0 0 0-16 12 12 0 0 0-23-2 9 9 0 0 0 0 18Z"/></svg>';
    };
    const dayLabel = (isoDate) => new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', weekday: 'short' }).format(new Date(isoDate + 'T12:00:00+08:00'));
    const loadWeather = async () => {
      try {
        const url = 'https://api.open-meteo.com/v1/forecast?latitude=-8.65&longitude=116.47&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FMakassar&forecast_days=3';
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) throw new Error('Weather service unavailable');
        const data = await response.json();
        const current = data.current;
        document.getElementById('appWeatherTemp').textContent = Math.round(current.temperature_2m) + '°';
        document.getElementById('appWeatherDesc').textContent = weatherText(current.weather_code);
        document.getElementById('appWeatherHumidity').textContent = Math.round(current.relative_humidity_2m) + '%';
        document.getElementById('appWeatherWind').textContent = Math.round(current.wind_speed_10m);
        document.getElementById('appWeatherIcon').innerHTML = weatherSvg(current.weather_code);
        const forecast = data.daily.time.map((date, index) => {
          const label = index === 0 ? 'Hari ini' : dayLabel(date);
          return '<span class="app-weather-day"><b>' + label + '</b><i>' + weatherSvg(data.daily.weather_code[index]) + '</i><strong>' + Math.round(data.daily.temperature_2m_max[index]) + '° <small>' + Math.round(data.daily.temperature_2m_min[index]) + '°</small></strong></span>';
        }).join('');
        document.getElementById('appWeatherForecast').innerHTML = forecast;
        const updated = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
        document.getElementById('appWeatherUpdated').textContent = 'Diperbarui ' + updated + ' WITA · Sumber Open-Meteo';
      } catch (error) {
        document.getElementById('appWeatherDesc').textContent = 'Cuaca belum dapat dimuat';
        document.getElementById('appWeatherUpdated').textContent = 'Periksa koneksi internet untuk melihat prakiraan.';
      }
    };
    loadWeather();
    window.setInterval(loadWeather, 30 * 60 * 1000);
  }

  document.querySelectorAll('.app-quick-tile[data-open-details]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const target = document.querySelector(tile.getAttribute('href'));
      const details = target?.querySelector('details');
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
