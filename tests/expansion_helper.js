/**
 * tests/expansion_helper.js
 * Shared Opaque-Box Sandbox Helper & Canonical Kisi-Kisi Oracle for R1–R4 Expansion Tests.
 * NOT a test suite itself — required by Tier 1–4 expansion suites.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createMockEnvironment } = require('./harness');

const ROOT_DIR = path.resolve(__dirname, '..');

const TIU_VERBAL_MATERI = [
  'Verbal Analogi - 2 Kata',
  'Verbal Analogi - Kalimat',
  'Verbal Silogisme - 2 Premis',
  'Verbal Silogisme - 3 Premis',
  'Verbal Silogisme - 2 Premis - Narasi',
  'Verbal Silogisme - 3 Premis - Narasi',
  'Verbal Analitis - Memperkuat/Memperlemah Argumen',
  'Verbal Analitis - Susunan & Posisi',
  'Verbal Analitis - Urutan & Peringkat',
  'Verbal Analitis - Jadwal',
  'Verbal Analitis - Logika Pernyataan',
  'Verbal Analitis - Distribusi & Kategori',
  'Verbal Analitis - Rute & Jalur'
];

const TIU_NUMERIK_MATERI = [
  'Numerik Deret Angka - 1 Towew',
  'Numerik Deret Angka - 2 Towew',
  'Numerik Deret Angka - 3 Towew',
  'Numerik Deret Angka - Hijab',
  'Numerik Deret Angka - Template',
  'Numerik Deret Angka - Campuran',
  'Numerik Deret Angka - Fibonacci',
  'Numerik Deret Angka - Matriks Deret',
  'Numerik Deret Angka - Pola Bilangan Tabel',
  'Numerik Berhitung - Operasi Hitung - Pecahan Sederhana',
  'Numerik Berhitung - Perkalian Setara',
  'Numerik Berhitung - Pembagian Setara',
  'Numerik Soal Cerita - Tabel Pernyataan - Kombinasi Pernyataan',
  'Numerik Soal Cerita - Tabel Pernyataan - Kombinasi Optimal',
  'Numerik Soal Cerita - Rata-rata',
  'Numerik Soal Cerita - Perbandingan Senilai dan Berbalik',
  'Numerik Soal Cerita - Polemik Proyek',
  'Numerik Soal Cerita - JKW (Jarak, Kecepatan, Waktu)',
  'Numerik Soal Cerita - VDW (Volume, Debit, Waktu)',
  'Numerik Soal Cerita - Tabel',
  'Numerik Soal Cerita - Aritmatika Sosial',
  'Numerik Perbandingan Kuantitatif - Kecukupan Data - Aljabar',
  'Numerik Perbandingan Kuantitatif - Kecukupan Data - Bilangan',
  'Numerik Perbandingan Kuantitatif - Kecukupan Data - Soal Cerita',
  'Numerik Perbandingan Kuantitatif - Hubungan 2 Variabel dan Tabel - Berhitung',
  'Numerik Perbandingan Kuantitatif - Hubungan 2 Variabel dan Tabel - Soal Cerita'
];

const TIU_FIGURAL_MATERI = [
  'Figural - Analogi',
  'Figural - Ketidaksamaan',
  'Figural - Serial',
  'Figural - Matriks (9 Kotak)'
];

const CANONICAL_KISI_MATERI = {
  twk: [
    'Nasionalisme',
    'Integritas',
    'Bela Negara',
    'Pilar Negara: Pancasila',
    'Pilar Negara: UUD RI 1945',
    'Pilar Negara: NKRI',
    'Pilar Negara: Bhinneka Tunggal Ika',
    'Bahasa Negara'
  ],
  tiu: [...TIU_VERBAL_MATERI, ...TIU_NUMERIK_MATERI, ...TIU_FIGURAL_MATERI],
  tkp: [
    'Pelayanan Publik',
    'Jejaring Kerja',
    'Sosial Budaya',
    'Teknologi, Informasi, & Komunikasi',
    'Profesionalisme',
    'Anti Radikalisme'
  ]
};

const ALL_EXPANSION_PACKAGE_IDS = [
  'twk_drill',
  'tiu_drill',
  'tkp_drill',
  'fokus_twk_pdf',
  'fokus_twk_pdf_2',
  'fokus_tiu_pdf',
  'fokus_tiu_pdf_numerik',
  'fokus_tiu_pdf_figural',
  'fokus_tkp_pdf',
  'kisi_twk_2026',
  'kisi_tiu_verbal_2026',
  'kisi_tiu_numerik_1_2026',
  'kisi_tiu_numerik_2_2026',
  'kisi_tiu_figural_2026',
  'kisi_tkp_2026'
];

const NEW_OPEN_PACKAGE_IDS = [
  'twk_drill',
  'tiu_drill',
  'tkp_drill',
  'fokus_twk_pdf',
  'fokus_tiu_pdf',
  'fokus_tkp_pdf',
  'kisi_twk_2026'
];

const SKB_LOCKED_IDS = ['skb_p4', 'skb_hots', 'skb_prakom', 'skb_ptp_guru'];
const FULL_SKD_IDS = ['skd_hots', 'skd_p1', 'skd_p2', 'skd_p3'];
const PRIVATE_674_IDS = ['kepmen674_twk', 'kepmen674_tkp', 'kepmen674_tiu', 'kepmen674_full'];

const OPEN_PACKAGE_IDS = [
  'fr_bocoran',
  ...FULL_SKD_IDS,
  ...NEW_OPEN_PACKAGE_IDS
];

const LOCKED_PACKAGE_IDS = [
  'fokus_twk_pdf_2',
  'fokus_tiu_pdf_numerik',
  'fokus_tiu_pdf_figural',
  'kisi_tiu_verbal_2026',
  'kisi_tiu_numerik_1_2026',
  'kisi_tiu_numerik_2_2026',
  'kisi_tiu_figural_2026',
  'kisi_tkp_2026',
  ...SKB_LOCKED_IDS
];

const ALL_LOCKED_PACKAGE_IDS = [
  ...PRIVATE_674_IDS,
  ...LOCKED_PACKAGE_IDS
];

const REQUIRED_DOM_IDS = [
  'siteHeader', 'siteFooter', 'hdrPortalTitle', 'hdrPortalSubtitle',
  'catHeaderStats', 'statHdrLimit', 'statHdrTotal', 'statHdrAns', 'statHdrDoubt', 'statHdrEmpty',
  'examTimerWrapper', 'timerHours', 'timerMinutes', 'timerSeconds', 'examTimerDisplay',
  'btnHdrFinish', 'btnHdrMenu', 'btnHdrRegister', 'hdrUserMenuWrap', 'btnHdrUserWidget',
  'hdrUserDropdownMenu', 'hdrDropdownUserName', 'hdrDropdownUserNo', 'btnHdrDonasi', 'btnHdrTheme',
  'screenHome', 'homeHeroSection', 'heroTitleText', 'heroTagText', 'heroSubtitleText',
  'heroSlideDots', 'heroAuthCtaBtn', 'heroInteractiveStage',
  'landingStatsStrip', 'landingFeatureBento', 'landingPgSimulator', 'landingCommunityBanner', 'faqAccordionList',
  'homeSubNavStrip', 'homeContentWrap',
  'tabNavPkg', 'tabNavHist', 'tabNavCheat', 'tabNavFormasi', 'tabNavProfile',
  'topNavHome', 'topNavFormasi', 'topDeadlineReminderBar', 'sectionFormasi2026', 'formasiMonitorRoot', 'homeTabFormasi', 'formasiPortalSlot',
  'homeTabPkg', 'homeTabHist', 'homeTabCheat', 'homeTabProfile',
  'examRecoveryBanner', 'recoveryBannerContainer', 'userWelcomeBanner', 'personalSummaryBar',
  'pkgFilterPills', 'pkgSearchInput', 'btnClearPkgSearch', 'packageList', 'pkgSummaryBar',
  'timelineTrackPills', 'timelineBoardContainer',
  'historySummaryBar', 'historyScopeToggle', 'historyContainer',
  'materiLockBadge', 'materiLockBadge1', 'materiLockBadge2',
  'modalDonation', 'modalPasswordLock', 'lockModalTitle', 'lockModalDesc',
  'inputFeaturePassword', 'lockPasswordError', 'lockDonationNotice', 'btnLockWaRequest',
  'modalUserAuth', 'authQuickSwitchWrap', 'authQuickSwitchList',
  'authTabBtnLogin', 'authTabBtnRegister', 'authPaneLogin', 'authPaneRegister', 'authForgotPinPane',
  'formUserLogin', 'authLoginIdentifier', 'authLoginPin', 'authLoginError',
  'authInputNama', 'authInputEmail', 'authInputNoHp', 'authInputFormasi', 'authInputPin',
  'authInputFoto', 'authPinGeneratedHint', 'authRegisterError',
  'resetPinEmail', 'resetPinNoHp', 'resetPinNewPin', 'authResetError', 'authResetSuccess',
  'modalUserProfile', 'profileViewContent', 'profilePaneBiodata', 'profilePaneKartu',
  'btnProfileSegBiodata', 'btnProfileSegKartu', 'profilePinMaskedVal', 'btnProfileLogout',
  'cardAvatarFrame', 'cardAvatarInitial', 'cardAvatarPhoto', 'cardAvatarPlaceholder',
  'modalEditProfile', 'editProfileNama', 'editProfileNoHp', 'editProfileFormasi',
  'editProfilePin', 'editProfileFoto', 'editProfileError',
  'prepModal', 'prepModalBody', 'chkAgreeIntegrity', 'btnStartExamConfirmed',
  'prepCameraError', 'btnStartStudyFallback',
  'screenExam', 'proctorWarningBanner', 'proctorWarningBannerText', 'examGrid', 'qMainPanel',
  'examWatermarkLayer', 'qCounterText', 'qCategoryBadge', 'qSubtopicText',
  'btnFontDec', 'btnFontReset', 'btnFontInc', 'btnToggleExplain',
  'qContentScroll', 'qStemContainer', 'qOptionsContainer', 'qExplainContainer',
  'btnPrev', 'btnDoubt', 'btnClearAns', 'btnNext',
  'btnPrevQ', 'btnDoubtQ', 'btnNextQ',
  'examShortcutHint', 'examSidebarCol', 'proctorCard', 'proctorStatusBadge', 'proctorStatusText',
  'proctorVideo', 'proctorTargetOverlay', 'proctorPlaceholder', 'proctorViolationsBadge',
  'navSoalCard', 'examSideNama', 'examSideNo', 'examSidePaket',
  'gridProgressText', 'subtestJumpBar', 'lgAnsCount', 'lgDbtCount', 'lgEmpCount',
  'btnToggleGridMobile', 'numGrid', 'qGridContainer', 'btnSidebarFinish', 'btnSidebarBackHistory',
  'screenResult', 'resTitle', 'resSubtitle', 'resVerdictBox', 'resIntegrityCard',
  'integritySummaryText', 'integrityBadgeStatus', 'resScoreTiles', 'resTieBreakerBox',
  'finishModal', 'bigModalStatAns', 'bigModalStatDoubt', 'bigModalStatEmpty',
  'bigModalTimeRemaining', 'finishNoticeBox',
  'fullscreenWarningModal', 'fsExitCountText', 'tabSwitchModal', 'tabSwitchCountText',
  'proctorSecurityToast', 'proctorSecurityToastText',
  'proctorPrivacyShield', 'proctorPrivacyShieldText',
  'floatingRobotDonation', 'btnBackToTop', 'a11yFloatingWrap', 'a11yPopoverCard',
  'btnA11yFont', 'btnA11yContrast'
];

function enhanceMockElement(el) {
  if (!el) return el;
  if (!el.style || typeof el.style.setProperty !== 'function') {
    const rawStyle = el.style || {};
    el.style = Object.assign(rawStyle, {
      setProperty(k, v) {
        this[k] = v;
      },
      removeProperty(k) {
        delete this[k];
      }
    });
  }
  if (typeof el.focus !== 'function') el.focus = () => {};
  if (typeof el.blur !== 'function') el.blur = () => {};
  if (typeof el.scrollIntoView !== 'function') el.scrollIntoView = () => {};
  if (typeof el.contains !== 'function') {
    el.contains = (other) => {
      if (el === other) return true;
      return (el.children || []).some((c) => (typeof c.contains === 'function' ? c.contains(other) : c === other));
    };
  }
  if (el.scrollTop === undefined) el.scrollTop = 0;
  return el;
}

function getIndexHtmlScriptSrcs() {
  const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const srcs = [];
  const regex = /<script\s+[^>]*src\s*=\s*["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = regex.exec(html)) !== null) {
    const src = m[1].trim();
    if (!/^https?:\/\//i.test(src) && !src.startsWith('//')) {
      srcs.push(src);
    }
  }
  return srcs;
}

function mountAppSandbox(opts = {}) {
  const mockEnv = createMockEnvironment();
  const { window: mockWin, document: mockDoc, localStorage, sessionStorage } = mockEnv;

  if (opts.localStorage && typeof opts.localStorage === 'object') {
    for (const [k, v] of Object.entries(opts.localStorage)) {
      localStorage.setItem(k, String(v));
    }
  }

  mockWin.location = {
    href: 'http://localhost/index.html' + (opts.search || ''),
    pathname: opts.pathname || '/index.html',
    search: opts.search || '',
    reload() {}
  };
  mockWin.history = {
    replaceState(_state, _title, nextUrl) {
      if (typeof nextUrl === 'string') {
        const qIdx = nextUrl.indexOf('?');
        mockWin.location.search = qIdx >= 0 ? nextUrl.slice(qIdx) : '';
      }
    }
  };
  mockWin._openedUrls = [];
  mockWin.scrollTo = () => {};
  mockWin.confirm = (msg) => {
    mockWin._lastConfirm = msg;
    return opts.confirmResponse !== undefined ? opts.confirmResponse : true;
  };
  mockWin.alert = (msg) => {
    mockWin._lastAlert = msg;
  };
  mockWin.open = (url) => {
    mockWin._openedUrls.push(url);
  };
  mockWin.navigator.mediaDevices = undefined;

  // Enhance MockDocument with documentElement, title, and enhanced elements
  mockDoc.title = 'Simulasi CAT BKN CPNS 2027';
  const docEl = enhanceMockElement(mockDoc.createElement('html'));
  mockDoc.documentElement = docEl;

  const origCreateElement = mockDoc.createElement.bind(mockDoc);
  mockDoc.createElement = (tag) => enhanceMockElement(origCreateElement(tag));
  enhanceMockElement(mockDoc.body);
  enhanceMockElement(mockDoc.head);

  const elementsById = new Map();
  for (const id of REQUIRED_DOM_IDS) {
    const el = mockDoc.createElement('div');
    el.id = id;
    if (id.includes('Modal') || id.startsWith('modal') || id === 'screenExam' || id === 'screenResult' || id === 'homeTabFormasi') {
      el.classList.add('hidden');
    }
    mockDoc.body.appendChild(el);
    elementsById.set(id, el);
  }

  const origGetById = mockDoc.getElementById.bind(mockDoc);
  mockDoc.getElementById = (id) => elementsById.get(id) || origGetById(id);

  // Track timers so cleanup() guarantees zero open handles
  const activeTimeouts = new Set();
  const activeIntervals = new Set();
  const consoleErrors = [];

  const trackedSetTimeout = (fn, ms, ...args) => {
    const id = setTimeout(() => {
      activeTimeouts.delete(id);
      try {
        if (typeof fn === 'function') fn(...args);
      } catch (err) {
        consoleErrors.push(`setTimeout error: ${err && err.stack ? err.stack : String(err)}`);
      }
    }, ms);
    activeTimeouts.add(id);
    return id;
  };
  const trackedClearTimeout = (id) => {
    activeTimeouts.delete(id);
    clearTimeout(id);
  };
  const trackedSetInterval = (fn, ms, ...args) => {
    const id = setInterval(() => {
      try {
        if (typeof fn === 'function') fn(...args);
      } catch (err) {
        consoleErrors.push(`setInterval error: ${err && err.stack ? err.stack : String(err)}`);
      }
    }, ms);
    activeIntervals.add(id);
    return id;
  };
  const trackedClearInterval = (id) => {
    activeIntervals.delete(id);
    clearInterval(id);
  };

  mockWin.setTimeout = trackedSetTimeout;
  mockWin.clearTimeout = trackedClearTimeout;
  mockWin.setInterval = trackedSetInterval;
  mockWin.clearInterval = trackedClearInterval;

  const sandboxConsole = {
    log: (...args) => {
      if (opts.forwardConsole) console.log(...args);
    },
    info: (...args) => {
      if (opts.forwardConsole) console.info(...args);
    },
    warn: (...args) => {
      if (opts.forwardConsole) console.warn(...args);
    },
    error: (...args) => {
      consoleErrors.push(args.map((a) => (a && a.stack ? a.stack : String(a))).join(' '));
    }
  };

  const sandbox = {
    window: mockWin,
    document: mockDoc,
    localStorage,
    sessionStorage,
    location: mockWin.location,
    history: mockWin.history,
    navigator: mockWin.navigator,
    URLSearchParams,
    alert: mockWin.alert,
    confirm: mockWin.confirm,
    prompt: mockWin.prompt,
    open: mockWin.open,
    scrollTo: mockWin.scrollTo,
    setTimeout: trackedSetTimeout,
    clearTimeout: trackedClearTimeout,
    setInterval: trackedSetInterval,
    clearInterval: trackedClearInterval,
    Date,
    Math,
    JSON,
    Object,
    Array,
    Map,
    Set,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURIComponent,
    decodeURIComponent,
    console: sandboxConsole
  };
  mockWin.window = mockWin;
  mockWin.self = mockWin;
  sandbox.self = mockWin;
  sandbox.globalThis = sandbox;

  const scriptSrcs = getIndexHtmlScriptSrcs();
  for (const relSrc of scriptSrcs) {
    const absPath = path.join(ROOT_DIR, relSrc);
    const code = fs.readFileSync(absPath, 'utf8');
    try {
      vm.runInNewContext(code, sandbox, { filename: absPath });
    } catch (err) {
      consoleErrors.push(`Script load error (${relSrc}): ${err && err.stack ? err.stack : String(err)}`);
    }
  }

  // Expose top-level lexical bindings (const/let/function in global VM scope) on window if needed
  if (opts.autoInit !== false && typeof mockWin.initApp === 'function') {
    try {
      mockWin.initApp();
    } catch (err) {
      consoleErrors.push(`initApp error: ${err && err.stack ? err.stack : String(err)}`);
    }
  }

  function cleanup() {
    for (const id of activeIntervals) clearInterval(id);
    activeIntervals.clear();
    for (const id of activeTimeouts) clearTimeout(id);
    activeTimeouts.clear();
    if (mockWin.Exam && typeof mockWin.Exam.stopTimerLoop === 'function') {
      try {
        mockWin.Exam.stopTimerLoop();
      } catch (_) {}
    }
  }

  return {
    sandbox,
    window: mockWin,
    document: mockDoc,
    storage: mockWin.Storage,
    localStorage,
    sessionStorage,
    consoleErrors,
    scriptSrcs,
    cleanup
  };
}

function extractAllCardHtmls(packageListHtml) {
  if (!packageListHtml) return [];
  const parts = String(packageListHtml).split(/<div class="package-card(?:\s+featured)?\s*">/g);
  return parts.slice(1).map((p) => '<div class="package-card">' + p);
}

function extractCardHtml(packageListHtml, pkgId) {
  const cards = extractAllCardHtmls(packageListHtml);
  const needle = `'${pkgId}'`;
  return cards.find((c) => c.includes(needle)) || null;
}

function extractSoalCounts(text) {
  const matches = [];
  const re = /(\d+)\s*Soal/gi;
  let m;
  while ((m = re.exec(String(text || ''))) !== null) {
    matches.push(Number(m[1]));
  }
  return matches;
}

module.exports = {
  ROOT_DIR,
  TIU_VERBAL_MATERI,
  TIU_NUMERIK_MATERI,
  TIU_FIGURAL_MATERI,
  CANONICAL_KISI_MATERI,
  ALL_EXPANSION_PACKAGE_IDS,
  NEW_OPEN_PACKAGE_IDS,
  OPEN_PACKAGE_IDS,
  LOCKED_PACKAGE_IDS,
  PRIVATE_674_IDS,
  ALL_LOCKED_PACKAGE_IDS,
  SKB_LOCKED_IDS,
  FULL_SKD_IDS,
  getIndexHtmlScriptSrcs,
  mountAppSandbox,
  extractAllCardHtmls,
  extractCardHtml,
  extractSoalCounts
};
