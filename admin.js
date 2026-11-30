(() => {
  const url = window.SUPABASE_URL;
  const key = window.SUPABASE_ANON_KEY;
  const loginPanel = document.getElementById('loginPanel');
  const dashboard = document.getElementById('dashboard');
  const loginForm = document.getElementById('loginForm');
  const loginMessage = document.getElementById('loginMessage');
  const dashboardMessage = document.getElementById('dashboardMessage');
  const uploadForm = document.getElementById('uploadForm');
  const uploadButton = document.getElementById('uploadButton');
  const bucket = 'school-gallery';
  let client;

  function message(element, text, error = false) {
    element.textContent = text;
    element.classList.toggle('error', error);
  }
  function setupRequired() {
    message(loginMessage, 'Admin belum dapat diaktifkan. Hubungkan Project URL dan anon/public key di supabase-config.js terlebih dahulu.', true);
    loginForm.querySelector('button').disabled = true;
  }
  if (!url || !key || url.startsWith('GANTI_') || key.startsWith('GANTI_') || !window.supabase?.createClient) {
    setupRequired();
    return;
  }
  client = window.supabase.createClient(url, key);

  async function refreshSession() {
    const { data } = await client.auth.getSession();
    if (data.session) await showDashboard(data.session.user);
    else showLogin();
  }
  function showLogin() {
    loginPanel.hidden = false;
    dashboard.hidden = true;
  }
  async function showDashboard(user) {
    loginPanel.hidden = true;
    dashboard.hidden = false;
    document.getElementById('adminEmail').textContent = user.email || 'Admin sekolah';
    await loadManagedPhotos();
  }

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    message(loginMessage, 'Sedang memeriksa akun...');
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return message(loginMessage, 'Login gagal. Periksa email dan password admin.', true);
    message(loginMessage, '');
    await showDashboard(data.user);
  });

  document.getElementById('logoutButton').addEventListener('click', async () => {
    await client.auth.signOut();
    showLogin();
  });

  uploadForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const files = Array.from(document.getElementById('photos').files || []);
    const category = document.getElementById('category').value;
    const caption = document.getElementById('caption').value.trim();
    const eventDate = document.getElementById('eventDate').value || null;
    if (!files.length) return message(dashboardMessage, 'Pilih minimal satu foto.', true);
    if (files.length > 8) return message(dashboardMessage, 'Maksimal 8 foto sekali unggah.', true);
    const invalid = files.find(file => !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024);
    if (invalid) return message(dashboardMessage, 'Pastikan semua foto JPG, PNG, atau WEBP dan masing-masing maksimal 5 MB.', true);

    uploadButton.disabled = true;
    message(dashboardMessage, 'Mengunggah foto...');
    let success = 0;
    for (const file of files) {
      const ext = file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const filePath = `${crypto.randomUUID()}.${ext}`;
      const { error: storageError } = await client.storage.from(bucket).upload(filePath, file, {
        cacheControl: '3600', upsert: false, contentType: file.type
      });
      if (storageError) {
        message(dashboardMessage, `Gagal mengunggah ${file.name}. Periksa konfigurasi Storage dan izin admin.`, true);
        continue;
      }
      const { error: rowError } = await client.from('gallery_photos').insert({
        category, caption, event_date: eventDate, file_path: filePath
      });
      if (rowError) {
        await client.storage.from(bucket).remove([filePath]);
        message(dashboardMessage, 'Foto tersimpan gagal dicatat. Periksa kebijakan tabel database.', true);
        continue;
      }
      success += 1;
    }
    uploadButton.disabled = false;
    document.getElementById('photos').value = '';
    if (success) {
      message(dashboardMessage, `${success} foto berhasil ditambahkan ke galeri publik.`);
      await loadManagedPhotos();
    }
  });

  async function loadManagedPhotos() {
    const { data, error } = await client.from('gallery_photos')
      .select('id, category, caption, event_date, file_path')
      .order('created_at', { ascending: false });
    const activity = document.getElementById('adminActivity');
    const moments = document.getElementById('adminMoments');
    if (error) {
      activity.innerHTML = '<div class="admin-empty">Tidak dapat memuat foto. Periksa kebijakan database.</div>';
      moments.innerHTML = '';
      return;
    }
    activity.innerHTML = '';
    moments.innerHTML = '';
    (data || []).forEach(item => {
      const target = item.category === 'activity' ? activity : moments;
      const url = client.storage.from(bucket).getPublicUrl(item.file_path).data.publicUrl;
      const card = document.createElement('article');
      card.className = 'admin-photo';
      const image = document.createElement('img');
      image.src = url; image.alt = item.caption || 'Foto galeri';
      const title = document.createElement('b');
      title.textContent = item.caption || 'Foto tanpa judul';
      const remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'Hapus foto';
      remove.addEventListener('click', async () => {
        if (!confirm(`Hapus foto "${item.caption}" dari galeri?`)) return;
        remove.disabled = true;
        const { error: deleteRowError } = await client.from('gallery_photos').delete().eq('id', item.id);
        if (deleteRowError) {
          message(dashboardMessage, 'Foto tidak dapat dihapus. Periksa izin admin.', true);
          remove.disabled = false; return;
        }
        await client.storage.from(bucket).remove([item.file_path]);
        message(dashboardMessage, 'Foto berhasil dihapus dari galeri.');
        await loadManagedPhotos();
      });
      card.append(image, title, remove);
      target.appendChild(card);
    });
    if (!activity.children.length) activity.innerHTML = '<div class="admin-empty">Belum ada foto kegiatan.</div>';
    if (!moments.children.length) moments.innerHTML = '<div class="admin-empty">Belum ada momen penting.</div>';
  }

  client.auth.onAuthStateChange((_event, session) => {
    if (!session) showLogin();
  });
  refreshSession();
})();
