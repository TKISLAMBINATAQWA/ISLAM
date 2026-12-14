const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
const sheetBackdrop = document.getElementById('appSheetBackdrop');

const setMenuOpen = (isOpen) => {
  if (!menuButton || !nav) return;
  nav.classList.toggle('open', isOpen);
  document.body.classList.toggle('menu-sheet-open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Tutup menu' : 'Buka menu');
  if (sheetBackdrop) sheetBackdrop.hidden = !isOpen;
  if (isOpen) requestAnimationFrame(() => nav.querySelector('a[href]')?.focus());
  else menuButton.focus();
};

menuButton?.addEventListener('click', () => setMenuOpen(!nav.classList.contains('open')));
sheetBackdrop?.addEventListener('click', () => setMenuOpen(false));
document.addEventListener('keydown', (event) => {
  if (!nav?.classList.contains('open')) return;
  if (event.key === 'Escape') { event.preventDefault(); setMenuOpen(false); return; }
  if (event.key !== 'Tab') return;
  const links = [...nav.querySelectorAll('a[href]')];
  if (!links.length) return;
  const first = links[0], last = links[links.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
document.getElementById('year').textContent = new Date().getFullYear();

// Jam dan tanggal sekolah: menggunakan zona waktu Lombok (WITA / Asia/Makassar).
(() => {
  const dateElement = document.getElementById('schoolClockDate');
  const timeElement = document.getElementById('schoolClockTime');
  if (!dateElement || !timeElement) return;

  const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  const timeFormatter = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
  const hourFormatter = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    hour: '2-digit',
    hourCycle: 'h23'
  });

  const updateSchoolClock = () => {
    const now = new Date();
    const hour = Number(hourFormatter.format(now));
    const timeParts = timeFormatter.formatToParts(now);
    const clockTime = timeParts
      .filter((part) => part.type === 'hour' || part.type === 'minute')
      .map((part) => part.value)
      .join('.');
    const period = hour < 4 ? 'dini hari'
      : hour < 11 ? 'pagi'
      : hour < 15 ? 'siang'
      : hour < 18 ? 'sore'
      : 'malam';

    dateElement.textContent = dateFormatter.format(now);
    timeElement.textContent = clockTime + ' ' + period;
  };

  updateSchoolClock();
  window.setInterval(updateSchoolClock, 1000);
})();

// Reveal elemen ketika masuk ke layar.
const revealTargets = document.querySelectorAll(
  '.value-card, .program-card, .activity, .contact-item, .enroll-card'
);
revealTargets.forEach((element) => element.classList.add('reveal'));

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((element) => observer.observe(element));
} else {
  revealTargets.forEach((element) => element.classList.add('visible'));
}



// Dua galeri terpisah: foto kegiatan harian dan momen penting sekolah.
function setupPhotoGallery(inputId, galleryId, emptyMessage) {
  const input = document.getElementById(inputId);
  const gallery = document.getElementById(galleryId);
  if (!input || !gallery) return;

  input.addEventListener('change', (event) => {
    const files = Array.from(event.target.files || []).filter(file => file.type.startsWith('image/'));
    if (!files.length) return;

    const empty = gallery.querySelector('.gallery-empty');
    if (empty) empty.remove();

    files.forEach((file) => {
      const imageUrl = URL.createObjectURL(file);
      const figure = document.createElement('figure');
      figure.className = 'gallery-card';

      const image = document.createElement('img');
      image.src = imageUrl;
      image.alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
      image.loading = 'lazy';

      const caption = document.createElement('figcaption');
      caption.textContent = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');

      figure.append(image, caption);
      gallery.appendChild(figure);
    });
    event.target.value = '';
  });
}

setupPhotoGallery('activityUpload', 'activityGallery', 'Foto kegiatan');
setupPhotoGallery('momentsUpload', 'momentsGallery', 'Momen penting');
