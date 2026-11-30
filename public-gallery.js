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
      return null;
    }
    data.forEach(item => target.appendChild(makeCard(item)));
    return null;
  }

  Promise.all([
    loadGallery('activity', activityEl),
    loadGallery('moment', momentsEl)
  ]).then(errors => {
    if (status) status.textContent = errors.some(Boolean)
      ? 'Sebagian galeri belum dapat dimuat. Silakan kunjungi kembali.'
      : 'Foto galeri dikelola oleh admin resmi TK Islam Bina Taqwa.';
  });
})();
