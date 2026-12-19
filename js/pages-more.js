/* ==========================================================================
   WINDALLS — Corporate Page Renderers (Part 2)
   06 Quality & Compliance | 07 Insights (+ Article) | 08 Careers & Partnerships
   09 Request a Proposal | 10 Contact Windalls | Auth (Login/Register/Forgot)
   ========================================================================== */

(function (global) {
  'use strict';

  const Core = global.WindallsPagesCore;
  const esc = Core.esc;
  const buttonL = Core.buttonL;
  const renderPageHero = Core.renderPageHero;
  const icon = (name, size) => global.WindallsIcons.get(name, size);

  /* ========================================================================
     06. QUALITY & COMPLIANCE + RESPONSIBLE CLEANING
     ======================================================================== */
  function renderQuality(data) {
    const q = data.quality;
    const pi = data.pageImages || {};
    return `
      <div class="page-shell">
        ${renderPageHero('06 · Quality & Compliance', q.heroHeadline, q.heroSub, ['Site Inspections & Quality Monitoring', 'Workplace Health & Safety (WHS)', 'Environmentally Preferable Practices'], pi.qualityHero || 'assets/images/hero-quality.jpg')}

        <section class="section">
          <div class="container">
            <div class="section-header-split" data-reveal>
              <div><span class="eyebrow">10 Core Pillars</span></div>
              <div>
                <h2 class="h3-display" style="margin-bottom:12px;">Our Commitment to Quality &amp; Compliance</h2>
                <p class="body-lg">Maintaining commercial environments calls for clear procedures, appropriate supervision, competent personnel, WHS diligence and active documentation.</p>
              </div>
            </div>

            <div class="bento-2" data-stagger>
              ${(q.pillars || []).map((p) => `
                <div class="bento-card">
                  <span class="card-num-badge">${esc(p.num)}</span>
                  <h3 class="h5-body">${esc(p.title)}</h3>
                  <p class="body-r">${esc(p.desc)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- Responsible Cleaning & Environmental Practices -->
        <section class="section-sm">
          <div class="container">
            <div class="quality-split" data-reveal>
              <div class="prose-stack">
                <span class="eyebrow" style="margin-bottom:0;">Responsible Cleaning &amp; Environmental Practices</span>
                <h2 class="h3-display">Safe Practices. Considered Products. Responsible Resource Use.</h2>
                <p>Where suitable and practical, Windalls seeks to use environmentally preferable cleaning chemicals and consumables that support effective cleaning outcomes while reducing avoidable environmental impacts.</p>
                <div class="check-list is-single" style="margin-top:8px;">
                  ${(q.responsibleCommitments || []).map((item) => `
                    <div class="check-item">
                      <span class="check-item-icon">${icon('leaf', 12)}</span>
                      <span>${esc(item)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
              <div class="quality-split-media">
                <img src="${esc(pi.qualityResponsible || 'assets/images/sector-healthcare.jpg')}" alt="Responsible Commercial Cleaning" loading="lazy" />
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     07. INSIGHTS (Managed Dynamically by Admin Panel) + ARTICLE VIEW
     ======================================================================== */
  function renderArticleBlocks(article) {
    const paragraphs = Array.isArray(article.body)
      ? article.body
      : String(article.body || '').split(/\n\n+/);
    return paragraphs.map((block) => {
      const trimmed = String(block).trim();
      if (trimmed.startsWith('### ')) {
        return `<h3>${esc(trimmed.slice(4))}</h3>`;
      }
      return `<p>${esc(trimmed)}</p>`;
    }).join('');
  }

  function renderInlineReaderMarkup(article, index, total) {
    if (!article) return '';
    return `
      <div class="insights-reader-shell is-tab-anim">
        <div class="insights-reader-topbar">
          <div class="insights-reader-meta">
            <span class="card-num-badge">${esc(article.category)}</span>
            <span class="label-caps">${esc(article.date)} · ${esc(article.readTime || '4 min read')}</span>
            <span class="label-caps">By ${esc(article.author || 'Windalls')}</span>
          </div>
          ${total > 1 ? `
            <div class="insights-reader-nav">
              <span class="insights-reader-counter">Article ${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span>
              <button type="button" class="btn-sm is-ghost" data-reader-step="-1" aria-label="Previous article">${icon('arrowLeft', 15)}</button>
              <button type="button" class="btn-sm is-ghost" data-reader-step="1" aria-label="Next article">${icon('arrowRight', 15)}</button>
            </div>
          ` : ''}
        </div>

        <div class="insights-reader-header">
          <h2 class="h2-display">${esc(article.title)}</h2>
          <p class="insights-reader-lead">${esc(article.excerpt)}</p>
        </div>

        <div class="insights-reader-grid">
          <div class="insights-reader-aside">
            <div class="insights-reader-cover">
              <img src="${esc(article.image)}" alt="${esc(article.title)}" />
            </div>
            <div class="bento-card is-blue insights-reader-cta">
              <span class="label-caps">Need a Tailored Cleaning Programme?</span>
              <h3 class="h5-body">Speak with our Melbourne &amp; Sydney operations team.</h3>
              <p>Structured cleaning specifications, regular inspections and dependable service delivery tailored to your facility.</p>
              <div style="margin-top:6px;">
                ${buttonL('Request a Proposal', '#/request-proposal', 'is-glass')}
              </div>
            </div>
          </div>

          <div class="insights-reader-prose">
            ${renderArticleBlocks(article)}
          </div>
        </div>
      </div>
    `;
  }

  function renderInsights(data) {
    const articles = (data.insights || []).filter((a) => a.published !== false);
    const categories = ['ALL'].concat([...new Set(articles.map((a) => a.category))]);
    const pi = data.pageImages || {};
    const activeArticle = articles[0] || null;

    return `
      <div class="page-shell is-insights-page">
        ${renderPageHero('07 · Insights', 'Insights for Better Commercial Environments.', 'Industry articles, commercial cleaning advice, workplace hygiene guidance and operational perspectives — dynamically managed by Windalls.', ['Commercial Cleaning', 'Workplace Hygiene', 'Facilities Management'], pi.insightsHero || 'assets/images/hero-insights.jpg')}

        <section class="section">
          <div class="container">
            <div class="filter-bar" id="insights-filter-bar">
              ${categories.map((cat, idx) => `
                <button type="button" class="filter-pill ${idx === 0 ? 'is-active' : ''}" data-ins-cat="${esc(cat)}">${esc(cat)}</button>
              `).join('')}
            </div>

            <div class="insights-grid" id="insights-list-grid" data-stagger>
              ${articles.length ? articles.map((article, idx) => `
                <article class="insight-card ${idx === 0 ? 'is-selected-article' : ''}" data-article-cat="${esc(article.category)}" data-article-slug="${esc(article.slug)}">
                  <div>
                    <div class="insight-cover">
                      <img src="${esc(article.image)}" alt="${esc(article.title)}" loading="lazy" />
                    </div>
                    <div class="insight-body" style="margin-top:14px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                        <span class="label-caps">${esc(article.category)}</span>
                        <span class="label-caps" style="font-weight:500;">${esc(article.date)} · ${esc(article.readTime || '4 min read')}</span>
                      </div>
                      <h3 class="h5-body insight-title">${esc(article.title)}</h3>
                      <p class="insight-excerpt">${esc(article.excerpt)}</p>
                    </div>
                  </div>
                  ${buttonL('Read article', '#/insights/' + encodeURIComponent(article.slug), 'is-white')}
                </article>
              `).join('') : `
                <div class="bento-card" style="grid-column:1/-1;text-align:center;padding:56px;">
                  <h3 class="h4-display">New Insights Coming Soon</h3>
                  <p class="body-r">Articles can be published directly via the Windalls Admin Panel.</p>
                </div>
              `}
            </div>

            ${activeArticle ? `
              <div class="insights-inline-reader" id="insights-inline-reader">
                ${renderInlineReaderMarkup(activeArticle, 0, articles.length)}
              </div>
            ` : ''}
          </div>
        </section>
      </div>
    `;
  }

  function bindInsights() {
    const bar = document.getElementById('insights-filter-bar');
    const grid = document.getElementById('insights-list-grid');
    const reader = document.getElementById('insights-inline-reader');
    if (!bar || !grid) return;

    const articles = (global.WindallsStore.get().insights || []).filter((a) => a.published !== false);
    const cards = Array.from(grid.querySelectorAll('.insight-card'));
    let activeSlug = articles[0] ? articles[0].slug : '';

    const selectArticle = (slug, shouldScroll) => {
      const idx = articles.findIndex((a) => a.slug === slug);
      if (idx === -1) return;
      activeSlug = slug;
      cards.forEach((c) => c.classList.toggle('is-selected-article', c.getAttribute('data-article-slug') === slug));
      if (reader) {
        reader.innerHTML = renderInlineReaderMarkup(articles[idx], idx, articles.length);
        bindReaderNav();
        if (shouldScroll) {
          const top = reader.getBoundingClientRect().top + window.scrollY - 104;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      }
    };

    const bindReaderNav = () => {
      if (!reader) return;
      reader.querySelectorAll('[data-reader-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!articles.length) return;
          const step = Number(btn.getAttribute('data-reader-step') || 0);
          const curIdx = Math.max(0, articles.findIndex((a) => a.slug === activeSlug));
          const nextIdx = (curIdx + step + articles.length) % articles.length;
          selectArticle(articles[nextIdx].slug, false);
        });
      });
    };
    bindReaderNav();

    cards.forEach((card) => {
      const slug = card.getAttribute('data-article-slug');
      const link = card.querySelector('.button-l');
      if (link) {
        link.addEventListener('click', (e) => {
          if (window.innerWidth > 768 && reader && slug) {
            e.preventDefault();
            selectArticle(slug, true);
          }
        });
      }
      card.addEventListener('click', (e) => {
        if (window.innerWidth > 768 && reader && slug && !e.target.closest('a')) {
          selectArticle(slug, true);
        }
      });
    });

    bar.querySelectorAll('[data-ins-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-ins-cat');
        bar.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
        grid.classList.add('is-revealed');
        let firstVisibleSlug = '';
        let activeStillVisible = false;
        cards.forEach((c) => {
          const match = cat === 'ALL' || c.getAttribute('data-article-cat') === cat;
          c.style.display = match ? '' : 'none';
          if (match) {
            const cSlug = c.getAttribute('data-article-slug') || '';
            if (!firstVisibleSlug) firstVisibleSlug = cSlug;
            if (cSlug === activeSlug) activeStillVisible = true;
            c.style.setProperty('--mob-delay', '0s');
            c.classList.add('is-revealed');
          }
        });
        if (window.innerWidth > 768 && !activeStillVisible && firstVisibleSlug) {
          selectArticle(firstVisibleSlug, false);
        }
        if (global.WindallsMotion) global.WindallsMotion.checkVisibleRevealsAndCounters();
      });
    });
  }

  function renderInsightDetail(data, slug) {
    const decoded = decodeURIComponent(slug || '');
    const article = (data.insights || []).find((a) => a.slug === decoded) || (data.insights || [])[0];
    if (!article) return renderInsights(data);

    return `
      <div class="page-shell">
        <section class="section article-detail-section">
          <div class="container">
            <div class="article-content">
              <a href="#/insights" class="link-kinetic" style="margin-bottom:22px;">
                ${icon('arrowLeft', 18)} <span>Back to Insights</span>
              </a>
              <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px;flex-wrap:wrap;">
                <span class="card-num-badge">${esc(article.category)}</span>
                <span class="label-caps">${esc(article.date)} · ${esc(article.readTime || '4 min read')}</span>
                <span class="label-caps">By ${esc(article.author || 'Windalls')}</span>
              </div>
              <h1 class="h2-display">${esc(article.title)}</h1>
              <p class="body-lg" style="margin-top:16px;">${esc(article.excerpt)}</p>
              <img class="article-hero-img" src="${esc(article.image)}" alt="${esc(article.title)}" />

              <div>
                ${renderArticleBlocks(article)}
              </div>

              <div class="bento-card" style="margin-top:44px;flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:20px;">
                <div>
                  <span class="label-caps">Need a Tailored Cleaning Programme?</span>
                  <h3 class="h5-body" style="margin-top:6px;">Speak with our Melbourne &amp; Sydney operations team.</h3>
                </div>
                ${buttonL('Request a Proposal', '#/request-proposal', 'is-primary')}
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  /* ========================================================================
     08. CAREERS & PARTNERSHIPS (with 3 Interactive Registration Forms)
     ======================================================================== */
  function renderCareers(data) {
    const c = data.careers;
    const pi = data.pageImages || {};
    return `
      <div class="page-shell is-careers-page">
        ${renderPageHero('08 · Careers & Partnerships', c.heroHeadline, c.heroSub, ['Careers at Windalls', 'Subcontractor Registration', 'Business & Strategic Partnerships'], pi.careersHero || 'assets/images/hero-careers.jpg')}

        <!-- 01 Careers & Opportunities -->
        <section class="section careers-sec-roles">
          <div class="container">
            <div class="section-header-split" data-reveal>
              <div><span class="eyebrow">01 · Careers at Windalls</span></div>
              <div>
                <h2 class="h3-display" style="margin-bottom:12px;">Build a Career with Purpose</h2>
                <p class="body-lg">We value individuals who take pride in their work, demonstrate reliability and share our commitment to professional standards across Melbourne and Sydney.</p>
              </div>
            </div>
            <div class="bento-3" data-stagger>
              ${(c.opportunities || []).map((role, i) => `
                <div class="bento-card">
                  <span class="card-num-badge">0${i + 1}</span>
                  <h3 class="h5-body">${esc(role.title)}</h3>
                  <p class="body-r">${esc(role.desc)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- 02 Workplace Philosophy -->
        <section class="section-sm careers-sec-philosophy">
          <div class="container">
            <div class="section-header-split" data-reveal>
              <div><span class="eyebrow">02 · Workplace Philosophy</span></div>
              <div><h2 class="h3-display">Professionalism Begins with People.</h2></div>
            </div>
            <div class="bento-3" data-stagger>
              ${(c.philosophy || []).map((val) => `
                <div class="bento-card">
                  <h3 class="h5-body">${esc(val.title)}</h3>
                  <p class="body-r">${esc(val.desc)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <!-- 04 Subcontractors & 05 Strategic Partnerships -->
        <section class="section careers-sec-partners">
          <div class="container">
            <div class="careers-partners-tabs" id="careers-partners-tabs" role="tablist" aria-label="Partner pathways">
              <button type="button" class="filter-pill is-active" data-partner-tab="subcontractors" role="tab" aria-selected="true">04 · Subcontractors</button>
              <button type="button" class="filter-pill" data-partner-tab="partnerships" role="tab" aria-selected="false">05 · Partnerships</button>
            </div>
            <div class="bento-2" data-stagger>
              <div class="bento-card careers-partner-panel is-active" data-partner-panel="subcontractors">
                <span class="card-num-badge">04 · Subcontractors</span>
                <h3 class="h4-display">Working with Professional Service Partners</h3>
                <p class="body-r">We welcome expressions of interest from established cleaning businesses and specialist contractors across Melbourne and Sydney.</p>
                <div style="margin-top:8px;">
                  <span class="label-caps" style="margin-bottom:8px;">Subcontractor Requirements</span>
                  <div class="check-list is-single">
                    ${(c.subcontractorReqs || []).map((req) => `
                      <div class="check-item">
                        <span class="check-item-icon">${icon('check', 12)}</span>
                        <span>${esc(req)}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <div class="bento-card careers-partner-panel" data-partner-panel="partnerships">
                <span class="card-num-badge">05 · Business Partnerships</span>
                <h3 class="h4-display">Creating Value Through Collaboration</h3>
                <div class="prose-stack" style="gap:12px;margin-top:6px;">
                  ${(c.partnerTypes || []).map((pt) => `
                    <div class="careers-partner-item" style="padding:14px;border-radius:14px;background:var(--w-white);border:1px solid var(--border-light);">
                      <div style="font-weight:600;color:var(--w-navy);font-size:0.95rem;margin-bottom:3px;">${esc(pt.title)}</div>
                      <div style="font-size:0.86rem;color:var(--w-g500);line-height:1.45;">${esc(pt.desc)}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 07 Interactive Register Your Interest Form -->
        <section class="section-sm careers-sec-register" id="register-interest-section">
          <div class="container">
            <div class="editorial-split">
              <div data-reveal>
                <span class="eyebrow">07 · Register Your Interest</span>
                <h2 class="h3-display" style="margin-bottom:14px;">Apply, Register or Partner with Windalls.</h2>
                <p class="body-lg">Select the pathway that matches your enquiry below. All submissions are received directly by the Windalls operations and recruitment team.</p>
              </div>
              <div class="form-card" data-reveal>
                <div class="filter-bar" id="career-form-tabs" style="margin-bottom:24px;">
                  <button type="button" class="filter-pill is-active" data-app-type="Career Application">Apply for a Position</button>
                  <button type="button" class="filter-pill" data-app-type="Subcontractor Registration">Subcontractor Registration</button>
                  <button type="button" class="filter-pill" data-app-type="Business Partnership">Partnership Enquiry</button>
                </div>

                <form id="career-application-form">
                  <input type="hidden" name="type" id="app-type-input" value="Career Application" />
                  <div class="form-grid">
                    <div class="form-group">
                      <label class="form-label">Full Name / Business Name *</label>
                      <input type="text" name="name" class="form-input" required placeholder="e.g. Jordan Taylor" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Email Address *</label>
                      <input type="email" name="email" class="form-input" required placeholder="name@example.com.au" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Phone Number *</label>
                      <input type="tel" name="phone" class="form-input" required placeholder="04XX XXX XXX" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Location *</label>
                      <select name="location" class="form-select" required>
                        <option value="Melbourne Metropolitan, VIC">Melbourne Metropolitan, VIC</option>
                        <option value="Regional Victoria">Regional Victoria</option>
                        <option value="Sydney Metropolitan, NSW">Sydney Metropolitan, NSW</option>
                        <option value="Melbourne & Sydney">Melbourne &amp; Sydney</option>
                      </select>
                    </div>
                    <div class="form-group is-full" id="abn-field-group" style="display:none;">
                      <label class="form-label">ABN &amp; Insurance / Licence Details</label>
                      <input type="text" name="abn" class="form-input" placeholder="ABN XX XXX XXX XXX · Public Liability Insurance" />
                    </div>
                    <div class="form-group is-full">
                      <label class="form-label">Relevant Experience, Role or Capabilities *</label>
                      <textarea name="details" class="form-textarea" required placeholder="Tell us about your experience, preferred role, availability or service capabilities..."></textarea>
                    </div>
                  </div>
                  <div style="margin-top:20px;">
                    <button type="submit" class="btn btn-primary" style="width:100%;">
                      <span>Submit Expression of Interest</span>
                      ${icon('arrowUpRight', 18)}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function bindCareers() {
    const partnerTabBar = document.getElementById('careers-partners-tabs');
    if (partnerTabBar) {
      partnerTabBar.querySelectorAll('[data-partner-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-partner-tab');
          partnerTabBar.querySelectorAll('[data-partner-tab]').forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
          });
          document.querySelectorAll('.careers-partner-panel').forEach((panel) => {
            panel.classList.toggle('is-active', panel.getAttribute('data-partner-panel') === target);
          });
        });
      });
    }

    const tabBar = document.getElementById('career-form-tabs');
    const typeInput = document.getElementById('app-type-input');
    const abnGroup = document.getElementById('abn-field-group');
    const form = document.getElementById('career-application-form');

    if (tabBar && typeInput) {
      tabBar.querySelectorAll('[data-app-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-app-type');
          typeInput.value = val;
          tabBar.querySelectorAll('.filter-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
          if (abnGroup) abnGroup.style.display = val === 'Career Application' ? 'none' : 'flex';
        });
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        global.WindallsStore.addApplication({
          type: fd.get('type'),
          name: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          location: fd.get('location'),
          abn: fd.get('abn') || '',
          details: fd.get('details')
        });
        form.reset();
        global.WindallsApp.toast('Thank you! Your expression of interest has been submitted.', 'success');
      });
    }
  }

  /* ========================================================================
     09. REQUEST A PROPOSAL
     ======================================================================== */
  function renderProposal(data) {
    const steps = [
      { num: '01', title: 'Submit Your Enquiry', desc: 'Provide details about your business, property location, facility type and required services.' },
      { num: '02', title: 'Initial Consultation', desc: 'We review your enquiry and contact you to clarify service expectations, operating hours and priorities.' },
      { num: '03', title: 'Site Assessment', desc: 'Where appropriate, we arrange a site inspection to evaluate layout, flooring, access and scope.' },
      { num: '04', title: 'Tailored Service Proposal', desc: 'We prepare a clear proposal detailing recommended services, schedules and commercial terms.' },
      { num: '05', title: 'Service Commencement', desc: 'Once accepted, we coordinate onboarding, personnel briefing and seamless service commencement.' }
    ];

    const pi = data.pageImages || {};

    return `
      <div class="page-shell">
        ${renderPageHero('09 · Request a Proposal', 'Your Facility. Your Requirements. A Tailored Solution.', 'Request a commercial cleaning quotation, enquire about specialist services or arrange an initial site inspection across Melbourne and Sydney.', ['Tailored Cleaning Specifications', 'On-Site Assessments', 'Response via ' + data.brand.email], pi.proposalHero || 'assets/images/hero-proposal.jpg')}

        <section class="section">
          <div class="container">
            <div class="editorial-split">
              <div data-reveal>
                <span class="eyebrow">How Our Proposal Process Works</span>
                <h2 class="h3-display" style="margin-bottom:22px;">Straightforward, Transparent &amp; Tailored.</h2>
                <div class="stage-list" style="gap:12px;">
                  ${steps.map((s) => `
                    <div class="bento-card" style="padding:18px 20px;">
                      <div style="display:flex;align-items:center;gap:12px;">
                        <span class="card-num-badge">${s.num}</span>
                        <h3 class="h6-body" style="font-weight:700;">${s.title}</h3>
                      </div>
                      <p class="body-r" style="font-size:0.9rem;">${s.desc}</p>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="form-card" data-reveal>
                <span class="eyebrow" style="margin-bottom:6px;">Proposal &amp; Site Inspection Form</span>
                <h2 class="h4-display" style="margin-bottom:22px;">Request Your Tailored Proposal</h2>
                <form id="proposal-request-form">
                  <div class="form-grid">
                    <div class="form-group">
                      <label class="form-label">Full Name *</label>
                      <input type="text" name="name" class="form-input" required placeholder="Your full name" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Company / Organisation *</label>
                      <input type="text" name="company" class="form-input" required placeholder="Business or building name" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Business Email *</label>
                      <input type="email" name="email" class="form-input" required placeholder="you@company.com.au" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Contact Number *</label>
                      <input type="tel" name="phone" class="form-input" required placeholder="04XX XXX XXX" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Property Location *</label>
                      <select name="location" class="form-select" required>
                        <option value="Melbourne CBD & Inner Suburbs, VIC">Melbourne CBD &amp; Inner Suburbs, VIC</option>
                        <option value="Melbourne Eastern / South-Eastern Suburbs, VIC">Melbourne Eastern / South-Eastern Suburbs, VIC</option>
                        <option value="Melbourne Northern / Western Suburbs, VIC">Melbourne Northern / Western Suburbs, VIC</option>
                        <option value="Regional Victoria">Regional Victoria</option>
                        <option value="Sydney CBD & Metropolitan, NSW">Sydney CBD &amp; Metropolitan, NSW</option>
                        <option value="Multi-Site (Melbourne & Sydney)">Multi-Site (Melbourne &amp; Sydney)</option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label class="form-label">Facility / Industry Type *</label>
                      <select name="facilityType" class="form-select" required>
                        ${(data.industries.items || []).map((i) => `<option value="${esc(i.name)}">${esc(i.name)}</option>`).join('')}
                      </select>
                    </div>
                    <div class="form-group">
                      <label class="form-label">Required Service Category *</label>
                      <select name="serviceType" class="form-select" required>
                        <option value="Ongoing Commercial Cleaning">Ongoing Commercial Cleaning</option>
                        <option value="Commercial Carpet Steam Cleaning">Commercial Carpet Steam Cleaning</option>
                        <option value="Specialist Floor & Window Cleaning">Specialist Floor &amp; Window Cleaning</option>
                        <option value="Builders & Post-Construction Cleaning">Builders &amp; Post-Construction Cleaning</option>
                        <option value="Commercial End-of-Lease Cleaning">Commercial End-of-Lease Cleaning</option>
                        <option value="Multi-Site Cleaning & Facilities Support">Multi-Site Cleaning &amp; Facilities Support</option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label class="form-label">Preferred Cleaning Frequency</label>
                      <select name="frequency" class="form-select">
                        <option value="Daily (5–7 days/week)">Daily (5–7 days/week)</option>
                        <option value="2–3 Times per Week">2–3 Times per Week</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Periodic / One-Off Specialist">Periodic / One-Off Specialist</option>
                        <option value="To Be Discussed on Site">To Be Discussed on Site</option>
                      </select>
                    </div>
                    <div class="form-group is-full">
                      <label class="form-label">Arrange a Site Inspection?</label>
                      <select name="siteInspection" class="form-select">
                        <option value="Yes — Request Site Assessment">Yes — I would like to arrange a site inspection</option>
                        <option value="Initial Phone/Email Consultation First">Start with an initial phone/email consultation first</option>
                      </select>
                    </div>
                    <div class="form-group is-full">
                      <label class="form-label">Facility Details &amp; Requirements *</label>
                      <textarea name="notes" class="form-textarea" required placeholder="Tell us about your approximate floor area, operating hours, priority areas, or specific service goals..."></textarea>
                    </div>
                  </div>
                  <div style="margin-top:22px;">
                    <button type="submit" class="btn btn-primary" style="width:100%;">
                      <span>Submit Proposal Request</span>
                      ${icon('arrowUpRight', 18)}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function bindProposal() {
    const form = document.getElementById('proposal-request-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      global.WindallsStore.addProposal({
        name: fd.get('name'),
        company: fd.get('company'),
        email: fd.get('email'),
        phone: fd.get('phone'),
        location: fd.get('location'),
        facilityType: fd.get('facilityType'),
        serviceType: fd.get('serviceType'),
        frequency: fd.get('frequency'),
        siteInspection: fd.get('siteInspection'),
        notes: fd.get('notes')
      });
      form.reset();
      global.WindallsApp.toast('Proposal request received! Our team will contact you shortly.', 'success');
    });
  }

  /* ========================================================================
     10. CONTACT WINDALLS
     ======================================================================== */
  function renderContact(data) {
    const b = data.brand;
    const pi = data.pageImages || {};
    return `
      <div class="page-shell">
        ${renderPageHero('10 · Contact Windalls', "Let's Start a Conversation.", 'Whether you are seeking commercial cleaning services, managing an existing service arrangement or exploring a partnership, we welcome the opportunity to hear from you.', [b.email, 'Melbourne HQ — Hawthorn, VIC', 'Sydney Service Coverage, NSW'], pi.contactHero || 'assets/images/hero-contact.jpg')}

        <section class="section">
          <div class="container">
            <div class="bento-3" style="margin-bottom:52px;" data-stagger>
              <div class="bento-card">
                <div class="industry-mini-icon">${icon('mail', 20)}</div>
                <h3 class="h5-body">General Enquiries</h3>
                <p class="body-r">Direct email for business enquiries, service information and commercial discussions.</p>
                <a href="mailto:${esc(b.email)}" class="link-kinetic" style="margin-top:auto;">${esc(b.email)} ${icon('arrowUpRight', 16)}</a>
              </div>
              <div class="bento-card">
                <div class="industry-mini-icon">${icon('mapPin', 20)}</div>
                <h3 class="h5-body">Melbourne Headquarters</h3>
                <p class="body-r"><strong>${esc(b.melbourneHQ)}</strong><br>${esc(b.melbourneDetail)}</p>
              </div>
              <div class="bento-card">
                <div class="industry-mini-icon">${icon('globe', 20)}</div>
                <h3 class="h5-body">Sydney Service Coverage</h3>
                <p class="body-r"><strong>${esc(b.sydneyOffice)}</strong><br>${esc(b.sydneyDetail)}</p>
              </div>
            </div>

            <div class="editorial-split">
              <div data-reveal>
                <span class="eyebrow">Areas We Serve</span>
                <h2 class="h3-display" style="margin-bottom:16px;">Melbourne &amp; Sydney Commercial Districts</h2>
                <p class="body-lg" style="margin-bottom:20px;">From single corporate suites to multi-site commercial portfolios, our operational coverage supports enquiries across:</p>
                <div class="check-list is-single">
                  ${[
                    'Melbourne CBD and surrounding business districts',
                    "Melbourne's eastern, western, northern and south-eastern suburbs",
                    'Selected regional Victorian commercial locations',
                    'Sydney CBD and metropolitan commercial districts',
                    'Commercial property portfolios and multi-site organisations'
                  ].map((area) => `
                    <div class="check-item">
                      <span class="check-item-icon">${icon('check', 12)}</span>
                      <span>${area}</span>
                    </div>
                  `).join('')}
                </div>
                <div style="margin-top:26px;">
                  ${buttonL('Request a Tailored Proposal', '#/request-proposal')}
                </div>
              </div>

              <div class="form-card" data-reveal>
                <span class="eyebrow" style="margin-bottom:6px;">Send Us an Enquiry</span>
                <h2 class="h4-display" style="margin-bottom:20px;">How Can We Assist You?</h2>
                <form id="contact-enquiry-form">
                  <div class="form-grid">
                    <div class="form-group">
                      <label class="form-label">Full Name *</label>
                      <input type="text" name="name" class="form-input" required placeholder="Your full name" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Company / Organisation</label>
                      <input type="text" name="company" class="form-input" placeholder="Organisation name" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Email Address *</label>
                      <input type="email" name="email" class="form-input" required placeholder="you@company.com.au" />
                    </div>
                    <div class="form-group">
                      <label class="form-label">Contact Number *</label>
                      <input type="tel" name="phone" class="form-input" required placeholder="04XX XXX XXX" />
                    </div>
                    <div class="form-group is-full">
                      <label class="form-label">Enquiry Category *</label>
                      <select name="category" class="form-select" required>
                        <option value="Commercial Cleaning & Service Proposals">Commercial Cleaning &amp; Service Proposals</option>
                        <option value="Existing Clients & Service Enquiries">Existing Clients &amp; Service Enquiries</option>
                        <option value="Careers & Subcontractor Enquiries">Careers &amp; Subcontractor Enquiries</option>
                        <option value="General Business Enquiry">General Business Enquiry</option>
                      </select>
                    </div>
                    <div class="form-group is-full">
                      <label class="form-label">Subject *</label>
                      <input type="text" name="subject" class="form-input" required placeholder="Brief summary of your enquiry" />
                    </div>
                    <div class="form-group is-full">
                      <label class="form-label">Your Message *</label>
                      <textarea name="message" class="form-textarea" required placeholder="Provide details about your facility or how we can help..."></textarea>
                    </div>
                  </div>
                  <div style="margin-top:20px;">
                    <button type="submit" class="btn btn-primary" style="width:100%;">
                      <span>Submit Enquiry</span>
                      ${icon('arrowUpRight', 18)}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function bindContact() {
    const form = document.getElementById('contact-enquiry-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      global.WindallsStore.addEnquiry({
        name: fd.get('name'),
        company: fd.get('company') || '',
        email: fd.get('email'),
        phone: fd.get('phone'),
        category: fd.get('category'),
        subject: fd.get('subject'),
        message: fd.get('message')
      });
      form.reset();
      global.WindallsApp.toast('Your message has been sent to Windalls!', 'success');
    });
  }

  /* ========================================================================
     PORTAL AUTH SCREENS (/login, /admin-login, /register, /forgot-password)
     ======================================================================== */
  function renderAuth(mode) {
    const isReg = mode === 'register';
    const isForgot = mode === 'forgot';
    const isAdminLogin = mode === 'admin-login';
    const data = global.WindallsStore.get();
    const b = data.brand || {};
    const pi = data.pageImages || {};
    return `
      <div class="auth-page page-shell ${isAdminLogin ? 'is-admin-login' : ''}">
        <div class="auth-visual-panel">
          <img class="auth-visual-bg" src="${esc(pi.authHero || 'assets/images/hero-bg.jpg')}" alt="" />
          <div class="auth-visual-overlay"></div>
          <div class="auth-visual-top">
            <a href="#/" style="display:inline-flex;align-items:center;gap:12px;">
              <img src="${esc(b.logoPrimaryWhite || 'assets/logos/windalls-primary-tagline-white.svg')}" alt="Windalls" style="height:28px;width:auto;" />
            </a>
          </div>
          <div class="auth-visual-bottom">
            ${isAdminLogin ? `
              <span class="label-caps" style="color:#7BB7FF;margin-bottom:10px;">Restricted Administrator Gateway</span>
              <h1 class="h2-display" style="color:#fff;margin-bottom:14px;">Windalls CMS &amp; Operations Admin.</h1>
              <p style="color:rgba(255,255,255,0.8);max-width:460px;line-height:1.6;">
                Dedicated administrative sign-in for live website content management, media library updates, client &amp; staff approvals, and enquiry management.
              </p>
              <div class="auth-role-badges">
                <span class="auth-role-pill">Admin CMS Studio</span>
                <span class="auth-role-pill">Portal Approvals</span>
                <span class="auth-role-pill">Live Site Controls</span>
              </div>
            ` : `
              <span class="label-caps" style="color:#7BB7FF;margin-bottom:10px;">Secure Portal Access</span>
              <h1 class="h2-display" style="color:#fff;margin-bottom:14px;">One Unified Gateway for Windalls Operations.</h1>
              <p style="color:rgba(255,255,255,0.8);max-width:460px;line-height:1.6;">
                Role-based access to Client Facility Reports &amp; Schedules, Employee Shift Operations, and Windalls Portal Services across Melbourne &amp; Sydney.
              </p>
              <div class="auth-role-badges">
                <span class="auth-role-pill">Client Portal</span>
                <span class="auth-role-pill">Employee Portal</span>
                <span class="auth-role-pill">Operations Support</span>
              </div>
            `}
          </div>
        </div>

        <div class="auth-form-panel">
          <div class="auth-card">
            ${isForgot ? `
              <span class="eyebrow">Account Recovery</span>
              <h2 class="h3-display" style="margin-bottom:10px;">Reset Password</h2>
              <p class="body-r" style="margin-bottom:26px;">Enter your registered Windalls email address and we’ll send recovery instructions.</p>
              <form id="auth-forgot-form" class="prose-stack" style="gap:16px;">
                <div class="form-group">
                  <label class="form-label">Email Address</label>
                  <input type="email" name="email" class="form-input" required placeholder="name@windalls.com.au" />
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%;">Send Recovery Link</button>
              </form>
              <p class="body-r" style="margin-top:22px;text-align:center;">
                Remembered your password? <a href="#/login" style="color:var(--w-blue);font-weight:600;">Back to Sign In</a>
              </p>
            ` : isReg ? `
              <span class="eyebrow">Controlled Account Provisioning</span>
              <h2 class="h3-display" style="margin-bottom:10px;">Request Portal Access</h2>
              <p class="body-r" style="margin-bottom:24px;">Registrations are reviewed and approved by a Windalls administrator prior to dashboard access.</p>
              <form id="auth-register-form" class="prose-stack" style="gap:14px;">
                <div class="form-group">
                  <label class="form-label">Full Name *</label>
                  <input type="text" name="name" class="form-input" required placeholder="Your full name" />
                </div>
                <div class="form-group">
                  <label class="form-label">Company / Team *</label>
                  <input type="text" name="organisation" class="form-input" required placeholder="Organisation or Windalls Team" />
                </div>
                <div class="form-group">
                  <label class="form-label">Email Address *</label>
                  <input type="email" name="email" class="form-input" required placeholder="you@company.com.au" />
                </div>
                <div class="form-group">
                  <label class="form-label">Account Type *</label>
                  <select name="role" class="form-select">
                    <option value="client">Client Portal Account</option>
                    <option value="employee">Employee / Staff Account</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Create Password *</label>
                  <input type="password" name="password" class="form-input" required minlength="6" placeholder="Minimum 6 characters" />
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%;margin-top:4px;">Submit Access Request</button>
              </form>
              <p class="body-r" style="margin-top:20px;text-align:center;">
                Already have an account? <a href="#/login" style="color:var(--w-blue);font-weight:600;">Sign In</a>
              </p>
            ` : isAdminLogin ? `
              <div class="auth-admin-badge">${icon('lock', 13)}<span>Administrator Access Only</span></div>
              <h2 class="h3-display" style="margin-bottom:10px;">Admin CMS Sign In</h2>
              <p class="body-r" style="margin-bottom:24px;">Sign in with your Windalls administrator login details to enter the CMS Admin Panel.</p>
              <form id="auth-admin-login-form" class="prose-stack" style="gap:16px;">
                <div class="form-group">
                  <label class="form-label">Administrator Email</label>
                  <input type="email" name="email" id="admin-login-email" class="form-input" required autocomplete="username" placeholder="Enter administrator email" />
                </div>
                <div class="form-group">
                  <label class="form-label">Administrator Password</label>
                  <input type="password" name="password" id="admin-login-password" class="form-input" required autocomplete="current-password" placeholder="Enter administrator password" />
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%;">
                  <span>Sign In to Admin Panel</span>
                  ${icon('arrowRight', 18)}
                </button>
              </form>

              <p class="body-r" style="margin-top:22px;text-align:center;font-size:0.88rem;">
                Client or staff member? <a href="#/login" style="color:var(--w-blue);font-weight:600;">Portal Sign In</a>
              </p>
            ` : `
              <span class="eyebrow">Windalls Portal</span>
              <h2 class="h3-display" style="margin-bottom:10px;">Sign In</h2>
              <p class="body-r" style="margin-bottom:24px;">Access your authorised Client or Employee dashboard.</p>
              <form id="auth-login-form" class="prose-stack" style="gap:16px;">
                <div class="form-group">
                  <label class="form-label">Email Address</label>
                  <input type="email" name="email" id="login-email" class="form-input" required autocomplete="username" placeholder="you@company.com.au" />
                </div>
                <div class="form-group">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <label class="form-label">Password</label>
                    <a href="#/forgot-password" style="font-size:0.82rem;color:var(--w-blue);font-weight:600;">Forgot password?</a>
                  </div>
                  <input type="password" name="password" id="login-password" class="form-input" required autocomplete="current-password" placeholder="Enter your password" />
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%;">
                  <span>Sign In to Portal</span>
                  ${icon('arrowRight', 18)}
                </button>
              </form>

              <div class="auth-demo-box">
                <div style="font-weight:600;color:var(--w-navy);">Quick Portal Access (Click to Autofill)</div>
                <div style="color:var(--w-g500);font-size:0.78rem;margin-top:2px;">Explore the Client Portal or Employee Portal:</div>
                <div class="auth-demo-btns">
                  <button type="button" class="auth-demo-btn" data-demo-role="client">Client Portal</button>
                  <button type="button" class="auth-demo-btn" data-demo-role="employee">Staff Portal</button>
                </div>
              </div>

              <p class="body-r" style="margin-top:20px;text-align:center;">
                Need an account? <a href="#/register" style="color:var(--w-blue);font-weight:600;">Request Portal Access</a>
              </p>
              <p class="body-r" style="margin-top:8px;text-align:center;font-size:0.85rem;color:var(--w-g500);">
                Administrator? <a href="#/admin-login" style="color:var(--w-blue);font-weight:600;">Admin CMS Sign In</a>
              </p>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function bindAuth() {
    const adminLoginForm = document.getElementById('auth-admin-login-form');
    if (adminLoginForm) {
      adminLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(adminLoginForm);
        const res = global.WindallsStore.login(fd.get('email'), fd.get('password'), { requiredRole: 'admin' });
        if (!res.ok) {
          global.WindallsApp.toast(res.error, 'error');
          return;
        }
        global.WindallsApp.toast('Welcome back, ' + res.user.name + '!', 'success');
        location.hash = '#/admin';
      });
    }

    const loginForm = document.getElementById('auth-login-form');
    if (loginForm) {
      document.querySelectorAll('[data-demo-role]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const role = btn.getAttribute('data-demo-role');
          const creds = {
            client: ['client@windalls.com.au', 'client123'],
            employee: ['employee@windalls.com.au', 'staff123']
          }[role];
          if (creds) {
            document.getElementById('login-email').value = creds[0];
            document.getElementById('login-password').value = creds[1];
          }
        });
      });

      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(loginForm);
        const res = global.WindallsStore.login(fd.get('email'), fd.get('password'));
        if (!res.ok) {
          global.WindallsApp.toast(res.error, 'error');
          return;
        }
        global.WindallsApp.toast('Welcome back, ' + res.user.name + '!', 'success');
        if (res.user.role === 'admin') location.hash = '#/admin';
        else if (res.user.role === 'client') location.hash = '#/portal/client';
        else location.hash = '#/portal/employee';
      });
    }

    const regForm = document.getElementById('auth-register-form');
    if (regForm) {
      regForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(regForm);
        const res = global.WindallsStore.registerAccount({
          name: fd.get('name'),
          organisation: fd.get('organisation'),
          email: fd.get('email'),
          role: fd.get('role'),
          password: fd.get('password')
        });
        if (!res.ok) {
          global.WindallsApp.toast(res.error, 'error');
          return;
        }
        regForm.reset();
        global.WindallsApp.toast('Access request submitted! Pending administrator approval.', 'success');
      });
    }

    const forgotForm = document.getElementById('auth-forgot-form');
    if (forgotForm) {
      forgotForm.addEventListener('submit', (e) => {
        e.preventDefault();
        forgotForm.reset();
        global.WindallsApp.toast('If an account exists for that email, recovery instructions have been dispatched.', 'info');
      });
    }
  }

  global.WindallsPagesMore = {
    renderQuality,
    renderInsights,
    bindInsights,
    renderInsightDetail,
    renderCareers,
    bindCareers,
    renderProposal,
    bindProposal,
    renderContact,
    bindContact,
    renderAuth,
    bindAuth
  };
})(window);
