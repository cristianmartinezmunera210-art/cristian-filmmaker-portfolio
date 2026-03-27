/* ═══════════════════════════════════════════════
   CRISTIAN MARTINEZ — script.js
   ═══════════════════════════════════════════════ */

// === AÑO EN FOOTER ===
document.getElementById('year').textContent = new Date().getFullYear();

// === HEADER: sólido al hacer scroll ===
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// === SCROLL REVEAL ===
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target); // una sola vez
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Hero: revelar inmediatamente al cargar
window.addEventListener('load', () => {
  document.querySelectorAll('.hero .reveal').forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 80 + i * 90);
  });
});

// === MOBILE NAV ===
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');

navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('open');
  nav.classList.toggle('open');
  document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
});

// Cierra el nav al hacer clic en un enlace
nav.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('open');
    nav.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// Cierra al hacer clic fuera
document.addEventListener('click', (e) => {
  if (nav.classList.contains('open') && !nav.contains(e.target) && !navToggle.contains(e.target)) {
    navToggle.classList.remove('open');
    nav.classList.remove('open');
    document.body.style.overflow = '';
  }
});

// === FAQ ACCORDION ===
document.querySelectorAll('.faq-item__q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const isOpen = item.classList.contains('open');
    // Cierra todos
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    // Abre si estaba cerrado
    if (!isOpen) item.classList.add('open');
  });
});

// === GALLERY TABS (Fotografía / Video) ===
const tabs = document.querySelectorAll('.tab');
const catFoto  = document.getElementById('cat-foto');
const catVideo = document.getElementById('cat-video');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    if (tab.dataset.tab === 'foto') {
      catFoto.classList.remove('hidden');
      catVideo.classList.add('hidden');
    } else {
      catFoto.classList.add('hidden');
      catVideo.classList.remove('hidden');
      // Re-observar los elementos del tab de video para el reveal
      catVideo.querySelectorAll('.reveal:not(.visible)').forEach(el => revealObserver.observe(el));
    }
  });
});
