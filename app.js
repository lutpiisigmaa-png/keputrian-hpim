(() => {
  const app = document.querySelector('#app');
  const modal = document.querySelector('#modal');
  const modalContent = document.querySelector('#modal-content');

  const esc = (value) =>
    String(value ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));

  const safeUrl = (value) => {
    try {
      const u = new URL(String(value || '').trim());
      return ['https:', 'http:', 'data:'].includes(u.protocol) ? u.href : '';
    } catch {
      return '';
    }
  };

  /* ======================================================
     Inline Floral & Botanical SVG Ornaments (Zero External Deps)
     ====================================================== */
  const SVG = {
    blossom: (size = 28) => `
      <svg width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path d="M20 7c3.6 0 5.5 4.2 3.2 7.2 3.6-1.4 7.8 1.2 6.8 5.2-.9 3.6-5.2 4.1-7.4 2.3 2.3 2.9.9 7.5-2.6 7.5s-4.9-4.6-2.6-7.5c-2.2 1.8-6.5 1.3-7.4-2.3-1-4 3.2-6.6 6.8-5.2C14.5 11.2 16.4 7 20 7Z" fill="currentColor" opacity="0.22"/>
        <path d="M20 9.5c2.6 0 4 3 2.3 5.2 2.6-1 5.6.9 4.9 3.7-.7 2.6-3.7 3-5.3 1.7 1.6 2.1.6 5.4-1.9 5.4s-3.5-3.3-1.9-5.4c-1.6 1.3-4.6.9-5.3-1.7-.7-2.8 2.3-4.7 4.9-3.7-1.7-2.2-.3-5.2 2.3-5.2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="20" cy="18.2" r="2.6" fill="currentColor"/>
      </svg>`,
    cornerSprig: `
      <svg viewBox="0 0 140 140" fill="none" aria-hidden="true">
        <path d="M12 122C22 86 44 54 88 26" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
        <path d="M32 76C18 68 18 52 34 50C40 60 39 70 32 76Z" fill="#7ea385" opacity="0.24"/>
        <path d="M58 50C66 36 82 36 84 52C74 58 64 57 58 50Z" fill="#7ea385" opacity="0.22"/>
        <circle cx="92" cy="24" r="10" fill="currentColor" opacity="0.22"/>
        <circle cx="92" cy="24" r="4" fill="currentColor" opacity="0.65"/>
        <circle cx="48" cy="40" r="7" fill="currentColor" opacity="0.18"/>
        <circle cx="24" cy="96" r="6" fill="currentColor" opacity="0.2"/>
      </svg>`,
    book: `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/>
        <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>
      </svg>`,
    heart: `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 20.5s-7.5-4.6-9.2-9.2C1.5 7.7 4 4.5 7.4 4.5c2 0 3.6 1 4.6 2.5 1-1.5 2.6-2.5 4.6-2.5 3.4 0 5.9 3.2 4.6 6.8-1.7 4.6-9.2 9.2-9.2 9.2Z"/>
      </svg>`,
    sparkle: `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>
      </svg>`,
    mail: `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="3"/>
        <path d="M4 7l8 6 8-6"/>
      </svg>`,
    users: `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="9" cy="8.5" r="3.2"/>
        <path d="M3.5 19c.7-3.2 2.9-5 5.5-5s4.8 1.8 5.5 5"/>
        <circle cx="16.8" cy="9.5" r="2.5"/>
        <path d="M15.5 14.3c2.1.3 4 1.8 4.7 4.7"/>
      </svg>`,
    chevronLeft: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>`,
    chevronRight: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>`,
    envelopeFront: `
      <svg viewBox="0 0 440 150" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 10 L220 105 L440 10 L440 150 L0 150 Z" fill="#fff6f9"/>
        <path d="M0 10 L220 105 L440 10" fill="none" stroke="#f0c5d6" stroke-width="2"/>
        <path d="M0 150 L175 78 M440 150 L265 78" stroke="#f4d4e1" stroke-width="1.5"/>
      </svg>`,
  };

  /* ======================================================
     Default Site Settings & Layout Configuration
     ====================================================== */
  const DEFAULT_SETTINGS = {
    brand_name: 'keputrian hpim.',
    brand_subtitle: 'HIMPUNAN PELAJAR INDONESIA MESIR',
    logo_url: '',
    logo_shape: 'soft',
    layout_config: {
      motion: 'lembut',
      imageRatio: '4 / 3',
      sections: {
        event:   { mode: 'featured', cols: 3, featuredId: '', visible: true },
        group:   { mode: 'grid',     cols: 3, featuredId: '', visible: true },
        winner:  { mode: 'envelope', cols: 3, featuredId: '', visible: true },
        book:    { mode: 'fan',      cols: 3, featuredId: '', visible: true },
        nisa:    { mode: 'fan',      cols: 3, featuredId: '', visible: true },
        speaker: { mode: 'grid',     cols: 3, featuredId: '', visible: true },
        member:  { mode: 'halo',     cols: 3, featuredId: '', visible: true },
      },
    },
  };

  let settings = structuredClone(DEFAULT_SETTINGS);
  let records = [];
  let loading = true;
  let failure = '';
  const deckState = new Map(); // Stores active index for each fan/envelope widget

  function mergeSettings(raw) {
    if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_SETTINGS);
    const merged = structuredClone(DEFAULT_SETTINGS);
    if (typeof raw.brand_name === 'string' && raw.brand_name.trim()) merged.brand_name = raw.brand_name.trim();
    if (typeof raw.brand_subtitle === 'string' && raw.brand_subtitle.trim()) merged.brand_subtitle = raw.brand_subtitle.trim();
    if (typeof raw.logo_url === 'string') merged.logo_url = raw.logo_url.trim();
    if (['soft', 'circle', 'none'].includes(raw.logo_shape)) merged.logo_shape = raw.logo_shape;
    if (raw.layout_config && typeof raw.layout_config === 'object') {
      const lc = raw.layout_config;
      if (['lembut', 'ringan', 'minimal'].includes(lc.motion)) merged.layout_config.motion = lc.motion;
      if (['4 / 3', '1 / 1', '4 / 5', '16 / 10'].includes(lc.imageRatio)) merged.layout_config.imageRatio = lc.imageRatio;
      if (lc.sections && typeof lc.sections === 'object') {
        for (const key of Object.keys(merged.layout_config.sections)) {
          if (lc.sections[key] && typeof lc.sections[key] === 'object') {
            merged.layout_config.sections[key] = {
              ...merged.layout_config.sections[key],
              ...lc.sections[key],
            };
          }
        }
      }
    }
    return merged;
  }

  function loadLocalSettingsCache() {
    try {
      const saved = localStorage.getItem('keputrian_site_settings');
      if (saved) settings = mergeSettings(JSON.parse(saved));
    } catch {
      /* ignore storage errors */
    }
  }

  function formatBrandHtml(name) {
    const clean = String(name || 'keputrian hpim.').trim();
    const parts = clean.split(/\s+/);
    if (parts.length < 2) return esc(clean);
    const last = parts.pop();
    return `${esc(parts.join(' '))} <b>${esc(last)}</b>`;
  }

  function renderLogoHtml(size = 24) {
    const logo = safeUrl(settings.logo_url);
    if (logo) {
      return `<img src="${esc(logo)}" alt="${esc(settings.brand_name)}" referrerpolicy="no-referrer">`;
    }
    return SVG.blossom(size);
  }

  function applyGlobalSettings() {
    document.body.dataset.motion = settings.layout_config.motion || 'lembut';
    document.documentElement.style.setProperty('--card-ratio', settings.layout_config.imageRatio || '4 / 3');

    const shapeClass = `brand-logo shape-${settings.logo_shape || 'soft'}`;
    const headerLogo = document.querySelector('#header-logo');
    const footerLogo = document.querySelector('#footer-logo');
    if (headerLogo) {
      headerLogo.className = shapeClass;
      headerLogo.innerHTML = renderLogoHtml(22);
    }
    if (footerLogo) {
      footerLogo.className = shapeClass;
      footerLogo.innerHTML = renderLogoHtml(22);
    }

    const brandHtml = formatBrandHtml(settings.brand_name);
    const headerName = document.querySelector('#header-brand-name');
    const footerName = document.querySelector('#footer-brand-name');
    const footerOrg = document.querySelector('#footer-org');
    const footerWordmark = document.querySelector('#footer-wordmark');
    const footerCopy = document.querySelector('#footer-copy');
    if (headerName) headerName.innerHTML = brandHtml;
    if (footerName) footerName.innerHTML = brandHtml;
    if (footerOrg) footerOrg.textContent = settings.brand_subtitle;
    if (footerWordmark) footerWordmark.textContent = settings.brand_name;
    if (footerCopy) footerCopy.textContent = `© ${settings.brand_name.replace(/\.$/, '')}`;
  }

  /* ======================================================
     Data Fetching (Preserves Existing Supabase Logic)
     ====================================================== */
  async function load() {
    loadLocalSettingsCache();
    applyGlobalSettings();

    const cfg = window.KEPUTRIAN_CONFIG;
    if (!cfg || !cfg.url || !cfg.key) {
      loading = false;
      failure = 'Konfigurasi Supabase belum tersedia.';
      render();
      return;
    }

    const headers = {
      apikey: cfg.key,
      Authorization: 'Bearer ' + cfg.key,
    };

    const contentReq = fetch(
      `${cfg.url}/rest/v1/content?select=*&published=eq.true&order=sort_order.asc,created_at.desc`,
      { headers }
    );

    const settingsReq = fetch(
      `${cfg.url}/rest/v1/site_settings?id=eq.default&select=*`,
      { headers }
    ).catch(() => null);

    try {
      const [contentRes, settingsRes] = await Promise.all([contentReq, settingsReq]);
      if (!contentRes.ok) throw Error('Periksa koneksi dan tabel Supabase.');
      records = await contentRes.json();

      if (settingsRes && settingsRes.ok) {
        const rows = await settingsRes.json();
        if (Array.isArray(rows) && rows[0]) {
          settings = mergeSettings(rows[0]);
          try {
            localStorage.setItem('keputrian_site_settings', JSON.stringify(settings));
          } catch {
            /* ignore */
          }
          applyGlobalSettings();
        }
      }
    } catch (e) {
      failure = e.message || 'Gagal memuat konten.';
    }

    loading = false;
    render();
  }

  const itemsOf = (type) =>
    records
      .filter((r) => r.type === type)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

  function getSectionCfg(type) {
    return (
      settings.layout_config.sections[type] || {
        mode: 'grid',
        cols: 3,
        featuredId: '',
        visible: true,
      }
    );
  }

  /* ======================================================
     Resilient Image Helper (Zero-Broken-Image Policy)
     ====================================================== */
  function floralPlaceholder(label = 'Keputrian HPIM') {
    return `<div class="floral-placeholder">${SVG.blossom(34)}<span>${esc(label)}</span></div>`;
  }

  function renderImg(url, alt, extra = '') {
    const clean = safeUrl(url);
    if (!clean) return floralPlaceholder(alt || 'Keputrian HPIM');
    return `<img src="${esc(clean)}" alt="${esc(alt || '')}" loading="lazy" referrerpolicy="no-referrer" data-fallback-title="${esc(alt || 'Keputrian HPIM')}" ${extra}>`;
  }

  // Capture image load errors globally and swap gracefully to botanical fallback
  document.addEventListener(
    'error',
    (e) => {
      const img = e.target;
      if (img && img.tagName === 'IMG' && !img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = '1';
        const wrap = document.createElement('div');
        wrap.innerHTML = floralPlaceholder(img.dataset.fallbackTitle || img.alt || 'Keputrian HPIM');
        img.replaceWith(wrap.firstElementChild);
      }
    },
    true
  );

  function emptyState(text) {
    const heading = loading ? 'Sebentar, ya…' : failure ? 'Belum bisa memuat konten' : text;
    const sub = loading
      ? 'Sedang merangkai cerita dan bunga untukmu.'
      : failure
        ? esc(failure)
        : 'Cerita baru sedang disiapkan dengan hangat. Sampai jumpa lagi di sini!';
    return `<div class="empty-state">${SVG.blossom(32)}<strong>${heading}</strong><span>${sub}</span></div>`;
  }

  /* ======================================================
     Shared Visual Modules (Reference-Matched Motion Sections)
     ====================================================== */

  // 1. Connected Hero Hub (Ref 0:00 & 0:18)
  function renderHeroHub({ kicker, titleHtml, subtitle, ctaHref, ctaLabel, secondaryHref, secondaryLabel, compact = false, iconSvg = null }) {
    const photoPool = [
      ...itemsOf('event'),
      ...itemsOf('nisa'),
      ...itemsOf('member'),
      ...itemsOf('speaker'),
      ...itemsOf('book'),
    ].filter((r) => safeUrl(r.image_url));

    const leftPhoto = photoPool[0];
    const rightPhoto = photoPool[1] || photoPool[0];
    const hasLogo = Boolean(safeUrl(settings.logo_url));

    const coreInner = hasLogo
      ? `<img src="${esc(safeUrl(settings.logo_url))}" alt="${esc(settings.brand_name)}" referrerpolicy="no-referrer">`
      : iconSvg || SVG.blossom(46);

    return `
      <section class="stage-wrap">
        <div class="hero-hub ${compact ? 'hero-hub--compact' : ''}" data-scroll-hub>
          <div class="floral-corner floral-corner--tl">${SVG.cornerSprig}</div>
          <div class="floral-corner floral-corner--tr">${SVG.cornerSprig}</div>

          <div class="hub-diagram ${compact ? 'hub-diagram--compact' : ''}">
            <svg class="hub-lines" viewBox="0 0 780 210" preserveAspectRatio="none" aria-hidden="true">
              <path d="M 390 105 C 295 105, 250 112, 96 112" />
              <path d="M 390 105 C 310 92, 260 52, 190 52" />
              <path d="M 390 105 C 315 126, 278 164, 212 164" />
              <path d="M 390 105 C 470 92, 520 52, 590 52" />
              <path d="M 390 105 C 485 105, 530 96, 684 96" />
              <path d="M 390 105 C 465 128, 515 166, 610 166" />
            </svg>

            <div class="hub-node hub-node--photo n1" aria-hidden="true">
              ${leftPhoto ? renderImg(leftPhoto.image_url, leftPhoto.title) : floralPlaceholder('Cerita')}
            </div>
            <div class="hub-node hub-node--tile hub-node--cream n2" aria-hidden="true">${SVG.sparkle}</div>
            <div class="hub-node hub-node--tile hub-node--blush n3" aria-hidden="true">${SVG.book}</div>

            <div class="hub-core ${hasLogo ? 'hub-core--logo' : ''}">
              ${coreInner}
            </div>

            <div class="hub-node hub-node--tile hub-node--peach n4" aria-hidden="true">${SVG.heart}</div>
            <div class="hub-node hub-node--photo n5" aria-hidden="true">
              ${rightPhoto ? renderImg(rightPhoto.image_url, rightPhoto.title) : floralPlaceholder('Karya')}
            </div>
            <div class="hub-node hub-node--tile hub-node--sage n6" aria-hidden="true">${SVG.mail}</div>
          </div>

          <div class="kicker">${SVG.blossom(16)} <span>${esc(kicker)}</span></div>
          <h1 class="display-title">${titleHtml}</h1>
          <p class="lead">${esc(subtitle)}</p>

          ${ctaHref || secondaryHref ? `
            <div class="hero-actions">
              ${ctaHref ? `<a class="btn" href="${esc(ctaHref)}">${esc(ctaLabel)}</a>` : ''}
              ${secondaryHref ? `<a class="btn btn-soft" href="${esc(secondaryHref)}">${esc(secondaryLabel)}</a>` : ''}
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  // 2. Floating Portrait Halo (Ref 0:01-0:03)
  function renderPortraitHalo({ id = '', kicker, titleHtml, subtitle, ctaHref, ctaLabel, list }) {
    const pool = list.length
      ? list
      : [
          { id: '', title: 'Pengurus Keputrian', subtitle: 'Merawat ruang hangat' },
          { id: '', title: 'Nisa Corner', subtitle: 'Berbagi cerita & ide' },
          { id: '', title: 'Sowan Inspirasi', subtitle: 'Belajar dari langkah' },
          { id: '', title: 'Book Party', subtitle: 'Membaca bersama' },
          { id: '', title: 'Karya & Literasi', subtitle: 'Bertumbuh bersama' },
          { id: '', title: 'Keluarga HPIM', subtitle: 'Dari Mesir dengan hangat' },
          { id: '', title: 'Apresiasi', subtitle: 'Merayakan setiap usaha' },
          { id: '', title: 'Sahabat Cerita', subtitle: 'Melangkah bersama' },
        ];

    const pick = (idx) => pool[idx % pool.length];
    const haloCard = (item) => {
      const attrs = item.id ? `data-detail="${esc(item.id)}"` : '';
      const tag = item.id ? 'button type="button"' : 'div';
      const closeTag = item.id ? 'button' : 'div';
      return `
        <${tag} class="halo-card" ${attrs} aria-label="${esc(item.title)}">
          ${renderImg(item.image_url, item.title)}
          <div class="halo-card-cap">
            ${esc(item.title)}
            ${item.subtitle ? `<small>${esc(item.subtitle)}</small>` : ''}
          </div>
        </${closeTag}>
      `;
    };

    return `
      <section class="stage-wrap" ${id ? `id="${esc(id)}"` : ''}>
        <div class="halo-section" data-scroll-halo data-reveal>
          <div class="halo-grid">
            <div class="halo-col">
              <div class="halo-stack halo-stack--up">
                ${haloCard(pick(0))}
                ${haloCard(pick(2))}
              </div>
              <div class="halo-stack halo-stack--down">
                ${haloCard(pick(1))}
                ${haloCard(pick(3))}
              </div>
            </div>

            <div class="halo-center">
              <div class="center-emblem">${SVG.users}</div>
              <div class="kicker">${SVG.blossom(15)} <span>${esc(kicker)}</span></div>
              <h2 class="section-title">${titleHtml}</h2>
              <p class="lead">${esc(subtitle)}</p>
              ${ctaHref ? `<div class="hero-actions"><a class="btn" href="${esc(ctaHref)}">${esc(ctaLabel)}</a></div>` : ''}
            </div>

            <div class="halo-col">
              <div class="halo-stack halo-stack--down">
                ${haloCard(pick(4))}
                ${haloCard(pick(6))}
              </div>
              <div class="halo-stack halo-stack--up">
                ${haloCard(pick(5))}
                ${haloCard(pick(7))}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // 3. Asymmetric Soft Bento Grid (Ref 0:04-0:06)
  function renderHomeBento() {
    const nisaList = itemsOf('nisa');
    const speakerList = itemsOf('speaker');
    const topicList = itemsOf('topic');
    const bookList = [...itemsOf('event'), ...itemsOf('book')];
    const memberList = itemsOf('member');

    const polaroids = (arr, fallbackLabels) => {
      const source = arr.length >= 3
        ? arr.slice(0, 3)
        : [0, 1, 2].map((i) => arr[i] || { title: fallbackLabels[i], image_url: '' });
      return `
        <div class="mini-stack" aria-hidden="true">
          ${source.map((item) => `<div class="mini-polaroid">${renderImg(item.image_url, item.title)}</div>`).join('')}
        </div>
      `;
    };

    const ribbonItems = [
      ...speakerList.map((s) => s.title),
      ...topicList.map((t) => t.title),
      'Cerita Perjalanan',
      'Refleksi & Hikmah',
      'Ruang Belajar',
      'Inspirasi Perempuan',
      'Langkah Kecil Bermakna',
    ].slice(0, 8);

    const ribbonRow = (list) =>
      [...list, ...list]
        .map((txt) => `<span class="ribbon-chip"><span>✿</span> ${esc(txt)}</span>`)
        .join('');

    const orbitPool = memberList.length
      ? memberList.slice(0, 6)
      : ['K', 'E', 'P', 'U', 'T', 'R'].map((ch) => ({ title: ch, image_url: '' }));

    return `
      <section class="stage-wrap" id="program">
        <div class="bento-section" data-reveal>
          <div class="section-header-center">
            <div class="kicker">${SVG.blossom(16)} <span>Ruang Cerita &amp; Program</span></div>
            <h2 class="section-title">Ada banyak hal hangat untuk <em>dibagikan.</em></h2>
            <p class="lead">Setiap ruang dirancang agar kita bisa saling mendengar, bertukar bacaan, dan bertumbuh bersama.</p>
          </div>

          <div class="bento-grid">
            <a class="bento-card" href="#nisa" data-reveal data-stagger style="--stagger-i:0">
              <div class="bento-visual">
                ${polaroids(nisaList, ['Cerita Harian', 'Inspirasi', 'Catatan Kecil'])}
              </div>
              <div class="bento-copy">
                <div class="meta-line"><span>Nisa Corner</span><span class="sep">·</span><span>${nisaList.length || 0} cerita</span></div>
                <h3>Nisa Corner</h3>
                <p>Potongan cerita, ide segar, dan inspirasi sehari-hari yang kami kumpulkan dengan hangat untukmu.</p>
                <span class="bento-cta">Jelajahi Nisa Corner →</span>
              </div>
            </a>

            <a class="bento-card" href="#sowan" data-reveal data-stagger style="--stagger-i:1">
              <div class="bento-visual">
                <div class="ribbon-stage" aria-hidden="true">
                  <div class="ribbon-track">${ribbonRow(ribbonItems)}</div>
                  <div class="ribbon-track ribbon-track--rev">${ribbonRow([...ribbonItems].reverse())}</div>
                </div>
              </div>
              <div class="bento-copy">
                <div class="meta-line"><span>Sowan Inspirasi</span><span class="sep">·</span><span>${speakerList.length || 0} narasumber</span></div>
                <h3>Sowan Inspirasi</h3>
                <p>Mendengar perjalanan dan memetik pelajaran dari langkah mereka yang lebih dulu menapaki jalan.</p>
                <span class="bento-cta">Kenalan narasumber →</span>
              </div>
            </a>

            <a class="bento-card" href="#book" data-reveal data-stagger style="--stagger-i:2">
              <div class="bento-visual">
                ${polaroids(bookList, ['Book Party', 'Diskusi Buku', 'Apresiasi'])}
              </div>
              <div class="bento-copy">
                <div class="meta-line"><span>Book Party</span><span class="sep">·</span><span>${bookList.length || 0} dokumentasi</span></div>
                <h3>Book Party</h3>
                <p>Satu buku, banyak perspektif, dokumentasi hangat, dan apresiasi bagi setiap pembaca.</p>
                <span class="bento-cta">Lihat dokumentasi →</span>
              </div>
            </a>

            <div class="bento-card bento-card--wide" id="tentang" data-reveal data-stagger style="--stagger-i:3">
              <div class="bento-visual">
                <div class="letter-preview">
                  <div>
                    <p class="letter-quote">“Karena perjalanan menjadi lebih indah dan ringan saat kita menjalaninya bersama.”</p>
                    <span class="letter-sign">Salam hangat, ${esc(settings.brand_name)} ✿</span>
                  </div>
                  <div class="letter-stats">
                    <div class="stat-tile"><strong>${memberList.length}</strong><span>Pengurus</span></div>
                    <div class="stat-tile"><strong>${nisaList.length}</strong><span>Nisa Corner</span></div>
                    <div class="stat-tile"><strong>${speakerList.length}</strong><span>Narasumber</span></div>
                    <div class="stat-tile"><strong>${itemsOf('event').length + itemsOf('book').length}</strong><span>Book Party</span></div>
                  </div>
                </div>
              </div>
              <div class="bento-copy">
                <div class="meta-line"><span>Sedikit Tentang Kami</span><span class="sep">·</span><span>${esc(settings.brand_subtitle)}</span></div>
                <h3>Halo, kami Keputrian.</h3>
                <p>Hadir sebagai rumah nyaman bagi perempuan untuk saling mengenal, bertukar cerita, belajar, dan merangkai pengalaman berharga yang selalu punya tempat untuk dikenang.</p>
              </div>
            </div>

            <a class="bento-card" href="#pengurus" data-reveal data-stagger style="--stagger-i:4">
              <div class="bento-visual">
                <div class="orbit-stage" aria-hidden="true">
                  <div class="orbit-ring">
                    ${orbitPool
                      .map((m, idx) => {
                        const img = safeUrl(m.image_url);
                        const initial = esc((m.title || 'K').trim().charAt(0).toUpperCase());
                        return `<div class="orbit-dot" style="--i:${idx}">${img ? `<img src="${esc(img)}" alt="" referrerpolicy="no-referrer">` : `<span class="orbit-initials">${initial}</span>`}</div>`;
                      })
                      .join('')}
                  </div>
                  <div class="orbit-center">${SVG.blossom(26)}</div>
                </div>
              </div>
              <div class="bento-copy">
                <div class="meta-line"><span>Struktur &amp; Anggota</span><span class="sep">·</span><span>Kenalan yuk</span></div>
                <h3>Orang-orang di Balik Cerita</h3>
                <p>Mengenal wajah-wajah hangat yang merawat setiap program dan ruang kebersamaan kita.</p>
                <span class="bento-cta">Lihat pengurus →</span>
              </div>
            </a>
          </div>
        </div>
      </section>
    `;
  }

  // 4. Curved Fan Deck Carousel (Ref 0:07-0:10)
  function renderFanDeck({ deckId, kicker, titleHtml, subtitle, list, emptyText, openAsImage = false }) {
    if (!list.length) {
      return `
        <section class="stage-wrap">
          <div class="fan-section" data-reveal>
            <div class="center-emblem">${SVG.blossom(26)}</div>
            <div class="kicker">${SVG.blossom(15)} <span>${esc(kicker)}</span></div>
            <h2 class="section-title">${titleHtml}</h2>
            ${subtitle ? `<p class="lead">${esc(subtitle)}</p>` : ''}
            <div style="margin-top:26px">${emptyState(emptyText)}</div>
          </div>
        </section>
      `;
    }

    const activeIdx = Math.min(deckState.get(deckId) || 0, list.length - 1);
    deckState.set(deckId, activeIdx);
    const activeItem = list[activeIdx];

    const cardsHtml = list
      .map((item, idx) => {
        let offset = idx - activeIdx;
        if (list.length > 3) {
          if (offset > list.length / 2) offset -= list.length;
          if (offset < -list.length / 2) offset += list.length;
        }
        const abs = Math.abs(offset);
        const hidden = abs > 2;
        return `
          <button
            type="button"
            class="fan-card"
            data-fan-deck="${esc(deckId)}"
            data-fan-index="${idx}"
            data-fan-item="${esc(item.id)}"
            data-fan-mode="${openAsImage ? 'image' : 'detail'}"
            data-active="${offset === 0}"
            data-hidden="${hidden}"
            style="--offset:${offset};--abs:${abs}"
            aria-label="${esc(item.title)}"
          >
            <div class="fan-card-media">${renderImg(item.image_url, item.title)}</div>
          </button>
        `;
      })
      .join('');

    return `
      <section class="stage-wrap">
        <div class="fan-section" data-reveal data-scroll-fan data-deck-container="${esc(deckId)}">
          <div class="center-emblem">${SVG.blossom(26)}</div>
          <div class="kicker">${SVG.blossom(15)} <span>${esc(kicker)}</span></div>
          <h2 class="section-title">${titleHtml}</h2>
          ${subtitle ? `<p class="lead">${esc(subtitle)}</p>` : ''}

          <div class="fan-stage" data-swipe-deck="${esc(deckId)}" data-deck-len="${list.length}">
            ${cardsHtml}
          </div>

          <div class="fan-caption" data-fan-caption="${esc(deckId)}">
            ${renderFanCaptionInner(activeItem, openAsImage)}
          </div>

          ${list.length > 1 ? `
            <div class="deck-controls">
              <button type="button" class="circle-btn" data-deck-step="${esc(deckId)}" data-dir="-1" data-deck-len="${list.length}" aria-label="Sebelumnya">${SVG.chevronLeft}</button>
              <span class="deck-counter" data-deck-counter="${esc(deckId)}">${activeIdx + 1} / ${list.length}</span>
              <button type="button" class="circle-btn" data-deck-step="${esc(deckId)}" data-dir="1" data-deck-len="${list.length}" aria-label="Selanjutnya">${SVG.chevronRight}</button>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderFanCaptionInner(item, openAsImage = false) {
    if (!item) return '';
    const link = safeUrl(item.link);
    return `
      <div class="meta-line" style="justify-content:center;margin-bottom:6px">
        <span>${esc(item.category || item.subtitle || 'Sorotan')}</span>
      </div>
      <h3>${esc(item.title)}</h3>
      ${item.description ? `<p>${esc(item.description)}</p>` : ''}
      <div style="display:flex;justify-content:center;gap:16px;flex-wrap:wrap">
        ${item.id ? `<button type="button" class="card-link-btn" ${openAsImage ? `data-image="${esc(item.id)}"` : `data-detail="${esc(item.id)}"`}>${openAsImage ? 'Perbesar foto' : 'Baca selengkapnya'}</button>` : ''}
        ${link ? `<a class="text-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Buka tautan</a>` : ''}
      </div>
    `;
  }

  // 5. Envelope Reveal Carousel — "Words of Appreciation" (Ref 0:11-0:14)
  function renderEnvelopeSection({ id = '', deckId, kicker, titleHtml, subtitle, list, emptyText }) {
    if (!list.length) {
      return `
        <section class="stage-wrap" ${id ? `id="${esc(id)}"` : ''}>
          <div class="envelope-section" data-reveal>
            <div class="kicker">${SVG.blossom(15)} <span>${esc(kicker)}</span></div>
            <h2 class="section-title">${titleHtml}</h2>
            ${subtitle ? `<p class="lead">${esc(subtitle)}</p>` : ''}
            <div style="margin-top:26px">${emptyState(emptyText)}</div>
          </div>
        </section>
      `;
    }

    const activeIdx = Math.min(deckState.get(deckId) || 0, list.length - 1);
    deckState.set(deckId, activeIdx);
    const activeItem = list[activeIdx];

    return `
      <section class="stage-wrap" ${id ? `id="${esc(id)}"` : ''}>
        <div class="envelope-section" data-scroll-envelope data-reveal data-env-container="${esc(deckId)}">
          <div class="floral-corner floral-corner--tl">${SVG.cornerSprig}</div>
          <div class="floral-corner floral-corner--tr">${SVG.cornerSprig}</div>

          <div class="kicker">${SVG.blossom(15)} <span>${esc(kicker)}</span></div>
          <h2 class="section-title">${titleHtml}</h2>
          ${subtitle ? `<p class="lead">${esc(subtitle)}</p>` : ''}

          <div class="envelope-arena" data-swipe-env="${esc(deckId)}" data-env-len="${list.length}">
            <div class="env-peek env-peek--left" aria-hidden="true"></div>
            <div class="env-peek env-peek--right" aria-hidden="true"></div>

            <div class="envelope-shell">
              <div class="envelope-back" aria-hidden="true"></div>

              <article class="envelope-letter" data-env-letter="${esc(deckId)}">
                ${renderEnvelopeCardInner(activeItem)}
              </article>

              <div class="envelope-front" aria-hidden="true">${SVG.envelopeFront}</div>
              <div class="envelope-seal" aria-hidden="true">✿</div>
            </div>
          </div>

          ${list.length > 1 ? `
            <div class="deck-controls">
              <button type="button" class="circle-btn" data-env-step="${esc(deckId)}" data-dir="-1" data-env-len="${list.length}" aria-label="Apresiasi sebelumnya">${SVG.chevronLeft}</button>
              <span class="deck-counter" data-env-counter="${esc(deckId)}">${activeIdx + 1} / ${list.length}</span>
              <button type="button" class="circle-btn" data-env-step="${esc(deckId)}" data-dir="1" data-env-len="${list.length}" aria-label="Apresiasi selanjutnya">${SVG.chevronRight}</button>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  function renderEnvelopeCardInner(item) {
    const img = safeUrl(item.image_url);
    const initial = esc((item.title || '✿').trim().charAt(0).toUpperCase());
    const text = item.message || item.description || item.story || 'Terima kasih telah menjadi bagian hangat dari cerita dan langkah bersama Keputrian.';
    return `
      <div class="env-avatar">
        ${img ? `<img src="${esc(img)}" alt="${esc(item.title)}" referrerpolicy="no-referrer">` : initial}
      </div>
      <h3>${esc(item.title)}</h3>
      ${item.subtitle ? `<p class="env-role">${esc(item.subtitle)}</p>` : ''}
      <div class="env-blossoms" aria-hidden="true">✿ ✿ ✿ ✿ ✿</div>
      <p class="env-body">“${esc(text)}”</p>
      ${item.id ? `<button type="button" class="card-link-btn" data-detail="${esc(item.id)}">Lihat selengkapnya</button>` : ''}
    `;
  }

  /* ======================================================
     Dynamic Editable Section Renderer (All 6 Layout Modes!)
     ====================================================== */
  function renderCard(item, { openAsImage = false, ctaLabel = 'Lihat selengkapnya', showCategory = false, idx = 0 } = {}) {
    const link = safeUrl(item.link);
    const mediaTrigger = openAsImage
      ? `data-image="${esc(item.id)}" aria-label="Perbesar foto ${esc(item.title)}"`
      : `data-detail="${esc(item.id)}" aria-label="Lihat ${esc(item.title)}"`;

    return `
      <article class="story-card" data-reveal data-stagger style="--stagger-i:${idx % 6}">
        <button type="button" class="card-media" ${mediaTrigger}>
          ${renderImg(item.image_url, item.title)}
        </button>
        <div class="card-content">
          ${showCategory && item.category ? `<div class="meta-line"><span>${esc(item.category)}</span></div>` : ''}
          <h3>${esc(item.title)}</h3>
          ${item.subtitle ? `<p class="card-subtitle">${esc(item.subtitle)}</p>` : ''}
          ${item.description ? `<p class="card-desc">${esc(item.description)}</p>` : ''}
          <div class="card-actions">
            ${!openAsImage ? `<button type="button" class="card-link-btn" data-detail="${esc(item.id)}">${esc(ctaLabel)}</button>` : ''}
            ${link ? `<a class="text-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Lihat selengkapnya</a>` : ''}
          </div>
        </div>
      </article>
    `;
  }

  function renderConfigurableSection({
    type,
    kicker,
    titleHtml,
    subtitle = '',
    emptyText,
    ctaLabel = 'Lihat selengkapnya',
    openAsImage = false,
    showCategory = false,
    galleryLabel = 'Foto & Dokumentasi Lainnya',
    sectionId = '',
  }) {
    const cfg = getSectionCfg(type);
    if (cfg.visible === false) return '';

    const list = itemsOf(type);
    const mode = cfg.mode || 'grid';
    const cols = Math.min(4, Math.max(2, Number(cfg.cols) || 3));

    if (mode === 'fan') {
      return renderFanDeck({
        deckId: `fan-${type}`,
        kicker,
        titleHtml,
        subtitle,
        list,
        emptyText,
        openAsImage,
      });
    }

    if (mode === 'envelope') {
      return renderEnvelopeSection({
        id: sectionId,
        deckId: `env-${type}`,
        kicker,
        titleHtml,
        subtitle,
        list,
        emptyText,
      });
    }

    if (mode === 'halo') {
      const haloPart = renderPortraitHalo({
        id: sectionId,
        kicker,
        titleHtml,
        subtitle: subtitle || 'Kenalan lebih dekat dengan orang-orang hangat di balik setiap cerita.',
        list,
      });
      if (!list.length) return haloPart;
      return `
        ${haloPart}
        <section class="stage-wrap">
          <div class="page-section" data-reveal>
            <div class="section-bar">
              <div>
                <div class="kicker">${SVG.blossom(15)} <span>Direktori Lengkap</span></div>
                <h2 class="section-title">Semua <em>${esc(kicker)}</em></h2>
              </div>
            </div>
            <div class="content-grid" style="--cols:${cols}">
              ${list.map((r, idx) => renderCard(r, { openAsImage, ctaLabel, showCategory, idx })).join('')}
            </div>
          </div>
        </section>
      `;
    }

    // Standard container wrapper for 'featured', 'grid', and 'carousel'
    let bodyHtml = '';
    if (!list.length) {
      bodyHtml = emptyState(emptyText);
    } else if (mode === 'featured') {
      // VIDEO 2 EXACT REQUEST: Featured main story/event at the very top, remaining photos in a neat grid below!
      const chosenIdx = cfg.featuredId
        ? Math.max(0, list.findIndex((x) => x.id === cfg.featuredId))
        : 0;
      const featured = list[chosenIdx] || list[0];
      const others = list.filter((x) => x.id !== featured.id);

      bodyHtml = `
        <article class="featured-hero-card" data-reveal>
          <button type="button" class="featured-media" data-detail="${esc(featured.id)}" aria-label="Lihat detail ${esc(featured.title)}">
            ${renderImg(featured.image_url, featured.title)}
          </button>
          <div class="featured-body">
            <div class="meta-line">
              <span>Sorotan Utama</span>
              ${featured.subtitle ? `<span class="sep">·</span><span>${esc(featured.subtitle)}</span>` : ''}
            </div>
            <h3>${esc(featured.title)}</h3>
            ${featured.description ? `<p class="featured-desc">${esc(featured.description)}</p>` : ''}
            <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">
              <button type="button" class="btn" data-detail="${esc(featured.id)}">${esc(ctaLabel)}</button>
              ${safeUrl(featured.link) ? `<a class="text-link" href="${esc(safeUrl(featured.link))}" target="_blank" rel="noopener noreferrer">Buka tautan</a>` : ''}
            </div>
          </div>
        </article>
        ${others.length ? `
          <div class="gallery-subhead"><span>✿ ${esc(galleryLabel)} (${others.length})</span></div>
          <div class="content-grid" style="--cols:${cols}">
            ${others.map((r, idx) => renderCard(r, { openAsImage, ctaLabel, showCategory, idx })).join('')}
          </div>
        ` : ''}
      `;
    } else if (mode === 'carousel') {
      bodyHtml = `
        <div class="carousel-wrap">
          <div class="carousel" data-carousel-track="${esc(type)}">
            ${list.map((r, idx) => renderCard(r, { openAsImage, ctaLabel, showCategory, idx })).join('')}
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="content-grid" style="--cols:${cols}">
          ${list.map((r, idx) => renderCard(r, { openAsImage, ctaLabel, showCategory, idx })).join('')}
        </div>
      `;
    }

    return `
      <section class="stage-wrap" ${sectionId ? `id="${esc(sectionId)}"` : ''}>
        <div class="page-section" data-reveal>
          <div class="section-bar">
            <div>
              <div class="kicker">${SVG.blossom(15)} <span>${esc(kicker)}</span></div>
              <h2 class="section-title">${titleHtml}</h2>
              ${subtitle ? `<p>${esc(subtitle)}</p>` : ''}
            </div>
            ${mode === 'carousel' && list.length > 1 ? `
              <div class="deck-controls" style="margin:0">
                <button type="button" class="circle-btn" data-scroll-track="${esc(type)}" data-dir="-1" aria-label="Geser kiri">${SVG.chevronLeft}</button>
                <button type="button" class="circle-btn" data-scroll-track="${esc(type)}" data-dir="1" aria-label="Geser kanan">${SVG.chevronRight}</button>
              </div>
            ` : ''}
          </div>
          ${bodyHtml}
        </div>
      </section>
    `;
  }

  /* ======================================================
     Page Views (#home, #pengurus, #nisa, #sowan, #book)
     ====================================================== */
  function viewHome() {
    const members = itemsOf('member');
    const highlights = [
      ...itemsOf('event').slice(0, 2),
      ...itemsOf('nisa').slice(0, 2),
      ...itemsOf('book').slice(0, 2),
      ...itemsOf('speaker').slice(0, 2),
    ].slice(0, 7);

    const appreciationList = [
      ...itemsOf('winner'),
      ...itemsOf('speaker')
        .filter((s) => s.message)
        .map((s) => ({ ...s, subtitle: s.subtitle || 'Narasumber Sowan Inspirasi' })),
    ];

    const fallbackAppreciation = [
      {
        id: '',
        title: 'Pengingat Kecil untuk Kita',
        subtitle: settings.brand_name,
        message: 'Kita tidak harus berjalan sendiri untuk sampai lebih jauh. Setiap langkah kecilmu sangat berarti.',
      },
      {
        id: '',
        title: 'Terima Kasih Telah Bertumbuh',
        subtitle: 'Ruang Cerita Keputrian',
        message: 'Semoga setiap cerita yang dibagikan di sini selalu menjadi pelukan hangat dan penyemangat di hari-harimu.',
      },
    ];

    const envItems = appreciationList.length ? appreciationList : fallbackAppreciation;

    return [
      renderHeroHub({
        kicker: `Selamat datang di ${settings.brand_name}`,
        titleHtml: 'Ruang untuk <em>bertumbuh,</em> bersama.',
        subtitle:
          'Tempat cerita bertemu, karya dirayakan, dan setiap langkah kecil punya arti. Mari saling mengenal dan melangkah bersama.',
        ctaHref: '#program',
        ctaLabel: 'Jelajahi cerita kami',
        secondaryHref: '#pengurus',
        secondaryLabel: 'Kenalan pengurus',
      }),
      renderPortraitHalo({
        kicker: 'Orang-orang di Balik Cerita',
        titleHtml: 'Kenalan dengan <em>kami.</em>',
        subtitle:
          'Bersama, kami merawat ruang ini agar selalu hangat, ramah, dan penuh makna untuk setiap cerita.',
        ctaHref: '#pengurus',
        ctaLabel: 'Lihat struktur & pengurus',
        list: members,
      }),
      renderHomeBento(),
      highlights.length
        ? renderFanDeck({
            deckId: 'fan-home',
            kicker: 'Sorotan Pilihan',
            titleHtml: 'Potongan cerita <em>terbaru kami.</em>',
            subtitle: 'Klik kartu di sisi kiri atau kanan untuk memutar koleksi cerita, dokumentasi, dan buku.',
            list: highlights,
            emptyText: 'Cerita terbaru sedang disiapkan',
          })
        : '',
      renderEnvelopeSection({
        id: 'apresiasi',
        deckId: 'env-home',
        kicker: 'Apresiasi & Pesan Hangat',
        titleHtml: 'Surat kecil untuk <em>kita semua.</em>',
        subtitle: 'Kumpulan apresiasi, pemenang, dan pesan manis yang tersimpan hangat di dalam amplop kenangan.',
        list: envItems,
        emptyText: 'Apresiasi akan segera hadir',
      }),
    ].join('');
  }

  function viewPengurus() {
    return [
      renderHeroHub({
        compact: true,
        kicker: 'Perkenalan Anggota & Struktur',
        titleHtml: 'Wajah hangat <em>pengurus kami.</em>',
        subtitle:
          'Mengenal lebih dekat susunan pengurus dan sahabat-sahabat yang bersama-sama merawat ruang keputrian.',
        iconSvg: SVG.users,
      }),
      renderConfigurableSection({
        type: 'member',
        kicker: 'Pengurus & Struktur Organisasi',
        titleHtml: 'Keluarga kecil yang <em>saling menguatkan.</em>',
        subtitle: 'Pilih profil untuk mengenal peran dan cerita masing-masing pengurus.',
        emptyText: 'Perkenalan pengurus akan segera hadir di sini',
        ctaLabel: 'Lihat profil',
        galleryLabel: 'Anggota Pengurus Lainnya',
      }),
    ].join('');
  }

  function viewNisa() {
    const nisaCfg = getSectionCfg('nisa');
    const nisaList = itemsOf('nisa');
    // If admin picks 'fan', also show the complete grid below so visitors can browse all stories easily
    const extraGrid =
      nisaCfg.mode === 'fan' && nisaList.length > 0
        ? `
          <section class="stage-wrap">
            <div class="page-section" data-reveal>
              <div class="section-bar">
                <div>
                  <div class="kicker">${SVG.blossom(15)} <span>Arsip Nisa Corner</span></div>
                  <h2 class="section-title">Semua <em>cerita &amp; catatan.</em></h2>
                </div>
              </div>
              <div class="content-grid" style="--cols:${Math.min(4, Math.max(2, Number(nisaCfg.cols) || 3))}">
                ${nisaList.map((r) => renderCard(r, { openAsImage: true, showCategory: true })).join('')}
              </div>
            </div>
          </section>
        `
        : '';

    return [
      renderHeroHub({
        compact: true,
        kicker: 'Sebuah Sudut untuk Bercerita',
        titleHtml: 'Nisa <em>Corner.</em>',
        subtitle: 'Inspirasi, informasi, dan cerita sehari-hari yang kami kumpulkan dengan penuh cinta untukmu.',
        iconSvg: SVG.sparkle,
      }),
      renderConfigurableSection({
        type: 'nisa',
        kicker: 'Dari Kami, Untuk Kamu',
        titleHtml: 'Cerita <em>terbaru.</em>',
        subtitle: 'Jelajahi setiap potongan cerita dan klik foto untuk melihat lebih jelas.',
        emptyText: 'Belum ada cerita yang diterbitkan',
        openAsImage: true,
        showCategory: true,
        galleryLabel: 'Cerita Nisa Corner Lainnya',
      }),
      extraGrid,
    ].join('');
  }

  function viewSowan() {
    const speakersWithMessages = itemsOf('speaker').filter((s) => s.message);

    return [
      renderHeroHub({
        compact: true,
        kicker: 'Mendengar, Belajar, Bertumbuh',
        titleHtml: 'Sowan <em>Inspirasi.</em>',
        subtitle:
          'Sebuah ruang teduh untuk mendengar perjalanan dan memetik pelajaran dari cerita mereka yang pernah melangkah lebih dulu.',
        iconSvg: SVG.heart,
      }),
      renderConfigurableSection({
        type: 'speaker',
        kicker: 'Setiap Perjalanan Punya Cerita',
        titleHtml: 'Mari <em>berkenalan.</em>',
        subtitle: 'Pilih narasumber untuk membaca kisah, topik pembahasan, dan dokumentasi lengkapnya.',
        emptyText: 'Cerita narasumber sedang disiapkan',
        ctaLabel: 'Baca kisahnya',
        galleryLabel: 'Narasumber Lainnya',
      }),
      speakersWithMessages.length
        ? renderEnvelopeSection({
            deckId: 'env-sowan-msg',
            kicker: 'Pesan & Saran Narasumber',
            titleHtml: 'Catatan hangat <em>untukmu.</em>',
            subtitle: 'Petikan pesan penuh semangat dari para narasumber Sowan Inspirasi.',
            list: speakersWithMessages,
            emptyText: 'Pesan narasumber akan tampil di sini',
          })
        : '',
    ].join('');
  }

  function viewBook() {
    return [
      renderHeroHub({
        compact: true,
        kicker: 'Membaca, Berbagi, Merayakan',
        titleHtml: 'Book <em>Party.</em>',
        subtitle:
          'Dari halaman ke halaman, kita menemukan cerita baru, berbagi sudut pandang, dan merayakan kebersamaan.',
        iconSvg: SVG.book,
      }),
      renderConfigurableSection({
        type: 'event',
        kicker: 'Book Party',
        titleHtml: 'Dokumentasi <em>kegiatan.</em>',
        subtitle: 'Sorotan utama kegiatan di bagian atas, dilanjutkan momen kebersamaan di bawahnya.',
        emptyText: 'Dokumentasi kegiatan sedang disiapkan',
        ctaLabel: 'Lihat selengkapnya',
        galleryLabel: 'Momen & Foto Kegiatan Lainnya',
      }),
      renderConfigurableSection({
        type: 'group',
        kicker: 'Book Party',
        titleHtml: 'Kelompok &amp; buku <em>yang dibahas.</em>',
        subtitle: 'Jejak diskusi dan karya bacaan dari tiap kelompok peserta.',
        emptyText: 'Cerita kelompok akan hadir di sini',
        ctaLabel: 'Lihat selengkapnya',
        galleryLabel: 'Kelompok Lainnya',
      }),
      renderConfigurableSection({
        type: 'winner',
        kicker: 'Words of Appreciation',
        titleHtml: 'Apresiasi <em>untuk mereka.</em>',
        subtitle: 'Surat apresiasi manis untuk peserta dan kelompok yang telah berbagi inspirasi.',
        emptyText: 'Apresiasi akan diumumkan di sini',
        ctaLabel: 'Lihat apresiasi',
        galleryLabel: 'Apresiasi Lainnya',
      }),
      renderConfigurableSection({
        type: 'book',
        kicker: 'Katalog Bacaan',
        titleHtml: 'Katalog buku &amp; <em>rangkuman.</em>',
        subtitle: 'Putar koleksi buku pilihan dan klik untuk membaca rangkumannya.',
        emptyText: 'Katalog buku sedang disiapkan',
        ctaLabel: 'Baca rangkuman',
        galleryLabel: 'Koleksi Buku Lainnya',
      }),
    ].join('');
  }

  /* ======================================================
     Router & Render Lifecycle
     ====================================================== */
  const ROUTE_TITLES = {
    home: '',
    pengurus: 'Pengurus & Struktur',
    nisa: 'Nisa Corner',
    sowan: 'Sowan Inspirasi',
    book: 'Book Party',
  };

  function render() {
    const rawHash = location.hash.slice(1);
    const route = ['pengurus', 'nisa', 'sowan', 'book'].includes(rawHash) ? rawHash : 'home';

    app.innerHTML =
      route === 'home'
        ? viewHome()
        : route === 'pengurus'
          ? viewPengurus()
          : route === 'nisa'
            ? viewNisa()
            : route === 'sowan'
              ? viewSowan()
              : viewBook();

    document.querySelectorAll('.nav a').forEach((a) => {
      a.classList.toggle('active', a.hash === `#${route}`);
    });

    const pageName = ROUTE_TITLES[route];
    const cleanBrand = settings.brand_name.replace(/\.$/, '');
    document.title = pageName ? `${pageName} — ${cleanBrand}` : `${cleanBrand} — Ruang untuk bertumbuh`;

    initScrollEffects();

    if (['tentang', 'program', 'apresiasi'].includes(rawHash)) {
      requestAnimationFrame(() => {
        document.getElementById(rawHash)?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  /* ======================================================
     Lightweight 60fps Scroll Motion & Reveal Engine
     ====================================================== */
  let revealObserver = null;
  let scrollRaf = 0;

  function updateScrollProgress() {
    scrollRaf = 0;
    const motion = settings.layout_config.motion || 'lembut';
    const vh = window.innerHeight || 800;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const scrollPct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    document.documentElement.style.setProperty('--scroll-pct', scrollPct.toFixed(4));

    if (motion === 'minimal') {
      document.querySelectorAll('[data-scroll-fan]').forEach((el) => el.style.setProperty('--fan-spread', '1'));
      document.querySelectorAll('[data-scroll-envelope]').forEach((el) => el.style.setProperty('--env-p', '1'));
      document.querySelectorAll('[data-scroll-footer]').forEach((el) => el.style.setProperty('--fp', '1'));
      return;
    }

    const scale = motion === 'ringan' ? 0.6 : 1;

    document.querySelectorAll('[data-scroll-hub]').forEach((el) => {
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (-rect.top) / Math.max(rect.height, 1)));
      el.style.setProperty('--p', (progress * scale).toFixed(3));
    });

    document.querySelectorAll('[data-scroll-halo]').forEach((el) => {
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      el.style.setProperty('--p', (0.5 + (progress - 0.5) * scale).toFixed(3));
    });

    document.querySelectorAll('[data-scroll-fan]').forEach((el) => {
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (vh * 0.96 - rect.top) / (vh * 0.55)));
      const spread = 0.45 + progress * 0.55;
      el.style.setProperty('--fan-spread', spread.toFixed(3));
    });

    document.querySelectorAll('[data-scroll-envelope]').forEach((el) => {
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (vh * 0.94 - rect.top) / (vh * 0.56)));
      el.style.setProperty('--env-p', progress.toFixed(3));
    });

    document.querySelectorAll('[data-scroll-footer]').forEach((el) => {
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / Math.min(rect.height * 0.85, vh * 0.75)));
      el.style.setProperty('--fp', progress.toFixed(3));
    });
  }

  function scheduleScrollUpdate() {
    if (!scrollRaf) {
      scrollRaf = requestAnimationFrame(updateScrollProgress);
    }
  }

  function initScrollEffects() {
    if (revealObserver) revealObserver.disconnect();

    const revealTargets = document.querySelectorAll('[data-reveal]');
    const vh = window.innerHeight || 800;

    if ('IntersectionObserver' in window && settings.layout_config.motion !== 'minimal') {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px 60px 0px', threshold: 0.02 }
      );
      revealTargets.forEach((el) => {
        // Immediately show anything already in or near initial viewport
        if (el.getBoundingClientRect().top < vh * 1.05) {
          el.classList.add('is-visible');
        } else {
          revealObserver.observe(el);
        }
      });
    } else {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    }

    updateScrollProgress();
  }

  window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
  window.addEventListener('resize', scheduleScrollUpdate, { passive: true });

  /* ======================================================
     Interactive Fan Deck & Envelope State Updates (No Full Re-render!)
     ====================================================== */
  function getDeckList(deckId) {
    if (deckId === 'fan-home') {
      return [
        ...itemsOf('event').slice(0, 2),
        ...itemsOf('nisa').slice(0, 2),
        ...itemsOf('book').slice(0, 2),
        ...itemsOf('speaker').slice(0, 2),
      ].slice(0, 7);
    }
    if (deckId === 'env-home') {
      const list = [
        ...itemsOf('winner'),
        ...itemsOf('speaker')
          .filter((s) => s.message)
          .map((s) => ({ ...s, subtitle: s.subtitle || 'Narasumber Sowan Inspirasi' })),
      ];
      return list.length
        ? list
        : [
            {
              id: '',
              title: 'Pengingat Kecil untuk Kita',
              subtitle: settings.brand_name,
              message: 'Kita tidak harus berjalan sendiri untuk sampai lebih jauh. Setiap langkah kecilmu sangat berarti.',
            },
            {
              id: '',
              title: 'Terima Kasih Telah Bertumbuh',
              subtitle: 'Ruang Cerita Keputrian',
              message: 'Semoga setiap cerita yang dibagikan di sini selalu menjadi pelukan hangat dan penyemangat di hari-harimu.',
            },
          ];
    }
    if (deckId === 'env-sowan-msg') {
      return itemsOf('speaker').filter((s) => s.message);
    }
    if (deckId.startsWith('fan-')) {
      return itemsOf(deckId.slice(4));
    }
    if (deckId.startsWith('env-')) {
      return itemsOf(deckId.slice(4));
    }
    return [];
  }

  function updateFanDeck(deckId, nextIdx) {
    const list = getDeckList(deckId);
    if (!list.length) return;
    const idx = ((nextIdx % list.length) + list.length) % list.length;
    deckState.set(deckId, idx);

    const container = document.querySelector(`[data-deck-container="${CSS.escape(deckId)}"]`);
    if (!container) return;

    const cards = container.querySelectorAll('.fan-card');
    let openAsImage = false;
    cards.forEach((card) => {
      const cardIdx = Number(card.dataset.fanIndex);
      if (card.dataset.fanMode === 'image') openAsImage = true;
      let offset = cardIdx - idx;
      if (list.length > 3) {
        if (offset > list.length / 2) offset -= list.length;
        if (offset < -list.length / 2) offset += list.length;
      }
      const abs = Math.abs(offset);
      card.style.setProperty('--offset', String(offset));
      card.style.setProperty('--abs', String(abs));
      card.dataset.active = String(offset === 0);
      card.dataset.hidden = String(abs > 2);
    });

    const caption = container.querySelector(`[data-fan-caption="${CSS.escape(deckId)}"]`);
    if (caption) caption.innerHTML = renderFanCaptionInner(list[idx], openAsImage);

    const counter = container.querySelector(`[data-deck-counter="${CSS.escape(deckId)}"]`);
    if (counter) counter.textContent = `${idx + 1} / ${list.length}`;
  }

  function updateEnvelopeDeck(deckId, nextIdx) {
    const list = getDeckList(deckId);
    if (!list.length) return;
    const idx = ((nextIdx % list.length) + list.length) % list.length;
    deckState.set(deckId, idx);

    const container = document.querySelector(`[data-env-container="${CSS.escape(deckId)}"]`);
    if (!container) return;

    const letter = container.querySelector(`[data-env-letter="${CSS.escape(deckId)}"]`);
    const counter = container.querySelector(`[data-env-counter="${CSS.escape(deckId)}"]`);
    if (counter) counter.textContent = `${idx + 1} / ${list.length}`;

    if (letter) {
      letter.classList.add('is-switching');
      setTimeout(() => {
        letter.innerHTML = renderEnvelopeCardInner(list[idx]);
        letter.classList.remove('is-switching');
      }, 150);
    }
  }

  /* ======================================================
     Detail & Lightbox Modals (Preserving Topics & Gallery)
     ====================================================== */
  function openDetail(id) {
    const r = records.find((x) => x.id === id);
    if (!r) return;
    const related = records.filter((x) => x.parent_id === id);
    const topics = related.filter((x) => x.type === 'topic');
    const gallery = related.filter((x) => x.type === 'gallery');
    const link = safeUrl(r.link);

    modalContent.innerHTML = `
      <div class="modal-body">
        <div class="kicker">${SVG.blossom(15)} <span>${esc(settings.brand_name)}</span></div>
        <h2>${esc(r.title)}</h2>
        ${r.subtitle ? `<p class="featured-subtitle">${esc(r.subtitle)}</p>` : ''}
        ${safeUrl(r.image_url) ? `<div class="modal-hero-frame">${renderImg(r.image_url, r.title, 'class="modal-hero-img"')}</div>` : ''}
        ${r.description ? `<p>${esc(r.description).replace(/\n/g, '<br>')}</p>` : ''}
        ${r.story ? `<h3>Cerita &amp; pengalaman</h3><p>${esc(r.story).replace(/\n/g, '<br>')}</p>` : ''}
        ${topics.length ? `
          <h3>Topik pembahasan</h3>
          ${topics
            .map(
              (t) => `<details><summary>${esc(t.title)}</summary><p>${esc(t.description).replace(/\n/g, '<br>')}</p></details>`
            )
            .join('')}
        ` : ''}
        ${r.message ? `<h3>Pesan &amp; saran</h3><p>“${esc(r.message).replace(/\n/g, '<br>')}”</p>` : ''}
        ${link ? `<p style="margin-top:18px"><a class="btn" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Buka tautan terkait</a></p>` : ''}
        ${gallery.length ? `
          <h3>Dokumentasi</h3>
          <div class="modal-gallery">
            ${gallery
              .map(
                (g) => `
                  <figure>
                    <button type="button" class="card-media" data-image="${esc(g.id)}" aria-label="Perbesar foto ${esc(g.title)}">
                      ${renderImg(g.image_url, g.title)}
                    </button>
                    <figcaption>${esc(g.description || g.title)}</figcaption>
                  </figure>
                `
              )
              .join('')}
          </div>
        ` : ''}
      </div>
    `;
    modal.showModal();
  }

  function openImageModal(id) {
    const r = records.find((x) => x.id === id);
    if (!r) return;
    modalContent.innerHTML = `
      <div class="modal-body">
        <div class="modal-hero-frame">${renderImg(r.image_url, r.title, 'class="modal-hero-img modal-hero-img--lightbox"')}</div>
        <h2>${esc(r.title)}</h2>
        ${r.description ? `<p>${esc(r.description).replace(/\n/g, '<br>')}</p>` : ''}
      </div>
    `;
    modal.showModal();
  }

  /* ======================================================
     Event Delegation & Touch Swipe Support
     ====================================================== */
  document.addEventListener('click', (e) => {
    const menu = e.target.closest('.menu-toggle');
    if (menu) {
      const nav = document.querySelector('.nav');
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
      return;
    }

    if (e.target.closest('.nav a')) {
      const nav = document.querySelector('.nav');
      nav?.classList.remove('open');
      document.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
    }

    const fanCard = e.target.closest('.fan-card');
    if (fanCard) {
      const deckId = fanCard.dataset.fanDeck;
      const idx = Number(fanCard.dataset.fanIndex);
      if (fanCard.dataset.active === 'true') {
        const itemId = fanCard.dataset.fanItem;
        if (itemId) {
          if (fanCard.dataset.fanMode === 'image') openImageModal(itemId);
          else openDetail(itemId);
        }
      } else {
        updateFanDeck(deckId, idx);
      }
      return;
    }

    const deckStep = e.target.closest('[data-deck-step]');
    if (deckStep) {
      const deckId = deckStep.dataset.deckStep;
      const dir = Number(deckStep.dataset.dir) || 1;
      const current = deckState.get(deckId) || 0;
      updateFanDeck(deckId, current + dir);
      return;
    }

    const envStep = e.target.closest('[data-env-step]');
    if (envStep) {
      const deckId = envStep.dataset.envStep;
      const dir = Number(envStep.dataset.dir) || 1;
      const current = deckState.get(deckId) || 0;
      updateEnvelopeDeck(deckId, current + dir);
      return;
    }

    const scrollBtn = e.target.closest('[data-scroll-track]');
    if (scrollBtn) {
      const track = document.querySelector(`[data-carousel-track="${CSS.escape(scrollBtn.dataset.scrollTrack)}"]`);
      track?.scrollBy({ left: Number(scrollBtn.dataset.dir) * 350, behavior: 'smooth' });
      return;
    }

    const detail = e.target.closest('[data-detail]');
    if (detail) {
      openDetail(detail.dataset.detail);
      return;
    }

    const imgBtn = e.target.closest('[data-image]');
    if (imgBtn) {
      openImageModal(imgBtn.dataset.image);
      return;
    }

    if (e.target.closest('.close') || e.target === modal) {
      modal.close();
    }
  });

  // Touch swipe for Fan Deck & Envelope Carousel on phones/tablets
  let touchStartX = 0;
  let touchTarget = null;

  document.addEventListener(
    'touchstart',
    (e) => {
      const deckEl = e.target.closest('[data-swipe-deck], [data-swipe-env]');
      if (!deckEl || !e.touches[0]) return;
      touchStartX = e.touches[0].clientX;
      touchTarget = deckEl;
    },
    { passive: true }
  );

  document.addEventListener(
    'touchend',
    (e) => {
      if (!touchTarget || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        const dir = dx < 0 ? 1 : -1;
        if (touchTarget.dataset.swipeDeck) {
          const id = touchTarget.dataset.swipeDeck;
          updateFanDeck(id, (deckState.get(id) || 0) + dir);
        } else if (touchTarget.dataset.swipeEnv) {
          const id = touchTarget.dataset.swipeEnv;
          updateEnvelopeDeck(id, (deckState.get(id) || 0) + dir);
        }
      }
      touchTarget = null;
    },
    { passive: true }
  );

  window.addEventListener('hashchange', () => {
    render();
    const h = location.hash.slice(1);
    if (!['tentang', 'program', 'apresiasi'].includes(h)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  render();
  load();
})();
