(() => {
  const pageTitles = {
    profil: 'Profil Sekolah',
    visi: 'Visi Sekolah',
    misi: 'Misi Sekolah',
    tujuan: 'Tujuan Sekolah',
    struktur: 'Struktur Organisasi Sekolah',
    kegiatan: 'Kegiatan Sekolah',
    galeri: 'Galeri Kenangan',
    program: 'Program Pembelajaran'
  };
  const pageDescriptions = {
    profil: 'Kenali profil, lingkungan belajar, dan identitas TK Islam Bina Taqwa di Otak Bangket, Sikur, Lombok Timur.',
    visi: 'Visi TK Islam Bina Taqwa: membangun generasi peduli lingkungan, berbudaya, cerdas, dan berkarakter Islami.',
    misi: 'Pelajari misi pendidikan TK Islam Bina Taqwa dalam membangun adab, kepedulian, budaya, dan kemampuan anak.',
    tujuan: 'Tujuan pendidikan TK Islam Bina Taqwa untuk mendampingi perkembangan anak secara menyeluruh.',
    struktur: 'Kenali keluarga besar, pimpinan, pengurus, dan tenaga pendidik TK Islam Bina Taqwa.',
    kegiatan: 'Lihat dokumentasi kegiatan belajar, bermain, dan pengalaman anak-anak TK Islam Bina Taqwa.',
    galeri: 'Galeri foto kegiatan dan momen penting keluarga besar TK Islam Bina Taqwa.',
    program: 'Program pembelajaran TK Islam Bina Taqwa: agama, seni dan kreativitas, logika dan bahasa, serta motorik.'
  };
  const section = new URLSearchParams(window.location.search).get('section') || 'profil';
  const main = document.getElementById('schoolPageContent');
  if (!main) return;
  const title = pageTitles[section];
  function showPageError(message) {
    const box = document.createElement('div');
    box.className = 'school-page-error';
    const copy = document.createElement('p');
    copy.textContent = message;
    const back = document.createElement('a');
    back.className = 'school-page-back';
    back.href = 'index.html#menuSekolah';
    back.textContent = 'Kembali ke Menu Sekolah';
    box.append(copy, back);
    main.replaceChildren(box);
  }
  function setMeta(selector, attribute, value, content) {
    let element = document.head.querySelector(selector);
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute(attribute, value);
      document.head.appendChild(element);
    }
    element.setAttribute('content', content);
  }
  if (!title) {
    showPageError('Halaman yang diminta tidak ditemukan. Silakan kembali ke Menu Sekolah.');
    return;
  }
  document.title = title + ' | TK Islam Bina Taqwa';
  const description = pageDescriptions[section] || pageDescriptions.profil;
  const canonicalUrl = window.location.origin + window.location.pathname + '?section=' + encodeURIComponent(section);
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;
  setMeta('meta[name="description"]', 'name', 'description', description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', document.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMeta('meta[property="og:image"]', 'property', 'og:image', window.location.origin + '/web.png');
  setMeta('meta[property="og:locale"]', 'property', 'og:locale', 'id_ID');
  setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', document.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', window.location.origin + '/web.png');

  const activeBottomNav = ['profil','visi','misi','tujuan','struktur','program'].includes(section)
    ? 'profil'
    : section;
  document.querySelectorAll('[data-school-nav]').forEach(item => {
    const active = item.dataset.schoolNav === activeBottomNav;
    item.classList.toggle('is-active', active);
    if (active) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Gagal memuat layanan pendukung.'));
      document.body.appendChild(script);
    });
  }

  const visualDetails = {
    profil: ['assets/characters/profil.png', 'Kenali lingkungan belajar yang hangat dan ramah anak.'],
    visi: ['assets/characters/visi-misi-tujuan.png', 'Menumbuhkan anak yang cerdas, peduli, dan berkarakter islami.'],
    misi: ['assets/characters/visi-misi-tujuan.png', 'Belajar melalui kebiasaan baik, kepedulian, dan kebersamaan.'],
    tujuan: ['assets/characters/visi-misi-tujuan.png', 'Mendampingi setiap anak tumbuh sehat, ceria, dan percaya diri.'],
    struktur: ['assets/characters/struktur.png', 'Mengenal guru dan keluarga besar TK Islam Bina Taqwa.'],
    kegiatan: ['assets/characters/kegiatan.png', 'Setiap kegiatan menjadi pengalaman belajar yang menyenangkan.'],
    galeri: ['assets/characters/galeri.png', 'Dokumentasi foto asli menyimpan cerita setiap momen.'],
    program: ['assets/characters/program.png', 'Belajar, bereksplorasi, dan mengembangkan kreativitas sejak dini.']
  };

  function addVisualIntro() {
    const detail = visualDetails[section];
    if (!detail) return;
    const intro = document.createElement('aside');
    intro.className = 'school-visual-intro school-visual-' + section;
    intro.setAttribute('aria-label', 'Ilustrasi ' + title);
    const eyebrow = document.createElement('span');
    eyebrow.className = 'school-visual-eyebrow';
    eyebrow.textContent = 'TK ISLAM BINA TAQWA';
    const caption = document.createElement('p');
    caption.className = 'school-visual-caption';
    caption.textContent = detail[1];
    const img = document.createElement('img');
    img.className = 'school-visual-image';
    img.src = detail[0];
    img.alt = '';
    img.width = 180;
    img.height = 150;
    img.loading = 'eager';
    img.decoding = 'async';
    img.onerror = () => intro.remove();
    intro.append(eyebrow, caption, img);

    const titleWrap = document.createElement('div');
    titleWrap.className = 'school-page-title-wrap';
    titleWrap.setAttribute('aria-label', 'Judul halaman ' + title);

    const titleIcon = document.createElement('span');
    titleIcon.className = 'school-page-title-icon';
    titleIcon.setAttribute('aria-hidden', 'true');
    titleIcon.innerHTML = '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 12.5c6.3-2.1 12-.9 17 3.2v25c-5-4.1-10.7-5.3-17-3.2v-25Z" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M41 12.5c-6.3-2.1-12-.9-17 3.2v25c5-4.1 10.7-5.3 17-3.2v-25Z" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 15.7v25M14 19l5 1.4M14 25l5 1.4M34 19l-5 1.4M34 25l-5 1.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M34.5 5.5c-5.8.2-9.2 3.1-10.5 8.8 5.8-.2 9.2-3.1 10.5-8.8Z" fill="#7DBB79" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';

    const pageHeading = document.createElement('h1');
    pageHeading.className = 'school-page-title';
    pageHeading.textContent = title;
    pageHeading.id = 'schoolPageTitle';

    titleWrap.append(titleIcon, pageHeading);
    main.prepend(intro);
    main.prepend(titleWrap);
  }

  async function render() {
    try {
      const response = await fetch('school-content.html', { cache: 'no-store' });
      if (!response.ok) throw new Error('Konten sekolah belum dapat dimuat.');
      const source = await response.text();
      const parsed = new DOMParser().parseFromString(source, 'text/html');
      let content;

      if (['profil','visi','misi','tujuan'].includes(section)) {
        const profile = parsed.querySelector('#profilSekolah');
        if (!profile) throw new Error('Bagian profil sekolah tidak ditemukan.');
        content = profile.cloneNode(true);
        if (section === 'profil') {
          content.querySelectorAll('.school-info-disclosure').forEach(item => { item.open = true; });
        }
        if (section !== 'profil') {
          content.querySelectorAll('.school-info-heading, #profilSekolah > .section-heading').forEach(heading => heading.remove());
          const selected = content.querySelector('#' + section + 'SekolahPanel');
          if (!selected) throw new Error('Konten ' + title + ' tidak ditemukan.');
          content.querySelectorAll('.school-info-disclosure').forEach(item => {
            if (item !== selected) item.remove();
          });
          selected.open = true;
        }
      } else {
        content = parsed.getElementById(section);
        if (!content) throw new Error('Konten ' + title + ' tidak ditemukan.');
        content = content.cloneNode(true);
        content.querySelectorAll('details').forEach(item => { item.open = true; });
        // Semua halaman kategori memakai isi langsung, bukan accordion bertingkat.
      }

      // Tampilkan judul yang jelas untuk setiap isi visi, misi, dan tujuan.
      if (['profil','visi','misi','tujuan'].includes(section)) {
        const panelTitles = { visi: 'Visi Sekolah', misi: 'Misi Sekolah', tujuan: 'Tujuan Sekolah' };
        content.querySelectorAll('.school-info-disclosure').forEach(panel => {
          const key = panel.id.replace('SekolahPanel', '').toLowerCase();
          const panelBody = panel.querySelector('.org-disclosure-panel');
          if (panelBody && panelTitles[key] && !panel.querySelector('.school-info-title-wrap')) {
            const titleWrap = document.createElement('div');
            titleWrap.className = 'school-info-title-wrap';
            const heading = document.createElement('h3');
            heading.className = 'school-info-panel-title';
            heading.textContent = panelTitles[key];
            titleWrap.appendChild(heading);
            // Judul adalah elemen saudara panel isi, bukan bagian dari kotak isi.
            panelBody.parentNode.insertBefore(titleWrap, panelBody);
          }
        });
      }

      // Hilangkan judul/kicker duplikat; judul halaman disajikan satu kali pada banner visual.
      content.querySelectorAll('.section-heading, .school-info-heading, .organization-category-heading').forEach(item => item.remove());
      // Hilangkan label judul yang masih berulang di dalam panel; judul utama sudah tampil pada kartu SVG di bagian atas.
      content.querySelectorAll('.direction-label').forEach(item => item.remove());

      // Hilangkan ornamen kategori yang berulang; satu ilustrasi ringkas berada pada banner.
      content.querySelectorAll('.category-mascot, .category-motif, .organization-teacher-visual, .organization-mascot').forEach(item => item.remove());

      // Hilangkan accordion bertingkat: summary dihapus, tetapi satu panel visual
      // dipertahankan karena mengatur padding dan latar konten. Dengan begitu tidak ada
      // details > summary > panel > wrapper tambahan untuk satu isi yang sama.
      content.querySelectorAll('.org-disclosure').forEach(disclosure => {
        disclosure.querySelector('summary')?.remove();
        const titleWrap = disclosure.querySelector(':scope > .school-info-title-wrap');
        const panel = disclosure.querySelector(':scope > .org-disclosure-panel');
        // Area galeri momen dibuat terbuka: judul dan kumpulan foto menjadi elemen terpisah,
        // tanpa kotak foto tambahan yang mempersempit ruang galeri.
        if (disclosure.classList.contains('moments-disclosure') && panel) {
          disclosure.replaceWith(...panel.childNodes);
        } else if (panel && titleWrap) disclosure.replaceWith(titleWrap, panel);
        else if (panel) disclosure.replaceWith(panel);
        else disclosure.replaceWith(...disclosure.childNodes);
      });

      // Pertahankan .school-info-list sebagai grid tata letak; lepaskan hanya lapisan
      // accordion yang tidak lagi diperlukan. Semua konten dibuka langsung.
      content.querySelectorAll('details').forEach(item => {
        item.open = true;
        const panel = item.querySelector(':scope > .org-disclosure-panel');
        if (panel) item.replaceWith(panel);
        else item.replaceWith(...item.childNodes);
      });

      // Satu section konten langsung di dalam main agar tidak ada lapisan pembungkus berulang.
      main.replaceChildren(content);
      addVisualIntro();

      if (section === 'struktur' || section === 'kegiatan' || section === 'galeri') {
        await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
        await loadScript('supabase-config.js');
        await loadScript('public-gallery.js?v=gallery-clean-labels-20261216-01');
      }
    } catch (error) {
      showPageError(error.message || 'Terjadi kendala saat memuat halaman.');
    }
  }

  render();
})();