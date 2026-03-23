/* ============================================================
   YASHWANT WALMIK MAHAJAN – PORTFOLIO JS
   GSAP + Lenis + Custom Cursor + All Animations
   ============================================================ */

(function () {
  'use strict';

  // ============================================================
  // UTILITIES
  // ============================================================
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;

  // Wait for DOM
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    // Register GSAP plugins
    if (typeof gsap !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger, TextPlugin);
    }

    // Init modules in order
    initPreloader();
    initLiveTime();
  }

  // ============================================================
  // LIVE TIME (corner meta)
  // ============================================================
  function initLiveTime() {
    const timeEl = $('#live-time');
    if (!timeEl) return;

    function updateTime() {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      timeEl.textContent = `${hh}:${mm}:${ss}`;
    }
    updateTime();
    setInterval(updateTime, 1000);
  }

  // ============================================================
  // PRELOADER
  // ============================================================
  function initPreloader() {
    const preloader = $('#preloader');
    const countEl = $('#preloader-count');
    const fillEl = $('#preloader-fill');

    if (!preloader || !countEl) {
      afterPreload();
      return;
    }

    let count = 0;
    const duration = 2200; // ms
    const interval = 20;
    const steps = duration / interval;
    const increment = 100 / steps;

    const ticker = setInterval(() => {
      count += increment;
      const rounded = Math.min(Math.floor(count), 100);
      countEl.textContent = rounded;
      if (fillEl) fillEl.style.width = rounded + '%';

      if (rounded >= 100) {
        clearInterval(ticker);
        // Brief pause then hide
        setTimeout(() => {
          gsap.to(preloader, {
            opacity: 0,
            duration: 0.9,
            ease: 'power3.inOut',
            onComplete: () => {
              preloader.classList.add('hidden');
              afterPreload();
            }
          });
        }, 300);
      }
    }, interval);
  }

  // ============================================================
  // AFTER PRELOAD – everything starts here
  // ============================================================
  function afterPreload() {
    initCornerMeta();
    initCustomCursor();
    initLenis();
    initNav();
    initScrollProgress();
    initHeroAnimations();
    initScrollReveal();
    initProjectItems();
    initAccordion();
    initMagnetic();
    initTiltCards();
    initSectionLabels();
  }

  // ============================================================
  // CORNER META REVEAL
  // ============================================================
  function initCornerMeta() {
    const metas = $$('.corner-meta');
    gsap.to(metas, {
      opacity: 1,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
      delay: 0.3,
      onStart: () => metas.forEach(m => m.classList.add('visible'))
    });
  }

  // ============================================================
  // CUSTOM CURSOR
  // ============================================================
  function initCustomCursor() {
    const dot = $('#cursor-dot');
    const ring = $('#cursor-ring');
    if (!dot || !ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let dotX = mouseX;
    let dotY = mouseY;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    // Hover states
    const hoverTargets = $$('a, button, .magnetic, .accordion-item__header, .tilt-card, [data-hover]');

    hoverTargets.forEach(el => {
      el.addEventListener('mouseenter', () => {
        document.body.classList.add('cursor-hover');
        if (el.tagName === 'A' || el.classList.contains('magnetic')) {
          document.body.classList.add('cursor-link');
        }
      });
      el.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-hover', 'cursor-link');
      });
    });

    // RAF loop for smooth cursor
    function animateCursor() {
      dotX = lerp(dotX, mouseX, 0.85);
      dotY = lerp(dotY, mouseY, 0.85);
      ringX = lerp(ringX, mouseX, 0.1);
      ringY = lerp(ringY, mouseY, 0.1);

      dot.style.left = dotX + 'px';
      dot.style.top = dotY + 'px';
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';

      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hide cursor when outside window
    document.addEventListener('mouseleave', () => {
      gsap.to([dot, ring], { opacity: 0, duration: 0.3 });
    });
    document.addEventListener('mouseenter', () => {
      gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
    });
  }

  // ============================================================
  // LENIS SMOOTH SCROLL
  // ============================================================
  let lenis;
  function initLenis() {
    if (typeof Lenis === 'undefined') {
      console.warn('Lenis not loaded, using native scroll');
      initScrollTriggerWithoutLenis();
      return;
    }

    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Connect Lenis with GSAP ScrollTrigger
    if (typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }
  }

  function initScrollTriggerWithoutLenis() {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  }

  // ============================================================
  // NAVIGATION
  // ============================================================
  function initNav() {
    const nav = $('#nav');
    if (!nav) return;

    const pills = $$('.nav__pill');
    const sections = ['hero', 'work', 'about', 'creative', 'contact'];

    // Scrolled state
    ScrollTrigger.create({
      start: 'top -80px',
      onEnter: () => nav.classList.add('scrolled'),
      onLeaveBack: () => nav.classList.remove('scrolled'),
    });

    // Active pill on click
    pills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        const target = pill.getAttribute('href');
        const el = document.querySelector(target);
        if (el) {
          if (lenis) {
            lenis.scrollTo(el, { offset: -80, duration: 1.4 });
          } else {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }
        pills.forEach(p => p.classList.remove('nav__pill--active'));
        pill.classList.add('nav__pill--active');
      });
    });

    // Active pill on scroll spy
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => updateActivePill(id),
        onEnterBack: () => updateActivePill(id),
      });
    });

    function updateActivePill(activeId) {
      pills.forEach(p => {
        const href = p.getAttribute('href')?.replace('#', '');
        p.classList.toggle('nav__pill--active', href === activeId);
      });
    }
  }

  // ============================================================
  // SCROLL PROGRESS BAR
  // ============================================================
  function initScrollProgress() {
    const fill = $('#scroll-progress-fill');
    if (!fill) return;

    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (scrollTop / docHeight) * 100;
      fill.style.width = clamp(progress, 0, 100) + '%';
    }, { passive: true });
  }

  // ============================================================
  // HERO ANIMATIONS
  // ============================================================
  function initHeroAnimations() {
    // Eyebrow line
    const eyebrowLine = $('.hero__eyebrow-line');
    const eyebrowText = $('.hero__eyebrow-text');
    if (eyebrowLine) {
      setTimeout(() => {
        eyebrowLine.classList.add('visible');
        if (eyebrowText) eyebrowText.classList.add('visible');
      }, 400);
    }

    // Words stagger
    const words = $$('.hero__word');
    if (words.length && typeof gsap !== 'undefined') {
      gsap.to(words, {
        translateY: '0%',
        opacity: 1,
        duration: 1.1,
        stagger: 0.12,
        ease: 'power4.out',
        delay: 0.6,
      });
    }

    // Tagline tags
    const tags = $$('.hero__tag');
    const seps = $$('.hero__tag-sep');
    if (typeof gsap !== 'undefined') {
      gsap.to([...tags, ...seps], {
        opacity: 1,
        translateY: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 1.3,
      });
    }
  }

  // ============================================================
  // SCROLL REVEAL (generic)
  // ============================================================
  function initScrollReveal() {
    if (typeof ScrollTrigger === 'undefined') return;

    // Reveal fade elements
    $$('.reveal-fade').forEach(el => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => el.classList.add('visible'),
      });
    });

    // Reveal text (section titles)
    $$('.reveal-text').forEach(el => {
      // Wrap words in spans for animation
      const words = el.innerHTML.split(/<br\s*\/?>/i);
      el.innerHTML = words.map(word =>
        `<span style="display:inline-block;overflow:hidden;"><span>${word}</span></span>`
      ).join('<br/>');

      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => {
          const spans = $$('span > span', el);
          gsap.to(spans, {
            translateY: '0%',
            opacity: 1,
            duration: 0.9,
            stagger: 0.1,
            ease: 'power4.out',
          });
        },
      });

      // Prep
      gsap.set($$('span > span', el), { translateY: '110%', opacity: 0 });
    });

    // About bio texts
    $$('.about__bio-text').forEach(el => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        onEnter: () => el.classList.add('visible'),
      });
    });

    // Contact desc
    const contactDesc = $('.contact__desc');
    if (contactDesc) {
      ScrollTrigger.create({
        trigger: contactDesc,
        start: 'top 85%',
        onEnter: () => contactDesc.classList.add('visible'),
      });
    }

    // Creative items
    $$('.creative__item').forEach((el, i) => {
      gsap.set(el, { opacity: 0, y: 40 });
      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        onEnter: () => {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: i * 0.1,
            ease: 'power3.out',
          });
        },
      });
    });
  }

  // ============================================================
  // PROJECT ITEMS (stagger reveal)
  // ============================================================
  function initProjectItems() {
    if (typeof ScrollTrigger === 'undefined') return;

    $$('.project-item').forEach((item, i) => {
      ScrollTrigger.create({
        trigger: item,
        start: 'top 90%',
        onEnter: () => {
          setTimeout(() => {
            item.classList.add('visible');
          }, i * 60);
        },
      });
    });
  }

  // ============================================================
  // SKILLS ACCORDION
  // ============================================================
  function initAccordion() {
    const items = $$('[data-accordion]');

    items.forEach(item => {
      const btn = item.querySelector('.accordion-item__header');
      if (!btn) return;

      btn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        // Close all
        items.forEach(i => i.classList.remove('active'));
        // Open clicked (toggle)
        if (!isActive) {
          item.classList.add('active');
        }
      });
    });
  }

  // ============================================================
  // MAGNETIC EFFECT
  // ============================================================
  function initMagnetic() {
    const magnetics = $$('.magnetic');

    magnetics.forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const strength = 0.3;

        gsap.to(el, {
          x: dx * strength,
          y: dy * strength,
          duration: 0.4,
          ease: 'power2.out',
        });
      });

      el.addEventListener('mouseleave', () => {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: 'elastic.out(1, 0.5)',
        });
      });
    });
  }

  // ============================================================
  // TILT CARDS (Creative Section / Project Images)
  // ============================================================
  function initTiltCards() {
    $$('.tilt-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);
        const maxTilt = 10;

        gsap.to(card, {
          rotateY: dx * maxTilt,
          rotateX: -dy * maxTilt,
          duration: 0.4,
          ease: 'power2.out',
          transformPerspective: 800,
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.8,
          ease: 'elastic.out(1, 0.5)',
        });
      });
    });

    // Also apply tilt to project images
    $$('[data-project-img]').forEach(wrap => {
      wrap.addEventListener('mousemove', (e) => {
        const rect = wrap.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);

        gsap.to(wrap, {
          rotateY: dx * 6,
          rotateX: -dy * 6,
          duration: 0.35,
          ease: 'power2.out',
          transformPerspective: 600,
        });
      });

      wrap.addEventListener('mouseleave', () => {
        gsap.to(wrap, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.7,
          ease: 'elastic.out(1, 0.5)',
        });
      });
    });
  }

  // ============================================================
  // SECTION LABEL PILL REVEAL
  // ============================================================
  function initSectionLabels() {
    if (typeof ScrollTrigger === 'undefined') return;

    $$('.section-label').forEach(el => {
      gsap.set(el, { opacity: 0, scale: 0.9 });
      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        onEnter: () => {
          gsap.to(el, {
            opacity: 1,
            scale: 1,
            duration: 0.6,
            ease: 'back.out(1.5)',
          });
        },
      });
    });
  }

  // ============================================================
  // TEXT SCRAMBLE EFFECT (hero title on hover)
  // ============================================================
  class TextScramble {
    constructor(el) {
      this.el = el;
      this.chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%';
      this.update = this.update.bind(this);
    }

    setText(newText) {
      const oldText = this.el.innerText;
      const length = Math.max(oldText.length, newText.length);
      const promise = new Promise(resolve => this.resolve = resolve);
      this.queue = [];

      for (let i = 0; i < length; i++) {
        const from = oldText[i] || '';
        const to = newText[i] || '';
        const start = Math.floor(Math.random() * 20);
        const end = start + Math.floor(Math.random() * 20);
        this.queue.push({ from, to, start, end });
      }

      cancelAnimationFrame(this.frameRequest);
      this.frame = 0;
      this.update();
      return promise;
    }

    update() {
      let output = '';
      let complete = 0;

      for (let i = 0, n = this.queue.length; i < n; i++) {
        let { from, to, start, end, char } = this.queue[i];
        if (this.frame >= end) {
          complete++;
          output += to;
        } else if (this.frame >= start) {
          if (!char || Math.random() < 0.28) {
            char = this.randomChar();
            this.queue[i].char = char;
          }
          output += `<span style="color:rgba(255,255,255,0.25)">${char}</span>`;
        } else {
          output += from;
        }
      }

      this.el.innerHTML = output;
      if (complete === this.queue.length) {
        this.resolve();
      } else {
        this.frameRequest = requestAnimationFrame(this.update);
        this.frame++;
      }
    }

    randomChar() {
      return this.chars[Math.floor(Math.random() * this.chars.length)];
    }
  }

  // Apply scramble to hero words on hover
  $$('.hero__word').forEach(word => {
    const originalText = word.dataset.word || word.innerText;
    const scrambler = new TextScramble(word);
    let isAnimating = false;

    word.addEventListener('mouseenter', () => {
      if (isAnimating) return;
      isAnimating = true;
      scrambler.setText(originalText).then(() => {
        isAnimating = false;
      });
    });
  });

  // ============================================================
  // PARALLAX on scroll for hero content
  // ============================================================
  function initParallax() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.to('.hero__title', {
      yPercent: -15,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });

    gsap.to('.hero__bg', {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });
  }

  // Init parallax after preload
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initParallax, 2800);
  });

})();
