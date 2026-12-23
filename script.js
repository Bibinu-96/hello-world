/* ==========================================================================
   VIPIN K — SPACE PORTFOLIO — INTERACTION SCRIPT
   All DOM-dependent setup runs after render.js dispatches "content:ready".
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─────────────────────────── LOADER ─────────────────────────────── */
  const loader    = document.getElementById('loader');
  const loaderBar = document.getElementById('loaderBar');
  let progress    = 0;
  const loadInterval = setInterval(() => {
    progress += Math.random() * 18 + 8;
    if (progress >= 96) progress = 96;
    loaderBar.style.width = progress + '%';
  }, 160);

  function hideLoader() {
    clearInterval(loadInterval);
    loaderBar.style.width = '100%';
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
    }, 280);
  }
  document.body.style.overflow = 'hidden';
  const loaderFailsafe = setTimeout(hideLoader, 6000);

  /* ─────────────────────────── SCROLL PROGRESS ─────────────────────── */
  const scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const pct = (window.scrollY / scrollable) * 100;
    if (scrollProgress) scrollProgress.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  /* ─────────────────────────── STARFIELD CANVAS ─────────────────────── */
  const canvas = document.getElementById('starfield');
  const ctx    = canvas.getContext('2d');
  let   stars  = [];
  let   shootingStars = [];
  const STAR_COUNT = prefersReducedMotion ? 80 : 280;

  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = document.documentElement.scrollHeight;
  }

  function initStars() {
    stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      const bright = Math.random() > 0.9;
      stars.push({
        x:           Math.random() * canvas.width,
        y:           Math.random() * canvas.height,
        r:           bright ? Math.random() * 2 + 0.8 : Math.random() * 1.2 + 0.2,
        baseAlpha:   bright ? Math.random() * 0.5 + 0.5 : Math.random() * 0.5 + 0.2,
        twinkleSpeed: Math.random() * 0.018 + 0.004,
        phase:       Math.random() * Math.PI * 2,
        parallax:    Math.random() * 0.5 + 0.05,
        hue:         Math.random() > 0.85
          ? (Math.random() > 0.5 ? '94,234,212' : '167,139,250')
          : Math.random() > 0.92 ? '244,114,182' : '255,255,255'
      });
    }
  }

  function maybeSpawnShootingStar() {
    if (Math.random() < 0.006 && shootingStars.length < 4) {
      shootingStars.push({
        x:     Math.random() * canvas.width,
        y:     Math.random() * canvas.height * 0.45,
        len:   Math.random() * 100 + 60,
        speed: Math.random() * 10 + 8,
        angle: Math.PI / 4 + (Math.random() * 0.4 - 0.2),
        life:  1,
        hue:   Math.random() > 0.5 ? '255,255,255' : '94,234,212'
      });
    }
  }

  let scrollOffset = 0;
  let t = 0;

  function drawStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    t += 1;

    for (const s of stars) {
      const alpha = s.baseAlpha + Math.sin(t * s.twinkleSpeed + s.phase) * 0.28;
      const y     = s.y - scrollOffset * s.parallax * 0.14;
      const wy    = ((y % canvas.height) + canvas.height) % canvas.height;

      // Bright stars get a soft cross-halo
      if (s.r > 1.5) {
        ctx.beginPath();
        ctx.arc(s.x, wy, s.r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.hue}, ${Math.max(alpha * 0.12, 0)})`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(s.x, wy, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.hue}, ${Math.max(alpha, 0.04)})`;
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      maybeSpawnShootingStar();
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const sh = shootingStars[i];
        const dx = Math.cos(sh.angle) * sh.speed;
        const dy = Math.sin(sh.angle) * sh.speed;
        sh.x += dx;
        sh.y += dy;
        sh.life -= 0.011;

        const tail = sh.len / sh.speed;
        const grad = ctx.createLinearGradient(sh.x, sh.y,
          sh.x - dx * tail, sh.y - dy * tail);
        grad.addColorStop(0, `rgba(${sh.hue},${sh.life.toFixed(2)})`);
        grad.addColorStop(1, `rgba(${sh.hue},0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth   = 1.5;
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - dx * tail, sh.y - dy * tail);
        ctx.stroke();

        if (sh.life <= 0 || sh.y > canvas.height || sh.x > canvas.width) {
          shootingStars.splice(i, 1);
        }
      }
    }

    requestAnimationFrame(drawStars);
  }

  resizeCanvas();
  initStars();
  drawStars();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resizeCanvas(); initStars(); }, 200);
  });
  window.addEventListener('scroll', () => { scrollOffset = window.scrollY; }, { passive: true });

  /* ─────────────────────────── CURSOR GLOW ──────────────────────────── */
  const cursorGlow = document.getElementById('cursorGlow');
  let gX = window.innerWidth / 2, gY = window.innerHeight / 2;
  let tX = gX, tY = gY;

  function lerpCursor() {
    gX += (tX - gX) * 0.1;
    gY += (tY - gY) * 0.1;
    cursorGlow.style.transform = `translate(${gX}px, ${gY}px) translate(-50%, -50%)`;
    requestAnimationFrame(lerpCursor);
  }
  lerpCursor();

  window.addEventListener('mousemove', (e) => {
    tX = e.clientX;
    tY = e.clientY;

    if (!prefersReducedMotion) {
      const orbitSystem = document.getElementById('heroOrbitMount');
      if (orbitSystem) {
        const cx = window.innerWidth * 0.72;
        const cy = window.innerHeight * 0.5;
        const dx = (e.clientX - cx) / window.innerWidth;
        const dy = (e.clientY - cy) / window.innerHeight;
        orbitSystem.style.transform =
          `translateY(-50%) perspective(900px) rotateX(${-dy * 10}deg) rotateY(${dx * 10}deg)`;
      }
    }
  }, { passive: true });

  /* ─────────────────────────── COMET LAYER ──────────────────────────── */
  const cometLayer = document.getElementById('cometLayer');
  if (cometLayer && !prefersReducedMotion) {
    const COMET_COUNT = 7;
    for (let i = 0; i < COMET_COUNT; i++) {
      const comet = document.createElement('div');
      comet.className = 'comet';
      comet.style.top             = (Math.random() * 85) + '%';
      comet.style.left            = (Math.random() * 15 - 5) + '%';
      comet.style.animationDelay  = (Math.random() * 14) + 's';
      comet.style.animationDuration = (9 + Math.random() * 9) + 's';
      cometLayer.appendChild(comet);
    }
  }

  /* ─────────────────────────── WARP DUST ────────────────────────────── */
  const warpContainer = document.getElementById('warpLines');
  if (warpContainer) {
    const dustCount = prefersReducedMotion ? 6 : 22;
    for (let i = 0; i < dustCount; i++) {
      const pt   = document.createElement('div');
      const size = Math.random() * 2 + 0.5;
      pt.style.cssText = `
        position:absolute;
        width:${size}px;height:${size}px;
        border-radius:50%;
        left:${Math.random() * 100}%;
        top:${Math.random() * 100}%;
        background:rgba(255,255,255,0.35);
        opacity:${(Math.random() * 0.4 + 0.1).toFixed(2)};
      `;
      warpContainer.appendChild(pt);
    }
  }

  /* ─────────────────────────── MAGNETIC HOVER ───────────────────────── */
  function applyMagneticHover(selector, strength) {
    if (prefersReducedMotion) return;
    document.querySelectorAll(selector).forEach(node => {
      node.addEventListener('mousemove', (e) => {
        const rect = node.getBoundingClientRect();
        const rx   = e.clientX - rect.left - rect.width  / 2;
        const ry   = e.clientY - rect.top  - rect.height / 2;
        node.style.transform = `translate(${rx * strength}px, ${ry * strength}px)`;
      });
      node.addEventListener('mouseleave', () => { node.style.transform = ''; });
    });
  }

  /* ─────────────────────────── BUTTON RIPPLE ───────────────────────── */
  function applyRipple(selector) {
    document.querySelectorAll(selector).forEach(btn => {
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2;
        const r    = document.createElement('span');
        r.className = 'btn-ripple';
        r.style.cssText = `
          width:${size}px; height:${size}px;
          left:${e.clientX - rect.left - size / 2}px;
          top:${e.clientY - rect.top  - size / 2}px;
        `;
        btn.appendChild(r);
        setTimeout(() => r.remove(), 700);
      });
    });
  }

  /* ─────────────────────────── NAVBAR ───────────────────────────────── */
  const navbar      = document.getElementById('navbar');
  const navToggle   = document.getElementById('navToggle');
  const navLinksEl  = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  navToggle.addEventListener('click', () => {
    const open = navToggle.classList.toggle('open');
    navLinksEl.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  /* ─────────────────────────── CONTENT-DEPENDENT SETUP ──────────────── */
  function setupContentDependentBehavior() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('open');
        navLinksEl.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    const sections    = document.querySelectorAll('main section[id]');
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(l => l.classList.remove('active'));
          const active = document.querySelector(`.nav-link[data-section="${entry.target.id}"]`);
          if (active) active.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    sections.forEach(s => navObserver.observe(s));

    // Section divider glow
    const dividerObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('divider-in');
          dividerObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    document.querySelectorAll('.section').forEach(s => dividerObserver.observe(s));

    // Scroll reveal
    const revealEls      = document.querySelectorAll('[data-reveal]');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach(el => revealObserver.observe(el));

    // Counter animation
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('.stat-num').forEach(c => counterObserver.observe(c));

    // Skills galaxy stagger-in
    const galaxy = document.getElementById('skillsGalaxy');
    if (galaxy) {
      const galaxyObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            document.querySelectorAll('.skill-chip').forEach(chip => chip.classList.add('in-view'));
            galaxyObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05 });
      galaxyObserver.observe(galaxy);
    }

    // Terminal typing
    const terminalBody  = document.getElementById('terminalBody');
    const terminalEl    = document.querySelector('.terminal');
    const terminalLines = window.__PORTFOLIO_TERMINAL_LINES__ || [];
    if (terminalBody && terminalEl && terminalLines.length) {
      let termStarted = false;
      const termObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !termStarted) {
            termStarted = true;
            typeTerminal(terminalBody, terminalLines);
            termObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.25 });
      termObserver.observe(terminalEl);
    }

    applyMagneticHover('.btn', 0.22);
    applyMagneticHover('.contact-tile', 0.1);
    applyRipple('.btn');
  }

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    if (prefersReducedMotion) { el.textContent = target; return; }
    const duration = 1600;
    const start    = performance.now();
    function tick(now) {
      const p     = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * target);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
  }

  function typeTerminal(terminalBody, lines) {
    if (prefersReducedMotion) {
      terminalBody.innerHTML = lines.map(line => {
        const s = line.type === 'cmd' ? 'color:#5eead4;font-weight:600' : 'color:#c7d2fe';
        return `<span style="${s}">${escapeHtml(line.text)}</span>`;
      }).join('\n');
      return;
    }
    let li = 0, ci = 0, html = '';
    function typeChar() {
      if (li >= lines.length) {
        terminalBody.innerHTML = html + '<span class="terminal-cursor"></span>';
        return;
      }
      const line = lines[li];
      if (ci === 0) html += (li > 0 ? '\n' : '');
      if (ci < line.text.length) {
        ci++;
        const partial = line.text.slice(0, ci);
        const s = line.type === 'cmd' ? 'color:#5eead4;font-weight:600' : 'color:#c7d2fe';
        terminalBody.innerHTML = html + `<span style="${s}">${escapeHtml(partial)}</span>` + '<span class="terminal-cursor"></span>';
        setTimeout(typeChar, line.type === 'cmd' ? 38 : 12);
      } else {
        const s = line.type === 'cmd' ? 'color:#5eead4;font-weight:600' : 'color:#c7d2fe';
        html += `<span style="${s}">${escapeHtml(line.text)}</span>`;
        li++; ci = 0;
        setTimeout(typeChar, 230);
      }
    }
    typeChar();
  }

  function escapeHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ─────────────────────────── GLITCH ───────────────────────────────── */
  function setupGlitch() {
    const glitchEl = document.querySelector('.hero-glitch');
    if (!glitchEl || prefersReducedMotion) return;
    glitchEl.setAttribute('data-text', glitchEl.textContent);
    setInterval(() => {
      glitchEl.classList.add('glitching');
      setTimeout(() => glitchEl.classList.remove('glitching'), 240);
    }, 4500);
  }

  /* ─────────────────────────── BOOTSTRAP ────────────────────────────── */
  document.addEventListener('content:ready', () => {
    clearTimeout(loaderFailsafe);
    hideLoader();
    setupContentDependentBehavior();
    setupGlitch();
  }, { once: true });

})();
