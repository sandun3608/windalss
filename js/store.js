/* ==========================================================================
   WINDALLS — Reactive CMS Data Store & Auth Manager
   - Persists all Admin Panel edits in localStorage immediately
   - Auto-syncs with optional PHP backend (api/data.php) on GoDaddy hosting
   - Supports JSON Export / Import and Reset to Defaults
   - Manages role-based Portal Authentication (Admin / Client / Employee)
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'windalls_cms_data_v1';
  const SESSION_KEY = 'windalls_auth_session_v1';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function deepMerge(base, override) {
    if (!override || typeof override !== 'object') return deepClone(base);
    if (Array.isArray(base)) {
      return Array.isArray(override) ? deepClone(override) : deepClone(base);
    }
    const result = deepClone(base);
    Object.keys(override).forEach((key) => {
      if (override[key] !== undefined && override[key] !== null) {
        if (
          typeof override[key] === 'object' &&
          !Array.isArray(override[key]) &&
          typeof result[key] === 'object' &&
          result[key] !== null &&
          !Array.isArray(result[key])
        ) {
          result[key] = deepMerge(result[key], override[key]);
        } else {
          result[key] = deepClone(override[key]);
        }
      }
    });
    return result;
  }

  const Store = {
    data: null,
    listeners: [],
    serverSyncAvailable: false,

    init() {
      const defaults = global.WINDALLS_DEFAULT_DATA;
      let saved = null;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) saved = JSON.parse(raw);
      } catch (err) {
        console.warn('Could not read localStorage CMS state:', err);
      }
      this.data = saved ? deepMerge(defaults, saved) : deepClone(defaults);
      if (saved && this.migrateDefaultImages(defaults)) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        } catch (e) {}
      }
      this.tryLoadFromServer();
      return this.data;
    },

    migrateDefaultImages(defaults) {
      if (!this.data || this.data.version === defaults.version) return false;
      const d = this.data;
      // Upgrade legacy placeholder image paths to topic-matched v1.1.0 photos
      // while preserving any custom uploaded data:image URLs or user edits
      const isLegacyPath = (val, expectedOld) => typeof val === 'string' && !val.startsWith('data:') && val === expectedOld;

      if (d.home && (isLegacyPath(d.home.heroImage, 'assets/images/hero-bg.jpg') || (typeof d.home.heroImage === 'string' && !d.home.heroImage.startsWith('data:') && d.home.heroImage.includes('hero-bg.jpg')))) {
        d.home.heroImage = defaults.home.heroImage;
      }
      if (d.home && !d.home.serviceAreas && defaults.home.serviceAreas) {
        d.home.serviceAreas = deepClone(defaults.home.serviceAreas);
      }
      if (d.brand) {
        if (!d.brand.facebookUrl) d.brand.facebookUrl = defaults.brand.facebookUrl;
        if (!d.brand.acknowledgementText) d.brand.acknowledgementText = defaults.brand.acknowledgementText;
        if (!d.brand.flagAustralia) d.brand.flagAustralia = defaults.brand.flagAustralia;
        if (!d.brand.flagAboriginal) d.brand.flagAboriginal = defaults.brand.flagAboriginal;
        if (!d.brand.acknowledgementArtwork) d.brand.acknowledgementArtwork = defaults.brand.acknowledgementArtwork;
      }
      if (d.brand && isLegacyPath(d.brand.megaMenuImage, 'assets/images/cta-banner-bg.jpg')) {
        d.brand.megaMenuImage = defaults.brand.megaMenuImage;
      }
      if (d.pageImages) {
        const legacyHeroFallbacks = {
          aboutHero: ['assets/images/hero-harbour-bg.jpg', 'assets/images/melbourne-sydney.jpg'],
          servicesHero: ['assets/images/service-commercial.jpg'],
          industriesHero: ['assets/images/service-facilities.jpg', 'assets/images/sector-retail.jpg'],
          approachHero: ['assets/images/service-specialist.jpg'],
          qualityHero: ['assets/images/service-specialist.jpg', 'assets/images/sector-healthcare.jpg'],
          insightsHero: ['assets/images/hero-calm-bg.jpg'],
          careersHero: ['assets/images/service-commercial.jpg'],
          proposalHero: ['assets/images/cta-banner-bg.jpg'],
          contactHero: ['assets/images/hero-harbour-bg.jpg', 'assets/images/melbourne-sydney.jpg']
        };
        Object.keys(legacyHeroFallbacks).forEach((key) => {
          if (legacyHeroFallbacks[key].some((oldPath) => isLegacyPath(d.pageImages[key], oldPath))) {
            d.pageImages[key] = defaults.pageImages[key];
          }
        });
      }
      if (d.home && Array.isArray(d.home.orbitCards) && d.home.orbitCards[4]) {
        if (isLegacyPath(d.home.orbitCards[4].image, 'assets/images/cta-banner-bg.jpg')) {
          d.home.orbitCards[4].image = defaults.home.orbitCards[4].image;
        }
      }
      if (d.industries && Array.isArray(d.industries.items) && defaults.industries && Array.isArray(defaults.industries.items)) {
        const legacyIndustryPaths = new Set([
          'assets/images/hero-calm-bg.jpg',
          'assets/images/hero-bg.jpg',
          'assets/images/service-specialist.jpg',
          'assets/images/hero-twilight-bg.jpg',
          'assets/images/hero-abstract-bg.jpg',
          'assets/images/hero-harbour-bg.jpg',
          'assets/images/cta-banner-bg.jpg',
          'assets/images/service-facilities.jpg',
          'assets/images/service-commercial.jpg'
        ]);
        d.industries.items.forEach((item, idx) => {
          const defItem = defaults.industries.items[idx];
          if (defItem && item && (!item.image || (typeof item.image === 'string' && !item.image.startsWith('data:') && legacyIndustryPaths.has(item.image)))) {
            item.image = defItem.image;
          }
        });
      }
      d.version = defaults.version;
      return true;
    },

    async tryLoadFromServer() {
      // Only attempt server fetch when running over http/https (e.g. GoDaddy)
      if (!location.protocol.startsWith('http')) return;
      try {
        const res = await fetch('api/data.php', { method: 'GET', cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json && json.brand) {
            this.serverSyncAvailable = true;
            // Only overwrite if user hasn't made fresher local edits
            if (!localStorage.getItem(STORAGE_KEY)) {
              this.data = deepMerge(global.WINDALLS_DEFAULT_DATA, json);
              this.notify();
            }
          }
        }
      } catch (e) {
        // Static / local mode without PHP — totally normal
      }
    },

    get() {
      if (!this.data) this.init();
      return this.data;
    },

    save(newData) {
      if (newData) this.data = newData;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (err) {
        console.warn('localStorage quota warning:', err);
      }
      this.trySaveToServer();
      this.notify();
    },

    async trySaveToServer() {
      if (!this.serverSyncAvailable || !location.protocol.startsWith('http')) return;
      try {
        await fetch('api/data.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.data)
        });
      } catch (e) {
        // Silent fallback to localStorage
      }
    },

    update(mutatorFn) {
      const current = this.get();
      mutatorFn(current);
      this.save(current);
    },

    resetToDefaults() {
      this.data = deepClone(global.WINDALLS_DEFAULT_DATA);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
      this.save(this.data);
    },

    exportJSON() {
      const blob = new Blob([JSON.stringify(this.get(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'windalls-site-data.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    },

    importJSON(jsonText) {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !parsed.brand || !parsed.home) {
        throw new Error('Invalid Windalls CMS JSON structure.');
      }
      this.data = deepMerge(global.WINDALLS_DEFAULT_DATA, parsed);
      this.save(this.data);
    },

    subscribe(fn) {
      this.listeners.push(fn);
    },

    notify() {
      this.listeners.forEach((fn) => {
        try { fn(this.data); } catch (e) { console.error(e); }
      });
    },

    /* Submissions Helpers */
    addProposal(entry) {
      this.update((d) => {
        d.proposals.unshift(Object.assign({
          id: 'prop-' + Date.now(),
          date: new Date().toISOString().slice(0, 10),
          status: 'new'
        }, entry));
      });
    },

    addEnquiry(entry) {
      this.update((d) => {
        d.enquiries.unshift(Object.assign({
          id: 'enq-' + Date.now(),
          date: new Date().toISOString().slice(0, 10),
          status: 'new'
        }, entry));
      });
    },

    addApplication(entry) {
      this.update((d) => {
        d.applications.unshift(Object.assign({
          id: 'app-' + Date.now(),
          date: new Date().toISOString().slice(0, 10),
          status: 'new'
        }, entry));
      });
    },

    /* Authentication & Role-Based Portals */
    getSession() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },

    login(email, password) {
      const users = this.get().users || [];
      const user = users.find(
        (u) => u.email.trim().toLowerCase() === email.trim().toLowerCase() && u.password === password
      );
      if (!user) return { ok: false, error: 'Invalid email address or password.' };
      if (user.status !== 'active') {
        return { ok: false, error: 'Your account is pending administrator approval.' };
      }
      const session = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        organisation: user.organisation || ''
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return { ok: true, user: session };
    },

    registerAccount({ name, email, password, role, organisation }) {
      const users = this.get().users || [];
      if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      this.update((d) => {
        d.users.push({
          id: 'usr-' + Date.now(),
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: password,
          role: role === 'employee' ? 'employee' : 'client',
          status: 'pending', // Controlled approval-based provisioning per content.pdf p.70
          organisation: organisation.trim()
        });
      });
      return { ok: true };
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
    }
  };

  global.WindallsStore = Store;
})(window);
