/* ==========================================================================
   WINDALLS — Complete Default Corporate Content & CMS Data
   Sourced directly from content.pdf (Pages 1–70), Windalls_Logo_Guide-2.pdf,
   and Sites We Have Worked At reference.
   Every single field below is live-editable through the Windalls Admin Panel.
   ========================================================================== */

(function (global) {
  'use strict';

  global.WINDALLS_DEFAULT_DATA = {
    version: '1.4.0',
    brand: {
      name: 'Windalls',
      tagline: 'A Fresh Way Forward.',
      subtitle: 'Commercial Cleaning & Facilities Management',
      domain: 'www.windalls.com.au',
      email: 'service@windalls.com.au',
      phone: '1300 WINDALLS (Enquire via Email)',
      locationsText: 'Melbourne & Sydney, Australia',
      melbourneHQ: 'Hawthorn, Victoria, Australia',
      melbourneDetail: 'Headquartered in Melbourne, servicing metropolitan Melbourne and selected regional Victorian locations.',
      sydneyOffice: 'Sydney, New South Wales, Australia',
      sydneyDetail: 'Commercial cleaning and facilities management solutions for businesses and property portfolios across Sydney.',
      linkedinUrl: 'https://www.linkedin.com',
      instagramUrl: 'https://www.instagram.com',
      facebookUrl: 'https://www.facebook.com',
      acknowledgementText: 'Windalls acknowledges the Traditional Custodians of the lands on which we live, work and operate. We pay our respects to Elders past and present, and recognise the enduring connection of Aboriginal and Torres Strait Islander peoples to Country, culture and community.',
      flagAustralia: 'assets/images/flag-australia.png',
      flagAboriginal: 'assets/images/flag-aboriginal.png',
      acknowledgementArtwork: 'assets/images/acknowledgement-artwork.png',
      copyright: '© 2026 Windalls. All Rights Reserved.',
      logoMark: 'assets/logos/windalls-mark-blue-white.svg',
      logoWordmarkWhite: 'assets/logos/windalls-wordmark-white.svg',
      logoPrimaryColor: 'assets/logos/windalls-primary-tagline-fullcolour.svg',
      logoPrimaryWhite: 'assets/logos/windalls-primary-tagline-white.svg',
      logoWatermark: 'assets/logos/windalls-mark-black.svg',
      megaMenuImage: 'assets/images/melbourne-sydney.jpg'
    },

    pageImages: {
      aboutHero: 'assets/images/hero-about.jpg',
      aboutIntro: 'assets/images/service-commercial.jpg',
      aboutMissionVisionArt: 'assets/images/about-mv-art.jpg',
      aboutCommitment: 'assets/images/service-facilities.jpg',
      servicesHero: 'assets/images/hero-services.jpg',
      industriesHero: 'assets/images/hero-industries.jpg',
      approachHero: 'assets/images/hero-approach.jpg',
      qualityHero: 'assets/images/hero-quality.jpg',
      qualityResponsible: 'assets/images/sector-healthcare.jpg',
      insightsHero: 'assets/images/hero-insights.jpg',
      careersHero: 'assets/images/hero-careers.jpg',
      proposalHero: 'assets/images/hero-proposal.jpg',
      contactHero: 'assets/images/hero-contact.jpg',
      authHero: 'assets/images/hero-bg.jpg'
    },

    home: {
      heroBadge: 'Melbourne & Sydney · Commercial Cleaning & Facilities',
      heroTitle: 'A Fresh Way Forward.',
      heroSubTitle: 'Professional Cleaning. Better Environments.',
      heroDescription: 'Windalls delivers professional commercial cleaning and facilities management solutions for businesses, organisations and commercial properties across Melbourne and Sydney.',
      heroDescription2: 'Combining practical industry experience with structured service management, we help create clean, safe and professionally maintained environments where businesses can thrive.',
      heroPrimaryCta: 'Request a Proposal',
      heroPrimarySub: 'Tailored Programmes · Melbourne & Sydney',
      heroSecondaryCta: 'Explore Our Services',
      heroImage: 'assets/images/hero-house-bg.jpg',
      heroCardThumb: 'assets/images/service-commercial.jpg',

      // Sticky Orbital Convergence Intro Section (Synex Signature Scroll)
      orbitHeadline: 'Clean Spaces.\nBetter Standards.\nBuilt to Last.',
      orbitCenterTitle: 'A Better Standard of Commercial Cleaning.',
      orbitCenterText: 'Built on industry experience dating back to 2017, Windalls brings together practical cleaning expertise, professional management and dependable service delivery.',
      orbitCenterCta: 'Discover Windalls',
      orbitCenterImage: 'assets/images/service-commercial.jpg',
      orbitCards: [
        { tag: 'Corporate Offices', image: 'assets/images/service-commercial.jpg' },
        { tag: 'Healthcare Hygiene', image: 'assets/images/sector-healthcare.jpg' },
        { tag: 'Specialist Glass & Floor', image: 'assets/images/service-specialist.jpg' },
        { tag: 'Commercial Facilities', image: 'assets/images/service-facilities.jpg' },
        { tag: 'Melbourne & Sydney', image: 'assets/images/melbourne-sydney.jpg' }
      ],

      // About / Why Windalls Feature Section
      aboutEyebrow: 'Who We Are',
      aboutHeadline: 'Built on Experience. Driven by Standards.',
      aboutDescription: 'At Windalls, we believe a well-maintained environment makes a meaningful difference to the people and businesses that use it. Built on industry experience dating back to 2017, we develop tailored cleaning programmes maintained through effective communication and ongoing quality management.',
      aboutButtonText: 'Discover Windalls',

      whyPillars: [
        {
          num: '01',
          icon: 'building',
          title: 'Practical Industry Experience',
          description: 'Our foundations in commercial cleaning date back to 2017, providing firsthand knowledge of the requirements involved in maintaining different commercial environments.'
        },
        {
          num: '02',
          icon: 'sliders',
          title: 'Tailored Service Solutions',
          description: 'We develop cleaning programmes around individual facilities, operational schedules, site requirements and client expectations.'
        },
        {
          num: '03',
          icon: 'shieldCheck',
          title: 'Quality-Focused Management',
          description: 'Site assessments, cleaning specifications, inspections and ongoing performance reviews help maintain service standards.'
        },
        {
          num: '04',
          icon: 'chat',
          title: 'Clear Communication',
          description: 'We value responsive communication, transparent service coordination and lasting professional relationships.'
        },
        {
          num: '05',
          icon: 'leaf',
          title: 'Responsible Cleaning Practices',
          description: 'We prioritise safe chemical handling, appropriate cleaning procedures and environmentally preferable products and consumables where suitable.'
        },
        {
          num: '06',
          icon: 'cpu',
          title: 'Technology-Supported Operations',
          description: 'Our approach incorporates practical systems for workforce coordination, attendance tracking, site assessments and client communication.'
        }
      ],

      metrics: [
        { label: 'INDUSTRY FOUNDATIONS', value: '2017', sub: 'Hands-on commercial cleaning heritage' },
        { label: 'COMMERCIAL SECTORS', value: '14+', sub: 'Industries supported across VIC & NSW' },
        { label: 'SERVICE STANDARDS', value: '100%', sub: 'Tailored scopes & active oversight' }
      ],

      // Services Tabs (Home Section 03)
      servicesEyebrow: 'What We Do',
      servicesHeadline: 'Complete Cleaning & Facility Solutions.',
      servicesIntro: 'We provide a comprehensive range of commercial and specialist cleaning services designed to maintain professional, hygienic and welcoming environments.',
      serviceTabs: [
        {
          num: '01',
          title: 'Commercial Cleaning',
          description: 'Professional cleaning programmes for offices, corporate workplaces, retail premises, schools, healthcare facilities and other commercial environments.',
          image: 'assets/images/service-commercial.jpg',
          badge: 'Offices · Healthcare · Education · Retail · Strata',
          highlights: ['Corporate Offices', 'Medical & Dental', 'Schools & Childcare', 'Retail & Showrooms', 'Warehouses']
        },
        {
          num: '02',
          title: 'Specialist Cleaning',
          description: 'Targeted solutions including carpet and upholstery cleaning, window and glass cleaning, end-of-lease cleaning, builders cleaning and post-construction cleaning.',
          image: 'assets/images/service-specialist.jpg',
          badge: 'Hot Water Extraction · Glass · Hard Floors · Handover',
          highlights: ['Carpet Steam Cleaning', 'Window & Glass', 'Hard Floor Care', 'End-of-Lease Vacate', 'Post-Construction']
        },
        {
          num: '03',
          title: 'Facilities Support',
          description: 'Coordinated cleaning and property support services for commercial buildings, apartment complexes, common areas, strata properties and multi-site facilities.',
          image: 'assets/images/service-facilities.jpg',
          badge: 'Multi-Site Portfolios · Inspections · Consumables',
          highlights: ['Waste & Recycling', 'Washroom Consumables', 'Multi-Site Management', 'Site Inspections', 'Handover Support']
        }
      ],

      // Industries Home Preview (Section 04)
      industriesEyebrow: 'Our Expertise',
      industriesHeadline: 'Different Industries. One Commitment to Quality.',
      industriesSub: 'Every industry has its own operational requirements, hygiene expectations and presentation standards. Windalls provides tailored cleaning solutions across a diverse range of commercial environments.',

      // Process (Section 06)
      processEyebrow: 'How We Work',
      processHeadline: 'A Smarter Approach to Everyday Service.',
      processIntro: 'We believe effective cleaning begins with proper planning and continues through consistent delivery, communication and improvement.',
      processSteps: [
        { num: '01', title: 'Understand', description: 'We take the time to understand your facility, operating environment, service requirements and expectations.' },
        { num: '02', title: 'Plan', description: 'We develop a tailored cleaning programme with defined tasks, schedules, responsibilities and operational arrangements.' },
        { num: '03', title: 'Deliver', description: 'Our cleaning services are coordinated around your business operations, with attention to safety, reliability and professional standards.' },
        { num: '04', title: 'Improve', description: 'Through ongoing communication, site assessments and performance reviews, we identify opportunities to maintain and improve service quality.' }
      ],

      // Quality & Responsibility (Section 07)
      qualityEyebrow: 'Our Commitment',
      qualityHeadline: 'Responsible Practices. Better Environments.',
      qualityP1: 'At Windalls, we recognise that professional cleaning involves more than appearance. It requires a responsible approach to workplace safety, product selection, resource management and environmental considerations.',
      qualityP2: 'We promote safe and appropriate cleaning practices through responsible chemical handling, correct product storage and dilution, suitable equipment and site-specific procedures — prioritising environmentally preferable products where suitable.',
      qualityImage: 'assets/images/sector-healthcare.jpg',

      // Insights Home Header (Section 08)
      insightsEyebrow: 'Knowledge & Perspectives',
      insightsHeadline: 'Insights for Better Commercial Environments.',

      // Sites Worked At (WhatsApp reference)
      sitesEyebrow: 'Our Experience',
      sitesHeadline: 'Sites We Have Worked At',
      sitesSubtitle: 'Our cleaning experience includes work at the sites shown below, through direct engagements and subcontracted assignments.',

      // Service Areas Map Section
      serviceAreas: {
        heading: 'Windalls — Our Service Areas',
        subheading: 'Serving Melbourne, Regional Victoria and Surrounding Communities',
        featuredNote: 'These are featured locations only: service coverage extends across metropolitan Melbourne and Victoria.',
        closingStatement: 'From Melbourne’s metropolitan suburbs to regional communities across Victoria, Windalls delivers dependable commercial cleaning and facilities management solutions wherever your business operates.',
        melbourneAreas: [
          { name: 'Hawthorn', region: 'Melbourne Metro', type: 'Head Office Precinct', lat: -37.8226, lng: 145.0358, desc: 'Commercial offices, clinics & local institutions' },
          { name: 'Kooyong', region: 'Melbourne Metro', type: 'Inner East', lat: -37.8376, lng: 145.0329, desc: 'Corporate suites, venues & strata facilities' },
          { name: 'Camberwell', region: 'Melbourne Metro', type: 'Inner East', lat: -37.8342, lng: 145.0686, desc: 'Retail strips, medical centres & workplaces' },
          { name: 'Richmond', region: 'Melbourne Metro', type: 'Inner City', lat: -37.8183, lng: 145.0018, desc: 'Offices, showrooms & commercial studios' },
          { name: 'Collingwood', region: 'Melbourne Metro', type: 'Inner North', lat: -37.8027, lng: 144.9888, desc: 'Creative workspaces, hospitality & retail' },
          { name: 'Canterbury', region: 'Melbourne Metro', type: 'Inner East', lat: -37.8235, lng: 145.0836, desc: 'Educational, healthcare & boutique commercial' },
          { name: 'Balwyn', region: 'Melbourne Metro', type: 'Eastern Suburbs', lat: -37.8117, lng: 145.0842, desc: 'Medical practices, schools & retail premises' },
          { name: 'Kew', region: 'Melbourne Metro', type: 'Inner East', lat: -37.8065, lng: 145.0338, desc: 'Schools, corporate hubs & aged care' },
          { name: 'Melbourne CBD', region: 'Melbourne Metro', type: 'Central Business District', lat: -37.8136, lng: 144.9631, desc: 'High-rise offices, retail & multi-site portfolios' }
        ],
        regionalAreas: [
          { name: 'Geelong', region: 'Regional Victoria', type: 'Barwon South West', lat: -38.1499, lng: 144.3617, desc: 'Commercial, industrial & healthcare facilities' },
          { name: 'Ballarat', region: 'Regional Victoria', type: 'Central Highlands', lat: -37.5622, lng: 143.8503, desc: 'Offices, education & retail precincts' },
          { name: 'Bendigo', region: 'Regional Victoria', type: 'Loddon Mallee', lat: -36.7570, lng: 144.2794, desc: 'Civic buildings, clinics & commercial sites' },
          { name: 'Shepparton', region: 'Regional Victoria', type: 'Goulburn Valley', lat: -36.3805, lng: 145.3987, desc: 'Regional warehouses, retail & workplaces' },
          { name: 'Wodonga', region: 'Regional Victoria', type: 'Hume Region', lat: -36.1217, lng: 146.8881, desc: 'Logistics hubs & commercial operations' },
          { name: 'Mildura', region: 'Regional Victoria', type: 'Sunraysia', lat: -34.2080, lng: 142.1245, desc: 'Commercial properties & regional retail' },
          { name: 'Warrnambool', region: 'Regional Victoria', type: 'Great South Coast', lat: -38.3818, lng: 142.4880, desc: 'Healthcare, education & business centres' },
          { name: 'Traralgon', region: 'Regional Victoria', type: 'Gippsland', lat: -38.1950, lng: 146.5400, desc: 'Commercial offices & regional facilities' }
        ]
      },

      // Footer Top CTA (Section 09)
      ctaEyebrow: "Let's Work Together",
      ctaHeadline: 'Your Facility Deserves a Better Standard.',
      ctaDescription: 'Whether you manage a corporate office, healthcare facility, educational institution, retail environment or commercial property, Windalls can help you develop a cleaning solution suited to your requirements.',
      ctaImage: 'assets/images/cta-banner-bg.jpg'
    },

    sitesWorkedAt: [
      { id: 'site-1', name: 'Bunnings Warehouse', initials: 'BW', sector: 'Retail & Hardware', accent: '#0D5257', logo: 'assets/sites/bunnings.png' },
      { id: 'site-2', name: 'Baker Bleu', initials: 'BB', sector: 'Hospitality & Bakery', accent: '#1E64A8', logo: 'assets/sites/baker-bleu.png' },
      { id: 'site-3', name: 'Supernormal', initials: 'SN', sector: 'Fine Hospitality', accent: '#B91C4A', logo: 'assets/sites/supernormal.png' },
      { id: 'site-4', name: "St Mary's Primary School Hampton", initials: 'SM', sector: 'Education', accent: '#1D4ED8', logo: 'assets/sites/st-marys.png' },
      { id: 'site-5', name: "Hungry Jack's", initials: 'HJ', sector: 'Food Premises', accent: '#C83E1D', logo: 'assets/sites/hungry-jacks.png' },
      { id: 'site-6', name: 'Red Rooster', initials: 'RR', sector: 'Food & Retail', accent: '#991B1B', logo: 'assets/sites/red-rooster.png' },
      { id: 'site-7', name: 'Acrow', initials: 'AC', sector: 'Engineering & Construction', accent: '#1E293B', logo: 'assets/sites/acrow.png' },
      { id: 'site-8', name: 'Rebel', initials: 'RB', sector: 'Sports Retail', accent: '#CA8A04', logo: 'assets/sites/rebel.png' },
      { id: 'site-9', name: 'Plus Fitness', initials: 'PF', sector: 'Gym & Leisure', accent: '#1D4ED8', logo: 'assets/sites/plus-fitness.png' },
      { id: 'site-10', name: 'Melbourne Private Hospital', initials: 'MP', sector: 'Healthcare', accent: '#0E7490', logo: 'assets/sites/melbourne-private.png' }
    ],

    about: {
      heroHeadline: 'Built on Experience. Guided by Purpose. Driven by Progress.',
      heroSub: 'Commercial Cleaning & Facilities Management | Melbourne & Sydney, Australia',
      whoWeAre: [
        'Windalls is an Australian commercial cleaning and facilities management company headquartered in Melbourne, delivering tailored services to businesses, organisations and commercial properties across Melbourne and Sydney.',
        'We bring together practical industry knowledge, commercial insight and a disciplined approach to service management. Our focus is on understanding the environments in which our clients operate and providing dependable solutions that support their day-to-day business activities.',
        'We recognise that every commercial property has its own operational requirements, service expectations and challenges. Whether supporting a corporate workplace, healthcare facility, educational institution or commercial property, our approach is grounded in careful planning, clear communication and attention to the details that matter.',
        "At Windalls, we view our role as more than a service provider. We aim to be a dependable business partner, taking responsibility for our work, understanding our clients' priorities and contributing positively to the environments entrusted to our care."
      ],
      storyTitle: 'A Journey That Began in 2017',
      storyParagraphs: [
        'The foundations of Windalls can be traced to 2017, when our journey in the commercial cleaning industry began in Melbourne.',
        'Starting with direct, hands-on experience, we developed an understanding of the work involved in maintaining commercial facilities and the responsibilities that come with delivering services in active business environments.',
        'Working across corporate offices, healthcare environments, educational institutions, automotive dealerships, hospitality premises and commercial properties offered valuable insight into the different expectations and operational demands of each sector.',
        'It also revealed an important distinction: delivering a cleaning service and managing that service effectively are not necessarily the same thing. Consistent results require capable people, appropriate systems, clear responsibilities, sound judgement and attentive management.',
        'Built on practical experience and an entrepreneurial approach to business, Windalls was established to develop a professionally managed commercial cleaning and facilities management company placing equal importance on service quality, operational accountability and the relationships behind every contract.'
      ],
      leadershipTitle: 'Experience at the Foundation. Vision at the Forefront.',
      leadershipParagraphs: [
        'The leadership of Windalls reflects a combination of practical industry experience, commercial understanding and a forward-looking entrepreneurial mindset.',
        'Our background brings together direct experience in commercial cleaning operations with professional knowledge in accounting, financial management, business analysis and organisational management.',
        'Our ambition is not simply to build a larger business. It is to build a better-managed organisation, one that grows responsibly, maintains its standards and continues to create value for the people and businesses it serves.'
      ],
      mission: "To deliver dependable, professionally managed commercial cleaning and facilities management services that support our clients' operations, maintain high standards and provide lasting value through responsible service delivery.",
      vision: "To build Windalls into one of Australia's most respected commercial cleaning and facilities management companies, recognised for the strength of its leadership, the reliability of its operations and the quality of its client relationships.",
      values: [
        { title: 'Integrity in Every Relationship', desc: 'We believe trust is earned through honesty, responsible conduct and consistency between what we promise and what we deliver.' },
        { title: 'Commitment to Our Clients', desc: "We take a genuine interest in the businesses we support. Understanding our clients' priorities, responding to their concerns and respecting their working environments are central to our approach." },
        { title: 'Accountability in Our Work', desc: 'We believe responsibility should be clear and performance should be actively managed. When challenges arise, our priority is to address them constructively and identify practical solutions.' },
        { title: 'Respect for Our People', desc: 'We recognise that the quality of our services depends on the people who deliver them. We value professionalism, fair treatment, clear expectations and a working environment built on mutual respect.' },
        { title: 'Excellence Through Practical Thinking', desc: 'We favour thoughtful planning, efficient processes and sound operational judgement over unnecessary complexity. Our focus is on solutions that deliver meaningful improvements.' },
        { title: 'Progress with Purpose', desc: 'We embrace new ideas, technology and opportunities for growth while remaining mindful of the responsibilities that accompany business expansion.' }
      ],
      commitmentTitle: 'Professional Standards. Personal Responsibility.',
      commitmentText: 'At Windalls, we understand that the condition of a commercial environment reflects on the organisations that occupy and manage it. Across Melbourne and Sydney, our objective remains consistent: to provide clients with a professional, dependable service experience supported by people who understand the importance of their work.'
    },

    services: {
      heroHeadline: 'Professional Cleaning. Comprehensive Facility Solutions.',
      heroSub: 'Tailored commercial cleaning, specialist restoration and coordinated facilities management across Melbourne and Sydney.',
      intro: 'With industry experience dating back to 2017, our capabilities are organised into three principal service categories: Commercial Cleaning, Specialist Cleaning and Facilities Management & Support Services.',
      categories: [
        {
          id: 'commercial',
          num: '01',
          name: 'Commercial Cleaning Services',
          subtitle: 'Structured daily and scheduled cleaning programmes for active workplaces and commercial spaces.',
          image: 'assets/images/service-commercial.jpg',
          items: [
            { title: 'Office & Corporate Cleaning', desc: 'Professional cleaning programmes covering workstations, meeting rooms, reception areas, staff kitchens, amenities, internal glazing and shared facilities — scheduled before, during or after business hours.' },
            { title: 'Medical, Dental & Healthcare Cleaning', desc: 'Hygiene-focused cleaning solutions for medical centres, dental practices, allied health clinics and consulting rooms aligned with infection prevention requirements and high-contact surface protocols.' },
            { title: 'Childcare, Schools & Educational Facilities', desc: 'Commercial cleaning for childcare centres, early learning facilities, schools and colleges covering classrooms, learning spaces, amenities and shared surfaces planned around teaching schedules.' },
            { title: 'Retail & Shopping Centre Cleaning', desc: 'Presentation-driven upkeep for shop floors, entrances, internal glazing, customer amenities and common areas coordinated around trading hours and visitor activity.' },
            { title: 'Automotive Dealership & Showroom Cleaning', desc: 'Specialised cleaning for vehicle showrooms, polished display floors, glass surfaces, sales offices and customer lounges where immaculate presentation defines brand experience.' },
            { title: 'Industrial & Warehouse Cleaning', desc: 'Commercial cleaning for warehouses, distribution centres and industrial workplaces covering designated floor areas, staff amenities, offices and break rooms with strict safety adherence.' },
            { title: 'Commercial Strata & Common Area Cleaning', desc: 'Scheduled upkeep of entrance foyers, corridors, lifts, stairwells, shared amenities and communal areas in partnership with property managers and owners corporations.' },
            { title: 'Hospitality & Food Premises Cleaning', desc: 'Professional cleaning for restaurants, cafés, bakeries and hospitality venues covering dining areas, customer amenities, floors and agreed back-of-house spaces.' },
            { title: 'Fitness, Sports & Leisure Facility Cleaning', desc: 'High-use environment programmes for gyms, fitness studios and recreation centres covering exercise floors, equipment surroundings, change rooms and amenities.' },
            { title: 'Commercial Property & Building Cleaning', desc: 'Tailored service arrangements covering routine cleaning, common-area maintenance, periodic cleaning and overall property presentation for managed commercial developments.' }
          ]
        },
        {
          id: 'specialist',
          num: '02',
          name: 'Specialist Cleaning Services',
          subtitle: 'Targeted deep-cleaning, surface restoration and transition services delivered with commercial-grade equipment.',
          image: 'assets/images/service-specialist.jpg',
          items: [
            { title: 'Commercial Carpet & Upholstery Cleaning', desc: 'Routine carpet maintenance, spot treatment, upholstered office furniture cleaning and periodic deep cleaning matched to material composition and manufacturer care guidelines.' },
            {
              title: 'Commercial Carpet Steam Cleaning',
              desc: 'Professional hot water extraction removing embedded dirt, accumulated grime and stains for offices, hotels, schools, retail and strata common areas — available after-hours to allow optimal drying time.',
              bullets: [
                'Commercial carpet hot water extraction',
                'Deep cleaning of high-traffic carpeted areas',
                'Spot and stain treatment',
                'Office, hotel & educational carpet steam cleaning',
                'Commercial end-of-lease carpet steam cleaning',
                'Periodic carpet maintenance programmes'
              ]
            },
            { title: 'Commercial Window & Glass Cleaning', desc: 'Streak-free cleaning for commercial glazing, office partitions, shopfronts, showroom windows and accessible internal/external glass surfaces.' },
            { title: 'Commercial Floor Cleaning & Maintenance', desc: 'Machine scrubbing, intensive floor cleaning, targeted treatment and periodic maintenance for tiles, vinyl and commercial hard-floor surfaces.' },
            { title: 'Commercial End-of-Lease & Vacate Cleaning', desc: 'Detailed cleaning preparing offices, retail spaces and commercial premises for inspection, reoccupation or lease handover.' },
            { title: 'Builders & Post-Construction Cleaning', desc: 'Post-construction dust removal, detailed surface cleaning, internal glazing, floor care and final presentation cleaning for developments and fit-outs.' },
            { title: 'Periodic & Deep Cleaning', desc: 'Intensive periodic cleaning of amenities, staff kitchens, high-contact areas and floors designed to complement regular cleaning programmes.' }
          ]
        },
        {
          id: 'facilities',
          num: '03',
          name: 'Facilities Management & Support Services',
          subtitle: 'Coordinated property presentation, consumables, inspections and multi-site operational oversight.',
          image: 'assets/images/service-facilities.jpg',
          items: [
            { title: 'Commercial Facilities Support', desc: 'Practical service coordination, property presentation and supporting facility upkeep tailored to the agreed scope of engagement.' },
            { title: 'Waste Management & Recycling Coordination', desc: 'Support for commercial waste handling, bin presentation, designated waste collection areas and recycling separation processes.' },
            { title: 'Washroom Consumables & Hygiene Supplies', desc: 'Monitoring agreed stock levels, arranging timely replenishment and maintaining crisp presentation across commercial washrooms.' },
            { title: 'Multi-Site Cleaning Management', desc: 'Centralised coordination, consistent service specifications, scheduling and oversight for property portfolios operating across multiple locations.' },
            { title: 'Facility Inspections & Service Reporting', desc: 'Structured site inspections and periodic service reviews supporting quality standards and clear reporting to client representatives.' },
            { title: 'Property Maintenance & Refurbishment Coordination', desc: 'Coordination of selected commercial maintenance and premises preparation requirements (engaging appropriately licensed providers for specialist trades).' },
            { title: 'Commercial Property Handover Support', desc: 'Coordinated cleaning and presentation preparation for commercial premises undergoing tenancy transitions or refurbishment completion.' }
          ]
        }
      ]
    },

    industries: {
      heroHeadline: 'Industry Expertise. Tailored Solutions. Professional Standards.',
      heroSub: 'Rather than applying a standard cleaning programme across every property, we design tailored cleaning arrangements around how your facility operates.',
      items: [
        { num: '01', icon: 'building', image: 'assets/images/service-commercial.jpg', name: 'Corporate Offices & Professional Workplaces', tagline: 'Maintaining Workplaces That Reflect Professional Standards', desc: 'Commercial cleaning for corporate headquarters, business centres, shared workspaces and administrative facilities planned to minimise operational disruption.', areas: ['Workstations, offices & meeting rooms', 'Reception areas & visitor spaces', 'Staff kitchens & break rooms', 'Washrooms & shared amenities', 'Internal glazing & high-contact surfaces', 'Carpet care & floor maintenance'] },
        { num: '02', icon: 'medical', image: 'assets/images/sector-healthcare.jpg', name: 'Medical, Dental & Healthcare Facilities', tagline: 'Supporting Clean, Hygienic Healthcare Environments', desc: 'Tailored cleaning for medical centres, dental practices, allied health clinics and consulting rooms aligned with applicable infection prevention procedures.', areas: ['Reception & patient waiting areas', 'Consulting & designated treatment spaces', 'Staff facilities & admin offices', 'Washrooms & shared amenities', 'Frequently contacted surfaces', 'Floors & internal glazing'] },
        { num: '03', icon: 'sparkles', image: 'assets/images/sector-childcare.jpg', name: 'Childcare & Early Learning Centres', tagline: 'Supporting Environments Where Care and Attention Matter', desc: 'Thoughtful cleaning programmes for childcare centres, kindergartens and early learning environments considering children, educators and families.', areas: ['Learning & activity rooms', 'Play areas & shared indoor spaces', 'Child & staff amenities', 'Reception & administrative areas', 'Floors & frequently contacted surfaces', 'Staff rooms & common facilities'] },
        { num: '04', icon: 'graduation', image: 'assets/images/sector-school.jpg', name: 'Schools, Colleges & Educational Institutions', tagline: 'Professional Cleaning for Active Learning Environments', desc: 'Structured cleaning programmes developed around teaching schedules, facility usage and holiday intensive maintenance for schools and colleges.', areas: ['Classrooms & learning spaces', 'Libraries & study areas', 'Administrative offices', 'Corridors & shared facilities', 'Staff rooms & amenities', 'Holiday deep cleaning'] },
        { num: '05', icon: 'shop', image: 'assets/images/sector-retail.jpg', name: 'Retail Stores & Shopping Centres', tagline: 'Presentation That Supports the Customer Experience', desc: 'High-presentation cleaning solutions for retail stores, shopping centres and commercial precincts scheduled around trading hours and foot traffic.', areas: ['Retail floors & customer areas', 'Shopfronts & internal glazing', 'Entrances & circulation spaces', 'Fitting rooms & staff facilities', 'Washrooms & shared amenities', 'Food court & common areas'] },
        { num: '06', icon: 'car', image: 'assets/images/sector-automotive.jpg', name: 'Automotive Dealerships & Showrooms', tagline: 'Attention to Detail in Premium Retail Environments', desc: 'Immaculate cleaning for automotive dealerships, premium vehicle showrooms, sales offices and customer lounges where presentation defines brand trust.', areas: ['Vehicle showroom floors', 'Reception & customer lounges', 'Sales offices & meeting rooms', 'Internal glazing & display surfaces', 'Customer & staff amenities', 'Designated workshop offices'] },
        { num: '07', icon: 'warehouse', image: 'assets/images/sector-warehouse.jpg', name: 'Industrial Facilities & Warehouses', tagline: 'Practical Cleaning for Operational Environments', desc: 'Site-safe cleaning arrangements accounting for active warehouse operations, equipment movement, access restrictions and workplace safety.', areas: ['Designated warehouse floor areas', 'Offices & administrative facilities', 'Staff kitchens & break rooms', 'Washrooms & changing facilities', 'Internal surfaces & shared areas', 'Agreed non-production spaces'] },
        { num: '08', icon: 'layers', image: 'assets/images/service-facilities.jpg', name: 'Commercial Buildings & Strata Properties', tagline: 'Consistent Presentation Across Shared Facilities', desc: 'Coordinated cleaning supporting property managers, building representatives and owners corporations across commercial and mixed-use buildings.', areas: ['Building entrances & foyers', 'Lifts & lift lobbies', 'Corridors & stairwells', 'Shared amenities & facilities', 'Internal glass & common surfaces', 'Bin rooms & waste areas'] },
        { num: '09', icon: 'home', image: 'assets/images/hero-calm-bg.jpg', name: 'Apartment Buildings & Residential Strata Common Areas', tagline: 'Professional Care for Shared Building Environments', desc: 'Dedicated common-area cleaning directed towards building management and owners corporations (rather than individual residential dwellings).', areas: ['Entrance foyers & lobbies', 'Lifts & shared corridors', 'Stairwells & internal walkways', 'Communal amenities', 'Internal glazing & surfaces', 'Bin rooms & shared areas'] },
        { num: '10', icon: 'utensils', image: 'assets/images/sector-hospitality.jpg', name: 'Hospitality, Restaurants & Food Premises', tagline: 'Cleaning Arrangements That Respect Operational Demands', desc: 'Commercial cleaning for restaurants, cafés, bakeries and hospitality venues scheduled outside trading hours where operationally available.', areas: ['Dining & customer seating areas', 'Reception & entrance spaces', 'Customer & staff amenities', 'Floors & accessible internal surfaces', 'Agreed back-of-house areas', 'Staff facilities & shared spaces'] },
        { num: '11', icon: 'building', image: 'assets/images/hero-harbour-bg.jpg', name: 'Hotels & Accommodation Facilities', tagline: 'Supporting Professional Hospitality Presentation', desc: 'Commercial cleaning support coordinated with property management and housekeeping across guest-facing lobbies, corridors and conference spaces.', areas: ['Hotel lobbies & reception areas', 'Corridors & shared spaces', 'Meeting & conference facilities', 'Staff amenities & admin offices', 'Commercial carpet steam cleaning', 'Internal glazing & common floors'] },
        { num: '12', icon: 'dumbbell', image: 'assets/images/sector-gym.jpg', name: 'Gyms, Fitness & Sporting Facilities', tagline: 'Cleaning Solutions for High-Use Environments', desc: 'Hygiene-focused cleaning programmes for commercial gyms, fitness studios, recreation centres and sporting facilities tailored to peak usage.', areas: ['Reception & entry areas', 'Exercise floors & shared spaces', 'Equipment surroundings & surfaces', 'Change rooms & washrooms', 'Studios & communal facilities', 'Staff rooms & admin areas'] },
        { num: '13', icon: 'hammer', image: 'assets/images/sector-construction.jpg', name: 'Construction, Fit-Out & Refurbishment Projects', tagline: 'Preparing Commercial Spaces for Their Next Stage', desc: 'Detailed post-construction and builders cleaning preparing commercial developments, office fit-outs and retail refurbishments for handover.', areas: ['Post-construction dust removal', 'Detailed internal surface cleaning', 'Commercial floor cleaning', 'Internal glass & partition cleaning', 'Amenities & common areas', 'Final presentation & handover'] },
        { num: '14', icon: 'globe', image: 'assets/images/melbourne-sydney.jpg', name: 'Property Management & Multi-Site Commercial Portfolios', tagline: 'Coordinated Services Across Multiple Properties', desc: 'Unified commercial cleaning solutions balancing portfolio-wide consistency with site-specific specifications across multiple properties.', areas: ['Cleaning programme coordination', 'Individual site specifications', 'Periodic & specialist scheduling', 'Quality inspections & reviews', 'Property representative reporting', 'Rapid issue resolution'] }
      ]
    },

    approach: {
      heroHeadline: 'Thoughtful Planning. Reliable Delivery. Measurable Standards.',
      heroSub: 'Effective commercial cleaning and facilities management begins well before the first service is delivered.',
      stages: [
        { num: '01', title: 'Initial Consultation & Understanding', subtitle: 'Understanding Your Business Before Recommending a Solution', desc: 'We evaluate the nature and purpose of your commercial facility, operating hours, occupancy patterns, existing concerns, site access and service expectations.', points: ['Nature & purpose of the facility', 'Operating hours & occupancy patterns', 'Cleaning frequencies & priorities', 'Site access & security arrangements'] },
        { num: '02', title: 'Site Assessment & Operational Evaluation', subtitle: 'Assessing the Environment. Identifying the Requirements.', desc: 'An on-site evaluation reviews layout, serviceable floor areas, flooring materials, high-traffic zones, washrooms, equipment storage and safety considerations.', points: ['Property layout & floor areas', 'Flooring & surface conditions', 'High-traffic & high-contact zones', 'Waste, consumable & safety review'] },
        { num: '03', title: 'Tailored Service Proposal & Cleaning Specification', subtitle: 'Clear Expectations. Defined Responsibilities.', desc: 'We prepare a transparent proposal clearly identifying scope of services, area-specific tasks, schedules, periodic arrangements, quality expectations and commercial terms.', points: ['Defined scope & area specifications', 'Cleaning frequencies & schedules', 'Equipment & consumable responsibilities', 'Transparent commercial terms'] },
        { num: '04', title: 'Client Onboarding & Service Mobilisation', subtitle: 'Preparing for a Successful Commencement', desc: 'Before commencement, we allocate appropriate personnel, communicate site-specific instructions, review security/safety protocols and prepare equipment and supplies.', points: ['Confirmed scope & start schedules', 'Allocated personnel & briefings', 'Access, security & WHS reviews', 'Equipment & supply readiness'] },
        { num: '05', title: 'Workforce Management & Service Delivery', subtitle: 'Capable People. Clear Direction. Consistent Execution.', desc: 'Structured workforce allocation, clear site instructions, practical training, attendance tracking and accessible supervisor support drive consistent day-to-day execution.', points: ['Personnel scheduling & attendance', 'Site-specific task instructions', 'Workplace safety procedures', 'Active supervisor support'] },
        { num: '06', title: 'Quality Assurance & Site Inspections', subtitle: 'Maintaining Standards Through Active Oversight', desc: 'Ongoing quality monitoring via cleaning checklists, scheduled site inspections, high-priority area checks, client feedback and documented corrective actions.', points: ['Routine checklists & inspections', 'High-priority area assessments', 'Client feedback integration', 'Corrective action follow-up'] },
        { num: '07', title: 'Client Communication & Relationship Management', subtitle: 'Accessible Communication. Responsible Management.', desc: 'Designated contact arrangements, routine operational updates, rapid handling of service requests and transparent review meetings keep management effortless.', points: ['Designated points of contact', 'Routine operational updates', 'Prompt service request handling', 'Scheduled review discussions'] },
        { num: '08', title: 'Performance Review & Continuous Improvement', subtitle: 'Reviewing Performance. Strengthening Outcomes.', desc: 'As facilities evolve in occupancy and usage, we proactively review performance, refine schedules, evaluate equipment methods and update specifications.', points: ['Performance vs expectations review', 'Schedule & frequency optimisation', 'Improved equipment & methods', 'Evolving specification updates'] }
      ],
      principles: [
        { title: 'Planning Before Execution', desc: 'Reliable outcomes begin with understanding requirements, defining scope and allocating resources before work commences.' },
        { title: 'Clear Accountability', desc: 'Responsibilities are clearly understood with transparent processes for reporting, communication and issue resolution.' },
        { title: 'Practical Workforce Management', desc: 'Appropriate personnel allocation, clear site instructions and active operational support maintain professional standards.' },
        { title: 'Consistent Quality Oversight', desc: 'Performance is actively reviewed against agreed expectations, with concerns addressed through practical corrective action.' },
        { title: 'Responsive Client Communication', desc: 'Accessible communication and timely responses form the backbone of lasting professional partnerships.' },
        { title: 'Continuous Operational Improvement', desc: 'We embrace better methods, digital systems and practical innovations that strengthen service quality and efficiency.' }
      ],
      techItems: [
        'Employee scheduling and attendance management',
        'Digital cleaning checklists and task records',
        'Site inspection documentation',
        'Service request management',
        'Client communication and reporting',
        'Multi-site operational coordination',
        'Workforce and service performance monitoring'
      ]
    },

    quality: {
      heroHeadline: 'Professional Standards. Responsible Operations. Consistent Quality.',
      heroSub: 'Quality assurance, site inspections, workplace health & safety, employee competency and environmentally responsible cleaning practices.',
      pillars: [
        { num: '01', title: 'Quality Assurance & Service Standards', desc: 'Translating each facility’s requirements into practical cleaning specifications, checklists, completion records and measurable expectations.' },
        { num: '02', title: 'Site Inspections & Quality Monitoring', desc: 'Active oversight reviewing task completion, floor/surface condition, washrooms, high-contact areas, equipment storage and documented corrective actions.' },
        { num: '03', title: 'Workplace Health & Safety (WHS)', desc: 'Hazard identification, Safe Work Method Statements (SWMS), PPE, Safety Data Sheets (SDS), slips/trips/falls prevention, electrical safety and incident reporting.' },
        { num: '04', title: 'Employee Training & Competency', desc: 'Practical employee induction, site-specific procedures, chemical dilution safety, contamination prevention, confidentiality and professional conduct.' },
        { num: '05', title: 'Cleaning Chemicals & Equipment Management', desc: 'Surface-compatible products, manufacturer dilution ratios, SDS availability, proper labelling, equipment maintenance and prevention of incompatible chemical mixing.' },
        { num: '06', title: 'Industry-Specific Cleaning Requirements', desc: 'Dedicated protocols for healthcare infection prevention, food premises hygiene, childcare safety, colour-coded equipment separation and security compliance.' },
        { num: '07', title: 'Environmental Responsibility', desc: 'Avoiding unnecessary chemical consumption, responsible water use, efficient machinery, waste separation, recycling and environmentally preferable products where suitable.' },
        { num: '08', title: 'Compliance & Responsible Business Practices', desc: 'Operating in accordance with Australian WHS legislation, fair employment entitlements, required insurance coverage, privacy and specialist licensing.' },
        { num: '09', title: 'Reporting, Documentation & Accountability', desc: 'Maintaining structured records across site specifications, schedules, attendance, inspection reports, incident logs, training and service reviews.' },
        { num: '10', title: 'Corrective Action & Continuous Improvement', desc: 'Identifying concerns, assessing impact and priority, assigning resolution, communicating with stakeholders and implementing preventive improvements.' }
      ],
      responsibleCommitments: [
        'Use cleaning chemicals that are suitable for the intended task, surface and facility.',
        'Follow relevant product instructions, Safety Data Sheets and safe handling and storage requirements.',
        'Consider environmentally preferable cleaning products and responsibly sourced consumables where appropriate.',
        'Avoid unnecessary chemical use through correct dosing, dilution and efficient cleaning methods.',
        'Support responsible water use, waste separation, recycling and appropriate disposal of used materials.',
        'Review product and consumable choices as operational needs and available solutions evolve.'
      ]
    },

    insights: [
      {
        id: 'ins-1',
        slug: 'structured-cleaning-specifications-commercial-offices',
        category: 'FACILITIES',
        title: 'Why Clear Cleaning Specifications Transform Commercial Office Standards',
        excerpt: 'Delivering a cleaning service and managing it effectively are two different disciplines. Discover how structured specifications eliminate inconsistency.',
        date: '2026-11-18',
        readTime: '5 min read',
        author: 'Windalls Operations Team',
        image: 'assets/images/service-commercial.jpg',
        published: true,
        body: [
          'Across Melbourne and Sydney commercial buildings, one of the most common frustrations reported by office and property managers is inconsistent presentation over time. A contract may start strong in month one, yet gradually drift when expectations rely on informal routines rather than documented specifications.',
          'At Windalls, our experience since 2017 has shown that consistent workplace standards begin well before the first shift. Clear area-by-area cleaning specifications, defined frequencies for daily versus periodic tasks, and transparent inspection criteria give both cleaning personnel and client representatives a shared benchmark.',
          '### Aligning Cleaning Schedules With Active Workplaces',
          'Modern hybrid offices experience fluctuating occupancy across the week. High-contact areas—such as reception desks, meeting room tables, staff kitchens and shared washrooms—require structured attention matched to real workplace traffic rather than generic templates.',
          '### Active Oversight & Constructive Quality Reviews',
          'When routine checklists are paired with scheduled site inspections and open communication channels, minor presentation issues are identified and resolved early—protecting both workplace wellbeing and long-term asset finishes.'
        ]
      },
      {
        id: 'ins-2',
        slug: 'extending-commercial-carpet-floor-lifespan',
        category: 'SPECIALIST CARE',
        title: 'Extending the Life of Commercial Carpets and Hard Floors Through Planned Maintenance',
        excerpt: 'How scheduled hot water extraction and surface-matched floor care protect high-traffic commercial investments across Melbourne and Sydney.',
        date: '2026-11-04',
        readTime: '4 min read',
        author: 'Windalls Specialist Division',
        image: 'assets/images/service-specialist.jpg',
        published: true,
        body: [
          'Commercial floor coverings represent one of the highest capital replacement costs inside corporate offices, showrooms, hotels and strata lobbies. Daily foot traffic steadily introduces abrasive grit deep into carpet fibres and dulls hard-floor finishes long before visible wear appears.',
          'Routine vacuuming and mopping are essential, yet they cannot extract embedded soil on their own. Incorporating scheduled commercial carpet steam cleaning (hot water extraction) and periodic hard-floor machine scrubbing into an annual maintenance calendar significantly extends surface life.',
          '### Choosing Methods Matched to Surface Construction',
          'Not every commercial carpet tile or natural stone lobby responds to the same chemistry or agitation. Assessing fibre construction, traffic patterns and manufacturer care guidelines ensures effective soil removal without risking premature wear or residue buildup.'
        ]
      },
      {
        id: 'ins-3',
        slug: 'responsible-chemical-management-workplace-hygiene',
        category: 'SUSTAINABILITY',
        title: 'Responsible Chemical Handling & Environmentally Preferable Cleaning in Modern Facilities',
        excerpt: 'Balancing high hygiene standards, workplace safety and practical environmental responsibility through proper dosing and product selection.',
        date: '2026-10-21',
        readTime: '5 min read',
        author: 'Windalls Quality & WHS',
        image: 'assets/images/service-facilities.jpg',
        published: true,
        body: [
          'Responsible commercial cleaning extends far beyond visual presentation. Every product brought onto a client site affects the wellbeing of building occupants, cleaning personnel and the broader environment.',
          'Rather than relying on marketing buzzwords, practical environmental responsibility starts with fundamentals: accurate chemical dosing and dilution, up-to-date Safety Data Sheets (SDS), appropriate equipment maintenance, and selecting environmentally preferable products and consumables wherever suitable for the task.',
          '### Safety & Performance Working Hand in Hand',
          'Correct dilution prevents excessive chemical residue, protects commercial surfaces, reduces packaging waste and ensures safer indoor air quality—delivering cleaner, healthier workplaces across healthcare, education and corporate environments.'
        ]
      }
    ],

    careers: {
      heroHeadline: 'Great People. Strong Partnerships. Shared Progress.',
      heroSub: 'Build Your Future with Windalls | Employment Opportunities, Subcontractor Registration & Strategic Partnerships across Melbourne & Sydney.',
      opportunities: [
        { title: 'Commercial Cleaning Professionals', desc: 'Delivering high-standard cleaning across corporate offices, healthcare facilities, educational institutions, retail premises and commercial environments.' },
        { title: 'Specialist Cleaning Technicians', desc: 'Roles involving commercial carpet steam cleaning, hard floor care, window & glass cleaning, post-construction and specialist cleaning.' },
        { title: 'Site Supervisors & Team Leaders', desc: 'Coordinating site activities, supporting cleaning personnel, monitoring service standards and communicating operational requirements.' },
        { title: 'Cleaning Operations & Area Management', desc: 'Workforce coordination, scheduling, service performance, site quality inspections and management of commercial cleaning contracts.' },
        { title: 'Administration & Business Support', desc: 'Client communication, scheduling coordination, compliance documentation, administration and business support functions.' },
        { title: 'Business Development & Client Relations', desc: 'Identifying commercial opportunities, nurturing client relationships and supporting responsible growth across Melbourne and Sydney.' }
      ],
      philosophy: [
        { title: 'Respect & Fair Treatment', desc: 'Every individual deserves to be treated professionally, fairly and with dignity.' },
        { title: 'Accountability & Reliability', desc: 'We value people who take responsibility for their work, communicate clearly and honour commitments.' },
        { title: 'Practical Learning & Development', desc: 'Building capability and confidence through real experience, training and constructive guidance.' },
        { title: 'Workplace Health & Safety', desc: 'Promoting safe working practices and ensuring workplace hazards are identified and managed.' },
        { title: 'Teamwork & Communication', desc: 'Cooperation, mutual respect and open communication between employees, supervisors and management.' },
        { title: 'Opportunity & Progress', desc: 'Recognising initiative and creating meaningful growth opportunities as Windalls expands.' }
      ],
      subcontractorAreas: [
        'Routine commercial cleaning', 'Office & corporate cleaning', 'Medical & healthcare facility cleaning',
        'Educational facility cleaning', 'Retail & commercial property cleaning', 'Commercial carpet steam cleaning',
        'Commercial floor care & maintenance', 'Window & glass cleaning', 'Builders & post-construction cleaning',
        'Periodic & specialist cleaning', 'Commercial strata & common-area cleaning', 'Selected facilities maintenance & support'
      ],
      subcontractorReqs: [
        'Business registration and ABN details', 'Relevant commercial industry experience', 'Appropriate public liability & workers insurance',
        'Applicable licences & qualifications', 'Evidence of workplace safety procedures (WHS)', 'Relevant equipment & operational capability',
        'Service coverage & availability', 'Business references where appropriate'
      ],
      partnerTypes: [
        { title: 'Commercial Property & Facilities Management Organisations', desc: 'Seeking dependable cleaning and facilities support for individual properties or multi-site portfolios.' },
        { title: 'Specialist Service Providers', desc: 'Complementary organisations offering maintenance, waste management, hygiene supplies and specialist support.' },
        { title: 'Cleaning Equipment & Supply Partners', desc: 'Suppliers of commercial cleaning machinery, consumables, environmentally preferable chemicals and operational products.' },
        { title: 'Technology & Business Solutions Providers', desc: 'Platforms supporting workforce management, digital inspections, reporting and client communication.' },
        { title: 'Commercial Service Partners', desc: 'Established organisations exploring collaborative service delivery arrangements or commercial referrals.' }
      ]
    },

    // Live Inbox Collections (Populated by website forms + manageable in Admin Panel)
    proposals: [
      {
        id: 'prop-101',
        date: '2026-12-01',
        status: 'new',
        name: 'Claire Henderson',
        company: 'Collins Street Commercial Group',
        email: 'c.henderson@collinsgroup.com.au',
        phone: '0412 555 218',
        location: 'Melbourne CBD, VIC',
        facilityType: 'Corporate Offices & Workplaces',
        serviceType: 'Commercial Cleaning + Carpet Steam Cleaning',
        frequency: 'Daily (After Hours)',
        siteInspection: 'Yes — Request Site Assessment',
        notes: '3-level corporate office suite (~1,850 sqm). Looking for structured evening cleaning plus quarterly carpet hot water extraction.'
      }
    ],

    enquiries: [
      {
        id: 'enq-201',
        date: '2026-12-02',
        status: 'new',
        name: 'Marcus Tran',
        company: 'Bayside Medical Specialists',
        email: 'm.tran@baysidemedical.com.au',
        phone: '0428 555 894',
        category: 'Commercial Cleaning & Service Proposals',
        subject: 'Medical suite cleaning programme enquiry',
        message: 'We operate a 9-room medical and allied health clinic in Hawthorn and would like to arrange an initial consultation.'
      }
    ],

    applications: [
      {
        id: 'app-301',
        date: '2026-12-03',
        status: 'review',
        type: 'Subcontractor Registration',
        name: 'Apex Floor & Glass Services Pty Ltd',
        email: 'ops@apexfloorglass.com.au',
        phone: '0409 555 442',
        location: 'Sydney Metropolitan, NSW',
        abn: '51 824 753 556',
        details: 'Experienced commercial window & hard-floor specialist team servicing Sydney CBD and North Shore with full insurance and SWMS.'
      }
    ],

    // Portal Users (Owner/Admin, Staff, Client & Employee)
    users: [
      { id: 'usr-admin', userCode: 'ADM-001', name: 'Windalls Administrator', email: 'admin.cms@windalls.com.au', password: 'Windalls@Admin2026', role: 'admin', status: 'active', organisation: 'Windalls HQ — Hawthorn, VIC' },
      { id: 'usr-staff', userCode: 'STF-101', name: 'Daniel Brooks', email: 'staff@windalls.com.au', password: 'staffops123', role: 'staff', status: 'active', organisation: 'Operations & Website Maintenance' },
      { id: 'usr-client', userCode: 'CLI-301', name: 'Sarah Mitchell', email: 'client@windalls.com.au', password: 'client123', role: 'client', status: 'active', organisation: 'Hawthorn Corporate Towers' },
      { id: 'usr-emp', userCode: 'EMP-201', name: 'Liam Cooper', email: 'employee@windalls.com.au', password: 'staff123', role: 'employee', status: 'active', organisation: 'Melbourne Field Team' }
    ],

    // Live Owner Activity & Audit Tracking
    activityLogs: [
      {
        id: 'log-init',
        timestamp: '2026-12-19 09:00',
        actor: 'Windalls Administrator',
        role: 'admin',
        action: 'System Initialised',
        details: '4-role portal access & live tracking activated.'
      }
    ],

    // Portal Operational & Project Data
    portalData: {
      projects: [
        {
          id: 'PRJ-2026-01',
          name: 'Hawthorn Corporate Towers — Level 4 & 5 Commercial Clean',
          clientEmail: 'client@windalls.com.au',
          clientName: 'Hawthorn Corporate Towers (Sarah Mitchell)',
          projectHead: 'Daniel Brooks — Operations Supervisor',
          projectHeadEmail: 'staff@windalls.com.au',
          projectHeadPhone: '0412 880 310',
          workersText: 'Liam Cooper (Lead Specialist), Priya Nair (Glazing & Hygiene Tech)',
          workerEmails: 'employee@windalls.com.au',
          startDate: '2026-11-01',
          deadline: '2027-06-30',
          schedule: 'Mon–Fri · 6:00 PM – 9:30 PM',
          status: 'Active',
          progress: 82,
          inspectionScore: '98% Pass · 01 Dec 2026',
          nextPeriodic: 'Carpet Steam Clean · 28 Dec 2026',
          scope: 'Nightly workstation sanitisation, boardroom glazing, kitchen & washroom replenishment, and quarterly hot water carpet extraction.'
        },
        {
          id: 'PRJ-2026-02',
          name: 'Melbourne Medical Precinct — Clinical Hygiene Program',
          clientEmail: 'client@windalls.com.au',
          clientName: 'Melbourne Medical Precinct',
          projectHead: 'Daniel Brooks — Operations Supervisor',
          projectHeadEmail: 'staff@windalls.com.au',
          projectHeadPhone: '0412 880 310',
          workersText: 'Liam Cooper (Healthcare Certified Tech)',
          workerEmails: 'employee@windalls.com.au',
          startDate: '2026-12-01',
          deadline: '2027-12-01',
          schedule: 'Mon–Sat · 7:00 PM – 9:00 PM',
          status: 'In Progress',
          progress: 65,
          inspectionScore: '99% Pass · 10 Dec 2026',
          nextPeriodic: 'Antimicrobial Floor Seal · 05 Jan 2027',
          scope: 'Colour-coded clinical microfibre disinfection, high-touch point sanitisation, and reception & waiting lounge maintenance.'
        }
      ],
      clientSites: [
        { name: 'Hawthorn Corporate Towers — Level 4 & 5', schedule: 'Mon–Fri · 6:00 PM – 9:30 PM', lastInspection: '98% Pass · 01 Dec 2026', nextPeriodic: 'Carpet Steam Clean · 18 Dec 2026' },
        { name: 'Southbank Client Suite', schedule: 'Mon, Wed, Fri · 6:30 PM – 8:30 PM', lastInspection: '97% Pass · 28 Nov 2026', nextPeriodic: 'Internal Glazing · 22 Dec 2026' }
      ],
      clientDocuments: [
        { name: 'Site Cleaning Specification — 2026.pdf', type: 'Specification', updated: 'Nov 2026' },
        { name: 'Monthly Quality Inspection Report — Nov 2026.pdf', type: 'Inspection Report', updated: '01 Dec 2026' },
        { name: 'Public Liability & WHS Compliance Pack.pdf', type: 'Compliance', updated: 'Oct 2026' }
      ],
      employeeShifts: [
        { id: 'sh-1', site: 'Hawthorn Corporate Towers', time: '6:00 PM – 9:30 PM', date: 'Today', status: 'assigned', instructions: 'Focus on Level 4 boardroom glazing, kitchen sanitisation and washroom consumables replenishment.' },
        { id: 'sh-2', site: 'Melbourne Medical Precinct', time: '7:00 PM – 9:00 PM', date: 'Tomorrow', status: 'assigned', instructions: 'Follow healthcare colour-coded microfibre protocol and high-touch disinfection checklist.' }
      ],
      employeeChecklists: [
        { id: 'chk-1', task: 'Reception & visitor waiting areas vacuumed and dusted', done: true },
        { id: 'chk-2', task: 'Workstations, desks & meeting room tables sanitised', done: true },
        { id: 'chk-3', task: 'Staff kitchens, benches & appliances cleaned', done: false },
        { id: 'chk-4', task: 'Washrooms sanitised & consumables restocked', done: false },
        { id: 'chk-5', task: 'Security doors locked & alarm armed on exit', done: false }
      ]
    }
  };
})(window);
