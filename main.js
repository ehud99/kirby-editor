// YouTube: miniatura liviana, el iframe se carga al hacer clic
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

// Twitch: el reproductor exige el dominio donde se muestra (parent)
(function loadTwitch() {
  const box = document.getElementById('twitch-player');
  const host = location.hostname;
  if (!box || !host) return; // abierto como archivo local: se queda el enlace
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    const iframe = document.createElement('iframe');
    iframe.src = `https://player.twitch.tv/?channel=queweba1&parent=${encodeURIComponent(host)}&muted=true&autoplay=false`;
    iframe.title = 'Canal de Twitch queweba1';
    iframe.allowFullscreen = true;
    box.appendChild(iframe);
  }, { rootMargin: '300px' });
  io.observe(box);
})();

// Animación de aparición al hacer scroll
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.section-head, .tt-card, .service, .process li, .yt-lite, .twitch-wrap, .contact-card')
  .forEach((el) => { el.classList.add('reveal'); revealIO.observe(el); });

// Contador animado en las estadísticas
document.querySelectorAll('.stat-num').forEach((el) => {
  const target = +el.dataset.count;
  if (target < 10) return;
  let n = 0;
  const step = Math.max(1, Math.round(target / 40));
  el.textContent = '0';
  const t = setInterval(() => {
    n = Math.min(target, n + step);
    el.textContent = n;
    if (n >= target) clearInterval(t);
  }, 30);
});

document.getElementById('year').textContent = new Date().getFullYear();
