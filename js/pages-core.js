/* ==========================================================================
   WINDALLS — Corporate Page Renderers (Part 1)
   01 Home | 02 About Windalls | 03 Our Services | 04 Industries | 05 Approach
   ========================================================================== */

(function (global) {
  'use strict';

  const esc = (str) => String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const icon = (name, size) => global.WindallsIcons.get(name, size);

  function buttonL(label, href, variantClass) {
    return `
      <a href="${href}" class="button-l ${variantClass || ''}">
        <span>${esc(label)}</span>
        <span class="button-l-arrow">${icon('arrowUpRight', 20)}</span>
      </a>
    `;
  }

  function formatHeroTitle(title) {
    const raw = String(title == null ? '' : title).trim();
    const idx = raw.lastIndexOf('. ');
    if (idx === -1) return esc(raw);
    const lead = raw.slice(0, idx + 1);
    const tail = raw.slice(idx + 2).trim();
    if (!tail) return esc(raw);
    return `${esc(lead)} <span class="page-hero-title-accent">${esc(tail)}</span>`;
  }

  function renderPageHero(eyebrow, title, subtitle, chips, bgImg) {
    return `
      <section class="page-hero">
        <div class="page-hero-bg-wrap">
          <img class="page-hero-bg" src="${esc(bgImg || 'assets/images/hero-bg.jpg')}" alt="" loading="eager" />
          <div class="page-hero-overlay"></div>
        </div>
        <div class="container">
          <div class="page-hero-inner" data-reveal>
            <div class="page-hero-eyebrow">
              <span class="page-hero-dot" aria-hidden="true"></span>
              <span>${esc(eyebrow)}</span>
            </div>
            <h1 class="h1-display">${formatHeroTitle(title)}</h1>
            <p class="page-hero-sub">${esc(subtitle)}</p>
            ${chips && chips.length ? `
              <div class="page-hero-meta">
                ${chips.map((c) => `<span class="page-hero-chip">${esc(c)}</span>`).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      </section>
    `;
  }

  function renderMetricsBento(data, extraClass) {
    const h = data.home || {};
    const watermark = (data.brand && data.brand.logoWatermark) || 'assets/logos/windalls-mark-black.svg';
    return `
      <div class="metrics-bento ${extraClass || ''}" data-stagger>
        ${(h.metrics || []).map((m) => `
          <div class="metric-card">
            <img class="metric-watermark" src="${esc(watermark)}" alt="" aria-hidden="true" />
            <span class="label-caps">${esc(m.label)}</span>
            <div>
              <div class="metric-value" data-count="${esc(m.value)}">${esc(m.value)}</div>
              <div class="metric-sub">${esc(m.sub)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderMobilePillarSpotlight(pillars, activeIdx) {
    const list = pillars || [];
    const item = list[activeIdx] || list[0] || {};
    return `
      <div class="feature-spotlight-top">
        <span class="feature-mobile-detail-num">${esc(item.num || '01')} / 0${list.length || 6}</span>
        <span class="feature-spotlight-icon">${icon(item.icon || 'shieldCheck', 18)}</span>
      </div>
      <strong class="feature-spotlight-title">${esc(item.title || '')}</strong>
      <p class="feature-spotlight-desc">${esc(item.description || '')}</p>
      <div class="feature-spotlight-bars" aria-hidden="true">
        ${list.map((_, i) => `<span class="feature-spotlight-bar ${i === activeIdx ? 'is-active' : ''}"></span>`).join('')}
      </div>
    `;
  }

  /* ========================================================================
     01. HOME PAGE (Full Synex Architecture customized for Windalls)
     ======================================================================== */
  function renderHome(data) {
    const h = data.home;
    const insights = (data.insights || []).filter((a) => a.published !== false).slice(0, 3);
    const sites = data.sitesWorkedAt || [];
    const industriesPreview = (data.industries.items || []).slice(0, 10);
    const orbitLines = String(h.orbitHeadline || '').split('\n').filter(Boolean);
    const orbitTitleHtml = orbitLines.length === 3
      ? `${esc(orbitLines[0])}<span class="orbit-br-space"> </span><br class="orbit-br-first">${esc(orbitLines[1])}<br><span class="orbit-headline-accent">${esc(orbitLines[2])}</span>`
      : esc(h.orbitHeadline).replace(/\n/g, '<br>');

    return `
      <div class="page-shell is-home-shell">
        <!-- SECTION 01: FULL-BLEED SYNEX-STYLE HERO -->
        <section class="p-home-hero home-sec-hero">
          <div class="hero-bg-wrap">
            <img class="hero-bg-img" src="${esc(h.heroImage)}" alt="Windalls Commercial Cleaning" />
            <div class="hero-bg-overlay"></div>
          </div>

          <svg class="hero-ambient-curves" viewBox="0 0 1440 900" fill="none" preserveAspectRatio="none" aria-hidden="true">
            <path d="M120 920 C 340 520, 620 260, 1480 420" stroke="rgba(123,183,255,0.45)" stroke-width="1.2" />
            <path d="M360 920 C 580 580, 860 390, 1480 590" stroke="rgba(255,255,255,0.28)" stroke-width="1" />
          </svg>

          <div class="container hero-inner">
            <div class="hero-grid">
              <div class="hero-left">
                <div class="hero-badge">
                  <span class="hero-badge-dot"></span>
                  <span class="hero-badge-full">${esc(h.heroBadge)}</span>
                  <span class="hero-badge-short">Melbourne &amp; Sydney · Since 2017</span>
                </div>
                <h1 class="h1-display hero-title">
                  ${esc(h.heroTitle)}
                  <span class="hero-title-sub">${esc(h.heroSubTitle)}</span>
                </h1>
                <a href="#/request-proposal" class="hero-glass-card">
                  <div class="hero-glass-thumb">
                    <img src="${esc(h.heroCardThumb)}" alt="Commercial Facility" />
                  </div>
                  <div class="hero-glass-info">
                    <span class="hero-glass-title">${esc(h.heroPrimaryCta)}</span>
                    <span class="hero-glass-sub">${esc(h.heroPrimarySub)}</span>
                  </div>
                  <span class="hero-glass-arrow">${icon('arrowUpRight', 20)}</span>
                </a>
              </div>

              <div class="hero-right">
                <p class="hero-desc">${esc(h.heroDescription)}</p>
                <a href="#/services" class="hero-secondary-link">
                  <span>${esc(h.heroSecondaryCta)}</span>
                  ${icon('arrowUpRight', 18)}
                </a>
                <div class="hero-mobile-actions">
                  <a href="#/request-proposal" class="hero-mob-btn is-primary">
                    <span>Get Proposal</span>
                    ${icon('arrowUpRight', 16)}
                  </a>
                  <a href="#/services" class="hero-mob-btn is-glass">
                    <span>Our Services</span>
                    ${icon('arrowUpRight', 16)}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- SECTION 02: SYNEX SIGNATURE STICKY ORBITAL CONVERGENCE -->
        <section class="p-home-intro home-sec-intro" aria-label="Windalls Standard">
          <div class="home-intro-sticky">
            <div class="home-intro-title-wrap">
              <span class="home-intro-mobile-eyebrow">The Windalls Standard</span>
              <h2 class="home-intro-title">${orbitTitleHtml}</h2>
              <p class="home-intro-mobile-hint">Swipe to explore our core environments</p>
            </div>

            <div class="home-intro-orbit" id="home-orbit-track" data-mobile-carousel="orbit">
              ${(h.orbitCards || []).slice(0, 5).map((card, idx, arr) => {
                const defaultSubs = [
                  'Tailored daily cleaning for corporate workplaces',
                  'Clinical hygiene & medical-grade sanitation',
                  'High-reach glazing, stone & floor restoration',
                  'Integrated property & strata support',
                  'Dedicated local teams across VIC & NSW'
                ];
                const subText = card.subtitle || defaultSubs[idx] || 'Commercial cleaning excellence';
                return `
                  <div class="orbit-card l${idx + 1} ${idx === 0 ? 'is-slide-active' : ''}" data-slide-index="${idx}">
                    <img src="${esc(card.image)}" alt="${esc(card.tag)}" loading="lazy" />
                    <div class="orbit-card-mobile-meta">
                      <div class="orbit-card-mobile-top">
                        <span class="orbit-slide-index">0${idx + 1} / 0${arr.length}</span>
                        <span class="orbit-slide-badge-dot" aria-hidden="true"></span>
                      </div>
                      <div class="orbit-card-mobile-bottom">
                        <div class="orbit-card-mobile-title">${esc(card.tag)}</div>
                        <div class="orbit-card-mobile-sub">${esc(subText)}</div>
                      </div>
                    </div>
                    <span class="orbit-card-tag">${esc(card.tag)}</span>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="mobile-carousel-nav" data-carousel-nav="orbit" aria-label="Showcase slide controls"></div>

            ${renderMetricsBento(data, 'is-mobile-after-process')}

            <div class="orbit-card-hero">
              <img src="${esc(h.orbitCenterImage)}" alt="Windalls Commercial Cleaning Standard" loading="lazy" />
              <div class="orbit-card-hero-overlay">
                <span class="label-caps orbit-hero-eyebrow" style="color:#7BB7FF;margin-bottom:8px;">Since 2017 · Melbourne &amp; Sydney</span>
                <h3>${esc(h.orbitCenterTitle)}</h3>
                <p>${esc(h.orbitCenterText)}</p>
                <div>
                  <a href="#/about" class="btn btn-primary">
                    <span>${esc(h.orbitCenterCta)}</span>
                    ${icon('arrowUpRight', 18)}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- SECTION 03: ABOUT & WHY WINDALLS FEATURE SPLIT + 3 METRIC BENTO -->
        <section class="section home-sec-who">
          <div class="container">
            <div class="feature-top-grid">
              <div class="feature-left" data-reveal>
                <span class="eyebrow">${esc(h.aboutEyebrow)}</span>
                <h2 class="h3-display">${esc(h.aboutHeadline)}</h2>
                <p class="body-lg">${esc(h.aboutDescription)}</p>
                <p class="feature-mobile-sub">Commercial cleaning &amp; facilities partner since 2017 — structured management built around your site.</p>
                <div style="margin-top:10px;">
                  ${buttonL(h.aboutButtonText, '#/about')}
                </div>
              </div>

              <div class="feature-right-col">
                <div class="feature-mobile-detail" id="feature-mobile-detail" data-reveal>
                  ${renderMobilePillarSpotlight(h.whyPillars || [], 0)}
                </div>

                <div class="feature-list" data-stagger>
                  ${(h.whyPillars || []).map((p, idx) => `
                    <div class="feature-row ${idx === 0 ? 'is-expanded' : ''}" data-pillar-index="${idx}">
                      <div class="feature-row-mobile-top">
                        <div class="feature-icon-circle">${icon(p.icon || 'shieldCheck', 22)}</div>
                        <span class="feature-mobile-num">${esc(p.num)}</span>
                      </div>
                      <div class="feature-row-content">
                        <div class="feature-row-head">
                          <div class="feature-row-title"><span class="feature-desktop-num">${esc(p.num)} — </span>${esc(p.title)}</div>
                          <span class="feature-row-toggle" aria-hidden="true"></span>
                        </div>
                        <p class="feature-row-desc">${esc(p.description)}</p>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            <!-- 3-Column Metric Bento (Desktop placement; hidden on mobile) -->
            ${renderMetricsBento(data, 'is-desktop-metrics')}
          </div>
        </section>

        <!-- SECTION 04: INTERACTIVE SERVICES SHOWCASE TABS (Synex Product Split) -->
        <section class="section home-sec-services" style="padding-top:20px;">
          <div class="container">
            <div class="service-tabs-grid" id="home-service-tabs">
              <div class="service-tab-visual" data-reveal="scale">
                ${(h.serviceTabs || []).map((tab, i) => `
                  <img src="${esc(tab.image)}" alt="${esc(tab.title)}" class="${i === 0 ? 'is-active' : ''}" data-tab-img="${i}" loading="lazy" />
                `).join('')}
                <div class="service-tab-badge" id="service-tab-badge">${esc((h.serviceTabs[0] || {}).badge || '')}</div>
              </div>

              <div class="service-tabs-controls" data-reveal>
                <span class="eyebrow">${esc(h.servicesEyebrow)}</span>
                <div class="service-tab-triggers" role="tablist">
                  ${(h.serviceTabs || []).map((tab, i) => `
                    <button type="button" class="service-tab-btn ${i === 0 ? 'is-active' : ''}" data-tab-trigger="${i}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}">
                      <span class="tab-num">${esc(tab.num)}</span>${esc(tab.title)}
                    </button>
                  `).join('')}
                </div>

                <div class="service-tab-panel" id="service-tab-panel">
                  <p class="service-tab-desc">${esc((h.serviceTabs[0] || {}).description || '')}</p>
                  <div class="service-pill-list">
                    ${((h.serviceTabs[0] || {}).highlights || []).map((pill) => `<span class="service-pill">${esc(pill)}</span>`).join('')}
                  </div>
                </div>

                ${buttonL('Explore All Services', '#/services')}
              </div>
            </div>
          </div>
        </section>

        <!-- SECTION 05: INDUSTRIES WE SERVE -->
        <section class="section home-sec-expertise">
          <div class="container">
            <div class="section-header-split" data-reveal>
              <div>
                <span class="eyebrow">${esc(h.industriesEyebrow)}</span>
                <div style="margin-top:8px;">
                  ${buttonL('Explore All 14 Industries', '#/industries')}
                </div>
              </div>
              <div>
                <h2 class="h3-display" style="margin-bottom:14px;">${esc(h.industriesHeadline)}</h2>
                <p class="body-lg">${esc(h.industriesSub)}</p>
              </div>
            </div>

            <div class="industries-home-grid" data-stagger>
              ${industriesPreview.map((ind, idx) => {
                const defaultImgs = [
                  'assets/images/service-commercial.jpg',
                  'assets/images/sector-healthcare.jpg',
                  'assets/images/sector-childcare.jpg',
                  'assets/images/sector-school.jpg',
                  'assets/images/sector-retail.jpg',
                  'assets/images/sector-automotive.jpg',
                  'assets/images/sector-warehouse.jpg',
                  'assets/images/service-facilities.jpg',
                  'assets/images/hero-calm-bg.jpg',
                  'assets/images/sector-hospitality.jpg'
                ];
                const bgImg = ind.image || defaultImgs[idx % defaultImgs.length];
                return `
                  <a href="#/industries" class="industry-mini-card">
                    <img class="industry-mini-bg" src="${esc(bgImg)}" alt="" loading="lazy" />
                    <div class="industry-mini-scrim" aria-hidden="true"></div>
                    <div class="industry-mini-icon">${icon(ind.icon, 21)}</div>
                    <div>
                      <span class="label-caps" style="font-size:0.68rem;margin-bottom:6px;">${esc(ind.num)}</span>
                      <div class="industry-mini-title">${esc(ind.name)}</div>
                    </div>
                  </a>
                `;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- SECTION 06: OUR PROCESS (4 STEPS) -->
        <section class="section-sm home-sec-process">
          <div class="container">
            <div class="section-header-split" data-reveal>
              <div>
                <span class="eyebrow">${esc(h.processEyebrow)}</span>
                <div style="margin-top:8px;">
                  ${buttonL('Discover Our Approach', '#/approach')}
                </div>
              </div>
              <div>
                <h2 class="h3-display" style="margin-bottom:14px;">${esc(h.processHeadline)}</h2>
                <p class="body-lg">${esc(h.processIntro)}</p>
              </div>
            </div>

            <div class="process-grid" data-stagger data-mobile-carousel="process">
              ${(h.processSteps || []).map((step, idx) => `
                <div class="process-card ${idx === 0 ? 'is-slide-active' : ''}">
                  <span class="process-step-num">${esc(step.num)}</span>
                  <h3>${esc(step.title)}</h3>
                  <p class="body-r">${esc(step.description)}</p>
                </div>
              `).join('')}
            </div>
            <div class="mobile-carousel-nav" data-carousel-nav="process" aria-label="Process steps navigation"></div>
          </div>
        </section>

        <!-- SECTION 07: QUALITY & RESPONSIBILITY -->
        <section class="section home-sec-quality">
          <div class="container">
            <div class="quality-split" data-reveal>
              <div class="prose-stack">
                <span class="eyebrow" style="margin-bottom:0;">${esc(h.qualityEyebrow)}</span>
                <h2 class="h3-display">${esc(h.qualityHeadline)}</h2>
                <p>${esc(h.qualityP1)}</p>
                <p class="quality-extra-copy">${esc(h.qualityP2)}</p>
                <div style="margin-top:10px;">
                  ${buttonL('Quality & Compliance', '#/quality-compliance', 'is-primary')}
                </div>
              </div>
              <div class="quality-split-media">
                <img src="${esc(h.qualityImage)}" alt="Windalls Quality and Responsibility" loading="lazy" />
              </div>
            </div>
          </div>
        </section>

        <!-- SECTION 08: INSIGHTS / NEWSROOM (Synex 3-Column CMS Cards) -->
        <section class="section-sm home-sec-insights">
          <div class="container">
            <div class="section-header-split" data-reveal>
              <div>
                <span class="eyebrow">${esc(h.insightsEyebrow)}</span>
                <div style="margin-top:8px;">
                  ${buttonL('Explore Insights', '#/insights')}
                </div>
              </div>
              <div>
                <h2 class="h3-display">${esc(h.insightsHeadline)}</h2>
              </div>
            </div>

            <div class="insights-grid is-home-insights" data-stagger data-mobile-carousel="insights">
              ${insights.map((article, idx) => `
                <article class="insight-card ${idx === 0 ? 'is-slide-active' : ''}">
                  <div>
                    <div class="insight-cover">
                      <img src="${esc(article.image)}" alt="${esc(article.title)}" loading="lazy" />
                    </div>
                    <div class="insight-body" style="margin-top:14px;">
                      <span class="label-caps">${esc(article.category)}</span>
                      <h3 class="h5-body insight-title">${esc(article.title)}</h3>
                      <p class="insight-excerpt">${esc(article.excerpt)}</p>
                    </div>
                  </div>
                  ${buttonL('Read more', '#/insights/' + encodeURIComponent(article.slug), 'is-white')}
                </article>
              `).join('')}
            </div>
            <div class="mobile-carousel-nav" data-carousel-nav="insights" aria-label="Insights slides navigation"></div>
          </div>
        </section>

        <!-- SECTION 09: SITES WE HAVE WORKED AT (Synex Infinite Marquee) -->
        <section class="p-home-clients home-sec-clients">
          <div class="clients-header" data-reveal>
            <span class="eyebrow">${esc(h.sitesEyebrow)}</span>
            <h2 class="h3-display">${esc(h.sitesHeadline)}</h2>
            <p class="clients-subtitle">${esc(h.sitesSubtitle)}</p>
          </div>

          <div class="marquee-wrapper" aria-label="Sites we have worked at">
            <div class="marquee-fade-left"></div>
            <div class="marquee-fade-right"></div>
            <div class="marquee-track">
              ${sites.concat(sites).map((s) => {
                const defaultLogos = {
                  'site-1': 'assets/sites/bunnings.png',
                  'site-2': 'assets/sites/baker-bleu.png',
                  'site-3': 'assets/sites/supernormal.png',
                  'site-4': 'assets/sites/st-marys.png',
                  'site-5': 'assets/sites/hungry-jacks.png',
                  'site-6': 'assets/sites/red-rooster.png',
                  'site-7': 'assets/sites/acrow.png',
                  'site-8': 'assets/sites/rebel.png',
                  'site-9': 'assets/sites/plus-fitness.png',
                  'site-10': 'assets/sites/melbourne-private.png'
                };
                const logoSrc = s.logo || defaultLogos[s.id] || '';
                return `
                  <div class="site-logo-pill">
                    <div class="site-logo-img-box">
                      ${logoSrc
                        ? `<img class="site-logo-img" src="${esc(logoSrc)}" alt="${esc(s.name)}" loading="lazy" />`
                        : `<span class="site-logo-badge" style="width:46px;height:46px;font-size:0.95rem;color:${esc(s.accent || '#0876F8')};">${esc(s.initials)}</span>`
                      }
                    </div>
                    <div class="site-logo-name">${esc(s.name)}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- SECTION 10: WINDALLS — OUR SERVICE AREAS -->
        ${renderServiceAreasSection(data)}
      </div>
    `;
  }

  function getServiceAreasConfig(data) {
    const def = (global.WINDALLS_DEFAULT_DATA && global.WINDALLS_DEFAULT_DATA.home && global.WINDALLS_DEFAULT_DATA.home.serviceAreas) || {};
    const sa = (data && data.home && data.home.serviceAreas) || def;
    const melbourneAreas = (sa.melbourneAreas && sa.melbourneAreas.length) ? sa.melbourneAreas : (def.melbourneAreas || []);
    const regionalAreas = (sa.regionalAreas && sa.regionalAreas.length) ? sa.regionalAreas : (def.regionalAreas || []);
    return {
      heading: sa.heading || 'Windalls — Our Service Areas',
      subheading: sa.subheading || 'Serving Melbourne, Regional Victoria and Surrounding Communities',
      featuredNote: sa.featuredNote || 'These are featured locations only: service coverage extends across metropolitan Melbourne and Victoria.',
      closingStatement: sa.closingStatement || 'From Melbourne’s metropolitan suburbs to regional communities across Victoria, Windalls delivers dependable commercial cleaning and facilities management solutions wherever your business operates.',
      melbourneAreas,
      regionalAreas,
      allLocations: melbourneAreas.concat(regionalAreas)
    };
  }

  function renderServiceAreasSection(data) {
    const sa = getServiceAreasConfig(data);
    return `
      <section class="section-sm service-areas-section home-sec-areas" id="service-areas">
        <div class="container">
          <div class="service-areas-header" data-reveal>
            <h2 class="h3-display">${esc(sa.heading)}</h2>
            <p class="service-areas-sub">${esc(sa.subheading)}</p>
          </div>

          <div class="service-areas-map-shell" data-reveal>
            <div class="service-areas-toolbar">
              <div class="service-areas-filters" role="group" aria-label="Filter service area map">
                <button type="button" class="service-area-filter-btn is-active" data-area-scope="all">All Victoria (${sa.allLocations.length})</button>
                <button type="button" class="service-area-filter-btn" data-area-scope="melbourne">Melbourne Metro (${sa.melbourneAreas.length})</button>
                <button type="button" class="service-area-filter-btn" data-area-scope="regional">Regional Victoria (${sa.regionalAreas.length})</button>
              </div>
              <button type="button" class="service-area-reset-btn" id="service-map-reset" title="Reset map view">
                ${icon('globe', 15)}
                <span>Victoria Overview</span>
              </button>
            </div>

            <div class="service-areas-map-wrap">
              <div id="windalls-service-map" class="service-areas-map" aria-label="Interactive map of Windalls service areas in Melbourne and Victoria"></div>
              <div class="service-areas-card-strip" id="service-areas-strip" aria-label="Featured locations quick selector">
                ${sa.allLocations.map((loc, idx) => `
                  <button type="button" class="service-map-chip-card ${idx === 0 ? 'is-selected' : ''}" data-focus-area="${esc(loc.name)}">
                    <span class="service-map-chip-pin">${icon('mapPin', 15)}</span>
                    <span class="service-map-chip-info">
                      <span class="service-map-chip-name">${esc(loc.name)}</span>
                      <span class="service-map-chip-meta">${esc(loc.region)} · ${esc(loc.type)}</span>
                    </span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="service-areas-featured-block" data-reveal>
            <h3 class="service-areas-featured-title">Featured Melbourne Service Areas</h3>
            <div class="service-areas-card">
              <span class="service-areas-pill-badge">Featured locations</span>

              <div class="service-areas-melb-grid">
                ${sa.melbourneAreas.map((loc) => `
                  <button type="button" class="service-area-loc-item" data-focus-area="${esc(loc.name)}">
                    <span class="service-area-loc-icon">${icon('mapPin', 15)}</span>
                    <span>${esc(loc.name)}</span>
                  </button>
                `).join('')}
              </div>

              <div class="service-areas-divider"></div>

              <div class="service-areas-regional-block">
                <div class="service-areas-regional-title">Regional Victoria</div>
                <div class="service-areas-regional-list">
                  ${sa.regionalAreas.map((loc, i) => `
                    <button type="button" class="service-area-regional-btn" data-focus-area="${esc(loc.name)}">${esc(loc.name)}</button>${i < sa.regionalAreas.length - 1 ? '<span class="service-area-sep" aria-hidden="true">·</span>' : ''}
                  `).join('')}
                </div>
                <p class="service-areas-note">${esc(sa.featuredNote)}</p>
              </div>
            </div>

            <p class="service-areas-closing">${esc(sa.closingStatement)}</p>
          </div>
        </div>
      </section>
    `;
  }

  function bindHome(data) {
    const wrap = document.getElementById('home-service-tabs');
    if (wrap) {
      const tabs = data.home.serviceTabs || [];
      const btns = wrap.querySelectorAll('[data-tab-trigger]');
      const imgs = wrap.querySelectorAll('[data-tab-img]');
      const panel = document.getElementById('service-tab-panel');
      const badge = document.getElementById('service-tab-badge');

      const activateTab = (idx) => {
        const tab = tabs[idx];
        if (!tab) return;
        btns.forEach((b, i) => {
          b.classList.toggle('is-active', i === idx);
          b.setAttribute('aria-selected', i === idx ? 'true' : 'false');
        });
        imgs.forEach((img, i) => img.classList.toggle('is-active', i === idx));
        if (badge) badge.textContent = tab.badge || '';
        if (panel) {
          panel.classList.remove('is-tab-anim');
          void panel.offsetWidth;
          panel.classList.add('is-tab-anim');
          panel.innerHTML = `
            <p class="service-tab-desc">${esc(tab.description)}</p>
            <div class="service-pill-list">
              ${(tab.highlights || []).map((pill) => `<span class="service-pill">${esc(pill)}</span>`).join('')}
            </div>
          `;
        }
      };

      btns.forEach((btn) => {
        btn.addEventListener('click', () => activateTab(Number(btn.getAttribute('data-tab-trigger'))));
      });

      // Allow horizontal touch swipe on the service visual card on mobile
      const visual = wrap.querySelector('.service-tab-visual');
      if (visual && tabs.length > 1) {
        let touchStartX = 0;
        visual.addEventListener('touchstart', (e) => {
          touchStartX = e.changedTouches[0].clientX;
        }, { passive: true });
        visual.addEventListener('touchend', (e) => {
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) < 40) return;
          const activeIdx = Array.from(btns).findIndex((b) => b.classList.contains('is-active'));
          const nextIdx = dx < 0
            ? (activeIdx + 1) % tabs.length
            : (activeIdx - 1 + tabs.length) % tabs.length;
          activateTab(nextIdx);
        }, { passive: true });
      }
    }

    // Mobile Why Windalls interactive Bento tiles + dark-navy spotlight card
    const pillars = data.home.whyPillars || [];
    const detailBox = document.getElementById('feature-mobile-detail');
    document.querySelectorAll('.feature-row').forEach((row) => {
      row.addEventListener('click', () => {
        if (window.innerWidth > 768) return;
        const idx = Number(row.getAttribute('data-pillar-index') || 0);
        document.querySelectorAll('.feature-row.is-expanded').forEach((r) => r.classList.remove('is-expanded'));
        row.classList.add('is-expanded');
        if (detailBox && pillars[idx]) {
          detailBox.classList.remove('is-tab-anim');
          void detailBox.offsetWidth;
          detailBox.classList.add('is-tab-anim');
          detailBox.innerHTML = renderMobilePillarSpotlight(pillars, idx);
        }
      });
    });

    initMobileCarousels();
    initServiceAreasMap(data);
  }

  function initMobileCarousels() {
    document.querySelectorAll('[data-mobile-carousel]').forEach((track) => {
      const key = track.getAttribute('data-mobile-carousel');
      const nav = document.querySelector(`[data-carousel-nav="${key}"]`);
      const slides = Array.from(track.children).filter((el) => el.nodeType === 1);
      if (!nav || slides.length < 2) return;

      nav.innerHTML = `
        <div class="mobile-carousel-dots" role="tablist" aria-label="Slide pagination">
          ${slides.map((_, i) => `
            <button type="button" class="mobile-carousel-dot ${i === 0 ? 'is-active' : ''}" data-slide-to="${i}" aria-label="Go to slide ${i + 1}" aria-selected="${i === 0 ? 'true' : 'false'}"></button>
          `).join('')}
        </div>
        <div class="mobile-carousel-arrows">
          <button type="button" class="mobile-carousel-btn" data-slide-dir="-1" aria-label="Previous slide" disabled>
            ${icon('arrowLeft', 16)}
          </button>
          <button type="button" class="mobile-carousel-btn" data-slide-dir="1" aria-label="Next slide">
            ${icon('arrowRight', 16)}
          </button>
        </div>
      `;

      const dots = Array.from(nav.querySelectorAll('.mobile-carousel-dot'));
      const prevBtn = nav.querySelector('[data-slide-dir="-1"]');
      const nextBtn = nav.querySelector('[data-slide-dir="1"]');
      let activeIndex = 0;
      let rafPending = false;

      const setActive = (idx) => {
        activeIndex = Math.max(0, Math.min(slides.length - 1, idx));
        slides.forEach((s, i) => s.classList.toggle('is-slide-active', i === activeIndex));
        dots.forEach((d, i) => {
          const isAct = i === activeIndex;
          d.classList.toggle('is-active', isAct);
          d.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        if (prevBtn) prevBtn.disabled = activeIndex === 0;
        if (nextBtn) nextBtn.disabled = activeIndex === slides.length - 1;
      };

      const scrollToSlide = (idx) => {
        const clamped = Math.max(0, Math.min(slides.length - 1, idx));
        const target = slides[clamped];
        if (!target) return;
        const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        track.scrollTo({
          left: Math.max(0, target.offsetLeft - padLeft),
          behavior: 'smooth'
        });
        setActive(clamped);
      };

      const syncFromScroll = () => {
        rafPending = false;
        const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        const refLeft = track.scrollLeft + padLeft;
        let closest = 0;
        let minDist = Infinity;
        slides.forEach((slide, i) => {
          const dist = Math.abs(slide.offsetLeft - refLeft);
          if (dist < minDist) {
            minDist = dist;
            closest = i;
          }
        });
        // Snap last slide cleanly when scrolled all the way to the right end
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) {
          closest = slides.length - 1;
        }
        setActive(closest);
      };

      track.addEventListener('scroll', () => {
        if (window.innerWidth > 768 || rafPending) return;
        rafPending = true;
        requestAnimationFrame(syncFromScroll);
      }, { passive: true });

      dots.forEach((dot) => {
        dot.addEventListener('click', () => {
          scrollToSlide(Number(dot.getAttribute('data-slide-to')));
        });
      });

      if (prevBtn) prevBtn.addEventListener('click', () => scrollToSlide(activeIndex - 1));
      if (nextBtn) nextBtn.addEventListener('click', () => scrollToSlide(activeIndex + 1));

      setActive(0);
    });
  }

  function initServiceAreasMap(data) {
    const mapEl = document.getElementById('windalls-service-map');
    if (!mapEl) return;

    const sa = getServiceAreasConfig(data);
    const locations = sa.allLocations;
    const byName = new Map(locations.map((l) => [l.name, l]));

    const setActiveChip = (name) => {
      document.querySelectorAll('.service-map-chip-card, .service-area-loc-item, .service-area-regional-btn').forEach((el) => {
        el.classList.toggle('is-selected', el.getAttribute('data-focus-area') === name);
      });
    };

    if (global.L) {
      const map = global.L.map(mapEl, {
        scrollWheelZoom: false,
        attributionControl: true
      });

      const tiles = global.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18
      }).addTo(map);

      // Fallback overlay if tiles fail (e.g. offline environment)
      let tileErrorCount = 0;
      tiles.on('tileerror', () => {
        tileErrorCount += 1;
        if (tileErrorCount >= 3 && !mapEl.querySelector('.service-map-svg-fallback')) {
          mapEl.classList.add('is-offline-fallback');
        }
      });

      const markers = new Map();
      const melbGroup = [];
      const regGroup = [];

      locations.forEach((loc) => {
        const isMelb = loc.region === 'Melbourne Metro';
        const markerHtml = `<div class="windalls-map-pin ${isMelb ? 'is-melb' : 'is-reg'}"><span></span></div>`;
        const pinIcon = global.L.divIcon({
          className: 'windalls-map-pin-wrap',
          html: markerHtml,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14]
        });

        const marker = global.L.marker([loc.lat, loc.lng], { icon: pinIcon }).addTo(map);
        marker.bindPopup(`
          <div class="windalls-map-popup">
            <div class="windalls-map-popup-tag">${esc(loc.region)}</div>
            <strong>${esc(loc.name)}</strong>
            <p>${esc(loc.desc)}</p>
            <a href="#/request-proposal">Request Proposal &rarr;</a>
          </div>
        `);
        marker.on('click', () => setActiveChip(loc.name));
        markers.set(loc.name, marker);
        if (isMelb) melbGroup.push([loc.lat, loc.lng]);
        else regGroup.push([loc.lat, loc.lng]);
      });

      const allCoords = melbGroup.concat(regGroup);
      const fitScope = (scope) => {
        const pts = scope === 'melbourne' ? melbGroup : scope === 'regional' ? regGroup : allCoords;
        if (pts.length) {
          map.fitBounds(pts, { padding: [36, 36], maxZoom: scope === 'melbourne' ? 12 : 7 });
        }
      };

      fitScope('all');

      document.querySelectorAll('[data-area-scope]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const scope = btn.getAttribute('data-area-scope');
          document.querySelectorAll('[data-area-scope]').forEach((b) => b.classList.toggle('is-active', b === btn));
          fitScope(scope);
        });
      });

      const resetBtn = document.getElementById('service-map-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          document.querySelectorAll('[data-area-scope]').forEach((b) => {
            b.classList.toggle('is-active', b.getAttribute('data-area-scope') === 'all');
          });
          fitScope('all');
        });
      }

      document.querySelectorAll('[data-focus-area]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const name = btn.getAttribute('data-focus-area');
          const loc = byName.get(name);
          const marker = markers.get(name);
          if (!loc) return;
          setActiveChip(name);
          const zoom = loc.region === 'Melbourne Metro' ? 13 : 9;
          map.flyTo([loc.lat, loc.lng], zoom, { duration: 0.7 });
          if (marker) {
            setTimeout(() => marker.openPopup(), 350);
          }
          mapEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });
    } else {
      // Built-in interactive Victoria & Melbourne SVG map when Leaflet is unavailable
      renderOfflineInteractiveMap(mapEl, sa, setActiveChip);
    }
  }

  function renderOfflineInteractiveMap(container, sa, setActiveChip) {
    // Simple normalized projection over Victoria (-39.2 to -33.7 lat, 140.6 to 148.8 lng)
    const project = (lat, lng) => {
      const x = ((lng - 140.6) / (148.8 - 140.6)) * 760 + 70;
      const y = ((-33.7 - lat) / (-33.7 - -39.0)) * 310 + 38;
      return { x: Math.max(55, Math.min(845, x)), y: Math.max(36, Math.min(350, y)) };
    };
    const activeLoc = sa.allLocations[0];
    container.innerHTML = `
      <div class="service-map-svg-fallback">
        <svg id="service-svg-canvas" viewBox="0 0 900 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <rect width="900" height="420" fill="#A9D8F7" />
          <path d="M55,48 L245,38 L420,92 L575,112 L725,165 L840,220 L745,288 L595,325 L480,358 L355,335 L245,365 L120,335 L55,268 Z" fill="#D5ECC8" stroke="#9AC68E" stroke-width="2" />
          <path d="M405,295 Q425,315 445,305 Q460,290 440,275 Z" fill="#A9D8F7" />
          ${sa.allLocations.map((loc) => {
            const p = project(loc.lat, loc.lng);
            const isMelb = loc.region === 'Melbourne Metro';
            return `
              <g class="svg-map-node" data-svg-area="${esc(loc.name)}" data-svg-region="${isMelb ? 'melbourne' : 'regional'}" transform="translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})">
                <circle r="${isMelb ? 7 : 8}" fill="${isMelb ? '#0876F8' : '#1C45C8'}" stroke="#FFFFFF" stroke-width="2.5" />
                ${!isMelb ? `<text x="${loc.name === 'Warrnambool' ? 12 : 11}" y="4" font-size="12" font-weight="600" fill="#031024">${esc(loc.name)}</text>` : ''}
              </g>
            `;
          }).join('')}
        </svg>
        <div class="svg-map-info-pill" id="svg-map-info-pill">
          <strong>${esc(activeLoc ? activeLoc.name : 'Melbourne & Victoria')}</strong>
          <span>${esc(activeLoc ? activeLoc.desc : 'Metropolitan & Regional Coverage')}</span>
        </div>
      </div>
    `;
    const pill = document.getElementById('svg-map-info-pill');
    const svgEl = document.getElementById('service-svg-canvas');
    const byName = new Map(sa.allLocations.map((l) => [l.name, l]));

    document.querySelectorAll('[data-area-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const scope = btn.getAttribute('data-area-scope');
        document.querySelectorAll('[data-area-scope]').forEach((b) => b.classList.toggle('is-active', b === btn));
        if (svgEl) {
          svgEl.setAttribute('viewBox', scope === 'melbourne' ? '370 250 150 110' : '0 0 900 420');
        }
        container.querySelectorAll('.svg-map-node').forEach((n) => {
          const r = n.getAttribute('data-svg-region');
          n.style.opacity = (scope === 'all' || r === scope) ? '1' : '0.2';
        });
      });
    });

    const resetBtn = document.getElementById('service-map-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        document.querySelectorAll('[data-area-scope]').forEach((b) => {
          b.classList.toggle('is-active', b.getAttribute('data-area-scope') === 'all');
        });
        if (svgEl) svgEl.setAttribute('viewBox', '0 0 900 420');
        container.querySelectorAll('.svg-map-node').forEach((n) => { n.style.opacity = '1'; });
      });
    }

    document.querySelectorAll('[data-focus-area], [data-svg-area]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.getAttribute('data-focus-area') || btn.getAttribute('data-svg-area');
        const loc = byName.get(name);
        if (!loc || !pill) return;
        setActiveChip(name);
        pill.innerHTML = `<strong>${esc(loc.name)} · ${esc(loc.region)}</strong><span>${esc(loc.desc)}</span>`;
      });
    });
  }

  /* ========================================================================
     02. ABOUT WINDALLS
     ======================================================================== */
  function renderAbout(data) {
    const a = data.about;
    const pi = data.pageImages || {};
    const sites = data.sitesWorkedAt || [];
    return `
      <div class="page-shell is-about-page">
        ${renderPageHero('02 · About Windalls', a.heroHeadline, a.heroSub, ['Founded on 2017 Industry Roots', 'Headquartered in Hawthorn, Melbourne', 'Servicing Melbourne & Sydney'], pi.aboutHero || 'assets/images/hero-about.jpg')}

        <section class="section">
          <div class="container">
            <div class="editorial-split is-sticky-left">
              <div class="editorial-left" data-reveal>
                <span class="eyebrow">Who We Are</span>
                <h2 class="h3-display">More Than a Service Provider. A Dependable Partner.</h2>
                <div class="about-intro-media">
                  <img src="${esc(pi.aboutIntro || 'assets/images/service-commercial.jpg')}" alt="Windalls Melbourne" style="width:100%;height:100%;object-fit:cover;" />
                </div>
              </div>
              <div class="prose-stack" data-reveal>
                ${(a.whoWeAre || []).map((p) => `<p>${esc(p)}</p>`).join('')}
                <div class="about-story-card">
                  <span class="eyebrow">Our Story</span>
                  <h3 class="h4-display" style="margin-bottom:14px;">${esc(a.storyTitle)}</h3>
                  ${(a.storyParagraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Mission & Vision -->
        <section class="section-sm" style="padding-top:0;">
          <div class="container">
            <div class="bento-2 about-mv-grid" data-stagger>
              <div class="bento-card is-blue about-mv-card is-mv-left">
                <svg class="about-mv-svg" viewBox="0 0 600 340" fill="none" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M-20 290 C 220 245, 410 175, 600 148 C 790 121, 980 68, 1220 38 L 1220 82 C 990 105, 770 147, 600 176 C 430 205, 240 285, -20 325 Z" fill="rgba(255,255,255,0.08)" />
                  <circle cx="600" cy="148" r="175" stroke="rgba(255,255,255,0.16)" stroke-width="1.2" />
                  <circle cx="600" cy="148" r="118" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.22)" stroke-width="1.2" />
                  <path d="M-20 290 C 220 245, 410 175, 600 148 C 790 121, 980 68, 1220 38" stroke="rgba(255,255,255,0.42)" stroke-width="1.6" />
                  <path d="M-20 325 C 240 285, 430 205, 600 176 C 770 147, 990 105, 1220 82" stroke="rgba(195,228,255,0.3)" stroke-width="1.2" />
                  <path d="M-20 112 C 220 68, 420 105, 600 126 C 780 147, 980 190, 1220 160" stroke="rgba(255,255,255,0.2)" stroke-width="1.1" />
                </svg>
                <div class="about-mv-body">
                  <span class="label-caps about-mv-pill">Our Mission</span>
                  <h3 class="h4-display">Dependable, Professionally Managed Service</h3>
                  <p>${esc(a.mission)}</p>
                </div>
              </div>
              <div class="bento-card is-navy about-mv-card is-mv-right">
                <svg class="about-mv-svg" viewBox="600 0 600 340" fill="none" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M-20 290 C 220 245, 410 175, 600 148 C 790 121, 980 68, 1220 38 L 1220 82 C 990 105, 770 147, 600 176 C 430 205, 240 285, -20 325 Z" fill="rgba(255,255,255,0.08)" />
                  <circle cx="600" cy="148" r="175" stroke="rgba(255,255,255,0.16)" stroke-width="1.2" />
                  <circle cx="600" cy="148" r="118" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.22)" stroke-width="1.2" />
                  <path d="M-20 290 C 220 245, 410 175, 600 148 C 790 121, 980 68, 1220 38" stroke="rgba(255,255,255,0.42)" stroke-width="1.6" />
                  <path d="M-20 325 C 240 285, 430 205, 600 176 C 770 147, 990 105, 1220 82" stroke="rgba(195,228,255,0.3)" stroke-width="1.2" />
                  <path d="M-20 112 C 220 68, 420 105, 600 126 C 780 147, 980 190, 1220 160" stroke="rgba(255,255,255,0.2)" stroke-width="1.1" />
                  <circle cx="1065" cy="60" r="34" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.24)" stroke-width="1.1" />
                  <circle cx="1065" cy="60" r="5.5" fill="#FFFFFF" fill-opacity="0.9" />
                </svg>
                <div class="about-mv-body">
                  <span class="label-caps about-mv-pill">Our Vision</span>
                  <h3 class="h4-display">Australia’s Most Respected Partner</h3>
                  <p>${esc(a.vision)}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Leadership -->
        <section class="section-sm">
          <div class="container">
            <div class="editorial-split">
              <div data-reveal>
                <span class="eyebrow">Our Leadership</span>
                <h2 class="h3-display">${esc(a.leadershipTitle)}</h2>
              </div>
              <div class="prose-stack" data-reveal>
                ${(a.leadershipParagraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- Our Values -->
        <section class="section">
          <div class="container">
            <div class="section-header-split" data-reveal>
              <div><span class="eyebrow">Our Values</span></div>
              <div><h2 class="h3-display">Principles That Guide Every Engagement.</h2></div>
            </div>
            <div class="bento-3" data-stagger>
              ${(a.values || []).map((v, i) => `
                <div class="bento-card">
                  <span class="card-num-badge">0${i + 1}</span>
                  <h3 class="h5-body">${esc(v.title)}</h3>
                  <p class="body-r">${esc(v.desc)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- Sites We Have Worked At Full Grid -->
        <section class="section-sm">
          <div class="container">
            <div class="section-header-split" data-reveal>
              <div><span class="eyebrow">Our Experience</span></div>
              <div>
                <h2 class="h3-display" style="margin-bottom:10px;">${esc(data.home.sitesHeadline)}</h2>
                <p class="body-lg">${esc(data.home.sitesSubtitle)}</p>
              </div>
            </div>
            <div class="sites-grid" data-stagger>
              ${sites.map((s) => {
                const defaultLogos = {
                  'site-1': 'assets/sites/bunnings.png',
                  'site-2': 'assets/sites/baker-bleu.png',
                  'site-3': 'assets/sites/supernormal.png',
                  'site-4': 'assets/sites/st-marys.png',
                  'site-5': 'assets/sites/hungry-jacks.png',
                  'site-6': 'assets/sites/red-rooster.png',
                  'site-7': 'assets/sites/acrow.png',
                  'site-8': 'assets/sites/rebel.png',
                  'site-9': 'assets/sites/plus-fitness.png',
                  'site-10': 'assets/sites/melbourne-private.png'
                };
                const logoSrc = s.logo || defaultLogos[s.id] || '';
                return `
                  <div class="site-card-tile">
                    <div class="site-logo-img-box" style="width:140px;height:78px;">
                      ${logoSrc
                        ? `<img class="site-logo-img" src="${esc(logoSrc)}" alt="${esc(s.name)}" loading="lazy" />`
                        : `<span class="site-logo-badge" style="width:44px;height:44px;font-size:0.9rem;color:${esc(s.accent || '#0876F8')};">${esc(s.initials)}</span>`
                      }
                    </div>
                    <div style="font-weight:600;font-size:0.88rem;color:var(--w-navy);">${esc(s.name)}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- Commitment -->
        <section class="section">
          <div class="container">
            <div class="quality-split" data-reveal>
              <div class="prose-stack">
                <span class="eyebrow" style="margin-bottom:0;">Our Commitment</span>
                <h2 class="h3-display">${esc(a.commitmentTitle)}</h2>
                <p>${esc(a.commitmentText)}</p>
                <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;">
                  ${buttonL('Request a Proposal', '#/request-proposal', 'is-primary')}
                  ${buttonL('Explore Our Approach', '#/approach')}
                </div>
              </div>
              <div class="quality-split-media">
                <img src="${esc(pi.aboutCommitment || 'assets/images/service-facilities.jpg')}" alt="Windalls Commitment" loading="lazy" />
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     03. OUR SERVICES
     ======================================================================== */
  function renderServices(data) {
    const s = data.services;
    const pi = data.pageImages || {};
    const cats = s.categories || [];
    return `
      <div class="page-shell is-services-page">
        ${renderPageHero('03 · Our Services', s.heroHeadline, s.heroSub, ['01 Commercial Cleaning', '02 Specialist Cleaning', '03 Facilities Management & Support'], pi.servicesHero || 'assets/images/hero-services.jpg')}

        <section class="section">
          <div class="container">
            <div class="editorial-split" style="margin-bottom:44px;" data-reveal>
              <div>
                <span class="eyebrow">Three Principal Categories</span>
                <h2 class="h3-display">Commercial Cleaning &amp; Facilities Management</h2>
              </div>
              <div class="prose-stack">
                <p>${esc(s.intro)}</p>
                <p>From individual workplaces to multi-site commercial properties, Windalls focuses on delivering dependable services that support business continuity, maintain presentation standards and contribute to well-managed environments.</p>
              </div>
            </div>

            <div class="filter-bar" id="services-filter-bar">
              <button type="button" class="filter-pill is-active" data-svc-filter="all">All Services (${cats.reduce((acc, c) => acc + c.items.length, 0)})</button>
              ${cats.map((c) => `
                <button type="button" class="filter-pill" data-svc-filter="${esc(c.id)}">${esc(c.num)}. ${esc(c.name)}</button>
              `).join('')}
            </div>

            <div id="services-catalog">
              ${cats.map((c) => `
                <div class="service-cat-block" data-svc-cat="${esc(c.id)}" style="margin-bottom:64px;">
                  <div class="quality-split" style="margin-bottom:26px;padding:clamp(22px,3vw,36px);" data-reveal>
                    <div>
                      <span class="card-num-badge" style="margin-bottom:12px;">Category ${esc(c.num)}</span>
                      <h2 class="h3-display" style="margin-bottom:10px;">${esc(c.name)}</h2>
                      <p class="body-lg">${esc(c.subtitle)}</p>
                    </div>
                    <div class="quality-split-media" style="aspect-ratio:16/9;">
                      <img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy" />
                    </div>
                  </div>

                  <div class="bento-2" data-stagger>
                    ${(c.items || []).map((item, idx) => `
                      <div class="service-detail-card">
                        <span class="label-caps">${esc(c.num)}.${String(idx + 1).padStart(2, '0')}</span>
                        <h3>${esc(item.title)}</h3>
                        <p class="body-r">${esc(item.desc)}</p>
                        ${item.bullets && item.bullets.length ? `
                          <div class="check-list is-single" style="margin-top:8px;">
                            ${item.bullets.map((b) => `
                              <div class="check-item">
                                <span class="check-item-icon">${icon('check', 12)}</span>
                                <span>${esc(b)}</span>
                              </div>
                            `).join('')}
                          </div>
                        ` : ''}
                      </div>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function bindServices() {
    const bar = document.getElementById('services-filter-bar');
    if (!bar) return;
    const blocks = document.querySelectorAll('.service-cat-block');
    bar.querySelectorAll('[data-svc-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-svc-filter');
        bar.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
        blocks.forEach((blk) => {
          const match = filter === 'all' || blk.getAttribute('data-svc-cat') === filter;
          blk.style.display = match ? '' : 'none';
          if (match) {
            blk.querySelectorAll('[data-reveal], [data-stagger], .mob-reveal-item').forEach((el) => {
              el.style.setProperty('--mob-delay', '0s');
              el.classList.add('is-revealed');
            });
          }
        });
        if (global.WindallsMotion) global.WindallsMotion.checkVisibleRevealsAndCounters();
      });
    });
  }

  /* ========================================================================
     04. INDUSTRIES WE SERVE (All 14 Commercial Sectors)
     ======================================================================== */
  function renderIndustries(data) {
    const ind = data.industries;
    const pi = data.pageImages || {};
    return `
      <div class="page-shell">
        ${renderPageHero('04 · Industries We Serve', ind.heroHeadline, ind.heroSub, ['14 Commercial Sectors', 'Individual Premises & Multi-Site Portfolios', 'Melbourne & Sydney'], pi.industriesHero || 'assets/images/hero-industries.jpg')}

        <section class="section">
          <div class="container">
            <div class="section-header-split" data-reveal>
              <div>
                <span class="eyebrow">The Industries We Support</span>
                <input type="search" id="industry-search" class="form-input" placeholder="Search industries (e.g. Medical, Retail, Strata)..." autocomplete="off" style="margin-top:8px;" />
                <div id="industry-search-status" style="margin-top:8px;font-size:0.8rem;color:var(--w-g500);font-weight:500;"></div>
              </div>
              <div>
                <h2 class="h3-display" style="margin-bottom:12px;">Cleaning Solutions Designed Around Your Industry</h2>
                <p class="body-lg">Every sector presents distinct operational considerations—from hygiene standards and access arrangements to trading hours and presentation expectations.</p>
              </div>
            </div>

            <div class="bento-2" id="industries-full-grid" data-stagger>
              ${(ind.items || []).map((item, idx) => {
                const defaultImgs = [
                  'assets/images/service-commercial.jpg',
                  'assets/images/sector-healthcare.jpg',
                  'assets/images/sector-childcare.jpg',
                  'assets/images/sector-school.jpg',
                  'assets/images/sector-retail.jpg',
                  'assets/images/sector-automotive.jpg',
                  'assets/images/sector-warehouse.jpg',
                  'assets/images/service-facilities.jpg',
                  'assets/images/hero-calm-bg.jpg',
                  'assets/images/sector-hospitality.jpg',
                  'assets/images/hero-harbour-bg.jpg',
                  'assets/images/sector-gym.jpg',
                  'assets/images/sector-construction.jpg',
                  'assets/images/melbourne-sydney.jpg'
                ];
                const coverImg = item.image || defaultImgs[idx % defaultImgs.length];
                const searchHay = [item.num, item.name, item.tagline, item.desc, (item.areas || []).join(' ')].join(' ').toLowerCase();
                return `
                  <article class="industry-full-card" data-ind-search="${esc(searchHay)}">
                    <div class="industry-full-media">
                      <img src="${esc(coverImg)}" alt="${esc(item.name)}" loading="lazy" />
                      <div class="industry-full-media-scrim" aria-hidden="true"></div>
                      <div class="industry-full-header">
                        <div class="industry-mini-icon">${icon(item.icon, 20)}</div>
                        <span class="card-num-badge">${esc(item.num)}</span>
                      </div>
                    </div>
                    <div class="industry-full-body">
                      <h3 class="h4-display" style="font-size:1.32rem;">${esc(item.name)}</h3>
                      <p style="font-size:0.88rem;font-weight:600;color:var(--w-blue);">${esc(item.tagline)}</p>
                      <p class="body-r">${esc(item.desc)}</p>
                      <div class="industry-areas-box">
                        <span class="label-caps">Key Service Areas</span>
                        <div class="industry-areas-list">
                          ${(item.areas || []).map((a) => `<span class="area-tag">${esc(a)}</span>`).join('')}
                        </div>
                      </div>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
            <div id="industries-empty-state" class="bento-card" style="display:none;text-align:center;padding:36px 22px;margin-top:16px;">
              <h3 class="h5-body" style="margin-bottom:8px;">No Matching Industries Found</h3>
              <p class="body-r" style="margin-bottom:16px;">Try searching by sector or area (e.g. Medical, Retail, Strata, Warehouse, Gyms).</p>
              <button type="button" class="btn-sm is-blue" id="industry-search-reset">Show All Industries</button>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function bindIndustries() {
    const input = document.getElementById('industry-search');
    const grid = document.getElementById('industries-full-grid');
    if (!input || !grid) return;
    const cards = Array.from(grid.querySelectorAll('.industry-full-card'));
    const statusEl = document.getElementById('industry-search-status');
    const emptyEl = document.getElementById('industries-empty-state');
    const resetBtn = document.getElementById('industry-search-reset');

    const applyFilter = () => {
      const q = input.value.trim().toLowerCase();
      const terms = q ? q.split(/\s+/).filter(Boolean) : [];
      let shown = 0;

      if (q) {
        grid.classList.add('is-revealed');
        const headerSplit = input.closest('[data-reveal]');
        if (headerSplit) headerSplit.classList.add('is-revealed');
      }

      cards.forEach((c) => {
        const hay = c.getAttribute('data-ind-search') || '';
        const match = !terms.length || terms.every((t) => hay.includes(t));
        c.style.display = match ? '' : 'none';
        if (match) {
          shown += 1;
          if (q) {
            c.style.setProperty('--mob-delay', '0s');
            c.classList.add('is-revealed');
          }
        }
      });

      if (statusEl) {
        statusEl.textContent = q ? `Showing ${shown} of ${cards.length} industries` : '';
      }
      if (emptyEl) {
        emptyEl.style.display = shown === 0 ? '' : 'none';
      }
      if (global.WindallsMotion) global.WindallsMotion.checkVisibleRevealsAndCounters();
    };

    input.addEventListener('input', applyFilter);
    input.addEventListener('search', applyFilter);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyFilter();
        input.blur();
      }
    });
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        input.value = '';
        applyFilter();
        input.focus();
      });
    }
  }

  /* ========================================================================
     05. OUR APPROACH (8-Stage Executive Connected Timeline)
     ======================================================================== */
  function renderApproach(data) {
    const ap = data.approach;
    const stageMeta = [
      { phase: 'Phase 01 · Discovery', ic: 'chat' },
      { phase: 'Phase 02 · Evaluation', ic: 'building' },
      { phase: 'Phase 03 · Specification', ic: 'fileText' },
      { phase: 'Phase 04 · Mobilisation', ic: 'layers' },
      { phase: 'Phase 05 · Execution', ic: 'sparkles' },
      { phase: 'Phase 06 · Quality Assurance', ic: 'shieldCheck' },
      { phase: 'Phase 07 · Relationship', ic: 'user' },
      { phase: 'Phase 08 · Improvement', ic: 'sliders' }
    ];

    const pi = data.pageImages || {};

    return `
      <div class="page-shell">
        ${renderPageHero('05 · Our Approach', ap.heroHeadline, ap.heroSub, ['8-Stage Service Delivery Framework', 'Active Quality Oversight', 'Technology-Supported Operations'], pi.approachHero || 'assets/images/hero-approach.jpg')}

        <section class="section">
          <div class="container">
            <div class="approach-layout">
              <!-- Sticky Executive Index Rail -->
              <aside class="approach-rail" data-reveal>
                <div>
                  <span class="eyebrow">Service Delivery Framework</span>
                  <h2 class="h3-display" style="margin-bottom:14px;">A Structured Approach to Service Excellence.</h2>
                  <p class="body-r">No two commercial properties operate identically. Every Windalls contract follows an 8-stage operational methodology ensuring clarity, accountability and measurable standards.</p>
                </div>

                <div class="approach-index-box" id="approach-stage-index">
                  <span class="label-caps" style="padding:4px 10px 8px;">Jump to Stage</span>
                  ${(ap.stages || []).map((st, idx) => `
                    <button type="button" class="approach-index-link" data-jump-stage="stage-${idx + 1}">
                      <span class="approach-index-num">${esc(st.num)}</span>
                      <span>${esc(st.title)}</span>
                    </button>
                  `).join('')}
                </div>

                <div>
                  ${buttonL('Arrange a Site Assessment', '#/request-proposal', 'is-primary')}
                </div>
              </aside>

              <!-- Connected Vertical Timeline -->
              <div class="stage-timeline" data-stagger>
                ${(ap.stages || []).map((st, idx) => {
                  const meta = stageMeta[idx] || { phase: 'Stage ' + st.num, ic: 'shieldCheck' };
                  return `
                    <article class="stage-card" id="stage-${idx + 1}">
                      <div class="stage-node">${esc(st.num)}</div>
                      <div class="stage-card-top">
                        <span class="stage-phase-pill">${esc(meta.phase)}</span>
                        <span class="stage-icon-badge">${icon(meta.ic, 18)}</span>
                      </div>
                      <h3 class="h4-display" style="margin-bottom:5px;font-size:1.45rem;">${esc(st.title)}</h3>
                      <p style="font-weight:600;color:var(--w-blue);font-size:0.9rem;margin-bottom:12px;">${esc(st.subtitle)}</p>
                      <p class="body-r" style="max-width:64ch;">${esc(st.desc)}</p>
                      <div class="stage-deliverables">
                        <span class="stage-deliverables-label">Key Operational Focus</span>
                        <div class="check-list" style="margin-top:0;">
                          ${(st.points || []).map((pt) => `
                            <div class="check-item">
                              <span class="check-item-icon">${icon('check', 12)}</span>
                              <span>${esc(pt)}</span>
                            </div>
                          `).join('')}
                        </div>
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- Operational Principles -->
        <section class="section-sm">
          <div class="container">
            <div class="section-header-split" data-reveal>
              <div><span class="eyebrow">Operational Principles</span></div>
              <div><h2 class="h3-display">Built on Accountability &amp; Practical Thinking.</h2></div>
            </div>
            <div class="bento-3" data-stagger>
              ${(ap.principles || []).map((pr, i) => `
                <div class="bento-card">
                  <span class="card-num-badge">0${i + 1}</span>
                  <h3 class="h5-body">${esc(pr.title)}</h3>
                  <p class="body-r">${esc(pr.desc)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- Technology & Multi-Site -->
        <section class="section">
          <div class="container">
            <div class="bento-2" data-stagger>
              <div class="bento-card is-navy">
                <span class="label-caps">Technology &amp; Operational Systems</span>
                <h3 class="h4-display">Supporting Service Delivery Through Better Information</h3>
                <p>Our operational systems focus on practical functionality—supporting accountability, clear documentation and service visibility without unnecessary complexity.</p>
                <div class="check-list is-single" style="margin-top:12px;">
                  ${(ap.techItems || []).map((t) => `
                    <div class="check-item" style="color:rgba(255,255,255,0.88);">
                      <span class="check-item-icon" style="background:rgba(8,118,248,0.28);color:#7BB7FF;">${icon('check', 12)}</span>
                      <span>${esc(t)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
              <div class="bento-card">
                <span class="label-caps">Multi-Site Portfolios</span>
                <h3 class="h4-display">Managing Multiple Commercial Locations</h3>
                <p class="body-r">Organisations operating across multiple properties require a balance between consistent service standards and the distinct requirements of each site.</p>
                <p class="body-r">Windalls provides central coordination paired with site-specific schedules, designated contacts and transparent reporting across Melbourne and Sydney portfolios.</p>
                <div style="margin-top:auto;padding-top:16px;">
                  ${buttonL('Request a Multi-Site Proposal', '#/request-proposal', 'is-primary')}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function bindApproach() {
    const rail = document.getElementById('approach-stage-index');
    if (!rail) return;
    rail.querySelectorAll('[data-jump-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.getAttribute('data-jump-stage'));
        if (target) {
          const y = target.getBoundingClientRect().top + window.scrollY - 104;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      });
    });
  }

  global.WindallsPagesCore = {
    esc,
    buttonL,
    renderPageHero,
    renderHome,
    bindHome,
    renderAbout,
    renderServices,
    bindServices,
    renderIndustries,
    bindIndustries,
    renderApproach,
    bindApproach
  };
})(window);
