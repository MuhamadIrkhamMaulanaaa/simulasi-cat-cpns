// js/landing.js - Clean Material 3 Landing & Non-Boxy Editorial Package Explorer

function landEsc(str) {
  if (typeof escapeHtml === 'function') return escapeHtml(str);
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const Landing = (function () {
  let activeCategory = 'all'; // 'all' | 'skd' | 'drill' | 'skb'
  let searchQuery = '';
  let freeOnly = false;
  let viewMode = 'list'; // 'list' | 'grid'
  let activeHeroSlide = 0;
  let activeTimelineTrack = 'skd';

  const HERO_SLIDES = [
    {
      title: 'Latihan CAT CPNS dengan <span class="text-solid-accent">standar resmi BKN.</span>',
      tag: 'KepmenPANRB 674/2026 &bull; 1574 Soal &bull; 1.300+ Anggota Grup WA',
      desc: 'Simulasi berbasis komputer dengan materi terbaru 2026, pengawas kamera AI lokal, dan belasan paket tryout gratis bersama 500+ peserta terdaftar.'
    }
  ];

  const PACKAGE_SHOWCASE_TRACKS = {
    skd: {
      ids: ['skd_hots', 'skd_p1', 'skd_p2', 'skd_p3'],
      icons: { skd_hots: 'award', skd_p1: 'doc', skd_p2: 'grad', skd_p3: 'shield' },
      shortNames: {
        skd_hots: 'Tryout SKD Utama HOTS (110 Soal)',
        skd_p1: 'Tryout SKD Paket 1 Nasional (110 Soal)',
        skd_p2: 'Tryout SKD Paket 2 Kedinasan (110 Soal)',
        skd_p3: 'Tryout SKD Paket 3 Siber & Analitik (110 Soal)'
      }
    },
    drill: {
      ids: ['fokus_twk_pdf', 'fokus_tiu_pdf', 'fokus_tkp_pdf', 'twk_drill', 'tiu_drill', 'tkp_drill', 'fr_bocoran'],
      icons: {
        fokus_twk_pdf: 'award',
        fokus_tiu_pdf: 'award',
        fokus_tkp_pdf: 'award',
        twk_drill: 'book',
        tiu_drill: 'calc',
        tkp_drill: 'shield',
        fr_bocoran: 'calc'
      },
      shortNames: {
        fokus_twk_pdf: 'Tryout Fokus TWK — Pilar Negara & Nasionalisme',
        fokus_tiu_pdf: 'Tryout Fokus TIU — Verbal, Silogisme & Analitis',
        fokus_tkp_pdf: 'Tryout Fokus TKP — 6 Tema Pelayanan Publik',
        twk_drill: 'Bank Drill Fokus TWK & Bahasa Negara',
        tiu_drill: 'Bank Drill Fokus TIU Numerik & Figural',
        tkp_drill: 'Bank Drill Fokus TKP Skor 5',
        fr_bocoran: 'Drill FR Sekolah Kedinasan & SVG'
      }
    },
    skb: {
      ids: ['skb_p4', 'skb_hots', 'skb_prakom', 'skb_ptp_guru'],
      icons: { skb_p4: 'award', skb_hots: 'shield', skb_prakom: 'calc', skb_ptp_guru: 'grad' },
      shortNames: {
        skb_p4: 'Tryout SKB Penuh CAT BKN (100 Soal)',
        skb_hots: 'Paket Inti HOTS SKB Teknis',
        skb_prakom: 'Bank SKB Pranata Komputer & TI',
        skb_ptp_guru: 'Bank SKB PTP & Guru Informatika'
      }
    }
  };

  function getTimelineIconSvg(name) {
    const paths = {
      doc: 'M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
      calc: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7.5 13h-2v2H8v-2H6v-1.5h2v-2h1.5v2h2V16zm6.5 1.25h-5v-1.5h5v1.5zm0-2.5h-5v-1.5h5v1.5z',
      shield: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z',
      award: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
      book: 'M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z',
      grad: 'M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9z'
    };
    const d = paths[name] || paths.doc;
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  }

  function renderHeroSlide() {
    if (typeof document === 'undefined') return;
    const slide = HERO_SLIDES[0];
    const titleEl = document.getElementById('heroTitleText');
    const tagEl = document.getElementById('heroTagText');
    const subEl = document.getElementById('heroSubtitleText');
    if (titleEl) titleEl.innerHTML = slide.title;
    if (tagEl) tagEl.innerHTML = slide.tag;
    if (subEl) subEl.innerHTML = slide.desc;
  }

  function setHeroSlide(idx) {
    activeHeroSlide = idx ? 0 : 0;
    renderHeroSlide();
  }

  function nextHeroSlide() {
    renderHeroSlide();
  }

  function prevHeroSlide() {
    renderHeroSlide();
  }

  function renderTimeline() {
    if (typeof document === 'undefined') return;
    const container = document.getElementById('timelineBoardContainer');
    const pillsEl = document.getElementById('timelineTrackPills');
    if (!container) return;

    const tracks = [
      { id: 'skd', label: 'Simulasi SKD Penuh' },
      { id: 'drill', label: 'Drill Fokus Subtes' },
      { id: 'skb', label: 'SKB Teknis &amp; Pendidik' }
    ];
    if (pillsEl) {
      pillsEl.innerHTML = tracks.map((t) => `
        <button type="button" class="timeline-pill-btn ${activeTimelineTrack === t.id ? 'active' : ''}" onclick="setTimelineTrack('${t.id}')">${t.label}</button>
      `).join('');
    }

    const pkgs = window.PACKAGES || [];
    const allQ = window.ALL_QUESTIONS || [];
    const cfg = PACKAGE_SHOWCASE_TRACKS[activeTimelineTrack] || PACKAGE_SHOWCASE_TRACKS.skd;
    const items = cfg.ids
      .map((id) => pkgs.find((p) => p.id === id))
      .filter(Boolean);

    const isLoggedIn = Boolean(window.Storage && window.Storage.getActiveUser());

    container.innerHTML = `
      <div class="timeline-row">
        ${items.map((pkg) => {
          const matched = allQ.filter(pkg.filter);
          const qCount = matched.length;
          const subSummary = getSubtestSummary(matched);
          const locked = typeof window.isPackageLocked === 'function' ? window.isPackageLocked(pkg.id) : false;
          const iconName = (cfg.icons && cfg.icons[pkg.id]) || 'doc';
          const shortTitle = (cfg.shortNames && cfg.shortNames[pkg.id]) || pkg.title;
          const statusBadge = locked
            ? '<span class="badge-tag-red">Terkunci</span>'
            : '<span class="badge-tag-green">Gratis</span>';
          const actionLabel = isLoggedIn ? 'Buka Paket &rarr;' : 'Mulai &rarr;';
          return `
            <div class="timeline-step-card is-package">
              <div class="timeline-icon-box">
                ${getTimelineIconSvg(iconName)}
              </div>
              <div class="timeline-track-body">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <span class="timeline-step-title">${landEsc(shortTitle)}</span>
                  ${statusBadge}
                </div>
                <div class="timeline-step-meta">${qCount} Soal &middot; ${pkg.minutes} Menit${subSummary ? ` &middot; ${landEsc(subSummary)}` : ''}</div>
              </div>
              <button type="button" class="timeline-step-btn" onclick="openPortalTabOrLogin('pkg', '${landEsc(pkg.id)}')">${actionLabel}</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function setTimelineTrack(trackId) {
    activeTimelineTrack = PACKAGE_SHOWCASE_TRACKS[trackId] ? trackId : 'skd';
    renderTimeline();
  }

  function ensureHeroCarouselRunning() {
    // Calm editorial hero: no auto-rotating text jitter
  }

  function getCategoryOfPackage(pkg) {
    if (pkg.isFullSKD) return 'skd';
    if (pkg.id && pkg.id.startsWith('skb_')) return 'skb';
    return 'drill';
  }

  function getPackageIconSpec(pkg, locked) {
    if (pkg.private674) return { icon: 'award', tone: 'tone-warm' };
    if (pkg.isFullSKD) return { icon: 'shield', tone: '' };
    if (pkg.id && pkg.id.startsWith('skb_')) return { icon: 'grad', tone: 'tone-slate' };
    if (!locked) return { icon: 'book', tone: 'tone-green' };
    return { icon: 'calc', tone: '' };
  }

  function getSubtestSummary(questionsForPkg) {
    const groups = {};
    questionsForPkg.forEach((q) => {
      const g = q.group || 'SOAL';
      groups[g] = (groups[g] || 0) + 1;
    });
    return Object.entries(groups).map(([k, v]) => `${k} ${v}`).join(' • ');
  }

  function formatCountdown(sec) {
    const s = Math.max(0, Math.round(sec));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function renderRecoveryBanner() {
    if (typeof document === 'undefined' || !window.Storage) return;
    const el = document.getElementById('examRecoveryBanner');
    if (!el) return;

    const activeUser = window.Storage.getActiveUser();
    const targetUserId = activeUser ? activeUser.id : 'ANON';
    const snap = typeof window.Storage.getActiveExamSnapshotForUser === 'function'
      ? window.Storage.getActiveExamSnapshotForUser(targetUserId)
      : window.Storage.getActiveExamSnapshot();

    if (!snap || !snap.pkgId) {
      if (!activeUser && typeof window.Storage.hasAccountSavedExam === 'function' && window.Storage.hasAccountSavedExam()) {
        el.classList.remove('hidden');
        el.innerHTML = `
          <div class="recovery-banner-inner">
            <div class="recovery-banner-info">
              <span class="recovery-pill">Sesi Tersimpan</span>
              <h3 class="recovery-title">Terdapat sesi simulasi yang belum selesai</h3>
              <p class="recovery-meta">Masuk ke akun peserta Anda untuk melanjutkan pengerjaan.</p>
            </div>
            <div class="recovery-banner-actions">
              <button type="button" class="btn btn-primary" onclick="openAuthModal(null, 'login')">Masuk Akun</button>
            </div>
          </div>
        `;
        return;
      }
      el.classList.add('hidden');
      el.innerHTML = '';
      return;
    }

    const pkgs = window.PACKAGES || [];
    const pkg = pkgs.find((p) => p.id === snap.pkgId);
    if (!pkg) {
      el.classList.add('hidden');
      el.innerHTML = '';
      return;
    }

    const allQ = window.ALL_QUESTIONS || [];
    const totalQ = allQ.filter(pkg.filter).length;
    const answeredCount = snap.answers ? Object.keys(snap.answers).length : 0;
    const isTimed = snap.mode !== 'study';
    const remainingSec = Math.max(0, Math.round(((Number(snap.examEndTime) || 0) - Date.now()) / 1000));
    const expired = isTimed && remainingSec <= 0;
    const timeLabel = !isTimed
      ? 'Tanpa Batas'
      : (expired ? '00:00:00 (Habis)' : formatCountdown(remainingSec));
    const resumeLabel = !isTimed
      ? 'Lanjutkan Latihan'
      : (expired ? 'Kunci &amp; Nilai Sesi' : 'Lanjutkan Ujian');

    el.classList.remove('hidden');
    el.innerHTML = `
      <div class="recovery-banner-inner ${expired ? 'is-expired' : ''}">
        <div class="recovery-banner-info">
          <span class="recovery-pill">${expired ? 'Waktu Habis' : 'Sesi Aktif Ditemukan'}</span>
          <h3 class="recovery-title">${landEsc(pkg.title)}</h3>
          <p class="recovery-meta">
            <strong>${!isTimed ? 'Latihan Mandiri' : 'Simulasi CAT'}</strong>
            &middot; Terjawab <strong>${answeredCount} / ${totalQ} soal</strong>
            &middot; Sisa Waktu <strong>${timeLabel}</strong>
          </p>
        </div>
        <div class="recovery-banner-actions">
          <button type="button" class="btn btn-primary" onclick="resumeSavedExam()">${resumeLabel}</button>
          <button type="button" class="btn btn-outline" onclick="discardSavedExam()">Buang Sesi</button>
        </div>
      </div>
    `;
  }

  function renderHeroAndAuthCTA() {
    if (typeof document === 'undefined') return;
    const ctaWrap = document.getElementById('heroAuthCtaBtn');
    if (!ctaWrap || !window.Storage) return;

    const user = window.Storage.getActiveUser();
    if (user) {
      const firstName = (user.nama || 'Peserta').split(' ')[0];
      ctaWrap.textContent = `Kartu Peserta (${firstName})`;
      ctaWrap.setAttribute('onclick', 'openUserProfileModal()');
    } else {
      ctaWrap.textContent = 'Daftar / Masuk Peserta';
      ctaWrap.setAttribute('onclick', 'openAuthModal()');
    }
  }

  function renderPersonalSummaryBar() {
    if (typeof document === 'undefined' || !window.Storage) return;
    const el = document.getElementById('personalSummaryBar');
    if (!el) return;

    const user = window.Storage.getActiveUser();
    const entries = user
      ? window.Storage.getHistory(user.id)
      : window.Storage.getHistory();

    const totalCompleted = entries.length;
    const skdAttempts = entries.filter((e) => e.isFullSKD);
    const highestSkd = skdAttempts.length
      ? Math.max(...skdAttempts.map((e) => Number(e.totalScore) || 0))
      : null;
    const latestSkd = skdAttempts.length ? skdAttempts[0] : null;
    const avgAccuracy = totalCompleted
      ? Math.round(entries.reduce((acc, e) => acc + (Number(e.percentage) || 0), 0) / totalCompleted)
      : null;

    let lastPgText = 'Belum Ada';
    let lastPgBadge = 'neutral';
    let lastPgSub = 'Coba Tryout SKD 110 soal';
    if (latestSkd && latestSkd.passingGrade) {
      if (latestSkd.passingGrade.isCompetitive) {
        lastPgText = 'Kompetitif';
        lastPgBadge = 'pass';
        lastPgSub = `Skor ${latestSkd.totalScore} (≥ 430)`;
      } else if (latestSkd.passingGrade.passAll) {
        lastPgText = 'Lulus PG';
        lastPgBadge = 'pass';
        lastPgSub = `Skor ${latestSkd.totalScore} (3/3 Subtes)`;
      } else {
        lastPgText = 'Belum PG';
        lastPgBadge = 'fail';
        lastPgSub = `Skor ${latestSkd.totalScore} — Evaluasi subtes`;
      }
    }

    const skdPctVs430 = highestSkd !== null ? Math.min(100, Math.round((highestSkd / 430) * 100)) : 0;

    el.innerHTML = `
      <div class="summary-stat-card">
        <span class="summary-stat-label">Sesi Selesai</span>
        <strong class="summary-stat-value">${totalCompleted}</strong>
        <span class="summary-stat-sub">${user ? `${landEsc((user.nama || 'Peserta').split(' ')[0])} &middot; ${landEsc(user.noPeserta)}` : 'Tersimpan di browser'}</span>
      </div>
      <div class="summary-stat-card">
        <span class="summary-stat-label">SKD Tertinggi</span>
        <strong class="summary-stat-value">${highestSkd !== null ? highestSkd : '-'} <span class="summary-stat-denom">/ 550</span></strong>
        <div class="mini-progress-bar"><span style="width:${skdPctVs430}%"></span></div>
        <span class="summary-stat-sub">${highestSkd !== null ? (highestSkd >= 430 ? 'Di atas target 430+' : `${430 - highestSkd} poin menuju 430`) : 'Target 3x formasi: ≥ 430'}</span>
      </div>
      <div class="summary-stat-card">
        <span class="summary-stat-label">Status PG Terakhir</span>
        <strong class="summary-stat-value pg-status-${lastPgBadge}">${lastPgText}</strong>
        <span class="summary-stat-sub">${landEsc(lastPgSub)}</span>
      </div>
      <div class="summary-stat-card">
        <span class="summary-stat-label">Rata-Rata Akurasi</span>
        <strong class="summary-stat-value">${avgAccuracy !== null ? `${avgAccuracy}%` : '-'}</strong>
        <span class="summary-stat-sub">${totalCompleted ? `Dari ${totalCompleted} percobaan` : 'Belum ada riwayat'}</span>
      </div>
    `;
  }

  function renderFilterBar() {
    if (typeof document === 'undefined') return;
    const pillsEl = document.getElementById('pkgFilterPills');
    if (!pillsEl) return;

    const pkgs = window.PACKAGES || [];
    const counts = { all: pkgs.length, skd: 0, drill: 0, skb: 0 };
    pkgs.forEach((p) => {
      counts[getCategoryOfPackage(p)]++;
    });

    const defs = [
      { id: 'all', label: `Semua Paket (${counts.all})` },
      { id: 'skd', label: `Simulasi SKD Full (${counts.skd})` },
      { id: 'drill', label: `Drill Fokus &amp; FR (${counts.drill})` },
      { id: 'skb', label: `SKB Teknis &amp; Pendidik (${counts.skb})` }
    ];

    pillsEl.innerHTML = defs
      .map((d) => `
        <button type="button" class="filter-pill ${activeCategory === d.id ? 'active' : ''}" onclick="setPackageCategory('${d.id}')">
          ${d.label}
        </button>
      `)
      .join('');

    const freeBtn = document.getElementById('btnToggleFreeOnly');
    if (freeBtn) freeBtn.classList.toggle('active', freeOnly);

    const btnList = document.getElementById('btnPkgViewList');
    const btnGrid = document.getElementById('btnPkgViewCompact');
    if (btnList) btnList.classList.toggle('active', viewMode === 'list');
    if (btnGrid) btnGrid.classList.toggle('active', viewMode === 'grid');
  }

  function getBestAttemptMap() {
    const map = {};
    if (!window.Storage) return map;
    const user = window.Storage.getActiveUser();
    const entries = user ? window.Storage.getHistory(user.id) : [];
    entries.forEach((entry) => {
      if (!entry || !entry.pkgId) return;
      const prev = map[entry.pkgId];
      if (!prev || (Number(entry.totalScore) || 0) > (Number(prev.totalScore) || 0)) {
        map[entry.pkgId] = entry;
      }
    });
    return map;
  }

  function renderPackages() {
    if (typeof document === 'undefined') return;
    renderFilterBar();
    const container = document.getElementById('packageList');
    if (!container) return;

    container.classList.toggle('is-list-mode', viewMode === 'list');
    container.classList.toggle('is-grid-mode', viewMode === 'grid');

    const pkgs = window.PACKAGES || [];
    const allQ = window.ALL_QUESTIONS || [];
    const bestMap = getBestAttemptMap();
    const qLower = searchQuery.trim().toLowerCase();

    const filtered = pkgs.filter((pkg) => {
      const catOk = activeCategory === 'all' || getCategoryOfPackage(pkg) === activeCategory;
      if (!catOk) return false;
      if (freeOnly) {
        const locked = typeof window.isPackageLocked === 'function' ? window.isPackageLocked(pkg.id) : false;
        if (locked) return false;
      }
      if (!qLower) return true;
      const hay = `${pkg.title} ${pkg.desc} ${pkg.tag} ${pkg.id}`.toLowerCase();
      return hay.includes(qLower);
    });

    if (!filtered.length) {
      container.innerHTML = `
        <div class="empty-state-box" style="grid-column: 1 / -1;">
          <p>Tidak ada paket yang cocok dengan filter saat ini${searchQuery ? ` ("<strong>${landEsc(searchQuery)}</strong>")` : ''}.</p>
          <button type="button" class="btn btn-secondary" onclick="resetPackageFilters()">Tampilkan Semua Paket</button>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered
      .map((pkg) => {
        const matchedQuestions = allQ.filter(pkg.filter);
        const qCount = matchedQuestions.length;
        const subtestText = getSubtestSummary(matchedQuestions);
        const locked = typeof window.isPackageLocked === 'function' ? window.isPackageLocked(pkg.id) : false;
        const best = bestMap[pkg.id];
        const iconSpec = getPackageIconSpec(pkg, locked);

        const bestBadgeHtml = best
          ? `<span class="pkg-best-badge" title="Skor terbaik Anda">Terbaik: ${best.totalScore}/${best.maxScore} (${best.percentage}%)</span>`
          : '';

        const pgBadgeHtml = pkg.isFullSKD
          ? '<span class="pkg-meta-chip pg">PG 65/80/166</span>'
          : (pkg.subtestPg && pkg.subtestPg.group
            ? `<span class="pkg-meta-chip pg">PG ${landEsc(pkg.subtestPg.group)} &ge; ${pkg.subtestPg.cutoff}</span>`
            : '');

        const lockBadgeHtml = locked
          ? `<span class="badge-tag-red">${pkg.private674 ? 'EKSKLUSIF &bull; TERKUNCI' : 'TERKUNCI'}</span>`
          : '<span class="badge-tag-green">GRATIS</span>';

        const actionsHtml = locked
          ? `
            <button type="button" class="btn btn-primary" onclick="openLockedPackage('${landEsc(pkg.id)}', 'cat')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>
              Buka CAT
            </button>
            <button type="button" class="btn btn-outline" onclick="openLockedPackage('${landEsc(pkg.id)}', 'study')">Latihan</button>
          `
          : `
            <button type="button" class="btn btn-primary" onclick="openPrepModal('${landEsc(pkg.id)}')">Mulai CAT</button>
            <button type="button" class="btn btn-secondary" onclick="startDirectPackage('${landEsc(pkg.id)}', 'study')">Latihan</button>
          `;

        return `
          <div class="package-card ${pkg.featured ? 'featured' : ''}">
            <div class="pkg-row-icon ${iconSpec.tone}">
              ${getTimelineIconSvg(iconSpec.icon)}
            </div>
            <div class="pkg-row-main">
              <div class="pkg-row-topline">
                <span class="pkg-badge">${landEsc(pkg.tag)}</span>
                ${lockBadgeHtml}
              </div>
              <h3 class="pkg-title">${landEsc(pkg.title)}</h3>
              <div class="pkg-meta-row">
                <span class="pkg-meta-chip">${qCount} Soal</span>
                <span class="pkg-meta-chip">${pkg.minutes} Menit</span>
                ${subtestText ? `<span class="pkg-meta-chip sub">${landEsc(subtestText)}</span>` : ''}
                ${pgBadgeHtml}
                ${bestBadgeHtml}
                <button type="button" class="pkg-detail-toggle" onclick="togglePkgDesc(this)">Kisi-kisi &#9662;</button>
              </div>
              <p class="pkg-desc">${landEsc(pkg.desc)}</p>
            </div>
            <div class="pkg-footer">
              ${actionsHtml}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function setPackageCategory(cat) {
    activeCategory = cat || 'all';
    renderPackages();
  }

  function toggleFreeOnlyPackages() {
    freeOnly = !freeOnly;
    renderPackages();
  }

  function setPackageViewMode(mode) {
    viewMode = mode === 'grid' ? 'grid' : 'list';
    renderPackages();
  }

  function togglePkgDesc(btn) {
    if (!btn || !btn.closest) return;
    const card = btn.closest('.package-card');
    const descEl = card ? card.querySelector('.pkg-desc') : null;
    if (!descEl) return;
    const expanded = descEl.classList.toggle('is-expanded');
    btn.innerHTML = expanded ? 'Tutup &#9652;' : 'Kisi-kisi &#9662;';
  }

  function setPackageSearch(val) {
    searchQuery = val || '';
    const clearBtn = document.getElementById('btnClearPkgSearch');
    if (clearBtn) clearBtn.classList.toggle('hidden', !searchQuery.trim());
    renderPackages();
  }

  function resetPackageFilters() {
    activeCategory = 'all';
    searchQuery = '';
    freeOnly = false;
    const input = document.getElementById('pkgSearchInput');
    if (input) input.value = '';
    const clearBtn = document.getElementById('btnClearPkgSearch');
    if (clearBtn) clearBtn.classList.add('hidden');
    renderPackages();
  }

  function refresh() {
    renderHeroSlide();
    ensureHeroCarouselRunning();
    renderRecoveryBanner();
    renderHeroAndAuthCTA();
    renderPersonalSummaryBar();
    renderPackages();
    renderTimeline();
  }

  return {
    refresh,
    renderHeroSlide,
    setHeroSlide,
    nextHeroSlide,
    prevHeroSlide,
    renderTimeline,
    setTimelineTrack,
    renderRecoveryBanner,
    renderHeroAndAuthCTA,
    renderPersonalSummaryBar,
    renderPackages,
    setPackageCategory,
    toggleFreeOnlyPackages,
    setPackageViewMode,
    togglePkgDesc,
    setPackageSearch,
    resetPackageFilters
  };
})();

if (typeof window !== 'undefined') {
  window.Landing = Landing;
  window.setPackageCategory = (cat) => Landing.setPackageCategory(cat);
  window.toggleFreeOnlyPackages = () => Landing.toggleFreeOnlyPackages();
  window.setPackageViewMode = (mode) => Landing.setPackageViewMode(mode);
  window.togglePkgDesc = (btn) => Landing.togglePkgDesc(btn);
  window.setPackageSearch = (val) => Landing.setPackageSearch(val);
  window.resetPackageFilters = () => Landing.resetPackageFilters();
  window.setHeroSlide = (idx) => Landing.setHeroSlide(idx);
  window.nextHeroSlide = () => Landing.nextHeroSlide();
  window.prevHeroSlide = () => Landing.prevHeroSlide();
  window.setTimelineTrack = (trackId) => Landing.setTimelineTrack(trackId);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Landing };
}
