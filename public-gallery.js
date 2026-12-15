(() => {
  'use strict';

  const url = window.SUPABASE_URL;
  const key = window.SUPABASE_ANON_KEY;
  const status = document.getElementById('galleryStatus');
  const activityEl = document.getElementById('activityGallery');
  const momentsEl = document.getElementById('momentsGallery');
  const bucket = 'school-gallery';

  function showMessage(target, icon, title, detail) {
    if (!target) return;
    const empty = document.createElement('div');
    empty.className = 'gallery-empty';
    const symbol = document.createElement('span');
    symbol.setAttribute('aria-hidden', 'true');
    symbol.textContent = icon;
    const heading = document.createElement('b');
    heading.textContent = title;
    const description = document.createElement('p');
    description.textContent = detail;
    empty.append(symbol, heading, description);
    target.replaceChildren(empty);
  }

  if (!url || !key || url.startsWith('GANTI_') || key.startsWith('GANTI_')) {
    if (status) status.textContent = 'Dokumentasi foto asli sekolah ditampilkan di sini. Galeri tambahan dapat dikelola oleh admin setelah layanan online dihubungkan.';
    return;
  }

  if (!window.supabase?.createClient) {
    if (status) status.textContent = 'Layanan galeri belum dapat dimuat. Periksa koneksi internet.';
    return;
  }

  const client = window.supabase.createClient(url, key);
  const dateFormatter = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' });
  const fullDateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  let lightbox = null;
  let lightboxImage = null;
  let lightboxCaption = null;
  let lightboxCount = null;
  let lightboxItems = [];
  let lightboxIndex = 0;
  let lightboxOpener = null;
  let previousBodyOverflow = '';

  function ensureLightbox() {
    if (lightbox) return;
    lightbox = document.createElement('div');
    lightbox.className = 'gallery-lightbox';
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');

    const backdrop = document.createElement('button');
    backdrop.className = 'gallery-lightbox-backdrop';
    backdrop.type = 'button';
    backdrop.setAttribute('aria-label', 'Tutup foto');

    const dialog = document.createElement('section');
    dialog.className = 'gallery-lightbox-dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'galleryLightboxCaption');

    const head = document.createElement('header');
    head.className = 'gallery-lightbox-head';
    lightboxCaption = document.createElement('p');
    lightboxCaption.className = 'gallery-lightbox-caption';
    lightboxCaption.id = 'galleryLightboxCaption';
    lightboxCount = document.createElement('span');
    lightboxCount.className = 'gallery-lightbox-count';
    const close = document.createElement('button');
    close.className = 'gallery-lightbox-close';
    close.type = 'button';
    close.textContent = 'Tutup';
    close.setAttribute('aria-label', 'Tutup tampilan foto');
    head.append(lightboxCaption, lightboxCount, close);

    const imageWrap = document.createElement('div');
    imageWrap.className = 'gallery-lightbox-image-wrap';
    lightboxImage = document.createElement('img');
    lightboxImage.className = 'gallery-lightbox-image';
    lightboxImage.alt = '';
    imageWrap.append(lightboxImage);

    const controls = document.createElement('div');
    controls.className = 'gallery-lightbox-controls';
    const previous = document.createElement('button');
    previous.type = 'button';
    previous.textContent = '← Sebelumnya';
    previous.setAttribute('aria-label', 'Foto sebelumnya');
    const next = document.createElement('button');
    next.type = 'button';
    next.textContent = 'Berikutnya →';
    next.setAttribute('aria-label', 'Foto berikutnya');
    controls.append(previous, next);

    dialog.append(head, imageWrap, controls);
    lightbox.append(backdrop, dialog);
    document.body.append(lightbox);

    const closeLightbox = () => {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = previousBodyOverflow;
      lightboxItems = [];
      lightboxOpener?.focus();
      lightboxOpener = null;
    };
    const show = index => {
      if (!lightboxItems.length) return;
      lightboxIndex = (index + lightboxItems.length) % lightboxItems.length;
      const item = lightboxItems[lightboxIndex];
      lightboxImage.src = client.storage.from(bucket).getPublicUrl(item.file_path).data.publicUrl;
      lightboxImage.alt = item.caption || 'Foto dokumentasi TK Islam Bina Taqwa';
      lightboxCaption.textContent = item.caption || 'Momen TK Islam Bina Taqwa';
      lightboxCount.textContent = (lightboxIndex + 1) + ' / ' + lightboxItems.length;
      previous.disabled = lightboxItems.length < 2;
      next.disabled = lightboxItems.length < 2;
    };
    const openLightbox = (items, index, opener) => {
      lightboxItems = items;
      lightboxOpener = opener;
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      lightbox.hidden = false;
      lightbox.setAttribute('aria-hidden', 'false');
      show(index);
      close.focus();
    };
    backdrop.addEventListener('click', closeLightbox);
    close.addEventListener('click', closeLightbox);
    previous.addEventListener('click', () => show(lightboxIndex - 1));
    next.addEventListener('click', () => show(lightboxIndex + 1));
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        show(lightboxIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        show(lightboxIndex + 1);
      } else if (event.key === 'Tab') {
        const focusable = [close, previous, next].filter(button => !button.disabled);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    lightbox.openPhoto = openLightbox;
  }

  function makeCard(item, items, index) {
    const figure = document.createElement('figure');
    figure.className = 'gallery-card';
    const image = document.createElement('img');
    image.src = client.storage.from(bucket).getPublicUrl(item.file_path).data.publicUrl;
    image.alt = item.caption || 'Foto kegiatan TK Islam Bina Taqwa';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-haspopup', 'dialog');
    image.setAttribute('aria-label', 'Perbesar foto: ' + image.alt);
    const open = () => {
      ensureLightbox();
      lightbox.openPhoto(items, index, image);
    };
    image.addEventListener('click', open);
    image.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    });

    const caption = document.createElement('figcaption');
    const title = document.createElement('strong');
    title.textContent = item.caption || 'Momen TK Bina Taqwa';
    caption.appendChild(title);
    if (item.event_date) {
      const date = document.createElement('small');
      date.textContent = fullDateFormatter.format(new Date(item.event_date + 'T00:00:00'));
      caption.appendChild(date);
    }
    figure.append(image, caption);
    return figure;
  }

  function renderAlbums(data, target) {
    target.replaceChildren();
    if (!data?.length) {
      showMessage(target, '🌿', target === activityEl ? 'Belum ada foto kegiatan' : 'Belum ada momen penting', 'Foto dokumentasi sekolah akan ditampilkan di bagian ini.');
      return;
    }

    const groups = new Map();
    data.forEach(item => {
      const key = item.event_date ? item.event_date.slice(0, 7) : 'undated';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    });

    groups.forEach((items, key) => {
      const album = document.createElement('section');
      album.className = 'gallery-album-group';
      const heading = document.createElement('div');
      heading.className = 'gallery-album-heading';
      const label = document.createElement('strong');
      if (key === 'undated') {
        label.textContent = target === activityEl ? 'Dokumentasi lainnya' : 'Tanggal belum ditentukan';
      } else {
        const [year, month] = key.split('-').map(Number);
        label.textContent = dateFormatter.format(new Date(year, month - 1, 1));
      }
      const count = document.createElement('span');
      count.textContent = items.length + (items.length === 1 ? ' foto' : ' foto');
      heading.append(label, count);
      const grid = document.createElement('div');
      grid.className = 'gallery-grid gallery-album-grid';
      items.forEach((item, index) => grid.appendChild(makeCard(item, items, index)));
      album.append(heading, grid);
      target.appendChild(album);
    });
  }

  async function loadGallery(category, target) {
    if (!target) return null;
    target.setAttribute('aria-busy', 'true');
    const { data, error } = await client.from('gallery_photos')
      .select('id, category, caption, event_date, file_path, created_at')
      .eq('category', category)
      .order('event_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });
    target.setAttribute('aria-busy', 'false');
    if (error) {
      showMessage(target, '🌿', 'Galeri belum tersedia', 'Silakan coba lagi nanti.');
      return error;
    }
    renderAlbums(data || [], target);
    return null;
  }

  async function loadOrganization() {
    const chart = document.querySelector('.org-chart');
    if (!chart) return;
    const { data, error } = await client.from('organization_members')
      .select('role_key, role_title, full_name, file_path, sort_order')
      .order('sort_order', { ascending: true });
    if (error || !data || data.length === 0) return;

    const roleOrder = ['chair','principal','treasurer','secretary','teacher1','teacher2'];
    const byRole = Object.fromEntries(data.map(item => [item.role_key, item]));
    const labels = {
      chair: ['PENGURUS YAYASAN','Ketua Yayasan'],
      principal: ['PIMPINAN SEKOLAH','Kepala Sekolah'],
      treasurer: ['KEUANGAN','Bendahara'],
      secretary: ['ADMINISTRASI','Sekretaris'],
      teacher1: ['TENAGA PENDIDIK','Guru 1'],
      teacher2: ['TENAGA PENDIDIK','Guru 2']
    };
    function person(role) {
      const item = byRole[role];
      const [level, title] = labels[role];
      const article = document.createElement('article');
      article.className = 'org-person-card' + (role === 'chair' ? ' org-leader-card' : role === 'principal' ? ' org-principal-card' : '');
      const img = document.createElement('img');
      img.className = 'org-person-photo';
      img.src = item ? client.storage.from(bucket).getPublicUrl(item.file_path).data.publicUrl : 'foto-placeholder.svg';
      img.alt = 'Foto ' + title;
      img.loading = 'lazy';
      img.decoding = 'async';
      const info = document.createElement('div');
      info.className = 'org-person-info';
      const levelEl = document.createElement('span');
      levelEl.className = 'org-level';
      levelEl.textContent = level;
      const heading = document.createElement('h3');
      heading.textContent = title;
      const name = document.createElement('p');
      name.textContent = item?.full_name || 'Belum diisi';
      info.append(levelEl, heading, name);
      article.append(img, info);
      return article;
    }
    chart.replaceChildren();
    const first = document.createElement('div');
    first.className = 'org-level-row org-level-one';
    first.append(person('chair'));
    const line1 = document.createElement('div');
    line1.className = 'org-down-line';
    line1.setAttribute('aria-hidden','true');
    const second = document.createElement('div');
    second.className = 'org-level-row org-level-two';
    second.append(person('principal'));
    const line2 = document.createElement('div');
    line2.className = 'org-down-line org-branch-line';
    line2.setAttribute('aria-hidden','true');
    const team = document.createElement('div');
    team.className = 'org-team-grid';
    roleOrder.slice(2).forEach(role => team.append(person(role)));
    chart.append(first, line1, second, line2, team);
  }

  Promise.all([
    loadGallery('activity', activityEl),
    loadGallery('moment', momentsEl)
  ]).then(async errors => {
    await loadOrganization();
    if (status) status.textContent = errors.some(Boolean)
      ? 'Sebagian galeri belum dapat dimuat. Silakan kunjungi kembali.'
      : 'Foto galeri dikelola oleh admin resmi TK Islam Bina Taqwa. Ketuk foto untuk melihat ukuran penuh.';
  }).catch(error => {
    console.error('Gagal memuat dokumentasi sekolah:', error);
    if (status) status.textContent = 'Dokumentasi sekolah belum dapat dimuat. Silakan coba beberapa saat lagi.';
  });
})();
