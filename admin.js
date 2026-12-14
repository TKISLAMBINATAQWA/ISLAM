
(() => {
  'use strict';

  // TK ISLAM BINA TAQWA
  // ADMIN GALERI & STRUKTUR ORGANISASI

  const url = window.SUPABASE_URL;
  const key = window.SUPABASE_ANON_KEY;
  const bucket = 'school-gallery';
  const ADMIN_UUID = 'a2530714-d232-47b5-9f1e-276018f12953';

  const $ = id => document.getElementById(id);

  const loginPanel = $('loginPanel');
  const dashboard = $('dashboard');
  const forgotPasswordPanel = $('forgotPasswordPanel');
  const newPasswordPanel = $('newPasswordPanel');
  const loginForm = $('loginForm');
  const loginMessage = $('loginMessage');
  const forgotPasswordForm = $('forgotPasswordForm');
  const resetMessage = $('resetMessage');
  const newPasswordForm = $('newPasswordForm');
  const newPasswordMessage = $('newPasswordMessage');
  const dashboardMessage = $('dashboardMessage');
  const uploadForm = $('uploadForm');
  const uploadButton = $('uploadButton');
  const orgForm = $('orgUploadForm');
  const orgButton = $('orgUploadButton');
  const orgMessage = $('orgMessage');

  const roles = {
    chair: 'Ketua Yayasan',
    principal: 'Kepala Sekolah',
    treasurer: 'Bendahara',
    secretary: 'Sekretaris',
    teacher1: 'Guru 1',
    teacher2: 'Guru 2'
  };

  let client = null;

  function message(element, text, error = false) {
    if (!element) return;
    element.textContent = text || '';
    element.classList.toggle('error', error);
  }

  function busy(button, state, text) {
    if (!button) return;

    if (state) {
      button.dataset.oldText = button.textContent;
      button.disabled = true;
      button.textContent = text;
    } else {
      button.disabled = false;
      button.textContent = button.dataset.oldText || button.textContent;
      delete button.dataset.oldText;
    }
  }

  function makeId() {
    return crypto.randomUUID();
  }

  function validImage(file) {
    return file &&
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) &&
      file.size <= 5 * 1024 * 1024;
  }

  function extension(file) {
    const ext = file.name.split('.').pop()
      .toLowerCase().replace(/[^a-z0-9]/g, '');

    return ext || 'jpg';
  }

  function publicUrl(path) {
    return client.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }

  function showLogin() {
    loginPanel.hidden = false;
    forgotPasswordPanel.hidden = true;
    newPasswordPanel.hidden = true;
    dashboard.hidden = true;
  }

  function showForgotPassword() {
    loginPanel.hidden = true;
    forgotPasswordPanel.hidden = false;
    newPasswordPanel.hidden = true;
    dashboard.hidden = true;
    $('resetEmail').value = $('email').value.trim();
    message(resetMessage, '');
  }

  function showNewPassword() {
    loginPanel.hidden = true;
    forgotPasswordPanel.hidden = true;
    newPasswordPanel.hidden = false;
    dashboard.hidden = true;
  }

  async function showDashboard(user) {
    // Batasi tampilan dashboard hanya untuk akun admin sekolah yang ditetapkan.
    // Kebijakan RLS Supabase tetap menjadi lapisan keamanan utama di database.
    if (!user || user.id !== ADMIN_UUID) {
      await client.auth.signOut();
      showLogin();
      message(loginMessage, 'Akun ini belum memiliki akses sebagai admin TK Islam Bina Taqwa.', true);
      return false;
    }

    loginPanel.hidden = true;
    forgotPasswordPanel.hidden = true;
    newPasswordPanel.hidden = true;
    dashboard.hidden = false;
    $('adminEmail').textContent = user.email || 'Admin sekolah';

    await Promise.all([
      loadManagedPhotos(),
      loadOrganization(),
      loadAnnouncements()
    ]);
    return true;
  }

  if (!url || !key || !window.supabase?.createClient) {
    message(loginMessage,
      'Periksa konfigurasi Supabase di supabase-config.js.',
      true
    );
    return;
  }

  client = window.supabase.createClient(url, key);

  // TAMPILKAN FORM PEMULIHAN PASSWORD
  $('showForgotPassword').addEventListener('click', showForgotPassword);
  $('backToLogin').addEventListener('click', showLogin);

  // KIRIM EMAIL RESET PASSWORD
  forgotPasswordForm.addEventListener('submit', async event => {
    event.preventDefault();
    const email = $('resetEmail').value.trim();
    const button = $('sendResetButton');

    busy(button, true, 'Mengirim tautan...');
    message(resetMessage, 'Meminta tautan pemulihan password...');

    try {
      const redirectTo = new URL(window.location.pathname, window.location.origin);
      redirectTo.searchParams.set('reset-password', '1');

      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: redirectTo.toString()
      });

      if (error) throw error;

      message(resetMessage,
        'Jika email terdaftar, tautan pemulihan akan dikirim. Periksa kotak masuk dan folder spam.'
      );
    } catch (error) {
      message(resetMessage, 'Gagal mengirim tautan: ' + error.message, true);
    } finally {
      busy(button, false);
    }
  });

  // SIMPAN PASSWORD BARU DARI TAUTAN EMAIL
  newPasswordForm.addEventListener('submit', async event => {
    event.preventDefault();
    const password = $('newPassword').value;
    const confirmation = $('confirmNewPassword').value;
    const button = $('saveNewPasswordButton');

    if (password.length < 8)
      return message(newPasswordMessage, 'Password minimal 8 karakter.', true);

    if (password !== confirmation)
      return message(newPasswordMessage, 'Kedua password belum sama.', true);

    busy(button, true, 'Menyimpan password...');
    message(newPasswordMessage, 'Memperbarui password akun...');

    try {
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session)
        throw new Error('Sesi pemulihan tidak ditemukan. Minta tautan reset yang baru.');

      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;

      await client.auth.signOut();
      newPasswordForm.reset();
      history.replaceState({}, document.title, window.location.pathname);
      showLogin();
      message(loginMessage, 'Password berhasil diperbarui. Silakan login dengan password baru.');
    } catch (error) {
      message(newPasswordMessage, 'Gagal memperbarui password: ' + error.message, true);
    } finally {
      busy(button, false);
    }
  });

  // LOGIN ADMIN
  loginForm.addEventListener('submit', async event => {
    event.preventDefault();

    busy(loginForm.querySelector('button'), true, 'Memeriksa akun...');
    message(loginMessage, 'Sedang login...');

    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: $('email').value.trim(),
        password: $('password').value
      });

      if (error) throw error;

      message(loginMessage, '');
      await showDashboard(data.user);

    } catch (error) {
      message(loginMessage, 'Login gagal: ' + error.message, true);
    } finally {
      busy(loginForm.querySelector('button'), false);
    }
  });

  // LOGOUT
  $('logoutButton').addEventListener('click', async () => {
    const { error } = await client.auth.signOut();

    if (error) {
      message(dashboardMessage, error.message, true);
      return;
    }

    showLogin();
  });

  // UPLOAD GALERI
  uploadForm.addEventListener('submit', async event => {
    event.preventDefault();

    const files = Array.from($('photos').files || []);
    const category = $('category').value;
    const caption = $('caption').value.trim();
    const eventDate = $('eventDate').value || null;

    if (!files.length)
      return message(dashboardMessage, 'Pilih foto terlebih dahulu.', true);

    if (files.length > 8)
      return message(dashboardMessage, 'Maksimal 8 foto sekali unggah.', true);

    if (!caption)
      return message(dashboardMessage, 'Masukkan keterangan foto.', true);

    if (files.some(file => !validImage(file)))
      return message(dashboardMessage, 'Foto harus JPG, PNG, WEBP dan maksimal 5 MB.', true);

    busy(uploadButton, true, 'Sedang mengunggah...');
    message(dashboardMessage, 'Mengunggah foto ke galeri...');

    let success = 0;
    const failures = [];

    for (const file of files) {
      const path = `${makeId()}.${extension(file)}`;

      try {
        const { error: uploadError } = await client.storage
          .from(bucket)
          .upload(path, file, {
            cacheControl: '3600',
            upsert: false,
            contentType: file.type
          });

        if (uploadError) throw uploadError;

        const { error: dbError } = await client
          .from('gallery_photos')
          .insert({
            category,
            caption,
            event_date: eventDate,
            file_path: path
          });

        if (dbError) {
          await client.storage.from(bucket).remove([path]);
          throw dbError;
        }

        success++;

      } catch (error) {
        failures.push(file.name + ': ' + error.message);
      }
    }

    busy(uploadButton, false);
    uploadForm.reset();

    if (success) {
      message(dashboardMessage,
        `${success} foto berhasil diunggah.` +
        (failures.length ? ' Gagal: ' + failures.join(' | ') : '')
      );

      await loadManagedPhotos();
    } else {
      message(dashboardMessage, failures.join(' | ') || 'Upload gagal.', true);
    }
  });

  // UPLOAD STRUKTUR ORGANISASI
  orgForm.addEventListener('submit', async event => {
    event.preventDefault();

    const role = $('orgRole').value;
    const name = $('orgName').value.trim();
    const file = $('orgPhoto').files[0];

    if (!roles[role])
      return message(orgMessage, 'Pilih jabatan.', true);

    if (!name || name.length > 100)
      return message(orgMessage, 'Masukkan nama maksimal 100 karakter.', true);

    if (!file)
      return message(orgMessage, 'Pilih foto terlebih dahulu.', true);

    if (!validImage(file))
      return message(orgMessage, 'Foto harus JPG, PNG, WEBP maksimal 5 MB.', true);

    busy(orgButton, true, 'Menyimpan struktur...');
    message(orgMessage, 'Mengunggah foto dan menyimpan data...');

    let newPath = null;

    try {
      // Ambil data lama
      const { data: oldRows, error: findError } = await client
        .from('organization_members')
        .select('id, file_path')
        .eq('role_key', role);

      if (findError) throw findError;

      // Upload foto baru
      newPath = `organization/${role}-${makeId()}.${extension(file)}`;

      const { error: storageError } = await client.storage
        .from(bucket)
        .upload(newPath, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type
        });

      if (storageError) throw storageError;

      // Simpan atau perbarui jabatan
      const { error: saveError } = await client
        .from('organization_members')
        .upsert({
          role_key: role,
          role_title: roles[role],
          full_name: name,
          file_path: newPath
        }, {
          onConflict: 'role_key'
        });

      if (saveError) throw saveError;

      // Hapus foto lama setelah data baru berhasil
      const oldPaths = (oldRows || [])
        .map(row => row.file_path)
        .filter(path => path && path !== newPath);

      if (oldPaths.length) {
        const { error } = await client.storage
          .from(bucket)
          .remove(oldPaths);

        if (error) {
          message(orgMessage,
            'Data tersimpan, tetapi foto lama belum terhapus: ' + error.message,
            true
          );
        }
      }

      newPath = null;

      orgForm.reset();

      message(orgMessage,
        `${roles[role]} berhasil disimpan dan diperbarui.`
      );

      await loadOrganization();

    } catch (error) {
      if (newPath) {
        await client.storage.from(bucket).remove([newPath]);
      }

      message(orgMessage,
        'Gagal menyimpan struktur: ' + error.message,
        true
      );

    } finally {
      busy(orgButton, false);
    }
  });

  // TAMPILKAN GALERI DI PANEL ADMIN
  async function loadManagedPhotos() {
    const activity = $('adminActivity');
    const moments = $('adminMoments');

    if (!activity || !moments) return;

    const { data, error } = await client
      .from('gallery_photos')
      .select('id, category, caption, event_date, file_path')
      .order('created_at', { ascending: false });

    activity.replaceChildren();
    moments.replaceChildren();

    if (error) {
      activity.textContent = 'Gagal memuat galeri: ' + error.message;
      return;
    }

    (data || []).forEach(item => {
      const target = item.category === 'activity'
        ? activity : moments;

      const card = document.createElement('article');
      card.className = 'admin-photo';

      const image = document.createElement('img');
      image.src = publicUrl(item.file_path);
      image.alt = item.caption || 'Foto galeri';
      image.loading = 'lazy';

      const title = document.createElement('b');
      title.textContent = item.caption;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Hapus foto';

      remove.addEventListener('click', async () => {
        if (!confirm(`Hapus foto "${item.caption}"?`)) return;

        remove.disabled = true;

        const { error } = await client
          .from('gallery_photos')
          .delete()
          .eq('id', item.id);

        if (error) {
          message(dashboardMessage, error.message, true);
          remove.disabled = false;
          return;
        }

        await client.storage.from(bucket).remove([item.file_path]);

        message(dashboardMessage, 'Foto berhasil dihapus.');
        await loadManagedPhotos();
      });

      card.append(image, title, remove);
      target.appendChild(card);
    });

    if (!activity.children.length)
      activity.textContent = 'Belum ada foto kegiatan.';

    if (!moments.children.length)
      moments.textContent = 'Belum ada momen penting.';
  }

  // TAMPILKAN STRUKTUR ORGANISASI
  async function loadOrganization() {
    const target = $('adminOrganization');
    if (!target) return;

    const { data, error } = await client
      .from('organization_members')
      .select('id, role_key, role_title, full_name, file_path, sort_order')
      .order('sort_order', { ascending: true });

    target.replaceChildren();

    if (error) {
      target.textContent = 'Gagal memuat struktur: ' + error.message;
      return;
    }

    (data || []).forEach(item => {
      const card = document.createElement('article');
      card.className = 'admin-photo';

      const image = document.createElement('img');
      image.src = publicUrl(item.file_path);
      image.alt = item.role_title;
      image.loading = 'lazy';

      const title = document.createElement('b');
      title.textContent = `${item.role_title}: ${item.full_name}`;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Hapus data';

      remove.addEventListener('click', async () => {
        if (!confirm(`Hapus ${item.role_title}?`)) return;

        remove.disabled = true;

        const { error } = await client
          .from('organization_members')
          .delete()
          .eq('id', item.id);

        if (error) {
          message(orgMessage, error.message, true);
          remove.disabled = false;
          return;
        }

        await client.storage.from(bucket).remove([item.file_path]);

        message(orgMessage, `${item.role_title} berhasil dihapus.`);
        await loadOrganization();
      });

      card.append(image, title, remove);
      target.appendChild(card);
    });

    if (!data?.length)
      target.textContent = 'Belum ada data struktur organisasi.';
  }


  // PENGELOLAAN PENGUMUMAN
  const announcementForm = $('announcementForm');
  const announcementMessage = $('announcementMessage');
  const announcementList = $('adminAnnouncements');
  const announcementSaveButton = $('saveAnnouncementButton');

  function resetAnnouncementForm() {
    announcementForm?.reset();
    $('announcementId').value = '';
    $('announcementPublish').checked = true;
    announcementSaveButton.textContent = 'Terbitkan Pengumuman';
    $('cancelAnnouncementEdit').hidden = true;
  }

  function formatAnnouncementDate(value) {
    if (!value) return 'Belum diterbitkan';
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar'
    }).format(new Date(value));
  }

  async function loadAnnouncements() {
    if (!announcementList) return;
    announcementList.innerHTML = '<div class="admin-empty">Memuat daftar pengumuman...</div>';
    const { data, error } = await client.from('school_announcements')
      .select('id,title,body,is_published,created_at,published_at')
      .order('created_at', { ascending: false });
    if (error) {
      announcementList.innerHTML = '';
      message(announcementMessage, 'Gagal memuat pengumuman: ' + error.message, true);
      return;
    }
    $('announcementTotal').textContent = (data || []).length + ' pengumuman';
    announcementList.innerHTML = '';
    if (!data?.length) {
      announcementList.innerHTML = '<div class="admin-empty">Belum ada pengumuman. Buat pengumuman pertama untuk Ayah dan Bunda.</div>';
      return;
    }
    data.forEach(item => {
      const card = document.createElement('article');
      card.className = 'admin-announcement-item';
      const copy = document.createElement('div');
      copy.className = 'admin-announcement-copy';
      const title = document.createElement('h5');
      title.textContent = item.title;
      const body = document.createElement('p');
      body.textContent = item.body;
      const meta = document.createElement('small');
      meta.textContent = item.is_published ? 'Terbit · ' + formatAnnouncementDate(item.published_at) : 'Draft · belum ditampilkan';
      copy.append(title, body, meta);
      const status = document.createElement('span');
      status.className = item.is_published ? 'admin-announcement-status is-published' : 'admin-announcement-status';
      status.textContent = item.is_published ? 'Terbit' : 'Draft';
      const actions = document.createElement('div');
      actions.className = 'admin-announcement-actions';
      const edit = document.createElement('button');
      edit.type = 'button'; edit.className = 'announcement-edit-button'; edit.textContent = 'Edit';
      edit.addEventListener('click', () => {
        $('announcementId').value = item.id;
        $('announcementTitle').value = item.title;
        $('announcementBody').value = item.body;
        $('announcementPublish').checked = item.is_published;
        announcementSaveButton.textContent = 'Simpan Perubahan';
        $('cancelAnnouncementEdit').hidden = false;
        announcementForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      const toggle = document.createElement('button');
      toggle.type = 'button'; toggle.className = 'announcement-toggle-button';
      toggle.textContent = item.is_published ? 'Jadikan Draft' : 'Terbitkan';
      toggle.addEventListener('click', async () => {
        toggle.disabled = true;
        const publish = !item.is_published;
        const { error: updateError } = await client.from('school_announcements')
          .update({ is_published: publish, published_at: publish ? new Date().toISOString() : null })
          .eq('id', item.id);
        if (updateError) message(announcementMessage, 'Gagal mengubah status: ' + updateError.message, true);
        else { message(announcementMessage, publish ? 'Pengumuman berhasil diterbitkan.' : 'Pengumuman dipindahkan ke draft.'); await loadAnnouncements(); }
      });
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'announcement-delete-button'; remove.textContent = 'Hapus';
      remove.addEventListener('click', async () => {
        if (!window.confirm('Hapus pengumuman ini secara permanen?')) return;
        remove.disabled = true;
        const { error: deleteError } = await client.from('school_announcements').delete().eq('id', item.id);
        if (deleteError) { message(announcementMessage, 'Gagal menghapus: ' + deleteError.message, true); remove.disabled = false; }
        else { message(announcementMessage, 'Pengumuman berhasil dihapus.'); await loadAnnouncements(); }
      });
      actions.append(edit, toggle, remove);
      const top = document.createElement('div');
      top.className = 'admin-announcement-item-top';
      top.append(status);
      card.append(top, copy, actions);
      announcementList.append(card);
    });
  }

  announcementForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const id = $('announcementId').value;
    const title = $('announcementTitle').value.trim();
    const body = $('announcementBody').value.trim();
    const isPublished = $('announcementPublish').checked;
    if (!title || !body) return message(announcementMessage, 'Judul dan isi pengumuman wajib diisi.', true);
    busy(announcementSaveButton, true, 'Menyimpan pengumuman...');
    message(announcementMessage, 'Menyimpan informasi pengumuman...');
    try {
      let wasPublished = false;
      if (id) {
        const { data: previous, error: previousError } = await client
          .from('school_announcements').select('is_published').eq('id', id).single();
        if (previousError) throw previousError;
        wasPublished = Boolean(previous?.is_published);
      }
      const payload = {
        title, body, is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : null
      };
      const result = id
        ? await client.from('school_announcements').update(payload).eq('id', id)
        : await client.from('school_announcements').insert(payload);
      if (result.error) throw result.error;

      let publishMessage = isPublished ? 'Pengumuman berhasil diterbitkan.' : 'Draft pengumuman berhasil disimpan.';
      if (isPublished && (!id || !wasPublished)) {
        const { data: pushResult, error: pushError } = await client.functions.invoke('send-announcement', {
          body: { title, body, url: '/#announcementBell' }
        });
        if (pushError) {
          publishMessage += ' Push HP belum terkirim: ' + pushError.message;
        } else {
          publishMessage += ' Notifikasi HP dikirim ke ' + (pushResult?.sent || 0) + ' perangkat.';
        }
      }
      resetAnnouncementForm();
      message(announcementMessage, publishMessage);
      await loadAnnouncements();
    } catch (error) {
      message(announcementMessage, 'Gagal menyimpan pengumuman: ' + error.message, true);
    } finally {
      busy(announcementSaveButton, false);
    }
  });
  $('cancelAnnouncementEdit')?.addEventListener('click', resetAnnouncementForm);

  // PERIKSA SESI LOGIN
  async function refreshSession() {
    const params = new URLSearchParams(window.location.search);
    const isPasswordRecovery = params.get('reset-password') === '1';

    if (isPasswordRecovery) {
      showNewPassword();
      const { data, error } = await client.auth.getSession();

      if (error || !data.session) {
        message(newPasswordMessage,
          'Tautan reset tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.',
          true
        );
      }
      return;
    }

    const { data, error } = await client.auth.getSession();

    if (error) {
      message(loginMessage, error.message, true);
      showLogin();
      return;
    }

    if (data.session) {
      await showDashboard(data.session.user);
    } else {
      showLogin();
    }
  }

  client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT' || !session) {
      showLogin();
    }
  });

  refreshSession().catch(error => {
    console.error(error);
    message(loginMessage, 'Gagal membuka admin: ' + error.message, true);
    showLogin();
  });

})();
