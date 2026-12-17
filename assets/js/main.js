/* Krunal Patel — Portfolio (vanilla JS, GitHub Pages friendly) */

(function () {
  'use strict';

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const onIdle = (cb) => (window.requestIdleCallback || window.requestAnimationFrame)(cb);

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  (function typed() {
    const el = $('#typed');
    if (!el) return;
    const roles = [
      'Technical Lead – 5G NR',
      'RAN Protocol Validator',
      'O-RAN Integration Lead',
      'MAC/L2 Feature Engineer',
    ];
    let i = 0;
    let word = '';
    let pos = 0;
    let deleting = false;

    function tick() {
      const full = roles[i];
      if (!deleting) {
        word = full.slice(0, ++pos);
        if (pos === full.length) {
          deleting = true;
          setTimeout(tick, 1400);
          el.textContent = word;
          return;
        }
      } else {
        word = full.slice(0, --pos);
        if (pos === 0) {
          deleting = false;
          i = (i + 1) % roles.length;
        }
      }
      el.textContent = word;
      setTimeout(tick, deleting ? 35 : 65);
    }
    tick();
  })();

  (function networkBg() {
    const cv = $('#netbg');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const LINK = 150;
    let w = 0, h = 0, dpr = 1, nodes = [], pulses = [], raf = 0, last = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(18, Math.min(60, Math.round((w * h) / 26000)));
      nodes = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
        tower: Math.random() < 0.18,
      }));
      pulses = [];
    }

    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      for (const p of nodes) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = 'rgba(107,224,178,' + (0.14 * (1 - d / LINK)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            if (!still && pulses.length < 14 && Math.random() < 0.0006 * dt) {
              pulses.push({ a, b, t: 0 });
            }
          }
        }
      }
      for (const p of nodes) {
        ctx.fillStyle = p.tower ? 'rgba(185,255,102,0.55)' : 'rgba(107,224,178,0.35)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.tower ? 2.6 : 1.6, 0, Math.PI * 2); ctx.fill();
        if (p.tower) {
          const r = 6 + ((performance.now() / 60 + p.x) % 22);
          ctx.strokeStyle = 'rgba(185,255,102,' + (0.22 * (1 - (r - 6) / 22)).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
        }
      }
      pulses = pulses.filter((p) => (p.t += 0.012 * dt) < 1);
      for (const p of pulses) {
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = 'rgba(185,255,102,0.9)';
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    function loop(now) {
      const dt = Math.min(50, now - last) / 16.7;
      last = now;
      draw(dt);
      raf = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize);
    if (still) { draw(0); return; }
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
    });
    last = performance.now();
    raf = requestAnimationFrame(loop);
  })();

  (function drawer() {
    const btn   = $('#menuBtn');
    const close = $('#drawerClose');
    const draw  = $('#drawer');
    if (!btn || !draw) return;

    function open() {
      draw.classList.add('is-open');
      draw.setAttribute('aria-hidden', 'false');
      btn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
    }
    function shut() {
      draw.classList.remove('is-open');
      draw.setAttribute('aria-hidden', 'true');
      btn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
    }
    btn.addEventListener('click', open);
    if (close) close.addEventListener('click', shut);
    $$('[data-drawer-link]', draw).forEach((a) => a.addEventListener('click', shut));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && draw.classList.contains('is-open')) shut();
    });
  })();

  (function anchors() {
    const topbarH = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--topbar-h').trim();
      const n = parseInt(v, 10);
      return Number.isFinite(n) ? n : 64;
    };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      if (!id) return;
      const tgt = document.getElementById(id);
      if (!tgt) return;
      e.preventDefault();
      const top = tgt.getBoundingClientRect().top + window.pageYOffset - topbarH() - 8;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#' + id);
    });
  })();

  (function reveals() {
    const targets = $$('.reveal');
    if (!targets.length || !('IntersectionObserver' in window)) {
      targets.forEach((t) => t.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    targets.forEach((t) => io.observe(t));
  })();

  (function scrollSpy() {
    const railItems = $$('.rail__item');
    const topItems  = $$('#topnav li[data-target]');
    const progEl    = $('#railProgress');
    const allItems  = [...railItems, ...topItems];
    if (!allItems.length) return;

    const orderSource = railItems.length ? railItems : topItems;
    const sections = orderSource
      .map((li) => ({ id: li.dataset.target, el: document.getElementById(li.dataset.target) }))
      .filter((x) => x.el);

    function topbarH() {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--topbar-h').trim();
      const n = parseInt(v, 10);
      return Number.isFinite(n) ? n : 64;
    }

    let ticking = false;
    function update() {
      ticking = false;
      const probe = window.pageYOffset + topbarH() + 80;

      let activeIdx = 0;
      for (let i = 0; i < sections.length; i++) {
        const top = sections[i].el.getBoundingClientRect().top + window.pageYOffset;
        if (top <= probe) activeIdx = i;
      }

      allItems.forEach((li) => {
        const i = sections.findIndex((s) => s.id === li.dataset.target);
        li.classList.toggle('is-active', i === activeIdx);
        li.classList.toggle('is-done',   i > -1 && i < activeIdx);
      });

      if (progEl && railItems.length) {
        const activeId = sections[activeIdx].id;
        const activeLi = railItems.find((li) => li.dataset.target === activeId);
        if (activeLi) {
          const list   = railItems[0].parentNode;
          const listR  = list.getBoundingClientRect();
          const firstR = railItems[0].getBoundingClientRect();
          const activR = activeLi.getBoundingClientRect();
          const startY = (firstR.top - listR.top) + 14;
          const endY   = (activR.top  - listR.top) + 14;
          progEl.style.height = Math.max(0, endY - startY) + 'px';
        }
      }
    }

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    onIdle(update);
  })();

  (function prefetchResume() {
    const link = document.querySelector('a[href="docs/KrunalCV.pdf"]');
    if (!link) return;
    let done = false;
    link.addEventListener('mouseenter', () => {
      if (done) return;
      done = true;
      const l = document.createElement('link');
      l.rel = 'prefetch';
      l.href = 'docs/KrunalCV.pdf';
      document.head.appendChild(l);
    }, { once: true });
  })();
})();