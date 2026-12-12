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
  const section = new URLSearchParams(window.location.search).get('section') || 'profil';
  const main = document.getElementById('schoolPageContent');
  const title = pageTitles[section];
  if (!title) {
    main.innerHTML = '<div class="school-page-error">Halaman yang diminta tidak ditemukan. Silakan kembali ke Menu Sekolah.</div>';
    return;
  }
  document.title = title + ' | TK Islam Bina Taqwa';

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
    profil: ['school-teacher-fatmawati.svg', 'Kenali lingkungan belajar yang hangat dan ramah anak.'],
    visi: ['maskot-visi.svg', 'Menumbuhkan anak yang cerdas, peduli, dan berkarakter islami.'],
    misi: ['maskot-misi.svg', 'Belajar melalui kebiasaan baik, kepedulian, dan kebersamaan.'],
    tujuan: ['maskot-tujuan.svg', 'Mendampingi setiap anak tumbuh sehat, ceria, dan percaya diri.'],
    struktur: ['maskot-anak-tk.svg', 'Berkenalan dengan keluarga besar pendidik dan pengelola sekolah.'],
    kegiatan: ['maskot-kegiatan.svg', 'Setiap kegiatan menjadi pengalaman belajar yang menyenangkan.'],
    galeri: ['maskot-galeri.svg', 'Dokumentasi foto asli menyimpan cerita setiap momen.'],
    program: ['maskot-kreatif.svg', 'Belajar, bereksplorasi, dan mengembangkan kreativitas sejak dini.']
  };

  function addVisualIntro() {
    // Struktur sudah memiliki judul halaman sendiri; jangan menambahkan banner pengantar kedua.
    if (section === 'struktur') return;
    const detail = visualDetails[section];
    if (!detail) return;
    const intro = document.createElement('aside');
    intro.className = 'school-visual-intro school-visual-' + section;
    intro.setAttribute('aria-label', 'Ilustrasi ' + title);
    const copy = document.createElement('div');
    copy.className = 'school-visual-copy';
    const eyebrow = document.createElement('span');
    eyebrow.className = 'school-visual-eyebrow';
    eyebrow.textContent = 'TK ISLAM BINA TAQWA';
    const caption = document.createElement('p');
    caption.textContent = detail[1];
    copy.append(eyebrow, caption);
    const art = document.createElement('div');
    art.className = 'school-visual-art';
    const img = document.createElement('img');
    img.src = detail[0];
    img.alt = '';
    img.width = 180;
    img.height = 150;
    img.loading = 'eager';
    img.decoding = 'async';
    art.appendChild(img);
    intro.append(copy, art);
    main.prepend(intro);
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
        if (section === 'struktur') {
          // Tampilkan bagan langsung: hilangkan tombol judul kedua dan pembungkus disclosure yang tidak diperlukan.
          const disclosure = content.querySelector('.org-disclosure');
          if (disclosure) {
            disclosure.querySelector('summary')?.remove();
            const panel = disclosure.querySelector('.org-disclosure-panel');
            if (panel) disclosure.replaceWith(...panel.childNodes);
          }
          content.querySelectorAll('.organization-mascot, .category-motif, .organization-category-heading .section-kicker').forEach(item => item.remove());
          const organizationTitle = content.querySelector('.organization-category-heading h2');
          if (organizationTitle) organizationTitle.innerHTML = 'Struktur <span>Organisasi Sekolah</span>';
        }
      }

      if (['struktur','kegiatan','galeri','program'].includes(section)) {
        const panel = document.createElement('div');
        panel.className = 'school-app-hub';
        panel.setAttribute('aria-label', title);
        panel.appendChild(content);
        main.replaceChildren(panel);
      } else {
        main.replaceChildren(content);
      }
      addVisualIntro();

      if (section === 'struktur' || section === 'kegiatan' || section === 'galeri') {
        await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
        await loadScript('supabase-config.js');
        await loadScript('public-gallery.js');
      }
    } catch (error) {
      main.innerHTML = '<div class="school-page-error">' + (error.message || 'Terjadi kendala saat memuat halaman.') + '<br><br><a class="school-page-back" href="index.html#menuSekolah">Kembali ke Menu Sekolah</a></div>';
    }
  }

  render();
})();