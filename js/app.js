/* ==========================================================================
   WINDALLS — Main Application Router, Floating Navbar, Mega Menu & Footer
   ========================================================================== */

(function (global) {
  'use strict';

  const esc = (s) => global.WindallsPagesCore.esc(s);
  const icon = (name, size) => global.WindallsIcons.get(name, size);

  const App = {
    megaOpen: false,

    init() {
      global.WindallsStore.init();
      global.WindallsMotion.initSmoothScroll();

      this.renderHeader();
      this.renderFooter();
      this.bindHeaderEvents();
      this.route();

      window.addEventListener('hashchange', () => this.route());
      global.WindallsStore.subscribe(() => {
        // Keep header/footer in sync when Admin edits brand/CTA info
        this.renderHeader();
        this.renderFooter();
      });
    },

    refreshActiveViewIfSafe() {
      const active = document.activeElement;
      const isTyping = active && ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName);
      if (isTyping) return;
      const prevY = window.scrollY || 0;
      this.route({ skipServerPull: true, preserveScroll: true });
      if (prevY > 0) {
        requestAnimationFrame(() => window.scrollTo(0, prevY));
      }
    },

    toast(message, type) {
      const box = document.getElementById('toast-container');
      if (!box) return;
      const el = document.createElement('div');
      el.className = 'toast is-' + (type || 'info');
      el.innerHTML = `<span>${esc(message)}</span>`;
      box.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(10px)';
        el.style.transition = 'all 0.3s ease';
        setTimeout(() => el.remove(), 320);
      }, 3600);
    },

    getCurrentPath() {
      let hash = window.location.hash || '#/';
      if (!hash.startsWith('#/')) hash = '#/';
      const raw = hash.slice(1) || '/';
      return raw.length > 1 ? raw.replace(/\/+$/, '') : raw; // e.g., '/', '/services', '/insights/slug'
    },

    closeMegaMenu() {
      this.megaOpen = false;
      const menu = document.getElementById('mega-menu');
      const backdrop = document.getElementById('mega-backdrop');
      const btn = document.getElementById('header-menu-btn');
      if (menu) menu.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-open');
      if (btn) btn.classList.remove('is-open');
      document.body.classList.remove('is-mega-open');
    },

    toggleMegaMenu() {
      this.megaOpen = !this.megaOpen;
      const menu = document.getElementById('mega-menu');
      const backdrop = document.getElementById('mega-backdrop');
      const btn = document.getElementById('header-menu-btn');
      if (menu) menu.classList.toggle('is-open', this.megaOpen);
      if (backdrop) backdrop.classList.toggle('is-open', this.megaOpen);
      if (btn) btn.classList.toggle('is-open', this.megaOpen);
      document.body.classList.toggle('is-mega-open', this.megaOpen);
    },

    renderHeader() {
      const header = document.getElementById('site-header');
      const mega = document.getElementById('mega-menu');
      if (!header || !mega) return;

      const session = global.WindallsStore.getSession();
      const loginHref = session
        ? (session.role === 'admin'
            ? '#/admin'
            : session.role === 'staff'
              ? '#/portal/staff'
              : session.role === 'client'
                ? '#/portal/client'
                : '#/portal/employee')
        : '#/login';
      const loginLabel = session ? (session.role === 'admin' ? 'Admin' : 'Portal') : 'Login';

      const navLinks = [
        { label: 'Services', href: '#/services' },
        { label: 'Industries', href: '#/industries' },
        { label: 'About', href: '#/about' },
        { label: 'Approach', href: '#/approach' },
        { label: 'Insights', href: '#/insights' },
        { label: 'Careers', href: '#/careers-partnerships' }
      ];

      const data = global.WindallsStore.get();
      const b = data.brand || {};
      const logoMark = b.logoMark || 'assets/logos/windalls-mark-blue-white.svg';
      const logoWordmarkWhite = b.logoWordmarkWhite || 'assets/logos/windalls-wordmark-white.svg';
      const megaImg = b.megaMenuImage || 'assets/images/cta-banner-bg.jpg';
      const pi = data.pageImages || {};

      header.innerHTML = `
        <div class="header-bar">
          <div class="header-left">
            <a href="#/" class="header-logo" aria-label="Windalls Home">
              <img class="header-logo-mark" src="${esc(logoMark)}" alt="" />
              <img class="header-logo-wordmark" src="${esc(logoWordmarkWhite)}" alt="Windalls" />
            </a>
            <nav class="header-nav" aria-label="Primary Navigation">
              ${navLinks.map((l) => `
                <a href="${l.href}" class="header-link" data-nav-href="${l.href}">
                  <span class="roll-wrap">
                    <span class="roll-text">${l.label}</span>
                    <span class="roll-clone" aria-hidden="true">${l.label}</span>
                  </span>
                </a>
              `).join('')}
            </nav>
          </div>

          <div class="header-actions">
            <a href="${loginHref}" class="btn-header-login" title="Portal Login">
              ${icon('user', 16)}
              <span>${loginLabel}</span>
            </a>
            <a href="#/contact" class="btn-header-contact">Contact</a>
            <button type="button" class="btn-header-menu" id="header-menu-btn" aria-expanded="false" aria-label="Open navigation menu">
              <span>Menu</span>
              <span class="menu-lines"><span></span><span></span></span>
            </button>
          </div>
        </div>
      `;

      mega.innerHTML = `
        <div class="mega-grid">
          <a href="#/request-proposal" class="mega-featured-card">
            <img src="${esc(megaImg)}" alt="Request a Proposal" />
            <div class="mega-featured-content">
              <span class="label-caps" style="color:rgba(255,255,255,0.8);margin-bottom:6px;">Windalls · Melbourne &amp; Sydney</span>
              <div class="h4-display" style="color:#fff;margin-bottom:6px;">Request a Tailored Proposal</div>
              <div style="font-size:0.86rem;color:rgba(255,255,255,0.86);display:inline-flex;align-items:center;gap:6px;">
                Arrange a site assessment ${icon('arrowUpRight', 15)}
              </div>
            </div>
          </a>

          <div>
            <div class="mega-col-title">Services &amp; Expertise</div>
            <div class="mega-thumb-list">
              <a href="#/services" class="mega-thumb-item">
                <div class="mega-thumb-img"><img src="${esc(pi.servicesHero || 'assets/images/service-commercial.jpg')}" alt="Our Services" /></div>
                <div>
                  <div class="mega-thumb-title">Our Services</div>
                  <div class="mega-thumb-desc">Commercial, Specialist &amp; Facilities Management</div>
                </div>
              </a>
              <a href="#/industries" class="mega-thumb-item">
                <div class="mega-thumb-img"><img src="${esc(pi.industriesHero || 'assets/images/service-facilities.jpg')}" alt="Industries We Serve" /></div>
                <div>
                  <div class="mega-thumb-title">Industries We Serve</div>
                  <div class="mega-thumb-desc">14 Commercial &amp; Institutional Sectors</div>
                </div>
              </a>
              <a href="#/quality-compliance" class="mega-thumb-item">
                <div class="mega-thumb-img"><img src="${esc(pi.qualityHero || 'assets/images/service-specialist.jpg')}" alt="Quality and Compliance" /></div>
                <div>
                  <div class="mega-thumb-title">Quality &amp; Compliance</div>
                  <div class="mega-thumb-desc">WHS, Inspections &amp; Responsible Cleaning</div>
                </div>
              </a>
            </div>
          </div>

          <div>
            <div class="mega-col-title">Company</div>
            <div class="mega-link-list">
              <a href="#/" class="mega-link"><span>Home</span>${icon('arrowUpRight', 15)}</a>
              <a href="#/about" class="mega-link"><span>About Windalls</span>${icon('arrowUpRight', 15)}</a>
              <a href="#/approach" class="mega-link"><span>Our Approach</span>${icon('arrowUpRight', 15)}</a>
              <a href="#/insights" class="mega-link"><span>Insights</span>${icon('arrowUpRight', 15)}</a>
              <a href="#/careers-partnerships" class="mega-link"><span>Careers &amp; Partnerships</span>${icon('arrowUpRight', 15)}</a>
            </div>
          </div>

          <div>
            <div class="mega-col-title">Connect &amp; Portals</div>
            <div class="mega-link-list">
              <a href="#/request-proposal" class="mega-link"><span>Request a Proposal</span>${icon('arrowUpRight', 15)}</a>
              <a href="#/contact" class="mega-link"><span>Contact Windalls</span>${icon('arrowUpRight', 15)}</a>
              <a href="#/login" class="mega-link"><span>Portal Sign In</span>${icon('arrowUpRight', 15)}</a>
              <a href="#/register" class="mega-link"><span>Request Portal Access</span>${icon('arrowUpRight', 15)}</a>
              <a href="#/admin" class="mega-link mega-admin-link" style="color:var(--w-blue);"><span>Admin CMS Panel</span>${icon('arrowUpRight', 15)}</a>
            </div>
          </div>
        </div>
      `;

      this.updateActiveNav();
    },

    bindHeaderEvents() {
      document.addEventListener('click', (e) => {
        if (e.target.closest('#header-menu-btn')) {
          this.toggleMegaMenu();
          return;
        }
        if (e.target.closest('#mega-backdrop')) {
          this.closeMegaMenu();
          return;
        }
        if (e.target.closest('#mega-menu a')) {
          this.closeMegaMenu();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.megaOpen) this.closeMegaMenu();
      });
    },

    updateActiveNav() {
      const path = this.getCurrentPath();
      document.querySelectorAll('[data-nav-href]').forEach((a) => {
        const target = a.getAttribute('data-nav-href').slice(1);
        const match = path === target || (target !== '/' && path.startsWith(target));
        a.classList.toggle('is-active', match);
      });
    },

    renderFooter() {
      const footer = document.getElementById('site-footer');
      if (!footer) return;
      const data = global.WindallsStore.get();
      const b = data.brand;
      const h = data.home;

      footer.innerHTML = `
        <!-- Top Electric Blue CTA Banner (Synex Architecture) -->
        <div class="footer-cta-banner">
          <img class="footer-cta-bg" src="${esc(h.ctaImage)}" alt="" loading="lazy" />
          <div class="footer-cta-overlay"></div>

          <div class="container footer-cta-inner">
            <div data-reveal>
              <span class="label-caps" style="color:rgba(255,255,255,0.82);margin-bottom:14px;">${esc(h.ctaEyebrow)}</span>
              <h2 class="h1-display footer-cta-heading">${esc(h.ctaHeadline)}</h2>
              <div class="footer-cta-actions">
                ${global.WindallsPagesCore.buttonL('Request a Proposal', '#/request-proposal', 'is-glass')}
                ${global.WindallsPagesCore.buttonL('Contact Windalls', '#/contact', 'is-glass')}
              </div>
            </div>
            <p class="footer-cta-bottom-note">${esc(h.ctaDescription)}</p>
          </div>
        </div>

        <!-- Bottom Crisp White Architectural Hairline-Grid Directory -->
        <div class="footer-directory">
          <img class="footer-dir-watermark" src="${esc(b.logoWatermark || 'assets/logos/windalls-mark-black.svg')}" alt="" aria-hidden="true" />
          <div class="container">
            <div class="footer-dir-top">
              <div class="footer-brand-col">
                <a href="#/" class="footer-brand-logo-wrap" aria-label="Windalls Home">
                  <img class="footer-logo-mark" src="${esc(b.logoMark || 'assets/logos/windalls-mark-blue-white.svg')}" alt="" />
                  <img class="footer-logo-primary" src="${esc(b.logoPrimaryColor || 'assets/logos/windalls-primary-tagline-fullcolour.svg')}" alt="Windalls — A fresh way forward" />
                </a>
                <p class="footer-brand-desc">${esc(b.subtitle)} for businesses, organisations and commercial properties across ${esc(b.locationsText)}.</p>
                <div class="footer-status-pill">
                  <span class="footer-status-dot"></span>
                  <span>Melbourne &amp; Sydney · Since 2017</span>
                </div>
                <div class="footer-socials">
                  <a href="mailto:${esc(b.email)}" class="social-circle" aria-label="Email Windalls">${icon('mail', 18)}</a>
                  <a href="${esc(b.linkedinUrl)}" target="_blank" rel="noopener" class="social-circle" aria-label="LinkedIn">${icon('linkedin', 18)}</a>
                  <a href="${esc(b.instagramUrl)}" target="_blank" rel="noopener" class="social-circle" aria-label="Instagram">${icon('instagram', 18)}</a>
                  <a href="${esc(b.facebookUrl || 'https://www.facebook.com')}" target="_blank" rel="noopener" class="social-circle" aria-label="Facebook">${icon('facebook', 18)}</a>
                </div>
                <div class="footer-acknowledgement">
                  <div class="footer-ack-media">
                    <div class="footer-ack-flags">
                      <img src="${esc(b.flagAustralia || 'assets/images/flag-australia.png')}" alt="Australian Flag" loading="lazy" />
                      <img src="${esc(b.flagAboriginal || 'assets/images/flag-aboriginal.png')}" alt="Aboriginal Flag" loading="lazy" />
                    </div>
                    <div class="footer-ack-art">
                      <img src="${esc(b.acknowledgementArtwork || 'assets/images/acknowledgement-artwork.png')}" alt="Indigenous Acknowledgement Artwork" loading="lazy" />
                    </div>
                  </div>
                  <p class="footer-ack-text">${esc(b.acknowledgementText || 'Windalls acknowledges the Traditional Custodians of the lands on which we live, work and operate. We pay our respects to Elders past and present, and recognise the enduring connection of Aboriginal and Torres Strait Islander peoples to Country, culture and community.')}</p>
                </div>
              </div>

              <div class="footer-nav-col">
                <div class="footer-nav-title">Company</div>
                <a href="#/about" class="footer-nav-link">About Windalls</a>
                <a href="#/approach" class="footer-nav-link">Our Approach</a>
                <a href="#/quality-compliance" class="footer-nav-link">Quality &amp; Compliance</a>
                <a href="#/insights" class="footer-nav-link">Insights</a>
              </div>

              <div class="footer-nav-col">
                <div class="footer-nav-title">Explore</div>
                <a href="#/services" class="footer-nav-link">Our Services</a>
                <a href="#/industries" class="footer-nav-link">Industries We Serve</a>
                <a href="#/careers-partnerships" class="footer-nav-link">Careers &amp; Partnerships</a>
                <a href="#/request-proposal" class="footer-nav-link">Request a Proposal</a>
                <a href="#/contact" class="footer-nav-link">Contact Windalls</a>
              </div>

              <div class="footer-offices">
                <div class="footer-office-card">
                  <h4>${icon('mapPin', 15)} Melbourne — Head Office</h4>
                  <p>${esc(b.melbourneHQ)}<br>${esc(b.email)}</p>
                  <a href="#/contact" class="link-kinetic">Contact Us ${icon('arrowUpRight', 15)}</a>
                </div>
                <div class="footer-office-card">
                  <h4>${icon('globe', 15)} Sydney — Service Coverage</h4>
                  <p>${esc(b.sydneyOffice)}<br>${esc(b.email)}</p>
                  <a href="#/request-proposal" class="link-kinetic">Request a Proposal ${icon('arrowUpRight', 15)}</a>
                </div>
              </div>
            </div>

            <!-- Floating Frosted-Glass Bottom Portal & Utility Bar -->
            <div class="footer-portal-bar">
              <div class="footer-portal-links">
                <a href="#/login" class="footer-utility-link">Portal Sign In</a>
                <a href="#/portal/client" class="footer-utility-link">Client Portal</a>
                <a href="#/portal/employee" class="footer-utility-link">Employee Portal</a>
              </div>
              <a href="#/admin" class="footer-admin-pill">
                ${icon('settings', 15)}
                <span>Admin CMS Panel</span>
                ${icon('arrowUpRight', 15)}
              </a>
            </div>

            <div class="footer-bottom-legal">
              <span>${esc(b.copyright)}</span>
              <span>${esc(b.domain)} · ${esc(b.email)}</span>
            </div>
          </div>
        </div>
      `;
    },

    route(opts) {
      const o = opts || {};
      this.closeMegaMenu();
      const path = this.getCurrentPath();
      const data = global.WindallsStore.get();
      const appEl = document.getElementById('app');
      const header = document.getElementById('site-header');
      const footer = document.getElementById('site-footer');
      if (!appEl) return;

      const isPortal = path === '/admin' || path.startsWith('/portal/');
      const isAuth = path === '/login' || path === '/admin-login' || path === '/register' || path === '/forgot-password';
      const isHome = path === '/' || path === '';

      if (!o.skipServerPull && location.protocol.startsWith('http')) {
        global.WindallsStore.tryLoadFromServer().then((changed) => {
          if (changed) this.refreshActiveViewIfSafe();
        });
      }

      document.body.classList.toggle('is-admin-route', isPortal);
      document.body.classList.toggle('is-home-route', isHome);
      if (header) header.classList.toggle('is-hidden-header', isPortal);
      if (footer) footer.classList.toggle('is-hidden-footer', isPortal || isAuth);

      // Guard portals with auth check
      if (isPortal) {
        const session = global.WindallsStore.getSession();
        if (path === '/admin') {
          if (!session) {
            this.toast('Please sign in to continue.', 'info');
            location.hash = '#/login';
            return;
          }
          if (session.role !== 'admin') {
            this.toast('Owner / Administrator privileges required for full Admin CMS.', 'error');
            location.hash = session.role === 'staff'
              ? '#/portal/staff'
              : session.role === 'client'
                ? '#/portal/client'
                : '#/portal/employee';
            return;
          }
        } else if (!session) {
          this.toast('Please sign in to access the Windalls Portal.', 'info');
          location.hash = '#/login';
          return;
        }
        const rerenderPortal = () => this.route({ skipServerPull: true, preserveScroll: true });
        if (path === '/admin') {
          document.title = 'Owner Admin Studio | Windalls';
          appEl.innerHTML = global.WindallsPortals.renderAdmin(data, session);
          global.WindallsPortals.bindAdmin(rerenderPortal);
        } else if (path === '/portal/staff') {
          if (session.role !== 'staff' && session.role !== 'admin') {
            this.toast('Staff access required for Operations Portal.', 'error');
            location.hash = session.role === 'client' ? '#/portal/client' : '#/portal/employee';
            return;
          }
          document.title = 'Staff Operations Portal | Windalls';
          appEl.innerHTML = global.WindallsPortals.renderStaffPortal(data, session);
          global.WindallsPortals.bindStaffPortal(rerenderPortal);
        } else if (path === '/portal/client') {
          if (session.role !== 'client' && session.role !== 'admin') {
            location.hash = session.role === 'staff' ? '#/portal/staff' : '#/portal/employee';
            return;
          }
          document.title = 'Client Project Portal | Windalls';
          appEl.innerHTML = global.WindallsPortals.renderClientPortal(data, session);
          global.WindallsPortals.bindSimplePortal(rerenderPortal);
        } else {
          if (session.role !== 'employee' && session.role !== 'admin') {
            location.hash = session.role === 'staff' ? '#/portal/staff' : '#/portal/client';
            return;
          }
          document.title = 'Employee Workspace | Windalls';
          appEl.innerHTML = global.WindallsPortals.renderEmployeePortal(data, session);
          global.WindallsPortals.bindSimplePortal(rerenderPortal);
        }
        if (!o.preserveScroll) {
          global.WindallsMotion.scrollToTop();
        }
        return;
      }

      // Corporate & Auth routes
      if (path === '/' || path === '') {
        document.title = 'Windalls | Commercial Cleaning & Facilities Management — Melbourne & Sydney';
        appEl.innerHTML = global.WindallsPagesCore.renderHome(data);
        global.WindallsPagesCore.bindHome(data);
      } else if (path === '/about') {
        document.title = 'About Windalls | Commercial Cleaning & Facilities Management';
        appEl.innerHTML = global.WindallsPagesCore.renderAbout(data);
      } else if (path === '/services') {
        document.title = 'Our Services | Windalls Commercial Cleaning';
        appEl.innerHTML = global.WindallsPagesCore.renderServices(data);
        global.WindallsPagesCore.bindServices();
      } else if (path === '/industries') {
        document.title = 'Industries We Serve | Windalls';
        appEl.innerHTML = global.WindallsPagesCore.renderIndustries(data);
        global.WindallsPagesCore.bindIndustries();
      } else if (path === '/approach') {
        document.title = 'Our Approach | Windalls Service Delivery Framework';
        appEl.innerHTML = global.WindallsPagesCore.renderApproach(data);
        global.WindallsPagesCore.bindApproach();
      } else if (path === '/quality-compliance') {
        document.title = 'Quality & Compliance | Windalls';
        appEl.innerHTML = global.WindallsPagesMore.renderQuality(data);
      } else if (path === '/insights') {
        document.title = 'Insights | Windalls Commercial Cleaning';
        appEl.innerHTML = global.WindallsPagesMore.renderInsights(data);
        global.WindallsPagesMore.bindInsights();
      } else if (path.startsWith('/insights/')) {
        const slug = path.slice('/insights/'.length);
        document.title = 'Insight Article | Windalls';
        appEl.innerHTML = global.WindallsPagesMore.renderInsightDetail(data, slug);
      } else if (path === '/careers-partnerships') {
        document.title = 'Careers & Partnerships | Windalls';
        appEl.innerHTML = global.WindallsPagesMore.renderCareers(data);
        global.WindallsPagesMore.bindCareers();
      } else if (path === '/request-proposal') {
        document.title = 'Request a Proposal | Windalls';
        appEl.innerHTML = global.WindallsPagesMore.renderProposal(data);
        global.WindallsPagesMore.bindProposal();
      } else if (path === '/contact') {
        document.title = 'Contact Windalls | Melbourne & Sydney';
        appEl.innerHTML = global.WindallsPagesMore.renderContact(data);
        global.WindallsPagesMore.bindContact();
      } else if (path === '/login' || path === '/admin-login') {
        const session = global.WindallsStore.getSession();
        if (session) {
          location.hash = session.role === 'admin'
            ? '#/admin'
            : session.role === 'staff'
              ? '#/portal/staff'
              : session.role === 'client'
                ? '#/portal/client'
                : '#/portal/employee';
          return;
        }
        document.title = 'Sign In | Windalls Portal';
        appEl.innerHTML = global.WindallsPagesMore.renderAuth('login');
        global.WindallsPagesMore.bindAuth();
      } else if (path === '/register') {
        this.toast('Portal accounts are issued directly by Windalls Administration.', 'info');
        location.hash = '#/login';
        return;
      } else if (path === '/forgot-password') {
        document.title = 'Reset Password | Windalls';
        appEl.innerHTML = global.WindallsPagesMore.renderAuth('forgot');
        global.WindallsPagesMore.bindAuth();
      } else {
        appEl.innerHTML = global.WindallsPagesCore.renderHome(data);
        global.WindallsPagesCore.bindHome(data);
      }

      this.renderHeader();
      this.updateActiveNav();
      if (typeof global.gtag === 'function' && !o.skipServerPull) {
        if (this._lastGaPath && this._lastGaPath !== path) {
          global.gtag('event', 'page_view', {
            page_title: document.title,
            page_path: path
          });
        }
        this._lastGaPath = path;
      }
      if (!o.preserveScroll) {
        global.WindallsMotion.scrollToTop();
      }
      setTimeout(() => global.WindallsMotion.refreshAnimations(), 30);
    }
  };

  global.WindallsApp = App;
  document.addEventListener('DOMContentLoaded', () => App.init());
})(window);
