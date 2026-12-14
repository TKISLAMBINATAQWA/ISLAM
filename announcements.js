/* TK ISLAM BINA TAQWA — public announcement bell and inbox.
   Read state is stored per browser/device so each visitor has an independent unread count. */
(() => {
  'use strict';
  const bell = document.getElementById('announcementBell');
  const panel = document.getElementById('announcementPanel');
  const backdrop = document.getElementById('announcementBackdrop');
  const closeButton = document.getElementById('announcementClose');
  const list = document.getElementById('announcementList');
  const badge = document.getElementById('announcementBadge');
  if (!bell || !panel || !list || !window.supabase?.createClient) return;

  const READ_KEY = 'tkBinaTaqwaAnnouncementReadsV1';
  const client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  let announcements = [];
  let readIds = loadReadIds();
  let returnFocus = null;
  let isLoading = false;

  function loadReadIds() {
    try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]')); }
    catch (_) { return new Set(); }
  }
  function saveReadIds() {
    try { localStorage.setItem(READ_KEY, JSON.stringify(Array.from(readIds).slice(-500))); }
    catch (_) {}
  }
  function unreadCount() {
    return announcements.filter(item => !readIds.has(item.id)).length;
  }
  function updateBadge() {
    const count = unreadCount();
    badge.hidden = count === 0;
    badge.textContent = count > 99 ? '99+' : String(count);
    bell.setAttribute('aria-label', count ? count + ' pengumuman belum dibaca' : 'Buka pengumuman');
  }
  function dateLabel(value) {
    if (!value) return '';
    return new Intl.DateTimeFormat('id-ID', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit', timeZone:'Asia/Makassar' }).format(new Date(value));
  }
  function markRead(id) {
    readIds.add(id);
    saveReadIds();
    updateBadge();
  }
  function render() {
    list.innerHTML = '';
    if (!announcements.length) {
      const empty = document.createElement('div');
      empty.className = 'announcement-empty';
      empty.innerHTML = '<span class="announcement-empty-icon" aria-hidden="true">✓</span><strong>Belum ada pengumuman</strong><p>Jika ada informasi terbaru dari sekolah, pengumuman akan muncul di sini.</p>';
      list.append(empty);
      updateBadge();
      return;
    }
    announcements.forEach(item => {
      const isRead = readIds.has(item.id);
      const card = document.createElement('article');
      card.className = 'announcement-item' + (isRead ? ' is-read' : ' is-unread');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'announcement-item-trigger';
      button.setAttribute('aria-expanded', 'false');
      const marker = document.createElement('span');
      marker.className = 'announcement-item-marker';
      marker.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      text.className = 'announcement-item-copy';
      const title = document.createElement('strong');
      title.textContent = item.title;
      const date = document.createElement('small');
      date.textContent = dateLabel(item.published_at || item.created_at);
      text.append(title, date);
      const arrow = document.createElement('span');
      arrow.className = 'announcement-item-arrow';
      arrow.textContent = '›';
      button.append(marker, text, arrow);
      const body = document.createElement('div');
      body.className = 'announcement-item-body';
      const paragraph = document.createElement('p');
      paragraph.textContent = item.body;
      body.append(paragraph);
      button.addEventListener('click', () => {
        const opening = !card.classList.contains('is-open');
        card.classList.toggle('is-open', opening);
        button.setAttribute('aria-expanded', String(opening));
        if (opening) markRead(item.id);
        card.classList.remove('is-unread');
        card.classList.add('is-read');
      });
      card.append(button, body);
      list.append(card);
    });
    updateBadge();
  }
  async function load() {
    if (isLoading || document.visibilityState === 'hidden') return;
    isLoading = true;
    list.setAttribute('aria-busy', 'true');
    list.innerHTML = '<div class="announcement-loading"><span class="announcement-loader"></span> Memuat pengumuman...</div>';
    try {
      const { data, error } = await client.from('school_announcements')
        .select('id,title,body,created_at,published_at')
        .eq('is_published', true)
        .order('published_at', { ascending: false });
      if (error) {
        list.innerHTML = '<div class="announcement-empty"><strong>Pengumuman belum dapat dimuat</strong><p>Silakan coba beberapa saat lagi.</p></div>';
        return;
      }
      announcements = data || [];
      readIds = loadReadIds();
      render();
    } catch (error) {
      console.warn('Gagal memuat pengumuman:', error);
      list.innerHTML = '<div class="announcement-empty"><strong>Koneksi pengumuman terputus</strong><p>Periksa jaringan, lalu buka kembali pusat pengumuman.</p></div>';
    } finally {
      list.setAttribute('aria-busy', 'false');
      isLoading = false;
    }
  }
  function openPanel() {
    if (!panel.hidden) return;
    returnFocus = document.activeElement;
    panel.hidden = false;
    backdrop.hidden = false;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    requestAnimationFrame(() => {
      panel.classList.add('is-visible');
      backdrop.classList.add('is-visible');
      panel.setAttribute('aria-hidden', 'false');
      bell.setAttribute('aria-expanded', 'true');
      closeButton?.focus();
    });
    load();
  }
  function closePanel() {
    if (panel.hidden) return;
    panel.classList.remove('is-visible');
    backdrop.classList.remove('is-visible');
    panel.setAttribute('aria-hidden', 'true');
    bell.setAttribute('aria-expanded', 'false');
    window.setTimeout(() => { panel.hidden = true; backdrop.hidden = true; }, 220);
    const focusTarget = returnFocus && returnFocus !== document.body ? returnFocus : bell;
    focusTarget.focus();
    returnFocus = null;
  }
  bell.addEventListener('click', () => panel.hidden ? openPanel() : closePanel());
  closeButton?.addEventListener('click', closePanel);
  backdrop?.addEventListener('click', closePanel);
  document.addEventListener('keydown', event => {
    if (panel.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closePanel();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...panel.querySelectorAll('button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === READ_KEY) { readIds = loadReadIds(); updateBadge(); }
  });

  // PUSH NOTIFICATION — opt-in yang diminta langsung oleh pengunjung.
  const pushButton = document.getElementById('enablePushNotifications');
  const pushStatus = document.getElementById('pushNotificationStatus');
  const pushPublicKey = window.TK_PUSH_VAPID_PUBLIC_KEY || '';

  function pushMessage(text, error = false) {
    if (!pushStatus) return;
    pushStatus.textContent = text;
    pushStatus.classList.toggle('is-error', error);
  }

  function decodeVapidKey(value) {
    const padding = '='.repeat((4 - value.length % 4) % 4);
    const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(base64);
    return Uint8Array.from(raw, character => character.charCodeAt(0));
  }

  async function savePushSubscription(subscription) {
    const value = subscription.toJSON();
    const { error } = await client.rpc('register_school_push_subscription', {
      p_endpoint: value.endpoint,
      p_p256dh: value.keys?.p256dh,
      p_auth: value.keys?.auth
    });
    if (error) throw error;
  }

  async function syncExistingPushSubscription() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !pushPublicKey || pushPublicKey.includes('GANTI_DENGAN')) return;
    if (Notification.permission !== 'granted') return;
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) await savePushSubscription(subscription);
      if (subscription && pushButton) {
        pushButton.classList.add('is-enabled');
        pushButton.querySelector('span').textContent = 'Notifikasi Aktif';
        pushMessage('Perangkat ini sudah terdaftar untuk menerima pengumuman sekolah.');
      }
    } catch (error) {
      console.warn('Sinkronisasi push subscription gagal:', error);
    }
  }

  async function enablePushNotifications() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      pushMessage('Browser ini belum mendukung notifikasi push.', true);
      return;
    }
    if (!pushPublicKey || pushPublicKey.includes('GANTI_DENGAN')) {
      pushMessage('Notifikasi HP sedang menunggu konfigurasi kunci keamanan oleh pengelola sekolah.', true);
      return;
    }
    if (Notification.permission === 'denied') {
      pushMessage('Izin notifikasi diblokir. Ubah izin situs ini melalui pengaturan browser HP.', true);
      return;
    }
    if (pushButton) pushButton.disabled = true;
    try {
      const permission = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
      if (permission !== 'granted') throw new Error('Izin notifikasi belum diberikan.');
      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeVapidKey(pushPublicKey)
        });
      }
      await savePushSubscription(subscription);
      pushButton?.classList.add('is-enabled');
      if (pushButton) pushButton.querySelector('span').textContent = 'Notifikasi Aktif';
      pushMessage('Berhasil! Perangkat ini akan menerima pengumuman dari sekolah.');
    } catch (error) {
      pushMessage(error.message || 'Notifikasi belum dapat diaktifkan. Silakan coba lagi.', true);
    } finally {
      if (pushButton) pushButton.disabled = false;
    }
  }

  pushButton?.addEventListener('click', enablePushNotifications);
  syncExistingPushSubscription();

  if (window.location.hash === '#announcementBell') openPanel();
  else load();
  window.setInterval(() => {
    if (document.visibilityState === 'visible') load();
  }, 120000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') load();
  });
})();