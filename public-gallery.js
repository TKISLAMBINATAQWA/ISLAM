(() => {
  const url = window.SUPABASE_URL;
  const key = window.SUPABASE_ANON_KEY;
  const status = document.getElementById('galleryStatus');
  const activityEl = document.getElementById('activityGallery');
  const momentsEl = document.getElementById('momentsGallery');

  function showMessage(target, icon, title, detail) {
    if (!target) return;
    target.innerHTML = `<div class="gallery-empty"><span>${icon}</span><b>${title}</b><p>${detail}</p></div>`;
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
  const bucket = 'school-gallery';

  function makeCard(item) {
    const figure = document.createElement('figure');
    figure.className = 'gallery-card';
    const image = document.createElement('img');
    image.src = client.storage.from(bucket).getPublicUrl(item.file_path).data.publicUrl;
    image.alt = item.caption || 'Foto kegiatan TK Islam Bina Taqwa';
    image.loading = 'lazy';
    const caption = document.createElement('figcaption');
    const title = document.createElement('strong');
    title.textContent = item.caption || 'Momen TK Bina Taqwa';
    caption.appendChild(title);
    if (item.event_date) {
      const date = document.createElement('small');
      date.textContent = new Date(item.event_date + 'T00:00:00').toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric'
      });
      caption.appendChild(date);
    }
    figure.append(image, caption);
    return figure;
  }

  async function loadGallery(category, target) {
    if (!target) return null;
    const { data, error } = await client.from('gallery_photos')
      .select('id, category, caption, event_date, file_path, created_at')
      .eq('category', category)
      .order('event_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });
    if (error) {
      showMessage(target, '🌿', 'Galeri belum tersedia', 'Silakan coba lagi nanti.');
      return error;
    }
    if (!data || data.length === 0) {
      showMessage(
        target,
        category === 'activity' ? '🌱' : '🎉',
        category === 'activity' ? 'Belum ada foto kegiatan' : 'Belum ada momen penting',
        'Foto dokumentasi sekolah akan ditampilkan di bagian ini.'
      );
      return null;
    }
    data.forEach(item => target.appendChild(makeCard(item)));
    return null;
  }


  async function loadOrganization() {
    const chart = document.querySelector('.org-chart');
    if (!chart) return;
    const { data, error } = await client.from('organization_members')
      .select('role_key, role_title, full_name, file_path, sort_order')
      .order('sort_order', { ascending: true });
    if (error || !data || data.length === 0) return; // Keep original placeholder layout until admin uploads.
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
      img.alt = `Foto ${title}`;
      img.loading = 'lazy';
      const info = document.createElement('div');
      info.className = 'org-person-info';
      const levelEl = document.createElement('span');
      levelEl.className = 'org-level'; levelEl.textContent = level;
      const heading = document.createElement('h3'); heading.textContent = title;
      const name = document.createElement('p'); name.textContent = item?.full_name || 'Belum diisi';
      info.append(levelEl, heading, name);
      article.append(img, info);
      return article;
    }
    chart.replaceChildren();
    const first = document.createElement('div'); first.className = 'org-level-row org-level-one'; first.append(person('chair'));
    const line1 = document.createElement('div'); line1.className = 'org-down-line'; line1.setAttribute('aria-hidden','true');
    const second = document.createElement('div'); second.className = 'org-level-row org-level-two'; second.append(person('principal'));
    const line2 = document.createElement('div'); line2.className = 'org-down-line org-branch-line'; line2.setAttribute('aria-hidden','true');
    const team = document.createElement('div'); team.className = 'org-team-grid';
    ['treasurer','secretary','teacher1','teacher2'].forEach(role => team.append(person(role)));
    chart.append(first, line1, second, line2, team);
  }

  Promise.all([
    loadGallery('activity', activityEl),
    loadGallery('moment', momentsEl)
  ]).then(async errors => {
    await loadOrganization();
    if (status) status.textContent = errors.some(Boolean)
      ? 'Sebagian galeri belum dapat dimuat. Silakan kunjungi kembali.'
      : 'Foto galeri dikelola oleh admin resmi TK Islam Bina Taqwa.';
  });
})();
