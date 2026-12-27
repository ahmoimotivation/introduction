(() => {
  const data = window.MOI_SITE;
  document.querySelector('#year').textContent = new Date().getFullYear();
  const portrait = document.querySelector('#portrait');
  if (data.portrait && data.portrait !== portrait.getAttribute('src')) portrait.src = data.portrait;
  document.querySelectorAll('[data-instagram]').forEach(link => {
    if (data.instagramUrl) link.href = data.instagramUrl;
  });

  const header = document.querySelector('.header');
  const menu = document.querySelector('#menu');
  const toggle = document.querySelector('.toggle');
  const links = [...menu.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
    menu.classList.toggle('open', open);
  }
  toggle.addEventListener('click', event => {
    const open = !menu.classList.contains('open');
    setMenu(open);
    if (open && !event.detail) links[0].focus();
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target) && menu.classList.contains('open')) setMenu(false);
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia('(max-width: 780px)').addEventListener('change', () => setMenu(false));

  let current = -1;
  function markSection() {
    const threshold = header.offsetHeight + Math.min(140, innerHeight * .22);
    let index = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= threshold) index = i;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) index = links.length - 1;
    if (index === current) return;
    if (current >= 0) links[current].removeAttribute('aria-current');
    links[index].setAttribute('aria-current', 'location');
    current = index;
  }

  // Keep the original files as the source for both thumbnails and the viewer.
  const size = {
    million: [1080, 1276], performance: [987, 1473],
    roi: [987, 1428], car: [1080, 1276], homes: [3, 4]
  };
  document.querySelectorAll('[data-album]').forEach(album => {
    const group = album.dataset.album;
    data.investmentPhotos.filter(item => item.group === group).forEach(photo => {
      const frame = document.createElement('figure');
      const link = document.createElement('a');
      link.className = 'photo';
      link.href = photo.src;
      link.dataset.caption = photo.caption;
      const image = document.createElement('img');
      [image.width, image.height] = size[group];
      image.alt = photo.alt;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.src = photo.src;
      link.append(image);
      frame.append(link);
      if (photo.label) {
        const caption = document.createElement('figcaption');
        caption.textContent = photo.label;
        frame.append(caption);
      }
      album.append(frame);
    });
  });

  const viewer = document.querySelector('.viewer');
  const image = viewer.querySelector('img');
  const previous = viewer.querySelector('.previous');
  const next = viewer.querySelector('.next');
  const caption = viewer.querySelector('p');
  let gallery = [];
  let position = 0;
  function showPhoto(index) {
    position = (index + gallery.length) % gallery.length;
    const link = gallery[position];
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    caption.textContent = link.dataset.caption;
    previous.hidden = next.hidden = gallery.length < 2;
    if (gallery.length > 1) {
      const counter = document.createElement('span');
      counter.textContent = (position + 1) + ' / ' + gallery.length;
      caption.append(counter);
    }
  }

  document.querySelectorAll('[data-caption]').forEach(link => {
    link.setAttribute('aria-label', '放大查看' + link.querySelector('img').alt);
    link.insertAdjacentHTML('beforeend', '<span class="zoom" aria-hidden="true"><svg class="icon"><use href="#expand"/></svg></span>');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !viewer.showModal) return;
      event.preventDefault();
      const group = link.closest('[data-album], .memories');
      gallery = [...group.querySelectorAll('[data-caption]')];
      showPhoto(gallery.indexOf(link));
      viewer.showModal();
    });
  });
  previous.addEventListener('click', () => showPhoto(position - 1));
  next.addEventListener('click', () => showPhoto(position + 1));
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target.classList.contains('viewer-frame')) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPhoto(position - 1);
    if (event.key === 'ArrowRight') showPhoto(position + 1);
  });
  let touch = null;
  image.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  image.addEventListener('touchend', event => {
    if (!touch || window.visualViewport?.scale > 1) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      showPhoto(position + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  addEventListener('scroll', markSection, { passive: true });
  addEventListener('resize', markSection);
  markSection();
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));
})();
