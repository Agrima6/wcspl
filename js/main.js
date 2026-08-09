/* ============================
   WCSPL — main.js
============================ */

/* ——— LOADER ——— */
window.addEventListener('load', () => {
  setTimeout(() => {
    const ld = document.getElementById('loader');
    if (ld) ld.classList.add('out');
  }, 1500);
});

/* ——— NAV SCROLL ——— */
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
  nav && nav.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

/* ——— HAMBURGER ——— */
const hbg = document.querySelector('.hamburger');
const mob = document.querySelector('.nav-mob');
hbg?.addEventListener('click', () => {
  hbg.classList.toggle('open');
  mob?.classList.toggle('open');
});
document.querySelectorAll('.nav-mob a').forEach(a => {
  a.addEventListener('click', () => {
    hbg?.classList.remove('open');
    mob?.classList.remove('open');
  });
});

/* ——— REVEAL ON SCROLL ——— */
const rvEls = document.querySelectorAll('.rv, .rv-l, .rv-r');
const rvObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });
rvEls.forEach(el => rvObs.observe(el));

/* ——— COUNTER ANIMATION ——— */
function animCount(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const dur = 1800;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    const cur = ease * target;
    el.textContent = prefix + (Number.isInteger(target) ? Math.round(cur) : cur.toFixed(1)) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const cntObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { animCount(e.target); cntObs.unobserve(e.target); }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.count').forEach(el => cntObs.observe(el));

/* ——— ACTIVE NAV LINK ——— */
const path = window.location.pathname;
document.querySelectorAll('nav a, .nav-mob a').forEach(link => {
  const href = link.getAttribute('href') || '';
  if ((path === '/' || path.endsWith('index.html')) && href.includes('index')) link.classList.add('active');
  else if (href !== 'index.html' && href !== '/' && href && path.includes(href)) link.classList.add('active');
});

/* ——— SMOOTH TYPED CURSOR (hero) ——— */
const typed = document.getElementById('typed-text');
if (typed) {
  const words = ['Supercharged.', 'Optimised.', 'Unstoppable.'];
  let wi = 0, ci = 0, deleting = false;
  function typeLoop() {
    const word = words[wi];
    if (!deleting) {
      typed.textContent = word.slice(0, ++ci);
      if (ci === word.length) { deleting = true; setTimeout(typeLoop, 1800); return; }
    } else {
      typed.textContent = word.slice(0, --ci);
      if (ci === 0) { deleting = false; wi = (wi + 1) % words.length; }
    }
    setTimeout(typeLoop, deleting ? 60 : 100);
  }
  setTimeout(typeLoop, 1600);
}

/* ——— PARALLAX BLOB ——— */
const blob = document.querySelector('.hero-blob');
if (blob) {
  window.addEventListener('mousemove', e => {
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 14;
    blob.style.transform = `translate(${x}px, calc(-50% + ${y}px))`;
  }, { passive: true });
}

/* ——— FLOATING CARDS TILT ——— */
document.querySelectorAll('.metric-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(500px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) scale(1.03)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ——— MARQUEE PAUSE ON HOVER ——— */
const mq = document.querySelector('.marquee-track');
if (mq) {
  mq.parentElement.addEventListener('mouseenter', () => mq.style.animationPlayState = 'paused');
  mq.parentElement.addEventListener('mouseleave', () => mq.style.animationPlayState = 'running');
}

/* ——— TESTIMONIAL SLIDER ——— */
const slides = document.querySelectorAll('.t-slide');
const dots = document.querySelectorAll('.t-dot');
let cur = 0;
function goTo(n) {
  slides[cur]?.classList.remove('active');
  dots[cur]?.classList.remove('active');
  cur = (n + slides.length) % slides.length;
  slides[cur]?.classList.add('active');
  dots[cur]?.classList.add('active');
}
if (slides.length) {
  goTo(0);
  setInterval(() => goTo(cur + 1), 5000);
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));
}