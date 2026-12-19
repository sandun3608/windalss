/* ==========================================================================
   WINDALLS — Silky Smooth Scroll & Motion Engine (60fps rAF)
   - Lenis-inspired damped smooth wheel scroll on desktop
   - Scrubbed Sticky Orbital Convergence (.p-home-intro)
   - Scroll-triggered reveal animations & numeric counters
   - Adaptive frosted-glass floating header
   ========================================================================== */

(function (global) {
  'use strict';

  const Motion = {
    rafId: null,
    targetScroll: 0,
    currentScroll: 0,
    isSmoothEnabled: false,
    isWheelActive: false,
    observers: [],
    scrollListeners: [],
    lastIsMobile: window.innerWidth <= 768,
    prefersReduced: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,

    initSmoothScroll() {
      // Enable inertial smooth wheel scroll on non-touch desktop viewports
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      this.isSmoothEnabled = !this.prefersReduced && !isTouch && window.innerWidth > 1024;
      this.currentScroll = window.scrollY || 0;
      this.targetScroll = this.currentScroll;

      window.addEventListener('resize', () => {
        const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        const nowMobile = window.innerWidth <= 768;
        this.isSmoothEnabled = !this.prefersReduced && !touch && window.innerWidth > 1024;
        if (nowMobile) {
          this.resetOrbitalInlineStyles();
        }
        if (nowMobile !== this.lastIsMobile) {
          this.refreshAnimations();
        } else {
          this.checkVisibleRevealsAndCounters();
        }
      }, { passive: true });

      window.addEventListener('wheel', (e) => {
        if (!this.isSmoothEnabled) return;
        // Let scrollable overlays/modals/admin sidebars scroll natively
        const scrollable = e.target.closest('.mega-menu, .portal-sidebar, .cms-table-wrap, textarea, [data-native-scroll]');
        if (scrollable) return;
        if (document.body.classList.contains('is-admin-route')) return;

        e.preventDefault();
        if (!this.isWheelActive) {
          this.currentScroll = window.scrollY;
          this.targetScroll = window.scrollY;
          this.isWheelActive = true;
        }
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
        this.targetScroll = Math.max(0, Math.min(maxScroll, this.targetScroll + delta * 0.92));
      }, { passive: false });

      window.addEventListener('scroll', () => {
        if (!this.isWheelActive) {
          this.currentScroll = window.scrollY;
          this.targetScroll = window.scrollY;
        }
        this.onScrollFrame(window.scrollY);
      }, { passive: true });

      // Animation loop
      const tick = () => {
        if (this.isSmoothEnabled && this.isWheelActive) {
          const diff = this.targetScroll - this.currentScroll;
          if (Math.abs(diff) > 0.35) {
            this.currentScroll += diff * 0.1; // Silky Lenis-like damping
            window.scrollTo(0, this.currentScroll);
          } else {
            this.currentScroll = this.targetScroll;
            window.scrollTo(0, this.currentScroll);
            this.isWheelActive = false;
          }
        }
        this.updateOrbitalScrub();
        this.rafId = requestAnimationFrame(tick);
      };
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = requestAnimationFrame(tick);
    },

    scrollToTop() {
      this.isWheelActive = false;
      this.currentScroll = 0;
      this.targetScroll = 0;
      window.scrollTo(0, 0);
    },

    onScrollFrame(y) {
      const header = document.getElementById('site-header');
      if (header) {
        if (y > 60) header.classList.add('is-scrolled');
        else header.classList.remove('is-scrolled');
      }
      this.checkVisibleRevealsAndCounters();
    },

    resetOrbitalInlineStyles() {
      const intro = document.querySelector('.p-home-intro');
      if (!intro) return;
      const titleWrap = intro.querySelector('.home-intro-title-wrap');
      if (titleWrap) {
        titleWrap.style.transform = '';
        titleWrap.style.opacity = '';
      }
      intro.querySelectorAll('.orbit-card').forEach((card) => {
        card.style.transform = '';
        card.style.opacity = '';
      });
      const heroCard = intro.querySelector('.orbit-card-hero');
      if (heroCard) {
        heroCard.style.transform = '';
        heroCard.style.opacity = '';
      }
    },

    /* Signature Synex Sticky Orbital Convergence Scrub */
    updateOrbitalScrub() {
      const intro = document.querySelector('.p-home-intro');
      if (!intro || window.innerWidth <= 768 || this.prefersReduced) return;

      const rect = intro.getBoundingClientRect();
      const totalTravel = intro.offsetHeight - window.innerHeight;
      if (totalTravel <= 0) return;

      const rawProgress = -rect.top / totalTravel;
      const p = Math.max(0, Math.min(1, rawProgress));

      const titleWrap = intro.querySelector('.home-intro-title-wrap');
      const cards = intro.querySelectorAll('.orbit-card');
      const heroCard = intro.querySelector('.orbit-card-hero');

      if (titleWrap) {
        const titleScale = 1 - p * 0.48;
        const titleOpacity = Math.max(0, 1 - p * 1.55);
        titleWrap.style.transform = `translate3d(0, ${-p * 30}px, 0) scale(${titleScale.toFixed(4)})`;
        titleWrap.style.opacity = titleOpacity.toFixed(3);
      }

      // Converge outer 5 cards smoothly toward viewport center & fade behind hero card
      const targets = [
        { x: 0, y: 180 },    // l1 top center
        { x: 340, y: 80 },   // l2 mid left
        { x: -340, y: 80 },  // l3 mid right
        { x: 320, y: -110 }, // l4 bottom left
        { x: -320, y: -110 } // l5 bottom right
      ];

      cards.forEach((card, i) => {
        const t = targets[i] || { x: 0, y: 0 };
        const easeP = 1 - Math.pow(1 - Math.min(1, p * 1.25), 3);
        const scale = 1 - easeP * 0.34;
        const opacity = Math.max(0, 1 - Math.max(0, p - 0.52) * 2.6);
        const baseX = i === 0 ? '-50%' : '0px';
        card.style.transform = `translate3d(calc(${baseX} + ${(t.x * easeP).toFixed(1)}px), ${(t.y * easeP).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
      });

      // Expand central showcase card smoothly from p = 0.25 -> 0.88
      if (heroCard) {
        const hp = Math.max(0, Math.min(1, (p - 0.22) / 0.64));
        const eased = 1 - Math.pow(1 - hp, 3);
        const scale = 0.32 + eased * 0.68;
        const opacity = Math.min(1, hp * 1.65);
        heroCard.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(4)})`;
        heroCard.style.opacity = opacity.toFixed(3);
        if (hp > 0.6) heroCard.classList.add('is-interactive');
        else heroCard.classList.remove('is-interactive');
      }
    },

    /* Bind IntersectionObservers for all [data-reveal], [data-stagger], and [data-count] */
    refreshAnimations() {
      this.observers.forEach((obs) => obs.disconnect());
      this.observers = [];

      const isMobile = window.innerWidth <= 768;
      this.lastIsMobile = isMobile;

      // Reset any previous mobile item-reveal markers cleanly
      document.querySelectorAll('.has-mob-item-reveals').forEach((el) => {
        el.classList.remove('has-mob-item-reveals');
      });
      document.querySelectorAll('.mob-reveal-item').forEach((el) => {
        el.classList.remove('mob-reveal-item');
        el.style.removeProperty('--mob-delay');
      });

      const revealEls = document.querySelectorAll('[data-reveal], [data-stagger]');
      if (this.prefersReduced || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('is-revealed'));
        return;
      }

      if (isMobile) {
        const verticalGrids = document.querySelectorAll(
          '.industries-home-grid, #industries-full-grid, .sites-grid, .stage-timeline, .bento-2, .bento-3, .insights-grid:not(.is-home-insights)'
        );
        verticalGrids.forEach((grid) => {
          grid.classList.add('has-mob-item-reveals');
          Array.from(grid.children).forEach((child) => {
            child.classList.add('mob-reveal-item');
          });
        });
      }

      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            this.settleCarouselAfterEntrance(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, {
        threshold: isMobile ? 0.08 : 0.1,
        rootMargin: isMobile ? '0px 0px -28px 0px' : '0px 0px -40px 0px'
      });

      document.querySelectorAll('[data-reveal], [data-stagger]:not(.has-mob-item-reveals)').forEach((el) => {
        obs.observe(el);
      });
      this.observers.push(obs);

      if (isMobile) {
        const mobItems = document.querySelectorAll('.mob-reveal-item');
        if (mobItems.length) {
          const mobObs = new IntersectionObserver((entries) => {
            const visible = entries
              .filter((e) => e.isIntersecting)
              .map((e) => e.target)
              .filter((el) => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0;
              })
              .sort((a, b) => {
                const ra = a.getBoundingClientRect();
                const rb = b.getBoundingClientRect();
                return Math.abs(ra.top - rb.top) > 12 ? ra.top - rb.top : ra.left - rb.left;
              });

            visible.forEach((el, idx) => {
              el.style.setProperty('--mob-delay', `${Math.min(idx, 5) * 0.12}s`);
              el.classList.add('is-revealed');
              mobObs.unobserve(el);
            });
          }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

          mobItems.forEach((item) => mobObs.observe(item));
          this.observers.push(mobObs);
        }
      }

      // Animated counters (start at 0 and count up smoothly when scrolled into view)
      const countEls = document.querySelectorAll('[data-count]');
      countEls.forEach((el) => {
        el.dataset.counted = '0';
        const raw = el.getAttribute('data-count') || '';
        const match = raw.match(/^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
        if (match) {
          el.textContent = match[1] + '0' + match[3];
        }
      });

      const countObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.triggerCounterGroup(entry.target);
            countObs.unobserve(entry.target);
          }
        });
      }, {
        threshold: isMobile ? 0.05 : 0.25,
        rootMargin: isMobile ? '0px 0px 40px 0px' : '0px 0px -24px 0px'
      });

      countEls.forEach((el) => {
        const target = el.closest('.metric-card') || el;
        countObs.observe(target);
      });
      this.observers.push(countObs);

      // Run initial scrub frame & check elements already in viewport
      this.updateOrbitalScrub();
      this.onScrollFrame(window.scrollY || 0);
      requestAnimationFrame(() => this.checkVisibleRevealsAndCounters());
    },

    triggerCounterGroup(target) {
      const bento = target.closest('.metrics-bento');
      if (bento) {
        const bentoRect = bento.getBoundingClientRect();
        if (bentoRect.width === 0 || bentoRect.height === 0) return;
        bento.classList.add('is-revealed');
        const cards = Array.from(bento.querySelectorAll('.metric-card'));
        cards.forEach((card, idx) => {
          const valEl = card.querySelector('[data-count]');
          if (valEl && valEl.dataset.counted !== '1') {
            this.animateCounter(valEl, 100 + idx * 120);
          }
        });
        return;
      }

      const valEl = target.hasAttribute('data-count') ? target : target.querySelector('[data-count]');
      if (!valEl || valEl.dataset.counted === '1') return;
      const rect = valEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      this.animateCounter(valEl, 100);
    },

    settleCarouselAfterEntrance(el) {
      if (!el || (!el.classList.contains('process-grid') && !el.classList.contains('is-home-insights'))) return;
      if (el.classList.contains('is-carousel-settled')) return;
      const settle = () => el.classList.add('is-carousel-settled');
      el.addEventListener('touchstart', settle, { once: true, passive: true });
      setTimeout(settle, 1650);
    },

    checkVisibleRevealsAndCounters() {
      if (this.prefersReduced) return;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const isMobile = window.innerWidth <= 768;
      const revealMargin = isMobile ? 24 : 8;

      document.querySelectorAll('[data-reveal]:not(.is-revealed), [data-stagger]:not(.has-mob-item-reveals):not(.is-revealed)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        if (rect.top < vh - revealMargin && rect.bottom > 0) {
          el.classList.add('is-revealed');
          this.settleCarouselAfterEntrance(el);
        }
      });

      if (isMobile) {
        const pendingMob = Array.from(document.querySelectorAll('.mob-reveal-item:not(.is-revealed)'))
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return (r.width > 0 || r.height > 0) && r.top < vh - 20 && r.bottom > 0;
          })
          .sort((a, b) => {
            const ra = a.getBoundingClientRect();
            const rb = b.getBoundingClientRect();
            return Math.abs(ra.top - rb.top) > 12 ? ra.top - rb.top : ra.left - rb.left;
          });

        pendingMob.forEach((el, idx) => {
          el.style.setProperty('--mob-delay', `${Math.min(idx, 5) * 0.12}s`);
          el.classList.add('is-revealed');
        });
      }

      document.querySelectorAll('[data-count]').forEach((el) => {
        if (el.dataset.counted === '1') return;
        const container = el.closest('.metrics-bento') || el.closest('.metric-card') || el;
        const rect = container.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        if (rect.top < vh + 24 && rect.bottom > 0) {
          this.triggerCounterGroup(el);
        }
      });
    },

    animateCounter(el, delayMs) {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';

      const raw = el.getAttribute('data-count') || '';
      const match = raw.match(/^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
      if (!match) {
        el.textContent = raw;
        return;
      }
      const prefix = match[1];
      const target = parseFloat(match[2]);
      const suffix = match[3];
      const isInt = Number.isInteger(target);
      const start = 0;
      const duration = 1450;
      const delay = delayMs || 0;
      el.textContent = prefix + '0' + suffix;

      const begin = () => {
        const startTime = performance.now();
        const step = (now) => {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 4);
          const current = start + (target - start) * eased;
          el.textContent = prefix + (isInt ? Math.round(current) : current.toFixed(1)) + suffix;
          if (progress < 1) requestAnimationFrame(step);
          else el.textContent = raw;
        };
        requestAnimationFrame(step);
      };

      if (delay > 0) setTimeout(begin, delay);
      else begin();
    }
  };

  global.WindallsMotion = Motion;
})(window);
