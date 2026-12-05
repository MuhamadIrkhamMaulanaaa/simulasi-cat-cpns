/**
 * tests/tier3_combinations/test_expansion_interactions.js
 * Tier 3 Cross-Feature Interaction Tests: Landing + Lock Gate + Exam + Scoring + History + index.html Parity
 */

const fs = require('fs');
const path = require('path');
const {
  createSuite,
  assert,
  assertEqual,
  assertIncludes
} = require('../harness');

const {
  ROOT_DIR,
  OPEN_PACKAGE_IDS,
  LOCKED_PACKAGE_IDS,
  PRIVATE_674_IDS,
  mountAppSandbox,
  extractCardHtml,
  extractSoalCounts
} = require('../expansion_helper');

const suite = createSuite('Tier 3: Cross-Feature Interactions (Landing x Lock Gate x Exam x History)');

let ctx = null;

suite.afterEach(() => {
  if (ctx) {
    ctx.cleanup();
    ctx = null;
  }
});

function registerActiveCandidate(win, suffix = '1') {
  const auth = win.createAuth(win.Storage, win);
  const res = auth.register({
    nama: `Kandidat Uji ${suffix}`,
    email: `kandidat${suffix}@cpns-lokal.id`,
    noHp: `0812345678${suffix.padStart(2, '0')}`,
    formasi: 'Analis Kebijakan',
    pin: '654321'
  });
  assertEqual(res.success, true, 'Candidate registration must succeed');
  return res.user;
}

// 1. openLockedPackage on all 12 open packages bypasses password modal & starts study
suite.test('Interaction: openLockedPackage(pkgId, "study") starts all 12 open packages directly without #modalPasswordLock', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  registerActiveCandidate(win, '1');

  for (const pkgId of OPEN_PACKAGE_IDS) {
    const pkg = (win.PACKAGES || []).find((p) => p.id === pkgId);
    assert(Boolean(pkg), `Package "${pkgId}" must exist`);

    const lockModal = doc.getElementById('modalPasswordLock');
    lockModal.classList.add('hidden');

    win.openLockedPackage(pkgId, 'study');

    assert(lockModal.classList.contains('hidden'), `#modalPasswordLock must stay hidden for open package "${pkgId}"`);
    const st = win.Exam.getState();
    assert(Boolean(st && st.isActive), `Exam must be active after opening "${pkgId}"`);
    assertEqual(st.pkg.id, pkgId, `Active exam pkg must be "${pkgId}"`);
    assertEqual(st.mode, 'study', `Mode must be study for "${pkgId}"`);
    assert(!doc.getElementById('screenExam').classList.contains('hidden'), '#screenExam must become visible');

    win.showScreen('home');
  }
});

// 2. openLockedPackage on all 12 locked packages opens #modalPasswordLock and unlocks only after password verification
suite.test('Interaction: openLockedPackage on all 12 locked packages opens #modalPasswordLock and requires CAT_CONFIG.featureAccessPassword', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  registerActiveCandidate(win, '2');

  for (const lockedId of LOCKED_PACKAGE_IDS) {
    const subCtx = mountAppSandbox();
    try {
      registerActiveCandidate(subCtx.window, '20');
      const lockModal = subCtx.document.getElementById('modalPasswordLock');
      assert(lockModal.classList.contains('hidden'), '#modalPasswordLock starts hidden');

      subCtx.window.openLockedPackage(lockedId, 'study');
      assert(!lockModal.classList.contains('hidden'), `#modalPasswordLock must open for locked package "${lockedId}"`);
      assert(subCtx.document.getElementById('screenExam').classList.contains('hidden'), '#screenExam must stay hidden while locked');

      // Wrong password keeps modal open and shows error
      subCtx.document.getElementById('inputFeaturePassword').value = 'salah-password';
      subCtx.window.verifyFeaturePassword();
      assert(!subCtx.document.getElementById('lockPasswordError').classList.contains('hidden'), 'Wrong password must display #lockPasswordError');
      assert(!lockModal.classList.contains('hidden'), 'Modal stays open on wrong password');

      // Correct password unlocks and launches study callback
      subCtx.document.getElementById('inputFeaturePassword').value = subCtx.window.CAT_CONFIG.featureAccessPassword;
      subCtx.window.verifyFeaturePassword();
      assert(lockModal.classList.contains('hidden'), 'Correct password must close #modalPasswordLock');
      assertEqual(subCtx.window.Exam.getState().pkg.id, lockedId, `Verified password must start "${lockedId}"`);
    } finally {
      subCtx.cleanup();
    }
  }
});

// 3. Landing filter ('drill') + search ('Kisi-Kisi', 'Fokus') narrows DOM cards accurately with GRATIS/TERKUNCI badges
suite.test('Interaction: Landing category filter + search accurately displays Kisi-Kisi & Fokus packages with expected GRATIS/TERKUNCI badges', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  const openSet = new Set(OPEN_PACKAGE_IDS);

  win.Landing.setPackageCategory('drill');
  win.Landing.setPackageSearch('Kisi-Kisi');
  const kisiHtml = doc.getElementById('packageList').innerHTML;

  for (const id of ['kisi_twk_2026', 'kisi_tiu_verbal_2026', 'kisi_tiu_numerik_1_2026', 'kisi_tiu_numerik_2_2026', 'kisi_tiu_figural_2026', 'kisi_tkp_2026']) {
    const card = extractCardHtml(kisiHtml, id);
    assert(Boolean(card), `Search "Kisi-Kisi" inside drill filter must include "${id}"`);
    const expectedBadge = openSet.has(id) ? 'GRATIS' : 'TERKUNCI';
    assertIncludes(card, expectedBadge, `Card "${id}" must show ${expectedBadge}`);
  }
  assertEqual(extractCardHtml(kisiHtml, 'skd_hots'), null, 'Search "Kisi-Kisi" must exclude skd_hots');
  assertEqual(extractCardHtml(kisiHtml, 'skb_p4'), null, 'Search "Kisi-Kisi" must exclude skb_p4');

  win.Landing.setPackageSearch('Fokus');
  const focusHtml = doc.getElementById('packageList').innerHTML;
  for (const id of ['fokus_twk_pdf', 'fokus_twk_pdf_2', 'fokus_tiu_pdf', 'fokus_tiu_pdf_numerik', 'fokus_tiu_pdf_figural', 'fokus_tkp_pdf', 'twk_drill', 'tiu_drill', 'tkp_drill']) {
    const card = extractCardHtml(focusHtml, id);
    assert(Boolean(card), `Search "Fokus" inside drill filter must include "${id}"`);
    const expectedBadge = openSet.has(id) ? 'GRATIS' : 'TERKUNCI';
    assertIncludes(card, expectedBadge, `Card "${id}" must show ${expectedBadge}`);
  }
});

// 4. Exam + Scoring + History loop on fokus_twk_pdf, fokus_tiu_pdf, fokus_tkp_pdf
suite.test('Interaction: fokus_twk_pdf, fokus_tiu_pdf, fokus_tkp_pdf run end-to-end through Exam -> Finish -> Result -> History', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  const user = registerActiveCandidate(win, '4');

  for (const id of ['fokus_twk_pdf', 'fokus_tiu_pdf', 'fokus_tkp_pdf']) {
    const pkg = (win.PACKAGES || []).find((p) => p.id === id);
    assert(Boolean(pkg), `Package "${id}" must exist`);

    win.startDirectPackage(id, 'study');
    const st = win.Exam.getState();
    assert(st.questions.length >= 10, `${id} must load >= 10 questions`);

    for (let i = 0; i < st.questions.length; i++) {
      win.jumpTo(i);
      const q = st.questions[i];
      win.selectOption(q.answer);
    }
    win.confirmFinishExam();

    assert(!doc.getElementById('screenResult').classList.contains('hidden'), `#screenResult must be visible after finishing ${id}`);
    assertIncludes(doc.getElementById('resVerdictBox').innerHTML, '100%', `${id} perfect score must render 100% mastery`);

    const hist = win.Storage.getHistory(user.id);
    assert(hist.some((e) => e.pkgId === id && e.pkgTitle === pkg.title), `Storage history must record raw title for ${id}`);
    const escapedTitle = String(pkg.title)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    assertIncludes(doc.getElementById('historyContainer').innerHTML, escapedTitle, `History table must include ${id}`);
  }
});

// 5. kisi_twk_2026 & kisi_tiu_figural_2026 render Figural inline <svg> into #qStemContainer during Exam & Review
suite.test('Interaction: kisi_tiu_figural_2026 Figural questions render inline <svg> into #qStemContainer and complete cleanly', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  registerActiveCandidate(win, '5');

  const kisiFig = (win.PACKAGES || []).find((p) => p.id === 'kisi_tiu_figural_2026');
  assert(Boolean(kisiFig), 'Package "kisi_tiu_figural_2026" must exist');

  win.startDirectPackage('kisi_tiu_figural_2026', 'study');
  const st = win.Exam.getState();
  assertEqual(st.questions.length, 20, 'kisi_tiu_figural_2026 must load 20 questions');

  const figuralIdx = st.questions.findIndex((q) => /^Figural\s*-/i.test(q.subtopic));
  assert(figuralIdx >= 0, 'kisi_tiu_figural_2026 must contain Figural questions');

  win.jumpTo(figuralIdx);
  const stemHtml = doc.getElementById('qStemContainer').innerHTML;
  assertIncludes(stemHtml, '<svg', 'Exam.renderQuestion must inject inline <svg into #qStemContainer for Figural items');
  assertIncludes(stemHtml, '</svg>', 'Rendered #qStemContainer must contain closing </svg>');

  // Also verify kisi_twk_2026 loads 40 Qs and renders subtopic badge
  win.startDirectPackage('kisi_twk_2026', 'study');
  assertEqual(win.Exam.getState().questions.length, 40, 'kisi_twk_2026 must load 40 questions');
  assert(doc.getElementById('qSubtopicText').textContent.length > 0, '#qSubtopicText must display materi name');
});

// 6. kisi_tkp_2026 renders weighted 1-5 breakdown in #qExplainContainer & reconstructs mistake review
suite.test('Interaction: kisi_tkp_2026 renders weighted TKP breakdown and supports onlyMistakes review mode from History', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  const user = registerActiveCandidate(win, '6');

  const kisiTkp = (win.PACKAGES || []).find((p) => p.id === 'kisi_tkp_2026');
  assert(Boolean(kisiTkp), 'Package "kisi_tkp_2026" must exist');

  win.startDirectPackage('kisi_tkp_2026', 'study');
  const st = win.Exam.getState();
  assertEqual(st.questions.length, 30, 'kisi_tkp_2026 must load 30 questions');

  // Answer Q0 with a 3-pt option, Q1..Q29 with 5-pt option
  const q0 = st.questions[0];
  const threePtOpt = ['A', 'B', 'C', 'D', 'E'].find((l) => q0.scores[l] === 3);
  win.selectOption(threePtOpt);

  const explainHtml = doc.getElementById('qExplainContainer').innerHTML;
  assertIncludes(explainHtml, 'Skor Opsi:', 'TKP study mode must display weighted Skor Opsi breakdown');

  for (let i = 1; i < st.questions.length; i++) {
    win.jumpTo(i);
    win.selectOption(st.questions[i].answer);
  }
  win.confirmFinishExam();

  const hist = win.Storage.getHistory(user.id);
  assertEqual(hist.length, 1, 'History must record 1 entry');
  assertEqual(hist[0].totalScore, 3 + 29 * 5, 'Total TKP score must be 148 (3 + 145)');

  // Open mistake-only review via History
  win.History.reviewEntry(hist[0].id, true);
  const reviewSt = win.Exam.getState();
  assertEqual(reviewSt.mode, 'review', 'Must enter review mode');
  assertEqual(reviewSt.questions.length, 1, 'onlyMistakes review must isolate the 1 question with score < 5');
  assertEqual(reviewSt.questions[0].id, q0.id, 'Reviewed mistake question must be Q0');
});

// 7. Expanded twk_drill, tiu_drill, tkp_drill work through openLockedPackage('cat') -> openPrepModal -> fallback study
suite.test('Interaction: Expanded twk_drill, tiu_drill, tkp_drill open prepModal without password gate and launch via study fallback', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  registerActiveCandidate(win, '7');

  for (const drillId of ['twk_drill', 'tiu_drill', 'tkp_drill']) {
    const pkg = (win.PACKAGES || []).find((p) => p.id === drillId);
    assert(Boolean(pkg), `Package "${drillId}" must exist`);
    const expectedCount = (win.ALL_QUESTIONS || []).filter(pkg.filter).length;

    win.openLockedPackage(drillId, 'cat');
    assert(doc.getElementById('modalPasswordLock').classList.contains('hidden'), `Password modal must NOT open for ${drillId}`);
    assert(!doc.getElementById('prepModal').classList.contains('hidden'), `#prepModal must open for ${drillId}`);

    win.startStudyFallbackFromPrep();
    const st = win.Exam.getState();
    assertEqual(st.pkg.id, drillId, `Study fallback must launch ${drillId}`);
    assertEqual(st.questions.length, expectedCount, `${drillId} must load all ${expectedCount} expanded questions`);
  }
});

// 8. index.html static counts & HERO_SLIDES[0].tag match actual ALL_QUESTIONS.length and PACKAGES.length
suite.test('Interaction: index.html static counters (<title>, #heroTagText, #tabNavPkg, footer) and HERO_SLIDES match actual totals', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');

  const totalQ = (win.ALL_QUESTIONS || []).length;
  const totalPkgs = (win.PACKAGES || []).length;
  assert(totalQ > 610, `Total questions (${totalQ}) must reflect expansion beyond 610`);
  assert(totalPkgs >= 18, `Total packages (${totalPkgs}) must reflect expansion (>= 18)`);

  const titleMatch = html.match(/<title>[^<]*?(\d+)\s*Soal/i);
  assert(Boolean(titleMatch), '<title> must contain "<N> Soal" count');
  assertEqual(Number(titleMatch[1]), totalQ, `<title> Soal count (${titleMatch[1]}) must equal ALL_QUESTIONS.length (${totalQ})`);

  const heroStaticMatch = html.match(/id="heroTagText"[^>]*>[^<]*?(\d+)\s*Soal/i);
  assert(Boolean(heroStaticMatch), 'index.html #heroTagText must contain "<N> Soal"');
  assertEqual(Number(heroStaticMatch[1]), totalQ, `index.html #heroTagText count (${heroStaticMatch[1]}) must equal ${totalQ}`);

  const navPkgMatch = html.match(/id="tabNavPkg"[\s\S]*?Paket Ujian\s*\((\d+)\)/i);
  assert(Boolean(navPkgMatch), 'index.html #tabNavPkg must contain "Paket Ujian (<N>)"');
  assertEqual(Number(navPkgMatch[1]), totalPkgs, `index.html #tabNavPkg count (${navPkgMatch[1]}) must equal PACKAGES.length (${totalPkgs})`);

  const footerMatch = html.match(/(\d+)\s*Soal Terkurasi/i);
  assert(Boolean(footerMatch), 'index.html footer must contain "<N> Soal Terkurasi"');
  assertEqual(Number(footerMatch[1]), totalQ, `index.html footer count (${footerMatch[1]}) must equal ${totalQ}`);

  // Also verify Landing.refresh() dynamic HERO_SLIDES[0].tag rendered in #heroTagText
  const renderedHeroCounts = extractSoalCounts(doc.getElementById('heroTagText').innerHTML);
  assert(renderedHeroCounts.includes(totalQ), `HERO_SLIDES[0].tag rendered in #heroTagText must contain ${totalQ} Soal`);
});

// 9. Private KepmenPANRB 674/2026 password lock isolation & zero plaintext exposure
suite.test('Interaction: Private 674 packages reject ?admin=true and standard password, hide WA/donation prompts, and unlock only via owner password', () => {
  const ownerSecret = String.fromCharCode(83,117,107,53,51,115,67,101,80,101,101,78,101,83,50,48,50,54,33);

  // Zero plaintext secret in public source files
  for (const rel of ['index.html', 'js/config.js', 'js/app.js', 'data/packages.js', 'data/questions.js']) {
    const src = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
    assert(!src.includes(ownerSecret), `Plaintext owner password must NOT appear in ${rel}`);
  }

  // ?admin=true and FEATURE_UNLOCKED='true' must NOT unlock private 674 packages
  ctx = mountAppSandbox({
    search: '?admin=true',
    localStorage: { cat_skb_materi_unlocked: 'true' }
  });
  const { window: win, document: doc } = ctx;
  registerActiveCandidate(win, '9');

  for (const id of PRIVATE_674_IDS) {
    assertEqual(win.isPackageLocked(id), true, `Private package "${id}" must remain locked even under ?admin=true & FEATURE_UNLOCKED`);
  }

  // Opening kepmen674_twk opens private modal (hides WA button & donation box)
  win.openLockedPackage('kepmen674_twk', 'study');
  const lockModal = doc.getElementById('modalPasswordLock');
  assert(!lockModal.classList.contains('hidden'), '#modalPasswordLock must open for kepmen674_twk');
  assert(doc.getElementById('btnLockWaRequest').classList.contains('hidden'), '#btnLockWaRequest must be hidden in private674 mode');
  assert(doc.getElementById('lockDonationNotice').classList.contains('hidden'), '#lockDonationNotice must be hidden in private674 mode');

  // Standard featureAccessPassword must FAIL on private674 modal
  doc.getElementById('inputFeaturePassword').value = win.CAT_CONFIG.featureAccessPassword;
  win.verifyFeaturePassword();
  assert(!lockModal.classList.contains('hidden'), 'Standard password must NOT unlock kepmen674_twk');
  assert(!doc.getElementById('lockPasswordError').classList.contains('hidden'), 'Error shown on standard password');

  // Owner password unlocks all 4 private packages & starts study exam
  doc.getElementById('inputFeaturePassword').value = ownerSecret;
  win.verifyFeaturePassword();
  assert(lockModal.classList.contains('hidden'), 'Owner password closes modal');
  for (const id of PRIVATE_674_IDS) {
    assertEqual(win.isPackageLocked(id), false, `Owner password unlocks "${id}"`);
  }
  assertEqual(win.Exam.getState().pkg.id, 'kepmen674_twk', 'Launches kepmen674_twk');
  assertEqual(win.Exam.getState().questions.length, 30, 'kepmen674_twk loads 30 questions');

  // Manual re-lock restores lock on all 4 private packages
  win.showScreen('home');
  win.lockFeaturesManually();
  for (const id of PRIVATE_674_IDS) {
    assertEqual(win.isPackageLocked(id), true, `lockFeaturesManually must re-lock "${id}"`);
  }
});

// 10. KepmenPANRB 674/2026 Passing Grade evaluation (Subtest PG + Full SKD Umum/CumLaude/Disabilitas + Subtest Ordering)
suite.test('Interaction: KepmenPANRB 674/2026 subtest PG (65/166/80-85-60) & Full SKD 110 subtest ordering work accurately', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  registerActiveCandidate(win, '10');

  const scoring = win.createScoring();
  // Subtest PG checks
  const twkPkg = win.PACKAGES.find((p) => p.id === 'kepmen674_twk');
  assertEqual(scoring.evaluatePassingGrade({ TWK: 64 }, false, twkPkg.subtestPg).passAll, false, 'TWK 64 fails PG 65');
  assertEqual(scoring.evaluatePassingGrade({ TWK: 65 }, false, twkPkg.subtestPg).passAll, true, 'TWK 65 passes PG 65');

  const tkpPkg = win.PACKAGES.find((p) => p.id === 'kepmen674_tkp');
  assertEqual(scoring.evaluatePassingGrade({ TKP: 165 }, false, tkpPkg.subtestPg).passAll, false, 'TKP 165 fails PG 166');
  assertEqual(scoring.evaluatePassingGrade({ TKP: 166 }, false, tkpPkg.subtestPg).passAll, true, 'TKP 166 passes PG 166');

  const tiuPkg = win.PACKAGES.find((p) => p.id === 'kepmen674_tiu');
  const tiu80 = scoring.evaluatePassingGrade({ TIU: 80 }, false, tiuPkg.subtestPg);
  assertEqual(tiu80.passAll, true, 'TIU 80 passes Umum');
  assertEqual(tiu80.passCumlaudeDiaspora, false, 'TIU 80 fails CumLaude/Diaspora 85');
  assertEqual(tiu80.passDisabilitasPapua, true, 'TIU 80 passes Disabilitas/Papua 60');

  // Full SKD special schemes (Lampiran II KepmenPANRB 674/2026)
  const fullCumOnly = scoring.evaluatePassingGrade({ TWK: 60, TIU: 90, TKP: 165 }, true); // total = 315
  assertEqual(fullCumOnly.passAll, false, 'TWK 60 & TKP 165 fail Umum');
  assertEqual(fullCumOnly.passCumlaudeDiaspora, true, 'Total 315 >= 311 & TIU 90 >= 85 passes CumLaude/Diaspora');
  assertEqual(fullCumOnly.passDisabilitasPapua, true, 'Total 315 >= 286 & TIU 90 >= 60 passes Disabilitas/Papua');

  // Verify kepmen674_full subtest ordering TWK (0..29) -> TIU (30..64) -> TKP (65..109) & Result rendering
  win.startDirectPackage('kepmen674_full', 'study');
  const st = win.Exam.getState();
  assertEqual(st.questions.length, 110, 'kepmen674_full loads 110 questions');
  assert(st.questions.slice(0, 30).every((q) => q.group === 'TWK'), 'Questions 1..30 must be TWK');
  assert(st.questions.slice(30, 65).every((q) => q.group === 'TIU'), 'Questions 31..65 must be TIU');
  assert(st.questions.slice(65, 110).every((q) => q.group === 'TKP'), 'Questions 66..110 must be TKP');

  win.confirmFinishExam();
  assertIncludes(doc.getElementById('resTieBreakerBox').innerHTML, 'Cum Laude', 'Result renders Cum Laude & Diaspora scheme status');
  assertIncludes(doc.getElementById('resTieBreakerBox').innerHTML, 'Disabilitas', 'Result renders Disabilitas & Papua scheme status');
});

// 11. UiMoments interactive landing overhaul: Mini-Tes 3 Soal, KPI 500+, Bento AI/674/Group, PG Simulator & FAQ Accordion
suite.test('Interaction: UiMoments renders interactive Mini-Tes, 500+ KPI strip, AI Security demo, PG 674/2026 Simulator, Group link & FAQ accordion', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc, consoleErrors } = ctx;

  assert(Boolean(win.UiMoments), 'window.UiMoments must be mounted');
  assertIncludes(doc.getElementById('landingStatsStrip').innerHTML, '500+', 'KPI strip must show 500+ registered web accounts');
  assertIncludes(doc.getElementById('landingStatsStrip').innerHTML, '1.300+', 'KPI strip must show 1.300+ WA group participants');
  assertIncludes(doc.getElementById('landingCommunityBanner').innerHTML, 'https://chat.whatsapp.com/GLZnlPPEzBMIV5nqrDjgkF?s=cl&amp;p=a&amp;iam=2', 'Community banner must link official WhatsApp group');

  // Verify 5 options A-E in Hero Mini-Tes & Indonesia archipelago SVG asset
  const initialStageHtml = doc.getElementById('heroInteractiveStage').innerHTML;
  for (const optKey of ['A', 'B', 'C', 'D', 'E']) {
    assertIncludes(initialStageHtml, `<span class="mini-opt-key">${optKey}</span>`, `Mini-Tes must render option ${optKey}`);
  }
  assert(fs.existsSync(path.join(ROOT_DIR, 'assets', 'indonesia-map.svg')), 'assets/indonesia-map.svg must exist');
  const htmlIndex = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assertIncludes(htmlIndex, 'Kementerian Pendidikan Tinggi, Sains, dan Teknologi', 'Formasi dropdown includes 15 ministries');
  assertIncludes(htmlIndex, 'Badan Gizi Nasional (BGN)', 'Formasi dropdown includes 9 central agencies');

  // Interactive 3-question Mini-Tes in Hero
  win.UiMoments.selectMiniAnswer('MINI_TWK', 'A');
  win.UiMoments.nextMiniQuestion();
  win.UiMoments.selectMiniAnswer('MINI_TIU', 'B');
  win.UiMoments.nextMiniQuestion();
  win.UiMoments.selectMiniAnswer('MINI_TKP', 'A');
  win.UiMoments.nextMiniQuestion();
  assertIncludes(doc.getElementById('heroInteractiveStage').innerHTML, '15', 'All-correct Mini-Tes must score 15/15');

  // Interactive Feature Bento tabs & Privacy Shield demo
  win.UiMoments.setFeatureTab('security');
  win.UiMoments.toggleShieldPreview();
  assertIncludes(doc.getElementById('landingFeatureBento').innerHTML, 'is-shielded', 'Security tab must activate interactive blur shield preview');
  win.UiMoments.setFeatureTab('kepmen674');
  assertIncludes(doc.getElementById('landingFeatureBento').innerHTML, '20 November 2026', 'KepmenPANRB 674/2026 tab must cite 20 November 2026');

  // Interactive Passing Grade Simulator across schemes
  win.UiMoments.setPgScheme('cumlaude');
  win.UiMoments.updatePgSlider('twk', 60);
  win.UiMoments.updatePgSlider('tiu', 90);
  win.UiMoments.updatePgSlider('tkp', 165);
  assertIncludes(doc.getElementById('landingPgSimulator').innerHTML, 'LULUS AMBANG BATAS CUM LAUDE', 'PG Simulator evaluates Cum Laude & Diaspora accurately');

  // Interactive 2-col '+' FAQ Accordion & Official BKN Schedule + SSCASN link
  win.UiMoments.toggleFaqAccordion(1);
  assertIncludes(doc.getElementById('faqAccordionList').innerHTML, 'aria-expanded="true"', 'FAQ accordion toggles open state');
  assertIncludes(doc.getElementById('faqAccordionList').innerHTML, 'faq-plus-svg', 'FAQ uses centered geometric SVG plus icon');
  assertIncludes(doc.getElementById('landingPgSimulator').innerHTML, 'Jadwal Resmi BKN', 'PG Simulator section includes Official BKN Schedule');
  assertIncludes(doc.getElementById('landingPgSimulator').innerHTML, 'https://sscasn.bkn.go.id/', 'BKN Schedule links directly to official sscasn.bkn.go.id');
  assertIncludes(doc.getElementById('landingCommunityBanner').innerHTML, 'community-visual-invite', 'Community banner renders animated right-hand visual card');
  assert(fs.existsSync(path.join(ROOT_DIR, 'assets', 'community-group.png')), 'assets/community-group.png must exist');
  assertIncludes(doc.getElementById('landingCommunityBanner').innerHTML, 'assets/community-group.png', 'Community banner renders uploaded community-group.png illustration');
  assert(!doc.getElementById('landingCommunityBanner').innerHTML.includes('comm-avatar-stack'), 'Legacy IR/AN/DW avatar stack must be replaced');

  // Verify Tryout ("TO") packages precede all Drill / Bank Soal packages in PACKAGES & #packageList
  const pkgIds = (win.PACKAGES || []).map((p) => p.id);
  const toIds = ['skd_hots', 'skd_p1', 'skd_p2', 'skd_p3', 'kepmen674_full', 'skb_p4', 'fokus_twk_pdf', 'fokus_tiu_pdf', 'fokus_tkp_pdf'];
  const drillIds = ['fr_bocoran', 'twk_drill', 'tiu_drill', 'tkp_drill', 'kisi_twk_2026', 'skb_hots', 'skb_prakom', 'skb_ptp_guru'];
  const maxToIdx = Math.max(...toIds.map((id) => pkgIds.indexOf(id)));
  const minDrillIdx = Math.min(...drillIds.map((id) => pkgIds.indexOf(id)));
  assert(maxToIdx < minDrillIdx, `All Tryout packages (max idx ${maxToIdx}) must appear before Drill/Bank packages (min idx ${minDrillIdx})`);

  win.Landing.resetPackageFilters();
  const fullPkgListHtml = doc.getElementById('packageList').innerHTML;
  assert(fullPkgListHtml.indexOf("openPrepModal('skd_hots')") < fullPkgListHtml.indexOf("openPrepModal('twk_drill')"), 'Rendered #packageList places Tryout SKD above Bank Drill');
  assert(fullPkgListHtml.indexOf("openPrepModal('fokus_tkp_pdf')") < fullPkgListHtml.indexOf("openPrepModal('fr_bocoran')"), 'Rendered #packageList places Tryout Fokus above Drill Bocoran');

  // Verify Indonesia SVG map contains all 38 provincial capitals + IKN (and replaces generic BKN Pusat)
  const mapSvg = fs.readFileSync(path.join(ROOT_DIR, 'assets', 'indonesia-map.svg'), 'utf8');
  assert(!mapSvg.includes('BKN Pusat'), 'indonesia-map.svg must use provincial capital names instead of BKN Pusat');
  const expectedCapitals = [
    'Banda Aceh', 'Medan', 'Padang', 'Pekanbaru', 'Tanjungpinang', 'Jambi', 'Bengkulu', 'Palembang', 'Pangkalpinang', 'Bandar Lampung',
    'Serang', 'Jakarta', 'Bandung', 'Semarang', 'Yogyakarta', 'Surabaya',
    'Denpasar', 'Mataram', 'Kupang',
    'Pontianak', 'Palangka Raya', 'Banjarbaru', 'Samarinda', 'Tanjung Selor', 'IKN',
    'Manado', 'Gorontalo', 'Palu', 'Mamuju', 'Makassar', 'Kendari',
    'Sofifi', 'Ambon',
    'Sorong', 'Manokwari', 'Nabire', 'Jayapura', 'Wamena', 'Merauke'
  ];
  for (const cap of expectedCapitals) {
    assertIncludes(mapSvg, `>${cap}</text>`, `indonesia-map.svg must plot provincial capital "${cap}"`);
  }

  // Verify Preview Ruang Ujian uses interactive AI/Anti-SS/Timer simulator (no stock photo) & shares fixed panel class
  win.UiMoments.setHeroVisualTab('visual');
  const visualStageHtml = doc.getElementById('heroInteractiveStage').innerHTML;
  assert(!visualStageHtml.includes('hero-candidates.jpg'), 'Preview Ruang Ujian must not use people stock photo');
  assertIncludes(visualStageHtml, 'hero-stage-fixed-panel', 'Preview Ruang Ujian uses locked height panel');
  assertIncludes(visualStageHtml, 'AI Kamera Lokal', 'Preview Ruang Ujian explains local AI');
  win.UiMoments.setPreviewSubMode('antiss');
  win.UiMoments.togglePreviewShield();
  assertIncludes(doc.getElementById('heroInteractiveStage').innerHTML, 'is-blurred', 'Preview Anti-SS simulates blur shield');
  win.UiMoments.setPreviewSubMode('timer');
  assertIncludes(doc.getElementById('heroInteractiveStage').innerHTML, 'Waktu 100 Menit', 'Preview Timer explains 100-minute wall-clock');
  win.UiMoments.setHeroVisualTab('mini');

  win.UiMoments.toggleScheduleStep(0);
  assertIncludes(doc.getElementById('landingPgSimulator').innerHTML, 'Pengumuman Seleksi', 'BKN Schedule renders official stages');

  // Logged-in portal Free-Only filter & List/Grid view switcher
  win.Landing.toggleFreeOnlyPackages();
  assertEqual(doc.getElementById('packageList').innerHTML.includes('TERKUNCI'), false, 'Free-only toggle hides locked packages');
  win.Landing.toggleFreeOnlyPackages();
  win.Landing.setPackageViewMode('grid');
  assert(doc.getElementById('packageList').classList.contains('is-grid-mode'), 'setPackageViewMode("grid") applies is-grid-mode');
  win.Landing.setPackageViewMode('list');
  assert(doc.getElementById('packageList').classList.contains('is-list-mode'), 'setPackageViewMode("list") applies is-list-mode');

  // Strict Zero-Gradient Anti-AI-Slop Audit across CSS, HTML & SVG Assets
  for (const rel of ['css/tokens.css', 'css/base.css', 'css/components.css', 'css/landing.css', 'css/exam.css', 'css/result.css', 'index.html', 'assets/favicon.svg', 'assets/indonesia-map.svg']) {
    const content = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
    assert(!/(?:linear|radial|conic)-gradient\s*\(/i.test(content), `${rel} must contain zero CSS/SVG gradients`);
  }

  assertEqual(consoleErrors.length, 0, `UiMoments interactions must produce 0 console errors (got ${consoleErrors.join('; ')})`);
});

module.exports = suite;

if (require.main === module) {
  suite.run().then((res) => {
    process.exit(res.failed > 0 ? 1 : 0);
  });
}
