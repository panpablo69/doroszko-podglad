(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* rok w stopce */
  const rok = $('#rok'); if (rok) rok.textContent = new Date().getFullYear();

  /* ---------- nawigacja ---------- */
  const nav = $('#nav'), burger = $('#burger'), mmenu = $('#mmenu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('a', mmenu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width: 1041px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* aktywna pozycja menu */
  const links = $$('.nav__links a');
  const secIO = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => { const s = $(l.getAttribute('href')); if (s) secIO.observe(s); });

  /* ---------- reveal ---------- */
  const revIO = new IntersectionObserver((es, o) => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); o.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('[data-reveal]').forEach(el => revIO.observe(el));

  /* ---------- akordeon ---------- */
  const items = $$('#acc .acc__item');
  items.forEach(item => {
    const btn = $('.acc__btn', item);
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      items.forEach(i => { i.classList.remove('is-open'); $('.acc__btn', i).setAttribute('aria-expanded', 'false'); });
      if (open) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- marquee: druga kopia dla płynnej pętli ---------- */
  const marq = $('#marq');
  if (marq) marq.appendChild(marq.firstElementChild.cloneNode(true));

  /* ---------- hero: dwa ujęcia z lasu przenikają się ---------- */
  const v1 = $('#v1'), v2 = $('#v2');
  if (v1 && v2 && !reduce) {
    v1.loop = false; v2.loop = false;
    const swap = (from, to) => () => {
      to.currentTime = 0;
      const p = to.play();
      if (p && p.catch) p.catch(() => { from.currentTime = 0; from.play().catch(() => {}); });
      to.classList.add('on'); from.classList.remove('on');
    };
    v1.addEventListener('ended', swap(v1, v2));
    v2.addEventListener('ended', swap(v2, v1));
    v2.preload = 'auto';
    const heroIO = new IntersectionObserver(es => {
      const cur = v1.classList.contains('on') ? v1 : v2;
      es[0].isIntersecting ? cur.play().catch(() => {}) : cur.pause();
    });
    heroIO.observe(v1.parentElement);
  } else if (v1 && reduce) { v1.removeAttribute('autoplay'); v1.pause(); }

  /* pozostałe wideo: gra tylko, gdy jest widoczne */
  if (!reduce) {
    const vidIO = new IntersectionObserver(es => {
      es.forEach(e => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); });
    }, { threshold: 0.25 });
    $$('video[data-autoplay]').forEach(v => vidIO.observe(v));
  }

  /* ---------- licznik ---------- */
  const cnt = $('#cnt');
  if (cnt && !reduce) {
    cnt.textContent = '1';
    new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      let n = 1; const id = setInterval(() => { cnt.textContent = ++n; if (n >= 5) clearInterval(id); }, 260);
    }, { threshold: 0.6 }).observe(cnt);
  }

  /* ---------- przewijanie: paralaksa, kręgosłup kroków, pasek telefonu ---------- */
  const par = $$('[data-parallax]'), parImg = $$('[data-parallax-img]');
  const steps = $('#steps'), line = steps && $('.steps__line', steps), stepEls = steps ? $$('.step', steps) : [];
  const callbar = $('#callbar'), hero = $('.hero'), contact = $('#kontakt');
  let ticking = false;

  function onScroll() {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight;
    nav.classList.toggle('is-stuck', y > 8);

    if (!reduce) {
      par.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom > -100 && r.top < vh + 100) el.style.translate = '0 ' + (y * parseFloat(el.dataset.parallax)).toFixed(1) + 'px';
      });
      parImg.forEach(img => {
        const r = img.closest('.dshape').getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) {
          const p = (r.top + r.height / 2 - vh / 2) / vh;      // -0.5 … 0.5
          img.style.transform = 'translateY(' + (-6 + p * -7).toFixed(2) + '%)';
        }
      });
    }

    if (steps) {
      const r = steps.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (vh * 0.62 - r.top) / r.height));
      line.style.setProperty('--p', p.toFixed(3));
      stepEls.forEach(s => s.classList.toggle('is-on', s.getBoundingClientRect().top < vh * 0.62));
    }

    if (callbar) {
      const pastHero = hero.getBoundingClientRect().bottom < 80;
      const atContact = contact.getBoundingClientRect().top < vh * 0.7;
      callbar.classList.toggle('is-on', pastHero && !atContact);
    }
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
