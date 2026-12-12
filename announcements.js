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
    list.innerHTML = '<div class="announcement-loading"><span class="announcement-loader"></span> Memuat pengumuman...</div>';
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
  }
  function openPanel() {
    panel.hidden = false;
    backdrop.hidden = false;
    requestAnimationFrame(() => {
      panel.classList.add('is-visible');
      backdrop.classList.add('is-visible');
      panel.setAttribute('aria-hidden', 'false');
      bell.setAttribute('aria-expanded', 'true');
    });
    load();
  }
  function closePanel() {
    panel.classList.remove('is-visible');
    backdrop.classList.remove('is-visible');
    panel.setAttribute('aria-hidden', 'true');
    bell.setAttribute('aria-expanded', 'false');
    window.setTimeout(() => { panel.hidden = true; backdrop.hidden = true; }, 220);
  }
  bell.addEventListener('click', () => panel.hidden ? openPanel() : closePanel());
  closeButton?.addEventListener('click', closePanel);
  backdrop?.addEventListener('click', closePanel);
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) closePanel(); });
  window.addEventListener('storage', event => {
    if (event.key === READ_KEY) { readIds = loadReadIds(); updateBadge(); }
  });
  load();
  window.setInterval(load, 120000);
})();