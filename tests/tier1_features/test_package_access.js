/**
 * tests/tier1_features/test_package_access.js
 * Tier 1 Feature Tests: Open Access (R1), SKB Lock Preservation & Package Count Consistency
 */

const {
  createSuite,
  loadQuestions,
  loadPackages,
  assert,
  assertEqual,
  assertIncludes
} = require('../harness');

const {
  ALL_EXPANSION_PACKAGE_IDS,
  OPEN_PACKAGE_IDS,
  LOCKED_PACKAGE_IDS,
  PRIVATE_674_IDS,
  ALL_LOCKED_PACKAGE_IDS,
  mountAppSandbox,
  extractAllCardHtmls,
  extractCardHtml,
  extractSoalCounts
} = require('../expansion_helper');

const suite = createSuite('Tier 1: Package Access (12 GRATIS / 12 TERKUNCI / 4 EKSKLUSIF 674) & Label Consistency');

let ctx = null;

suite.afterEach(() => {
  if (ctx) {
    ctx.cleanup();
    ctx = null;
  }
});

// 1. Default non-admin: exactly 12 packages are unlocked (GRATIS)
suite.test('R1: isPackageLocked returns false for exactly 12 open packages by default', () => {
  ctx = mountAppSandbox();
  const { window: win } = ctx;

  assertEqual(OPEN_PACKAGE_IDS.length, 12, 'Exactly 12 packages must be configured open (GRATIS)');
  const actualOpen = (win.PACKAGES || []).filter((p) => !win.isPackageLocked(p.id)).map((p) => p.id);
  assertEqual(actualOpen.length, 12, `Expected 12 open packages out of 28 (got ${actualOpen.length})`);

  for (const pkgId of OPEN_PACKAGE_IDS) {
    assertEqual(
      win.isPackageLocked(pkgId),
      false,
      `Package "${pkgId}" must be unlocked (GRATIS) in default non-admin mode`
    );
  }
});

// 2. Default non-admin: 16 packages are locked (12 standard + 4 private KepmenPANRB 674/2026)
suite.test('R1: isPackageLocked returns true for 12 standard locked + 4 private KepmenPANRB 674/2026 packages by default', () => {
  ctx = mountAppSandbox();
  const { window: win } = ctx;

  assertEqual(LOCKED_PACKAGE_IDS.length, 12, '12 standard packages configured locked');
  assertEqual(PRIVATE_674_IDS.length, 4, '4 private KepmenPANRB 674/2026 packages configured locked');
  const actualLocked = (win.PACKAGES || []).filter((p) => win.isPackageLocked(p.id)).map((p) => p.id);
  assertEqual(actualLocked.length, 16, `Expected 16 locked packages out of 28 (got ${actualLocked.length})`);

  for (const pkgId of ALL_LOCKED_PACKAGE_IDS) {
    assertEqual(
      win.isPackageLocked(pkgId),
      true,
      `Package "${pkgId}" must be locked (TERKUNCI) by default`
    );
  }
});

// 3. All 12 open packages render GRATIS badge + direct action buttons
suite.test('R1: Landing.renderPackages renders GRATIS badge and direct action buttons for all 12 open packages', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;

  win.Landing.renderPackages();
  const html = doc.getElementById('packageList').innerHTML;
  const cards = extractAllCardHtmls(html);
  assertEqual(
    cards.length,
    (win.PACKAGES || []).length,
    `extractAllCardHtmls must parse all ${(win.PACKAGES || []).length} package cards individually (got ${cards.length})`
  );

  for (const pkgId of OPEN_PACKAGE_IDS) {
    const pkg = (win.PACKAGES || []).find((p) => p.id === pkgId);
    assert(Boolean(pkg), `Package "${pkgId}" must exist in PACKAGES`);

    const card = extractCardHtml(html, pkgId);
    assert(Boolean(card), `Rendered #packageList must contain card for "${pkgId}"`);
    assertIncludes(card, 'badge-tag-green', `Card "${pkgId}" must use green GRATIS badge`);
    assertIncludes(card, 'GRATIS', `Card "${pkgId}" must display GRATIS text`);
    assert(!card.includes('TERKUNCI'), `Card "${pkgId}" must NOT display TERKUNCI`);
    assert(!card.includes('openLockedPackage'), `Card "${pkgId}" must NOT bind openLockedPackage`);
    assertIncludes(card, `openPrepModal('${pkgId}')`, `Card "${pkgId}" must bind openPrepModal`);
    assertIncludes(card, `startDirectPackage('${pkgId}', 'study')`, `Card "${pkgId}" must bind startDirectPackage`);
  }
});

// 4. All 16 locked packages render TERKUNCI badge + openLockedPackage handlers
suite.test('R1: Landing.renderPackages renders TERKUNCI badge and openLockedPackage for all 16 locked packages', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;

  win.Landing.renderPackages();
  const html = doc.getElementById('packageList').innerHTML;

  for (const pkgId of ALL_LOCKED_PACKAGE_IDS) {
    const card = extractCardHtml(html, pkgId);
    assert(Boolean(card), `Rendered #packageList must contain card for "${pkgId}"`);
    assertIncludes(card, 'badge-tag-red', `Locked card "${pkgId}" must use red TERKUNCI badge`);
    assertIncludes(card, 'TERKUNCI', `Locked card "${pkgId}" must display TERKUNCI`);
    if (PRIVATE_674_IDS.includes(pkgId)) {
      assertIncludes(card, 'EKSKLUSIF', `Private 674 card "${pkgId}" must display EKSKLUSIF badge`);
    }
    assertIncludes(card, `openLockedPackage('${pkgId}', 'cat')`, `Locked card "${pkgId}" must bind openLockedPackage CAT`);
    assertIncludes(card, `openLockedPackage('${pkgId}', 'study')`, `Locked card "${pkgId}" must bind openLockedPackage Study`);
  }
});

// 5. Category classification: fokus_* and kisi_* belong to 'drill' (not 'skd' or 'skb') and have isFullSKD: false
suite.test('R1/R2: fokus_* and kisi_* packages have isFullSKD=false and classify into drill filter category', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;

  const targetIds = ALL_EXPANSION_PACKAGE_IDS;

  for (const id of targetIds) {
    const pkg = (win.PACKAGES || []).find((p) => p.id === id);
    assert(Boolean(pkg), `Package "${id}" must exist in PACKAGES`);
    assertEqual(pkg.isFullSKD, false, `Package "${id}" must have isFullSKD === false`);
  }

  win.Landing.setPackageCategory('drill');
  const drillHtml = doc.getElementById('packageList').innerHTML;
  for (const id of targetIds) {
    assert(Boolean(extractCardHtml(drillHtml, id)), `Drill filter view must include "${id}"`);
  }

  win.Landing.setPackageCategory('skd');
  const skdHtml = doc.getElementById('packageList').innerHTML;
  for (const id of targetIds) {
    assertEqual(extractCardHtml(skdHtml, id), null, `SKD filter view must NOT include "${id}"`);
  }

  win.Landing.setPackageCategory('skb');
  const skbHtml = doc.getElementById('packageList').innerHTML;
  for (const id of targetIds) {
    assertEqual(extractCardHtml(skbHtml, id), null, `SKB filter view must NOT include "${id}"`);
  }
});

// 6. Filter bar pill totals match expanded PACKAGES count & breakdown
suite.test('R1/R2: Landing.renderFilterBar pill counts equal actual PACKAGES breakdown', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;

  const pkgs = win.PACKAGES || [];
  assert(pkgs.length >= 18, `Expanded catalog must have at least 18 packages (got ${pkgs.length})`);

  const skdCount = pkgs.filter((p) => p.isFullSKD).length;
  const skbCount = pkgs.filter((p) => p.id.startsWith('skb_')).length;
  const drillCount = pkgs.length - skdCount - skbCount;

  const pillsHtml = doc.getElementById('pkgFilterPills').innerHTML;
  assertIncludes(pillsHtml, `Semua Paket (${pkgs.length})`, 'All-packages pill count must match PACKAGES.length');
  assertIncludes(pillsHtml, `Simulasi SKD Full (${skdCount})`, 'SKD pill count must match');
  assertIncludes(pillsHtml, `Drill Fokus &amp; FR (${drillCount})`, 'Drill pill count must match');
  assertIncludes(pillsHtml, `SKB Teknis &amp; Pendidik (${skbCount})`, 'SKB pill count must match');
});

// 7. twk_drill, tiu_drill, tkp_drill titles, descriptions, and rendered chips match actual split counts (<= 120 min)
suite.test('R1/R2: twk_drill, tiu_drill, tkp_drill titles, descriptions, and card chips match actual counts & <= 120 min cap', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  win.Landing.renderPackages();
  const html = doc.getElementById('packageList').innerHTML;

  for (const pkg of (win.PACKAGES || [])) {
    assert(pkg.minutes <= 120, `Package "${pkg.id}" duration (${pkg.minutes} min) must stay realistic (<= 120 min)`);
  }

  const drills = [
    { id: 'twk_drill', expectedCount: 120 },
    { id: 'tiu_drill', expectedCount: 150 },
    { id: 'tkp_drill', expectedCount: 180 }
  ];

  for (const d of drills) {
    const pkg = (win.PACKAGES || []).find((p) => p.id === d.id);
    assert(Boolean(pkg), `Drill package "${d.id}" must exist`);

    const matched = (win.ALL_QUESTIONS || []).filter(pkg.filter);
    assertEqual(matched.length, d.expectedCount, `${d.id} filter must match ${d.expectedCount} SKD drill questions`);

    const titleCounts = extractSoalCounts(pkg.title);
    assert(titleCounts.includes(matched.length), `${d.id}.title "${pkg.title}" must display ${matched.length} Soal`);

    const descCounts = extractSoalCounts(pkg.desc);
    assert(descCounts.includes(matched.length), `${d.id}.desc "${pkg.desc}" must display ${matched.length} Soal`);

    const card = extractCardHtml(html, d.id);
    assertIncludes(card, `<span class="pkg-meta-chip">${matched.length} Soal</span>`, `${d.id} rendered card chip must match ${matched.length} Soal`);
  }
});

// 8. fokus_* and kisi_* package titles, descriptions, and card chips match actual filtered counts
suite.test('R2/R3: fokus_* and kisi_* titles, descriptions, and rendered card chips match actual question counts', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  win.Landing.renderPackages();
  const html = doc.getElementById('packageList').innerHTML;

  const newIds = ALL_EXPANSION_PACKAGE_IDS.filter((id) => !id.endsWith('_drill'));

  for (const id of newIds) {
    const pkg = (win.PACKAGES || []).find((p) => p.id === id);
    assert(Boolean(pkg), `New package "${id}" must exist in PACKAGES`);

    const actual = (win.ALL_QUESTIONS || []).filter(pkg.filter).length;
    assert(actual > 0, `Package "${id}" must match > 0 questions`);

    const titleCounts = extractSoalCounts(pkg.title);
    assert(titleCounts.includes(actual), `${id}.title "${pkg.title}" must contain actual count ${actual} Soal`);

    const descCounts = extractSoalCounts(pkg.desc);
    if (descCounts.length > 0) {
      assert(descCounts.includes(actual), `${id}.desc "${pkg.desc}" must match actual count ${actual} Soal`);
    }

    const card = extractCardHtml(html, id);
    assert(Boolean(card), `Card for "${id}" must be rendered`);
    assertIncludes(card, `<span class="pkg-meta-chip">${actual} Soal</span>`, `${id} chip must match ${actual} Soal`);
  }
});

// 9. KepmenPANRB 674/2026 4 packages match exact official counts, syllabus & disjoint sets
suite.test('KepmenPANRB 674/2026: 4 exclusive packages have exact counts (30/45/35/110), 2026 subtopics, and disjoint sets', () => {
  const qs = loadQuestions();
  const pkgs = loadPackages();

  const pTwk = pkgs.find((p) => p.id === 'kepmen674_twk');
  const pTkp = pkgs.find((p) => p.id === 'kepmen674_tkp');
  const pTiu = pkgs.find((p) => p.id === 'kepmen674_tiu');
  const pFull = pkgs.find((p) => p.id === 'kepmen674_full');

  assert(pTwk && pTkp && pTiu && pFull, 'All 4 kepmen674_* packages must exist');

  const qTwk = qs.filter(pTwk.filter);
  const qTkp = qs.filter(pTkp.filter);
  const qTiu = qs.filter(pTiu.filter);
  const qFull = qs.filter(pFull.filter);

  assertEqual(qTwk.length, 30, 'kepmen674_twk must have 30 TWK questions');
  assertEqual(qTkp.length, 45, 'kepmen674_tkp must have 45 TKP questions');
  assertEqual(qTiu.length, 35, 'kepmen674_tiu must have 35 TIU questions');
  assertEqual(qFull.length, 110, 'kepmen674_full must have 110 Full SKD questions');

  assertEqual(qFull.filter((q) => q.group === 'TWK').length, 30, 'kepmen674_full TWK = 30');
  assertEqual(qFull.filter((q) => q.group === 'TIU').length, 35, 'kepmen674_full TIU = 35');
  assertEqual(qFull.filter((q) => q.group === 'TKP').length, 45, 'kepmen674_full TKP = 45');

  // Verify new 2026 TIU syllabus presence & exclusion of deprecated Analogi Verbal / Ketidaksamaan
  for (const [label, list] of [['kepmen674_tiu', qTiu], ['kepmen674_full TIU', qFull.filter((q) => q.group === 'TIU')]]) {
    assert(list.some((q) => /Penalaran Induktif/i.test(q.subtopic)), `${label} must include Penalaran Induktif`);
    assert(list.some((q) => /Penalaran Matriks/i.test(q.subtopic) && Boolean(q.svg)), `${label} must include Figural Penalaran Matriks SVG`);
    assert(list.every((q) => !/Verbal Analogi/i.test(q.subtopic)), `${label} must exclude old Verbal Analogi`);
    assert(list.every((q) => !/Ketidaksamaan/i.test(q.subtopic)), `${label} must exclude old Figural Ketidaksamaan`);
  }

  // Zero overlap between subtest packages (1-3) and Full SKD package (4)
  const subUnion = new Set([...qTwk, ...qTkp, ...qTiu].map((q) => q.id));
  assertEqual(subUnion.size, 110, 'Subtest packages 1-3 must have 110 unique questions');
  for (const q of qFull) {
    assert(!subUnion.has(q.id), `Question "${q.id}" must not overlap between subtest packages and kepmen674_full`);
  }
});

module.exports = suite;

if (require.main === module) {
  suite.run().then((res) => {
    process.exit(res.failed > 0 ? 1 : 0);
  });
}
