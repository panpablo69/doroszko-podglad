/* „Słoje” — żywy motyw marki: koncentryczne, organiczne linie (słoje drzewa / linie papilarne / fala dotyku).
   Użycie: <canvas class="rings" data-tone="light|dark" data-cx="0.7" data-cy="0.5" data-gap="22"></canvas> */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;

  function init(canvas) {
    const ctx = canvas.getContext('2d');
    const dark = canvas.dataset.tone === 'dark';
    const cx0 = parseFloat(canvas.dataset.cx || '0.5');
    const cy0 = parseFloat(canvas.dataset.cy || '0.5');
    const mcx = parseFloat(canvas.dataset.mcx || cx0);
    const mcy = parseFloat(canvas.dataset.mcy || cy0);
    const gapBase = parseFloat(canvas.dataset.gap || '22');
    const accentIdx = parseInt(canvas.dataset.accent || '4', 10);
    const base = dark ? '63,208,191' : '14,59,58';
    const peak = dark ? 0.26 : 0.17;
    let w = 0, h = 0, t = Math.random() * 60, visible = false, raf = 0, last = 0;
    let px = 0.5, py = 0.5, tx = 0.5, ty = 0.5;

    function size() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function draw() {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      px += (tx - px) * 0.05; py += (ty - py) * 0.05;
      const m = w <= 900;                      // na telefonie środek słojów może leżeć gdzie indziej
      const cx = w * (m ? mcx : cx0) + (px - 0.5) * 46;
      const cy = h * (m ? mcy : cy0) + (py - 0.5) * 46;
      const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
      const gap = Math.max(15, Math.min(gapBase, w / 30));
      const n = Math.ceil(maxR / gap);
      const N = 96;
      for (let i = 1; i <= n; i++) {
        const r0 = i * gap;
        const amp = Math.min(0.018 + 0.04 * Math.min(1, i / 14), gap * 1.4 / r0);   // sąsiednie słoje nigdy się nie przecinają
        ctx.beginPath();
        for (let k = 0; k <= N; k++) {
          const th = (k / N) * TAU;
          const d = r0 * (1 + amp * (
            0.5 * Math.sin(th * 2 + t * 0.25 + i * 0.21) +
            0.3 * Math.sin(th * 3 - t * 0.18 + i * 0.33) +
            0.2 * Math.sin(th * 5 + t * 0.12 - i * 0.17)));
          const x = cx + Math.cos(th) * d;
          const y = cy + Math.sin(th) * d * 0.94;
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath();
        const fade = 1 - Math.pow(r0 / maxR, 1.35);
        if (i === accentIdx) {
          ctx.strokeStyle = 'rgba(240,151,74,' + (0.85 * fade + 0.1).toFixed(3) + ')';
          ctx.lineWidth = 1.6;
        } else {
          ctx.strokeStyle = 'rgba(' + base + ',' + (peak * fade + 0.025).toFixed(3) + ')';
          ctx.lineWidth = 1;
        }
        ctx.stroke();
      }
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return;           // ~30 kl./s wystarczy
      t += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw();
    }
    function start() { if (!raf && visible && !reduce && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; }

    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting; visible ? start() : stop();
    }, { rootMargin: '100px' }).observe(canvas);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

    const host = canvas.parentElement;
    host.addEventListener('pointermove', function (e) {
      const r = host.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height;
    }, { passive: true });
    host.addEventListener('pointerleave', function () { tx = 0.5; ty = 0.5; });
    size();
  }

  document.querySelectorAll('canvas.rings').forEach(init);
})();
