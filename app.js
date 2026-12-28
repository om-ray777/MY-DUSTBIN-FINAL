(() => {
  const KEY = 'mydustbin_v1';
  const COLS = [
    { id: 'COL-001', name: 'Raj Kumar', email: 'raj@mydustbin.demo', phone: '9000000001' },
    { id: 'COL-002', name: 'Aman Singh', email: 'aman@mydustbin.demo', phone: '9000000002' },
    { id: 'COL-003', name: 'Rahul Verma', email: 'rahul@mydustbin.demo', phone: '9000000003' }
  ];

  function collectorUsers() {
    return COLS.map(c => ({
      id: 'collector-' + c.id,
      name: c.name,
      email: c.email,
      password: 'demo123',
      phone: c.phone,
      role: 'collector',
      collectorId: c.id
    }));
  }

  function ensureCollectorAccounts(data) {
    if (!data || !Array.isArray(data.users)) return fresh();
    data.collectors = COLS.map(c => ({ ...c }));
    const oldSession = data.session === 'collector';
    data.users = data.users.filter(u => u.id !== 'collector');
    collectorUsers().forEach(cu => {
      const existing = data.users.find(u => u.role === 'collector' && (u.collectorId === cu.collectorId || u.id === cu.id));
      if (existing) {
        existing.id = cu.id;
        existing.name = cu.name;
        existing.email = cu.email;
        existing.phone = cu.phone;
        existing.password = existing.password || cu.password;
        existing.collectorId = cu.collectorId;
      } else {
        data.users.push(cu);
      }
    });
    if (oldSession) data.session = 'collector-COL-001';
    return data;
  }

  const SEG_CATEGORIES = {
    wet: {
      id: 'wet',
      label: '🍃 Wet Waste',
      title: 'Wet / Organic Waste',
      bin: 'Green Bin',
      summary: 'Biodegradable kitchen and garden waste that breaks down naturally.',
      dos: [
        'Vegetable & fruit peels, leftover food',
        'Tea leaves, coffee grounds & eggshells',
        'Flowers, small garden leaves & food scraps'
      ],
      tips: [
        'Drain excess water before disposing',
        'Avoid lining wet waste inside plastic bags',
        'Keep covered to prevent odour and flies'
      ]
    },
    dry: {
      id: 'dry',
      label: '♻️ Dry Waste',
      title: 'Dry / Recyclable Waste',
      bin: 'Blue Bin',
      summary: 'Clean, dry items that can be sorted and sent to recycling partners.',
      dos: [
        'Paper, newspapers, cardboard boxes & cartons',
        'Clean plastic bottles, jars & containers',
        'Metal cans, tin foil & intact glass bottles'
      ],
      tips: [
        'Rinse and dry bottles or food containers first',
        'Flatten cardboard boxes to save pickup space',
        'Keep dry waste separate from wet food scraps'
      ]
    },
    special: {
      id: 'special',
      label: '⚠️ Not Accepted',
      title: 'Special / Hazardous Waste',
      bin: 'Red Bin / Special Drop-off',
      summary: 'Excluded from regular doorstep pickup for collector and community safety.',
      dos: [
        'Batteries, bulbs, chargers & e-waste',
        'Expired medicines, syringes & biomedical waste',
        'Paint cans, chemicals & construction rubble'
      ],
      tips: [
        'Never mix hazardous waste with household bins',
        'Use authorised municipal or e-waste drop-off points',
        'Wrap sharp/broken glass carefully and label clearly'
      ]
    }
  };

  const SEG_ITEMS = [
    { name: 'Banana peel', icon: '🍌', cat: 'wet', keywords: ['banana', 'peel', 'fruit', 'apple', 'orange', 'mango'], tip: 'Compostable organic waste — put directly in the Green Bin.' },
    { name: 'Plastic bottle', icon: '🧴', cat: 'dry', keywords: ['plastic', 'bottle', 'pet', 'water bottle', 'container', 'jar'], tip: 'Empty, rinse, crush if possible, and place in the Blue Bin.' },
    { name: 'Newspaper', icon: '📰', cat: 'dry', keywords: ['paper', 'newspaper', 'magazine', 'book', 'notebook'], tip: 'Keep dry and bundle flat in the Blue Bin for recycling.' },
    { name: 'Used battery', icon: '🔋', cat: 'special', keywords: ['battery', 'cell', 'charger', 'wire', 'phone', 'electronic', 'ewaste', 'e-waste', 'bulb', 'tube'], tip: 'Not accepted in regular pickup — drop at an authorised e-waste collection point.' },
    { name: 'Milk carton', icon: '🥛', cat: 'dry', keywords: ['milk', 'carton', 'tetra', 'cardboard', 'box', 'packet'], tip: 'Rinse out remaining liquid, let it dry, and place in the Blue Bin.' },
    { name: 'Tea leaves', icon: '☕', cat: 'wet', keywords: ['tea', 'coffee', 'vegetable', 'veggie', 'food', 'rice', 'roti', 'egg', 'eggshell', 'flower', 'leaf', 'leaves', 'leftover', 'kitchen'], tip: 'Great for composting — put in the Green Bin.' },
    { name: 'Expired medicine', icon: '💊', cat: 'special', keywords: ['medicine', 'tablet', 'syringe', 'medical', 'biomedical', 'mask', 'bandage', 'paint', 'chemical'], tip: 'Biomedical/hazardous waste is excluded from regular pickup. Dispose safely via pharmacy/municipal guidelines.' },
    { name: 'Bricks / Rubble', icon: '🧱', cat: 'special', keywords: ['brick', 'rubble', 'cement', 'construction', 'debris', 'concrete', 'tile', 'wood'], tip: 'Construction waste is not collected in regular household service.' },
    { name: 'Broken glass', icon: '🥃', cat: 'special', keywords: ['broken glass', 'glass', 'shard', 'mirror', 'sharp'], tip: 'Sharp items can injure collectors — wrap securely, label clearly, and check special handling rules.' }
  ];

  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = p => p + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  const today = () => new Date().toISOString().slice(0, 10);
  const dt = () => new Date().toLocaleString();

  function defaultPageForRole(role) {
    if (role === 'admin') return 'admin';
    if (role === 'collector') return 'collector';
    return 'overview';
  }

  function load() {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY));
      if (!parsed) return fresh();
      return ensureCollectorAccounts(parsed);
    } catch {
      return fresh();
    }
  }

  function fresh() {
    return {
      users: [
        { id: 'demo-customer', name: 'Demo Customer', phone: '9876543210', email: 'customer@mydustbin.demo', password: 'demo123', address: '12 Green Park Road', area: 'Green Park', category: 'Household', role: 'customer', points: 30 },
        { id: 'admin', name: 'Demo Admin', email: 'admin@mydustbin.demo', password: 'admin123', role: 'admin' },
        ...collectorUsers()
      ],
      bookings: [],
      collectors: COLS.map(c => ({ ...c })),
      complaints: [],
      subscriptions: [],
      rewards: [],
      verificationRecords: [],
      session: null
    };
  }

  let db = load();
  let state = {
    page: defaultPageForRole(db.users.find(u => u.id === db.session)?.role),
    segTab: 'wet',
    segQuery: '',
    segResult: null,
    navOpen: false,
    dashMenuOpen: false,
    adminBookingFilter: '',
    adminComplaintFilter: '',
    collectorFilter: 'all'
  };

  function save() {
    localStorage.setItem(KEY, JSON.stringify(db));
  }

  function toast(s) {
    let t = document.createElement('div');
    t.className = 'toast';
    t.textContent = s;
    document.body.append(t);
    setTimeout(() => t.remove(), 2700);
  }

  function current() {
    return db.users.find(u => u.id === db.session);
  }

  function setSession(u) {
    db.session = u?.id || null;
    state.page = defaultPageForRole(u?.role);
    state.navOpen = false;
    state.dashMenuOpen = false;
    save();
    render();
    window.scrollTo({ top: 0 });
  }

  function logout() {
    db.session = null;
    state.page = 'overview';
    state.navOpen = false;
    state.dashMenuOpen = false;
    save();
    render();
    window.scrollTo({ top: 0 });
  }

  function toggleNav() {
    state.navOpen = !state.navOpen;
    const drawer = $('#mobileDrawer');
    const btn = $('#navToggle');
    if (drawer) drawer.classList.toggle('open', state.navOpen);
    if (btn) {
      btn.setAttribute('aria-expanded', String(state.navOpen));
      btn.textContent = state.navOpen ? '✕' : '☰';
    }
  }

  function closeNav() {
    if (!state.navOpen) return;
    state.navOpen = false;
    const drawer = $('#mobileDrawer');
    const btn = $('#navToggle');
    if (drawer) drawer.classList.remove('open');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = '☰';
    }
  }

  function toggleDashMenu() {
    state.dashMenuOpen = !state.dashMenuOpen;
    const sb = $('#dashSidebar');
    const btn = $('#dashMenuBtn');
    if (sb) sb.classList.toggle('open', state.dashMenuOpen);
    if (btn) {
      btn.setAttribute('aria-expanded', String(state.dashMenuOpen));
      btn.textContent = state.dashMenuOpen ? '✕ Close' : '☰ Menu';
    }
  }

  function scrollToSection(id) {
    closeNav();
    const el = document.getElementById(id);
    if (!el) return;
    const topbar = document.querySelector('.topbar');
    const offset = topbar ? topbar.getBoundingClientRect().height : 0;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
    window.scrollTo({ top, behavior: 'smooth' });
  }

  function badge(s) {
    return `<span class="badge ${esc(s)}">${esc(s)}</span>`;
  }

  function logo() {
    return `<div class="brand"><span class="logo">♻</span> MY DUSTBIN</div>`;
  }

  function header() {
    const links = [
      ['home', 'Home'],
      ['how', 'How It Works'],
      ['services', 'Services'],
      ['about', 'About'],
      ['contact', 'Contact']
    ];
    return `<div id="scrollProgress" class="scroll-progress" aria-hidden="true"></div>
    <header class="topbar">
      ${logo()}
      <nav class="navlinks" aria-label="Primary">
        ${links.map(l => `<a href="#${l[0]}" data-scroll="${l[0]}">${l[1]}</a>`).join('')}
      </nav>
      <div class="nav-actions">
        <button class="outline btn-login" onclick="app.loginScreen()">Login</button>
        <button class="primary btn-register" onclick="app.loginScreen('register')">Get Started</button>
        <button id="navToggle" type="button" class="nav-toggle" aria-label="Toggle menu" aria-expanded="${state.navOpen}" onclick="app.toggleNav()">${state.navOpen ? '✕' : '☰'}</button>
      </div>
    </header>
    <div id="mobileDrawer" class="mobile-drawer ${state.navOpen ? 'open' : ''}">
      ${links.map(l => `<a href="#${l[0]}" data-scroll="${l[0]}">${l[1]}</a>`).join('')}
      <div class="mobile-drawer-actions">
        <button class="outline" onclick="app.closeNav();app.loginScreen()">Login</button>
        <button class="primary" onclick="app.closeNav();app.loginScreen('register')">Get Started</button>
      </div>
    </div>`;
  }

  function segDetailHtml(tabKey) {
    const cat = SEG_CATEGORIES[tabKey] || SEG_CATEGORIES.wet;
    return `<div class="seg-detail ${cat.id}">
      <h4>${cat.title} <span class="seg-bin-tag">${cat.bin}</span></h4>
      <p class="small muted" style="margin:0">${cat.summary}</p>
      <div class="seg-lists">
        <div>
          <strong class="small">${cat.id === 'special' ? 'Examples (not accepted)' : 'Put these inside'}</strong>
          <ul>${cat.dos.map(item => `<li>${esc(item)}</li>`).join('')}</ul>
        </div>
        <div>
          <strong class="small">${cat.id === 'special' ? 'How to handle safely' : 'Quick tips'}</strong>
          <ul>${cat.tips.map(item => `<li>${esc(item)}</li>`).join('')}</ul>
        </div>
      </div>
    </div>`;
  }

  function segResultHtml(res) {
    if (!res) {
      return `<div class="seg-result muted">Tap an item chip above or type a household waste item to check which bin it belongs in.</div>`;
    }
    if (res.notFound) {
      return `<div class="seg-result"><strong>No exact match for "${esc(res.query)}"</strong> — try typing items like <em>banana peel, plastic bottle, paper, milk carton, battery,</em> or <em>medicine</em>.</div>`;
    }
    const cat = SEG_CATEGORIES[res.cat];
    return `<div class="seg-result ${cat.id}">
      <strong>${res.icon} ${esc(res.name)} → ${cat.title} (${cat.bin})</strong><br>
      <span>${esc(res.tip)}</span>
    </div>`;
  }

  function segregationWidget() {
    const active = state.segTab || 'wet';
    return `<div class="panel seg-panel" id="segregationTips">
      <div class="seg-head">
        <div>
          <h3>Waste segregation tips</h3>
          <p class="small muted">Switch categories or use the quick sorter to see how to separate everyday waste.</p>
        </div>
      </div>
      <div class="seg-tabs" role="tablist" aria-label="Waste categories">
        ${Object.values(SEG_CATEGORIES).map(cat => `<button type="button" class="seg-tab ${cat.id} ${active === cat.id ? 'active' : ''}" data-seg-tab="${cat.id}" role="tab" aria-selected="${active === cat.id}">${cat.label}</button>`).join('')}
      </div>
      <div id="segDetail">${segDetailHtml(active)}</div>
      <div class="seg-sorter">
        <h4>Where does it go?</h4>
        <p class="small muted" style="margin:0">Check an item before putting it in your bin.</p>
        <form id="segSortForm" class="seg-search-row">
          <input id="segInput" type="text" value="${esc(state.segQuery || '')}" placeholder="Type an item (e.g., banana peel, plastic bottle, battery)">
          <button type="submit" class="primary">Check Item</button>
        </form>
        <div class="seg-chips">
          ${SEG_ITEMS.map(item => `<button type="button" class="seg-chip ${state.segResult?.name === item.name ? 'active' : ''}" data-seg-item="${esc(item.name)}">${item.icon} ${esc(item.name)}</button>`).join('')}
        </div>
        <div id="segResult">${segResultHtml(state.segResult)}</div>
      </div>
      <p class="small muted" style="margin:14px 0 0">Green Points rewards shown in this prototype are proposed pilot features, not currently redeemable.</p>
    </div>`;
  }

  function matchWasteItem(rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return null;
    const exact = SEG_ITEMS.find(item => item.name.toLowerCase() === q);
    if (exact) return exact;
    const byKeyword = SEG_ITEMS.find(item => item.keywords.some(k => q.includes(k) || k.includes(q)));
    if (byKeyword) return byKeyword;
    return { notFound: true, query: rawQuery.trim() };
  }

  function updateSegUI() {
    document.querySelectorAll('[data-seg-tab]').forEach(btn => {
      const isActive = btn.dataset.segTab === state.segTab;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    const detail = $('#segDetail');
    if (detail) detail.innerHTML = segDetailHtml(state.segTab);
    document.querySelectorAll('[data-seg-item]').forEach(btn => {
      btn.classList.toggle('active', state.segResult?.name === btn.dataset.segItem);
    });
    const resEl = $('#segResult');
    if (resEl) resEl.innerHTML = segResultHtml(state.segResult);
  }

  function landing() {
    return `${header()}
    <section id="home" class="hero">
      <div>
        <span class="eyebrow hero-eyebrow">A cleaner neighbourhood starts here</span>
        <h1>Reliable Garbage Collection, <span class="grad-text">Right at Your Doorstep.</span></h1>
        <p>Book scheduled or extra garbage pickups, track your collection status, and help build cleaner communities with MY DUSTBIN.</p>
        <div class="hero-cta">
          <button class="primary" onclick="app.loginScreen('register')">Book a Pickup →</button>
          <button class="outline" onclick="app.scrollToSection('how')">How It Works</button>
        </div>
        <p class="small hero-note">Demo prototype · LocalStorage data · No real service dispatch</p>
      </div>
      <div class="hero-art">
        <div class="hero-icons">
          <div class="hero-icon-item"><span>🏡</span><label>Home</label></div>
          <span class="hero-arrow" aria-hidden="true">→</span>
          <div class="hero-icon-item"><span>🚛</span><label>Pickup</label></div>
          <span class="hero-arrow" aria-hidden="true">→</span>
          <div class="hero-icon-item"><span>♻️</span><label>Recycle</label></div>
        </div>
        <div class="hero-mini-pills">
          <span class="hero-mini-pill">🏠 Doorstep Pickup</span>
          <span class="hero-mini-pill">🕒 Daily Slots</span>
          <span class="hero-mini-pill">✅ OTP Verified</span>
        </div>
        <small>Reliable waste collection. Cleaner communities.</small>
      </div>
    </section>
    <div class="highlights-strip">
      <div class="highlights-grid">
        <div class="highlight-item reveal"><strong>3 Roles</strong><span>Customer · Admin · Collector</span></div>
        <div class="highlight-item reveal"><strong>5 Slots</strong><span>Flexible Daily Windows</span></div>
        <div class="highlight-item reveal"><strong>OTP</strong><span>Verified Doorstep Handover</span></div>
        <div class="highlight-item reveal"><strong>24×7</strong><span>Online Booking Prototype</span></div>
      </div>
    </div>
    <section id="how" class="section">
      <div class="reveal">
        <span class="eyebrow">Simple process</span>
        <h2>How it works</h2>
      </div>
      <div class="cards">
        <div class="card step-card reveal"><span class="step-num">01</span><span class="icon">📍</span><h3>Register your address</h3><p>Tell us where your waste needs to be collected.</p></div>
        <div class="card step-card reveal"><span class="step-num">02</span><span class="icon">🗓️</span><h3>Schedule your pickup</h3><p>Choose a regular schedule or request an extra pickup.</p></div>
        <div class="card step-card reveal"><span class="step-num">03</span><span class="icon">✅</span><h3>Get verified collection</h3><p>Follow the pickup status and verify collection at your doorstep.</p></div>
      </div>
    </section>
    <section id="services" class="section section-tint">
      <div class="reveal">
        <span class="eyebrow">Our services</span>
        <h2>Waste collection designed for everyday life</h2>
      </div>
      <div class="cards">
        <div class="card reveal"><span class="icon">🏠</span><h3>Regular Household Pickup</h3><p>Recurring waste collection plans for households.</p></div>
        <div class="card reveal"><span class="icon">🚚</span><h3>On-Demand Extra Pickup</h3><p>Request an additional pickup when needed.</p></div>
        <div class="card reveal"><span class="icon">♻️</span><h3>Dry Waste Collection</h3><p>Paper, cardboard and recyclable materials accepted by partners.</p></div>
        <div class="card reveal"><span class="icon">🍃</span><h3>Wet Waste Collection</h3><p>Food scraps and permitted organic waste.</p></div>
      </div>
      <p class="notice reveal" style="margin-top:20px">Regular service does not accept hazardous, biomedical, construction or other special waste.</p>
    </section>
    <section id="about" class="section">
      <div class="reveal">
        <span class="eyebrow">Our approach</span>
        <h2>Cleaner streets, accountable service</h2>
      </div>
      <div class="cards">
        <div class="card reveal"><span class="icon">📅</span><h3>Reliable Schedule</h3><p>Plan your pickups with a clear status flow.</p></div>
        <div class="card reveal"><span class="icon">🏡</span><h3>Doorstep Convenience</h3><p>Make waste collection easier for communities.</p></div>
        <div class="card reveal"><span class="icon">🔎</span><h3>Pickup Verification</h3><p>Simulated OTP and collection records for accountability.</p></div>
        <div class="card reveal"><span class="icon">💬</span><h3>Complaint Support</h3><p>Track service issues from submission to resolution.</p></div>
      </div>
      <div class="reveal">${segregationWidget()}</div>
    </section>
    <section id="contact" class="section section-tint">
      <div class="reveal">
        <span class="eyebrow">Get in touch</span>
        <h2>Connect with MY DUSTBIN</h2>
      </div>
      <div class="contact-grid">
        <div class="panel reveal">
          <h3 style="margin-top:0;color:var(--forest);font-family:Manrope,sans-serif">Contact details</h3>
          <p class="small muted">Demo contact channels to showcase how residents, societies, and partners can reach us.</p>
          <div class="contact-info-list">
            <div class="contact-item">
              <div class="contact-icon">📞</div>
              <div><strong>Phone Support (Demo)</strong><span>+91 98765 00000 · Mon–Sat, 8 AM – 6 PM</span></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon">✉️</div>
              <div><strong>Email (Demo)</strong><span>support@mydustbin.demo</span></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon">💬</div>
              <div>
                <strong>WhatsApp Helpline (Demo)</strong>
                <span>Quick pickup help and segregation queries</span>
                <div style="margin-top:8px"><button type="button" class="soft" onclick="app.demoContact('WhatsApp')">Chat on WhatsApp</button></div>
              </div>
            </div>
            <div class="contact-item">
              <div class="contact-icon">📍</div>
              <div><strong>Pilot Office (Demo)</strong><span>12 Green Park Road, Demo City</span></div>
            </div>
          </div>
          <div class="demo-panel-dark" style="margin-top:18px">
            <strong>Explore the interactive demo</strong>
            <p class="small" style="margin:6px 0 14px">Try the customer, admin, and collector dashboards with pre-filled demo accounts.</p>
            <button type="button" class="soft" onclick="app.demoPanel()">Open Demo Access →</button>
          </div>
        </div>
        <div class="panel reveal">
          <h3 style="margin-top:0;color:var(--forest);font-family:Manrope,sans-serif">Send us a message</h3>
          <p class="small muted">Have a question about pickups, society plans, or waste segregation? Drop a message below.</p>
          <form id="contactForm">
            <div class="formgrid">
              <div class="field"><label>Your name</label><input name="name" required placeholder="e.g., Priya Sharma"></div>
              <div class="field"><label>Phone or email</label><input name="contact" required placeholder="e.g., 9876543210"></div>
              <div class="field full"><label>Topic</label><select name="topic"><option>General Inquiry</option><option>Scheduled Pickup Help</option><option>Apartment / Society Plan</option><option>Segregation Guidance</option><option>Feedback / Support</option></select></div>
              <div class="field full"><label>Message</label><textarea name="message" required placeholder="How can we help you?"></textarea></div>
            </div>
            <button type="submit" class="primary">Send Message (Demo)</button>
            <div id="contactFeedback"></div>
          </form>
          <p class="small muted" style="margin:12px 0 0">Demo contact form only — no messages are sent to an external server.</p>
        </div>
      </div>
    </section>
    <footer class="footer">
      <div class="footer-top">
        <div class="footer-brand">
          ${logo()}
          <p class="footer-tagline">Reliable waste collection. Cleaner communities.</p>
        </div>
        <div class="footer-links">
          <a href="#home" data-scroll="home">Home</a>
          <a href="#services" data-scroll="services">Services</a>
          <a href="#about" data-scroll="about">About MY DUSTBIN</a>
          <a href="#contact" data-scroll="contact">Contact</a>
          <a href="#contact" data-scroll="contact">Privacy (Demo)</a>
          <a href="#contact" data-scroll="contact">Terms (Demo)</a>
        </div>
      </div>
      <div class="footer-bottom">
        <p class="small" style="margin:0">Social links are demo placeholders. This prototype is not a real waste collection dispatch service.</p>
      </div>
    </footer>`;
  }

  function demoContact(channel) {
    toast(`Demo placeholder: ${channel} support link will be connected here.`);
  }

  function collectorStats(cid) {
    const list = db.bookings.filter(b => b.collectorId === cid);
    return {
      total: list.length,
      active: list.filter(b => !['Completed', 'Cancelled'].includes(b.status)).length,
      completed: list.filter(b => b.status === 'Completed').length
    };
  }

  function demoPanel() {
    closeNav();
    const colRows = COLS.map(c => {
      const st = collectorStats(c.id);
      const countText = st.total ? `${st.total} assigned (${st.active} active)` : '0 assigned';
      return `<div class="collector-demo-row">
        <div>
          <b>${esc(c.name)}</b> <span class="small muted">(${esc(c.id)})</span>
          <div class="small muted">${esc(c.email)} · demo123</div>
        </div>
        <div class="row" style="gap:8px">
          <span class="badge ${st.active ? 'Assigned' : ''}">${countText}</span>
          <button type="button" class="soft" style="padding:7px 12px;min-height:34px;font-size:13px" onclick="app.quickCollector('${c.id}')">Login</button>
        </div>
      </div>`;
    }).join('');
    modal(`<h2>Demo Access</h2>
      <p class="muted" style="margin-top:0">Choose an account to explore the prototype. All 3 collector demo accounts show their live assigned pickup counts.</p>
      <div class="demo-panel">
        <p style="margin:0 0 8px"><b>Customer</b> · customer@mydustbin.demo · demo123</p>
        <p style="margin:0"><b>Admin</b> · admin@mydustbin.demo · admin123</p>
      </div>
      <div class="row" style="margin:14px 0 18px">
        <button class="primary" onclick="app.quick('customer')">Login as Customer</button>
        <button class="dark" onclick="app.quick('admin')">Login as Admin</button>
      </div>
      <h3 style="margin:0 0 10px;color:var(--forest);font-family:Manrope,sans-serif">Demo Collectors (Login by Collector Email)</h3>
      <div class="collector-demo-list">${colRows}</div>`);
  }

  function modal(html) {
    let m = document.createElement('div');
    m.className = 'modalbg';
    m.innerHTML = `<div class="modal"><div class="modalhead"><div></div><button class="outline" onclick="this.closest('.modalbg').remove()">✕</button></div>${html}</div>`;
    document.body.append(m);
  }

  function loginScreen(mode = 'login') {
    closeNav();
    modal(`<h2>${mode === 'register' ? 'Create your account' : 'Welcome back'}</h2><p class="muted">Demo authentication stored locally in this browser.</p><div class="row" style="margin-bottom:12px"><button class="soft" onclick="app.demoPanel()">Demo access options</button></div><form id="authform"><div class="field"><label>Email</label><input name="email" type="email" required placeholder="you@example.com"></div><div class="field"><label>Password</label><input name="password" type="password" required></div>${mode === 'register' ? `<div class="field"><label>Full name</label><input name="name" required></div><div class="field"><label>Phone number</label><input name="phone" required></div><div class="field"><label>Residential address</label><input name="address" required></div><div class="field"><label>Area/locality</label><input name="area" required></div><div class="field"><label>Category</label><select name="category"><option>Household</option><option>Apartment/Society</option><option>Shop/Small Business</option></select></div>` : ''}<button class="primary" type="submit">${mode === 'register' ? 'Register' : 'Login'}</button></form><p class="small muted">Demo only: passwords are stored in LocalStorage and are not secure.</p>`);
    let form = $('#authform');
    form.onsubmit = e => {
      e.preventDefault();
      let f = new FormData(form), email = f.get('email').trim().toLowerCase(), pw = f.get('password');
      if (mode === 'register') {
        if (db.users.some(u => u.email === email)) {
          toast('Email already registered');
          return;
        }
        let u = { id: uid('USR'), name: f.get('name'), phone: f.get('phone'), email, password: pw, address: f.get('address'), area: f.get('area'), category: f.get('category'), role: 'customer', points: 0 };
        db.users.push(u);
        save();
        document.querySelector('.modalbg').remove();
        setSession(u);
        toast('Account created');
      } else {
        const lookupEmail = email === 'collector@mydustbin.demo' ? 'raj@mydustbin.demo' : email;
        let u = db.users.find(x => x.email === lookupEmail && x.password === pw);
        if (!u) {
          toast('Incorrect email or password');
          return;
        }
        document.querySelector('.modalbg').remove();
        setSession(u);
      }
    };
  }

  function quick(role) {
    let email = role === 'customer' ? 'customer@mydustbin.demo' : role === 'admin' ? 'admin@mydustbin.demo' : 'raj@mydustbin.demo';
    let u = db.users.find(x => x.email === email);
    if (!u) {
      toast('Demo account missing');
      return;
    }
    document.querySelectorAll('.modalbg').forEach(m => m.remove());
    setSession(u);
  }

  function quickCollector(cid) {
    let u = db.users.find(x => x.role === 'collector' && x.collectorId === cid);
    if (!u) {
      toast('Collector account missing');
      return;
    }
    state.collectorFilter = 'all';
    document.querySelectorAll('.modalbg').forEach(m => m.remove());
    setSession(u);
    toast(`Switched to ${u.name} (${u.email})`);
  }

  function dashShell(nav, active, body) {
    return `<div class="dashboard">
      <aside id="dashSidebar" class="sidebar ${state.dashMenuOpen ? 'open' : ''}">
        <div class="sidebar-mobile-bar">
          ${logo()}
          <div class="sidebar-mobile-actions">
            <button type="button" class="logout-btn mobile-logout" onclick="app.logout()">↩ Logout</button>
            <button id="dashMenuBtn" type="button" class="sidebar-menu-btn" aria-expanded="${state.dashMenuOpen}" onclick="app.toggleDashMenu()">${state.dashMenuOpen ? '✕ Close' : '☰ Menu'}</button>
          </div>
        </div>
        ${logo()}
        <div class="sidebar-nav">
          ${nav.map(n => `<button class="${active === n[0] ? 'active' : ''}" onclick="app.page('${n[0]}')">${n[1]}</button>`).join('')}
          <button class="logout-btn desktop-logout" onclick="app.logout()">↩ Logout</button>
        </div>
      </aside>
      <main class="main">${body}</main>
    </div>`;
  }

  const customerNav = [
    ['overview', '▦ Overview'],
    ['book', '＋ Book Pickup'],
    ['bookings', '▤ My Bookings'],
    ['subscription', '◉ Subscription'],
    ['complaints', '✉ Complaints'],
    ['profile', '♙ Profile'],
    ['education', '♻ Segregation & Points']
  ];

  function cnav() {
    return customerNav;
  }

  function customerPage(page = 'overview') {
    let u = current(),
      my = db.bookings.filter(b => b.userId === u.id),
      completed = my.filter(b => b.status === 'Completed').length,
      pending = my.filter(b => ['Pending', 'Assigned', 'Pickup In Progress'].includes(b.status)).length;
    let content = '';
    if (page === 'overview') {
      content = `<div class="dashhead"><div><h1>Welcome, ${esc(u.name)} 👋</h1><p class="muted" style="margin:6px 0 0">${esc(u.address || 'Add your address in profile')}</p></div><button class="primary" onclick="app.page('book')">+ Book Pickup</button></div><div class="stats"><div class="stat"><div class="num">${my.length}</div><div class="label">Total bookings</div></div><div class="stat"><div class="num">${pending}</div><div class="label">Upcoming / pending</div></div><div class="stat"><div class="num">${completed}</div><div class="label">Completed pickups</div></div><div class="stat"><div class="num">${u.points || 0}</div><div class="label">Green Points (demo)</div></div></div><div class="cards"><div class="panel"><h3>Subscription</h3><p>${esc(db.subscriptions.find(s => s.userId === u.id)?.plan || 'No active plan')}</p><button class="soft" onclick="app.page('subscription')">View plans</button></div><div class="panel"><h3>Recent bookings</h3>${my.slice(-3).reverse().map(b => `<p>${esc(b.id)} · ${badge(b.status)}</p>`).join('') || '<p class="muted">No bookings yet.</p>'}<button class="outline" onclick="app.page('bookings')">All bookings</button></div></div>`;
    } else if (page === 'book') content = bookingForm(u);
    else if (page === 'bookings') content = bookingList(my);
    else if (page === 'subscription') content = subPage(u);
    else if (page === 'complaints') content = complaintPage(u);
    else if (page === 'profile') content = profilePage(u);
    else content = educationPage(u);
    return dashShell(cnav(), page, content);
  }

  function bookingForm(u) {
    return `<div class="dashhead"><h1>Book a Pickup</h1></div><div class="panel"><form id="bookingform"><div class="formgrid"><div class="field"><label>Customer name</label><input name="name" value="${esc(u.name)}" required></div><div class="field"><label>Phone</label><input name="phone" value="${esc(u.phone || '')}" required></div><div class="field full"><label>Pickup address</label><input name="address" value="${esc(u.address || '')}" required></div><div class="field"><label>Waste type</label><select name="waste"><option>Wet Waste</option><option>Dry Waste</option><option>Mixed Household Waste</option></select></div><div class="field"><label>Pickup type</label><select name="type"><option>Scheduled Pickup</option><option>On-Demand Extra Pickup</option></select></div><div class="field"><label>Preferred date</label><input name="date" type="date" min="${today()}" required></div><div class="field"><label>Time slot</label><select name="slot"><option>8 AM – 10 AM</option><option>10 AM – 12 PM</option><option>12 PM – 2 PM</option><option>2 PM – 4 PM</option><option>4 PM – 6 PM</option></select></div><div class="field full"><label>Additional instructions</label><textarea name="instructions" placeholder="Optional"></textarea></div></div><div class="row"><button class="primary" type="submit">Confirm Booking</button><button class="outline" type="button" onclick="app.page('overview')">Cancel</button></div></form></div>`;
  }

  function bookingList(my) {
    return `<div class="dashhead"><h1>My Bookings</h1><button class="primary" onclick="app.page('book')">+ New pickup</button></div><div class="filter-bar"><input id="bookingSearch" placeholder="Search booking ID or address"><select id="bookingFilter" class="statusselect"><option value="">All statuses</option>${['Pending', 'Assigned', 'Pickup In Progress', 'Completed', 'Cancelled', 'Missed Pickup'].map(s => `<option>${s}</option>`).join('')}</select></div><div id="bookingCards" class="cards" style="margin-top:16px">${my.slice().reverse().map(b => bookingCard(b)).join('') || `<div class="empty">No pickups booked yet. <button class="primary" onclick="app.page('book')">Book your first pickup</button></div>`}</div>`;
  }

  function bookingCard(b) {
    const isMissed = b.status === 'Missed Pickup';
    const actions = isMissed
      ? `<span class="small" style="color:#be123c;font-weight:700">Pickup missed</span>`
      : `<button class="soft" onclick="app.track('${b.id}')">Track</button>${b.status === 'Pending' ? `<button class="danger" onclick="app.cancelBooking('${b.id}')">Cancel</button>` : ''}`;
    return `<div class="card booking" data-search="${esc((b.id + ' ' + b.address).toLowerCase())}" data-status="${esc(b.status)}"><div><div class="between"><b>${esc(b.id)}</b>${badge(b.status)}</div><p class="small muted">Pickup ${esc(b.date)} · ${esc(b.slot)}</p><p><b>${esc(b.waste)}</b> · ${esc(b.type)}</p><p class="small">📍 ${esc(b.address)}</p><p class="small">Collector: ${esc(b.collectorName || 'Awaiting assignment')}</p></div><div class="row">${actions}</div></div>`;
  }

  function track(id) {
    let b = db.bookings.find(x => x.id === id);
    if (!b) return;
    let history = b.history || [];
    let isMissed = b.status === 'Missed Pickup' || history.some(h => h.status === 'Missed Pickup');
    let states = isMissed
      ? ['Pending', 'Assigned', ...(history.some(h => h.status === 'Pickup In Progress') ? ['Pickup In Progress'] : []), 'Missed Pickup']
      : ['Pending', 'Assigned', 'Pickup In Progress', 'Completed'];
    modal(`<h2>Pickup tracking</h2><p><b>${esc(b.id)}</b> · ${badge(b.status)}</p><p>${esc(b.address)} · ${esc(b.date)} · ${esc(b.slot)}</p><p>Collector: ${esc(b.collectorName || 'Your pickup is awaiting collector assignment.')}${b.collectorPhone ? ` · ${esc(b.collectorPhone)}` : ''}</p><div class="timeline">${states.map(s => {
      const reached = history.some(h => h.status === s) || (s === 'Assigned' && Boolean(b.collectorId)) || (s === 'Missed Pickup' && b.status === 'Missed Pickup');
      const cls = s === 'Missed Pickup' && reached ? 'missed' : reached ? 'done' : '';
      const icon = s === 'Missed Pickup' && reached ? '✕' : reached ? '✓' : '○';
      return `<div class="step ${cls}">${icon} ${s}</div>`;
    }).join('')}</div><h3>Status history</h3>${history.map(h => `<p class="small">${esc(h.status)} · ${esc(h.time)}</p>`).join('') || '<p class="muted">No updates yet.</p>'}<p class="small muted">No live GPS tracking is simulated.</p>`);
  }

  function cancelBooking(id) {
    let b = db.bookings.find(x => x.id === id);
    if (b?.status === 'Pending') {
      b.status = 'Cancelled';
      b.history.push({ status: 'Cancelled', time: dt() });
      save();
      toast('Booking cancelled');
      render();
    } else toast('Only pending bookings can be cancelled');
  }

  function subPage(u) {
    let sub = db.subscriptions.find(s => s.userId === u.id);
    return `<h1>Subscription</h1><p class="notice">Demo pricing — final prices will be determined after pilot survey and cost validation.</p><div class="cards">${[['Basic', '2 pickups per week'], ['Standard', '3 pickups per week'], ['Plus', '6 pickups per week']].map(p => `<div class="card"><h3>${p[0]}</h3><p>${p[1]}</p><p class="muted">Demo plan · No payment</p><button class="primary" onclick="app.subscribe('${p[0]}')">${sub?.plan === p[0] ? 'Selected' : 'Select plan'}</button></div>`).join('')}</div><div class="panel" style="margin-top:16px"><p>Current plan: <b>${esc(sub?.plan || 'No active plan')}</b></p>${sub ? `<button class="danger" onclick="app.cancelSub()">Cancel demo subscription</button>` : ''}</div>`;
  }

  function complaintPage(u) {
    let mine = db.complaints.filter(c => c.userId === u.id);
    return `<h1>Complaints & Support</h1><div class="panel"><form id="complaintform"><div class="formgrid"><div class="field"><label>Related booking ID (optional)</label><select name="booking"><option value="">None</option>${db.bookings.filter(b => b.userId === u.id).map(b => `<option>${esc(b.id)}</option>`).join('')}</select></div><div class="field"><label>Category</label><select name="category">${['Missed Pickup', 'Late Pickup', 'Collector Behaviour', 'Waste Handling', 'Booking Issue', 'Other'].map(s => `<option>${s}</option>`).join('')}</select></div><div class="field full"><label>Description</label><textarea name="description" required></textarea></div></div><button class="primary">Submit complaint</button></form></div><h2>Complaint history</h2>${mine.map(c => `<div class="card" style="margin-bottom:12px"><div class="between"><b>${esc(c.id)}</b>${badge(c.status)}</div><p>${esc(c.category)} · ${esc(c.description)}</p><p class="small muted">${esc(c.created)} ${c.resolution ? `· ${esc(c.resolution)}` : ''}</p></div>`).join('') || '<div class="empty">No complaints submitted.</div>'}<div class="panel" style="margin-top:18px"><b>Support options</b><p>WhatsApp: demo placeholder · Phone: demo placeholder</p><p class="small muted">In-app complaint form is available above.</p></div>`;
  }

  function profilePage(u) {
    return `<h1>Profile</h1><div class="panel"><form id="profileform"><div class="formgrid"><div class="field"><label>Full name</label><input name="name" value="${esc(u.name)}" required></div><div class="field"><label>Phone</label><input name="phone" value="${esc(u.phone || '')}" required></div><div class="field full"><label>Address</label><input name="address" value="${esc(u.address || '')}" required></div><div class="field"><label>Area</label><input name="area" value="${esc(u.area || '')}" required></div><div class="field"><label>Category</label><select name="category">${['Household', 'Apartment/Society', 'Shop/Small Business'].map(x => `<option ${x === u.category ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div><button class="primary">Save changes</button></form></div>`;
  }

  function educationPage(u) {
    const myRewards = (db.rewards || []).filter(r => r.userId === u.id).slice(-5).reverse();
    const historyHtml = myRewards.length
      ? `<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)"><strong class="small" style="color:var(--forest)">Recent points activity</strong>${myRewards.map(r => `<p class="small muted" style="margin:6px 0 0">+${r.points} pts · ${esc(r.type)}${r.bookingId ? ` (${esc(r.bookingId)})` : ''} · ${esc(r.date)}</p>`).join('')}</div>`
      : '';
    return `<h1>Segregation & Green Points</h1><div class="panel"><div class="greenpoints">${u.points || 0} Green Points</div><p class="small muted">Proposed rewards system for pilot demonstration, not redeemable.</p><p style="margin-bottom:0"><b>+10 Green Points</b> are automatically added whenever your pickup booking is completed.</p>${historyHtml}</div>${segregationWidget()}<p class="notice" style="margin-top:16px">Special, hazardous, biomedical and construction waste are excluded from the regular service.</p>`;
  }

  const adminNav = [
    ['admin', '▦ Overview'],
    ['adminbookings', '▤ Bookings'],
    ['admincustomers', '♙ Customers'],
    ['admincomplaints', '✉ Complaints'],
    ['admindemo', '⚙ Demo Data']
  ];

  const BOOKING_STATUSES = ['Pending', 'Assigned', 'Pickup In Progress', 'Completed', 'Missed Pickup', 'Cancelled'];

  function openAdminView(target, filter = '') {
    if (target === 'adminbookings') state.adminBookingFilter = filter;
    if (target === 'admincomplaints') state.adminComplaintFilter = filter;
    state.page = target;
    state.dashMenuOpen = false;
    render();
    window.scrollTo({ top: 0 });
  }

  function adminCustomerTable(rows) {
    if (!rows.length) return `<div class="empty">No customers found.</div>`;
    return `<div class="tablewrap"><table><thead><tr><th>Customer</th><th>Phone</th><th>Email</th><th>Category</th><th>Green Points</th><th>Subscription</th><th>Bookings</th><th>Completed</th><th>Missed</th><th>Active Complaints</th><th>Action</th></tr></thead><tbody>${rows.map(u => {
      const ub = db.bookings.filter(b => b.userId === u.id);
      const comp = ub.filter(b => b.status === 'Completed').length;
      const missed = ub.filter(b => b.status === 'Missed Pickup').length;
      const actC = db.complaints.filter(c => c.userId === u.id && c.status !== 'Resolved').length;
      const sub = db.subscriptions.find(s => s.userId === u.id)?.plan || 'No plan';
      const pts = u.points || 0;
      return `<tr data-search="${esc((u.name + ' ' + (u.email || '') + ' ' + (u.phone || '') + ' ' + (u.address || '') + ' ' + (u.area || '') + ' ' + sub).toLowerCase())}">
        <td data-label="Customer"><b>${esc(u.name)}</b><div class="small muted">${esc(u.area || u.id)}</div></td>
        <td data-label="Phone">${esc(u.phone || '—')}</td>
        <td data-label="Email">${esc(u.email || '—')}</td>
        <td data-label="Category">${esc(u.category || 'Household')}</td>
        <td data-label="Green Points"><span class="badge Completed">${pts} pts</span></td>
        <td data-label="Subscription"><span class="badge ${sub !== 'No plan' ? 'Assigned' : ''}">${esc(sub)}</span></td>
        <td data-label="Bookings"><b>${ub.length}</b></td>
        <td data-label="Completed"><span class="badge Completed">${comp}</span></td>
        <td data-label="Missed"><span class="badge ${missed ? 'Missed Pickup' : ''}">${missed}</span></td>
        <td data-label="Active Complaints"><span class="badge ${actC ? 'Submitted' : ''}">${actC}</span></td>
        <td data-label="Action"><button type="button" class="soft" onclick="app.adminCustomerDetail('${esc(u.id)}')">View details</button></td>
      </tr>`;
    }).join('')}</tbody></table></div>`;
  }

  function adminCustomerDetail(userId) {
    const u = db.users.find(x => x.id === userId && x.role === 'customer');
    if (!u) return;
    const ub = db.bookings.filter(b => b.userId === u.id).slice().reverse();
    const uc = db.complaints.filter(c => c.userId === u.id).slice().reverse();
    const ur = (db.rewards || []).filter(r => r.userId === u.id).slice().reverse();
    const sub = db.subscriptions.find(s => s.userId === u.id);
    const activeB = ub.filter(b => ['Pending', 'Assigned', 'Pickup In Progress'].includes(b.status)).length;
    const completedB = ub.filter(b => b.status === 'Completed').length;
    const missedB = ub.filter(b => b.status === 'Missed Pickup').length;
    const cancelledB = ub.filter(b => b.status === 'Cancelled').length;
    const activeC = uc.filter(c => c.status !== 'Resolved').length;
    const pts = u.points || 0;

    modal(`<h2>${esc(u.name)}</h2>
      <p class="small muted" style="margin:0 0 14px">Customer ID: <b>${esc(u.id)}</b> · ${esc(u.category || 'Household')}</p>
      <div class="cust-detail-grid">
        <div><span class="small muted">Phone</span><b>${esc(u.phone || '—')}</b></div>
        <div><span class="small muted">Email</span><b style="overflow-wrap:anywhere">${esc(u.email || '—')}</b></div>
        <div><span class="small muted">Area / Locality</span><b>${esc(u.area || '—')}</b></div>
        <div><span class="small muted">Subscription Plan</span><b>${esc(sub?.plan || 'No active plan')}${sub?.created ? ` (${esc(sub.created)})` : ''}</b></div>
        <div class="full"><span class="small muted">Residential Address</span><b>${esc(u.address || '—')}</b></div>
      </div>
      <div class="stats" style="margin:16px 0">
        <div class="stat"><div class="num">${pts}</div><div class="label">Green Points</div></div>
        <div class="stat"><div class="num">${ub.length}</div><div class="label">Total Bookings</div></div>
        <div class="stat"><div class="num">${activeB}</div><div class="label">Active</div></div>
        <div class="stat"><div class="num">${completedB}</div><div class="label">Completed</div></div>
        <div class="stat"><div class="num">${missedB}</div><div class="label">Missed</div></div>
        <div class="stat"><div class="num">${cancelledB}</div><div class="label">Cancelled</div></div>
        <div class="stat"><div class="num">${activeC}</div><div class="label">Active Complaints</div></div>
      </div>
      <h3 style="margin:16px 0 8px;color:var(--forest)">Green Points Activity (${ur.length})</h3>
      ${ur.length
        ? ur.map(r => `<div class="cust-mini-row"><span><b>+${r.points} pts</b> · ${esc(r.type)}${r.bookingId ? ` (${esc(r.bookingId)})` : ''}</span><span class="small muted">${esc(r.date)}</span></div>`).join('')
        : `<p class="small muted" style="margin:0">No points activity recorded yet (current balance: ${pts} pts).</p>`}
      <h3 style="margin:18px 0 8px;color:var(--forest)">Bookings (${ub.length})</h3>
      ${ub.length
        ? ub.map(b => `<div class="cust-mini-row">
            <div style="min-width:0">
              <b>${esc(b.id)}</b> · ${badge(b.status)}
              <div class="small muted">${esc(b.date)} · ${esc(b.slot)} · ${esc(b.waste)} · ${esc(b.collectorName || 'Unassigned')}</div>
            </div>
            <button type="button" class="soft" style="padding:6px 10px;min-height:32px;font-size:12px" onclick="app.openFromCustomer('booking','${esc(b.id)}')">Manage</button>
          </div>`).join('')
        : `<p class="small muted" style="margin:0">No bookings yet.</p>`}
      <h3 style="margin:18px 0 8px;color:var(--forest)">Complaints (${uc.length})</h3>
      ${uc.length
        ? uc.map(c => `<div class="cust-mini-row">
            <div style="min-width:0">
              <b>${esc(c.id)}</b> · ${badge(c.status)}
              <div class="small muted">${esc(c.category)} — ${esc(c.description)}</div>
            </div>
            <button type="button" class="soft" style="padding:6px 10px;min-height:32px;font-size:12px" onclick="app.openFromCustomer('complaint','${esc(c.id)}')">Manage</button>
          </div>`).join('')
        : `<p class="small muted" style="margin:0">No complaints submitted.</p>`}`);
  }

  function openFromCustomer(kind, id) {
    document.querySelectorAll('.modalbg').forEach(m => m.remove());
    if (kind === 'booking') adminDetail(id);
    if (kind === 'complaint') manageComplaint(id);
  }

  function adminPage(page) {
    let b = db.bookings,
      c = db.complaints,
      users = db.users.filter(u => u.role === 'customer'),
      activec = c.filter(x => x.status !== 'Resolved').length,
      missedCount = b.filter(x => x.status === 'Missed Pickup').length,
      pendingCount = b.filter(x => x.status === 'Pending').length,
      assignedCount = b.filter(x => x.status === 'Assigned').length,
      progressCount = b.filter(x => x.status === 'Pickup In Progress').length,
      completedCount = b.filter(x => x.status === 'Completed').length,
      cancelledCount = b.filter(x => x.status === 'Cancelled').length;
    let content;
    if (page === 'admin') {
      const overviewCards = [
        { label: 'Customers', count: users.length, tone: 'teal', action: `app.openAdminView('admincustomers')` },
        { label: 'Total Bookings', count: b.length, tone: 'indigo', action: `app.openAdminView('adminbookings','')` },
        { label: 'Pending', count: pendingCount, tone: 'amber', action: `app.openAdminView('adminbookings','Pending')` },
        { label: 'Assigned', count: assignedCount, tone: 'sky', action: `app.openAdminView('adminbookings','Assigned')` },
        { label: 'In Progress', count: progressCount, tone: 'teal', action: `app.openAdminView('adminbookings','Pickup In Progress')` },
        { label: 'Completed', count: completedCount, tone: 'emerald', action: `app.openAdminView('adminbookings','Completed')` },
        { label: 'Missed Pickup', count: missedCount, tone: 'danger', action: `app.openAdminView('adminbookings','Missed Pickup')` },
        { label: 'Cancelled', count: cancelledCount, tone: 'muted', action: `app.openAdminView('adminbookings','Cancelled')` },
        { label: 'Active Complaints', count: activec, tone: 'danger', action: `app.openAdminView('admincomplaints','Active')` }
      ];
      content = `<div class="dashhead">
          <div>
            <h1>Admin overview</h1>
            <p class="small muted" style="margin:4px 0 0">Click any card or status bar below to open its separate filtered view.</p>
          </div>
          <button class="soft" onclick="app.page('admindemo')">Demo data tools</button>
        </div>
        <div class="stats stats-clickable">
          ${overviewCards.map(card => `<button type="button" class="stat stat-btn tone-${card.tone}" onclick="${card.action}">
            <div class="num">${card.count}</div>
            <div class="label">${card.label}</div>
            <span class="stat-open">View →</span>
          </button>`).join('')}
        </div>
        <div class="panel">
          <div class="between" style="margin-bottom:8px">
            <h3 style="margin:0;color:var(--forest)">Booking status distribution</h3>
            <span class="small muted">Click a status to inspect records</span>
          </div>
          ${BOOKING_STATUSES.map(s => {
            let n = b.filter(x => x.status === s).length;
            return `<button type="button" class="dist-row dist-btn" onclick="app.openAdminView('adminbookings','${s}')">
              <span class="dist-label">${s} (${n})</span>
              <span class="chartbar"><span style="width:${b.length ? Math.round(n / b.length * 100) : 0}%"></span></span>
            </button>`;
          }).join('')}
        </div>
        <div class="between" style="margin:22px 0 12px">
          <h2 style="margin:0">Recent bookings</h2>
          <button type="button" class="outline" onclick="app.openAdminView('adminbookings','')">View all bookings →</button>
        </div>
        ${adminBookingTable(b.slice(-5).reverse())}`;
    } else if (page === 'adminbookings') {
      const bf = state.adminBookingFilter || '';
      const filteredBookings = bf ? b.filter(x => x.status === bf) : b;
      const heading = bf ? `${bf} Bookings (${filteredBookings.length})` : `All Bookings (${b.length})`;
      content = `<div class="dashhead">
          <div>
            <h1>${esc(heading)}</h1>
            <p class="small muted" style="margin:4px 0 0">${bf ? `Showing only bookings marked as ${esc(bf)}.` : 'Manage and filter all customer pickup bookings.'}</p>
          </div>
          <button type="button" class="outline" onclick="app.page('admin')">← Back to Overview</button>
        </div>
        <div class="admin-filter-pills">
          <button type="button" class="filter-pill ${!bf ? 'active' : ''}" onclick="app.openAdminView('adminbookings','')">All (${b.length})</button>
          ${BOOKING_STATUSES.map(s => `<button type="button" class="filter-pill ${bf === s ? 'active' : ''}" onclick="app.openAdminView('adminbookings','${s}')">${s} (${b.filter(x => x.status === s).length})</button>`).join('')}
        </div>
        <div class="filter-bar">
          <input id="adminSearch" placeholder="Search ID, customer, address">
          <select id="adminFilter" class="statusselect">
            <option value="" ${!bf ? 'selected' : ''}>All statuses</option>
            ${BOOKING_STATUSES.map(s => `<option ${bf === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
          <input id="adminDate" type="date" class="statusselect">
        </div>
        <div id="adminTable" style="margin-top:15px">${adminBookingTable(filteredBookings.slice().reverse())}</div>`;
    } else if (page === 'admincustomers') {
      content = `<div class="dashhead">
          <div>
            <h1>Customers (${users.length})</h1>
            <p class="small muted" style="margin:4px 0 0">Registered customer accounts with booking and complaint counts.</p>
          </div>
          <button type="button" class="outline" onclick="app.page('admin')">← Back to Overview</button>
        </div>
        <div class="filter-bar" style="margin-bottom:15px">
          <input id="customerSearch" placeholder="Search name, phone, email, or address">
        </div>
        <div id="customerTable">${adminCustomerTable(users)}</div>`;
    } else if (page === 'admincomplaints') {
      const cf = state.adminComplaintFilter || '';
      const filteredComplaints = cf === 'Active'
        ? c.filter(x => x.status !== 'Resolved')
        : cf
          ? c.filter(x => x.status === cf)
          : c;
      const heading = cf === 'Active'
        ? `Active Complaints (${filteredComplaints.length})`
        : cf
          ? `${cf} Complaints (${filteredComplaints.length})`
          : `All Complaints (${c.length})`;
      content = `<div class="dashhead">
          <div>
            <h1>${esc(heading)}</h1>
            <p class="small muted" style="margin:4px 0 0">${cf === 'Active' ? 'Submitted and under-review complaints awaiting resolution.' : 'Track and resolve customer complaints.'}</p>
          </div>
          <button type="button" class="outline" onclick="app.page('admin')">← Back to Overview</button>
        </div>
        <div class="admin-filter-pills">
          <button type="button" class="filter-pill ${!cf ? 'active' : ''}" onclick="app.openAdminView('admincomplaints','')">All (${c.length})</button>
          <button type="button" class="filter-pill ${cf === 'Active' ? 'active' : ''}" onclick="app.openAdminView('admincomplaints','Active')">Active (${activec})</button>
          ${['Submitted', 'Under Review', 'Resolved'].map(s => `<button type="button" class="filter-pill ${cf === s ? 'active' : ''}" onclick="app.openAdminView('admincomplaints','${s}')">${s} (${c.filter(x => x.status === s).length})</button>`).join('')}
        </div>
        <div class="filter-bar">
          <input id="complaintSearch" placeholder="Search complaints">
          <select id="complaintFilter" class="statusselect">
            <option value="" ${!cf ? 'selected' : ''}>All statuses</option>
            <option value="Active" ${cf === 'Active' ? 'selected' : ''}>Active (Unresolved)</option>
            ${['Submitted', 'Under Review', 'Resolved'].map(s => `<option ${cf === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div id="complaintTable" style="margin-top:15px">${complaintTable(filteredComplaints.slice().reverse())}</div>`;
    } else content = adminDemo();
    return dashShell(adminNav, page, content);
  }

  function adminBookingTable(rows) {
    if (!rows.length) return `<div class="empty">No bookings found.</div>`;
    return `<div class="tablewrap"><table><thead><tr><th>ID</th><th>Customer</th><th>Phone</th><th>Address</th><th>Waste</th><th>Date / time</th><th>Type</th><th>Collector</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows.map(b => `<tr data-status="${esc(b.status)}" data-date="${esc(b.date)}" data-search="${esc((b.id + ' ' + b.name + ' ' + b.address).toLowerCase())}"><td data-label="ID"><b>${esc(b.id)}</b></td><td data-label="Customer">${esc(b.name)}</td><td data-label="Phone">${esc(b.phone)}</td><td data-label="Address">${esc(b.address)}</td><td data-label="Waste">${esc(b.waste)}</td><td data-label="Date / time">${esc(b.date)}<br>${esc(b.slot)}</td><td data-label="Type">${esc(b.type)}</td><td data-label="Collector">${esc(b.collectorName || '—')}</td><td data-label="Status">${badge(b.status)}</td><td data-label="Action"><button class="soft" onclick="app.adminDetail('${b.id}')">Manage</button></td></tr>`).join('')}</tbody></table></div>`;
  }

  function adminDetail(id) {
    let b = db.bookings.find(x => x.id === id);
    if (!b) return;
    modal(`<h2>Manage booking ${esc(b.id)}</h2><p>${esc(b.name)} · ${esc(b.phone)}</p><p>${esc(b.address)} · ${esc(b.date)} · ${esc(b.slot)}</p><div class="field"><label>Assign collector</label><select id="assignSelect"><option value="">Unassigned</option>${db.collectors.map(c => `<option value="${c.id}" ${b.collectorId === c.id ? 'selected' : ''}>${esc(c.name)} (${c.id} · ${esc(c.email)})</option>`).join('')}</select></div><div class="field"><label>Status</label><select id="statusSelect">${['Pending', 'Assigned', 'Pickup In Progress', 'Completed', 'Cancelled', 'Missed Pickup'].map(s => `<option ${b.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div><div class="field"><label>Admin notes</label><textarea id="adminNotes">${esc(b.adminNotes || '')}</textarea></div><button class="primary" onclick="app.saveAdminBooking('${b.id}')">Save changes</button><h3>History</h3>${(b.history || []).map(h => `<p class="small">${esc(h.status)} · ${esc(h.time)}</p>`).join('')}`);
  }

  function complaintTable(rows) {
    if (!rows.length) return `<div class="empty">No complaints.</div>`;
    return `<div class="tablewrap"><table><thead><tr><th>ID</th><th>Customer</th><th>Category</th><th>Booking</th><th>Complaint</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows.map(c => `<tr data-status="${esc(c.status)}" data-search="${esc((c.id + ' ' + c.category + ' ' + c.description).toLowerCase())}"><td data-label="ID"><b>${esc(c.id)}</b></td><td data-label="Customer">${esc(db.users.find(u => u.id === c.userId)?.name || '')}</td><td data-label="Category">${esc(c.category)}</td><td data-label="Booking">${esc(c.booking || '—')}</td><td data-label="Complaint">${esc(c.description)}</td><td data-label="Status">${badge(c.status)}</td><td data-label="Action"><button class="soft" onclick="app.manageComplaint('${c.id}')">Manage</button></td></tr>`).join('')}</tbody></table></div>`;
  }

  function manageComplaint(id) {
    let c = db.complaints.find(x => x.id === id);
    modal(`<h2>Complaint ${esc(id)}</h2><p>${esc(c.category)} · ${esc(c.description)}</p><div class="field"><label>Responsible person</label><input id="complaintAssignee" value="${esc(c.assignee || '')}"></div><div class="field"><label>Status</label><select id="complaintStatus">${['Submitted', 'Under Review', 'Resolved'].map(s => `<option ${c.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div><div class="field"><label>Resolution notes</label><textarea id="complaintResolution">${esc(c.resolution || '')}</textarea></div><button class="primary" onclick="app.saveComplaint('${id}')">Save complaint</button>`);
  }

  function adminDemo() {
    return `<h1>Demo Data Management</h1><div class="cards"><div class="card"><h3>Load sample data</h3><p>Generate sample customers, bookings, collectors and complaints for a pitch demo. Clearly labelled demo records.</p><button class="primary" onclick="app.sampleData()">Load Sample Data</button></div><div class="card"><h3>Reset demo database</h3><p>Reset LocalStorage demo collections to initial demo accounts and empty records.</p><button class="danger" onclick="app.reset()">Reset Demo Data</button></div></div><div class="notice" style="margin-top:18px">All records are stored in this browser's LocalStorage. Do not use real customer data.</div>`;
  }

  function collectorSwitcherHtml(activeCid) {
    return `<div class="panel collector-switcher">
      <div class="between" style="margin-bottom:10px">
        <div>
          <strong style="color:var(--forest);font-size:14px">Demo Collector Accounts</strong>
          <p class="small muted" style="margin:2px 0 0">Switch between all 3 collectors to see who has pickups assigned.</p>
        </div>
      </div>
      <div class="collector-demo-list">
        ${COLS.map(c => {
          const st = collectorStats(c.id);
          const isCurrent = c.id === activeCid;
          return `<button type="button" class="collector-switch-btn ${isCurrent ? 'active' : ''}" onclick="app.quickCollector('${c.id}')">
            <div style="text-align:left;min-width:0">
              <b>${esc(c.name)}</b> <span class="small">(${esc(c.id)})</span>
              <div class="small muted" style="overflow-wrap:anywhere">${esc(c.email)}</div>
            </div>
            <span class="badge ${st.active ? 'Assigned' : ''}">${st.total} assigned</span>
          </button>`;
        }).join('')}
      </div>
    </div>`;
  }

  function setCollectorFilter(filter) {
    state.collectorFilter = filter || 'all';
    state.page = 'collector';
    render();
  }

  function collectorPage(page = 'collector') {
    let u = current(),
      cid = u.collectorId || 'COL-001',
      my = db.bookings.filter(b => b.collectorId === cid),
      todayStr = today(),
      isDone = s => ['Completed', 'Cancelled', 'Missed Pickup'].includes(s),
      todayList = my.filter(b => b.date === todayStr && !isDone(b.status)),
      upcomingList = my.filter(b => b.date > todayStr && !isDone(b.status)),
      completedList = my.filter(b => b.status === 'Completed'),
      missedList = my.filter(b => b.status === 'Missed Pickup');
    let body = '';
    if (page === 'collectorprofile') {
      const st = collectorStats(cid);
      body = `<div class="dashhead"><div><h1>Collector Profile</h1><p class="muted" style="margin:6px 0 0">${esc(u.name)} · ${esc(cid)}</p></div></div>
        <div class="panel" style="margin-bottom:18px">
          <div class="cards">
            <div><span class="small muted">Full Name</span><p style="margin:4px 0 0"><b>${esc(u.name)}</b></p></div>
            <div><span class="small muted">Collector ID</span><p style="margin:4px 0 0"><b>${esc(cid)}</b></p></div>
            <div><span class="small muted">Demo Email</span><p style="margin:4px 0 0"><b>${esc(u.email)}</b></p></div>
            <div><span class="small muted">Phone</span><p style="margin:4px 0 0"><b>${esc(u.phone || '—')}</b></p></div>
          </div>
          <div class="stats stats-clickable" style="margin-top:18px;margin-bottom:0">
            <button type="button" class="stat stat-btn tone-indigo" onclick="app.setCollectorFilter('all')"><div class="num">${st.total}</div><div class="label">Total assigned</div><span class="stat-open">View →</span></button>
            <button type="button" class="stat stat-btn tone-teal" onclick="app.setCollectorFilter('today')"><div class="num">${todayList.length}</div><div class="label">Today's assigned</div><span class="stat-open">View →</span></button>
            <button type="button" class="stat stat-btn tone-emerald" onclick="app.setCollectorFilter('completed')"><div class="num">${st.completed}</div><div class="label">Completed</div><span class="stat-open">View →</span></button>
          </div>
        </div>
        ${collectorSwitcherHtml(cid)}`;
    } else {
      const filter = state.collectorFilter || 'all';
      const filterMap = {
        all: { title: 'All Assignments', items: my },
        today: { title: "Today's Assigned Pickups", items: todayList },
        upcoming: { title: 'Upcoming Pickups', items: upcomingList },
        completed: { title: 'Completed Pickups', items: completedList },
        missed: { title: 'Missed Pickups', items: missedList }
      };
      const currentView = filterMap[filter] || filterMap.all;
      const shown = currentView.items.slice().reverse();
      const cards = [
        { key: 'today', label: "Today's assigned pickups", count: todayList.length, tone: 'teal' },
        { key: 'upcoming', label: 'Upcoming pickups', count: upcomingList.length, tone: 'sky' },
        { key: 'completed', label: 'Completed', count: completedList.length, tone: 'emerald' },
        { key: 'missed', label: 'Missed pickups', count: missedList.length, tone: 'danger' }
      ];
      body = `<div class="dashhead">
          <div>
            <h1>Collector Dashboard</h1>
            <p class="muted" style="margin:6px 0 0">${esc(u.name)} · ${esc(cid)} · ${esc(u.email)}</p>
          </div>
        </div>
        ${collectorSwitcherHtml(cid)}
        <div class="stats stats-clickable" style="margin-top:18px">
          ${cards.map(c => `<button type="button" class="stat stat-btn tone-${c.tone} ${filter === c.key ? 'active-filter' : ''}" onclick="app.setCollectorFilter('${c.key}')">
            <div class="num">${c.count}</div>
            <div class="label">${c.label}</div>
            <span class="stat-open">${filter === c.key ? 'Showing ✓' : 'View →'}</span>
          </button>`).join('')}
        </div>
        <div class="between" style="margin-bottom:12px">
          <h2 style="margin:0">${esc(currentView.title)} (${shown.length})</h2>
          ${filter !== 'all' ? `<button type="button" class="outline" onclick="app.setCollectorFilter('all')">Show all (${my.length})</button>` : ''}
        </div>
        <div class="admin-filter-pills">
          <button type="button" class="filter-pill ${filter === 'all' ? 'active' : ''}" onclick="app.setCollectorFilter('all')">All (${my.length})</button>
          <button type="button" class="filter-pill ${filter === 'today' ? 'active' : ''}" onclick="app.setCollectorFilter('today')">Today (${todayList.length})</button>
          <button type="button" class="filter-pill ${filter === 'upcoming' ? 'active' : ''}" onclick="app.setCollectorFilter('upcoming')">Upcoming (${upcomingList.length})</button>
          <button type="button" class="filter-pill ${filter === 'completed' ? 'active' : ''}" onclick="app.setCollectorFilter('completed')">Completed (${completedList.length})</button>
          <button type="button" class="filter-pill ${filter === 'missed' ? 'active' : ''}" onclick="app.setCollectorFilter('missed')">Missed (${missedList.length})</button>
        </div>
        <div class="filter-bar" style="margin-bottom:16px">
          <input id="collectorSearch" placeholder="Search booking ID, customer name, or address">
        </div>
        <div id="collectorCards" class="collector-grid">
          ${shown.length ? shown.map(b => collectorCard(b)).join('') : `<div class="empty panel" style="grid-column:1/-1">No ${filter === 'all' ? 'pickups assigned to ' + esc(u.name) + ' (' + esc(cid) + ')' : esc(currentView.title.toLowerCase())} yet.</div>`}
        </div>`;
    }
    return dashShell([['collector', '▦ My pickups'], ['collectorprofile', '♙ Collector profile']], page, body);
  }

  function collectorCard(b) {
    const hasNotes = Boolean((b.collectorNotes || '').trim());
    return `<div class="card collector-card" data-search="${esc((b.id + ' ' + b.name + ' ' + b.address + ' ' + b.waste).toLowerCase())}">
      <div class="between" style="margin-bottom:8px">
        <b style="color:var(--forest)">${esc(b.id)}</b>
        ${badge(b.status)}
      </div>
      <div class="collector-meta">
        <div><b>${esc(b.date)}</b> · ${esc(b.slot)}</div>
        <div>👤 ${esc(b.name)} · ${esc(b.phone)}</div>
        <div>📍 ${esc(b.address)}</div>
        <div>♻ ${esc(b.waste)} · ${esc(b.type)}</div>
      </div>
      <div class="row" style="margin-top:12px">
        ${b.status === 'Assigned' ? `<button class="primary" onclick="app.collectorAction('${b.id}','accept')">Accept pickup</button>` : ''}
        ${b.status === 'Assigned' || b.status === 'Pending' ? `<button class="soft" onclick="app.collectorAction('${b.id}','start')">Start pickup</button>` : ''}
        ${b.status === 'Pickup In Progress' ? `<button class="primary" onclick="app.verify('${b.id}')">Complete with OTP</button><button class="danger" onclick="app.collectorAction('${b.id}','missed')">Report missed</button>` : ''}
      </div>
      <details class="notes-toggle" ${hasNotes ? 'open' : ''}>
        <summary>📝 Pickup notes${hasNotes ? ' (saved)' : ' (add optional note)'}</summary>
        <div class="field" style="margin-top:8px;margin-bottom:0">
          <textarea id="notes-${b.id}" placeholder="Notes for this pickup" style="min-height:68px">${esc(b.collectorNotes || '')}</textarea>
          <button type="button" class="outline" style="margin-top:8px;align-self:flex-start" onclick="app.saveCollectorNotes('${b.id}')">Save notes</button>
        </div>
      </details>
    </div>`;
  }

  function verify(id) {
    let b = db.bookings.find(x => x.id === id);
    modal(`<h2>Pickup verification</h2><p>Booking ID: <b>${esc(b.id)}</b></p><p>Customer: ${esc(b.name)}</p><p>Demo OTP: <b>1234</b></p><form id="verifyform"><div class="field"><label>Enter OTP</label><input name="otp" required inputmode="numeric" maxlength="4"></div><label style="display:flex;gap:8px;align-items:center;margin-bottom:12px"><input name="confirm" type="checkbox" required> Waste collected successfully.</label><div class="field"><label>Optional photo upload (preview only)</label><input id="photo" type="file" accept="image/*"></div><div id="preview"></div><div class="field"><label>Pickup notes</label><textarea name="notes">${esc(b.collectorNotes || '')}</textarea></div><button class="primary">Verify and complete</button></form>`);
    $('#photo').onchange = e => {
      let file = e.target.files[0];
      if (file) {
        let r = new FileReader();
        r.onload = () => $('#preview').innerHTML = `<img src="${r.result}" style="max-width:180px;border-radius:10px">`;
        r.readAsDataURL(file);
      }
    };
    $('#verifyform').onsubmit = e => {
      e.preventDefault();
      let f = new FormData(e.target);
      if (f.get('otp') !== '1234') {
        toast('Incorrect demo OTP');
        return;
      }
      if (!f.get('confirm')) return;
      b.status = 'Completed';
      b.collectorNotes = f.get('notes');
      b.history.push({ status: 'Completed', time: dt() });
      const awarded = awardCompletionPoints(b);
      let photo = $('#photo').files[0] ? $('#preview').querySelector('img')?.src || null : null;
      db.verificationRecords.push({ bookingId: b.id, collectorId: b.collectorId, otpResult: 'verified-demo', timestamp: dt(), photo, notes: b.collectorNotes });
      save();
      document.querySelector('.modalbg').remove();
      toast(awarded ? 'Pickup verified and completed (+10 Green Points awarded)' : 'Pickup verified and completed');
      render();
    };
  }

  function sampleData() {
    if (db.bookings.length || db.users.filter(x => x.role === 'customer').length > 1) {
      if (!confirm('Add sample records to existing demo data?')) return;
    }
    let names = ['Priya Sharma', 'Rohan Mehta', 'Ananya Singh', 'Kabir Das', 'Meera Joshi'];
    let sampleUsers = names.map((name, i) => ({ id: 'sample-' + i, name, phone: '981000000' + i, email: `sample${i}@demo.local`, password: 'sample', address: `${10 + i} Green Lane, Demo City`, area: 'Demo City', category: i === 3 ? 'Shop/Small Business' : 'Household', role: 'customer', points: 10 * i }));
    db.users.push(...sampleUsers);
    let statuses = ['Pending', 'Assigned', 'Pickup In Progress', 'Completed', 'Completed', 'Pending', 'Missed Pickup', 'Cancelled'];
    sampleUsers.concat([db.users.find(u => u.id === 'demo-customer')]).slice(0, 6).forEach((u, i) => {
      let status = statuses[i];
      let collector = db.collectors[i % 3];
      let b = {
        id: 'SAMPLE-' + (100 + i),
        userId: u.id,
        name: u.name,
        phone: u.phone,
        address: u.address,
        waste: ['Wet Waste', 'Dry Waste', 'Mixed Household Waste'][i % 3],
        type: i % 2 ? 'On-Demand Extra Pickup' : 'Scheduled Pickup',
        date: i === 0 ? today() : new Date(Date.now() + i * 86400000).toISOString().slice(0, 10),
        slot: ['8 AM – 10 AM', '10 AM – 12 PM', '12 PM – 2 PM', '2 PM – 4 PM', '4 PM – 6 PM'][i % 5],
        instructions: 'Demo record',
        status,
        collectorId: ['Assigned', 'Pickup In Progress', 'Completed'].includes(status) ? collector.id : null,
        collectorName: ['Assigned', 'Pickup In Progress', 'Completed'].includes(status) ? collector.name : null,
        collectorPhone: ['Assigned', 'Pickup In Progress', 'Completed'].includes(status) ? collector.phone : null,
        history: [{ status: 'Pending', time: dt() }],
        adminNotes: 'Sample demo booking'
      };
      if (status !== 'Pending') b.history.push({ status, time: dt() });
      if (status === 'Completed') db.verificationRecords.push({ bookingId: b.id, collectorId: collector.id, otpResult: 'verified-demo', timestamp: dt(), notes: 'Sample completed pickup' });
      db.bookings.push(b);
    });
    db.complaints.push(
      { id: 'SAMPLE-C1', userId: sampleUsers[0].id, category: 'Late Pickup', booking: 'SAMPLE-100', description: 'Sample complaint: pickup delay.', status: 'Under Review', created: dt() },
      { id: 'SAMPLE-C2', userId: sampleUsers[2].id, category: 'Waste Handling', booking: '', description: 'Sample complaint: segregation question.', status: 'Submitted', created: dt() }
    );
    save();
    toast('Sample demo data loaded');
    render();
  }

  function reset() {
    if (!confirm('Reset all prototype data in this browser?')) return;
    db = fresh();
    save();
    toast('Demo data reset');
    render();
  }

  function initEffects() {
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length) {
      if (typeof IntersectionObserver !== 'undefined') {
        const obs = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
        reveals.forEach((el, idx) => {
          el.style.transitionDelay = `${(idx % 4) * 70}ms`;
          obs.observe(el);
        });
      } else {
        reveals.forEach(el => el.classList.add('in'));
      }
    }
    updateScrollUI();
  }

  function updateScrollUI() {
    const bar = $('#scrollProgress');
    const topbar = document.querySelector('.topbar');
    const y = window.scrollY || 0;
    if (topbar) topbar.classList.toggle('scrolled', y > 18);
    if (bar && typeof document.documentElement !== 'undefined') {
      const max = (document.documentElement.scrollHeight || 0) - (window.innerHeight || 0);
      bar.style.width = max > 0 ? `${Math.min(100, Math.max(0, (y / max) * 100))}%` : '0%';
    }
  }

  function render() {
    let u = current();
    if (!u) {
      $('#app').innerHTML = landing();
    } else if (u.role === 'customer') {
      $('#app').innerHTML = customerPage(state.page || 'overview');
    } else if (u.role === 'admin') {
      $('#app').innerHTML = adminPage(state.page || 'admin');
    } else {
      $('#app').innerHTML = collectorPage(state.page || 'collector');
    }
    bind();
    initEffects();
  }

  function bind() {
    let segForm = $('#segSortForm');
    if (segForm) {
      segForm.onsubmit = e => {
        e.preventDefault();
        const val = $('#segInput')?.value || '';
        state.segQuery = val;
        state.segResult = matchWasteItem(val);
        if (state.segResult && !state.segResult.notFound) {
          state.segTab = state.segResult.cat;
        }
        updateSegUI();
      };
    }

    let contactForm = $('#contactForm');
    if (contactForm) {
      contactForm.onsubmit = e => {
        e.preventDefault();
        const f = new FormData(contactForm);
        const name = (f.get('name') || '').trim();
        const feedback = $('#contactFeedback');
        if (feedback) {
          feedback.innerHTML = `<div class="contact-success">Thanks, ${esc(name || 'there')}! Your demo message has been received. Our team would connect with you shortly in the live version.</div>`;
        }
        contactForm.reset();
        toast('Demo message submitted');
      };
    }

    let bf = $('#bookingform');
    if (bf) {
      bf.onsubmit = e => {
        e.preventDefault();
        let f = new FormData(bf),
          u = current(),
          b = { id: uid('MDB'), userId: u.id, name: f.get('name'), phone: f.get('phone'), address: f.get('address'), waste: f.get('waste'), type: f.get('type'), date: f.get('date'), slot: f.get('slot'), instructions: f.get('instructions'), status: 'Pending', collectorId: null, collectorName: null, history: [{ status: 'Pending', time: dt() }] };
        db.bookings.push(b);
        u.address = b.address;
        u.phone = b.phone;
        save();
        toast('Pickup booking confirmed');
        state.page = 'bookings';
        render();
      };
    }

    let cf = $('#complaintform');
    if (cf) {
      cf.onsubmit = e => {
        e.preventDefault();
        let f = new FormData(cf), u = current();
        db.complaints.push({ id: uid('CMP'), userId: u.id, booking: f.get('booking'), category: f.get('category'), description: f.get('description'), status: 'Submitted', created: dt() });
        save();
        toast('Complaint submitted');
        render();
      };
    }

    let pf = $('#profileform');
    if (pf) {
      pf.onsubmit = e => {
        e.preventDefault();
        let f = new FormData(pf), u = current();
        Object.assign(u, { name: f.get('name'), phone: f.get('phone'), address: f.get('address'), area: f.get('area'), category: f.get('category') });
        save();
        toast('Profile updated');
        render();
      };
    }

    let search = $('#bookingSearch'), filter = $('#bookingFilter');
    if (search || filter) {
      let run = () => $('#bookingCards')?.querySelectorAll('.booking').forEach(el => el.classList.toggle('hide', !el.dataset.search.includes((search?.value || '').toLowerCase()) || (filter?.value && el.dataset.status !== filter.value)));
      search?.addEventListener('input', run);
      filter?.addEventListener('change', run);
    }

    let as = $('#adminSearch'), af = $('#adminFilter'), ad = $('#adminDate');
    if (as || af || ad) {
      let run = () => $('#adminTable')?.querySelectorAll('tr[data-search]').forEach(el => el.classList.toggle('hide', !el.dataset.search.includes((as?.value || '').toLowerCase()) || (ad?.value && el.dataset.date !== ad.value)));
      as?.addEventListener('input', run);
      af?.addEventListener('change', () => {
        state.adminBookingFilter = af.value;
        render();
      });
      ad?.addEventListener('change', run);
    }

    let custSearch = $('#customerSearch');
    if (custSearch) {
      custSearch.addEventListener('input', () => {
        const q = custSearch.value.toLowerCase();
        $('#customerTable')?.querySelectorAll('tr[data-search]').forEach(el => el.classList.toggle('hide', !el.dataset.search.includes(q)));
      });
    }

    let colSearch = $('#collectorSearch');
    if (colSearch) {
      colSearch.addEventListener('input', () => {
        const q = colSearch.value.toLowerCase();
        $('#collectorCards')?.querySelectorAll('.collector-card').forEach(el => el.classList.toggle('hide', !el.dataset.search.includes(q)));
      });
    }

    let cs = $('#complaintSearch'), cfilt = $('#complaintFilter');
    if (cs || cfilt) {
      let run = () => $('#complaintTable')?.querySelectorAll('tr[data-search]').forEach(el => el.classList.toggle('hide', !el.dataset.search.includes((cs?.value || '').toLowerCase())));
      cs?.addEventListener('input', run);
      cfilt?.addEventListener('change', () => {
        state.adminComplaintFilter = cfilt.value;
        render();
      });
    }
  }

  function page(p) {
    if (p === 'adminbookings') state.adminBookingFilter = '';
    if (p === 'admincomplaints') state.adminComplaintFilter = '';
    state.page = p;
    state.dashMenuOpen = false;
    render();
    window.scrollTo({ top: 0 });
  }

  function saveAdminBooking(id) {
    let b = db.bookings.find(x => x.id === id),
      collector = db.collectors.find(x => x.id === $('#assignSelect').value),
      status = $('#statusSelect').value;
    if (collector) {
      b.collectorId = collector.id;
      b.collectorName = collector.name;
      b.collectorPhone = collector.phone;
      if (status === 'Pending') status = 'Assigned';
    } else {
      b.collectorId = null;
      b.collectorName = null;
      b.collectorPhone = null;
    }
    if (b.status !== status) b.history.push({ status, time: dt() });
    b.status = status;
    b.adminNotes = $('#adminNotes').value;
    const awarded = status === 'Completed' ? awardCompletionPoints(b) : false;
    save();
    document.querySelector('.modalbg').remove();
    toast(awarded ? 'Booking updated (+10 Green Points awarded)' : 'Booking updated');
    render();
  }

  function saveComplaint(id) {
    let c = db.complaints.find(x => x.id === id);
    c.assignee = $('#complaintAssignee').value;
    c.status = $('#complaintStatus').value;
    c.resolution = $('#complaintResolution').value;
    if (c.status === 'Resolved') c.resolvedAt = dt();
    save();
    document.querySelector('.modalbg').remove();
    toast('Complaint updated');
    render();
  }

  function collectorAction(id, action) {
    let b = db.bookings.find(x => x.id === id);
    if (action === 'accept') {
      b.accepted = true;
      b.history.push({ status: 'Collector Accepted', time: dt() });
      save();
      toast('Pickup accepted');
      render();
      return;
    }
    if (action === 'start') {
      if (b.status !== 'Pickup In Progress') b.history.push({ status: 'Pickup In Progress', time: dt() });
      b.status = 'Pickup In Progress';
      save();
      toast('Pickup started');
      render();
    }
    if (action === 'missed') {
      b.status = 'Missed Pickup';
      b.history.push({ status: 'Missed Pickup', time: dt() });
      save();
      toast('Pickup reported missed');
      render();
    }
  }

  function saveCollectorNotes(id) {
    let b = db.bookings.find(x => x.id === id);
    b.collectorNotes = $(`#notes-${id}`).value;
    save();
    toast('Notes saved');
  }

  function subscribe(plan) {
    let u = current(), s = db.subscriptions.find(x => x.userId === u.id);
    if (s) s.plan = plan;
    else db.subscriptions.push({ userId: u.id, plan, created: dt() });
    save();
    toast(`${plan} demo plan selected`);
    render();
  }

  function cancelSub() {
    db.subscriptions = db.subscriptions.filter(x => x.userId !== current().id);
    save();
    toast('Demo subscription cancelled');
    render();
  }

  function awardCompletionPoints(b) {
    if (!b || b.pointsAwarded) return false;
    const customer = db.users.find(u => u.id === b.userId);
    if (!customer) return false;
    customer.points = (customer.points || 0) + 10;
    b.pointsAwarded = true;
    db.rewards.push({ userId: customer.id, bookingId: b.id, points: 10, type: 'Pickup completed', date: dt() });
    return true;
  }

  window.app = {
    loginScreen,
    demoPanel,
    demoContact,
    scrollToSection,
    toggleNav,
    closeNav,
    toggleDashMenu,
    quick,
    quickCollector,
    logout,
    page,
    openAdminView,
    setCollectorFilter,
    track,
    cancelBooking,
    adminDetail,
    adminCustomerDetail,
    openFromCustomer,
    saveAdminBooking,
    manageComplaint,
    saveComplaint,
    collectorAction,
    verify,
    saveCollectorNotes,
    subscribe,
    cancelSub,
    sampleData,
    reset
  };

  $('#app').addEventListener('click', e => {
    const a = e.target.closest('[data-scroll]');
    if (a) {
      e.preventDefault();
      scrollToSection(a.dataset.scroll);
      return;
    }
    const tab = e.target.closest('[data-seg-tab]');
    if (tab) {
      state.segTab = tab.dataset.segTab;
      updateSegUI();
      return;
    }
    const chip = e.target.closest('[data-seg-item]');
    if (chip) {
      const item = SEG_ITEMS.find(x => x.name === chip.dataset.segItem);
      if (item) {
        state.segQuery = item.name;
        state.segResult = item;
        state.segTab = item.cat;
        const input = $('#segInput');
        if (input) input.value = item.name;
        updateSegUI();
      }
    }
  });

  if (typeof window.addEventListener === 'function') {
    window.addEventListener('scroll', updateScrollUI, { passive: true });
    window.addEventListener('resize', updateScrollUI, { passive: true });
  }

  render();
})();
