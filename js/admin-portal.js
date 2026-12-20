/* ==========================================================================
   WINDALLS — Executive Admin CMS Studio + Client & Employee Portals
   - Manage EVERY Logo & EVERY Image on EVERY Section of EVERY Page
   - Smart HTML5 Canvas compression on upload so large images save seamlessly
   - Quick-Pick Built-In Gallery + Direct File Upload + URL Support
   - Full CRUD for Services, Industries, Insights, Sites Worked At, Users & Inbox
   - 100% Responsive across Desktop, Tablet & Mobile
   ========================================================================== */

(function (global) {
  'use strict';

  const esc = (s) => global.WindallsPagesCore.esc(s);
  const icon = (name, size) => global.WindallsIcons.get(name, size);

  let activeAdminTab = 'dashboard';
  let activeStaffTab = 'staff-overview';
  let activeUserRoleFilter = 'all';
  let activeTrackingFilter = 'all';
  let activeInboxFilter = 'active';
  let activeInboxModal = null;
  let activeProjectModalIdx = null;
  let activeUserCredsModalId = null;
  let pendingModalScrollTarget = '';
  let activeInboxEscHandler = null;
  let activeProjectEscHandler = null;
  let activeUserCredsEscHandler = null;

  const BUILTIN_IMAGES = [
    { label: 'Hero Exterior Property (New Hero)', val: 'assets/images/hero-house-bg.jpg' },
    { label: 'Commercial Cleaning (Window Specialist)', val: 'assets/images/hero-bg.jpg' },
    { label: 'Melbourne CBD Skyline & Yarra River', val: 'assets/images/melbourne-sydney.jpg' },
    { label: 'Melbourne Corporate Office', val: 'assets/images/service-commercial.jpg' },
    { label: 'Sydney Harbour Glass Atrium', val: 'assets/images/service-specialist.jpg' },
    { label: 'Commercial Strata Lobby', val: 'assets/images/service-facilities.jpg' },
    { label: 'Pristine Medical & Dental Clinic', val: 'assets/images/sector-healthcare.jpg' },
    { label: 'Childcare & Early Learning Room', val: 'assets/images/sector-childcare.jpg' },
    { label: 'Sunlit School & University Classroom', val: 'assets/images/sector-school.jpg' },
    { label: 'Modern Shopping Centre & Retail Atrium', val: 'assets/images/sector-retail.jpg' },
    { label: 'Automotive Dealership Showroom', val: 'assets/images/sector-automotive.jpg' },
    { label: 'Industrial Logistics Warehouse', val: 'assets/images/sector-warehouse.jpg' },
    { label: 'Hospitality & Café Interior', val: 'assets/images/sector-hospitality.jpg' },
    { label: 'Modern Commercial Fitness Gym', val: 'assets/images/sector-gym.jpg' },
    { label: 'Commercial Construction & Fit-Out Site', val: 'assets/images/sector-construction.jpg' },
    { label: 'Luxury Harbour Hotel Lounge', val: 'assets/images/hero-harbour-bg.jpg' },
    { label: 'Calm Sunlit Residential Strata Lounge', val: 'assets/images/hero-calm-bg.jpg' },
    { label: 'Twilight Corporate Floor Scrubber', val: 'assets/images/hero-twilight-bg.jpg' },
    { label: 'Electric Blue CTA Glass Banner', val: 'assets/images/cta-banner-bg.jpg' },
    { label: 'Abstract Windalls Blue Glass Waves', val: 'assets/images/hero-abstract-bg.jpg' }
  ];

  const BUILTIN_LOGOS = [
    { label: 'Blue Circle + White Bars (Recommended)', val: 'assets/logos/windalls-mark-blue-white.svg' },
    { label: 'Full-Colour Blue Circle Mark', val: 'assets/logos/windalls-mark-fullcolour.svg' },
    { label: 'Pure White Circle Mark', val: 'assets/logos/windalls-mark-white.svg' },
    { label: 'Pure Black Circle Mark', val: 'assets/logos/windalls-mark-black.svg' },
    { label: 'White Wordmark', val: 'assets/logos/windalls-wordmark-white.svg' },
    { label: 'Full-Colour Blue Wordmark', val: 'assets/logos/windalls-wordmark-fullcolour.svg' },
    { label: 'Full-Colour Wordmark + Tagline', val: 'assets/logos/windalls-primary-tagline-fullcolour.svg' },
    { label: 'White Wordmark + Tagline', val: 'assets/logos/windalls-primary-tagline-white.svg' }
  ];

  function setByPath(obj, path, value) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = /^\d+$/.test(parts[i]) ? Number(parts[i]) : parts[i];
      if (!cur[k]) cur[k] = {};
      cur = cur[k];
    }
    const last = /^\d+$/.test(parts[parts.length - 1]) ? Number(parts[parts.length - 1]) : parts[parts.length - 1];
    cur[last] = value;
  }

  /* Inline Image/Logo Field for Section Editors */
  function imageFieldHtml(label, path, currentVal, opts) {
    const o = opts || {};
    const isLogo = !!o.isLogo;
    const isDark = !!o.isDark;
    const presetList = isLogo ? BUILTIN_LOGOS : BUILTIN_IMAGES;
    const previewCls = isDark ? 'cms-img-preview is-dark' : isLogo ? 'cms-img-preview is-contain' : 'cms-img-preview';

    return `
      <div class="form-group is-full">
        <label class="form-label">${esc(label)}</label>
        <div class="cms-img-row">
          <img class="${previewCls}" src="${esc(currentVal || 'assets/images/hero-bg.jpg')}" alt="Preview" data-preview-for="${esc(path)}" />
          <div class="cms-img-controls">
            <input type="text" class="form-input" data-cms-path="${esc(path)}" value="${esc(currentVal || '')}" placeholder="Image path, URL, or upload a file..." />
            <div class="cms-img-actions">
              <label class="btn-sm is-blue" style="cursor:pointer;">
                ${icon('upload', 14)} <span>Upload ${isLogo ? 'Logo' : 'Image'}</span>
                <input type="file" accept="image/*" style="display:none;" data-cms-upload="${esc(path)}" data-is-logo="${isLogo ? '1' : '0'}" />
              </label>
              <select class="form-select" style="width:auto;min-width:190px;padding:7px 12px;font-size:0.8rem;" data-cms-preset="${esc(path)}">
                <option value="">Quick-pick built-in ${isLogo ? 'logo' : 'photo'}...</option>
                ${presetList.map((p) => `<option value="${esc(p.val)}" ${currentVal === p.val ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* Visual Media Card for the Central Logos & All Images Hub */
  function mediaHubCard(title, where, path, currentVal, opts) {
    const o = opts || {};
    const isLogo = !!o.isLogo;
    const isDark = !!o.isDark;
    const presetList = isLogo ? BUILTIN_LOGOS : BUILTIN_IMAGES;
    const boxCls = isDark
      ? 'cms-media-preview-box is-dark-preview'
      : isLogo
        ? 'cms-media-preview-box is-logo-preview'
        : 'cms-media-preview-box';

    return `
      <div class="cms-media-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:0.94rem;color:var(--w-navy);">${esc(title)}</strong>
          <span class="cms-media-where">${esc(where)}</span>
        </div>
        <div class="${boxCls}">
          <img src="${esc(currentVal || 'assets/images/hero-bg.jpg')}" alt="${esc(title)}" data-preview-for="${esc(path)}" />
        </div>
        <input type="text" class="form-input" style="padding:9px 12px;font-size:0.82rem;" data-cms-path="${esc(path)}" value="${esc(currentVal || '')}" placeholder="Image path or URL" />
        <div class="cms-img-actions">
          <label class="btn-sm is-blue" style="cursor:pointer;flex:1;">
            ${icon('upload', 14)} <span>Upload New</span>
            <input type="file" accept="image/*" style="display:none;" data-cms-upload="${esc(path)}" data-is-logo="${isLogo ? '1' : '0'}" />
          </label>
          <select class="form-select" style="flex:1;min-width:140px;padding:8px 10px;font-size:0.78rem;" data-cms-preset="${esc(path)}">
            <option value="">Built-in gallery...</option>
            ${presetList.map((p) => `<option value="${esc(p.val)}" ${currentVal === p.val ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
          </select>
        </div>
      </div>
    `;
  }

  function floatingSaveBar(label) {
    return `
      <div class="cms-floating-save">
        <div style="font-size:0.86rem;color:rgba(255,255,255,0.85);">
          <strong style="color:#fff;">${esc(label)}</strong> · Changes publish live immediately after saving.
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="#/" class="btn-sm is-white">${icon('eye', 14)} <span>Preview Website</span></a>
          <button type="button" class="btn-sm is-blue" data-save-cms>${icon('check', 14)} <span>Save &amp; Publish Changes</span></button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     ADMIN PANEL SHELL RENDERER (OWNER FULL ACCESS)
     ======================================================================== */
  function renderAdmin(data, session) {
    const b = data.brand || {};
    const proposalsCount = (data.proposals || []).length;
    const enquiriesCount = (data.enquiries || []).length;
    const appsCount = (data.applications || []).length;
    const staffCount = (data.users || []).filter((u) => u.role === 'staff').length;
    const projectsCount = ((data.portalData && data.portalData.projects) || []).length;
    const logsCount = (data.activityLogs || []).length;

    const navGroups = [
      {
        heading: 'Owner Operations',
        items: [
          { id: 'dashboard', label: 'Dashboard & Overview', ic: 'grid' },
          { id: 'projects', label: 'Projects', ic: 'building', count: projectsCount },
          { id: 'inbox', label: 'Mail, Proposals & Leads', ic: 'inbox', count: proposalsCount + enquiriesCount + appsCount },
          { id: 'users', label: 'People & Staff Access', ic: 'user', count: staffCount || null },
          { id: 'tracking', label: 'Activity Tracking Log', ic: 'clock', count: logsCount || null }
        ]
      },
      {
        heading: 'Website CMS Studio',
        items: [
          { id: 'logos-media', label: 'Logos & All Images', ic: 'sparkles' },
          { id: 'brand', label: 'Brand & Contact Info', ic: 'settings' },
          { id: 'home', label: '01 · Home Page', ic: 'home' },
          { id: 'about', label: '02 · About Windalls', ic: 'building' },
          { id: 'services', label: '03 · Our Services', ic: 'layers' },
          { id: 'industries', label: '04 · Industries (14)', ic: 'globe' },
          { id: 'approach-quality', label: '05–06 · Approach & Quality', ic: 'shieldCheck' },
          { id: 'insights', label: '07 · Insights Blog', ic: 'fileText', count: (data.insights || []).length },
          { id: 'careers', label: '08 · Careers & Sites', ic: 'user' }
        ]
      },
      {
        heading: 'Owner Controls',
        items: [
          { id: 'danger', label: 'Danger Zone & Backup', ic: 'lock' }
        ]
      }
    ];

    const tabTitles = {
      'dashboard': 'Owner Studio Overview',
      'projects': 'Client Projects, Teams & Shift Schedules',
      'inbox': 'Mail, Proposals, Enquiries & Applications',
      'users': 'People, Staff Tracking & Portal Access',
      'tracking': 'Owner Activity & Security Tracking Log',
      'logos-media': 'Logos & All Website Images',
      'brand': 'Brand Identity & Contact Details',
      'home': '01 · Home Page Sections & Visuals',
      'about': '02 · About Windalls Page',
      'services': '03 · Services & Category Visuals',
      'industries': '04 · All 14 Industries & Card Photos',
      'approach-quality': '05–06 · Approach & Quality Standards',
      'insights': '07 · Insights & Newsroom CMS',
      'careers': '08 · Careers & Sites Worked At Logos',
      'danger': 'Danger Zone · Backups & System Reset'
    };

    return `
      <div class="portal-shell">
        <div class="portal-backdrop" id="portal-backdrop"></div>
        <aside class="portal-sidebar" id="portal-sidebar">
          <div class="portal-sidebar-header">
            <a href="#/" style="display:flex;align-items:center;gap:9px;min-width:0;">
              <img src="${esc(b.logoMark || 'assets/logos/windalls-mark-blue-white.svg')}" alt="" style="width:26px;height:26px;object-fit:contain;flex-shrink:0;" />
              <img src="${esc(b.logoWordmarkWhite || 'assets/logos/windalls-wordmark-white.svg')}" alt="Windalls" style="height:18px;width:auto;object-fit:contain;" />
            </a>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
              <span class="portal-role-tag">Owner</span>
              <button type="button" class="portal-sidebar-close" id="portal-sidebar-close" aria-label="Close Menu">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>

          <nav class="portal-nav">
            ${navGroups.map((g) => `
              <div class="portal-nav-section">${g.heading}</div>
              ${g.items.map((item) => `
                <button type="button" class="portal-nav-btn ${activeAdminTab === item.id ? 'is-active' : ''}" data-admin-tab="${item.id}">
                  <span class="portal-nav-btn-left">${icon(item.ic, 16)}<span>${item.label}</span></span>
                  ${item.count ? `<span class="portal-nav-count">${item.count}</span>` : ''}
                </button>
              `).join('')}
            `).join('')}
          </nav>

          <div class="portal-sidebar-footer">
            <a href="mailto:${esc(b.email || 'service@windalls.com.au')}" class="portal-nav-btn">
              <span class="portal-nav-btn-left">${icon('mail', 16)}<span>Support (${esc(b.email || 'service@windalls.com.au')})</span></span>
            </a>
            <a href="#/" class="portal-nav-btn">
              <span class="portal-nav-btn-left">${icon('eye', 16)}<span>View Live Website</span></span>
            </a>
            <button type="button" class="portal-nav-btn" id="portal-logout-btn">
              <span class="portal-nav-btn-left">${icon('logout', 16)}<span>Sign Out (${esc(session.name.split(' ')[0])})</span></span>
            </button>
          </div>
        </aside>

        <div class="portal-main">
          <header class="portal-topbar">
            <div class="portal-topbar-left">
              <button type="button" class="portal-mobile-toggle" id="portal-mobile-toggle" aria-label="Toggle Menu">${icon('menu', 20)}</button>
              <div class="portal-topbar-title-wrap">
                <div class="portal-topbar-title">${esc(tabTitles[activeAdminTab] || 'Windalls Owner Studio')}</div>
                <div class="portal-topbar-sub">${global.WindallsStore.serverSyncAvailable ? (global.WindallsStore.serverPersistence === 'upstash+disk' ? 'Owner Full Access · Live Upstash Cloud Sync Active' : global.WindallsStore.serverPersistence === 'disk' ? 'Owner Full Access · Temporary Disk Only (Add Upstash Keys)' : 'Owner Full Access · Live Server Sync Active') : 'Owner Full Control · Tracking, People, Projects & CMS'}</div>
              </div>
            </div>
            <div class="portal-topbar-actions">
              <button type="button" class="btn-sm is-ghost" id="cms-export-btn" aria-label="Export Backup">${icon('download', 15)} <span>Export Backup</span></button>
              <a href="#/" class="btn-sm is-blue">${icon('eye', 15)} <span>Live Site</span></a>
            </div>
          </header>

          <main class="portal-content" id="admin-tab-content">
            ${renderAdminTabBody(activeAdminTab, data, session)}
          </main>
        </div>
      </div>
    `;
  }

  function renderAdminTabBody(tab, data, session) {
    const b = data.brand || {};
    const h = data.home || {};
    const pi = data.pageImages || {};

    if (tab === 'dashboard') {
      const staffTotal = (data.users || []).filter((u) => u.role === 'staff').length;
      const totalLeads = (data.proposals || []).length + (data.enquiries || []).length + (data.applications || []).length;
      const activeProjects = ((data.portalData && data.portalData.projects) || []).length;
      const recentLogs = (data.activityLogs || []).slice(0, 5);
      return `
        <div class="admin-hero-banner">
          <div>
            <span class="label-caps" style="color:#8FC4FF;margin-bottom:6px;">Windalls Owner Control Centre</span>
            <h1>Full Visibility Across Operations, People &amp; Website.</h1>
            <p>Create Staff, Employee &amp; Client IDs with passwords, track Staff activity, manage projects, incoming mail enquiries, and live website CMS updates.</p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn-sm is-white" data-admin-tab="projects">${icon('building', 15)} <span>Projects</span></button>
            <button type="button" class="btn-sm is-blue" style="border:1px solid rgba(255,255,255,0.28);" data-admin-tab="users">${icon('user', 15)} <span>People &amp; Staff Access</span></button>
          </div>
        </div>

        <div class="admin-stats-grid">
          <div class="admin-stat-card">
            <span class="label-caps">Client Projects</span>
            <div class="admin-stat-val">${activeProjects}</div>
          </div>
          <div class="admin-stat-card">
            <span class="label-caps">Mail &amp; Enquiries</span>
            <div class="admin-stat-val">${totalLeads}</div>
          </div>
          <div class="admin-stat-card">
            <span class="label-caps">Staff Members</span>
            <div class="admin-stat-val">${staffTotal}</div>
          </div>
          <div class="admin-stat-card">
            <span class="label-caps">Tracked Events</span>
            <div class="admin-stat-val">${(data.activityLogs || []).length}</div>
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Quick Access</span>
              <h2 class="h5-body">Jump to Any Workspace</h2>
            </div>
          </div>
          <div class="bento-3" style="gap:14px;">
            ${[
              ['projects', 'Projects & Client Sites', 'View all onboarded client projects, Project Heads, workers, start dates & deadlines'],
              ['users', 'People & Staff Access', 'Create Staff, Employee & Client IDs with passwords & track Staff activity'],
              ['tracking', 'Activity Tracking Log', 'Audit logins, approvals, CMS changes, enquiry updates & shift clock-ins'],
              ['inbox', 'Mail & Leads Inbox', 'Review all client proposals, contact enquiries & job/subcontractor forms'],
              ['logos-media', 'Logos & All Images', 'Swap Navbar/Footer logos, Hero backgrounds, and every page banner'],
              ['danger', 'Danger Zone & Backup', 'Export/Import JSON backups, clear tracking logs, or reset website defaults']
            ].map(([id, title, desc]) => `
              <button type="button" class="bento-card" style="text-align:left;padding:20px;" data-admin-tab="${id}">
                <div style="font-weight:700;color:var(--w-navy);">${title}</div>
                <div style="font-size:0.84rem;color:var(--w-g500);line-height:1.45;">${desc}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Live Tracking</span>
              <h2 class="h5-body">Recent Activity Across Portals</h2>
            </div>
            <button type="button" class="btn-sm is-ghost" data-admin-tab="tracking">View Full Tracking Log</button>
          </div>
          <div class="cms-activity-list">
            ${recentLogs.map((log) => `
              <div class="cms-activity-row">
                <div class="cms-activity-meta">
                  <span class="status-badge is-${log.role === 'admin' ? 'active' : log.role === 'staff' ? 'new' : 'review'}">${esc(log.role)}</span>
                  <strong>${esc(log.action)}</strong>
                  <span style="font-size:0.78rem;color:var(--w-g500);">${esc(log.timestamp)}</span>
                </div>
                <div style="font-size:0.84rem;color:var(--w-g600);">${esc(log.actor)} — ${esc(log.details)}</div>
              </div>
            `).join('') || '<p class="body-r" style="color:var(--w-g500);">No tracked events yet.</p>'}
          </div>
        </div>
      `;
    }

    /* CENTRAL VISUAL LOGOS & ALL WEBSITE IMAGES HUB */
    if (tab === 'logos-media') {
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Brand Identity</span>
              <h2 class="h5-body">All Website Logos (Navbar, Footer, Login &amp; Watermarks)</h2>
              <p class="body-r" style="font-size:0.85rem;">Upload SVG or PNG logos directly — every location across the website updates automatically.</p>
            </div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Logos</button>
          </div>
          <div class="cms-media-grid">
            ${mediaHubCard('Circular Logo Icon', 'Navbar · Footer · Admin Sidebar', 'brand.logoMark', b.logoMark || 'assets/logos/windalls-mark-blue-white.svg', { isLogo: true, isDark: true })}
            ${mediaHubCard('Navbar White Wordmark', 'Top Floating Glass Navbar & Sidebar', 'brand.logoWordmarkWhite', b.logoWordmarkWhite || 'assets/logos/windalls-wordmark-white.svg', { isLogo: true, isDark: true })}
            ${mediaHubCard('Footer Primary Logo + Tagline', 'White Footer Brand Column', 'brand.logoPrimaryColor', b.logoPrimaryColor || 'assets/logos/windalls-primary-tagline-fullcolour.svg', { isLogo: true })}
            ${mediaHubCard('Portal White Logo + Tagline', 'Login / Register / Forgot Screens', 'brand.logoPrimaryWhite', b.logoPrimaryWhite || 'assets/logos/windalls-primary-tagline-white.svg', { isLogo: true, isDark: true })}
            ${mediaHubCard('Subtle Watermark Emblem', 'Metric Cards & Footer Corner', 'brand.logoWatermark', b.logoWatermark || 'assets/logos/windalls-mark-black.svg', { isLogo: true })}
            ${mediaHubCard('Mega Menu Featured Card Image', 'Top Menu Drawer · Left Card', 'brand.megaMenuImage', b.megaMenuImage || 'assets/images/cta-banner-bg.jpg')}
            ${mediaHubCard('Footer Australian Flag', 'Footer Acknowledgement Strip', 'brand.flagAustralia', b.flagAustralia || 'assets/images/flag-australia.png', { isLogo: true })}
            ${mediaHubCard('Footer Aboriginal Flag', 'Footer Acknowledgement Strip', 'brand.flagAboriginal', b.flagAboriginal || 'assets/images/flag-aboriginal.png', { isLogo: true })}
            ${mediaHubCard('Footer Acknowledgement Artwork', 'Footer Cultural Artwork Banner', 'brand.acknowledgementArtwork', b.acknowledgementArtwork || 'assets/images/acknowledgement-artwork.png')}
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Home Page Visuals</span>
              <h2 class="h5-body">Home Page Hero, Orbital Scroll, Services &amp; CTA Images</h2>
            </div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Images</button>
          </div>
          <div class="cms-media-grid">
            ${mediaHubCard('Home Hero Main Background', 'Home · Section 01 Hero', 'home.heroImage', h.heroImage)}
            ${mediaHubCard('Hero Frosted Glass Card Thumb', 'Home · Hero CTA Card', 'home.heroCardThumb', h.heroCardThumb)}
            ${mediaHubCard('Orbital Expanded Center Image', 'Home · Section 02 Scroll Showcase', 'home.orbitCenterImage', h.orbitCenterImage)}
            ${mediaHubCard('Quality & Responsibility Photo', 'Home · Section 07 Split Banner', 'home.qualityImage', h.qualityImage)}
            ${mediaHubCard('Footer Blue CTA Banner', 'All Pages · Top Blue Footer CTA', 'home.ctaImage', h.ctaImage)}
            ${(h.orbitCards || []).map((c, i) => mediaHubCard(`Orbital Floating Card 0${i + 1} (${c.tag})`, 'Home · Section 02 Orbit', `home.orbitCards.${i}.image`, c.image)).join('')}
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Inner Pages</span>
              <h2 class="h5-body">All Inner Page Heroes &amp; Feature Photos (Pages 02–10 + Login)</h2>
            </div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Page Images</button>
          </div>
          <div class="cms-media-grid">
            ${mediaHubCard('About Page Hero Banner', '02 · About Windalls', 'pageImages.aboutHero', pi.aboutHero || 'assets/images/hero-harbour-bg.jpg')}
            ${mediaHubCard('About "Who We Are" Photo', '02 · About Windalls', 'pageImages.aboutIntro', pi.aboutIntro || 'assets/images/service-commercial.jpg')}
            ${mediaHubCard('About Mission & Vision Art', '02 · About Windalls (Split Banner)', 'pageImages.aboutMissionVisionArt', pi.aboutMissionVisionArt || 'assets/images/about-mv-art.jpg')}
            ${mediaHubCard('About "Our Commitment" Photo', '02 · About Windalls', 'pageImages.aboutCommitment', pi.aboutCommitment || 'assets/images/service-facilities.jpg')}
            ${mediaHubCard('Services Page Hero Banner', '03 · Our Services', 'pageImages.servicesHero', pi.servicesHero || 'assets/images/service-commercial.jpg')}
            ${mediaHubCard('Industries Page Hero Banner', '04 · Industries We Serve', 'pageImages.industriesHero', pi.industriesHero || 'assets/images/service-facilities.jpg')}
            ${mediaHubCard('Our Approach Hero Banner', '05 · Our Approach', 'pageImages.approachHero', pi.approachHero || 'assets/images/service-specialist.jpg')}
            ${mediaHubCard('Quality & Compliance Hero', '06 · Quality & Compliance', 'pageImages.qualityHero', pi.qualityHero || 'assets/images/service-specialist.jpg')}
            ${mediaHubCard('Responsible Cleaning Photo', '06 · Quality & Compliance', 'pageImages.qualityResponsible', pi.qualityResponsible || 'assets/images/sector-healthcare.jpg')}
            ${mediaHubCard('Insights Page Hero Banner', '07 · Insights', 'pageImages.insightsHero', pi.insightsHero || 'assets/images/hero-calm-bg.jpg')}
            ${mediaHubCard('Careers Page Hero Banner', '08 · Careers & Partnerships', 'pageImages.careersHero', pi.careersHero || 'assets/images/service-commercial.jpg')}
            ${mediaHubCard('Request Proposal Hero Banner', '09 · Request a Proposal', 'pageImages.proposalHero', pi.proposalHero || 'assets/images/cta-banner-bg.jpg')}
            ${mediaHubCard('Contact Page Hero Banner', '10 · Contact Windalls', 'pageImages.contactHero', pi.contactHero || 'assets/images/hero-harbour-bg.jpg')}
            ${mediaHubCard('Login / Register Left Visual', 'Portal Auth Screens', 'pageImages.authHero', pi.authHero || 'assets/images/hero-bg.jpg')}
          </div>
        </div>

        ${floatingSaveBar('Logos & All Website Images')}
      `;
    }

    if (tab === 'brand') {
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Company Details</span>
              <h2 class="h5-body">Brand Identity, Contact &amp; Footer Locations</h2>
            </div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Changes</button>
          </div>
          <div class="form-grid">
            <div class="form-group"><label class="form-label">Company Name</label><input class="form-input" data-cms-path="brand.name" value="${esc(b.name)}" /></div>
            <div class="form-group"><label class="form-label">Tagline</label><input class="form-input" data-cms-path="brand.tagline" value="${esc(b.tagline)}" /></div>
            <div class="form-group"><label class="form-label">Business Email</label><input class="form-input" data-cms-path="brand.email" value="${esc(b.email)}" /></div>
            <div class="form-group"><label class="form-label">Phone Number</label><input class="form-input" data-cms-path="brand.phone" value="${esc(b.phone)}" /></div>
            <div class="form-group"><label class="form-label">Melbourne Headquarters</label><input class="form-input" data-cms-path="brand.melbourneHQ" value="${esc(b.melbourneHQ)}" /></div>
            <div class="form-group"><label class="form-label">Sydney Service Coverage</label><input class="form-input" data-cms-path="brand.sydneyOffice" value="${esc(b.sydneyOffice)}" /></div>
            <div class="form-group is-full"><label class="form-label">Melbourne Description</label><textarea class="form-textarea" style="min-height:76px;" data-cms-path="brand.melbourneDetail">${esc(b.melbourneDetail)}</textarea></div>
            <div class="form-group is-full"><label class="form-label">Sydney Description</label><textarea class="form-textarea" style="min-height:76px;" data-cms-path="brand.sydneyDetail">${esc(b.sydneyDetail)}</textarea></div>
            <div class="form-group"><label class="form-label">LinkedIn URL</label><input class="form-input" data-cms-path="brand.linkedinUrl" value="${esc(b.linkedinUrl)}" /></div>
            <div class="form-group"><label class="form-label">Instagram URL</label><input class="form-input" data-cms-path="brand.instagramUrl" value="${esc(b.instagramUrl)}" /></div>
            <div class="form-group"><label class="form-label">Facebook URL</label><input class="form-input" data-cms-path="brand.facebookUrl" value="${esc(b.facebookUrl || 'https://www.facebook.com')}" /></div>
            <div class="form-group"><label class="form-label">Footer Copyright Line</label><input class="form-input" data-cms-path="brand.copyright" value="${esc(b.copyright)}" /></div>
          </div>
        </div>
        ${floatingSaveBar('Brand & Contact Info')}
      `;
    }

    if (tab === 'home') {
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Section 01</span><h2 class="h5-body">Home Hero Banner</h2></div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Home Page</button>
          </div>
          <div class="form-grid">
            <div class="form-group is-full"><label class="form-label">Top Badge Text</label><input class="form-input" data-cms-path="home.heroBadge" value="${esc(h.heroBadge)}" /></div>
            <div class="form-group"><label class="form-label">Hero Main Title</label><input class="form-input" data-cms-path="home.heroTitle" value="${esc(h.heroTitle)}" /></div>
            <div class="form-group"><label class="form-label">Hero Sub-Headline</label><input class="form-input" data-cms-path="home.heroSubTitle" value="${esc(h.heroSubTitle)}" /></div>
            <div class="form-group is-full"><label class="form-label">Hero Description</label><textarea class="form-textarea" style="min-height:80px;" data-cms-path="home.heroDescription">${esc(h.heroDescription)}</textarea></div>
            <div class="form-group"><label class="form-label">Primary Glass Card CTA</label><input class="form-input" data-cms-path="home.heroPrimaryCta" value="${esc(h.heroPrimaryCta)}" /></div>
            <div class="form-group"><label class="form-label">Secondary Button CTA</label><input class="form-input" data-cms-path="home.heroSecondaryCta" value="${esc(h.heroSecondaryCta)}" /></div>
            ${imageFieldHtml('Hero Background Image', 'home.heroImage', h.heroImage)}
            ${imageFieldHtml('Hero Glass Card Thumbnail', 'home.heroCardThumb', h.heroCardThumb)}
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Section 02</span><h2 class="h5-body">Smooth Scroll Orbital Showcase (5 Floating Cards + Center Frame)</h2></div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Changes</button>
          </div>
          <div class="form-grid" style="margin-bottom:18px;">
            <div class="form-group"><label class="form-label">Giant Blue Headline (Use Enter for lines)</label><textarea class="form-textarea" style="min-height:92px;" data-cms-path="home.orbitHeadline">${esc(h.orbitHeadline)}</textarea></div>
            <div class="form-group"><label class="form-label">Expanded Center Card Title</label><input class="form-input" data-cms-path="home.orbitCenterTitle" value="${esc(h.orbitCenterTitle)}" /></div>
            <div class="form-group is-full"><label class="form-label">Expanded Center Card Copy</label><textarea class="form-textarea" style="min-height:76px;" data-cms-path="home.orbitCenterText">${esc(h.orbitCenterText)}</textarea></div>
            ${imageFieldHtml('Expanded Center Showcase Image', 'home.orbitCenterImage', h.orbitCenterImage)}
          </div>
          ${(h.orbitCards || []).map((card, i) => `
            <div class="cms-item-card">
              <div class="form-grid">
                <div class="form-group is-full"><label class="form-label">Orbital Card 0${i + 1} Label Tag</label><input class="form-input" data-cms-path="home.orbitCards.${i}.tag" value="${esc(card.tag)}" /></div>
                ${imageFieldHtml(`Orbital Card 0${i + 1} Photo`, `home.orbitCards.${i}.image`, card.image)}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Section 03</span><h2 class="h5-body">About, Why Windalls &amp; 3 Metric Cards</h2></div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Changes</button>
          </div>
          <div class="form-grid" style="margin-bottom:20px;">
            <div class="form-group"><label class="form-label">About Headline</label><input class="form-input" data-cms-path="home.aboutHeadline" value="${esc(h.aboutHeadline)}" /></div>
            <div class="form-group"><label class="form-label">Button Label</label><input class="form-input" data-cms-path="home.aboutButtonText" value="${esc(h.aboutButtonText)}" /></div>
            <div class="form-group is-full"><label class="form-label">About Intro Copy</label><textarea class="form-textarea" style="min-height:80px;" data-cms-path="home.aboutDescription">${esc(h.aboutDescription)}</textarea></div>
          </div>
          <div class="bento-3" style="gap:12px;margin-bottom:20px;">
            ${(h.metrics || []).map((m, i) => `
              <div class="cms-item-card" style="margin:0;">
                <div class="form-group" style="margin-bottom:8px;"><label class="form-label">Metric ${i + 1} Label</label><input class="form-input" data-cms-path="home.metrics.${i}.label" value="${esc(m.label)}" /></div>
                <div class="form-group" style="margin-bottom:8px;"><label class="form-label">Value</label><input class="form-input" data-cms-path="home.metrics.${i}.value" value="${esc(m.value)}" /></div>
                <div class="form-group"><label class="form-label">Subtitle</label><input class="form-input" data-cms-path="home.metrics.${i}.sub" value="${esc(m.sub)}" /></div>
              </div>
            `).join('')}
          </div>
          ${(h.whyPillars || []).map((p, i) => `
            <div class="cms-item-card">
              <div class="form-grid">
                <div class="form-group"><label class="form-label">Pillar ${p.num} Title</label><input class="form-input" data-cms-path="home.whyPillars.${i}.title" value="${esc(p.title)}" /></div>
                <div class="form-group"><label class="form-label">Description</label><input class="form-input" data-cms-path="home.whyPillars.${i}.description" value="${esc(p.description)}" /></div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Sections 04, 07 &amp; 09</span><h2 class="h5-body">Service Tabs, Quality Split &amp; Footer CTA Banner</h2></div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Changes</button>
          </div>
          ${(h.serviceTabs || []).map((t, i) => `
            <div class="cms-item-card">
              <div class="form-grid">
                <div class="form-group"><label class="form-label">Tab ${t.num} Title</label><input class="form-input" data-cms-path="home.serviceTabs.${i}.title" value="${esc(t.title)}" /></div>
                <div class="form-group"><label class="form-label">Image Badge</label><input class="form-input" data-cms-path="home.serviceTabs.${i}.badge" value="${esc(t.badge)}" /></div>
                <div class="form-group is-full"><label class="form-label">Description</label><textarea class="form-textarea" style="min-height:66px;" data-cms-path="home.serviceTabs.${i}.description">${esc(t.description)}</textarea></div>
                ${imageFieldHtml(`Service Tab ${t.num} Photo`, `home.serviceTabs.${i}.image`, t.image)}
              </div>
            </div>
          `).join('')}

          <div class="cms-item-card">
            <div class="form-grid">
              <div class="form-group is-full"><label class="form-label">Section 07 — Quality &amp; Responsibility Headline</label><input class="form-input" data-cms-path="home.qualityHeadline" value="${esc(h.qualityHeadline)}" /></div>
              ${imageFieldHtml('Quality & Responsibility Section Image', 'home.qualityImage', h.qualityImage)}
            </div>
          </div>

          <div class="cms-item-card">
            <div class="form-grid">
              <div class="form-group"><label class="form-label">Footer CTA Headline</label><input class="form-input" data-cms-path="home.ctaHeadline" value="${esc(h.ctaHeadline)}" /></div>
              <div class="form-group"><label class="form-label">CTA Description</label><input class="form-input" data-cms-path="home.ctaDescription" value="${esc(h.ctaDescription)}" /></div>
              ${imageFieldHtml('Footer Blue Banner Background', 'home.ctaImage', h.ctaImage)}
            </div>
          </div>
        </div>
        ${floatingSaveBar('01 · Home Page')}
      `;
    }

    if (tab === 'about') {
      const a = data.about;
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Page 02</span><h2 class="h5-body">About Windalls — Content &amp; Images</h2></div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save About Page</button>
          </div>
          <div class="form-grid">
            <div class="form-group is-full"><label class="form-label">Hero Headline</label><input class="form-input" data-cms-path="about.heroHeadline" value="${esc(a.heroHeadline)}" /></div>
            ${imageFieldHtml('About Hero Banner Image', 'pageImages.aboutHero', pi.aboutHero || 'assets/images/melbourne-sydney.jpg')}
            ${imageFieldHtml('"Who We Are" Section Photo', 'pageImages.aboutIntro', pi.aboutIntro || 'assets/images/service-commercial.jpg')}
            ${imageFieldHtml('"Our Commitment" Section Photo', 'pageImages.aboutCommitment', pi.aboutCommitment || 'assets/images/service-facilities.jpg')}
            <div class="form-group is-full"><label class="form-label">Mission Statement</label><textarea class="form-textarea" style="min-height:80px;" data-cms-path="about.mission">${esc(a.mission)}</textarea></div>
            <div class="form-group is-full"><label class="form-label">Vision Statement</label><textarea class="form-textarea" style="min-height:80px;" data-cms-path="about.vision">${esc(a.vision)}</textarea></div>
            <div class="form-group is-full"><label class="form-label">Our Story Title</label><input class="form-input" data-cms-path="about.storyTitle" value="${esc(a.storyTitle)}" /></div>
            <div class="form-group is-full"><label class="form-label">Our Commitment Text</label><textarea class="form-textarea" style="min-height:80px;" data-cms-path="about.commitmentText">${esc(a.commitmentText)}</textarea></div>
          </div>
          <h3 class="h6-body" style="margin:22px 0 12px;">Our 6 Core Values</h3>
          ${(a.values || []).map((v, i) => `
            <div class="cms-item-card">
              <div class="form-grid">
                <div class="form-group"><label class="form-label">Value 0${i + 1} Title</label><input class="form-input" data-cms-path="about.values.${i}.title" value="${esc(v.title)}" /></div>
                <div class="form-group"><label class="form-label">Description</label><input class="form-input" data-cms-path="about.values.${i}.desc" value="${esc(v.desc)}" /></div>
              </div>
            </div>
          `).join('')}
        </div>
        ${floatingSaveBar('02 · About Windalls')}
      `;
    }

    if (tab === 'services') {
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Page 03</span><h2 class="h5-body">Services Catalog &amp; Category Images</h2></div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Services</button>
          </div>
          <div class="form-grid" style="margin-bottom:20px;">
            <div class="form-group is-full"><label class="form-label">Page Headline</label><input class="form-input" data-cms-path="services.heroHeadline" value="${esc(data.services.heroHeadline)}" /></div>
            <div class="form-group is-full"><label class="form-label">Intro Paragraph</label><textarea class="form-textarea" style="min-height:72px;" data-cms-path="services.intro">${esc(data.services.intro)}</textarea></div>
            ${imageFieldHtml('Services Page Hero Banner', 'pageImages.servicesHero', pi.servicesHero || 'assets/images/service-commercial.jpg')}
          </div>
          ${(data.services.categories || []).map((cat, ci) => `
            <div class="cms-panel" style="background:#F8FAFD;">
              <div class="cms-panel-header">
                <h3 class="h6-body">${esc(cat.num)}. ${esc(cat.name)} (${cat.items.length} services)</h3>
                <button type="button" class="btn-sm is-ghost" data-add-service="${ci}">${icon('plus', 15)} Add Service</button>
              </div>
              <div class="form-grid" style="margin-bottom:16px;">
                <div class="form-group"><label class="form-label">Category Name</label><input class="form-input" data-cms-path="services.categories.${ci}.name" value="${esc(cat.name)}" /></div>
                <div class="form-group"><label class="form-label">Category Subtitle</label><input class="form-input" data-cms-path="services.categories.${ci}.subtitle" value="${esc(cat.subtitle)}" /></div>
                ${imageFieldHtml(`Category ${cat.num} Cover Photo`, `services.categories.${ci}.image`, cat.image)}
              </div>
              ${cat.items.map((item, ii) => `
                <div class="cms-item-card" style="background:var(--w-white);">
                  <div class="cms-item-header">
                    <span class="label-caps">${esc(cat.num)}.${ii + 1}</span>
                    <button type="button" class="btn-sm is-danger" data-del-service="${ci}:${ii}">${icon('trash', 14)} Remove</button>
                  </div>
                  <div class="form-grid">
                    <div class="form-group is-full"><label class="form-label">Service Title</label><input class="form-input" data-cms-path="services.categories.${ci}.items.${ii}.title" value="${esc(item.title)}" /></div>
                    <div class="form-group is-full"><label class="form-label">Description</label><textarea class="form-textarea" style="min-height:68px;" data-cms-path="services.categories.${ci}.items.${ii}.desc">${esc(item.desc)}</textarea></div>
                  </div>
                </div>
              `).join('')}
            </div>
          `).join('')}
        </div>
        ${floatingSaveBar('03 · Our Services')}
      `;
    }

    if (tab === 'industries') {
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Page 04</span><h2 class="h5-body">Industries We Serve (${(data.industries.items || []).length} Sectors + Cover Photos)</h2></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-sm is-ghost" id="cms-add-industry">${icon('plus', 15)} Add Industry</button>
              <button type="button" class="btn-sm is-blue" data-save-cms>Save Industries</button>
            </div>
          </div>
          <div class="form-grid" style="margin-bottom:18px;">
            ${imageFieldHtml('Industries Page Hero Banner', 'pageImages.industriesHero', pi.industriesHero || 'assets/images/sector-retail.jpg')}
          </div>
          ${(data.industries.items || []).map((ind, i) => {
            const defIndImg = ((global.WINDALLS_DEFAULT_DATA && global.WINDALLS_DEFAULT_DATA.industries && global.WINDALLS_DEFAULT_DATA.industries.items[i]) || {}).image || 'assets/images/service-commercial.jpg';
            return `
            <div class="cms-item-card">
              <div class="cms-item-header">
                <span class="card-num-badge">${esc(ind.num)} · ${esc(ind.name)}</span>
                <button type="button" class="btn-sm is-danger" data-del-industry="${i}">${icon('trash', 14)} Remove</button>
              </div>
              <div class="form-grid">
                <div class="form-group"><label class="form-label">Industry Name</label><input class="form-input" data-cms-path="industries.items.${i}.name" value="${esc(ind.name)}" /></div>
                <div class="form-group"><label class="form-label">Tagline</label><input class="form-input" data-cms-path="industries.items.${i}.tagline" value="${esc(ind.tagline)}" /></div>
                <div class="form-group is-full"><label class="form-label">Description</label><textarea class="form-textarea" style="min-height:66px;" data-cms-path="industries.items.${i}.desc">${esc(ind.desc)}</textarea></div>
                ${imageFieldHtml('Card Cover Image (Home & Industries Page)', `industries.items.${i}.image`, ind.image || defIndImg)}
              </div>
            </div>
          `; }).join('')}
        </div>
        ${floatingSaveBar('04 · Industries We Serve')}
      `;
    }

    if (tab === 'approach-quality') {
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Page 05</span><h2 class="h5-body">Our Approach (8 Service Delivery Stages &amp; Banner)</h2></div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Changes</button>
          </div>
          <div class="form-grid" style="margin-bottom:16px;">
            ${imageFieldHtml('Our Approach Hero Banner', 'pageImages.approachHero', pi.approachHero || 'assets/images/service-specialist.jpg')}
          </div>
          ${(data.approach.stages || []).map((st, i) => `
            <div class="cms-item-card">
              <div class="form-grid">
                <div class="form-group"><label class="form-label">Stage ${st.num} Title</label><input class="form-input" data-cms-path="approach.stages.${i}.title" value="${esc(st.title)}" /></div>
                <div class="form-group"><label class="form-label">Subtitle</label><input class="form-input" data-cms-path="approach.stages.${i}.subtitle" value="${esc(st.subtitle)}" /></div>
                <div class="form-group is-full"><label class="form-label">Description</label><textarea class="form-textarea" style="min-height:66px;" data-cms-path="approach.stages.${i}.desc">${esc(st.desc)}</textarea></div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Page 06</span><h2 class="h5-body">Quality &amp; Compliance Pillars &amp; Visuals</h2></div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Changes</button>
          </div>
          <div class="form-grid" style="margin-bottom:16px;">
            ${imageFieldHtml('Quality & Compliance Hero Banner', 'pageImages.qualityHero', pi.qualityHero || 'assets/images/service-specialist.jpg')}
            ${imageFieldHtml('Responsible Cleaning Feature Image', 'pageImages.qualityResponsible', pi.qualityResponsible || 'assets/images/sector-healthcare.jpg')}
          </div>
          ${(data.quality.pillars || []).map((p, i) => `
            <div class="cms-item-card">
              <div class="form-grid">
                <div class="form-group"><label class="form-label">Pillar ${p.num} Title</label><input class="form-input" data-cms-path="quality.pillars.${i}.title" value="${esc(p.title)}" /></div>
                <div class="form-group"><label class="form-label">Description</label><input class="form-input" data-cms-path="quality.pillars.${i}.desc" value="${esc(p.desc)}" /></div>
              </div>
            </div>
          `).join('')}
        </div>
        ${floatingSaveBar('05–06 · Approach & Quality')}
      `;
    }

    if (tab === 'insights') {
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Page 07 · Blog CMS</span>
              <h2 class="h5-body">Insights &amp; Newsroom Articles</h2>
              <p class="body-r" style="font-size:0.84rem;">Publish industry advice, hygiene guides, and company updates directly to Home &amp; Insights.</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-sm is-ghost" id="cms-add-insight">${icon('plus', 15)} New Article</button>
              <button type="button" class="btn-sm is-blue" data-save-cms>Save Articles</button>
            </div>
          </div>

          <div class="form-grid" style="margin-bottom:18px;">
            ${imageFieldHtml('Insights Page Hero Banner', 'pageImages.insightsHero', pi.insightsHero || 'assets/images/hero-calm-bg.jpg')}
          </div>

          ${(data.insights || []).map((art, i) => `
            <div class="cms-item-card">
              <div class="cms-item-header">
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                  <span class="status-badge ${art.published !== false ? 'is-published' : 'is-draft'}">${art.published !== false ? 'Published' : 'Draft'}</span>
                  <strong>${esc(art.title)}</strong>
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn-sm is-ghost" data-toggle-insight="${i}">${art.published !== false ? 'Unpublish' : 'Publish'}</button>
                  <button type="button" class="btn-sm is-danger" data-del-insight="${i}">${icon('trash', 14)}</button>
                </div>
              </div>
              <div class="form-grid">
                <div class="form-group"><label class="form-label">Article Title</label><input class="form-input" data-cms-path="insights.${i}.title" value="${esc(art.title)}" /></div>
                <div class="form-group"><label class="form-label">Category</label><input class="form-input" data-cms-path="insights.${i}.category" value="${esc(art.category)}" /></div>
                <div class="form-group"><label class="form-label">Date</label><input class="form-input" data-cms-path="insights.${i}.date" value="${esc(art.date)}" /></div>
                <div class="form-group"><label class="form-label">Author</label><input class="form-input" data-cms-path="insights.${i}.author" value="${esc(art.author)}" /></div>
                <div class="form-group is-full"><label class="form-label">Short Excerpt</label><textarea class="form-textarea" style="min-height:66px;" data-cms-path="insights.${i}.excerpt">${esc(art.excerpt)}</textarea></div>
                <div class="form-group is-full"><label class="form-label">Full Article Body (Separate paragraphs with blank lines; prefix subheadings with ### )</label><textarea class="form-textarea" style="min-height:130px;" data-insight-body="${i}">${esc(Array.isArray(art.body) ? art.body.join('\n\n') : art.body)}</textarea></div>
                ${imageFieldHtml('Article Cover Image', `insights.${i}.image`, art.image)}
              </div>
            </div>
          `).join('')}
        </div>
        ${floatingSaveBar('07 · Insights Blog')}
      `;
    }

    if (tab === 'careers') {
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Client Site Logos</span><h2 class="h5-body">Sites We Have Worked At (Home Marquee &amp; About Grid)</h2></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-sm is-ghost" id="cms-add-site">${icon('plus', 15)} Add Site Logo</button>
              <button type="button" class="btn-sm is-blue" data-save-cms>Save Sites</button>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:16px;">
            <label class="form-label">Section Disclaimer Subtitle</label>
            <input class="form-input" data-cms-path="home.sitesSubtitle" value="${esc(h.sitesSubtitle)}" />
          </div>
          <div class="bento-2" style="gap:14px;">
            ${(data.sitesWorkedAt || []).map((s, i) => `
              <div class="cms-item-card" style="margin:0;">
                <div class="cms-item-header">
                  <strong>${esc(s.name)}</strong>
                  <button type="button" class="btn-sm is-danger" data-del-site="${i}">${icon('trash', 14)}</button>
                </div>
                <div class="form-grid">
                  <div class="form-group"><label class="form-label">Site Name</label><input class="form-input" data-cms-path="sitesWorkedAt.${i}.name" value="${esc(s.name)}" /></div>
                  <div class="form-group"><label class="form-label">Sector</label><input class="form-input" data-cms-path="sitesWorkedAt.${i}.sector" value="${esc(s.sector)}" /></div>
                  ${imageFieldHtml('Brand Logo Image', `sitesWorkedAt.${i}.logo`, s.logo || '', { isLogo: true })}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div><span class="cms-section-badge">Page 08</span><h2 class="h5-body">Career Opportunities &amp; Hero Banner</h2></div>
            <button type="button" class="btn-sm is-blue" data-save-cms>Save Careers</button>
          </div>
          <div class="form-grid" style="margin-bottom:16px;">
            ${imageFieldHtml('Careers Page Hero Banner', 'pageImages.careersHero', pi.careersHero || 'assets/images/service-commercial.jpg')}
          </div>
          ${(data.careers.opportunities || []).map((op, i) => `
            <div class="cms-item-card">
              <div class="form-grid">
                <div class="form-group"><label class="form-label">Role Title</label><input class="form-input" data-cms-path="careers.opportunities.${i}.title" value="${esc(op.title)}" /></div>
                <div class="form-group"><label class="form-label">Description</label><input class="form-input" data-cms-path="careers.opportunities.${i}.desc" value="${esc(op.desc)}" /></div>
              </div>
            </div>
          `).join('')}
        </div>
        ${floatingSaveBar('08 · Careers & Sites Worked At')}
      `;
    }

    if (tab === 'projects' || tab === 'inbox') {
      return renderCommonOperationsTab(tab, data, { isOwner: true });
    }

    if (tab === 'users') {
      const activeAdmin = (data.users || []).find((u) => session && u.id === session.id && u.role === 'admin')
        || (data.users || []).find((u) => u.role === 'admin');
      const allUsers = data.users || [];
      const staffUsers = allUsers.filter((u) => u.role === 'staff');
      const empUsers = allUsers.filter((u) => u.role === 'employee');
      const clientUsers = allUsers.filter((u) => u.role === 'client');
      const pendingCount = allUsers.filter((u) => u.status === 'pending').length;
      const allLogs = data.activityLogs || [];
      const getUserLogs = (u) => allLogs.filter((l) =>
        (l.actorId && l.actorId === u.id) ||
        (l.actorCode && u.userCode && l.actorCode === u.userCode) ||
        (l.actor && u.name && l.actor === u.name && l.role === u.role)
      );

      const filteredUsers = allUsers.map((u, idx) => ({ u, idx })).filter(({ u }) => {
        if (activeUserRoleFilter === 'all') return true;
        if (activeUserRoleFilter === 'pending') return u.status === 'pending';
        if (activeUserRoleFilter === 'rejected') return u.status === 'rejected' || u.status === 'suspended';
        return u.role === activeUserRoleFilter;
      });

      const userFilterPills = [
        ['all', `All People (${allUsers.length})`],
        ['staff', `Staff (${staffUsers.length})`],
        ['employee', `Employees (${empUsers.length})`],
        ['client', `Clients (${clientUsers.length})`],
        ...(pendingCount > 0 ? [['pending', `Pending (${pendingCount})`]] : []),
        ['rejected', 'Inactive / Suspended']
      ];

      return `
        <div class="admin-stats-grid" style="margin-bottom:20px;">
          <div class="admin-stat-card">
            <span class="label-caps">Staff Members</span>
            <div class="admin-stat-val">${staffUsers.length}</div>
            <div style="font-size:0.78rem;color:var(--w-g500);margin-top:4px;">${staffUsers.filter((u) => u.status === 'active').length} active</div>
          </div>
          <div class="admin-stat-card">
            <span class="label-caps">Employees (Field)</span>
            <div class="admin-stat-val">${empUsers.length}</div>
            <div style="font-size:0.78rem;color:var(--w-g500);margin-top:4px;">${empUsers.filter((u) => u.status === 'active').length} active</div>
          </div>
          <div class="admin-stat-card">
            <span class="label-caps">Client Accounts</span>
            <div class="admin-stat-val">${clientUsers.length}</div>
            <div style="font-size:0.78rem;color:var(--w-g500);margin-top:4px;">${clientUsers.filter((u) => u.status === 'active').length} active</div>
          </div>
          <div class="admin-stat-card">
            <span class="label-caps">Total Portal Accounts</span>
            <div class="admin-stat-val">${allUsers.length}</div>
            <div style="font-size:0.78rem;color:var(--w-g500);margin-top:4px;">Direct Owner Access</div>
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Owner Control</span>
              <h2 class="h5-body">Create Staff, Employee or Client Access</h2>
              <p class="body-r" style="font-size:0.84rem;">Directly generate an active ID &amp; password for Staff, Employees, or Clients without any access request.</p>
            </div>
          </div>
          <form id="owner-create-user-form">
            <div class="cms-form-grid">
              <div class="form-group">
                <label class="form-label">Role Type *</label>
                <select name="role" id="owner-create-role" class="form-select">
                  <option value="staff">Staff (Website &amp; Mail Operations)</option>
                  <option value="employee">Employee (Field / Cleaning Worker)</option>
                  <option value="client">Client (Commercial Property Portal)</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Full Name *</label>
                <input type="text" name="name" class="form-input" required placeholder="e.g. Kavindu Perera" />
              </div>
              <div class="form-group">
                <label class="form-label">Login Email *</label>
                <input type="email" name="email" class="form-input" required placeholder="user@windalls.com.au" />
              </div>
              <div class="form-group">
                <label class="form-label">Phone / WhatsApp (Optional)</label>
                <input type="tel" name="phone" class="form-input" placeholder="04XX XXX XXX" />
              </div>
              <div class="form-group">
                <label class="form-label">User ID (Auto if blank)</label>
                <input type="text" name="userCode" class="form-input" placeholder="e.g. STF-102, EMP-202, CLI-302" />
              </div>
              <div class="form-group">
                <label class="form-label">Organisation / Team *</label>
                <input type="text" name="organisation" class="form-input" required placeholder="e.g. Melbourne Operations / Site Name" />
              </div>
              <div class="form-group is-full">
                <label class="form-label">Initial Password *</label>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <input type="text" name="password" id="owner-create-pw" class="form-input" style="flex:1;min-width:180px;" required minlength="6" placeholder="Click Generate or type 6+ chars" autocomplete="new-password" />
                  <button type="button" class="btn-sm is-ghost" id="owner-gen-user-pw">${icon('sparkles', 14)} Generate Password</button>
                </div>
              </div>
            </div>
            <div style="margin-top:16px;display:flex;justify-content:flex-end;">
              <button type="submit" class="btn-sm is-blue">${icon('plus', 15)} Create Account &amp; Share Access</button>
            </div>
          </form>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Staff Tracking</span>
              <h2 class="h5-body">Staff Directory &amp; Activity (${staffUsers.length})</h2>
              <p class="body-r" style="font-size:0.84rem;">See everyone on your Staff team, their last sign-in, login count, and tracked actions.</p>
            </div>
          </div>
          ${staffUsers.length ? `
            <div class="cms-table-wrap">
              <table class="cms-table">
                <thead><tr><th>Staff ID</th><th>Staff Member</th><th>Team</th><th>Last Sign In</th><th>Activity</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  ${staffUsers.map((u) => {
                    const uLogs = getUserLogs(u);
                    const latest = uLogs[0];
                    return `
                      <tr>
                        <td data-label="Staff ID"><span class="card-num-badge">${esc(u.userCode || u.id)}</span></td>
                        <td data-label="Staff Member">
                          <span class="cms-inbox-name-row">
                            <span class="cms-status-dot is-${u.status === 'active' ? 'completed' : u.status === 'suspended' ? 'archived' : 'new'}" aria-hidden="true"></span>
                            <strong>${esc(u.name)}</strong>
                          </span><br>
                          <span style="font-size:0.8rem;color:var(--w-blue);word-break:break-word;">${esc(u.email)}</span>
                        </td>
                        <td data-label="Team">${esc(u.organisation || 'Operations')}</td>
                        <td data-label="Last Sign In">
                          <strong>${esc(u.lastLogin || 'Not signed in')}</strong><br>
                          <span style="font-size:0.78rem;color:var(--w-g500);">${Number(u.loginCount) || 0} sign-ins</span>
                        </td>
                        <td data-label="Activity">
                          <strong>${uLogs.length} actions</strong>
                          ${latest ? `<br><span style="font-size:0.78rem;color:var(--w-g500);">${esc(latest.action)} · ${esc(latest.timestamp)}</span>` : ''}
                        </td>
                        <td data-label="Status"><span class="status-badge is-${esc(u.status === 'rejected' || u.status === 'suspended' ? 'draft' : u.status)}">${esc(u.status)}</span></td>
                        <td data-label="Actions">
                          <div class="cms-table-actions">
                            <button type="button" class="btn-sm is-blue" data-track-user="${esc(u.id)}">${icon('clock', 14)} Track</button>
                            <button type="button" class="btn-sm is-ghost" data-user-creds="${esc(u.id)}">${icon('lock', 14)} Access</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : '<p class="body-r" style="color:var(--w-g500);">No Staff members created yet. Use the form above with Role Type = <strong>Staff</strong>.</p>'}
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <h2 class="h5-body">All Portal People (${allUsers.length})</h2>
              <p class="body-r" style="font-size:0.84rem;">Manage Staff, Employees &amp; Clients, share ID/passwords, track activity, or suspend access.</p>
            </div>
          </div>
          <div class="filter-bar cms-user-filters" style="margin-bottom:18px;">
            ${userFilterPills.map(([key, label]) => `
              <button type="button" class="filter-pill ${activeUserRoleFilter === key ? 'is-active' : ''}" data-user-filter="${key}">${label}</button>
            `).join('')}
          </div>
          <div class="cms-table-wrap">
            <table class="cms-table">
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Last Sign In</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                ${filteredUsers.map(({ u, idx }) => `
                  <tr>
                    <td data-label="ID"><span class="card-num-badge">${esc(u.userCode || u.id)}</span></td>
                    <td data-label="Name">
                      <strong>${esc(u.name)}</strong>
                      <div style="font-size:0.78rem;color:var(--w-g500);">${esc(u.organisation || '—')}</div>
                    </td>
                    <td data-label="Email" style="word-break:break-word;">${esc(u.email)}${u.phone ? `<div style="font-size:0.78rem;color:var(--w-g500);">${esc(u.phone)}</div>` : ''}</td>
                    <td data-label="Role">
                      ${u.role === 'admin'
                        ? '<span class="status-badge is-active">Owner / Admin</span>'
                        : `<select class="form-select cms-role-select" data-change-role="${idx}" aria-label="Change role for ${esc(u.name)}">
                            <option value="staff" ${u.role === 'staff' ? 'selected' : ''}>Staff</option>
                            <option value="employee" ${u.role === 'employee' ? 'selected' : ''}>Employee</option>
                            <option value="client" ${u.role === 'client' ? 'selected' : ''}>Client</option>
                          </select>`}
                    </td>
                    <td data-label="Last Sign In">
                      <span style="font-size:0.82rem;">${esc(u.lastLogin || 'Never')}</span>
                      <div style="font-size:0.75rem;color:var(--w-g500);">${Number(u.loginCount) || 0} logins · ${getUserLogs(u).length} logs</div>
                    </td>
                    <td data-label="Status"><span class="status-badge is-${esc(u.status === 'rejected' || u.status === 'suspended' ? 'draft' : u.status)}">${esc(u.status)}</span></td>
                    <td data-label="Actions">
                      <div class="cms-table-actions">
                        ${u.role === 'admin' ? `<button type="button" class="btn-sm is-ghost" data-track-user="${esc(u.id)}">${icon('clock', 14)} Track</button>` : `
                          <button type="button" class="btn-sm is-blue" data-user-creds="${esc(u.id)}">${icon('lock', 14)} Access</button>
                          <button type="button" class="btn-sm is-ghost" data-track-user="${esc(u.id)}" aria-label="Track Activity">${icon('clock', 14)}</button>
                          ${u.status !== 'active' ? `<button type="button" class="btn-sm is-success" data-set-user-status="${idx}:active">Activate</button>` : `<button type="button" class="btn-sm is-ghost" data-set-user-status="${idx}:suspended">Suspend</button>`}
                          <button type="button" class="btn-sm is-danger" data-del-user="${idx}" aria-label="Delete">${icon('trash', 14)}</button>
                        `}
                      </div>
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="7" class="cms-td-empty" style="color:var(--w-g500);">No accounts match this filter.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        ${activeAdmin ? `
          <div class="cms-panel">
            <div class="cms-panel-header">
              <div>
                <h2 class="h5-body">Owner / Administrator Login Details</h2>
                <p class="body-r" style="font-size:0.84rem;">Update your dedicated Owner sign-in email and password (used at #/login).</p>
              </div>
              <span class="status-badge is-active">ID: ${esc(activeAdmin.userCode || 'ADM-001')}</span>
            </div>
            <form id="admin-creds-form" data-admin-user-id="${esc(activeAdmin.id)}">
              <div class="cms-form-grid">
                <div class="form-group">
                  <label class="form-label">Administrator Name</label>
                  <input type="text" name="name" class="form-input" required value="${esc(activeAdmin.name)}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Admin Login Email</label>
                  <input type="email" name="email" class="form-input" required value="${esc(activeAdmin.email)}" />
                </div>
                <div class="form-group">
                  <label class="form-label">New Password (leave blank to keep current)</label>
                  <input type="password" name="password" class="form-input" minlength="6" placeholder="Minimum 6 characters" autocomplete="new-password" />
                </div>
                <div class="form-group">
                  <label class="form-label">Confirm New Password</label>
                  <input type="password" name="confirmPassword" class="form-input" minlength="6" placeholder="Re-enter new password" autocomplete="new-password" />
                </div>
              </div>
              <div style="margin-top:16px;display:flex;justify-content:flex-end;">
                <button type="submit" class="btn-sm is-blue">Save Owner Login Details</button>
              </div>
            </form>
          </div>
        ` : ''}
        ${renderUserCredsModal(data)}
      `;
    }

    if (tab === 'tracking') {
      const logs = data.activityLogs || [];
      const allUsers = data.users || [];
      const staffMembers = allUsers.filter((u) => u.role === 'staff');
      const selectedUser = activeTrackingFilter.startsWith('user:')
        ? allUsers.find((u) => u.id === activeTrackingFilter.slice(5))
        : null;
      const filteredLogs = logs.filter((log) => {
        if (activeTrackingFilter === 'all') return true;
        if (selectedUser) {
          return (log.actorId && log.actorId === selectedUser.id) ||
            (log.actorCode && selectedUser.userCode && log.actorCode === selectedUser.userCode) ||
            (log.actor && selectedUser.name && log.actor === selectedUser.name && log.role === selectedUser.role);
        }
        return log.role === activeTrackingFilter;
      });
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Owner Audit Trail</span>
              <h2 class="h5-body">Live Portal &amp; Staff Activity Tracking (${filteredLogs.length})</h2>
              <p class="body-r" style="font-size:0.84rem;">Track sign-ins, mail handling, quotations, project edits, worker clock-ins, and CMS saves by role or person.</p>
            </div>
            <div style="min-width:210px;">
              <select class="form-select" id="tracking-user-select" aria-label="Filter by person">
                <option value="all" ${!selectedUser ? 'selected' : ''}>Filter by Specific Person (${allUsers.length})</option>
                ${staffMembers.length ? `<optgroup label="Staff Members (${staffMembers.length})">${staffMembers.map((u) => `<option value="user:${esc(u.id)}" ${selectedUser && selectedUser.id === u.id ? 'selected' : ''}>${esc(u.name)} (${esc(u.userCode || 'STF')})</option>`).join('')}</optgroup>` : ''}
                <optgroup label="All Portal Accounts">
                  ${allUsers.filter((u) => u.role !== 'staff').map((u) => `<option value="user:${esc(u.id)}" ${selectedUser && selectedUser.id === u.id ? 'selected' : ''}>${esc(u.name)} · ${esc(u.role)} (${esc(u.userCode || '')})</option>`).join('')}
                </optgroup>
              </select>
            </div>
          </div>
          <div class="filter-bar cms-user-filters" style="margin-bottom:16px;">
            ${[
              ['all', `All (${logs.length})`],
              ['staff', `Staff (${logs.filter((l) => l.role === 'staff').length})`],
              ['employee', `Employees (${logs.filter((l) => l.role === 'employee').length})`],
              ['client', `Clients (${logs.filter((l) => l.role === 'client').length})`],
              ['admin', `Owner (${logs.filter((l) => l.role === 'admin').length})`]
            ].map(([k, lbl]) => `
              <button type="button" class="filter-pill ${activeTrackingFilter === k ? 'is-active' : ''}" data-tracking-filter="${k}">${lbl}</button>
            `).join('')}
          </div>
          <div class="cms-table-wrap">
            <table class="cms-table">
              <thead><tr><th>Time</th><th>User / Actor</th><th>Role</th><th>Action</th><th>Details</th></tr></thead>
              <tbody>
                ${filteredLogs.map((log) => `
                  <tr>
                    <td data-label="Time" style="white-space:nowrap;">${esc(log.timestamp)}</td>
                    <td data-label="User / Actor"><strong>${esc(log.actor)}</strong>${log.actorCode ? `<div style="font-size:0.74rem;color:var(--w-g500);">${esc(log.actorCode)}</div>` : ''}</td>
                    <td data-label="Role"><span class="status-badge is-${log.role === 'admin' ? 'active' : log.role === 'staff' ? 'new' : 'review'}">${esc(log.role)}</span></td>
                    <td data-label="Action"><strong>${esc(log.action)}</strong></td>
                    <td data-label="Details" class="cms-td-notes">${esc(log.details)}</td>
                  </tr>
                `).join('') || '<tr><td colspan="5" class="cms-td-empty" style="color:var(--w-g500);">No matching activity recorded yet.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (tab === 'danger') {
      return `
        <div class="cms-panel cms-backup-panel cms-danger-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge" style="background:#FEE2E2;color:#B91C1C;">Restricted · Owner Only</span>
              <h2 class="h5-body">Danger Zone · Backup, Publish &amp; Restore</h2>
              <p class="body-r" style="font-size:0.84rem;">Only the Owner can export full JSON backups, restore data, clear tracking history, or reset website defaults. Hidden from Staff, Employees &amp; Clients.</p>
            </div>
          </div>
          <div class="cms-backup-actions">
            <button type="button" class="btn-sm is-blue" id="cms-export-btn-2">${icon('download', 15)} Download site-data.json</button>
            <label class="btn-sm is-ghost" style="cursor:pointer;">
              ${icon('upload', 15)} Import site-data.json
              <input type="file" accept="application/json" id="cms-import-input" style="display:none;" />
            </label>
            <button type="button" class="btn-sm is-ghost" id="cms-clear-logs-btn">${icon('clock', 15)} Clear Tracking Logs</button>
            <button type="button" class="btn-sm is-danger" id="cms-reset-btn">Reset All Content to Defaults</button>
          </div>
        </div>
      `;
    }

    return '';
  }

  function renderCommonOperationsTab(tab, data, opts) {
    const isOwner = !!(opts && opts.isOwner);
    const pd = data.portalData || {};
    const projects = pd.projects || [];
    const shifts = pd.employeeShifts || [];
    const checklists = pd.employeeChecklists || [];

    if (tab === 'projects') {
      const projBadgeClass = (st) => {
        const s = String(st || 'Active').toLowerCase();
        if (s === 'completed') return 'completed';
        if (s === 'planning') return 'review';
        return 'active';
      };
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Client &amp; Team Assignments</span>
              <h2 class="h5-body">Client Projects (${projects.length})</h2>
              <p class="body-r" style="font-size:0.84rem;">All onboarded client projects appear here for both Owner Admin &amp; Staff, and sync directly to each client&rsquo;s portal.</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-sm is-blue" id="cms-add-project">${icon('plus', 15)} Add Project</button>
            </div>
          </div>

          ${projects.length ? `
            <div class="cms-table-wrap">
              <table class="cms-table cms-inbox-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Client &amp; Contact</th>
                    <th>Dates &amp; Schedule</th>
                    <th>Supervisor &amp; Team</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  ${projects.map((pr, i) => `
                    <tr>
                      <td class="cms-inbox-primary" data-label="Project">
                        <strong>${esc(pr.name || 'Commercial Cleaning Project')}</strong>
                        <span class="cms-inbox-sub"><br><span class="card-num-badge" style="margin-top:4px;">${esc(pr.id || 'PRJ-' + (i + 1))}</span></span>
                      </td>
                      <td class="cms-inbox-extra" data-label="Client & Contact">
                        <strong>${esc(pr.clientName || 'Client')}</strong>
                        ${pr.clientEmail ? `<br><span style="color:var(--w-blue);font-size:0.8rem;word-break:break-word;">${esc(pr.clientEmail)}</span>` : ''}
                        ${pr.clientPhone ? `<br><span style="color:var(--w-g500);font-size:0.8rem;">${esc(pr.clientPhone)}</span>` : ''}
                      </td>
                      <td class="cms-inbox-extra" data-label="Dates & Schedule">
                        <span style="font-weight:600;">Start: ${esc(pr.startDate || 'TBA')}</span><br>
                        <span style="font-size:0.8rem;color:var(--w-g500);">End: ${esc(pr.deadline || 'Ongoing')}</span><br>
                        <span style="font-size:0.78rem;color:var(--w-g500);">${esc(pr.schedule || '')}</span>
                      </td>
                      <td class="cms-inbox-extra" data-label="Supervisor & Team">
                        <strong>${esc(pr.projectHead || 'Unassigned')}</strong>
                        ${pr.workersText ? `<br><span style="font-size:0.8rem;color:var(--w-g500);">${esc(pr.workersText)}</span>` : ''}
                      </td>
                      <td class="cms-inbox-extra" data-label="Status">
                        <span class="status-badge is-${projBadgeClass(pr.status)}">${esc(pr.status || 'Active')}</span>
                        <div style="font-size:0.76rem;color:var(--w-g500);margin-top:4px;">${esc(String(pr.progress ?? 0))}% done</div>
                      </td>
                      <td class="cms-inbox-action-cell" data-label="Action">
                        <div class="cms-table-actions">
                          <button type="button" class="btn-sm is-blue" data-view-project="${i}">${icon('eye', 14)} <span>View</span></button>
                          ${isOwner ? `<button type="button" class="btn-sm is-danger cms-inbox-del-btn" data-del-project="${i}" aria-label="Remove Project">${icon('trash', 14)}</button>` : ''}
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<p class="body-r" style="color:var(--w-g500);margin-bottom:4px;">No client projects yet. Use <strong>Complete &amp; Generate Credentials</strong> on any proposal/enquiry or click <strong>Add Project</strong> above.</p>'}
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Employee Workspace Sync</span>
              <h2 class="h5-body">Employee Shift Instructions &amp; Checklist (${shifts.length} shifts)</h2>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-sm is-ghost" id="cms-add-shift">${icon('plus', 15)} Add Shift</button>
              <button type="button" class="btn-sm is-blue" data-save-cms>Save Shifts</button>
            </div>
          </div>
          ${shifts.map((sh, i) => `
            <div class="cms-item-card">
              <div class="cms-item-header">
                <span class="card-num-badge">${esc(sh.site)}</span>
                ${isOwner ? `<button type="button" class="btn-sm is-danger" data-del-shift="${i}">${icon('trash', 14)}</button>` : ''}
              </div>
              <div class="form-grid">
                <div class="form-group"><label class="form-label">Site / Project Name</label><input class="form-input" data-cms-path="portalData.employeeShifts.${i}.site" value="${esc(sh.site)}" /></div>
                <div class="form-group"><label class="form-label">Date / Day</label><input class="form-input" data-cms-path="portalData.employeeShifts.${i}.date" value="${esc(sh.date)}" /></div>
                <div class="form-group"><label class="form-label">Shift Hours</label><input class="form-input" data-cms-path="portalData.employeeShifts.${i}.time" value="${esc(sh.time)}" /></div>
                <div class="form-group"><label class="form-label">Instructions</label><input class="form-input" data-cms-path="portalData.employeeShifts.${i}.instructions" value="${esc(sh.instructions)}" /></div>
              </div>
            </div>
          `).join('')}

          <div class="cms-panel-header" style="margin-top:20px;">
            <div><h3 class="h6-body">Site Cleaning Checklist Tasks (${checklists.length})</h3></div>
            <button type="button" class="btn-sm is-ghost" id="cms-add-chk">${icon('plus', 15)} Add Task</button>
          </div>
          ${checklists.map((chk, i) => `
            <div class="cms-item-card" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <input class="form-input" style="flex:1;min-width:200px;" data-cms-path="portalData.employeeChecklists.${i}.task" value="${esc(chk.task)}" />
              ${isOwner ? `<button type="button" class="btn-sm is-danger" data-del-chk="${i}" aria-label="Remove Task">${icon('trash', 14)}</button>` : ''}
            </div>
          `).join('')}
        </div>
        ${floatingSaveBar('Employee Shifts & Checklists')}
        ${renderProjectModal(data)}
      `;
    }

    if (tab === 'inbox') {
      const filterMatch = (item) => {
        if (activeInboxFilter === 'active') return item.status !== 'archived';
        if (activeInboxFilter === 'all') return true;
        return item.status === activeInboxFilter;
      };
      const filteredProposals = (data.proposals || []).map((p, i) => ({ item: p, idx: i })).filter(({ item }) => filterMatch(item));
      const filteredEnquiries = (data.enquiries || []).map((e, i) => ({ item: e, idx: i })).filter(({ item }) => filterMatch(item));
      const filteredApps = (data.applications || []).map((a, i) => ({ item: a, idx: i })).filter(({ item }) => filterMatch(item));
      const archivedTotal = [...(data.proposals || []), ...(data.enquiries || []), ...(data.applications || [])].filter((x) => x.status === 'archived').length;
      const renderInboxNameWithDot = (entry) => {
        const st = (entry && entry.status) || 'new';
        return `<span class="cms-inbox-name-row"><span class="cms-status-dot is-${esc(st)}" title="${esc(st)}" aria-hidden="true"></span><strong>${esc((entry && entry.name) || '')}</strong></span>`;
      };

      return `
        <div class="cms-panel" style="padding:14px 18px;margin-bottom:16px;">
          <div class="filter-bar cms-user-filters" style="margin-bottom:0;">
            ${[
              ['active', 'Active Inbox'],
              ['new', 'New'],
              ['review', 'In Review'],
              ['completed', 'Completed'],
              ['archived', `Archived (${archivedTotal})`],
              ['all', 'All']
            ].map(([fKey, fLabel]) => `
              <button type="button" class="filter-pill ${activeInboxFilter === fKey ? 'is-active' : ''}" data-inbox-filter="${fKey}">${fLabel}</button>
            `).join('')}
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header"><h2 class="h5-body">Proposal &amp; Site Inspection Requests (${filteredProposals.length})</h2></div>
          <div class="cms-table-wrap">
            <table class="cms-table cms-inbox-table">
              <thead><tr><th>Date</th><th>Client / Facility</th><th>Service &amp; Location</th><th>Notes</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${filteredProposals.map(({ item: p, idx: i }) => `
                  <tr>
                    <td class="cms-inbox-extra" data-label="Date">${esc(p.date)}</td>
                    <td class="cms-inbox-primary" data-label="Client / Facility">${renderInboxNameWithDot(p)}<span class="cms-inbox-sub"><br><span style="color:var(--w-g500);">${esc(p.company)}</span><br><a href="mailto:${esc(p.email)}" style="color:var(--w-blue);word-break:break-word;">${esc(p.email)}</a><br>${esc(p.phone)}</span></td>
                    <td class="cms-inbox-extra" data-label="Service & Location"><strong>${esc(p.serviceType)}</strong><br>${esc(p.facilityType)}<br><span style="color:var(--w-g500);">${esc(p.location)}</span></td>
                    <td class="cms-inbox-extra cms-td-notes" data-label="Notes">${esc(p.notes)}</td>
                    <td class="cms-inbox-extra" data-label="Status"><span class="status-badge is-${esc(p.status)}">${esc(p.status)}</span>${p.quote && p.quote.amount ? `<div style="margin-top:4px;font-size:0.72rem;color:var(--w-blue);font-weight:600;">${p.quote.sentAt ? 'Quoted' : 'Quote Draft'}: ${esc(p.quote.amount)}</div>` : ''}</td>
                    <td class="cms-inbox-action-cell" data-label="Action">
                      <div class="cms-table-actions">
                        <button type="button" class="btn-sm is-blue" data-view-inbox="proposals:${i}">${icon('eye', 14)} <span>View</span></button>
                        <select class="form-select cms-status-select" data-select-status="proposals:${i}" aria-label="Status">
                          ${[['new','New'],['review','In Review'],['completed','Completed'],['archived','Archived']].map(([sv, sl]) => `<option value="${sv}" ${p.status === sv ? 'selected' : ''}>${sl}</option>`).join('')}
                        </select>
                        ${isOwner ? `<button type="button" class="btn-sm is-danger cms-inbox-del-btn" data-del-inbox="proposals:${i}" aria-label="Delete">${icon('trash', 14)}</button>` : ''}
                      </div>
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="6" class="cms-td-empty" style="color:var(--w-g500);">No matching proposal requests.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header"><h2 class="h5-body">Contact &amp; Mail Enquiries (${filteredEnquiries.length})</h2></div>
          <div class="cms-table-wrap">
            <table class="cms-table cms-inbox-table">
              <thead><tr><th>Date</th><th>Sender</th><th>Category &amp; Subject</th><th>Message</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${filteredEnquiries.map(({ item: e, idx: i }) => `
                  <tr>
                    <td class="cms-inbox-extra" data-label="Date">${esc(e.date)}</td>
                    <td class="cms-inbox-primary" data-label="Sender">${renderInboxNameWithDot(e)}<span class="cms-inbox-sub"><br>${esc(e.company)}<br><a href="mailto:${esc(e.email)}" style="color:var(--w-blue);word-break:break-word;">${esc(e.email)}</a></span></td>
                    <td class="cms-inbox-extra" data-label="Category & Subject"><strong>${esc(e.subject)}</strong><br><span style="color:var(--w-g500);">${esc(e.category)}</span></td>
                    <td class="cms-inbox-extra cms-td-notes" data-label="Message">${esc(e.message)}</td>
                    <td class="cms-inbox-extra" data-label="Status"><span class="status-badge is-${esc(e.status)}">${esc(e.status)}</span></td>
                    <td class="cms-inbox-action-cell" data-label="Action">
                      <div class="cms-table-actions">
                        <button type="button" class="btn-sm is-blue" data-view-inbox="enquiries:${i}">${icon('eye', 14)} <span>View</span></button>
                        <select class="form-select cms-status-select" data-select-status="enquiries:${i}" aria-label="Status">
                          ${[['new','New'],['review','In Review'],['completed','Completed'],['archived','Archived']].map(([sv, sl]) => `<option value="${sv}" ${e.status === sv ? 'selected' : ''}>${sl}</option>`).join('')}
                        </select>
                        ${isOwner ? `<button type="button" class="btn-sm is-danger cms-inbox-del-btn" data-del-inbox="enquiries:${i}" aria-label="Delete">${icon('trash', 14)}</button>` : ''}
                      </div>
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="6" class="cms-td-empty" style="color:var(--w-g500);">No matching enquiries.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div class="cms-panel">
          <div class="cms-panel-header"><h2 class="h5-body">Careers, Subcontractors &amp; Partnerships (${filteredApps.length})</h2></div>
          <div class="cms-table-wrap">
            <table class="cms-table cms-inbox-table">
              <thead><tr><th>Date</th><th>Type</th><th>Applicant / Business</th><th>Details</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${filteredApps.map(({ item: a, idx: i }) => `
                  <tr>
                    <td class="cms-inbox-extra" data-label="Date">${esc(a.date)}</td>
                    <td class="cms-inbox-extra" data-label="Type"><span class="card-num-badge">${esc(a.type)}</span></td>
                    <td class="cms-inbox-primary" data-label="Applicant / Business">${renderInboxNameWithDot(a)}<span class="cms-inbox-sub"><br><span style="word-break:break-word;">${esc(a.email)}</span><br>${esc(a.location)}</span></td>
                    <td class="cms-inbox-extra cms-td-notes" data-label="Details">${esc(a.details)}</td>
                    <td class="cms-inbox-extra" data-label="Status"><span class="status-badge is-${esc(a.status)}">${esc(a.status)}</span></td>
                    <td class="cms-inbox-action-cell" data-label="Action">
                      <div class="cms-table-actions">
                        <button type="button" class="btn-sm is-blue" data-view-inbox="applications:${i}">${icon('eye', 14)} <span>View</span></button>
                        <select class="form-select cms-status-select" data-select-status="applications:${i}" aria-label="Status">
                          ${[['new','New'],['review','In Review'],['completed','Completed'],['archived','Archived']].map(([sv, sl]) => `<option value="${sv}" ${a.status === sv ? 'selected' : ''}>${sl}</option>`).join('')}
                        </select>
                        ${isOwner ? `<button type="button" class="btn-sm is-danger cms-inbox-del-btn" data-del-inbox="applications:${i}" aria-label="Delete">${icon('trash', 14)}</button>` : ''}
                      </div>
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="6" class="cms-td-empty" style="color:var(--w-g500);">No matching applications.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
        ${renderInboxModal(data, { isOwner })}
      `;
    }
    return '';
  }

  function renderUserCredsModal(data) {
    if (!activeUserCredsModalId) return '';
    const u = (data.users || []).find((x) => x.id === activeUserCredsModalId);
    if (!u) {
      activeUserCredsModalId = null;
      return '';
    }
    const roleLabel = u.role === 'staff' ? 'Staff Operations' : u.role === 'employee' ? 'Employee Portal' : 'Client Portal';
    const loginUrl = (typeof location !== 'undefined' && location.origin && location.protocol.startsWith('http'))
      ? `${location.origin}/#/login`
      : 'https://windalls.com.au/#/login';
    const shareText = [
      `Hi ${u.name || 'Team Member'},`,
      '',
      `Your Windalls ${roleLabel} account is active. You can sign in using your Email or User ID below:`,
      '',
      `• Portal Link: ${loginUrl}`,
      `• User ID: ${u.userCode || u.id}`,
      `• Email: ${u.email}`,
      `• Password: ${u.password}`,
      u.organisation ? `• Team / Organisation: ${u.organisation}` : null,
      '',
      `Kind regards,`,
      `Windalls Operations`
    ].filter((l) => l !== null).join('\n');

    return `
      <div class="cms-modal-backdrop" id="cms-user-creds-modal" role="dialog" aria-modal="true" aria-labelledby="cms-user-creds-title">
        <div class="cms-modal-card">
          <div class="cms-modal-header">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <span class="cms-section-badge" style="margin:0;">${esc(roleLabel)}</span>
                <span class="status-badge is-${u.status === 'active' ? 'completed' : 'draft'}">${esc(u.status)}</span>
              </div>
              <h3 id="cms-user-creds-title" class="h5-body" style="color:var(--w-navy);word-break:break-word;">${esc(u.name)} &middot; ${esc(u.userCode || u.id)}</h3>
            </div>
            <button type="button" class="cms-modal-close" id="cms-user-creds-close-x" aria-label="Close popup">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="cms-modal-body">
            <section class="cms-modal-section is-share">
              <div class="cms-modal-sec-head">
                <div>
                  <span class="cms-sec-pill is-green">Portal Access Credentials</span>
                  <h4 class="h6-body cms-modal-sec-title">Login ID, Email &amp; Password</h4>
                </div>
                <button type="button" class="btn-sm is-ghost" id="cms-user-regen-pw">${icon('sparkles', 14)} New Password</button>
              </div>
              <div class="cms-creds-grid" style="margin-bottom:12px;">
                <div><span class="label-caps">Portal Link</span><strong>${esc(loginUrl)}</strong></div>
                <div><span class="label-caps">User ID</span><strong>${esc(u.userCode || u.id)}</strong></div>
                <div><span class="label-caps">Email</span><strong>${esc(u.email)}</strong></div>
                <div><span class="label-caps">Password</span><strong>${esc(u.password)}</strong></div>
                <div><span class="label-caps">Last Sign In</span><strong>${esc(u.lastLogin || 'Not signed in yet')}</strong></div>
                <div><span class="label-caps">Total Logins</span><strong>${Number(u.loginCount) || 0}</strong></div>
              </div>
              <div class="form-group" style="margin-bottom:10px;">
                <label class="form-label">Phone / WhatsApp (Optional for 1-click WhatsApp)</label>
                <input type="tel" id="cms-user-creds-phone" class="form-input" value="${esc(u.phone || '')}" placeholder="04XX XXX XXX" />
              </div>
              <textarea id="cms-user-welcome-box" class="form-textarea cms-welcome-text" readonly>${esc(shareText)}</textarea>
              <div class="cms-share-heading">Share Access Details</div>
              <div class="cms-action-bar-3">
                <button type="button" class="btn-sm is-success" id="cms-user-send-wa">${icon('chat', 14)} <span>Send WhatsApp</span></button>
                <button type="button" class="btn-sm is-blue" id="cms-user-send-email">${icon('mail', 14)} <span>Send Email</span></button>
                <button type="button" class="btn-sm is-ghost" id="cms-user-copy-creds">${icon('check', 14)} <span>Copy Text</span></button>
              </div>
            </section>
          </div>

          <div class="cms-modal-footer">
            <div class="cms-modal-footer-left">
              <button type="button" class="btn-sm is-ghost" data-track-user="${esc(u.id)}">${icon('clock', 14)} <span>View Activity Log</span></button>
            </div>
            <div class="cms-modal-footer-right">
              <button type="button" class="btn-sm is-ghost" id="cms-user-creds-close-btn">Close</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderProjectModal(data) {
    if (activeProjectModalIdx === null) return '';
    const projects = (data.portalData && data.portalData.projects) || [];
    const pr = projects[activeProjectModalIdx];
    if (!pr) {
      activeProjectModalIdx = null;
      return '';
    }
    const badgeClass = pr.status === 'Completed' ? 'completed' : pr.status === 'Planning' ? 'review' : 'active';
    return `
      <div class="cms-modal-backdrop" id="cms-project-modal" role="dialog" aria-modal="true" aria-labelledby="cms-proj-modal-title">
        <div class="cms-modal-card">
          <div class="cms-modal-header">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <span class="cms-section-badge" style="margin:0;">${esc(pr.id || 'PRJ')}</span>
                <span class="status-badge is-${badgeClass}">${esc(pr.status || 'Active')}</span>
              </div>
              <h3 id="cms-proj-modal-title" class="h5-body" style="color:var(--w-navy);word-break:break-word;">${esc(pr.name || 'Commercial Cleaning Project')}</h3>
            </div>
            <button type="button" class="cms-modal-close" id="cms-proj-modal-close-x" aria-label="Close popup">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="cms-modal-body">
            <section class="cms-modal-section is-customer">
              <div class="cms-modal-sec-head">
                <div>
                  <span class="cms-sec-pill">01 &middot; Project &amp; Client</span>
                  <h4 class="h6-body cms-modal-sec-title">Site &amp; Client Details</h4>
                </div>
              </div>
              <div class="cms-form-grid" style="gap:10px;">
                <div class="form-group is-full">
                  <label class="form-label">Project Title / Site</label>
                  <input type="text" id="proj-modal-name" class="form-input" value="${esc(pr.name || '')}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Client / Company Name</label>
                  <input type="text" id="proj-modal-client-name" class="form-input" value="${esc(pr.clientName || '')}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Client Login Email</label>
                  <input type="email" id="proj-modal-client-email" class="form-input" value="${esc(pr.clientEmail || '')}" />
                </div>
                <div class="form-group is-full">
                  <label class="form-label">Client Phone</label>
                  <input type="tel" id="proj-modal-client-phone" class="form-input" value="${esc(pr.clientPhone || '')}" />
                </div>
              </div>
            </section>

            <section class="cms-modal-section is-project">
              <div class="cms-modal-sec-head">
                <div>
                  <span class="cms-sec-pill is-blue">02 &middot; Team, Schedule &amp; Scope</span>
                  <h4 class="h6-body cms-modal-sec-title">Operations &amp; Portal Sync</h4>
                </div>
              </div>
              <div class="cms-form-grid" style="gap:10px;">
                <div class="form-group">
                  <label class="form-label">Project Head / Supervisor</label>
                  <input type="text" id="proj-modal-head" class="form-input" value="${esc(pr.projectHead || '')}" placeholder="Supervisor name" />
                </div>
                <div class="form-group">
                  <label class="form-label">Supervisor Phone</label>
                  <input type="tel" id="proj-modal-head-phone" class="form-input" value="${esc(pr.projectHeadPhone || '')}" placeholder="04XX XXX XXX" />
                </div>
                <div class="form-group">
                  <label class="form-label">Start Date</label>
                  <input type="date" id="proj-modal-start" class="form-input" value="${esc(pr.startDate || '')}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Deadline / Renewal Date</label>
                  <input type="date" id="proj-modal-deadline" class="form-input" value="${esc(pr.deadline || '')}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Project Status</label>
                  <select id="proj-modal-status" class="form-select">
                    ${['Planning', 'Active', 'In Progress', 'On Track', 'Completed'].map((st) => `<option value="${st}" ${pr.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Completion Progress (%)</label>
                  <input type="number" min="0" max="100" id="proj-modal-progress" class="form-input" value="${esc(String(pr.progress ?? 50))}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Cleaning Schedule</label>
                  <input type="text" id="proj-modal-schedule" class="form-input" value="${esc(pr.schedule || '')}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Latest Inspection Score</label>
                  <input type="text" id="proj-modal-inspection" class="form-input" value="${esc(pr.inspectionScore || '')}" />
                </div>
                <div class="form-group is-full">
                  <label class="form-label">Assigned Workers (Comma-separated names &amp; roles)</label>
                  <input type="text" id="proj-modal-workers" class="form-input" value="${esc(pr.workersText || '')}" />
                </div>
                <div class="form-group is-full">
                  <label class="form-label">Assigned Employee Emails (links to Employee Portal)</label>
                  <input type="text" id="proj-modal-worker-emails" class="form-input" value="${esc(pr.workerEmails || '')}" />
                </div>
                <div class="form-group is-full">
                  <label class="form-label">Project Scope &amp; Deliverables</label>
                  <textarea id="proj-modal-scope" class="form-textarea" style="min-height:76px;">${esc(pr.scope || '')}</textarea>
                </div>
              </div>
            </section>
          </div>

          <div class="cms-modal-footer">
            <div class="cms-modal-footer-left">
              <button type="button" class="btn-sm is-blue" id="cms-proj-modal-save">${icon('check', 15)} <span>Save Project</span></button>
            </div>
            <div class="cms-modal-footer-right">
              <button type="button" class="btn-sm is-ghost" id="cms-proj-modal-close-btn">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function formatQuoteAmountDisplay(amount, basis, gst) {
    const clean = String(amount || '').trim();
    if (!clean) return 'To be confirmed upon inspection';
    const withDollar = /^\$/.test(clean) ? clean : `$${clean}`;
    return [withDollar, basis, gst].filter(Boolean).join(' ');
  }

  function buildQuotationMessage(item, quote, data) {
    const brandEmail = (data && data.brand && data.brand.email) || 'service@windalls.com.au';
    const feeLine = formatQuoteAmountDisplay(quote.amount, quote.basis, quote.gst);
    const scopeText = (quote.scope || '').trim() || [
      item.serviceType || 'Commercial Cleaning Service',
      item.facilityType ? `(${item.facilityType})` : '',
      item.frequency ? `· Frequency: ${item.frequency}` : ''
    ].filter(Boolean).join(' ');
    return [
      `Hi ${item.name || 'Valued Client'},`,
      '',
      `Thank you for your enquiry with Windalls. Please find our tailored service quotation below:`,
      '',
      `QUOTATION SUMMARY`,
      `• Quote Ref: ${quote.ref || 'QT-' + new Date().getFullYear()}`,
      item.company ? `• Organisation: ${item.company}` : null,
      item.location ? `• Location: ${item.location}` : null,
      item.facilityType ? `• Facility Type: ${item.facilityType}` : null,
      `• Service: ${item.serviceType || 'Commercial Cleaning'}`,
      `• Frequency: ${item.frequency || 'As agreed'}`,
      quote.inspectionDate ? `• Site Inspection: ${quote.inspectionDate}` : null,
      `• Quoted Fee: ${feeLine}`,
      quote.validUntil ? `• Valid Until: ${quote.validUntil}` : null,
      '',
      `SCOPE & INCLUSIONS`,
      scopeText,
      '',
      `NEXT STEPS`,
      `Please reply to this message or email ${brandEmail} to confirm if you would like to proceed. Once accepted, we will schedule your start date and send your Client Portal access.`,
      '',
      `Kind regards,`,
      `Windalls Operations Team`
    ].filter((l) => l !== null).join('\n');
  }

  function buildQuotationDetailsPayload(item, quote) {
    const q = quote || {};
    return {
      ref: q.ref || `QT-${new Date().getFullYear()}`,
      amount: q.amount || '',
      basis: q.basis || 'Per Month (Ongoing)',
      gst: q.gst || '+ GST',
      inspectionDate: q.inspectionDate || '',
      validUntil: q.validUntil || '',
      scope: q.scope || '',
      company: item.company || '',
      location: item.location || '',
      facilityType: item.facilityType || '',
      serviceType: item.serviceType || 'Commercial Cleaning',
      frequency: item.frequency || 'As agreed'
    };
  }

  function buildQuotationTemplatePreviewHtml(item, quote, data) {
    const b = (data && data.brand) || {};
    const q = quote || {};
    const feeLine = formatQuoteAmountDisplay(q.amount, q.basis, q.gst);
    const ref = q.ref || `QT-${new Date().getFullYear()}`;
    const issuedDate = q.savedAt || new Date().toISOString().slice(0, 10);
    const logoMark = b.logoMark || 'assets/logos/windalls-mark-blue-white.svg';
    const wordmark = b.logoWordmarkWhite || 'assets/logos/windalls-wordmark-white.svg';
    const scopeText = (q.scope || '').trim() || [
      item.serviceType || 'Commercial Cleaning Service',
      item.facilityType ? `for ${item.facilityType}` : '',
      item.frequency ? `(${item.frequency})` : ''
    ].filter(Boolean).join(' ');

    const metaPairs = [
      ['Prepared For', item.name || 'Valued Client'],
      item.company ? ['Organisation', item.company] : null,
      item.location ? ['Site Location', item.location] : null,
      item.facilityType ? ['Facility Type', item.facilityType] : null,
      ['Service Category', item.serviceType || 'Commercial Cleaning'],
      ['Cleaning Frequency', item.frequency || 'As agreed'],
      q.inspectionDate ? ['Site Inspection', q.inspectionDate] : null,
      q.validUntil ? ['Valid Until', q.validUntil] : null
    ].filter(Boolean);

    return `
      <div class="wquote-sheet">
        <div class="wquote-top-bar"></div>
        <div class="wquote-head">
          <div class="wquote-brand">
            <img class="wquote-logo-mark" src="${esc(logoMark)}" alt="Windalls" />
            <div>
              <img class="wquote-logo-wordmark" src="${esc(wordmark)}" alt="${esc(b.name || 'Windalls')}" />
              <div class="wquote-tagline">${esc(b.tagline || 'A Fresh Way Forward.')} &middot; ${esc(b.subtitle || 'Commercial Cleaning & Facilities Management')}</div>
            </div>
          </div>
          <div class="wquote-head-meta">
            <span class="wquote-doc-badge">Official Quotation</span>
            <div class="wquote-ref">${esc(ref)}</div>
            <div class="wquote-date">Issued: ${esc(issuedDate)}</div>
          </div>
        </div>

        <div class="wquote-body">
          <div class="wquote-invest-box">
            <div>
              <div class="wquote-invest-label">Quoted Service Investment (AUD)</div>
              <div class="wquote-invest-price">${esc(feeLine)}</div>
            </div>
            ${q.validUntil ? `<div class="wquote-valid-pill">Valid Until ${esc(q.validUntil)}</div>` : ''}
          </div>

          <div class="wquote-meta-grid">
            ${metaPairs.map(([label, val]) => `
              <div class="wquote-meta-cell">
                <span>${esc(label)}</span>
                <strong>${esc(val)}</strong>
              </div>
            `).join('')}
          </div>

          <div class="wquote-scope-card">
            <div class="wquote-sec-title">Scope of Works &amp; Commercial Terms</div>
            <div class="wquote-scope-text">${esc(scopeText)}</div>
          </div>

          <div class="wquote-standards">
            <div class="wquote-sec-title" style="color:var(--w-blue);margin-bottom:6px;">Windalls Quality &amp; Compliance Standards</div>
            <div class="wquote-standards-grid">
              <span>&#10003; Industry heritage since 2017</span>
              <span>&#10003; Site-specific cleaning specifications</span>
              <span>&#10003; WHS, SWMS &amp; SDS compliant</span>
              <span>&#10003; Active oversight &amp; Client Portal</span>
            </div>
          </div>
        </div>

        <div class="wquote-foot">
          <div><strong>${esc(b.name || 'Windalls')}</strong> &middot; Melbourne HQ (Hawthorn, VIC) &amp; Sydney, NSW</div>
          <div>${esc(b.email || 'service@windalls.com.au')} &middot; ${esc(b.domain || 'www.windalls.com.au')}</div>
        </div>
      </div>
    `;
  }

  function openQuotationPrintWindow(item, quote, data) {
    const b = (data && data.brand) || {};
    const q = quote || {};
    const ref = q.ref || `QT-${new Date().getFullYear()}`;
    const issuedDate = q.savedAt || new Date().toISOString().slice(0, 10);
    const feeLine = formatQuoteAmountDisplay(q.amount, q.basis, q.gst);
    const resolveAsset = (p) => {
      try {
        return location.protocol.startsWith('http') ? new URL(p, location.href).href : p;
      } catch (e) {
        return p;
      }
    };
    const logoMarkUrl = resolveAsset(b.logoMark || 'assets/logos/windalls-mark-blue-white.svg');
    const wordmarkUrl = resolveAsset(b.logoWordmarkWhite || 'assets/logos/windalls-wordmark-white.svg');
    const scopeText = (q.scope || '').trim() || [
      item.serviceType || 'Commercial Cleaning Service',
      item.facilityType ? `for ${item.facilityType}` : '',
      item.frequency ? `(${item.frequency})` : ''
    ].filter(Boolean).join(' ');
    const metaPairs = [
      ['Prepared For', item.name || 'Valued Client'],
      item.company ? ['Organisation', item.company] : null,
      item.email ? ['Client Email', item.email] : null,
      item.phone ? ['Client Phone', item.phone] : null,
      item.location ? ['Site Location', item.location] : null,
      item.facilityType ? ['Facility Type', item.facilityType] : null,
      ['Service Category', item.serviceType || 'Commercial Cleaning'],
      ['Cleaning Frequency', item.frequency || 'As agreed'],
      q.inspectionDate ? ['Site Inspection', q.inspectionDate] : null,
      q.validUntil ? ['Valid Until', q.validUntil] : null
    ].filter(Boolean);

    const html = `<!DOCTYPE html>
<html lang="en-AU">
<head>
  <meta charset="utf-8" />
  <title>Windalls Quotation — ${esc(ref)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #111827; background: #F3F5F8; padding: 24px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page { max-width: 780px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; overflow: hidden; border: 1px solid #E4E8EF; box-shadow: 0 12px 32px rgba(3,16,36,0.08); }
    .bar { height: 6px; background: linear-gradient(90deg, #0876F8 0%, #3E8BF2 60%, #1C45C8 100%); }
    .head { background: #031024; color: #FFFFFF; padding: 26px 30px; display: flex; justify-content: space-between; align-items: center; gap: 18px; }
    .brand { display: flex; align-items: center; gap: 14px; }
    .brand img.mark { width: 42px; height: 42px; object-fit: contain; }
    .brand img.word { height: 22px; width: auto; object-fit: contain; display: block; margin-bottom: 4px; }
    .tagline { font-size: 12px; color: #93C5FD; font-weight: 500; }
    .head-right { text-align: right; }
    .badge { display: inline-block; background: #0876F8; color: #FFFFFF; font-size: 10px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; padding: 5px 12px; border-radius: 999px; }
    .ref { font-size: 15px; font-weight: 800; margin-top: 7px; color: #FFFFFF; }
    .date { font-size: 11.5px; color: #CBD5E1; margin-top: 2px; }
    .body { padding: 26px 30px; }
    .invest { background: #F4F8FF; border: 1.5px solid #BFDBFE; border-left: 5px solid #0876F8; border-radius: 12px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 20px; }
    .invest-lbl { font-size: 10px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; color: #1C45C8; }
    .invest-val { font-size: 24px; font-weight: 800; color: #031024; margin-top: 4px; }
    .valid { background: #FFFFFF; border: 1px solid #BFDBFE; color: #1C45C8; font-size: 11.5px; font-weight: 700; padding: 6px 12px; border-radius: 999px; white-space: nowrap; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border: 1px solid #E4E8EF; border-radius: 12px; overflow: hidden; margin-bottom: 20px; }
    .cell { padding: 11px 14px; border-bottom: 1px solid #EEF2F7; border-right: 1px solid #EEF2F7; }
    .cell:nth-child(2n) { border-right: none; }
    .cell span { display: block; font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #858585; }
    .cell strong { display: block; font-size: 13px; color: #031024; margin-top: 3px; }
    .card { border: 1px solid #E4E8EF; border-radius: 12px; overflow: hidden; margin-bottom: 18px; }
    .card-h { background: #F8FAFC; padding: 10px 16px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #031024; border-bottom: 1px solid #E4E8EF; }
    .card-b { padding: 14px 16px; font-size: 13px; line-height: 1.65; color: #2C3545; white-space: pre-line; }
    .std { background: #F8FAFC; border: 1px solid #E4E8EF; border-radius: 12px; padding: 14px 16px; margin-bottom: 18px; }
    .std-t { font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #0876F8; margin-bottom: 8px; }
    .std-g { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px 14px; font-size: 12px; color: #2C3545; font-weight: 500; }
    .next { font-size: 12.5px; line-height: 1.6; color: #4B5565; padding: 12px 14px; background: #FFFDF7; border: 1px solid #FDE68A; border-radius: 10px; }
    .foot { background: #06142B; color: #CBD5E1; padding: 18px 30px; display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 11.5px; flex-wrap: wrap; }
    .foot strong { color: #FFFFFF; }
    .print-bar { max-width: 780px; margin: 0 auto 14px; display: flex; justify-content: flex-end; gap: 8px; }
    .print-btn { background: #0876F8; color: #fff; border: none; padding: 10px 18px; border-radius: 10px; font-weight: 700; font-size: 13px; cursor: pointer; }
    @media print { body { background: #FFFFFF; padding: 0; } .page { box-shadow: none; border: none; border-radius: 0; } .print-bar { display: none; } }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="page">
    <div class="bar"></div>
    <div class="head">
      <div class="brand">
        <img class="mark" src="${esc(logoMarkUrl)}" alt="" />
        <div>
          <img class="word" src="${esc(wordmarkUrl)}" alt="${esc(b.name || 'Windalls')}" />
          <div class="tagline">${esc(b.tagline || 'A Fresh Way Forward.')} &middot; ${esc(b.subtitle || 'Commercial Cleaning & Facilities Management')}</div>
        </div>
      </div>
      <div class="head-right">
        <span class="badge">Official Quotation</span>
        <div class="ref">${esc(ref)}</div>
        <div class="date">Issued: ${esc(issuedDate)}</div>
      </div>
    </div>
    <div class="body">
      <div class="invest">
        <div>
          <div class="invest-lbl">Quoted Service Investment (AUD)</div>
          <div class="invest-val">${esc(feeLine)}</div>
        </div>
        ${q.validUntil ? `<div class="valid">Valid Until ${esc(q.validUntil)}</div>` : ''}
      </div>
      <div class="grid">
        ${metaPairs.map(([k, v]) => `<div class="cell"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}
      </div>
      <div class="card">
        <div class="card-h">Scope of Works &amp; Commercial Terms</div>
        <div class="card-b">${esc(scopeText)}</div>
      </div>
      <div class="std">
        <div class="std-t">Windalls Quality &amp; Compliance Standards</div>
        <div class="std-g">
          <div>&#10003; Industry heritage since 2017 (VIC &amp; NSW)</div>
          <div>&#10003; Tailored site-specific cleaning specifications</div>
          <div>&#10003; WHS, SWMS &amp; SDS compliant chemical handling</div>
          <div>&#10003; Active quality oversight &amp; Client Portal access</div>
        </div>
      </div>
      <div class="next">
        <strong>Next Steps:</strong> Reply to <strong>${esc(b.email || 'service@windalls.com.au')}</strong> referencing <strong>${esc(ref)}</strong> to confirm commencement. Once accepted, we will schedule your start date and activate your Client Portal account.
      </div>
    </div>
    <div class="foot">
      <div><strong>${esc(b.name || 'Windalls')}</strong> &mdash; Melbourne HQ (Hawthorn, VIC) &amp; Sydney, NSW</div>
      <div>${esc(b.email || 'service@windalls.com.au')} &middot; ${esc(b.domain || 'www.windalls.com.au')}</div>
    </div>
  </div>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=860,height=920');
    if (!win) {
      global.WindallsApp.toast('Pop-up blocked — downloading PDF directly instead.', 'info');
      downloadBrandedQuotationPdf(item, quote, data);
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  function downloadBrandedQuotationPdf(item, quote, data) {
    const b = (data && data.brand) || {};
    const q = quote || {};
    const ref = q.ref || `QT-${new Date().getFullYear()}`;
    const issuedDate = q.savedAt || new Date().toISOString().slice(0, 10);
    const feeLine = formatQuoteAmountDisplay(q.amount, q.basis, q.gst);
    const safeAscii = (s) => String(s || '')
      .replace(/[\u2013\u2014\u2022\u00b7]/g, '-')
      .replace(/[^\x20-\x7E\n]/g, '-')
      .trim();
    const escPdf = (s) => safeAscii(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    const wrapLines = (text, maxChars) => {
      const out = [];
      String(text || '').split('\n').forEach((raw) => {
        const line = safeAscii(raw);
        if (!line) { out.push(''); return; }
        let rest = line;
        while (rest.length > maxChars) {
          let cut = rest.lastIndexOf(' ', maxChars);
          if (cut < Math.floor(maxChars * 0.45)) cut = maxChars;
          out.push(rest.slice(0, cut));
          rest = rest.slice(cut).trimStart();
        }
        if (rest) out.push(rest);
      });
      return out;
    };

    const scopeText = (q.scope || '').trim() || [
      item.serviceType || 'Commercial Cleaning Service',
      item.facilityType ? `for ${item.facilityType}` : '',
      item.frequency ? `(${item.frequency})` : ''
    ].filter(Boolean).join(' ');

    const metaPairs = [
      ['PREPARED FOR', item.name || 'Valued Client'],
      ['ORGANISATION', item.company || 'Commercial Client'],
      ['SITE LOCATION', item.location || 'Melbourne / Sydney'],
      ['FACILITY TYPE', item.facilityType || 'Commercial Premises'],
      ['SERVICE CATEGORY', item.serviceType || 'Commercial Cleaning'],
      ['FREQUENCY', item.frequency || 'As agreed'],
      ['SITE INSPECTION', q.inspectionDate || 'Upon arrangement'],
      ['VALID UNTIL', q.validUntil || '14 Days from Issue']
    ];

    let s = '';
    // Core Navy Header (595 x 842 A4)
    s += '0.012 0.063 0.141 rg\n0 732 595 110 re f\n';
    // Windalls Blue top accent bar
    s += '0.031 0.463 0.973 rg\n0 836 595 6 re f\n';
    // Minimal vector brand badge (blue circle + white crossbars)
    s += '0.031 0.463 0.973 rg\n46 770 30 30 re f\n';
    s += '1 1 1 rg\n59 775 4 20 re f\n51 783 20 4 re f\n';
    // Brand Header Typography
    s += 'BT /F2 20 Tf 1 1 1 rg 88 788 Td (WINDALLS) Tj ET\n';
    s += 'BT /F1 9.5 Tf 0.576 0.773 0.992 rg 88 772 Td (A Fresh Way Forward.  |  Commercial Cleaning & Facilities Management) Tj ET\n';
    // Right Header Badge & Ref
    s += '0.031 0.463 0.973 rg\n435 786 118 20 re f\n';
    s += 'BT /F2 8.5 Tf 1 1 1 rg 449 793 Td (OFFICIAL QUOTATION) Tj ET\n';
    s += `BT /F2 11 Tf 1 1 1 rg 435 768 Td (${escPdf(ref)}) Tj ET\n`;
    s += `BT /F1 8.5 Tf 0.796 0.835 0.882 rg 435 754 Td (Issued: ${escPdf(issuedDate)}) Tj ET\n`;

    // Investment Highlight Card
    s += '0.957 0.973 1 rg\n42 648 511 66 re f\n';
    s += '0.749 0.859 0.996 RG\n1 w\n42 648 511 66 re S\n';
    s += '0.031 0.463 0.973 rg\n42 648 5 66 re f\n';
    s += 'BT /F2 8.5 Tf 0.110 0.271 0.784 rg 60 695 Td (QUOTED SERVICE INVESTMENT \\(AUD\\)) Tj ET\n';
    s += `BT /F2 18 Tf 0.012 0.063 0.141 rg 60 672 Td (${escPdf(feeLine)}) Tj ET\n`;
    s += `BT /F1 9 Tf 0.294 0.333 0.396 rg 60 657 Td (Quote Ref: ${escPdf(ref)}   |   Valid Until: ${escPdf(q.validUntil || '14 Days')}) Tj ET\n`;

    // Client & Facility 2-Column Summary Grid (4 rows x 2 cols)
    const gridTop = 632;
    const rowH = 34;
    const gridH = rowH * 4;
    s += `0.894 0.910 0.937 RG\n0.8 w\n42 ${gridTop - gridH} 511 ${gridH} re S\n`;
    s += `297 ${gridTop - gridH} m 297 ${gridTop} l S\n`;
    for (let r = 1; r < 4; r++) {
      const ry = gridTop - r * rowH;
      s += `42 ${ry} m 553 ${ry} l S\n`;
    }
    metaPairs.forEach(([lbl, val], i) => {
      const row = Math.floor(i / 2);
      const col = i % 2;
      const x = col === 0 ? 54 : 309;
      const yTop = gridTop - row * rowH;
      s += `BT /F2 7.5 Tf 0.522 0.522 0.522 rg ${x} ${yTop - 12} Td (${escPdf(lbl)}) Tj ET\n`;
      s += `BT /F2 9.5 Tf 0.012 0.063 0.141 rg ${x} ${yTop - 25} Td (${escPdf(String(val).slice(0, 38))}) Tj ET\n`;
    });

    // Scope of Works Card
    const scopeLines = wrapLines(scopeText, 84).slice(0, 12);
    const scopeBoxTop = 478;
    const scopeHeaderH = 24;
    const scopeBodyH = Math.max(82, scopeLines.length * 14 + 22);
    const scopeBottom = scopeBoxTop - scopeHeaderH - scopeBodyH;
    s += `0.973 0.980 0.988 rg\n42 ${scopeBoxTop - scopeHeaderH} 511 ${scopeHeaderH} re f\n`;
    s += `0.894 0.910 0.937 RG\n0.8 w\n42 ${scopeBottom} 511 ${scopeHeaderH + scopeBodyH} re S\n`;
    s += `42 ${scopeBoxTop - scopeHeaderH} m 553 ${scopeBoxTop - scopeHeaderH} l S\n`;
    s += `BT /F2 8.5 Tf 0.012 0.063 0.141 rg 54 ${scopeBoxTop - 16} Td (SCOPE OF WORKS & COMMERCIAL TERMS) Tj ET\n`;
    let sy = scopeBoxTop - scopeHeaderH - 18;
    scopeLines.forEach((ln) => {
      if (sy > scopeBottom + 8) {
        s += `BT /F1 9.5 Tf 0.173 0.208 0.271 rg 54 ${sy} Td (${escPdf(ln)}) Tj ET\n`;
        sy -= 14;
      }
    });

    // Windalls Standards Strip (if space permits)
    const stdTop = scopeBottom - 14;
    if (stdTop > 130) {
      const stdH = 60;
      const stdBottom = stdTop - stdH;
      s += `0.973 0.980 0.988 rg\n42 ${stdBottom} 511 ${stdH} re f\n`;
      s += `0.894 0.910 0.937 RG\n0.8 w\n42 ${stdBottom} 511 ${stdH} re S\n`;
      s += `BT /F2 8 Tf 0.031 0.463 0.973 rg 54 ${stdTop - 15} Td (WINDALLS SERVICE & QUALITY STANDARDS) Tj ET\n`;
      s += `BT /F1 8.5 Tf 0.173 0.208 0.271 rg 54 ${stdTop - 31} Td (+ Industry heritage since 2017 (VIC & NSW)) Tj ET\n`;
      s += `BT /F1 8.5 Tf 0.173 0.208 0.271 rg 305 ${stdTop - 31} Td (+ Site-specific cleaning specifications) Tj ET\n`;
      s += `BT /F1 8.5 Tf 0.173 0.208 0.271 rg 54 ${stdTop - 46} Td (+ WHS, SWMS & SDS compliant operations) Tj ET\n`;
      s += `BT /F1 8.5 Tf 0.173 0.208 0.271 rg 305 ${stdTop - 46} Td (+ Active oversight & Client Portal access) Tj ET\n`;

      if (stdBottom - 44 > 54) {
        s += `BT /F1 8.5 Tf 0.294 0.333 0.396 rg 42 ${stdBottom - 20} Td (To accept this quotation, reply to ${escPdf(b.email || 'service@windalls.com.au')} quoting ${escPdf(ref)}.) Tj ET\n`;
      }
    }

    // Corporate Navy Footer
    s += '0.024 0.078 0.169 rg\n0 0 595 48 re f\n';
    s += `BT /F2 9 Tf 1 1 1 rg 42 26 Td (${escPdf(b.name || 'Windalls')} - Commercial Cleaning & Facilities Management) Tj ET\n`;
    s += `BT /F1 8 Tf 0.580 0.639 0.722 rg 42 13 Td (Melbourne HQ (Hawthorn, VIC) & Sydney, NSW  |  ${escPdf(b.email || 'service@windalls.com.au')}  |  ${escPdf(b.domain || 'www.windalls.com.au')}) Tj ET\n`;

    const objs = [
      '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
      '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
      '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >> endobj\n',
      `4 0 obj << /Length ${s.length} >> stream\n${s}endstream endobj\n`,
      '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
      '6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj\n'
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objs.forEach((o) => {
      offsets.push(pdf.length);
      pdf += o;
    });
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let k = 1; k <= objs.length; k++) {
      pdf += `${String(offsets[k]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

    const safeName = (item.company || item.name || 'Client').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
    const blob = new Blob([pdf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Windalls-Quotation-${safeName || 'Quote'}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function buildReplyDefaultText(col, item) {
    if (col === 'applications') {
      const label = item.type || 'expression of interest';
      return [
        `Hi ${item.name || 'there'},`,
        '',
        `Thank you for submitting your ${label} with Windalls (${item.location || 'Melbourne & Sydney'}).`,
        '',
        `Our operations and recruitment team has reviewed your details and would like to follow up regarding next steps and availability.`,
        '',
        `Please let us know a convenient time for a brief call.`,
        '',
        `Kind regards,`,
        `Windalls Operations & Recruitment Team`
      ].join('\n');
    }
    return [
      `Hi ${item.name || 'there'},`,
      '',
      `Thank you for contacting Windalls regarding "${item.subject || item.category || 'your enquiry'}".`,
      '',
      ``,
      '',
      `Kind regards,`,
      `Windalls Operations Team`
    ].join('\n');
  }

  function formatWhatsAppUrl(phone, text) {
    const rawPhone = String(phone || '').replace(/[^\d+]/g, '');
    let waDigits = rawPhone.replace(/^\+/, '');
    if (/^04\d{8}$/.test(waDigits)) waDigits = '61' + waDigits.slice(1);
    else if (/^07\d{8}$/.test(waDigits)) waDigits = '94' + waDigits.slice(1);
    else if (waDigits.startsWith('0')) waDigits = waDigits.slice(1);
    return waDigits
      ? `https://wa.me/${waDigits}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  function openEmailFallback(toEmail, subject, body) {
    const subj = encodeURIComponent(subject);
    const encBody = encodeURIComponent(body);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(toEmail)}&su=${subj}&body=${encBody}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(body).catch(() => {});
    }
    const opened = window.open(gmailUrl, '_blank', 'noopener');
    if (!opened) {
      window.location.href = `mailto:${toEmail}?subject=${subj}&body=${encBody}`;
    }
  }

  function downloadWindallsPdf({ subtitle, text, headings, filename }) {
    const cleanLines = String(text || '')
      .replace(/[^\x20-\x7E\n]/g, '-')
      .split('\n')
      .flatMap((line) => {
        if (line.length <= 82) return [line];
        const chunks = [];
        let rest = line;
        while (rest.length > 82) {
          let cut = rest.lastIndexOf(' ', 82);
          if (cut < 30) cut = 82;
          chunks.push(rest.slice(0, cut));
          rest = rest.slice(cut).trimStart();
        }
        if (rest) chunks.push(rest);
        return chunks;
      });

    const escPdf = (s) => String(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    const headingSet = new Set(headings || []);
    let stream = '0.031 0.463 0.973 rg\n0 742 595 100 re f\n';
    stream += 'BT /F2 20 Tf 1 1 1 rg 46 792 Td (WINDALLS COMMERCIAL CLEANING) Tj ET\n';
    stream += `BT /F1 11 Tf 0.85 0.92 1 rg 46 768 Td (${escPdf(subtitle || 'Official Document')}) Tj ET\n`;
    let y = 706;
    cleanLines.forEach((ln) => {
      if (y < 46) return;
      const isHeading = headingSet.has(ln.trim());
      const font = isHeading ? '/F2 11' : '/F1 10.5';
      const colRgb = isHeading ? '0.031 0.463 0.973' : '0.06 0.1 0.18';
      stream += `BT ${font} Tf ${colRgb} rg 46 ${y} Td (${escPdf(ln)}) Tj ET\n`;
      y -= isHeading ? 18 : 16;
    });

    const objs = [
      '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
      '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
      '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >> endobj\n',
      `4 0 obj << /Length ${stream.length} >> stream\n${stream}endstream endobj\n`,
      '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
      '6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj\n'
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objs.forEach((o) => {
      offsets.push(pdf.length);
      pdf += o;
    });
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let k = 1; k <= objs.length; k++) {
      pdf += `${String(offsets[k]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

    const blob = new Blob([pdf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'Windalls-Document.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderInboxModal(data, opts) {
    if (!activeInboxModal) return '';
    const { col, idx } = activeInboxModal;
    const list = data[col] || [];
    const item = list[idx];
    if (!item) {
      activeInboxModal = null;
      return '';
    }
    const isOwner = !!(opts && opts.isOwner);
    const kindMeta = {
      proposals: { label: 'Proposal & Site Inspection', title: `${item.name}${item.company ? ' · ' + item.company : ''}`, messageLabel: 'Client Notes / Facility Scope', messageText: item.notes || 'No additional notes provided.' },
      enquiries: { label: 'Contact & Mail Enquiry', title: item.subject || item.name, messageLabel: 'Enquiry Message', messageText: item.message || 'No message body.' },
      applications: { label: item.type || 'Career / Partner Submission', title: item.name, messageLabel: 'Experience, Capabilities & Details', messageText: item.details || 'No details provided.' }
    }[col] || { label: 'Submission', title: item.name || 'Details', messageLabel: 'Notes', messageText: '' };

    const fields = [
      ['Submitted Date', item.date || '—'],
      ['Contact Name', item.name || '—'],
      item.company ? ['Company / Organisation', item.company] : null,
      item.email ? ['Email Address', item.email, `mailto:${item.email}`] : null,
      item.phone ? ['Phone Number', item.phone, `tel:${item.phone}`] : null,
      item.location ? ['Location', item.location] : null,
      item.facilityType ? ['Facility / Industry', item.facilityType] : null,
      item.serviceType ? ['Service Category', item.serviceType] : null,
      item.frequency ? ['Cleaning Frequency', item.frequency] : null,
      item.siteInspection ? ['Site Inspection', item.siteInspection] : null,
      item.category ? ['Enquiry Category', item.category] : null,
      item.abn ? ['ABN / Licence Details', item.abn] : null
    ].filter(Boolean);

    const savedQuote = item.quote || null;
    const defaultValidDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    const defaultQuoteRef = (savedQuote && savedQuote.ref) || `QT-${new Date().getFullYear()}-${String(idx + 1).padStart(3, '0')}`;
    const defaultQuoteAmount = (savedQuote && savedQuote.amount) || '';
    const defaultQuoteBasis = (savedQuote && savedQuote.basis) || 'Per Month (Ongoing)';
    const defaultQuoteGst = (savedQuote && savedQuote.gst) || '+ GST';
    const defaultQuoteInspection = (savedQuote && savedQuote.inspectionDate) || item.siteInspection || '';
    const defaultQuoteValid = (savedQuote && savedQuote.validUntil) || defaultValidDate;
    const defaultQuoteScope = (savedQuote && savedQuote.scope) || [
      item.serviceType || 'Commercial Cleaning',
      item.facilityType ? `for ${item.facilityType}` : '',
      item.frequency ? `(${item.frequency})` : '',
      item.notes ? `\nRequirements: ${item.notes}` : ''
    ].filter(Boolean).join(' ').trim();
    const quoteReady = !!(savedQuote && savedQuote.savedAt);
    const quoteMessageText = quoteReady ? buildQuotationMessage(item, savedQuote, data) : '';

    const allProjects = (data.portalData && data.portalData.projects) || [];
    const linkedProj = allProjects.find((pr) =>
      (item.linkedProjectId && pr.id === item.linkedProjectId) ||
      (item.email && pr.clientEmail && pr.clientEmail.trim().toLowerCase() === item.email.trim().toLowerCase())
    );
    const defaultProjName = (linkedProj && linkedProj.name) || [item.serviceType || item.subject || 'Commercial Cleaning', item.company || item.name].filter(Boolean).join(' — ');
    const defaultStart = (linkedProj && linkedProj.startDate) || new Date().toISOString().slice(0, 10);
    const defaultDeadline = (linkedProj && linkedProj.deadline) || '';
    const defaultSchedule = (linkedProj && linkedProj.schedule) || item.frequency || 'Mon–Fri · Evening Service';
    const defaultHead = (linkedProj && linkedProj.projectHead) || '';
    const defaultHeadPhone = (linkedProj && linkedProj.projectHeadPhone) || '';
    const defaultWorkers = (linkedProj && linkedProj.workersText) || '';
    const defaultScope = (linkedProj && linkedProj.scope) || (savedQuote && savedQuote.scope) || item.notes || item.message || '';

    const clientUser = item.email
      ? (data.users || []).find((u) => u.email && u.email.trim().toLowerCase() === item.email.trim().toLowerCase())
      : null;
    const portalLoginUrl = (typeof location !== 'undefined' && location.origin && location.protocol.startsWith('http'))
      ? `${location.origin}/#/login`
      : 'https://windalls.com.au/#/login';
    const readyPassword = item.generatedPassword || (clientUser && clientUser.password) || '';
    const readyCode = (clientUser && clientUser.userCode) || item.generatedUserCode || 'CLI';
    const hasCredentials = !!(readyPassword && clientUser);

    const welcomeMessageText = hasCredentials ? [
      `Hi ${item.name || 'Valued Client'},`,
      '',
      `Thank you for confirming your commercial cleaning arrangement with Windalls. Your project has been scheduled and your Client Portal access is now ready.`,
      '',
      `PROJECT DETAILS`,
      `• Project: ${defaultProjName}`,
      `• Start Date: ${defaultStart || 'TBA'}`,
      `• End / Review Date: ${defaultDeadline || 'Ongoing'}`,
      `• Schedule: ${defaultSchedule}`,
      defaultHead ? `• Project Head: ${defaultHead}${defaultHeadPhone ? ' (' + defaultHeadPhone + ')' : ''}` : null,
      defaultWorkers ? `• Assigned Team: ${defaultWorkers}` : null,
      '',
      `CLIENT PORTAL LOGIN`,
      `• Portal Link: ${portalLoginUrl}`,
      `• Username / Email: ${item.email}`,
      `• Client ID: ${readyCode}`,
      `• Password: ${readyPassword}`,
      '',
      `You can sign in anytime to view your team, Project Head contact details, schedule & inspection updates.`,
      '',
      `Kind regards,`,
      `Windalls Operations Team`
    ].filter((l) => l !== null).join('\n') : '';

    const renderProjectOnboardSection = (stepNum, shareStepNum) => `
      <section class="cms-modal-section is-project cms-modal-onboard">
        <div class="cms-modal-sec-head">
          <div>
            <span class="cms-sec-pill is-blue">${stepNum} &middot; Accepted? Project &amp; Portal Access</span>
            <h4 class="h6-body cms-modal-sec-title">Schedule Project &amp; Generate Client Portal Login</h4>
          </div>
          ${clientUser ? `<span class="status-badge is-active">ID: ${esc(readyCode)}</span>` : ''}
        </div>

        <div class="cms-form-grid" style="gap:10px;">
          <div class="form-group is-full">
            <label class="form-label">Project Title / Site</label>
            <input type="text" id="onboard-proj-name" class="form-input" value="${esc(defaultProjName)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Start Date</label>
            <input type="date" id="onboard-start-date" class="form-input" value="${esc(defaultStart)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Deadline / End Date</label>
            <input type="date" id="onboard-deadline" class="form-input" value="${esc(defaultDeadline)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Service Schedule</label>
            <input type="text" id="onboard-schedule" class="form-input" value="${esc(defaultSchedule)}" placeholder="Mon–Fri · Evening" />
          </div>
          <div class="form-group">
            <label class="form-label">Project Head / Supervisor</label>
            <input type="text" id="onboard-head" class="form-input" value="${esc(defaultHead)}" placeholder="Supervisor name" />
          </div>
          <div class="form-group">
            <label class="form-label">Supervisor Phone</label>
            <input type="text" id="onboard-head-phone" class="form-input" value="${esc(defaultHeadPhone)}" placeholder="04XX XXX XXX" />
          </div>
          <div class="form-group">
            <label class="form-label">Assigned Workers</label>
            <input type="text" id="onboard-workers" class="form-input" value="${esc(defaultWorkers)}" placeholder="Comma-separated team names" />
          </div>
          <div class="form-group is-full">
            <label class="form-label">Project Scope Summary</label>
            <input type="text" id="onboard-scope" class="form-input" value="${esc(defaultScope)}" placeholder="Scope details visible to client..." />
          </div>
        </div>

        <div style="margin-top:14px;">
          <button type="button" class="btn btn-primary" id="cms-modal-complete-gen" style="width:100%;justify-content:center;">
            ${icon('check', 16)}
            <span>${hasCredentials ? 'Update Details &amp; Regenerate Credentials' : 'Complete &amp; Generate Credentials'}</span>
          </button>
        </div>
      </section>

      ${hasCredentials ? `
        <section class="cms-modal-section is-share cms-welcome-preview" id="cms-generated-share-card">
          <div class="cms-modal-sec-head">
            <div>
              <span class="cms-sec-pill is-green">${shareStepNum} &middot; Credentials &amp; Share</span>
              <div class="cms-modal-sec-title" style="font-size:0.95rem;">Client Login Credentials &amp; Welcome Message</div>
            </div>
            <span class="status-badge is-completed">${item.status === 'completed' ? 'Completed' : 'Ready to Share'}</span>
          </div>
          <div class="cms-creds-grid" style="margin-bottom:10px;">
            <div><span class="label-caps">Portal Link</span><strong>${esc(portalLoginUrl)}</strong></div>
            <div><span class="label-caps">Username / Email</span><strong>${esc(item.email)}</strong></div>
            <div><span class="label-caps">Client ID</span><strong>${esc(readyCode)}</strong></div>
            <div><span class="label-caps">Password</span><strong>${esc(readyPassword)}</strong></div>
          </div>
          <textarea id="cms-welcome-msg-box" class="form-textarea cms-welcome-text" readonly>${esc(welcomeMessageText)}</textarea>
          <div class="cms-share-heading">Share with Client (Auto-marks status Completed)</div>
          <div class="cms-action-bar-4">
            <button type="button" class="btn-sm is-success" id="cms-modal-send-wa">${icon('chat', 14)} <span>Send WhatsApp</span></button>
            <button type="button" class="btn-sm is-blue" id="cms-modal-send-invite">${icon('mail', 14)} <span>Send Email</span></button>
            <button type="button" class="btn-sm is-ghost" id="cms-modal-download-pdf">${icon('download', 14)} <span>Download PDF</span></button>
            <button type="button" class="btn-sm is-ghost" id="cms-modal-cancel-btn">Cancel</button>
          </div>
        </section>
      ` : ''}
    `;

    const defaultReplySubject = col === 'applications'
      ? `Re: ${item.type || 'Careers & Partnerships'} — Windalls`
      : `Re: ${item.subject || item.category || 'Your Windalls Enquiry'}`;
    const defaultReplyBody = item.lastReplyBody || buildReplyDefaultText(col, item);

    return `
      <div class="cms-modal-backdrop" id="cms-inbox-modal" role="dialog" aria-modal="true" aria-labelledby="cms-modal-title">
        <div class="cms-modal-card">
          <div class="cms-modal-header">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <span class="cms-section-badge" style="margin:0;">${esc(kindMeta.label)}</span>
                <span class="status-badge is-${esc(item.status)}">${esc(item.status)}</span>
                ${savedQuote && savedQuote.amount ? `<span class="status-badge is-review">${savedQuote.sentAt ? 'Quoted' : 'Quote Draft'}: ${esc(savedQuote.amount)}</span>` : ''}
                ${linkedProj ? `<span class="status-badge is-active">Project Linked: ${esc(linkedProj.id)}</span>` : ''}
              </div>
              <h3 id="cms-modal-title" class="h5-body" style="color:var(--w-navy);word-break:break-word;">${esc(kindMeta.title)}</h3>
            </div>
            <button type="button" class="cms-modal-close" id="cms-modal-close-x" aria-label="Close popup">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="cms-modal-body">
            <section class="cms-modal-section is-customer">
              <div class="cms-modal-sec-head">
                <div>
                  <span class="cms-sec-pill">01 &middot; Customer Details</span>
                  <h4 class="h6-body cms-modal-sec-title">Client &amp; Enquiry Information</h4>
                </div>
                ${item.date ? `<span class="cms-sec-chip">${esc(item.date)}</span>` : ''}
              </div>

              <div class="cms-modal-grid">
                ${fields.map(([label, val, href]) => `
                  <div class="cms-modal-tile">
                    <span class="label-caps">${esc(label)}</span>
                    ${href
                      ? `<a href="${esc(href)}" style="color:var(--w-blue);font-weight:600;word-break:break-word;">${esc(val)}</a>`
                      : `<strong>${esc(val)}</strong>`}
                  </div>
                `).join('')}
              </div>

              <div class="cms-modal-message">
                <span class="label-caps" style="color:var(--w-blue);margin-bottom:6px;">${esc(kindMeta.messageLabel)}</span>
                <p>${esc(kindMeta.messageText)}</p>
              </div>
            </section>

            ${col === 'proposals' ? `
              <section class="cms-modal-section is-quote">
                <div class="cms-modal-sec-head">
                  <div>
                    <span class="cms-sec-pill is-amber">02 &middot; Quotation &amp; Site Assessment</span>
                    <h4 class="h6-body cms-modal-sec-title">Prepare &amp; Send Tailored Quotation</h4>
                  </div>
                  ${savedQuote && savedQuote.sentAt
                    ? `<span class="status-badge is-completed">Sent ${esc(savedQuote.sentAt)}</span>`
                    : `<span class="cms-sec-chip">${esc(defaultQuoteRef)}</span>`}
                </div>

                <div class="cms-form-grid" style="gap:10px;">
                  <div class="form-group">
                    <label class="form-label">Quote Reference</label>
                    <input type="text" id="quote-ref" class="form-input" value="${esc(defaultQuoteRef)}" placeholder="QT-2026-001" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Quoted Price (AUD) *</label>
                    <input type="text" id="quote-amount" class="form-input" value="${esc(defaultQuoteAmount)}" placeholder="e.g. $2,450" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Billing Basis</label>
                    <select id="quote-basis" class="form-select">
                      ${['Per Month (Ongoing)', 'Per Week', 'Per Visit / Service', 'Fixed One-Off Quote', 'Hourly Rate'].map((opt) => `<option value="${esc(opt)}" ${defaultQuoteBasis === opt ? 'selected' : ''}>${esc(opt)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">GST Option</label>
                    <select id="quote-gst" class="form-select">
                      ${['+ GST', 'Incl. GST', 'Excl. GST'].map((opt) => `<option value="${esc(opt)}" ${defaultQuoteGst === opt ? 'selected' : ''}>${esc(opt)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Site Inspection / Assessment</label>
                    <input type="text" id="quote-inspection" class="form-input" value="${esc(defaultQuoteInspection)}" placeholder="e.g. 22 Dec 2026 · 10:00 AM" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Valid Until</label>
                    <input type="date" id="quote-valid-until" class="form-input" value="${esc(defaultQuoteValid)}" />
                  </div>
                  <div class="form-group is-full">
                    <label class="form-label">Included Scope &amp; Commercial Terms</label>
                    <textarea id="quote-scope" class="form-textarea" style="min-height:82px;" placeholder="Describe areas covered, frequency, inclusions, and terms...">${esc(defaultQuoteScope)}</textarea>
                  </div>
                </div>

                <div style="margin-top:14px;">
                  <button type="button" class="btn btn-primary" id="cms-modal-save-quote" style="width:100%;justify-content:center;">
                    ${icon('check', 16)}
                    <span>${quoteReady ? 'Update Quotation Preview' : 'Save &amp; Preview Quotation'}</span>
                  </button>
                </div>

                ${quoteReady ? `
                  <div class="cms-quote-preview" id="cms-quote-share-card">
                    <div class="cms-modal-sec-head" style="margin-bottom:10px;">
                      <div>
                        <span class="cms-sec-pill is-green">Branded Quotation Template Preview</span>
                        <div class="cms-modal-sec-title" style="font-size:0.95rem;">${esc(savedQuote.ref)} &mdash; ${esc(formatQuoteAmountDisplay(savedQuote.amount, savedQuote.basis, savedQuote.gst))}</div>
                      </div>
                      <span class="status-badge is-${savedQuote.sentAt ? 'completed' : 'review'}">${savedQuote.sentAt ? 'Sent' : 'Draft Ready'}</span>
                    </div>
                    ${buildQuotationTemplatePreviewHtml(item, savedQuote, data)}
                    <details class="wquote-raw-toggle">
                      <summary>Edit Plain-Text Message (used for WhatsApp / Gmail Compose)</summary>
                      <textarea id="cms-quote-msg-box" class="form-textarea cms-welcome-text" style="margin-top:8px;">${esc(quoteMessageText)}</textarea>
                    </details>
                    <div class="cms-share-heading">Send Branded Quotation to Client (Marks status In Review)</div>
                    <div class="cms-action-bar-4">
                      <button type="button" class="btn-sm is-success" id="cms-modal-quote-wa">${icon('chat', 14)} <span>WhatsApp</span></button>
                      <button type="button" class="btn-sm is-blue" id="cms-modal-quote-email">${icon('mail', 14)} <span>Send Email</span></button>
                      <button type="button" class="btn-sm is-ghost" id="cms-modal-quote-pdf">${icon('download', 14)} <span>Quote PDF</span></button>
                      <button type="button" class="btn-sm is-ghost" id="cms-modal-quote-print">${icon('eye', 14)} <span>Print View</span></button>
                    </div>
                  </div>
                ` : ''}
              </section>

              ${isOwner ? `
                <details class="cms-modal-details" ${(linkedProj || hasCredentials || item.status === 'completed') ? 'open' : ''}>
                  <summary class="cms-modal-details-summary">
                    <span>03 &middot; Quote Accepted? Schedule Project &amp; Portal Access</span>
                    <span class="cms-sec-chip">${linkedProj ? esc(linkedProj.id) : 'Click when accepted'}</span>
                  </summary>
                  ${renderProjectOnboardSection('03', '04')}
                </details>
              ` : ''}
            ` : `
              <section class="cms-modal-section is-quote">
                <div class="cms-modal-sec-head">
                  <div>
                    <span class="cms-sec-pill is-blue">02 &middot; ${col === 'applications' ? 'Applicant / Partner Reply' : 'Quick Reply'}</span>
                    <h4 class="h6-body cms-modal-sec-title">${col === 'applications' ? 'Respond via Email or WhatsApp' : 'Reply to Enquiry'}</h4>
                  </div>
                  ${item.lastReplyAt ? `<span class="status-badge is-completed">Replied ${esc(item.lastReplyAt)}</span>` : ''}
                </div>
                <div class="cms-form-grid" style="gap:10px;">
                  <div class="form-group is-full">
                    <label class="form-label">Email Subject</label>
                    <input type="text" id="enq-reply-subject" class="form-input" value="${esc(defaultReplySubject)}" />
                  </div>
                  <div class="form-group is-full">
                    <label class="form-label">Message</label>
                    <textarea id="enq-reply-body" class="form-textarea" style="min-height:110px;">${esc(defaultReplyBody)}</textarea>
                  </div>
                </div>
                <div class="cms-action-bar-2" style="margin-top:12px;">
                  <button type="button" class="btn-sm is-success" id="cms-modal-reply-wa">${icon('chat', 14)} <span>Send WhatsApp</span></button>
                  <button type="button" class="btn-sm is-blue" id="cms-modal-reply-email">${icon('mail', 14)} <span>Send Email</span></button>
                </div>
              </section>

              ${(col === 'enquiries' && isOwner) ? `
                <details class="cms-modal-details" ${(linkedProj || hasCredentials) ? 'open' : ''}>
                  <summary class="cms-modal-details-summary">
                    <span>03 &middot; Convert to Client Project &amp; Portal Access (Optional)</span>
                    <span class="cms-sec-chip">${linkedProj ? esc(linkedProj.id) : 'Expand'}</span>
                  </summary>
                  ${renderProjectOnboardSection('03', '04')}
                </details>
              ` : ''}
            `}

            <section class="cms-modal-section is-note">
              <div class="cms-modal-sec-head" style="margin-bottom:10px;">
                <div>
                  <span class="cms-sec-pill">Internal Note</span>
                  <h4 class="h6-body cms-modal-sec-title">Staff / Owner Follow-up</h4>
                </div>
              </div>
              <div class="cms-modal-note-row" style="display:flex;gap:8px;flex-wrap:wrap;">
                <input type="text" id="cms-modal-note-input" class="form-input" style="flex:1;min-width:0;" value="${esc(item.internalNote || '')}" placeholder="e.g. Sent quote on WhatsApp, site visit booked..." />
                <button type="button" class="btn-sm is-ghost" id="cms-modal-save-note">${icon('check', 14)} Save Note</button>
              </div>
            </section>
          </div>

          <div class="cms-modal-footer">
            <div class="cms-modal-footer-left">
              <button type="button" class="btn-sm is-success" id="cms-modal-mark-complete">${icon('check', 15)} <span>Complete</span></button>
            </div>
            <div class="cms-modal-footer-right">
              <button type="button" class="btn-sm is-ghost" id="cms-modal-archive">${icon('inbox', 15)} <span>${item.status === 'archived' ? 'Unarchive' : 'Archive'}</span></button>
              <button type="button" class="btn-sm is-ghost" id="cms-modal-close-btn">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* Smart Image Optimizer (keeps SVG untouched, smoothly resizes huge photos so localStorage never overflows) */
  function processUploadedImage(file, isLogo, callback) {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      if (isLogo || file.type === 'image/svg+xml' || file.size < 350000) {
        callback(dataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxW = 1440;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        callback(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => callback(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function bindPortalDrawer(logoutRoute) {
    const sidebar = document.getElementById('portal-sidebar');
    const backdrop = document.getElementById('portal-backdrop');
    const mobToggle = document.getElementById('portal-mobile-toggle');
    const sidebarClose = document.getElementById('portal-sidebar-close');

    const closeDrawer = () => {
      if (sidebar) sidebar.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-open');
    };

    if (mobToggle && sidebar) {
      mobToggle.addEventListener('click', () => {
        const open = sidebar.classList.toggle('is-open');
        if (backdrop) backdrop.classList.toggle('is-open', open);
      });
    }
    if (sidebarClose) sidebarClose.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    const logoutBtn = document.getElementById('portal-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        global.WindallsStore.logActivity('Portal Sign Out', 'Signed out of Windalls workspace.');
        global.WindallsStore.logout();
        global.WindallsApp.toast('Signed out successfully.', 'info');
        location.hash = logoutRoute || '#/login';
      });
    }
    return closeDrawer;
  }

  function bindPortalCmsActions(rerenderFn, opts) {
    const isOwner = !!(opts && opts.isOwner);

    // Live URL typing updates thumbnail preview immediately
    document.querySelectorAll('[data-cms-path]').forEach((input) => {
      const path = input.getAttribute('data-cms-path');
      const preview = document.querySelector(`[data-preview-for="${CSS.escape(path)}"]`);
      if (preview) {
        input.addEventListener('input', () => {
          if (input.value.trim()) preview.src = input.value.trim();
        });
      }
    });

    // Quick-pick built-in gallery dropdown
    document.querySelectorAll('[data-cms-preset]').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (!sel.value) return;
        const path = sel.getAttribute('data-cms-preset');
        const textInput = document.querySelector(`[data-cms-path="${CSS.escape(path)}"]`);
        const preview = document.querySelector(`[data-preview-for="${CSS.escape(path)}"]`);
        if (textInput) textInput.value = sel.value;
        if (preview) preview.src = sel.value;
        global.WindallsStore.update((d) => setByPath(d, path, sel.value));
        global.WindallsStore.logActivity('Media Updated', `Updated image preset for ${path}.`);
        global.WindallsApp.toast('Updated & published live!', 'success');
      });
    });

    // Direct Image/Logo Upload -> Smart Auto-Optimize & Auto-Save!
    document.querySelectorAll('[data-cms-upload]').forEach((fileInput) => {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const path = fileInput.getAttribute('data-cms-upload');
        const isLogo = fileInput.getAttribute('data-is-logo') === '1';
        processUploadedImage(file, isLogo, (optimizedUrl) => {
          const textInput = document.querySelector(`[data-cms-path="${CSS.escape(path)}"]`);
          const preview = document.querySelector(`[data-preview-for="${CSS.escape(path)}"]`);
          if (textInput) textInput.value = optimizedUrl;
          if (preview) preview.src = optimizedUrl;
          global.WindallsStore.update((d) => setByPath(d, path, optimizedUrl));
          global.WindallsStore.logActivity('Image Uploaded', `Uploaded new media for ${path}.`);
          global.WindallsApp.toast('Uploaded & published live!', 'success');
        });
      });
    });

    // Save all inputs in current tab
    document.querySelectorAll('[data-save-cms]').forEach((btn) => {
      btn.addEventListener('click', () => {
        global.WindallsStore.update((d) => {
          document.querySelectorAll('[data-cms-path]').forEach((el) => {
            setByPath(d, el.getAttribute('data-cms-path'), el.value);
          });
          document.querySelectorAll('[data-insight-body]').forEach((el) => {
            const idx = Number(el.getAttribute('data-insight-body'));
            if (d.insights[idx]) {
              d.insights[idx].body = el.value.split(/\n\n+/).map((s) => s.trim()).filter(Boolean);
              d.insights[idx].slug = d.insights[idx].title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('article-' + idx);
            }
          });
        });
        global.WindallsStore.logActivity('Workspace Saved', 'Saved & published live website or project updates.');
        global.WindallsApp.toast('All changes saved and published live!', 'success');
      });
    });

    // Projects, Shifts & Checklist CRUD
    const addProject = document.getElementById('cms-add-project');
    if (addProject) {
      addProject.addEventListener('click', () => {
        global.WindallsStore.update((d) => {
          if (!d.portalData) d.portalData = {};
          if (!Array.isArray(d.portalData.projects)) d.portalData.projects = [];
          const num = String(d.portalData.projects.length + 1).padStart(2, '0');
          d.portalData.projects.unshift({
            id: `PRJ-${new Date().getFullYear()}-${num}`,
            name: 'New Commercial Cleaning Project',
            clientEmail: '',
            clientName: '',
            projectHead: '',
            projectHeadEmail: '',
            projectHeadPhone: '',
            workersText: '',
            workerEmails: '',
            startDate: new Date().toISOString().slice(0, 10),
            deadline: '',
            schedule: 'Mon–Fri · Evening Service',
            status: 'Active',
            progress: 0,
            inspectionScore: 'Scheduled',
            nextPeriodic: '',
            scope: ''
          });
        });
        global.WindallsStore.logActivity('Project Added', 'Created a new client project assignment.');
        activeProjectModalIdx = 0;
        rerenderFn();
      });
    }
    document.querySelectorAll('[data-view-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeProjectModalIdx = Number(btn.getAttribute('data-view-project'));
        rerenderFn();
      });
    });

    const projModalEl = document.getElementById('cms-project-modal');
    if (projModalEl && activeProjectModalIdx !== null) {
      const closeProjModal = () => {
        activeProjectModalIdx = null;
        rerenderFn();
      };
      const px = document.getElementById('cms-proj-modal-close-x');
      const pb = document.getElementById('cms-proj-modal-close-btn');
      if (px) px.addEventListener('click', closeProjModal);
      if (pb) pb.addEventListener('click', closeProjModal);
      projModalEl.addEventListener('click', (e) => {
        if (e.target === projModalEl) closeProjModal();
      });
      if (activeProjectEscHandler) {
        document.removeEventListener('keydown', activeProjectEscHandler);
      }
      activeProjectEscHandler = (e) => {
        if (e.key === 'Escape') {
          document.removeEventListener('keydown', activeProjectEscHandler);
          activeProjectEscHandler = null;
          if (activeProjectModalIdx !== null) closeProjModal();
        }
      };
      document.addEventListener('keydown', activeProjectEscHandler);

      const saveProjBtn = document.getElementById('cms-proj-modal-save');
      if (saveProjBtn) {
        saveProjBtn.addEventListener('click', () => {
          const val = (id) => {
            const el = document.getElementById(id);
            return el ? el.value.trim() : '';
          };
          const idx = activeProjectModalIdx;
          let savedName = '';
          global.WindallsStore.update((d) => {
            const pr = d.portalData && d.portalData.projects && d.portalData.projects[idx];
            if (!pr) return;
            pr.name = val('proj-modal-name') || pr.name;
            pr.clientName = val('proj-modal-client-name');
            pr.clientEmail = val('proj-modal-client-email');
            pr.clientPhone = val('proj-modal-client-phone');
            pr.projectHead = val('proj-modal-head');
            pr.projectHeadPhone = val('proj-modal-head-phone');
            pr.startDate = val('proj-modal-start');
            pr.deadline = val('proj-modal-deadline');
            pr.status = val('proj-modal-status') || 'Active';
            const prog = Number(val('proj-modal-progress'));
            pr.progress = Number.isFinite(prog) ? Math.max(0, Math.min(100, prog)) : 0;
            pr.schedule = val('proj-modal-schedule');
            pr.inspectionScore = val('proj-modal-inspection');
            pr.workersText = val('proj-modal-workers');
            pr.workerEmails = val('proj-modal-worker-emails');
            pr.scope = val('proj-modal-scope');
            savedName = pr.name;
          });
          global.WindallsStore.logActivity('Project Updated', `Updated project details for ${savedName || 'Client Project'}.`);
          activeProjectModalIdx = null;
          global.WindallsApp.toast('Project details saved!', 'success');
          rerenderFn();
        });
      }
    }
    const addShift = document.getElementById('cms-add-shift');
    if (addShift) {
      addShift.addEventListener('click', () => {
        global.WindallsStore.update((d) => {
          if (!d.portalData) d.portalData = {};
          if (!Array.isArray(d.portalData.employeeShifts)) d.portalData.employeeShifts = [];
          d.portalData.employeeShifts.unshift({
            id: 'sh-' + Date.now(),
            site: 'New Assigned Site',
            date: 'Upcoming',
            time: '6:00 PM – 9:00 PM',
            status: 'assigned',
            instructions: 'Standard commercial cleaning protocol and checklist.'
          });
        });
        rerenderFn();
      });
    }
    const addChk = document.getElementById('cms-add-chk');
    if (addChk) {
      addChk.addEventListener('click', () => {
        global.WindallsStore.update((d) => {
          if (!d.portalData) d.portalData = {};
          if (!Array.isArray(d.portalData.employeeChecklists)) d.portalData.employeeChecklists = [];
          d.portalData.employeeChecklists.push({ id: 'chk-' + Date.now(), task: 'New site cleaning task', done: false });
        });
        rerenderFn();
      });
    }

    if (isOwner) {
      document.querySelectorAll('[data-del-project]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-del-project'));
          global.WindallsStore.update((d) => { d.portalData.projects.splice(i, 1); });
          global.WindallsStore.logActivity('Project Removed', 'Removed a project entry.');
          rerenderFn();
        });
      });
      document.querySelectorAll('[data-del-shift]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-del-shift'));
          global.WindallsStore.update((d) => { d.portalData.employeeShifts.splice(i, 1); });
          rerenderFn();
        });
      });
      document.querySelectorAll('[data-del-chk]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-del-chk'));
          global.WindallsStore.update((d) => { d.portalData.employeeChecklists.splice(i, 1); });
          rerenderFn();
        });
      });
    }

    // Add / Delete Services
    document.querySelectorAll('[data-add-service]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ci = Number(btn.getAttribute('data-add-service'));
        global.WindallsStore.update((d) => {
          d.services.categories[ci].items.push({ title: 'New Commercial Service', desc: 'Describe the service scope, schedule and standards.' });
        });
        rerenderFn();
      });
    });
    document.querySelectorAll('[data-del-service]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [ci, ii] = btn.getAttribute('data-del-service').split(':').map(Number);
        global.WindallsStore.update((d) => { d.services.categories[ci].items.splice(ii, 1); });
        rerenderFn();
      });
    });

    // Add / Delete Industry
    const addInd = document.getElementById('cms-add-industry');
    if (addInd) {
      addInd.addEventListener('click', () => {
        global.WindallsStore.update((d) => {
          const n = String(d.industries.items.length + 1).padStart(2, '0');
          d.industries.items.push({ num: n, icon: 'building', image: 'assets/images/service-commercial.jpg', name: 'New Commercial Sector', tagline: 'Tailored Cleaning Programme', desc: 'Describe this industry’s cleaning priorities.', areas: ['Reception & common areas', 'Amenities & floors'] });
        });
        rerenderFn();
      });
    }
    document.querySelectorAll('[data-del-industry]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-del-industry'));
        global.WindallsStore.update((d) => { d.industries.items.splice(i, 1); });
        rerenderFn();
      });
    });

    // Insights CRUD
    const addIns = document.getElementById('cms-add-insight');
    if (addIns) {
      addIns.addEventListener('click', () => {
        global.WindallsStore.update((d) => {
          d.insights.unshift({
            id: 'ins-' + Date.now(),
            slug: 'new-insight-' + Date.now(),
            category: 'FACILITIES',
            title: 'New Commercial Cleaning Insight',
            excerpt: 'Write a crisp 2-line summary for the Insights card.',
            date: new Date().toISOString().slice(0, 10),
            readTime: '4 min read',
            author: 'Windalls Team',
            image: 'assets/images/service-commercial.jpg',
            published: true,
            body: ['Write your full article content here.']
          });
        });
        rerenderFn();
      });
    }
    document.querySelectorAll('[data-toggle-insight]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-toggle-insight'));
        global.WindallsStore.update((d) => { d.insights[i].published = d.insights[i].published === false ? true : false; });
        rerenderFn();
      });
    });
    document.querySelectorAll('[data-del-insight]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-del-insight'));
        global.WindallsStore.update((d) => { d.insights.splice(i, 1); });
        rerenderFn();
      });
    });

    // Sites Worked At
    const addSite = document.getElementById('cms-add-site');
    if (addSite) {
      addSite.addEventListener('click', () => {
        global.WindallsStore.update((d) => {
          d.sitesWorkedAt.push({ id: 'site-' + Date.now(), name: 'New Commercial Site', initials: 'NS', sector: 'Commercial', accent: '#0876F8', logo: '' });
        });
        rerenderFn();
      });
    }
    document.querySelectorAll('[data-del-site]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-del-site'));
        global.WindallsStore.update((d) => { d.sitesWorkedAt.splice(i, 1); });
        rerenderFn();
      });
    });

    // Inbox Filter & Actions & Popup Modal
    document.querySelectorAll('[data-inbox-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeInboxFilter = btn.getAttribute('data-inbox-filter') || 'active';
        rerenderFn();
      });
    });

    document.querySelectorAll('[data-view-inbox]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (e.target && e.target.closest('a, [data-cycle-status], [data-del-inbox]')) return;
        const [col, idxStr] = btn.getAttribute('data-view-inbox').split(':');
        activeInboxModal = { col, idx: Number(idxStr) };
        rerenderFn();
      });
    });

    const saveLinkedProject = (item, targetStatus) => {
      const val = (id) => {
        const el = document.getElementById(id);
        return el ? el.value.trim() : '';
      };
      const projName = val('onboard-proj-name') || [item.serviceType || 'Commercial Cleaning', item.company || item.name].filter(Boolean).join(' — ');
      const startDate = val('onboard-start-date') || new Date().toISOString().slice(0, 10);
      const deadline = val('onboard-deadline');
      const schedule = val('onboard-schedule') || item.frequency || 'Mon–Fri · Evening';
      const head = val('onboard-head');
      const headPhone = val('onboard-head-phone');
      const workers = val('onboard-workers');
      const scope = val('onboard-scope') || item.notes || item.message || '';

      let projId = '';
      global.WindallsStore.update((d) => {
        if (!d.portalData) d.portalData = {};
        if (!Array.isArray(d.portalData.projects)) d.portalData.projects = [];
        let existing = d.portalData.projects.find((pr) =>
          (item.linkedProjectId && pr.id === item.linkedProjectId) ||
          (item.email && pr.clientEmail && pr.clientEmail.trim().toLowerCase() === item.email.trim().toLowerCase())
        );
        if (existing) {
          existing.name = projName;
          existing.clientPhone = item.phone || existing.clientPhone || '';
          existing.startDate = startDate;
          existing.deadline = deadline;
          existing.schedule = schedule;
          existing.projectHead = head;
          existing.projectHeadPhone = headPhone;
          existing.workersText = workers;
          existing.scope = scope;
          if (!['In Progress', 'On Track', 'Completed'].includes(existing.status)) {
            existing.status = 'Active';
          }
          projId = existing.id;
        } else {
          const num = String(d.portalData.projects.length + 1).padStart(2, '0');
          projId = `PRJ-${new Date().getFullYear()}-${num}`;
          d.portalData.projects.unshift({
            id: projId,
            name: projName,
            clientEmail: (item.email || '').trim().toLowerCase(),
            clientName: item.company ? `${item.company} (${item.name})` : (item.name || ''),
            clientPhone: item.phone || '',
            projectHead: head,
            projectHeadEmail: (d.brand && d.brand.email) || '',
            projectHeadPhone: headPhone,
            workersText: workers,
            workerEmails: '',
            startDate,
            deadline,
            schedule,
            status: 'Active',
            progress: 15,
            inspectionScore: 'Scheduled',
            nextPeriodic: '',
            scope
          });
        }
        item.linkedProjectId = projId;
        if (targetStatus) item.status = targetStatus;
      });
      return { projId, projName, startDate, deadline, head };
    };

    const modalEl = document.getElementById('cms-inbox-modal');
    if (modalEl && activeInboxModal) {
      const closeModal = () => {
        activeInboxModal = null;
        rerenderFn();
      };
      const closeX = document.getElementById('cms-modal-close-x');
      const closeBtn = document.getElementById('cms-modal-close-btn');
      const cancelBtn = document.getElementById('cms-modal-cancel-btn');
      if (closeX) closeX.addEventListener('click', closeModal);
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl) closeModal();
      });
      if (activeInboxEscHandler) {
        document.removeEventListener('keydown', activeInboxEscHandler);
      }
      activeInboxEscHandler = (e) => {
        if (e.key === 'Escape') {
          document.removeEventListener('keydown', activeInboxEscHandler);
          activeInboxEscHandler = null;
          if (activeInboxModal) closeModal();
        }
      };
      document.addEventListener('keydown', activeInboxEscHandler);

      if (pendingModalScrollTarget) {
        const scrollEl = document.getElementById(pendingModalScrollTarget);
        pendingModalScrollTarget = '';
        if (scrollEl) {
          requestAnimationFrame(() => scrollEl.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        }
      }

      const saveQuoteBtn = document.getElementById('cms-modal-save-quote');
      if (saveQuoteBtn) {
        saveQuoteBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const val = (id) => {
            const el = document.getElementById(id);
            return el ? el.value.trim() : '';
          };
          const amount = val('quote-amount');
          if (!amount) {
            global.WindallsApp.toast('Please enter the quoted price (AUD) first.', 'error');
            return;
          }
          const ref = val('quote-ref') || `QT-${new Date().getFullYear()}-${String(idx + 1).padStart(3, '0')}`;
          const basis = val('quote-basis') || 'Per Month (Ongoing)';
          const gst = val('quote-gst') || '+ GST';
          const inspectionDate = val('quote-inspection');
          const validUntil = val('quote-valid-until');
          const scope = val('quote-scope');
          const nowStamp = new Date().toISOString().slice(0, 10);

          let targetName = '';
          global.WindallsStore.update((d) => {
            const entry = d[col] && d[col][idx];
            if (!entry) return;
            targetName = entry.name || 'Client';
            const prevSent = entry.quote && entry.quote.sentAt;
            entry.quote = {
              ref,
              amount,
              basis,
              gst,
              inspectionDate,
              validUntil,
              scope,
              savedAt: nowStamp,
              sentAt: prevSent || ''
            };
            if (entry.status === 'new') entry.status = 'review';
          });
          pendingModalScrollTarget = 'cms-quote-share-card';
          global.WindallsStore.logActivity('Quotation Prepared', `Prepared quote ${ref} (${amount}) for ${targetName}.`);
          global.WindallsApp.toast(`Quotation ${ref} ready! Send via WhatsApp, Email or PDF below.`, 'success');
          rerenderFn();
        });
      }

      const markQuoteSent = (channel) => {
        if (!activeInboxModal) return;
        const { col, idx } = activeInboxModal;
        const today = new Date().toISOString().slice(0, 10);
        let targetName = '';
        let ref = '';
        global.WindallsStore.update((d) => {
          const entry = d[col] && d[col][idx];
          if (!entry) return;
          targetName = entry.name || 'Client';
          if (entry.quote) {
            entry.quote.sentAt = today;
            ref = entry.quote.ref || '';
          }
          if (entry.status === 'new') entry.status = 'review';
        });
        global.WindallsStore.logActivity('Quotation Sent', `Sent quotation ${ref} to ${targetName} via ${channel}.`);
      };

      const sendPostEmail = async ({ toEmail, clientName, quoteRef, subject, messageText, kind, quoteDetails, onDelivered }) => {
        let sentServer = false;
        if (location.protocol.startsWith('http')) {
          try {
            const resp = await fetch('api/send-quotation', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ toEmail, clientName, quoteRef, subject, messageText, kind, quoteDetails })
            });
            const json = await resp.json();
            if (json && json.ok) {
              sentServer = true;
            }
          } catch (err) {}
        }
        if (!sentServer) {
          openEmailFallback(toEmail, subject, messageText);
        }
        if (typeof onDelivered === 'function') onDelivered(sentServer);
      };

      const quoteWaBtn = document.getElementById('cms-modal-quote-wa');
      if (quoteWaBtn) {
        quoteWaBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const curItem = (global.WindallsStore.get()[col] || [])[idx];
          const msgBox = document.getElementById('cms-quote-msg-box');
          if (!curItem || !msgBox || !msgBox.value.trim()) return;
          const waText = msgBox.value.trim();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(waText).catch(() => {});
          }
          window.open(formatWhatsAppUrl(curItem.phone, waText), '_blank', 'noopener');
          markQuoteSent('WhatsApp');
          global.WindallsApp.toast('Opening WhatsApp with quotation — status updated to In Review!', 'success');
          rerenderFn();
        });
      }

      const quoteEmailBtn = document.getElementById('cms-modal-quote-email');
      if (quoteEmailBtn) {
        quoteEmailBtn.addEventListener('click', async () => {
          const { col, idx } = activeInboxModal;
          const st = global.WindallsStore.get();
          const curItem = (st[col] || [])[idx];
          const msgBox = document.getElementById('cms-quote-msg-box');
          if (!curItem || !curItem.email || !msgBox || !msgBox.value.trim()) return;
          const ref = (curItem.quote && curItem.quote.ref) || 'Quotation';
          const subject = `Windalls Commercial Cleaning Quotation — ${ref}${curItem.company ? ' (' + curItem.company + ')' : ''}`;
          const quoteDetails = buildQuotationDetailsPayload(curItem, curItem.quote);
          quoteEmailBtn.disabled = true;
          await sendPostEmail({
            toEmail: curItem.email,
            clientName: curItem.name,
            quoteRef: ref,
            subject,
            messageText: msgBox.value.trim(),
            kind: 'quotation',
            quoteDetails,
            onDelivered: (sentServer) => {
              markQuoteSent('Email');
              global.WindallsApp.toast(
                sentServer
                  ? `Branded HTML quotation emailed to ${curItem.email} — status In Review!`
                  : 'Opened Gmail compose with quotation — status In Review!',
                'success'
              );
            }
          });
          quoteEmailBtn.disabled = false;
          rerenderFn();
        });
      }

      const quotePdfBtn = document.getElementById('cms-modal-quote-pdf');
      if (quotePdfBtn) {
        quotePdfBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const st = global.WindallsStore.get();
          const curItem = (st[col] || [])[idx];
          if (!curItem || !curItem.quote) return;
          downloadBrandedQuotationPdf(curItem, curItem.quote, st);
          markQuoteSent('PDF Download');
          global.WindallsApp.toast('Branded Windalls Quotation PDF downloaded!', 'success');
          rerenderFn();
        });
      }

      const quotePrintBtn = document.getElementById('cms-modal-quote-print');
      if (quotePrintBtn) {
        quotePrintBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const st = global.WindallsStore.get();
          const curItem = (st[col] || [])[idx];
          if (!curItem || !curItem.quote) return;
          openQuotationPrintWindow(curItem, curItem.quote, st);
          markQuoteSent('Print View');
          rerenderFn();
        });
      }

      const replyWaBtn = document.getElementById('cms-modal-reply-wa');
      if (replyWaBtn) {
        replyWaBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const curItem = (global.WindallsStore.get()[col] || [])[idx];
          const bodyEl = document.getElementById('enq-reply-body');
          if (!curItem || !bodyEl || !bodyEl.value.trim()) return;
          const replyText = bodyEl.value.trim();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(replyText).catch(() => {});
          }
          window.open(formatWhatsAppUrl(curItem.phone, replyText), '_blank', 'noopener');
          const today = new Date().toISOString().slice(0, 10);
          global.WindallsStore.update((d) => {
            const entry = d[col] && d[col][idx];
            if (!entry) return;
            entry.lastReplyAt = today;
            entry.lastReplyBody = replyText;
            if (entry.status === 'new') entry.status = 'review';
          });
          global.WindallsStore.logActivity('Enquiry Replied', `Replied to ${curItem.name} via WhatsApp.`);
          global.WindallsApp.toast('Opening WhatsApp — status updated to In Review!', 'success');
          rerenderFn();
        });
      }

      const replyEmailBtn = document.getElementById('cms-modal-reply-email');
      if (replyEmailBtn) {
        replyEmailBtn.addEventListener('click', async () => {
          const { col, idx } = activeInboxModal;
          const curItem = (global.WindallsStore.get()[col] || [])[idx];
          const subjEl = document.getElementById('enq-reply-subject');
          const bodyEl = document.getElementById('enq-reply-body');
          if (!curItem || !curItem.email || !bodyEl || !bodyEl.value.trim()) return;
          const subject = (subjEl && subjEl.value.trim()) || `Re: ${curItem.subject || curItem.type || 'Windalls Enquiry'}`;
          const replyText = bodyEl.value.trim();
          const today = new Date().toISOString().slice(0, 10);

          replyEmailBtn.disabled = true;
          await sendPostEmail({
            toEmail: curItem.email,
            clientName: curItem.name,
            quoteRef: 'Reply',
            subject,
            messageText: replyText,
            kind: 'reply',
            onDelivered: (sentServer) => {
              global.WindallsStore.update((d) => {
                const entry = d[col] && d[col][idx];
                if (!entry) return;
                entry.lastReplyAt = today;
                entry.lastReplyBody = replyText;
                if (entry.status === 'new') entry.status = 'review';
              });
              global.WindallsStore.logActivity('Enquiry Replied', `Replied to ${curItem.name} via Email.`);
              global.WindallsApp.toast(
                sentServer
                  ? `Reply emailed to ${curItem.email} — status In Review!`
                  : 'Opened Gmail compose with reply — status In Review!',
                'success'
              );
            }
          });
          replyEmailBtn.disabled = false;
          rerenderFn();
        });
      }

      const markCompletedAfterShare = (channel) => {
        if (!activeInboxModal) return;
        const { col, idx } = activeInboxModal;
        const item = (global.WindallsStore.get()[col] || [])[idx];
        if (!item) return;
        global.WindallsStore.update((d) => {
          if (d[col] && d[col][idx]) d[col][idx].status = 'completed';
        });
        global.WindallsStore.logActivity('Enquiry Completed', `Shared credentials via ${channel} — auto-marked ${item.name} as Completed.`);
      };

      const completeGenBtn = document.getElementById('cms-modal-complete-gen');
      if (completeGenBtn && isOwner) {
        completeGenBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const curItem = (global.WindallsStore.get()[col] || [])[idx];
          if (!curItem) return;
          const res = global.WindallsStore.provisionClientLogin({
            name: curItem.name,
            email: curItem.email,
            organisation: curItem.company || curItem.name
          });
          if (!res.ok) {
            global.WindallsApp.toast(res.error, 'error');
            return;
          }
          const info = saveLinkedProject(curItem, 'completed');
          global.WindallsStore.update((d) => {
            if (d[col] && d[col][idx]) {
              d[col][idx].generatedUserCode = res.user.userCode;
              d[col][idx].generatedPassword = res.password;
            }
          });
          pendingModalScrollTarget = 'cms-generated-share-card';
          global.WindallsStore.logActivity('Completed & Credentials Ready', `Completed ${curItem.name} (${info.projId}) & generated login ${res.user.userCode}.`);
          global.WindallsApp.toast(`Project ${info.projId} ready! Share credentials below.`, 'success');
          rerenderFn();
        });
      }

      const sendInviteBtn = document.getElementById('cms-modal-send-invite');
      if (sendInviteBtn && isOwner) {
        sendInviteBtn.addEventListener('click', async () => {
          const { col, idx } = activeInboxModal;
          const st = global.WindallsStore.get();
          const curItem = (st[col] || [])[idx];
          if (!curItem || !curItem.email) return;
          const u = (st.users || []).find((x) => x.email.trim().toLowerCase() === curItem.email.trim().toLowerCase());
          const loginUrl = location.protocol.startsWith('http') ? `${location.origin}/#/login` : 'https://windalls.com.au/#/login';
          const pw = curItem.generatedPassword || (u && u.password) || '';
          const userCode = (u && u.userCode) || curItem.generatedUserCode || '';
          const projName = (document.getElementById('onboard-proj-name') && document.getElementById('onboard-proj-name').value) || 'Commercial Cleaning Programme';
          const startDate = (document.getElementById('onboard-start-date') && document.getElementById('onboard-start-date').value) || 'TBA';
          const deadline = (document.getElementById('onboard-deadline') && document.getElementById('onboard-deadline').value) || 'Ongoing';
          const projectHead = (document.getElementById('onboard-head') && document.getElementById('onboard-head').value) || 'Windalls Operations Team';
          const msgBox = document.getElementById('cms-welcome-msg-box');
          const messageText = msgBox ? msgBox.value : '';

          if (!pw) {
            global.WindallsApp.toast('Click "Complete & Generate Credentials" first.', 'info');
            return;
          }

          sendInviteBtn.disabled = true;
          let sentServer = false;
          if (location.protocol.startsWith('http')) {
            try {
              const resp = await fetch('api/send-portal-invite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  toEmail: curItem.email,
                  clientName: curItem.name,
                  loginUrl,
                  userCode,
                  password: pw,
                  projectName: projName,
                  startDate,
                  deadline,
                  projectHead,
                  messageText
                })
              });
              const json = await resp.json();
              if (json && json.ok) {
                sentServer = true;
                global.WindallsApp.toast(`Email sent automatically to ${curItem.email} — Marked Completed!`, 'success');
              }
            } catch (err) {}
          }
          sendInviteBtn.disabled = false;

          if (!sentServer) {
            openEmailFallback(curItem.email, `Your Windalls Client Portal Access — ${projName}`, messageText);
            global.WindallsApp.toast('Opened Gmail compose — status updated to Completed!', 'success');
          }
          markCompletedAfterShare('Email');
          rerenderFn();
        });
      }

      const sendWaBtn = document.getElementById('cms-modal-send-wa');
      if (sendWaBtn && isOwner) {
        sendWaBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const st = global.WindallsStore.get();
          const curItem = (st[col] || [])[idx];
          if (!curItem) return;
          const msgBox = document.getElementById('cms-welcome-msg-box');
          const waText = msgBox ? msgBox.value : '';
          if (!waText) return;

          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(waText).catch(() => {});
          }
          window.open(formatWhatsAppUrl(curItem.phone, waText), '_blank', 'noopener');
          markCompletedAfterShare('WhatsApp');
          global.WindallsApp.toast('Opening WhatsApp — status updated to Completed!', 'success');
          rerenderFn();
        });
      }

      const pdfBtn = document.getElementById('cms-modal-download-pdf');
      if (pdfBtn && isOwner) {
        pdfBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const curItem = (global.WindallsStore.get()[col] || [])[idx];
          const msgBox = document.getElementById('cms-welcome-msg-box');
          if (!curItem || !msgBox) return;
          const safeName = (curItem.name || 'Client').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
          downloadWindallsPdf({
            subtitle: 'Client Portal Access & Project Confirmation',
            text: msgBox.value,
            headings: ['PROJECT DETAILS', 'CLIENT PORTAL LOGIN'],
            filename: `Windalls-Portal-${safeName}.pdf`
          });
          markCompletedAfterShare('PDF Download');
          global.WindallsApp.toast('Downloaded PDF — status updated to Completed!', 'success');
          rerenderFn();
        });
      }

      const archBtn = document.getElementById('cms-modal-archive');
      if (archBtn) {
        archBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const curItem = (global.WindallsStore.get()[col] || [])[idx];
          if (!curItem) return;
          const nextSt = curItem.status === 'archived' ? 'review' : 'archived';
          global.WindallsStore.update((d) => {
            if (d[col] && d[col][idx]) d[col][idx].status = nextSt;
          });
          global.WindallsStore.logActivity('Enquiry ' + (nextSt === 'archived' ? 'Archived' : 'Restored'), `${curItem.name} moved to ${nextSt}.`);
          if (nextSt === 'archived') activeInboxModal = null;
          global.WindallsApp.toast(nextSt === 'archived' ? 'Enquiry archived.' : 'Restored to In Review.', 'info');
          rerenderFn();
        });
      }

      const saveNoteBtn = document.getElementById('cms-modal-save-note');
      const noteInput = document.getElementById('cms-modal-note-input');
      if (saveNoteBtn && noteInput) {
        saveNoteBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const noteVal = noteInput.value.trim();
          global.WindallsStore.update((d) => {
            if (d[col] && d[col][idx]) d[col][idx].internalNote = noteVal;
          });
          global.WindallsStore.logActivity('Follow-up Note Saved', `Added internal note on ${col} #${idx + 1}.`);
          global.WindallsApp.toast('Follow-up note saved!', 'success');
          rerenderFn();
        });
      }

      const completeBtn = document.getElementById('cms-modal-mark-complete');
      if (completeBtn) {
        completeBtn.addEventListener('click', () => {
          const { col, idx } = activeInboxModal;
          const curItem = (global.WindallsStore.get()[col] || [])[idx];
          if (!curItem) return;
          if (isOwner && curItem.linkedProjectId && document.getElementById('onboard-proj-name')) {
            saveLinkedProject(curItem, 'completed');
          } else {
            global.WindallsStore.update((d) => {
              if (d[col] && d[col][idx]) d[col][idx].status = 'completed';
            });
          }
          global.WindallsStore.logActivity('Enquiry Completed', `${curItem.name || 'Enquiry'} marked as Completed.`);
          global.WindallsApp.toast('Marked as Completed!', 'success');
          rerenderFn();
        });
      }
    }

    document.querySelectorAll('[data-select-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const [col, idx] = sel.getAttribute('data-select-status').split(':');
        const nextSt = sel.value;
        global.WindallsStore.update((d) => {
          const item = d[col][Number(idx)];
          if (item) item.status = nextSt;
        });
        global.WindallsStore.logActivity('Enquiry Status Changed', `Updated ${col} item #${Number(idx) + 1} to "${nextSt}".`);
        global.WindallsApp.toast(`Status updated to ${nextSt}`, 'success');
        rerenderFn();
      });
    });
    if (isOwner) {
      document.querySelectorAll('[data-del-inbox]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const [col, idxStr] = btn.getAttribute('data-del-inbox').split(':');
          const idx = Number(idxStr);
          global.WindallsStore.update((d) => {
            if (Array.isArray(d[col]) && idx >= 0 && idx < d[col].length) {
              d[col].splice(idx, 1);
            }
          });
          if (activeInboxModal && activeInboxModal.col === col) {
            activeInboxModal = null;
          }
          global.WindallsStore.logActivity('Inbox Item Deleted', `Removed entry from ${col}.`);
          global.WindallsApp.toast('Enquiry deleted.', 'info');
          rerenderFn();
        });
      });
    }
  }

  function bindAdmin(rerenderFn) {
    const closeDrawer = bindPortalDrawer('#/login');

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeAdminTab = btn.getAttribute('data-admin-tab');
        closeDrawer();
        rerenderFn();
      });
    });

    const doExport = () => {
      global.WindallsStore.exportJSON();
      global.WindallsStore.logActivity('Backup Exported', 'Downloaded windalls-site-data.json backup.');
      global.WindallsApp.toast('Exported windalls-site-data.json', 'success');
    };
    const exp1 = document.getElementById('cms-export-btn');
    const exp2 = document.getElementById('cms-export-btn-2');
    if (exp1) exp1.addEventListener('click', doExport);
    if (exp2) exp2.addEventListener('click', doExport);

    const impInput = document.getElementById('cms-import-input');
    if (impInput) {
      impInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            global.WindallsStore.importJSON(reader.result);
            global.WindallsStore.logActivity('Backup Imported', 'Restored site data from JSON backup.');
            global.WindallsApp.toast('CMS data imported successfully!', 'success');
            rerenderFn();
          } catch (err) {
            global.WindallsApp.toast('Import failed: ' + err.message, 'error');
          }
        };
        reader.readAsText(file);
      });
    }

    const clearLogsBtn = document.getElementById('cms-clear-logs-btn');
    if (clearLogsBtn) {
      clearLogsBtn.addEventListener('click', () => {
        if (confirm('Clear all recorded activity tracking logs?')) {
          global.WindallsStore.update((d) => { d.activityLogs = []; });
          global.WindallsStore.logActivity('Logs Cleared', 'Owner cleared older tracking entries.');
          rerenderFn();
        }
      });
    }

    const resetBtn = document.getElementById('cms-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm('Reset all Windalls website content, logos and images back to defaults?')) {
          global.WindallsStore.resetToDefaults();
          global.WindallsApp.toast('Website content reset to defaults.', 'info');
          rerenderFn();
        }
      });
    }

    bindPortalCmsActions(rerenderFn, { isOwner: true });

    // Owner: Create New Account Form & Generate Password
    const genPwBtn = document.getElementById('owner-gen-user-pw');
    const pwInput = document.getElementById('owner-create-pw');
    if (genPwBtn && pwInput) {
      genPwBtn.addEventListener('click', () => {
        pwInput.value = global.WindallsStore.generatePassword();
      });
    }
    const createUserForm = document.getElementById('owner-create-user-form');
    if (createUserForm) {
      createUserForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(createUserForm);
        const res = global.WindallsStore.createAccount({
          name: String(fd.get('name') || ''),
          role: String(fd.get('role') || 'client'),
          email: String(fd.get('email') || ''),
          phone: String(fd.get('phone') || ''),
          userCode: String(fd.get('userCode') || ''),
          organisation: String(fd.get('organisation') || ''),
          password: String(fd.get('password') || ''),
          status: 'active'
        });
        if (!res.ok) {
          global.WindallsApp.toast(res.error, 'error');
          return;
        }
        activeUserCredsModalId = res.user.id;
        global.WindallsApp.toast(`Account created! ID: ${res.user.userCode}`, 'success');
        rerenderFn();
      });
    }

    document.querySelectorAll('[data-user-creds]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeUserCredsModalId = btn.getAttribute('data-user-creds');
        rerenderFn();
      });
    });

    document.querySelectorAll('[data-track-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-track-user');
        activeUserCredsModalId = null;
        activeTrackingFilter = uid ? `user:${uid}` : 'all';
        activeAdminTab = 'tracking';
        rerenderFn();
      });
    });

    document.querySelectorAll('[data-tracking-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTrackingFilter = btn.getAttribute('data-tracking-filter') || 'all';
        rerenderFn();
      });
    });
    const trackingSel = document.getElementById('tracking-user-select');
    if (trackingSel) {
      trackingSel.addEventListener('change', () => {
        activeTrackingFilter = trackingSel.value || 'all';
        rerenderFn();
      });
    }

    const userCredsModalEl = document.getElementById('cms-user-creds-modal');
    if (userCredsModalEl && activeUserCredsModalId) {
      const closeUserModal = () => {
        activeUserCredsModalId = null;
        rerenderFn();
      };
      const ux = document.getElementById('cms-user-creds-close-x');
      const ub = document.getElementById('cms-user-creds-close-btn');
      if (ux) ux.addEventListener('click', closeUserModal);
      if (ub) ub.addEventListener('click', closeUserModal);
      userCredsModalEl.addEventListener('click', (e) => {
        if (e.target === userCredsModalEl) closeUserModal();
      });
      if (activeUserCredsEscHandler) {
        document.removeEventListener('keydown', activeUserCredsEscHandler);
      }
      activeUserCredsEscHandler = (e) => {
        if (e.key === 'Escape') {
          document.removeEventListener('keydown', activeUserCredsEscHandler);
          activeUserCredsEscHandler = null;
          if (activeUserCredsModalId) closeUserModal();
        }
      };
      document.addEventListener('keydown', activeUserCredsEscHandler);

      const regenBtn = document.getElementById('cms-user-regen-pw');
      if (regenBtn) {
        regenBtn.addEventListener('click', () => {
          const r = global.WindallsStore.resetUserPassword(activeUserCredsModalId);
          if (r.ok) {
            global.WindallsApp.toast(`New password generated for ${r.user.userCode || r.user.name}!`, 'success');
            rerenderFn();
          }
        });
      }

      const saveUserPhoneIfChanged = (uid) => {
        const phEl = document.getElementById('cms-user-creds-phone');
        const ph = phEl ? phEl.value.trim() : '';
        if (phEl) {
          global.WindallsStore.update((d) => {
            const target = (d.users || []).find((x) => x.id === uid);
            if (target && target.phone !== ph) target.phone = ph;
          });
        }
        return ph;
      };

      const copyBtn = document.getElementById('cms-user-copy-creds');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          const box = document.getElementById('cms-user-welcome-box');
          if (!box) return;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(box.value).catch(() => {});
          }
          global.WindallsApp.toast('Portal credentials copied to clipboard!', 'success');
        });
      }

      const waUserBtn = document.getElementById('cms-user-send-wa');
      if (waUserBtn) {
        waUserBtn.addEventListener('click', () => {
          const box = document.getElementById('cms-user-welcome-box');
          if (!box) return;
          const ph = saveUserPhoneIfChanged(activeUserCredsModalId);
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(box.value).catch(() => {});
          }
          window.open(formatWhatsAppUrl(ph, box.value), '_blank', 'noopener');
          global.WindallsApp.toast('Opening WhatsApp with login details!', 'success');
        });
      }

      const emailUserBtn = document.getElementById('cms-user-send-email');
      if (emailUserBtn) {
        emailUserBtn.addEventListener('click', async () => {
          const u = (global.WindallsStore.get().users || []).find((x) => x.id === activeUserCredsModalId);
          const box = document.getElementById('cms-user-welcome-box');
          if (!u || !u.email || !box) return;
          saveUserPhoneIfChanged(activeUserCredsModalId);
          const subj = `Your Windalls Portal Access (${u.userCode || u.role})`;
          emailUserBtn.disabled = true;
          let sentServer = false;
          if (location.protocol.startsWith('http')) {
            try {
              const resp = await fetch('api/send-quotation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  toEmail: u.email,
                  clientName: u.name,
                  quoteRef: u.userCode || 'Access',
                  subject: subj,
                  messageText: box.value,
                  kind: 'reply'
                })
              });
              const json = await resp.json();
              if (json && json.ok) sentServer = true;
            } catch (err) {}
          }
          emailUserBtn.disabled = false;
          if (!sentServer) {
            openEmailFallback(u.email, subj, box.value);
            global.WindallsApp.toast('Opened Gmail compose with access details!', 'success');
          } else {
            global.WindallsApp.toast(`Access details emailed to ${u.email}!`, 'success');
          }
        });
      }
    }

    // Owner: User Role Filter
    document.querySelectorAll('[data-user-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeUserRoleFilter = btn.getAttribute('data-user-filter') || 'all';
        rerenderFn();
      });
    });

    // Owner: Role Selector
    document.querySelectorAll('[data-change-role]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const idx = Number(sel.getAttribute('data-change-role'));
        const newRole = sel.value;
        let userName = '';
        global.WindallsStore.update((d) => {
          if (d.users[idx] && d.users[idx].role !== 'admin') {
            d.users[idx].role = newRole;
            userName = d.users[idx].name;
          }
        });
        global.WindallsStore.logActivity('Role Updated', `Changed ${userName} role to ${newRole}.`);
        global.WindallsApp.toast(`${userName} is now ${newRole}.`, 'success');
        rerenderFn();
      });
    });

    // Owner Credentials Update
    const adminCredsForm = document.getElementById('admin-creds-form');
    if (adminCredsForm) {
      adminCredsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(adminCredsForm);
        const pw = String(fd.get('password') || '');
        const cpw = String(fd.get('confirmPassword') || '');
        if (pw && pw !== cpw) {
          global.WindallsApp.toast('New passwords do not match.', 'error');
          return;
        }
        const res = global.WindallsStore.updateAdminCredentials({
          userId: adminCredsForm.getAttribute('data-admin-user-id'),
          name: String(fd.get('name') || ''),
          email: String(fd.get('email') || ''),
          password: pw || ''
        });
        if (!res.ok) {
          global.WindallsApp.toast(res.error, 'error');
          return;
        }
        global.WindallsApp.toast('Owner login details updated!', 'success');
        rerenderFn();
      });
    }

    // Owner: Approve / Reject / Suspend / Delete Users
    document.querySelectorAll('[data-set-user-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [idxStr, nextStatus] = btn.getAttribute('data-set-user-status').split(':');
        const i = Number(idxStr);
        let targetName = '';
        global.WindallsStore.update((d) => {
          if (d.users[i] && d.users[i].role !== 'admin') {
            d.users[i].status = nextStatus;
            targetName = d.users[i].name;
          }
        });
        global.WindallsStore.logActivity('Account Status Updated', `${targetName} marked as ${nextStatus}.`);
        global.WindallsApp.toast(`${targetName}: ${nextStatus}`, nextStatus === 'active' ? 'success' : 'info');
        rerenderFn();
      });
    });
    document.querySelectorAll('[data-del-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-del-user'));
        let removedName = '';
        global.WindallsStore.update((d) => {
          if (d.users[i] && d.users[i].role !== 'admin') {
            removedName = d.users[i].name;
            d.users.splice(i, 1);
          }
        });
        if (removedName) {
          global.WindallsStore.logActivity('Account Deleted', `Deleted portal user ${removedName}.`);
          global.WindallsApp.toast(`Deleted account for ${removedName}.`, 'info');
        }
        rerenderFn();
      });
    });
  }

  /* ========================================================================
     STAFF OPERATIONS PORTAL (Website Maintenance, Mail Inbox & Notifications)
     Strictly hides Danger Zone, Audit Tracking & Owner/Staff/Client People Admin
     ======================================================================== */
  function renderStaffPortal(data, session) {
    const b = data.brand || {};
    const newProposals = (data.proposals || []).filter((p) => p.status === 'new').length;
    const newEnquiries = (data.enquiries || []).filter((e) => e.status === 'new').length;
    const newApps = (data.applications || []).filter((a) => a.status === 'new' || a.status === 'review').length;
    const totalMailUnread = newProposals + newEnquiries + newApps;
    const pendingEmployees = (data.users || []).filter((u) => u.role === 'employee' && u.status === 'pending').length;
    const projectsCount = ((data.portalData && data.portalData.projects) || []).length;

    const navGroups = [
      {
        heading: 'Staff Operations',
        items: [
          { id: 'staff-overview', label: 'Notifications & Alerts', ic: 'grid', count: totalMailUnread + pendingEmployees || null },
          { id: 'inbox', label: 'Mail & Enquiries', ic: 'inbox', count: totalMailUnread || null },
          { id: 'projects', label: 'Projects', ic: 'building', count: projectsCount },
          { id: 'emp-approvals', label: 'Employee Approvals', ic: 'user', count: pendingEmployees || null }
        ]
      },
      {
        heading: 'Website Maintenance',
        items: [
          { id: 'logos-media', label: 'Logos & All Images', ic: 'sparkles' },
          { id: 'brand', label: 'Brand & Contact Info', ic: 'settings' },
          { id: 'home', label: '01 · Home Page', ic: 'home' },
          { id: 'about', label: '02 · About Windalls', ic: 'building' },
          { id: 'services', label: '03 · Our Services', ic: 'layers' },
          { id: 'industries', label: '04 · Industries (14)', ic: 'globe' },
          { id: 'approach-quality', label: '05–06 · Approach & Quality', ic: 'shieldCheck' },
          { id: 'insights', label: '07 · Insights Blog', ic: 'fileText', count: (data.insights || []).length },
          { id: 'careers', label: '08 · Careers & Sites', ic: 'user' }
        ]
      }
    ];

    const tabTitles = {
      'staff-overview': 'Staff Notifications & Operations',
      'inbox': 'Mail, Proposals & Enquiries Handling',
      'projects': 'Active Projects, Shifts & Tasks',
      'emp-approvals': 'Employee Access Requests',
      'logos-media': 'Website Media & Image Maintenance',
      'brand': 'Brand & Contact Details',
      'home': '01 · Home Page Maintenance',
      'about': '02 · About Windalls Maintenance',
      'services': '03 · Services Maintenance',
      'industries': '04 · Industries Maintenance',
      'approach-quality': '05–06 · Approach & Quality Maintenance',
      'insights': '07 · Insights Blog Maintenance',
      'careers': '08 · Careers & Sites Maintenance'
    };

    return `
      <div class="portal-shell">
        <div class="portal-backdrop" id="portal-backdrop"></div>
        <aside class="portal-sidebar" id="portal-sidebar">
          <div class="portal-sidebar-header">
            <a href="#/" style="display:flex;align-items:center;gap:9px;min-width:0;">
              <img src="${esc(b.logoMark || 'assets/logos/windalls-mark-blue-white.svg')}" alt="" style="width:26px;height:26px;object-fit:contain;flex-shrink:0;" />
              <img src="${esc(b.logoWordmarkWhite || 'assets/logos/windalls-wordmark-white.svg')}" alt="Windalls" style="height:18px;width:auto;object-fit:contain;" />
            </a>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
              <span class="portal-role-tag">Staff</span>
              <button type="button" class="portal-sidebar-close" id="portal-sidebar-close" aria-label="Close Menu">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>

          <nav class="portal-nav">
            ${navGroups.map((g) => `
              <div class="portal-nav-section">${g.heading}</div>
              ${g.items.map((item) => `
                <button type="button" class="portal-nav-btn ${activeStaffTab === item.id ? 'is-active' : ''}" data-staff-tab="${item.id}">
                  <span class="portal-nav-btn-left">${icon(item.ic, 16)}<span>${item.label}</span></span>
                  ${item.count ? `<span class="portal-nav-count">${item.count}</span>` : ''}
                </button>
              `).join('')}
            `).join('')}
          </nav>

          <div class="portal-sidebar-footer">
            <a href="mailto:${esc(b.email || 'service@windalls.com.au')}" class="portal-nav-btn">
              <span class="portal-nav-btn-left">${icon('mail', 16)}<span>Support (${esc(b.email || 'service@windalls.com.au')})</span></span>
            </a>
            <a href="#/" class="portal-nav-btn">
              <span class="portal-nav-btn-left">${icon('eye', 16)}<span>View Live Website</span></span>
            </a>
            <button type="button" class="portal-nav-btn" id="portal-logout-btn">
              <span class="portal-nav-btn-left">${icon('logout', 16)}<span>Sign Out (${esc(session.name.split(' ')[0])})</span></span>
            </button>
          </div>
        </aside>

        <div class="portal-main">
          <header class="portal-topbar">
            <div class="portal-topbar-left">
              <button type="button" class="portal-mobile-toggle" id="portal-mobile-toggle" aria-label="Toggle Menu">${icon('menu', 20)}</button>
              <div class="portal-topbar-title-wrap">
                <div class="portal-topbar-title">${esc(tabTitles[activeStaffTab] || 'Staff Workspace')}</div>
                <div class="portal-topbar-sub">Staff ID: ${esc(session.userCode || 'STF')} · ${esc(session.name)}</div>
              </div>
            </div>
            <div class="portal-topbar-actions">
              <a href="#/" class="btn-sm is-blue">${icon('eye', 15)} <span>Live Site</span></a>
            </div>
          </header>

          <main class="portal-content">
            ${renderStaffTabBody(activeStaffTab, data, session)}
          </main>
        </div>
      </div>
    `;
  }

  function renderStaffTabBody(tab, data, session) {
    const allowedCms = ['logos-media', 'brand', 'home', 'about', 'services', 'industries', 'approach-quality', 'insights', 'careers'];
    if (allowedCms.includes(tab)) {
      return renderAdminTabBody(tab, data, session);
    }
    if (tab === 'inbox' || tab === 'projects') {
      return renderCommonOperationsTab(tab, data, { isOwner: false });
    }
    if (tab === 'emp-approvals') {
      const empUsers = (data.users || []).map((u, idx) => ({ u, idx })).filter(({ u }) => u.role === 'employee');
      return `
        <div class="cms-panel">
          <div class="cms-panel-header">
            <div>
              <span class="cms-section-badge">Employee Onboarding</span>
              <h2 class="h5-body">Employee Access Approvals (${empUsers.length})</h2>
              <p class="body-r" style="font-size:0.84rem;">Approve or decline field employee portal requests so approved staff can view their assigned work.</p>
            </div>
          </div>
          <div class="cms-table-wrap">
            <table class="cms-table">
              <thead><tr><th>Employee ID</th><th>Name</th><th>Email</th><th>Team</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${empUsers.map(({ u, idx }) => `
                  <tr>
                    <td data-label="Employee ID"><span class="card-num-badge">${esc(u.userCode || u.id)}</span></td>
                    <td data-label="Name"><strong>${esc(u.name)}</strong></td>
                    <td data-label="Email" style="word-break:break-word;">${esc(u.email)}</td>
                    <td data-label="Team">${esc(u.organisation || 'Field Team')}</td>
                    <td data-label="Status"><span class="status-badge is-${esc(u.status === 'rejected' || u.status === 'suspended' ? 'draft' : u.status)}">${esc(u.status)}</span></td>
                    <td data-label="Action">
                      <div class="cms-table-actions">
                        ${u.status !== 'active' ? `<button type="button" class="btn-sm is-success" data-staff-emp-status="${idx}:active">Approve Employee</button>` : '<span style="font-size:0.78rem;color:#15803D;font-weight:600;">Active Access</span>'}
                        ${u.status === 'pending' ? `<button type="button" class="btn-sm is-danger" data-staff-emp-status="${idx}:rejected">Decline</button>` : ''}
                      </div>
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="6" class="cms-td-empty" style="color:var(--w-g500);">No employee accounts found.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // Default: staff-overview
    const proposals = data.proposals || [];
    const enquiries = data.enquiries || [];
    const apps = data.applications || [];
    const pendingEmp = (data.users || []).filter((u) => u.role === 'employee' && u.status === 'pending');
    const projects = (data.portalData && data.portalData.projects) || [];
    const notifications = [
      ...proposals.filter((p) => p.status === 'new').map((p) => ({ tag: 'Proposal Mail', title: `${p.name} (${p.company})`, sub: `${p.serviceType} · ${p.date}`, target: 'inbox' })),
      ...enquiries.filter((e) => e.status === 'new').map((e) => ({ tag: 'Contact Mail', title: `${e.subject} — ${e.name}`, sub: `${e.category} · ${e.date}`, target: 'inbox' })),
      ...apps.filter((a) => a.status === 'new' || a.status === 'review').map((a) => ({ tag: a.type, title: a.name, sub: `${a.location} · ${a.date}`, target: 'inbox' })),
      ...pendingEmp.map((u) => ({ tag: 'Employee Request', title: `${u.name} (${u.email})`, sub: `Waiting approval · ${u.organisation || 'Field Team'}`, target: 'emp-approvals' }))
    ];

    return `
      <div class="admin-hero-banner">
        <div>
          <span class="label-caps" style="color:#8FC4FF;margin-bottom:6px;">Windalls Staff Operations · ${esc(session.userCode || 'STF')}</span>
          <h1>Welcome, ${esc(session.name)}.</h1>
          <p>Handle incoming mail &amp; client enquiries, approve pending employee portal requests, coordinate project schedules, and keep website pages maintained.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn-sm is-white" data-staff-tab="inbox">${icon('inbox', 15)} <span>Open Mail &amp; Enquiries</span></button>
          <button type="button" class="btn-sm is-blue" style="border:1px solid rgba(255,255,255,0.28);" data-staff-tab="projects">${icon('building', 15)} <span>Projects</span></button>
        </div>
      </div>

      <div class="admin-stats-grid">
        <div class="admin-stat-card">
          <span class="label-caps">Unread Mail / Leads</span>
          <div class="admin-stat-val">${proposals.filter((p) => p.status === 'new').length + enquiries.filter((e) => e.status === 'new').length}</div>
        </div>
        <div class="admin-stat-card">
          <span class="label-caps">Pending Employees</span>
          <div class="admin-stat-val">${pendingEmp.length}</div>
        </div>
        <div class="admin-stat-card">
          <span class="label-caps">Active Projects</span>
          <div class="admin-stat-val">${projects.length}</div>
        </div>
        <div class="admin-stat-card">
          <span class="label-caps">Published Articles</span>
          <div class="admin-stat-val">${(data.insights || []).filter((a) => a.published !== false).length}</div>
        </div>
      </div>

      <div class="cms-panel">
        <div class="cms-panel-header">
          <div>
            <span class="cms-section-badge">Live Alerts</span>
            <h2 class="h5-body">Notifications &amp; Action Queue (${notifications.length})</h2>
          </div>
        </div>
        <div class="cms-activity-list">
          ${notifications.map((n) => `
            <div class="cms-activity-row cms-notif-row">
              <div>
                <div class="cms-activity-meta">
                  <span class="status-badge is-new">${esc(n.tag)}</span>
                  <strong>${esc(n.title)}</strong>
                </div>
                <div style="font-size:0.82rem;color:var(--w-g500);margin-top:3px;">${esc(n.sub)}</div>
              </div>
              <button type="button" class="btn-sm is-ghost" data-staff-tab="${n.target}">Handle</button>
            </div>
          `).join('') || '<p class="body-r" style="color:var(--w-g500);">All caught up — no pending alerts or unread enquiries.</p>'}
        </div>
      </div>
    `;
  }

  function bindStaffPortal(rerenderFn) {
    const closeDrawer = bindPortalDrawer('#/login');

    document.querySelectorAll('[data-staff-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStaffTab = btn.getAttribute('data-staff-tab');
        closeDrawer();
        rerenderFn();
      });
    });

    bindPortalCmsActions(rerenderFn, { isOwner: false });

    document.querySelectorAll('[data-staff-emp-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [idxStr, nextStatus] = btn.getAttribute('data-staff-emp-status').split(':');
        const i = Number(idxStr);
        let empName = '';
        global.WindallsStore.update((d) => {
          if (d.users[i] && d.users[i].role === 'employee') {
            d.users[i].status = nextStatus;
            empName = d.users[i].name;
          }
        });
        global.WindallsStore.logActivity('Employee Approval', `Staff marked employee ${empName} as ${nextStatus}.`);
        global.WindallsApp.toast(`${empName}: ${nextStatus === 'active' ? 'Approved' : 'Declined'}`, nextStatus === 'active' ? 'success' : 'info');
        rerenderFn();
      });
    });
  }

  /* ========================================================================
     CLIENT PROJECT PORTAL & EMPLOYEE WORKSPACE
     ======================================================================== */
  function renderClientPortal(data, session) {
    const pd = data.portalData || {};
    const b = data.brand || {};
    const allProjects = pd.projects || [];
    const matchedProjects = allProjects.filter((pr) =>
      pr.clientEmail && session.email && pr.clientEmail.trim().toLowerCase() === session.email.trim().toLowerCase()
    );
    const projects = session.role === 'admin' ? allProjects : matchedProjects;

    return `
      <div class="portal-shell">
        <div class="portal-backdrop" id="portal-backdrop"></div>
        <aside class="portal-sidebar" id="portal-sidebar">
          <div class="portal-sidebar-header">
            <a href="#/" style="display:flex;align-items:center;gap:9px;min-width:0;">
              <img src="${esc(b.logoMark || 'assets/logos/windalls-mark-blue-white.svg')}" alt="" style="width:26px;height:26px;flex-shrink:0;" />
              <img src="${esc(b.logoWordmarkWhite || 'assets/logos/windalls-wordmark-white.svg')}" alt="Windalls" style="height:18px;width:auto;" />
            </a>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
              <span class="portal-role-tag">Client</span>
              <button type="button" class="portal-sidebar-close" id="portal-sidebar-close" aria-label="Close Menu">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>
          <nav class="portal-nav">
            <div class="portal-nav-section">Client Portal</div>
            <a href="#/portal/client" class="portal-nav-btn is-active"><span class="portal-nav-btn-left">${icon('building', 17)}<span>My Projects &amp; Team</span></span></a>
            <a href="#/request-proposal" class="portal-nav-btn"><span class="portal-nav-btn-left">${icon('sparkles', 17)}<span>Request Additional Service</span></span></a>
            <a href="#/contact" class="portal-nav-btn"><span class="portal-nav-btn-left">${icon('chat', 17)}<span>Contact Operations</span></span></a>
          </nav>
          <div class="portal-sidebar-footer">
            <a href="mailto:${esc(b.email || 'service@windalls.com.au')}" class="portal-nav-btn"><span class="portal-nav-btn-left">${icon('mail', 17)}<span>Support: ${esc(b.email || 'service@windalls.com.au')}</span></span></a>
            <a href="#/" class="portal-nav-btn"><span class="portal-nav-btn-left">${icon('eye', 17)}<span>Main Website</span></span></a>
            <button type="button" class="portal-nav-btn" id="portal-logout-btn"><span class="portal-nav-btn-left">${icon('logout', 17)}<span>Sign Out</span></span></button>
          </div>
        </aside>
        <div class="portal-main">
          <header class="portal-topbar">
            <div class="portal-topbar-left">
              <button type="button" class="portal-mobile-toggle" id="portal-mobile-toggle" aria-label="Toggle Menu">${icon('menu', 20)}</button>
              <div class="portal-topbar-title-wrap">
                <div class="portal-topbar-title">Welcome, ${esc(session.name)}</div>
                <div class="portal-topbar-sub">${esc(session.organisation || 'Windalls Commercial Client')} · ${esc(session.userCode || 'Client')} · Support: ${esc(b.email || 'service@windalls.com.au')}</div>
              </div>
            </div>
            <span class="status-badge is-active">${projects.length} Active Project${projects.length === 1 ? '' : 's'}</span>
          </header>
          <main class="portal-content">
            <div class="admin-hero-banner">
              <div>
                <span class="label-caps" style="color:#8FC4FF;margin-bottom:6px;">Client Project Transparency · ${esc(session.organisation || session.name)}</span>
                <h1>Track Your Project Team, Dates &amp; Quality Standards.</h1>
                <p>View live progress on your sites, who leads your operations, which specialists are working on-site, start dates, deadlines, and compliance packs.</p>
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <a href="#/request-proposal" class="btn-sm is-white">${icon('plus', 15)} <span>Request Extra Service</span></a>
              </div>
            </div>

            ${projects.map((pr) => {
              const workers = String(pr.workersText || '').split(',').map((w) => w.trim()).filter(Boolean);
              const pct = Math.max(0, Math.min(100, Number(pr.progress || 0)));
              return `
                <div class="cms-panel client-project-card">
                  <div class="cms-panel-header">
                    <div>
                      <span class="cms-section-badge">${esc(pr.id || 'PROJECT')}</span>
                      <h2 class="h5-body">${esc(pr.name)}</h2>
                    </div>
                    <span class="status-badge is-${pr.status === 'Completed' || pr.status === 'Active' ? 'active' : 'new'}">${esc(pr.status || 'Active')}</span>
                  </div>

                  <div class="client-progress-box">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                      <span style="font-size:0.82rem;font-weight:600;color:var(--w-navy);">Programme Progress &amp; Quality</span>
                      <strong style="font-size:0.86rem;color:var(--w-blue);">${pct}% · ${esc(pr.inspectionScore || 'On Track')}</strong>
                    </div>
                    <div class="client-progress-track">
                      <div class="client-progress-fill" style="width:${pct}%;"></div>
                    </div>
                  </div>

                  <div class="client-meta-grid">
                    <div class="client-meta-tile">
                      <span class="label-caps">Start Date</span>
                      <strong>${esc(pr.startDate || 'TBA')}</strong>
                    </div>
                    <div class="client-meta-tile">
                      <span class="label-caps">Deadline / Term End</span>
                      <strong>${esc(pr.deadline || 'Ongoing')}</strong>
                    </div>
                    <div class="client-meta-tile">
                      <span class="label-caps">Service Schedule</span>
                      <strong>${esc(pr.schedule || 'Scheduled')}</strong>
                    </div>
                    <div class="client-meta-tile">
                      <span class="label-caps">Next Periodic Work</span>
                      <strong>${esc(pr.nextPeriodic || 'Scheduled')}</strong>
                    </div>
                  </div>

                  <div class="bento-2" style="margin-top:16px;gap:14px;">
                    <div class="cms-item-card" style="margin:0;">
                      <span class="label-caps" style="color:var(--w-blue);">Project Head / Supervisor</span>
                      <div style="font-weight:700;font-size:1rem;color:var(--w-navy);margin:6px 0 4px;">${esc(pr.projectHead || 'Windalls Operations Manager')}</div>
                      ${pr.projectHeadPhone ? `<div style="font-size:0.84rem;color:var(--w-g600);">Phone: <strong>${esc(pr.projectHeadPhone)}</strong></div>` : ''}
                      ${pr.projectHeadEmail ? `<div style="font-size:0.84rem;color:var(--w-g600);">Email: <a href="mailto:${esc(pr.projectHeadEmail)}" style="color:var(--w-blue);word-break:break-word;">${esc(pr.projectHeadEmail)}</a></div>` : ''}
                    </div>
                    <div class="cms-item-card" style="margin:0;">
                      <span class="label-caps" style="color:var(--w-blue);">Assigned Team Working On Site</span>
                      <div class="client-workers-list" style="margin-top:8px;">
                        ${workers.map((w) => `<span class="client-worker-pill">${icon('user', 13)} ${esc(w)}</span>`).join('') || '<span style="font-size:0.84rem;color:var(--w-g500);">Assigned Windalls certified team</span>'}
                      </div>
                    </div>
                  </div>

                  ${pr.scope ? `<p class="body-r" style="margin-top:14px;font-size:0.88rem;color:var(--w-g600);"><strong>Scope Summary:</strong> ${esc(pr.scope)}</p>` : ''}
                </div>
              `;
            }).join('') || `
              <div class="cms-panel">
                <div class="cms-item-card" style="margin:0;text-align:center;padding:28px 18px;">
                  <strong style="display:block;color:var(--w-navy);margin-bottom:6px;">No Active Projects Assigned Yet</strong>
                  <p class="body-r" style="font-size:0.88rem;color:var(--w-g500);">Once Windalls links your facility project (${esc(session.email)}), your schedule, Project Head, team members, start date, and deadlines will appear here.</p>
                </div>
              </div>
            `}

            <div class="cms-panel">
              <div class="cms-panel-header"><h2 class="h5-body">Compliance &amp; Inspection Documents</h2></div>
              ${(pd.clientDocuments || []).map((doc) => `
                <div class="cms-item-card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                  <div><strong>${esc(doc.name)}</strong><div style="font-size:0.8rem;color:var(--w-g500);">${esc(doc.type)} · Updated ${esc(doc.updated)}</div></div>
                  <span class="status-badge is-active">Available</span>
                </div>
              `).join('') || '<p class="body-r" style="color:var(--w-g500);">No compliance or inspection documents uploaded yet.</p>'}
            </div>
          </main>
        </div>
      </div>
    `;
  }

  function renderEmployeePortal(data, session) {
    const pd = data.portalData || {};
    const b = data.brand || {};
    const allProjects = pd.projects || [];
    const assignedProjects = allProjects.filter((pr) => {
      const em = String(pr.workerEmails || '').toLowerCase();
      const wt = String(pr.workersText || '').toLowerCase();
      return (session.email && em.includes(session.email.toLowerCase())) || (session.name && wt.includes(session.name.toLowerCase()));
    });
    const clockedIn = sessionStorage.getItem('windalls_emp_clocked_in') === '1';

    return `
      <div class="portal-shell">
        <div class="portal-backdrop" id="portal-backdrop"></div>
        <aside class="portal-sidebar" id="portal-sidebar">
          <div class="portal-sidebar-header">
            <a href="#/" style="display:flex;align-items:center;gap:9px;min-width:0;">
              <img src="${esc(b.logoMark || 'assets/logos/windalls-mark-blue-white.svg')}" alt="" style="width:26px;height:26px;flex-shrink:0;" />
              <img src="${esc(b.logoWordmarkWhite || 'assets/logos/windalls-wordmark-white.svg')}" alt="Windalls" style="height:18px;width:auto;" />
            </a>
            <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
              <span class="portal-role-tag">Employee</span>
              <button type="button" class="portal-sidebar-close" id="portal-sidebar-close" aria-label="Close Menu">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>
          <nav class="portal-nav">
            <div class="portal-nav-section">Employee Workspace</div>
            <a href="#/portal/employee" class="portal-nav-btn is-active"><span class="portal-nav-btn-left">${icon('clock', 17)}<span>My Shifts &amp; Tasks</span></span></a>
            <a href="#/quality-compliance" class="portal-nav-btn"><span class="portal-nav-btn-left">${icon('shieldCheck', 17)}<span>WHS &amp; Quality Standards</span></span></a>
          </nav>
          <div class="portal-sidebar-footer">
            <a href="mailto:${esc(b.email || 'service@windalls.com.au')}" class="portal-nav-btn"><span class="portal-nav-btn-left">${icon('mail', 17)}<span>Support: ${esc(b.email || 'service@windalls.com.au')}</span></span></a>
            <a href="#/" class="portal-nav-btn"><span class="portal-nav-btn-left">${icon('eye', 17)}<span>Main Website</span></span></a>
            <button type="button" class="portal-nav-btn" id="portal-logout-btn"><span class="portal-nav-btn-left">${icon('logout', 17)}<span>Sign Out</span></span></button>
          </div>
        </aside>
        <div class="portal-main">
          <header class="portal-topbar">
            <div class="portal-topbar-left">
              <button type="button" class="portal-mobile-toggle" id="portal-mobile-toggle" aria-label="Toggle Menu">${icon('menu', 20)}</button>
              <div class="portal-topbar-title-wrap">
                <div class="portal-topbar-title">My Work · ${esc(session.name)}</div>
                <div class="portal-topbar-sub">ID: ${esc(session.userCode || 'EMP')} · ${esc(session.organisation || 'Field Operations')} · Support: ${esc(b.email || 'service@windalls.com.au')}</div>
              </div>
            </div>
            <button type="button" class="btn-sm ${clockedIn ? 'is-success' : 'is-blue'}" id="emp-clock-btn" data-in="${clockedIn ? '1' : '0'}">${icon('clock', 15)} <span>${clockedIn ? 'Clocked In · Clock Out' : 'Clock In Shift'}</span></button>
          </header>
          <main class="portal-content">
            <div class="admin-hero-banner">
              <div>
                <span class="label-caps" style="color:#8FC4FF;margin-bottom:6px;">Approved Field Specialist · ${esc(session.userCode || 'EMP')}</span>
                <h1>Hello, ${esc(session.name)}.</h1>
                <p>Review your assigned site projects, shift hours, supervisor contact details, and complete your daily site checklist below.</p>
              </div>
              <div>
                <span class="status-badge is-active">${clockedIn ? 'On Shift Now' : 'Ready for Shift'}</span>
              </div>
            </div>

            ${assignedProjects.length ? `
              <div class="cms-panel">
                <div class="cms-panel-header"><h2 class="h5-body">My Assigned Projects (${assignedProjects.length})</h2></div>
                <div class="bento-2">
                  ${assignedProjects.map((pr) => `
                    <div class="cms-item-card" style="margin:0;">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                        <span class="card-num-badge">${esc(pr.id)}</span>
                        <span class="status-badge is-active">${esc(pr.status)}</span>
                      </div>
                      <h3 class="h6-body" style="font-weight:700;margin-bottom:8px;">${esc(pr.name)}</h3>
                      <p class="body-r" style="font-size:0.85rem;margin-bottom:4px;"><strong>Schedule:</strong> ${esc(pr.schedule)}</p>
                      <p class="body-r" style="font-size:0.85rem;margin-bottom:4px;"><strong>Project Head:</strong> ${esc(pr.projectHead)} ${pr.projectHeadPhone ? `(${esc(pr.projectHeadPhone)})` : ''}</p>
                      <p class="body-r" style="font-size:0.85rem;"><strong>Dates:</strong> ${esc(pr.startDate)} → ${esc(pr.deadline)}</p>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="cms-panel">
              <div class="cms-panel-header"><h2 class="h5-body">Shift Instructions &amp; Schedules</h2></div>
              <div class="bento-2">
                ${(pd.employeeShifts || []).map((sh) => `
                  <div class="cms-item-card" style="margin:0;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
                      <strong>${esc(sh.site)}</strong>
                      <span class="status-badge is-new">${esc(sh.date)}</span>
                    </div>
                    <p class="body-r" style="font-size:0.86rem;margin-bottom:6px;"><strong>Shift Hours:</strong> ${esc(sh.time)}</p>
                    <p class="body-r" style="font-size:0.86rem;">${esc(sh.instructions)}</p>
                  </div>
                `).join('') || '<p class="body-r" style="color:var(--w-g500);">No shifts assigned yet — check with your supervisor.</p>'}
              </div>
            </div>

            <div class="cms-panel">
              <div class="cms-panel-header"><h2 class="h5-body">Digital Cleaning Checklist</h2></div>
              ${(pd.employeeChecklists || []).map((chk, idx) => `
                <label class="cms-item-card" style="display:flex;align-items:center;gap:12px;cursor:pointer;">
                  <input type="checkbox" ${chk.done ? 'checked' : ''} data-emp-chk="${idx}" style="width:18px;height:18px;accent-color:var(--w-blue);flex-shrink:0;" />
                  <span style="${chk.done ? 'text-decoration:line-through;color:var(--w-g500);' : 'font-weight:500;'}">${esc(chk.task)}</span>
                </label>
              `).join('') || '<p class="body-r" style="color:var(--w-g500);">No checklist tasks assigned yet.</p>'}
            </div>
          </main>
        </div>
      </div>
    `;
  }

  function bindSimplePortal(rerenderFn) {
    bindPortalDrawer('#/login');

    const clockBtn = document.getElementById('emp-clock-btn');
    if (clockBtn) {
      clockBtn.addEventListener('click', () => {
        const wasIn = clockBtn.dataset.in === '1';
        const nextIn = !wasIn;
        sessionStorage.setItem('windalls_emp_clocked_in', nextIn ? '1' : '0');
        global.WindallsStore.logActivity(
          nextIn ? 'Employee Clock In' : 'Employee Clock Out',
          nextIn ? 'Employee clocked in to shift.' : 'Employee clocked out from shift.'
        );
        global.WindallsApp.toast(nextIn ? 'Shift clocked in successfully!' : 'Shift clocked out & logged.', 'success');
        rerenderFn();
      });
    }
    document.querySelectorAll('[data-emp-chk]').forEach((box) => {
      box.addEventListener('change', () => {
        const idx = Number(box.getAttribute('data-emp-chk'));
        let taskTitle = '';
        global.WindallsStore.update((d) => {
          d.portalData.employeeChecklists[idx].done = box.checked;
          taskTitle = d.portalData.employeeChecklists[idx].task;
        });
        global.WindallsStore.logActivity('Checklist Updated', `${box.checked ? 'Completed' : 'Reopened'}: ${taskTitle}`);
        rerenderFn();
      });
    });
  }

  global.WindallsPortals = {
    renderAdmin,
    bindAdmin,
    renderStaffPortal,
    bindStaffPortal,
    renderClientPortal,
    renderEmployeePortal,
    bindSimplePortal
  };
})(window);
