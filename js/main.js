/* ==========================================================================
   Tactile Data at Scale — RSS 2026 Workshop
   Main JavaScript
   ========================================================================== */

(function () {
  'use strict';

  // ── Mobile nav toggle ──
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      navToggle.classList.toggle('open');
    });

    // Close on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        navToggle.classList.remove('open');
      });
    });
  }

  // ── Scroll reveal ──
  function initReveal() {
    const els = document.querySelectorAll(
      '.overview-card, .overview-outcomes, .topics-highlight, .topics-column, ' +
      '.speaker-card, .schedule-table-wrap, .cfp-card, .cfp-note, ' +
      '.organizer-card, .sponsor-section, .outcome-item'
    );

    els.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach(el => observer.observe(el));
  }

  // ── Active nav highlighting ──
  function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navAnchors = document.querySelectorAll('.nav-links a');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navAnchors.forEach(a => {
              a.classList.toggle('active',
                a.getAttribute('href') === `#${id}`
              );
            });
          }
        });
      },
      { threshold: 0.2, rootMargin: '-80px 0px -50% 0px' }
    );

    sections.forEach(s => observer.observe(s));
  }

  // ── Hero canvas: tactile sensor grid visualization ──
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;
    let dots = [];
    let mouse = { x: -9999, y: -9999 };
    let animId;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createDots();
    }

    function createDots() {
      dots = [];
      const spacing = 40;
      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / spacing) + 2;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          dots.push({
            x: i * spacing,
            y: j * spacing,
            baseX: i * spacing,
            baseY: j * spacing,
            size: 1.2,
            baseSize: 1.2,
          });
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      dots.forEach(dot => {
        const dx = mouse.x - dot.baseX;
        const dy = mouse.y - dot.baseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 180;

        if (dist < maxDist) {
          const force = (1 - dist / maxDist);
          const angle = Math.atan2(dy, dx);
          const push = force * 12;
          dot.x = dot.baseX - Math.cos(angle) * push;
          dot.y = dot.baseY - Math.sin(angle) * push;
          dot.size = dot.baseSize + force * 3;
        } else {
          dot.x += (dot.baseX - dot.x) * 0.08;
          dot.y += (dot.baseY - dot.y) * 0.08;
          dot.size += (dot.baseSize - dot.size) * 0.08;
        }

        const distFromCenter = Math.sqrt(
          Math.pow(dot.baseX - width / 2, 2) +
          Math.pow(dot.baseY - height / 2, 2)
        );
        const maxCenterDist = Math.sqrt(width * width + height * height) / 2;
        const alpha = 0.15 + 0.2 * (1 - distFromCenter / maxCenterDist);

        // Color: blue-ish in center, orange near interaction
        let r = 100, g = 140, b = 200;
        if (dist < maxDist) {
          const t = 1 - dist / maxDist;
          r = Math.round(100 + 149 * t);
          g = Math.round(140 - 25 * t);
          b = Math.round(200 - 178 * t);
        }

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    }

    canvas.parentElement.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    // Handle touch for mobile
    canvas.parentElement.addEventListener('touchmove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches[0];
      mouse.x = touch.clientX - rect.left;
      mouse.y = touch.clientY - rect.top;
    }, { passive: true });

    canvas.parentElement.addEventListener('touchend', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    window.addEventListener('resize', resize);
    resize();
    draw();
  }

  // ── Smooth scroll for anchor links ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ── Init ──
  document.addEventListener('DOMContentLoaded', () => {
    initHeroCanvas();
    initReveal();
    initActiveNav();
  });
})();
