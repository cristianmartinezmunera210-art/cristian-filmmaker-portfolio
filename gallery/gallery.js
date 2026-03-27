/* ═══════════════════════════════════════════════
   GALLERY.JS — Lógica compartida para galerías
   de fotos (lightbox) y videos (modal)
   ═══════════════════════════════════════════════ */

/* ─────────────────────────────────────────────
   LIGHTBOX DE FOTOS
   Uso: llamar initLightbox() en páginas de foto
   ───────────────────────────────────────────── */
function initLightbox() {
  const items = Array.from(document.querySelectorAll('.photo-item'));
  if (!items.length) return;

  // Crear elementos del lightbox
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = `
    <button class="lightbox__close" aria-label="Cerrar">×</button>
    <button class="lightbox__prev" aria-label="Anterior">‹</button>
    <img class="lightbox__img" src="" alt="" />
    <button class="lightbox__next" aria-label="Siguiente">›</button>
    <span class="lightbox__counter"></span>
    <span class="lightbox__caption"></span>
  `;
  document.body.appendChild(lb);

  const lbImg     = lb.querySelector('.lightbox__img');
  const lbClose   = lb.querySelector('.lightbox__close');
  const lbPrev    = lb.querySelector('.lightbox__prev');
  const lbNext    = lb.querySelector('.lightbox__next');
  const lbCounter = lb.querySelector('.lightbox__counter');
  const lbCaption = lb.querySelector('.lightbox__caption');

  let current = 0;

  function getSrc(item) {
    // Usa data-src (full-res) si existe, si no la src del img
    if (item.dataset.src) return item.dataset.src;
    const img = item.querySelector('img');
    return img ? img.src : '';
  }
  function getCaption(item) {
    return item.dataset.caption || '';
  }

  function openAt(index) {
    current = index;
    const src = getSrc(items[current]);
    lbImg.src = src || '';
    lbImg.alt = getCaption(items[current]);
    lbCaption.textContent = getCaption(items[current]);
    lbCounter.textContent = `${current + 1} / ${items.length}`;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    // Limpiar src después de la transición para parar la carga
    setTimeout(() => { lbImg.src = ''; }, 350);
  }

  function prev() {
    current = (current - 1 + items.length) % items.length;
    openAt(current);
  }
  function next() {
    current = (current + 1) % items.length;
    openAt(current);
  }

  // Event listeners
  items.forEach((item, i) => item.addEventListener('click', () => openAt(i)));
  lbClose.addEventListener('click', close);
  lbPrev.addEventListener('click', prev);
  lbNext.addEventListener('click', next);

  // Cierra al hacer clic fuera de la imagen
  lb.addEventListener('click', (e) => {
    if (e.target === lb) close();
  });

  // Teclado
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'ArrowLeft')  prev();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'Escape')     close();
  });

  // Swipe en móvil
  let touchStartX = 0;
  lb.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 50) delta < 0 ? next() : prev();
  });
}

/* ─────────────────────────────────────────────
   MODAL DE VIDEO
   Uso: llamar initVideoModal() en páginas de video
   ───────────────────────────────────────────── */
function initVideoModal() {
  const cards = document.querySelectorAll('.video-card');
  if (!cards.length) return;

  const modal = document.createElement('div');
  modal.className = 'video-modal';
  modal.innerHTML = `
    <div class="video-modal__inner">
      <button class="video-modal__close" aria-label="Cerrar">×</button>
      <div class="video-modal__player" id="videoPlayer"></div>
    </div>
  `;
  document.body.appendChild(modal);

  const player = modal.querySelector('#videoPlayer');
  const closeBtn = modal.querySelector('.video-modal__close');

  function openVideo(card) {
    const videoSrc  = card.dataset.video  || '';   // URL de video local o YouTube embed
    const videoType = card.dataset.type   || 'youtube'; // 'youtube' | 'vimeo' | 'local'
    const title     = card.dataset.title  || '';

    player.innerHTML = '';

    if (videoType === 'youtube' || videoType === 'vimeo') {
      // Convierte URL normal de YouTube a embed
      let embedSrc = videoSrc;
      if (videoSrc.includes('youtube.com/watch')) {
        const id = new URL(videoSrc).searchParams.get('v');
        embedSrc = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
      } else if (videoSrc.includes('youtu.be/')) {
        const id = videoSrc.split('youtu.be/')[1].split('?')[0];
        embedSrc = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
      } else if (videoSrc.includes('vimeo.com/')) {
        const id = videoSrc.split('vimeo.com/')[1].split('?')[0];
        embedSrc = `https://player.vimeo.com/video/${id}?autoplay=1`;
      }
      const iframe = document.createElement('iframe');
      iframe.src = embedSrc;
      iframe.allow = 'autoplay; fullscreen; picture-in-picture';
      iframe.title = title;
      player.appendChild(iframe);
    } else if (videoType === 'local') {
      const video = document.createElement('video');
      video.src = videoSrc;
      video.controls = true;
      video.autoplay = true;
      player.appendChild(video);
    }

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { player.innerHTML = ''; }, 350);
  }

  cards.forEach(card => card.addEventListener('click', () => openVideo(card)));
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
}

/* ─────────────────────────────────────────────
   SCROLL REVEAL (compartido)
   ───────────────────────────────────────────── */
function initReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

/* ─────────────────────────────────────────────
   AÑO EN FOOTER
   ───────────────────────────────────────────── */
function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

// Auto-init al cargar
document.addEventListener('DOMContentLoaded', () => {
  initReveal();
  initYear();
});
