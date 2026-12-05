const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- YouTube: miniatura liviana, iframe al hacer clic ---------- */
document.querySelectorAll('.yt-lite').forEach((el) => {
  const id = el.dataset.id;
  const thumb = el.classList.contains('vertical') ? 'oardefault' : 'hqdefault';
  el.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/${thumb}.jpg), url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
  el.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    iframe.title = 'Video de YouTube';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    el.appendChild(iframe);
    el.classList.add('playing');
  }, { once: true });
});

/* ---------- Twitch: el reproductor exige el dominio (parent) ---------- */
(function loadTwitch() {
  const box = document.getElementById('twitch-player');
  const host = location.hostname;
  if (!box || !host) return; // abierto como archivo local: queda el enlace
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    const iframe = document.createElement('iframe');
    iframe.src = `https://player.twitch.tv/?channel=queweba1&parent=${encodeURIComponent(host)}&muted=true&autoplay=false`;
    iframe.title = 'Canal de Twitch queweba1';
    iframe.allowFullscreen = true;
    box.appendChild(iframe);
  }, { rootMargin: '400px' });
  io.observe(box);
})();

/* ---------- Texto que se "descifra" ---------- */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_\\/[]{}=+*^?#';
function scramble(el) {
  const final = el.dataset.text;
  let frame = 0;
  const total = final.length * 2 + 10;
  clearInterval(el._t);
  el._t = setInterval(() => {
    el.textContent = final.split('').map((c, i) => {
      if (c === ' ' || frame > i * 2 + 6) return c;
      return GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }).join('');
    if (++frame > total) { clearInterval(el._t); el.textContent = final; }
  }, 35);
}

/* ---------- Partir títulos en palabras ---------- */
function splitWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'wrd';
          const inner = document.createElement('span'); inner.textContent = part;
          w.appendChild(inner); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
}

/* ---------- Contador ---------- */
function countUp(el) {
  const target = +el.dataset.count;
  if (!hasGsap || reduceMotion) { el.textContent = target; return; }
  const o = { v: 0 };
  gsap.to(o, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
}

if (!hasGsap || reduceMotion) {
  // Sin animaciones: todo visible y estático
  document.querySelectorAll('.manifesto-text .w').forEach((w) => (w.style.opacity = 1));
} else {
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Scroll suave (Lenis) ---------- */
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis ? lenis.scrollTo(target, { offset: -70 }) : target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------- Barra de progreso + nav que se esconde ---------- */
  gsap.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
  const nav = document.querySelector('.nav');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      nav.classList.toggle('scrolled', self.scroll() > 40);
      nav.classList.toggle('hide', self.direction === 1 && self.scroll() > 600);
    },
  });

  /* ---------- Intro del hero ---------- */
  const chars = gsap.utils.toArray('.hero-name .ch');
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from(chars, { yPercent: 120, rotate: (i) => (i % 2 ? 12 : -12), opacity: 0, duration: 1.4, stagger: 0.07 })
    .from('.hero-top > *, .hero-bottom > *', { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, '-=1')
    .add(() => document.querySelectorAll('.hero .scramble').forEach((el, i) => setTimeout(() => scramble(el), i * 180)), '-=1.1');

  // Al hacer scroll las letras se separan a distintas velocidades
  const spread = [-1.4, -0.6, 0.3, 0.9, 1.6, 2.2];
  chars.forEach((c, i) => {
    gsap.to(c, {
      yPercent: -40 - i * 25, xPercent: spread[i] * 30, rotate: spread[i] * 8, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
  });
  gsap.to('.hero-bottom, .hero-top', { y: -80, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });
  document.querySelectorAll('.blob').forEach((b) => {
    gsap.to(b, { y: () => window.innerHeight * +b.dataset.speed, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  /* ---------- Stats ---------- */
  gsap.from('.stat', {
    y: 80, opacity: 0, rotate: (i) => (i - 1) * 4, duration: 1, ease: 'back.out(1.6)', stagger: 0.12,
    scrollTrigger: { trigger: '.stats', start: 'top 85%', once: true, onEnter: () => document.querySelectorAll('.stat-num').forEach(countUp) },
  });

  /* ---------- Marquees: velocidad según el scroll ---------- */
  const tracks = gsap.utils.toArray('.marquee-track').map((el) => ({ el, x: 0, dir: +el.dataset.dir }));
  let boost = 0;
  if (lenis) lenis.on('scroll', ({ velocity }) => { boost = velocity; });
  gsap.ticker.add(() => {
    boost *= 0.92;
    tracks.forEach((t) => {
      const half = t.el.scrollWidth / 2;
      const scrollDir = boost < 0 ? -1 : 1;
      t.x += t.dir * scrollDir * (1.2 + Math.abs(boost) * 0.6);
      if (t.x <= -half) t.x += half;
      if (t.x > 0) t.x -= half;
      t.el.style.transform = `translate3d(${t.x}px,0,0)`;
    });
  });
  gsap.fromTo('.m1', { rotate: -6 }, { rotate: 0, ease: 'none', scrollTrigger: { trigger: '.marquees', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.m2', { rotate: 5 }, { rotate: -1, ease: 'none', scrollTrigger: { trigger: '.marquees', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- Manifiesto: palabras que se encienden ---------- */
  const mt = document.querySelector('.manifesto-text');
  const wrapWords = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) wrapWords(n);
    });
  };
  wrapWords(mt);
  gsap.to('.manifesto-text .w', {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.manifesto', start: 'top 70%', end: 'bottom 60%', scrub: true },
  });

  /* ---------- Títulos: palabras que suben ---------- */
  document.querySelectorAll('.split').forEach((h) => {
    splitWords(h);
    gsap.from(h.querySelectorAll('.wrd > span'), {
      yPercent: 110, rotate: 6, duration: 1, ease: 'expo.out', stagger: 0.06,
      scrollTrigger: { trigger: h, start: 'top 88%', once: true },
    });
  });
  gsap.utils.toArray('.section-head p, .section-head .tag, .yt-head p, .yt-head .tag, .yt-head .btn').forEach((el) => {
    gsap.from(el, { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  const mm = gsap.matchMedia();

  /* ---------- TikTok: entran desde los lados ---------- */
  gsap.from('.tt-card.from-left', { xPercent: -30, rotate: -6, opacity: 0, ease: 'power3.out', scrollTrigger: { trigger: '.tt-grid', start: 'top 90%', end: 'top 40%', scrub: 1 } });
  gsap.from('.tt-card.from-right', { xPercent: 30, rotate: 6, opacity: 0, ease: 'power3.out', scrollTrigger: { trigger: '.tt-grid', start: 'top 90%', end: 'top 40%', scrub: 1 } });

  /* ---------- YouTube: scroll horizontal fijado (escritorio) ---------- */
  mm.add('(min-width: 769px)', () => {
    const track = document.querySelector('.yt-row');
    const pin = document.querySelector('.yt-pin');
    const dist = () => track.scrollWidth - window.innerWidth;
    const tween = gsap.to(track, {
      x: () => -Math.max(0, dist()), ease: 'none',
      scrollTrigger: { trigger: '.yt-section', start: 'top top', end: () => '+=' + Math.max(0, dist()), pin, scrub: 1, invalidateOnRefresh: true },
    });
    // Cada video gira un poco mientras pasa
    gsap.utils.toArray('.yt-lite').forEach((v, i) => {
      gsap.fromTo(v, { rotate: i % 2 ? 4 : -4, y: i % 2 ? 40 : -40 }, {
        rotate: 0, y: 0, ease: 'none',
        scrollTrigger: { trigger: v, containerAnimation: tween, start: 'left right', end: 'center center', scrub: true },
      });
    });
  });

  /* ---------- Twitch: pantalla que se levanta en 3D ---------- */
  gsap.fromTo('.twitch-wrap',
    { rotateX: 55, scale: 0.75, y: 120 },
    { rotateX: 0, scale: 1, y: 0, ease: 'power2.out', scrollTrigger: { trigger: '.twitch-stage', start: 'top 95%', end: 'top 25%', scrub: 1 } });
  gsap.fromTo('.twitch-floor', { opacity: 0 }, { opacity: 1, scrollTrigger: { trigger: '.twitch-stage', start: 'top 90%', end: 'top 30%', scrub: true } });

  /* ---------- Servicios: cartas que se apilan ---------- */
  const cards = gsap.utils.toArray('.stack-card');
  cards.forEach((card, i) => {
    if (i === cards.length - 1) return;
    gsap.fromTo(card, { scale: 1, filter: 'brightness(1)' }, {
      scale: 0.92 + i * 0.012, filter: 'brightness(0.7)', ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: cards[i + 1], start: 'top 60%', end: () => 'top ' + (130 + (i + 1) * 22) + 'px', scrub: true },
    });
  });
  cards.forEach((card) => {
    gsap.from(card.querySelector('.emoji'), { rotate: -40, scale: 0.4, ease: 'back.out(2)', duration: 1, scrollTrigger: { trigger: card, start: 'top 85%', once: true } });
  });

  /* ---------- Proceso: línea que se dibuja ---------- */
  gsap.to('.process-line span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.process', start: 'top 80%', end: 'bottom 60%', scrub: true } });
  gsap.from('.step', { y: 60, opacity: 0, stagger: 0.15, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.process', start: 'top 80%', once: true } });

  /* ---------- Contacto: texto gigante que se cruza ---------- */
  gsap.fromTo('.contact-big span:first-child', { xPercent: -40 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'center center', scrub: true } });
  gsap.fromTo('.contact-big span:last-child', { xPercent: 40 }, { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'center center', scrub: true } });
  gsap.from('.contact-btn', { y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.contact-actions', start: 'top 90%', once: true } });
  ScrollTrigger.create({ trigger: '.footer', start: 'top bottom', once: true, onEnter: () => document.querySelectorAll('.footer .scramble').forEach(scramble) });

  /* ---------- Cursor y botones magnéticos (solo mouse) ---------- */
  if (window.matchMedia('(pointer: fine)').matches) {
    const cursor = document.querySelector('.cursor');
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
    window.addEventListener('mousemove', (e) => { xTo(e.clientX); yTo(e.clientY); });
    document.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('big'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('big'));
    });
    document.querySelectorAll('.magnetic, .btn').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3.out' });
      });
      el.addEventListener('mouseleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, .4)' }));
    });
    // Hover en letras del nombre
    chars.forEach((c) => c.addEventListener('mouseenter', () => {
      gsap.fromTo(c, { scaleY: 1 }, { scaleY: 1.25, yoyo: true, repeat: 1, duration: 0.18, ease: 'power2.out' });
    }));
  }

  // Los embeds de TikTok cambian de alto al cargar: recalcular posiciones
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 250); }).observe(document.querySelector('.tt-grid'));
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
