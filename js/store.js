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
    serverPersistence: '',
    serverEndpoint: null,
    serverSyncPromise: null,
    saveSeq: 0,
    serverWriteScheduled: false,
    pendingServerWrites: 0,
    serverWriteQueue: Promise.resolve(),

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
      if (typeof global.addEventListener === 'function' && !this._storageBound) {
        this._storageBound = true;
        global.addEventListener('storage', (ev) => {
          if (ev.key === STORAGE_KEY && ev.newValue) {
            this.syncFromLocalStorage();
          }
        });
      }
      this.tryLoadFromServer();
      return this.data;
    },

    syncFromLocalStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.brand) {
          this.data = deepMerge(global.WINDALLS_DEFAULT_DATA, parsed);
          this.notify();
          return true;
        }
      } catch (e) {}
      return false;
    },

    syncUserToServer(user) {
      if (!user || !location.protocol.startsWith('http')) return;
      if (this.serverEndpoint === 'api/data' || !this.serverEndpoint) {
        fetch('api/users/upsert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user }),
          keepalive: true
        }).catch(() => {});
      }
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
      if (Array.isArray(d.users) && Array.isArray(defaults.users)) {
        const defAdmin = defaults.users.find((u) => u.role === 'admin');
        const oldAdmin = d.users.find(
          (u) => u.role === 'admin' && u.email === 'admin@windalls.com.au' && u.password === 'admin123'
        );
        if (defAdmin && oldAdmin) {
          oldAdmin.email = defAdmin.email;
          oldAdmin.password = defAdmin.password;
          try {
            const rawSession = localStorage.getItem(SESSION_KEY);
            if (rawSession) {
              const parsedSession = JSON.parse(rawSession);
              if (parsedSession && parsedSession.email === 'admin@windalls.com.au') {
                localStorage.removeItem(SESSION_KEY);
              }
            }
          } catch (e) {}
        }
        const rolePrefix = { admin: 'ADM', staff: 'STF', employee: 'EMP', client: 'CLI' };
        d.users = d.users.filter((u) => !['usr-staff', 'usr-client', 'usr-emp'].includes(u.id));
        d.users.forEach((u, idx) => {
          if (!u.userCode) {
            const defMatch = defaults.users.find((du) => du.id === u.id || (du.role === u.role && du.email === u.email));
            u.userCode = (defMatch && defMatch.userCode) || `${rolePrefix[u.role] || 'USR'}-${100 + idx}`;
          }
        });
      }
      // Strip legacy dummy sample records on upgrade to v1.5.0
      if (Array.isArray(d.proposals)) d.proposals = d.proposals.filter((x) => x.id !== 'prop-101');
      if (Array.isArray(d.enquiries)) d.enquiries = d.enquiries.filter((x) => x.id !== 'enq-201');
      if (Array.isArray(d.applications)) d.applications = d.applications.filter((x) => x.id !== 'app-301');
      if (Array.isArray(d.activityLogs)) d.activityLogs = d.activityLogs.filter((x) => x.id !== 'log-init');
      if (d.portalData) {
        if (Array.isArray(d.portalData.projects)) {
          d.portalData.projects = d.portalData.projects.filter((x) => !['PRJ-2026-01', 'PRJ-2026-02'].includes(x.id));
        }
        if (Array.isArray(d.portalData.employeeShifts)) {
          d.portalData.employeeShifts = d.portalData.employeeShifts.filter((x) => !['sh-1', 'sh-2'].includes(x.id));
        }
        if (Array.isArray(d.portalData.employeeChecklists)) {
          d.portalData.employeeChecklists = d.portalData.employeeChecklists.filter((x) => !['chk-1', 'chk-2', 'chk-3', 'chk-4', 'chk-5'].includes(x.id));
        }
        if (Array.isArray(d.portalData.clientSites)) {
          d.portalData.clientSites = d.portalData.clientSites.filter((x) => !['Hawthorn Corporate Towers — Level 4 & 5', 'Southbank Client Suite'].includes(x.name));
        }
        if (Array.isArray(d.portalData.clientDocuments)) {
          d.portalData.clientDocuments = d.portalData.clientDocuments.filter((x) => !['Site Cleaning Specification — 2026.pdf', 'Monthly Quality Inspection Report — Nov 2026.pdf', 'Public Liability & WHS Compliance Pack.pdf'].includes(x.name));
        }
      } else if (defaults.portalData) {
        d.portalData = deepClone(defaults.portalData);
      }
      if (!Array.isArray(d.activityLogs)) {
        d.activityLogs = [];
      }
      d.version = defaults.version;
      return true;
    },

    async tryLoadFromServer() {
      if (!location.protocol.startsWith('http')) return false;
      if (this.pendingServerWrites > 0 || this.serverWriteScheduled) return false;
      if (this.serverSyncPromise) return this.serverSyncPromise;

      const seqAtStart = this.saveSeq;
      const tryJsonEndpoint = async (url) => {
        try {
          const res = await fetch(url, { method: 'GET', cache: 'no-store' });
          if (!res.ok) return null;
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (!ct.includes('application/json')) return null;
          return await res.json();
        } catch (e) {
          return null;
        }
      };

      this.serverSyncPromise = (async () => {
        try {
          const hRes = await fetch('api/health', { method: 'GET', cache: 'no-store' });
          if (hRes.ok) {
            const hJson = await hRes.json();
            if (hJson && hJson.persistence) this.serverPersistence = hJson.persistence;
          }
        } catch (e) {}
        let json = await tryJsonEndpoint('api/data');
        if (json && (json.brand || json.status === 'empty')) {
          this.serverSyncAvailable = true;
          this.serverEndpoint = 'api/data';
        } else {
          json = await tryJsonEndpoint('api/data.php');
          if (json && (json.brand || json.status === 'empty')) {
            this.serverSyncAvailable = true;
            this.serverEndpoint = 'api/data.php';
          }
        }

        if (json && json.brand) {
          // Never overwrite unsaved or newer local edits with an older server snapshot
          if (this.pendingServerWrites > 0 || this.serverWriteScheduled || this.saveSeq !== seqAtStart) {
            return false;
          }
          const merged = deepMerge(global.WINDALLS_DEFAULT_DATA, json);
          const prevStr = JSON.stringify(this.data);
          const nextStr = JSON.stringify(merged);
          this.data = merged;
          try {
            localStorage.setItem(STORAGE_KEY, nextStr);
          } catch (e) {}
          if (prevStr !== nextStr) {
            this.notify();
          }
          return true;
        }
        return false;
      })().finally(() => {
        this.serverSyncPromise = null;
      });

      return this.serverSyncPromise;
    },

    get() {
      if (!this.data) this.init();
      return this.data;
    },

    save(newData, opts) {
      if (newData) this.data = newData;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (err) {
        console.warn('localStorage quota warning:', err);
      }
      if (!opts || !opts.skipServer) {
        this.saveSeq += 1;
        this.scheduleServerSave();
      }
      this.notify();
    },

    scheduleServerSave() {
      if (!location.protocol.startsWith('http')) return;
      if (this.serverWriteScheduled) return;
      this.serverWriteScheduled = true;
      Promise.resolve().then(() => {
        this.serverWriteScheduled = false;
        this.trySaveToServer();
      });
    },

    trySaveToServer() {
      if (!location.protocol.startsWith('http')) return Promise.resolve(false);
      this.pendingServerWrites += 1;
      const targetSeq = this.saveSeq;
      this.serverWriteQueue = this.serverWriteQueue
        .catch(() => {})
        .then(async () => {
          try {
            if (this.serverSyncPromise) {
              try { await this.serverSyncPromise; } catch (e) {}
            }
            if (!this.serverSyncAvailable && !this.serverEndpoint) {
              try {
                const probe = await fetch('api/health', { method: 'GET', cache: 'no-store' });
                if (probe.ok) {
                  this.serverSyncAvailable = true;
                  this.serverEndpoint = 'api/data';
                  try {
                    const hj = await probe.json();
                    if (hj && hj.persistence) this.serverPersistence = hj.persistence;
                  } catch (e) {}
                }
              } catch (e) {}
            }
            if (!this.serverSyncAvailable) return false;
            const body = JSON.stringify(this.data);
            const res = await fetch(this.serverEndpoint || 'api/data', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body
            });
            return res.ok;
          } catch (e) {
            console.warn('Server save warning:', e);
            return false;
          } finally {
            this.pendingServerWrites = Math.max(0, this.pendingServerWrites - 1);
            if (this.saveSeq > targetSeq && !this.serverWriteScheduled) {
              this.scheduleServerSave();
            }
          }
        });
      return this.serverWriteQueue;
    },

    async submitEntryToServer(kind, savedEntry) {
      if (!location.protocol.startsWith('http')) return;
      if (this.serverEndpoint === 'api/data' || !this.serverEndpoint) {
        try {
          const res = await fetch('api/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ kind, entry: savedEntry }),
            keepalive: true
          });
          if (res.ok) {
            this.serverSyncAvailable = true;
            this.serverEndpoint = 'api/data';
            return;
          }
        } catch (e) {}
      }
      this.trySaveToServer();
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
      const savedEntry = Object.assign({
        id: 'prop-' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        status: 'new'
      }, entry);
      const d = this.get();
      if (!Array.isArray(d.proposals)) d.proposals = [];
      d.proposals.unshift(savedEntry);
      this.save(d, { skipServer: true });
      this.submitEntryToServer('proposals', savedEntry);
    },

    addEnquiry(entry) {
      const savedEntry = Object.assign({
        id: 'enq-' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        status: 'new'
      }, entry);
      const d = this.get();
      if (!Array.isArray(d.enquiries)) d.enquiries = [];
      d.enquiries.unshift(savedEntry);
      this.save(d, { skipServer: true });
      this.submitEntryToServer('enquiries', savedEntry);
    },

    addApplication(entry) {
      const savedEntry = Object.assign({
        id: 'app-' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        status: 'new'
      }, entry);
      const d = this.get();
      if (!Array.isArray(d.applications)) d.applications = [];
      d.applications.unshift(savedEntry);
      this.save(d, { skipServer: true });
      this.submitEntryToServer('applications', savedEntry);
    },

    /* Activity Tracking Helper (Owner Visibility) */
    logActivity(action, details, actorOverride) {
      const d = this.get();
      if (!Array.isArray(d.activityLogs)) d.activityLogs = [];
      let actor = actorOverride;
      if (!actor) {
        try {
          const raw = localStorage.getItem(SESSION_KEY);
          actor = raw ? JSON.parse(raw) : null;
        } catch (e) { actor = null; }
      }
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      d.activityLogs.unshift({
        id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 999),
        timestamp,
        actor: (actor && actor.name) || 'Website Visitor',
        actorId: (actor && actor.id) || '',
        actorCode: (actor && actor.userCode) || '',
        actorEmail: (actor && actor.email) || '',
        role: (actor && actor.role) || 'public',
        action: action || 'Update',
        details: details || ''
      });
      if (d.activityLogs.length > 150) d.activityLogs.length = 150;
      this.save(d);

      const notifyActions = new Set([
        'Quotation Prepared',
        'Quotation Sent',
        'Enquiry Replied',
        'Enquiry Completed',
        'Completed & Credentials Ready',
        'Project Added',
        'Project Updated',
        'Employee Clock In',
        'Employee Clock Out',
        'Checklist Updated',
        'Employee Approval',
        'Account Status Updated',
        'Credentials Updated',
        'Password Reset Request',
        'Portal Sign In'
      ]);
      if (notifyActions.has(action) && location.protocol.startsWith('http') && (this.serverEndpoint === 'api/data' || !this.serverEndpoint)) {
        fetch('api/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            kind: 'activity',
            subject: action || 'Windalls Notification',
            details: details || '',
            actor: (actor && actor.name) ? `${actor.name} (${actor.userCode || actor.role || ''})` : 'Website Visitor'
          }),
          keepalive: true
        }).catch(() => {});
      }
    },

    /* Authentication & Role-Based Portals */
    getSession() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.id) return null;
        const users = (this.data && this.data.users) || [];
        const matched = users.find((u) => u.id === parsed.id && u.status === 'active');
        if (!matched) {
          localStorage.removeItem(SESSION_KEY);
          return null;
        }
        return {
          id: matched.id,
          userCode: matched.userCode || '',
          name: matched.name,
          email: matched.email,
          role: matched.role,
          organisation: matched.organisation || ''
        };
      } catch (e) {
        return null;
      }
    },

    login(identifier, password, options = {}) {
      this.syncFromLocalStorage();
      const users = this.get().users || [];
      const normalized = (identifier || '').trim().toLowerCase();
      const compactId = normalized.replace(/[^a-z0-9]/g, '');
      const rawPassword = String(password || '');
      const trimmedPassword = rawPassword.trim();
      const user = users.find((u) => {
        const emailMatch = (u.email || '').trim().toLowerCase() === normalized;
        const rawCode = (u.userCode || '').trim().toLowerCase();
        const codeMatch = rawCode && (rawCode === normalized || (compactId && rawCode.replace(/[^a-z0-9]/g, '') === compactId));
        const idMatch = (u.id || '').trim().toLowerCase() === normalized;
        return emailMatch || codeMatch || idMatch;
      });
      if (!user) return { ok: false, reason: 'not_found', error: 'Account not found for that Email or ID.' };
      if (user.password !== rawPassword && user.password !== trimmedPassword) {
        return { ok: false, reason: 'bad_password', error: 'Incorrect password for this Email / ID. Check using the eye icon.' };
      }
      if (user.status === 'pending') {
        return { ok: false, error: 'Your account is pending approval from an administrator.' };
      }
      if (user.status === 'rejected') {
        return { ok: false, error: 'Your access request was declined. Please contact Windalls HQ.' };
      }
      if (user.status !== 'active') {
        return { ok: false, error: 'This account has been deactivated by the administrator.' };
      }
      if (options.requiredRole && user.role !== options.requiredRole) {
        return {
          ok: false,
          error: options.requiredRole === 'admin'
            ? 'Administrator login details are required for Owner / Admin CMS access.'
            : 'Invalid portal account type.'
        };
      }
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      user.lastLogin = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      user.loginCount = (Number(user.loginCount) || 0) + 1;
      const session = {
        id: user.id,
        userCode: user.userCode || '',
        name: user.name,
        email: user.email,
        role: user.role,
        organisation: user.organisation || ''
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      this.syncUserToServer(user);
      this.logActivity('Portal Sign In', `${user.name} (${user.userCode || user.email}) signed in as ${user.role}.`, session);
      return { ok: true, user: session };
    },

    async loginWithServerFallback(identifier, password, options = {}) {
      let res = this.login(identifier, password, options);
      if (res.ok || !location.protocol.startsWith('http')) return res;

      try {
        const resp = await fetch('api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password })
        });
        if (resp.ok) {
          const json = await resp.json();
          if (json && json.ok && json.user) {
            const d = this.get();
            if (!Array.isArray(d.users)) d.users = [];
            const idx = d.users.findIndex((u) => u.id === json.user.id || u.email === json.user.email);
            if (idx >= 0) d.users[idx] = json.user;
            else d.users.push(json.user);
            this.save(d, { skipServer: true });
            return this.login(identifier, password, options);
          }
          if (json && !json.ok && json.error) {
            res = json;
          }
        }
      } catch (e) {}

      const synced = await this.tryLoadFromServer();
      if (synced) {
        res = this.login(identifier, password, options);
      }
      return res;
    },

    updateAdminCredentials({ userId, name, email, password }) {
      const cleanName = (name || '').trim();
      const cleanEmail = (email || '').trim().toLowerCase();
      if (!cleanName) return { ok: false, error: 'Administrator name is required.' };
      if (!cleanEmail || !cleanEmail.includes('@')) return { ok: false, error: 'Please enter a valid admin email address.' };
      if (password && password.length < 6) {
        return { ok: false, error: 'New admin password must be at least 6 characters.' };
      }
      const d = this.get();
      const users = d.users || [];
      const admin = users.find((u) => (userId ? u.id === userId : u.role === 'admin') && u.role === 'admin');
      if (!admin) return { ok: false, error: 'Administrator account not found.' };
      if (users.some((u) => u.id !== admin.id && u.email.trim().toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'Another portal account already uses this email address.' };
      }
      admin.name = cleanName;
      admin.email = cleanEmail;
      if (password) admin.password = password;
      this.save(d);

      const session = this.getSession();
      if (session && session.id === admin.id) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          id: admin.id,
          userCode: admin.userCode || 'ADM-001',
          name: admin.name,
          email: admin.email,
          role: admin.role,
          organisation: admin.organisation || ''
        }));
      }
      this.logActivity('Admin Credentials Updated', `Owner updated administrator credentials (${cleanEmail}).`);
      return { ok: true, admin };
    },

    generatePassword() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
      let rand = '';
      for (let i = 0; i < 6; i++) {
        rand += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return `Win#${rand}`;
    },

    createAccount({ name, email, password, role, organisation, userCode, phone, status }) {
      const cleanEmail = (email || '').trim().toLowerCase();
      const cleanName = (name || '').trim();
      const cleanPw = String(password || '').trim() || this.generatePassword();
      if (!cleanName || !cleanEmail) {
        return { ok: false, error: 'Name and email are required.' };
      }
      if (cleanPw.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }
      const d = this.get();
      if (!Array.isArray(d.users)) d.users = [];
      const users = d.users;
      if (users.some((u) => u.email.trim().toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const validRole = ['staff', 'employee', 'client'].includes(role) ? role : 'client';
      const prefixMap = { staff: 'STF', employee: 'EMP', client: 'CLI' };
      let generatedCode = (userCode || '').trim().toUpperCase();
      if (!generatedCode) {
        do {
          generatedCode = `${prefixMap[validRole]}-${Math.floor(100 + Math.random() * 899)}`;
        } while (users.some((u) => u.userCode && u.userCode.toLowerCase() === generatedCode.toLowerCase()));
      } else if (users.some((u) => u.userCode && u.userCode.toLowerCase() === generatedCode.toLowerCase())) {
        return { ok: false, error: `ID ${generatedCode} is already assigned to another user.` };
      }
      const newUser = {
        id: 'usr-' + Date.now(),
        userCode: generatedCode,
        name: cleanName,
        email: cleanEmail,
        phone: (phone || '').trim(),
        password: cleanPw,
        role: validRole,
        status: status || 'active',
        organisation: (organisation || '').trim(),
        createdAt: new Date().toISOString().slice(0, 10),
        lastLogin: '',
        loginCount: 0
      };
      users.push(newUser);
      this.save(d);
      this.syncUserToServer(newUser);
      this.logActivity('Account Created', `Created ${validRole} account for ${cleanName} (${generatedCode}).`);
      return { ok: true, user: newUser };
    },

    resetUserPassword(userId, customPassword) {
      const nextPw = String(customPassword || '').trim() || this.generatePassword();
      if (nextPw.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }
      const d = this.get();
      const user = (d.users || []).find((u) => u.id === userId);
      if (!user) return { ok: false, error: 'User account not found.' };
      user.password = nextPw;
      this.save(d);
      this.syncUserToServer(user);
      this.logActivity('Credentials Updated', `Updated login password for ${user.name} (${user.userCode || user.email}).`);
      return { ok: true, user, password: nextPw };
    },

    provisionClientLogin({ name, email, organisation }) {
      const cleanEmail = (email || '').trim().toLowerCase();
      const cleanName = (name || '').trim() || 'Windalls Client';
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return { ok: false, error: 'Customer does not have a valid email address.' };
      }
      const generatedPassword = this.generatePassword();
      const d = this.get();
      if (!Array.isArray(d.users)) d.users = [];
      let existing = d.users.find((u) => u.email.trim().toLowerCase() === cleanEmail);

      if (existing) {
        if (existing.role === 'admin' || existing.role === 'staff') {
          return { ok: false, error: 'This email belongs to an internal Admin or Staff account.' };
        }
        existing.status = 'active';
        existing.role = 'client';
        existing.password = generatedPassword;
        if (!existing.userCode) {
          existing.userCode = `CLI-${Math.floor(200 + Math.random() * 799)}`;
        }
        if (organisation && !existing.organisation) existing.organisation = organisation.trim();
        this.save(d);
        this.syncUserToServer(existing);
        this.logActivity('Client Credentials Generated', `Regenerated active Client Portal login for ${cleanName} (${existing.userCode}).`);
        return { ok: true, user: existing, password: generatedPassword, existed: true };
      }

      let code = `CLI-${Math.floor(200 + Math.random() * 799)}`;
      while (d.users.some((u) => u.userCode && u.userCode.toLowerCase() === code.toLowerCase())) {
        code = `CLI-${Math.floor(200 + Math.random() * 799)}`;
      }
      const newUser = {
        id: 'usr-' + Date.now(),
        userCode: code,
        name: cleanName,
        email: cleanEmail,
        password: generatedPassword,
        role: 'client',
        status: 'active',
        organisation: (organisation || cleanName).trim(),
        createdAt: new Date().toISOString().slice(0, 10),
        lastLogin: '',
        loginCount: 0
      };
      d.users.push(newUser);
      this.save(d);
      this.syncUserToServer(newUser);
      this.logActivity('Client Account Provisioned', `Created Client Portal login for ${cleanName} (${code}).`);
      return { ok: true, user: newUser, password: generatedPassword, existed: false };
    },

    registerAccount({ name, email, password, role, organisation }) {
      const d = this.get();
      const users = d.users || [];
      const cleanEmail = (email || '').trim().toLowerCase();
      if (users.some((u) => u.email.trim().toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const cleanRole = role === 'employee' ? 'employee' : 'client';
      const prefix = cleanRole === 'employee' ? 'EMP' : 'CLI';
      const generatedCode = `${prefix}-${Math.floor(200 + Math.random() * 799)}`;
      const newUser = {
        id: 'usr-' + Date.now(),
        userCode: generatedCode,
        name: name.trim(),
        email: cleanEmail,
        password: password,
        role: cleanRole,
        status: 'pending',
        organisation: organisation.trim()
      };
      d.users.push(newUser);
      this.save(d, { skipServer: true });

      if (location.protocol.startsWith('http') && (this.serverEndpoint === 'api/data' || !this.serverEndpoint)) {
        fetch('api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newUser),
          keepalive: true
        }).catch(() => {});
      } else {
        this.trySaveToServer();
      }
      this.logActivity('Portal Access Request', `${name.trim()} requested a ${cleanRole} account (${generatedCode}).`, { name: name.trim(), role: 'visitor' });
      return { ok: true };
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
    }
  };

  global.WindallsStore = Store;
})(window);
