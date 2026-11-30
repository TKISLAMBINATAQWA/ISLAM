(() => {
  const info = window.SCHOOL_INFO || {};
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && value) el.textContent = value;
  };
  const setLink = (id, href, labelId, label) => {
    const el = document.getElementById(id);
    if (!el) return;
    const valid = href && !href.includes('ISI_') && !href.includes('ISI ');
    if (valid) {
      el.href = href;
      el.classList.add('is-configured');
      if (labelId) setText(labelId, label);
    } else {
      el.href = '#';
      el.classList.add('not-configured');
      el.addEventListener('click', event => event.preventDefault());
      if (labelId) setText(labelId, 'Tautan resmi sekolah belum diatur');
    }
  };

  setText('schoolAddress', info.address && !info.address.startsWith('ISI_') ? info.address : 'Alamat sekolah akan ditambahkan.');
  const phone = (info.whatsapp || '').replace(/\D/g, '');
  if (phone && !info.whatsapp.includes('ISI_')) {
    setLink('whatsappLink', `https://wa.me/${phone}`, 'whatsappText', `Chat WhatsApp: +${phone}`);
  } else {
    setLink('whatsappLink', '', 'whatsappText', 'Nomor WhatsApp resmi belum diatur');
  }

  if (info.email && !info.email.includes('ISI_')) {
    setLink('emailLink', `mailto:${info.email}`, 'emailText', info.email);
  } else {
    setLink('emailLink', '', 'emailText', 'Email resmi sekolah belum diatur');
  }

  setLink('facebookLink', info.facebook, 'facebookLabel', 'Kunjungi Facebook sekolah');
  setLink('instagramLink', info.instagram, 'instagramLabel', 'Kunjungi Instagram sekolah');
  setLink('youtubeLink', info.youtube, 'youtubeLabel', 'Tonton YouTube sekolah');
})();
