(() => {
  const root = document.querySelector('#admin');

  const types = {
    member: 'Anggota & Pengurus',
    nisa: 'Nisa Corner',
    speaker: 'Narasumber Sowan',
    topic: 'Topik Sowan',
    event: 'Kegiatan Book Party',
    gallery: 'Dokumentasi Foto',
    group: 'Kelompok Book Party',
    winner: 'Apresiasi / Pemenang',
    book: 'Katalog Buku',
  };

  const fields = {
    member: ['title', 'subtitle', 'description', 'image_url'],
    nisa: ['title', 'category', 'description', 'link', 'image_url'],
    speaker: ['title', 'description', 'story', 'message', 'image_url'],
    topic: ['title', 'description', 'parent_id'],
    event: ['title', 'subtitle', 'description', 'story', 'image_url'],
    gallery: ['title', 'description', 'parent_id', 'image_url'],
    group: ['title', 'subtitle', 'description', 'story', 'image_url'],
    winner: ['title', 'subtitle', 'description', 'image_url'],
    book: ['title', 'subtitle', 'description', 'story', 'image_url'],
  };

  const labels = {
    title: 'Nama / judul',
    subtitle: 'Jabatan / tanggal / keterangan / penulis',
    description: 'Deskripsi / caption / jawaban',
    story: 'Cerita / rangkuman lengkap',
    message: 'Pesan dan saran',
    category: 'Kategori',
    link: 'Link Instagram atau sumber',
    image_url: 'Foto',
    parent_id: 'Konten terkait',
  };

  const LAYOUT_SECTIONS = [
    { key: 'event',   label: 'Book Party — Dokumentasi Kegiatan', hint: 'Atur sorotan utama (mis. Book Party x LiterShe) di atas dan foto lain di bawahnya.' },
    { key: 'group',   label: 'Book Party — Kelompok & Buku',        hint: 'Tampilan daftar kelompok diskusi dan buku yang dibahas.' },
    { key: 'winner',  label: 'Book Party — Apresiasi / Pemenang',   hint: 'Direkomendasikan memakai Amplop Apresiasi agar terasa hangat & berkesan.' },
    { key: 'book',    label: 'Book Party — Katalog Buku',           hint: 'Cocok memakai Kipas Melengkung atau Grid Rapi.' },
    { key: 'nisa',    label: 'Nisa Corner',                         hint: 'Koleksi cerita, inspirasi, dan catatan harian.' },
    { key: 'speaker', label: 'Sowan Inspirasi — Narasumber',        hint: 'Daftar narasumber beserta kisah dan topiknya.' },
    { key: 'member',  label: 'Pengurus & Struktur Organisasi',      hint: 'Direkomendasikan memakai Halo Melayang + direktori lengkap.' },
  ];

  const LAYOUT_MODES = [
    { id: 'featured', name: 'Sorotan Atas + Grid', mini: `<div class="layout-mini layout-mini--featured"><i class="m-top"></i><div class="m-row"><i></i><i></i><i></i></div></div>` },
    { id: 'grid',     name: 'Grid Kartu Rapi',     mini: `<div class="layout-mini layout-mini--grid"><i></i><i></i><i></i><i></i><i></i><i></i></div>` },
    { id: 'fan',      name: 'Kipas Melengkung',    mini: `<div class="layout-mini layout-mini--fan"><i></i><i></i><i></i></div>` },
    { id: 'envelope', name: 'Amplop Apresiasi',    mini: `<div class="layout-mini layout-mini--envelope"><i class="m-card"></i><i class="m-env"></i></div>` },
    { id: 'halo',     name: 'Halo Melayang',       mini: `<div class="layout-mini layout-mini--halo"><i></i><i style="height:26px"></i><i></i></div>` },
    { id: 'carousel', name: 'Geser Horizontal',    mini: `<div class="layout-mini layout-mini--carousel"><i></i><i></i><i></i></div>` },
  ];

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

  const SETTINGS_SQL_SNIPPET = `-- Jalankan di Supabase SQL Editor untuk menyimpan Logo & Layout ke database:
create table if not exists public.site_settings (
  id text primary key default 'default',
  brand_name text not null default 'keputrian hpim.',
  brand_subtitle text not null default 'HIMPUNAN PELAJAR INDONESIA MESIR',
  logo_url text,
  logo_shape text not null default 'soft' check (logo_shape in ('soft','circle','none')),
  layout_config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values ('default') on conflict (id) do nothing;
alter table public.site_settings enable row level security;
grant select on public.site_settings to anon;
grant select, insert, update, delete on public.site_settings to authenticated;
drop policy if exists "Visitors can read site settings" on public.site_settings;
create policy "Visitors can read site settings" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins can manage site settings" on public.site_settings for all to authenticated using (exists (select 1 from public.admin_users where user_id = auth.uid())) with check (exists (select 1 from public.admin_users where user_id = auth.uid()));`;

  const escapeHtml = (v) =>
    String(v ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));

  const safeUrl = (v) => {
    try {
      const u = new URL(String(v || '').trim());
      return ['https:', 'http:', 'data:'].includes(u.protocol) ? u.href : '';
    } catch {
      return '';
    }
  };

  let client;
  let session;
  let records = [];
  let settings = structuredClone(DEFAULT_SETTINGS);
  let settingsTableMissing = false;
  let current = 'member';
  let editing = null;
  let pendingDeleteId = null;

  function mergeSettings(raw) {
    const merged = structuredClone(DEFAULT_SETTINGS);
    if (!raw || typeof raw !== 'object') return merged;
    if (raw.brand_name) merged.brand_name = String(raw.brand_name);
    if (raw.brand_subtitle) merged.brand_subtitle = String(raw.brand_subtitle);
    if (typeof raw.logo_url === 'string') merged.logo_url = raw.logo_url;
    if (['soft', 'circle', 'none'].includes(raw.logo_shape)) merged.logo_shape = raw.logo_shape;
    if (raw.layout_config && typeof raw.layout_config === 'object') {
      if (['lembut', 'ringan', 'minimal'].includes(raw.layout_config.motion)) {
        merged.layout_config.motion = raw.layout_config.motion;
      }
      if (['4 / 3', '1 / 1', '4 / 5', '16 / 10'].includes(raw.layout_config.imageRatio)) {
        merged.layout_config.imageRatio = raw.layout_config.imageRatio;
      }
      if (raw.layout_config.sections && typeof raw.layout_config.sections === 'object') {
        for (const key of Object.keys(merged.layout_config.sections)) {
          if (raw.layout_config.sections[key]) {
            merged.layout_config.sections[key] = {
              ...merged.layout_config.sections[key],
              ...raw.layout_config.sections[key],
            };
          }
        }
      }
    }
    return merged;
  }

  function report(message) {
    const el = document.querySelector('#notice');
    if (el) {
      el.textContent = message;
      el.hidden = false;
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  async function init() {
    try {
      if (!window.KEPUTRIAN_CONFIG?.url || !window.KEPUTRIAN_CONFIG?.key) {
        const setupEl = document.querySelector('#setup');
        if (setupEl) setupEl.hidden = false;
        return;
      }
      const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
      client = createClient(window.KEPUTRIAN_CONFIG.url, window.KEPUTRIAN_CONFIG.key);
      const result = await client.auth.getSession();
      session = result.data.session;
      if (session) await start();
      else document.querySelector('#login-form')?.addEventListener('submit', login);
    } catch {
      const errEl = document.querySelector('#login-error');
      if (errEl) errEl.textContent = 'Gagal memuat koneksi. Periksa internet dan konfigurasi Supabase.';
    }
  }

  async function login(e) {
    e.preventDefault();
    const data = new FormData(e.target);
    const result = await client.auth.signInWithPassword({
      email: data.get('email'),
      password: data.get('password'),
    });
    if (result.error) {
      document.querySelector('#login-error').textContent = 'Login gagal: ' + result.error.message;
      return;
    }
    session = result.data.session;
    await start();
  }

  async function start() {
    const { data: allowed, error } = await client
      .from('admin_users')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (error || !allowed) {
      await client.auth.signOut();
      document.querySelector('#login-error').textContent =
        'Akun ini belum terdaftar sebagai admin. Periksa tabel admin_users di Supabase.';
      document.querySelector('#login-form')?.addEventListener('submit', login);
      return;
    }

    await Promise.all([refresh(), loadSettings()]);
    shell();
  }

  async function refresh() {
    const { data, error } = await client
      .from('content')
      .select('*')
      .order('sort_order')
      .order('created_at', { ascending: false });
    if (error) throw error;
    records = data || [];
  }

  async function loadSettings() {
    try {
      const local = localStorage.getItem('keputrian_site_settings');
      if (local) settings = mergeSettings(JSON.parse(local));
    } catch {
      /* ignore */
    }

    const { data, error } = await client
      .from('site_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    if (error) {
      settingsTableMissing = true;
    } else {
      settingsTableMissing = false;
      if (data) settings = mergeSettings(data);
    }
  }

  async function uploadImageToStorage(file, prefix = '') {
    if (!file.type.startsWith('image/')) throw Error('Pilih file gambar (JPG, PNG, WebP, atau SVG).');
    const ext = file.name.split('.').pop().replace(/[^a-z0-9]/gi, '').toLowerCase() || 'jpg';
    const path = `${prefix}${crypto.randomUUID()}.${ext}`;
    const upload = await client.storage.from('content-images').upload(path, file, {
      contentType: file.type,
    });
    if (upload.error) throw upload.error;
    return client.storage.from('content-images').getPublicUrl(path).data.publicUrl;
  }

  async function persistSettings(nextSettings) {
    settings = mergeSettings(nextSettings);
    try {
      localStorage.setItem('keputrian_site_settings', JSON.stringify(settings));
    } catch {
      /* ignore */
    }

    const payload = {
      id: 'default',
      brand_name: settings.brand_name,
      brand_subtitle: settings.brand_subtitle,
      logo_url: settings.logo_url || null,
      logo_shape: settings.logo_shape,
      layout_config: settings.layout_config,
      updated_at: new Date().toISOString(),
    };

    const { error } = await client.from('site_settings').upsert(payload, { onConflict: 'id' });
    if (error) {
      settingsTableMissing = true;
      return { savedToCloud: false, errorMessage: error.message };
    }
    settingsTableMissing = false;
    return { savedToCloud: true };
  }

  function renderSqlHelperBanner() {
    if (!settingsTableMissing) return '';
    return `
      <div class="sql-box">
        <strong>Tabel <code>site_settings</code> belum dibuat di Supabase</strong>
        <p style="margin:6px 0 0;font-size:13.5px;color:var(--muted)">
          Perubahan Logo &amp; Layout tetap tersimpan sementara di perangkat ini, tapi agar tampil untuk semua pengunjung website, jalankan SQL berikut sekali di <strong>Supabase → SQL Editor</strong>:
        </p>
        <pre>${escapeHtml(SETTINGS_SQL_SNIPPET)}</pre>
        <button type="button" class="secondary" data-copy-sql>Salin Kode SQL</button>
      </div>
    `;
  }

  function renderBrandingView() {
    const logo = safeUrl(settings.logo_url);
    return `
      <div class="admin-top">
        <div>
          <div class="kicker">PENGATURAN TAMPILAN</div>
          <h1>Logo &amp; <em>Identitas.</em></h1>
          <p>Unggah logo keputrian dan sesuaikan nama brand yang tampil di navbar, hero, dan footer.</p>
        </div>
      </div>
      <div id="notice" class="notice" role="status" hidden></div>
      ${renderSqlHelperBanner()}

      <div class="panel-card">
        <h2>Pratinjau Navbar</h2>
        <div class="brand-preview-bar">
          <div class="brand">
            <span class="brand-logo shape-${escapeHtml(settings.logo_shape)}" id="brand-preview-logo">
              ${logo ? `<img src="${escapeHtml(logo)}" alt="Logo" referrerpolicy="no-referrer">` : '✿'}
            </span>
            <span id="brand-preview-name">${escapeHtml(settings.brand_name)}</span>
          </div>
          <span style="font-size:12.5px;color:var(--muted);font-weight:700">${escapeHtml(settings.brand_subtitle)}</span>
        </div>

        <form id="branding-form">
          <div class="field-grid">
            <label>Nama Brand / Website
              <input name="brand_name" value="${escapeHtml(settings.brand_name)}" required placeholder="keputrian hpim.">
              <small>Kata terakhir otomatis tampil dengan aksen pink miring yang manis.</small>
            </label>

            <label>Subjudul / Nama Organisasi
              <input name="brand_subtitle" value="${escapeHtml(settings.brand_subtitle)}" placeholder="HIMPUNAN PELAJAR INDONESIA MESIR">
            </label>

            <label>Bentuk Bingkai Logo
              <select name="logo_shape">
                <option value="soft" ${settings.logo_shape === 'soft' ? 'selected' : ''}>Squircle Lembut (Disarankan)</option>
                <option value="circle" ${settings.logo_shape === 'circle' ? 'selected' : ''}>Lingkaran</option>
                <option value="none" ${settings.logo_shape === 'none' ? 'selected' : ''}>Tanpa Bingkai (Transparan)</option>
              </select>
            </label>

            <label>URL Logo (Opsional)
              <input name="logo_url" type="url" value="${escapeHtml(settings.logo_url || '')}" placeholder="https://...">
              <small>Kosongkan jika ingin memakai ikon bunga bawaan.</small>
            </label>

            <label class="full">Unggah File Logo (PNG / SVG / JPG)
              <input name="logo_file" type="file" accept="image/*">
              <small>Logo yang diunggah akan otomatis masuk ke penyimpanan Supabase dan tampil di seluruh halaman.</small>
              <img class="preview" id="logo-preview-img" alt="Pratinjau logo" ${logo ? `src="${escapeHtml(logo)}"` : 'hidden'}>
            </label>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
            <button class="btn" type="submit">Simpan Logo &amp; Identitas</button>
            ${logo ? `<button class="secondary" type="button" data-clear-logo>Hapus Logo (Pakai Bunga)</button>` : ''}
          </div>
        </form>
      </div>
    `;
  }

  function renderLayoutEditorView() {
    const lc = settings.layout_config;

    const sectionCards = LAYOUT_SECTIONS.map((sec) => {
      const cfg = lc.sections[sec.key] || { mode: 'grid', cols: 3, featuredId: '', visible: true };
      const secItems = records.filter((r) => r.type === sec.key);

      return `
        <div class="section-layout-card" data-layout-section="${sec.key}">
          <div class="section-layout-head">
            <div>
              <h3>${escapeHtml(sec.label)}</h3>
              <small>${escapeHtml(sec.hint)}</small>
            </div>
            <label style="margin:0;white-space:nowrap">
              <input type="checkbox" data-sec-visible="${sec.key}" ${cfg.visible !== false ? 'checked' : ''}> Tampilkan
            </label>
          </div>

          <div class="layout-options">
            ${LAYOUT_MODES.map(
              (m) => `
                <button type="button" class="layout-opt ${cfg.mode === m.id ? 'active' : ''}" data-pick-mode="${sec.key}" data-mode-id="${m.id}">
                  ${m.mini}
                  <strong>${escapeHtml(m.name)}</strong>
                </button>
              `
            ).join('')}
          </div>

          <div class="layout-subcontrols">
            ${['featured', 'grid', 'halo'].includes(cfg.mode) ? `
              <label>Jumlah Kolom Grid (Laptop)
                <select data-sec-cols="${sec.key}">
                  <option value="2" ${Number(cfg.cols) === 2 ? 'selected' : ''}>2 Kolom (Besar &amp; Lega)</option>
                  <option value="3" ${Number(cfg.cols) === 3 ? 'selected' : ''}>3 Kolom (Seimbang)</option>
                  <option value="4" ${Number(cfg.cols) === 4 ? 'selected' : ''}>4 Kolom (Galeri Foto)</option>
                </select>
              </label>
            ` : ''}

            ${cfg.mode === 'featured' ? `
              <label>Konten Sorotan Utama di Paling Atas
                <select data-sec-featured="${sec.key}">
                  <option value="">Otomatis (Urutan pertama / sort_order terkecil)</option>
                  ${secItems
                    .map(
                      (item) => `<option value="${escapeHtml(item.id)}" ${cfg.featuredId === item.id ? 'selected' : ''}>${escapeHtml(item.title)}</option>`
                    )
                    .join('')}
                </select>
              </label>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="admin-top">
        <div>
          <div class="kicker">EDITOR TATA LETAK</div>
          <h1>Atur <em>Layout.</em></h1>
          <p>Pilih gaya tampilan tiap bagian (seperti Sorotan Utama di atas + Grid Foto di bawah untuk Book Party) tanpa mengubah kode.</p>
        </div>
      </div>
      <div id="notice" class="notice" role="status" hidden></div>
      ${renderSqlHelperBanner()}

      <div class="panel-card">
        <h2>Pengaturan Global &amp; Performa</h2>
        <div class="field-grid">
          <label>Intensitas Animasi &amp; Kelopak Bunga
            <select id="global-motion">
              <option value="lembut" ${lc.motion === 'lembut' ? 'selected' : ''}>Lembut &amp; Penuh (Paralaks + Kelopak Bunga)</option>
              <option value="ringan" ${lc.motion === 'ringan' ? 'selected' : ''}>Ringan (Lebih Hemat Baterai HP)</option>
              <option value="minimal" ${lc.motion === 'minimal' ? 'selected' : ''}>Minimal (Super Cepat, Tanpa Paralaks)</option>
            </select>
          </label>

          <label>Rasio Foto pada Kartu Grid
            <select id="global-ratio">
              <option value="4 / 3" ${lc.imageRatio === '4 / 3' ? 'selected' : ''}>4 : 3 (Seimbang)</option>
              <option value="1 / 1" ${lc.imageRatio === '1 / 1' ? 'selected' : ''}>1 : 1 (Persegi Instagram)</option>
              <option value="4 / 5" ${lc.imageRatio === '4 / 5' ? 'selected' : ''}>4 : 5 (Potret Elegan)</option>
              <option value="16 / 10" ${lc.imageRatio === '16 / 10' ? 'selected' : ''}>16 : 10 (Lanskap Lebar)</option>
            </select>
          </label>
        </div>
      </div>

      ${sectionCards}

      <div class="save-bar">
        <button type="button" class="btn" data-save-layout>Simpan Perubahan Layout</button>
        <button type="button" class="secondary" data-reset-layout>Kembalikan ke Layout Bawaan</button>
      </div>
    `;
  }

  function renderContentManagerView() {
    const list = records.filter((r) => r.type === current);
    return `
      <div class="admin-top">
        <div>
          <div class="kicker">DASHBOARD KONTEN</div>
          <h1>${escapeHtml(types[current])}</h1>
          <p>Kelola konten yang tampil di halaman website. Urutan angka terkecil akan muncul paling awal.</p>
        </div>
      </div>
      <div id="notice" class="notice" role="status" hidden></div>

      <div class="toolbar">
        <span>${list.length} konten tersimpan</span>
        <button class="btn" type="button" data-new>+ Tambah Konten</button>
      </div>

      <div id="editor"></div>

      <div class="records">
        ${list
          .map(
            (r) => `
              <div class="record">
                <div class="record-info">
                  <div class="record-thumb">
                    ${safeUrl(r.image_url) ? `<img src="${escapeHtml(safeUrl(r.image_url))}" alt="" referrerpolicy="no-referrer">` : '✿'}
                  </div>
                  <div>
                    <strong>${escapeHtml(r.title)}</strong>
                    <small>${r.published ? 'Dipublikasikan' : 'Draf'} · Urutan ${r.sort_order}${r.subtitle ? ` · ${escapeHtml(r.subtitle)}` : ''}</small>
                  </div>
                </div>
                <div class="actions">
                  <button type="button" data-edit="${escapeHtml(r.id)}">Edit</button>
                  <button type="button" class="danger" data-ask-delete="${escapeHtml(r.id)}">Hapus</button>
                </div>
              </div>
              ${pendingDeleteId === r.id ? `
                <div class="confirm-bar">
                  <span>Yakin hapus “${escapeHtml(r.title)}”? Tindakan ini tidak dapat dibatalkan.</span>
                  <div class="actions">
                    <button type="button" class="danger" data-confirm-delete="${escapeHtml(r.id)}">Ya, Hapus</button>
                    <button type="button" data-cancel-delete>Batal</button>
                  </div>
                </div>
              ` : ''}
            `
          )
          .join('') || '<div class="empty-state"><strong>Belum ada konten</strong><span>Klik Tambah Konten di atas untuk mulai mengisi halaman ini.</span></div>'}
      </div>
    `;
  }

  function shell() {
    const logo = safeUrl(settings.logo_url);
    const mainBody =
      current === '_branding'
        ? renderBrandingView()
        : current === '_layout'
          ? renderLayoutEditorView()
          : renderContentManagerView();

    root.innerHTML = `
      <div class="layout">
        <aside class="sidebar">
          <div class="sidebar-brand">
            <div class="sidebar-brand-logo">
              ${logo ? `<img src="${escapeHtml(logo)}" alt="Logo" referrerpolicy="no-referrer">` : '✿'}
            </div>
            <div>
              <h2>${escapeHtml(settings.brand_name)}</h2>
              <p class="sidebar-sub">Ruang Pengelola</p>
            </div>
          </div>

          <div>
            <p class="sidebar-group-label">Tampilan &amp; Identitas</p>
            <nav>
              <button type="button" data-type="_branding" class="${current === '_branding' ? 'active' : ''}">Logo &amp; Identitas</button>
              <button type="button" data-type="_layout" class="${current === '_layout' ? 'active' : ''}">Atur Layout</button>
            </nav>
          </div>

          <div>
            <p class="sidebar-group-label">Kelola Konten</p>
            <nav>
              ${Object.entries(types)
                .map(([id, label]) => {
                  const count = records.filter((r) => r.type === id).length;
                  return `<button type="button" data-type="${id}" class="${id === current ? 'active' : ''}"><span>${escapeHtml(label)}</span><span class="sidebar-count">${count}</span></button>`;
                })
                .join('')}
            </nav>
          </div>

          <div class="admin-links">
            <a href="./">Lihat Website</a>
            <button type="button" data-logout>Keluar</button>
          </div>
        </aside>

        <section class="admin-main">
          ${mainBody}
        </section>
      </div>
    `;

    bindDynamicForms();
  }

  function bindDynamicForms() {
    const brandingForm = document.querySelector('#branding-form');
    if (brandingForm) {
      brandingForm.querySelector('[name="logo_file"]')?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const preview = document.querySelector('#logo-preview-img');
          preview.src = URL.createObjectURL(file);
          preview.hidden = false;
        }
      });

      brandingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = brandingForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Menyimpan…';
        try {
          const fd = new FormData(brandingForm);
          let logoUrl = String(fd.get('logo_url') || '').trim();
          const file = fd.get('logo_file');
          if (file?.size) {
            logoUrl = await uploadImageToStorage(file, 'logo-');
          }
          const next = structuredClone(settings);
          next.brand_name = String(fd.get('brand_name') || 'keputrian hpim.').trim();
          next.brand_subtitle = String(fd.get('brand_subtitle') || '').trim();
          next.logo_shape = String(fd.get('logo_shape') || 'soft');
          next.logo_url = logoUrl;

          const res = await persistSettings(next);
          shell();
          report(
            res.savedToCloud
              ? 'Logo & identitas berhasil disimpan ke Supabase!'
              : 'Logo tersimpan di perangkat ini. Jalankan kode SQL di atas pada Supabase agar tampil ke semua pengunjung.'
          );
        } catch (err) {
          report('Gagal menyimpan logo: ' + err.message);
          btn.disabled = false;
          btn.textContent = 'Simpan Logo & Identitas';
        }
      });
    }
  }

  function editor(item = {}) {
    editing = item.id || null;
    const formFields = fields[current]
      .map((name) => {
        let control;
        if (name === 'parent_id') {
          const options = records.filter((r) =>
            current === 'topic' ? r.type === 'speaker' : ['speaker', 'event', 'group'].includes(r.type)
          );
          control = `
            <select name="parent_id">
              <option value="">Pilih konten terkait</option>
              ${options
                .map(
                  (r) =>
                    `<option value="${escapeHtml(r.id)}" ${r.id === item.parent_id ? 'selected' : ''}>${escapeHtml(r.title)} (${escapeHtml(types[r.type])})</option>`
                )
                .join('')}
            </select>
          `;
        } else if (name === 'image_url') {
          control = `
            <input name="image_url" type="url" value="${escapeHtml(item.image_url || '')}" placeholder="URL foto (atau unggah di bawah)">
            <input name="photo" type="file" accept="image/*">
            <small>Pilih foto dari perangkat atau masukkan URL foto.</small>
            <img class="preview" alt="Pratinjau foto" ${safeUrl(item.image_url) ? `src="${escapeHtml(safeUrl(item.image_url))}"` : 'hidden'}>
          `;
        } else if (['description', 'story', 'message'].includes(name)) {
          control = `<textarea name="${name}">${escapeHtml(item[name] || '')}</textarea>`;
        } else {
          control = `<input name="${name}" ${name === 'link' ? 'type="url"' : ''} value="${escapeHtml(item[name] || '')}" ${name === 'title' ? 'required' : ''}>`;
        }
        return `<label class="${['description', 'story', 'message', 'image_url'].includes(name) ? 'full' : ''}">${labels[name]}${control}</label>`;
      })
      .join('');

    document.querySelector('#editor').innerHTML = `
      <form class="editor" id="edit-form">
        <h2>${editing ? 'Edit' : 'Tambah'} ${escapeHtml(types[current])}</h2>
        <div class="field-grid">
          ${formFields}
          <label>Urutan Tampil (angka kecil muncul duluan)
            <input name="sort_order" type="number" value="${Number(item.sort_order || 0)}">
          </label>
          <label style="display:flex;align-items:center;padding-top:26px">
            <input name="published" type="checkbox" ${item.published ? 'checked' : ''}> Publikasikan ke website
          </label>
        </div>
        <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">
          <button class="btn" type="submit">Simpan Konten</button>
          <button type="button" class="secondary" data-cancel>Batal</button>
        </div>
      </form>
    `;

    document.querySelector('[name=photo]')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const img = document.querySelector('#edit-form .preview');
        img.src = URL.createObjectURL(file);
        img.hidden = false;
      }
    });

    document.querySelector('#edit-form').addEventListener('submit', saveContent);
    document.querySelector('#editor').scrollIntoView({ behavior: 'smooth' });
  }

  async function saveContent(e) {
    e.preventDefault();
    const form = e.target;
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Menyimpan…';
    try {
      const fd = new FormData(form);
      const row = {
        type: current,
        sort_order: Number(fd.get('sort_order')) || 0,
        published: fd.has('published'),
      };
      for (const name of fields[current]) {
        row[name] = fd.get(name) || null;
      }
      const file = fd.get('photo');
      if (file?.size) {
        row.image_url = await uploadImageToStorage(file);
      }

      const query = editing
        ? client.from('content').update(row).eq('id', editing)
        : client.from('content').insert(row);
      const { error } = await query;
      if (error) throw error;

      await refresh();
      shell();
      report('Konten berhasil disimpan di Supabase.');
    } catch (err) {
      report('Gagal menyimpan: ' + err.message);
      button.disabled = false;
      button.textContent = 'Simpan Konten';
    }
  }

  root.addEventListener('click', async (e) => {
    const typeBtn = e.target.closest('[data-type]');
    if (typeBtn) {
      current = typeBtn.dataset.type;
      pendingDeleteId = null;
      shell();
      return;
    }

    if (e.target.closest('[data-new]')) {
      editor();
      return;
    }

    const editBtn = e.target.closest('[data-edit]');
    if (editBtn) {
      editor(records.find((r) => r.id === editBtn.dataset.edit));
      return;
    }

    if (e.target.closest('[data-cancel]')) {
      document.querySelector('#editor').innerHTML = '';
      return;
    }

    const askDel = e.target.closest('[data-ask-delete]');
    if (askDel) {
      pendingDeleteId = askDel.dataset.askDelete;
      shell();
      return;
    }

    if (e.target.closest('[data-cancel-delete]')) {
      pendingDeleteId = null;
      shell();
      return;
    }

    const confirmDel = e.target.closest('[data-confirm-delete]');
    if (confirmDel) {
      const { error } = await client.from('content').delete().eq('id', confirmDel.dataset.confirmDelete);
      pendingDeleteId = null;
      if (error) {
        shell();
        report('Gagal menghapus: ' + error.message);
      } else {
        await refresh();
        shell();
        report('Konten berhasil dihapus.');
      }
      return;
    }

    const pickMode = e.target.closest('[data-pick-mode]');
    if (pickMode) {
      const secKey = pickMode.dataset.pickMode;
      const modeId = pickMode.dataset.modeId;
      settings.layout_config.sections[secKey] = {
        ...(settings.layout_config.sections[secKey] || { cols: 3, featuredId: '', visible: true }),
        mode: modeId,
      };
      shell();
      return;
    }

    if (e.target.closest('[data-save-layout]')) {
      const motionEl = document.querySelector('#global-motion');
      const ratioEl = document.querySelector('#global-ratio');
      if (motionEl) settings.layout_config.motion = motionEl.value;
      if (ratioEl) settings.layout_config.imageRatio = ratioEl.value;

      LAYOUT_SECTIONS.forEach((sec) => {
        const cur = settings.layout_config.sections[sec.key] || { mode: 'grid', cols: 3, featuredId: '', visible: true };
        const visEl = document.querySelector(`[data-sec-visible="${sec.key}"]`);
        const colsEl = document.querySelector(`[data-sec-cols="${sec.key}"]`);
        const featEl = document.querySelector(`[data-sec-featured="${sec.key}"]`);
        if (visEl) cur.visible = visEl.checked;
        if (colsEl) cur.cols = Number(colsEl.value) || 3;
        if (featEl) cur.featuredId = featEl.value || '';
        settings.layout_config.sections[sec.key] = cur;
      });

      const res = await persistSettings(settings);
      shell();
      report(
        res.savedToCloud
          ? 'Pengaturan layout berhasil disimpan ke Supabase! Buka website untuk melihat hasilnya.'
          : 'Layout tersimpan di browser ini. Jalankan kode SQL di atas pada Supabase agar berlaku untuk semua pengunjung.'
      );
      return;
    }

    if (e.target.closest('[data-reset-layout]')) {
      settings.layout_config = structuredClone(DEFAULT_SETTINGS.layout_config);
      const res = await persistSettings(settings);
      shell();
      report(res.savedToCloud ? 'Layout dikembalikan ke pengaturan bawaan.' : 'Layout dikembalikan ke bawaan di perangkat ini.');
      return;
    }

    if (e.target.closest('[data-clear-logo]')) {
      settings.logo_url = '';
      const res = await persistSettings(settings);
      shell();
      report(res.savedToCloud ? 'Logo dihapus, kembali memakai ikon bunga.' : 'Logo dihapus di perangkat ini.');
      return;
    }

    if (e.target.closest('[data-copy-sql]')) {
      try {
        await navigator.clipboard.writeText(SETTINGS_SQL_SNIPPET);
        report('Kode SQL berhasil disalin! Tempelkan di Supabase → SQL Editor lalu klik Run.');
      } catch {
        report('Silakan blok dan salin kode SQL secara manual dari kotak di atas.');
      }
      return;
    }

    if (e.target.closest('[data-logout]')) {
      await client.auth.signOut();
      location.reload();
    }
  });

  // Keep layout dropdowns synced immediately when changed before saving
  root.addEventListener('change', (e) => {
    const cols = e.target.closest('[data-sec-cols]');
    if (cols) {
      settings.layout_config.sections[cols.dataset.secCols].cols = Number(cols.value) || 3;
    }
    const feat = e.target.closest('[data-sec-featured]');
    if (feat) {
      settings.layout_config.sections[feat.dataset.secFeatured].featuredId = feat.value || '';
    }
    const vis = e.target.closest('[data-sec-visible]');
    if (vis) {
      settings.layout_config.sections[vis.dataset.secVisible].visible = vis.checked;
    }
    if (e.target.id === 'global-motion') settings.layout_config.motion = e.target.value;
    if (e.target.id === 'global-ratio') settings.layout_config.imageRatio = e.target.value;
  });

  init();
})();
