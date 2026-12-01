/**
 * tests/tier1_features/test_question_banks_schema.js
 * Tier 1 Feature Tests: PDF Bank Extraction, 3 Focus Packages, Drill Inclusion & Global Schema Validity (R2)
 */

const {
  createSuite,
  loadQuestions,
  loadPackages,
  assert,
  assertEqual
} = require('../harness');

const suite = createSuite('Tier 1: Question Banks Schema, PDF Focus Packages & Drill Inclusion');

let questions, packages;

suite.beforeEach(() => {
  questions = loadQuestions();
  packages = loadPackages();
});

// 1. Global uniqueness and required non-empty fields across ALL_QUESTIONS
suite.test('R2: Every question in ALL_QUESTIONS has a globally unique ID and required non-empty metadata', () => {
  assert(Array.isArray(questions) && questions.length > 610, `ALL_QUESTIONS must expand beyond 610 baseline (got ${questions.length})`);

  const seenIds = new Set();
  const validGroups = new Set(['TWK', 'TIU', 'TKP', 'SKB']);

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    assert(q && typeof q === 'object', `Question at index ${i} must be an object`);
    assert(typeof q.id === 'string' && q.id.trim().length > 0, `Question index ${i} must have non-empty string id`);
    assert(!seenIds.has(q.id), `Duplicate question ID detected: "${q.id}"`);
    seenIds.add(q.id);

    assert(validGroups.has(q.group), `Question "${q.id}" has invalid group "${q.group}"`);
    assert(Number.isInteger(q.num) && q.num >= 1, `Question "${q.id}" num must be a positive integer`);
    assert(typeof q.subtopic === 'string' && q.subtopic.trim().length > 0, `Question "${q.id}" must have non-empty subtopic`);
    assert(typeof q.stem === 'string' && q.stem.trim().length > 0, `Question "${q.id}" must have non-empty stem`);
    assert(typeof q.pembahasan === 'string' && q.pembahasan.trim().length > 0, `Question "${q.id}" must have non-empty pembahasan`);
    assert(typeof q.hack === 'string', `Question "${q.id}" hack must be a string`);
    assert(typeof q.pkg === 'string' && q.pkg.trim().length > 0, `Question "${q.id}" must have non-empty pkg tag`);
  }
});

// 2. Strict 5 non-empty options (A-E) on every question
suite.test('R2/R3: Every question in ALL_QUESTIONS has strictly 5 non-empty options A-E', () => {
  const letters = ['A', 'B', 'C', 'D', 'E'];

  for (const q of questions) {
    assert(q.options && typeof q.options === 'object', `Question "${q.id}" must have options object`);
    const keys = Object.keys(q.options).sort();
    assertEqual(keys.join(','), 'A,B,C,D,E', `Question "${q.id}" must have exact keys A,B,C,D,E (got ${keys.join(',')})`);

    for (const k of letters) {
      assert(
        typeof q.options[k] === 'string' && q.options[k].trim().length > 0,
        `Question "${q.id}" option ${k} must be a non-empty string`
      );
    }
  }
});

// 3. Strict answer and score schema per group (TWK/TIU/SKB: 5/0; TKP: 1..5 permutation)
suite.test('R2/R3: Every question has valid answer key and group-appropriate scores', () => {
  const letters = ['A', 'B', 'C', 'D', 'E'];

  for (const q of questions) {
    assert(letters.includes(q.answer), `Question "${q.id}" has invalid answer "${q.answer}"`);
    assert(q.scores && typeof q.scores === 'object', `Question "${q.id}" must have scores object`);

    const scoreKeys = Object.keys(q.scores).sort();
    assertEqual(scoreKeys.join(','), 'A,B,C,D,E', `Question "${q.id}" scores must have exact keys A..E`);

    const vals = letters.map((l) => q.scores[l]);
    assert(vals.every((v) => typeof v === 'number' && Number.isFinite(v)), `Question "${q.id}" scores must be finite numbers`);

    if (q.group === 'TKP') {
      const sorted = [...vals].sort((a, b) => a - b);
      assertEqual(sorted.join(','), '1,2,3,4,5', `TKP question "${q.id}" scores must be permutation of [1,2,3,4,5] (got ${sorted.join(',')})`);
      assertEqual(q.scores[q.answer], 5, `TKP question "${q.id}" answer "${q.answer}" must map to score 5`);
    } else {
      assertEqual(q.scores[q.answer], 5, `${q.group} question "${q.id}" answer "${q.answer}" must map to score 5`);
      const others = letters.filter((l) => l !== q.answer).map((l) => q.scores[l]);
      assert(others.every((v) => v === 0), `${q.group} question "${q.id}" non-answer options must score 0`);
    }
  }
});

// 4. Baseline SKD/BOCORAN/SKB_P4 tags are isolated from newly added banks
suite.test('R2: New questions use distinct pkg tags without polluting HOTS, SKD_P1..P3, BOCORAN, or SKB_P4', () => {
  const baselineCountsByPkg = {
    HOTS: 0,
    SKD_P1: 0,
    SKD_P2: 0,
    SKD_P3: 0,
    BOCORAN: 0,
    SKB_P4: 0
  };
  const newPkgTags = new Set();

  for (const q of questions) {
    if (Object.prototype.hasOwnProperty.call(baselineCountsByPkg, q.pkg)) {
      baselineCountsByPkg[q.pkg]++;
    } else {
      newPkgTags.add(q.pkg);
    }
  }

  assertEqual(baselineCountsByPkg.SKD_P1, 110, 'SKD_P1 count must stay 110');
  assertEqual(baselineCountsByPkg.SKD_P2, 110, 'SKD_P2 count must stay 110');
  assertEqual(baselineCountsByPkg.SKD_P3, 110, 'SKD_P3 count must stay 110');
  assertEqual(baselineCountsByPkg.SKB_P4, 100, 'SKB_P4 count must stay 100');
  assertEqual(baselineCountsByPkg.BOCORAN, 10, 'BOCORAN count must stay 10');
  assert(newPkgTags.size >= 6, `New banks must introduce distinct pkg tags (got ${Array.from(newPkgTags).join(', ')})`);
});

// 5. PDF-themed focus packages cover 100% of PDF_TWK, PDF_TIU, PDF_TKP without overlap
suite.test('R2: fokus_* PDF packages cover all 619 extracted PDF items across themed subsets without overlap', () => {
  const specs = [
    { ids: ['fokus_twk_pdf', 'fokus_twk_pdf_2'], group: 'TWK', pkgTag: 'PDF_TWK' },
    { ids: ['fokus_tiu_pdf', 'fokus_tiu_pdf_numerik', 'fokus_tiu_pdf_figural'], group: 'TIU', pkgTag: 'PDF_TIU' },
    { ids: ['fokus_tkp_pdf'], group: 'TKP', pkgTag: 'PDF_TKP' }
  ];

  for (const spec of specs) {
    const allTagQs = questions.filter((q) => q.pkg === spec.pkgTag);
    const seen = new Set();
    for (const id of spec.ids) {
      const pkg = packages.find((p) => p.id === id);
      assert(Boolean(pkg), `Focus package "${id}" must exist in PACKAGES`);
      assertEqual(pkg.isFullSKD, false, `Focus package "${id}" must have isFullSKD === false`);
      const matched = questions.filter(pkg.filter);
      assert(matched.length >= 10, `Focus package "${id}" should contain substantial extracted PDF questions (got ${matched.length})`);
      assert(matched.every((q) => q.group === spec.group && q.pkg === spec.pkgTag), `All items in "${id}" must match ${spec.group}/${spec.pkgTag}`);
      for (const q of matched) {
        assert(!seen.has(q.id), `Overlap of "${q.id}" across split focus packages`);
        seen.add(q.id);
      }
    }
    assertEqual(seen.size, allTagQs.length, `Split focus packages must cover 100% of ${spec.pkgTag}`);
  }
});

// 6. All pre-674 questions (1514) and KepmenPANRB 674/2026 questions (60) are reachable through their respective packages
suite.test('R2: Combined split packages cover 100% of pre-674 banks and kepmen674_* cover 100% of KEPMEN_674_* banks', () => {
  const specs = [
    { group: 'TWK', ids: ['twk_drill', 'fokus_twk_pdf', 'fokus_twk_pdf_2', 'kisi_twk_2026'] },
    { group: 'TIU', ids: ['tiu_drill', 'fokus_tiu_pdf', 'fokus_tiu_pdf_numerik', 'fokus_tiu_pdf_figural', 'kisi_tiu_verbal_2026', 'kisi_tiu_numerik_1_2026', 'kisi_tiu_numerik_2_2026', 'kisi_tiu_figural_2026'] },
    { group: 'TKP', ids: ['tkp_drill', 'fokus_tkp_pdf', 'kisi_tkp_2026'] }
  ];

  for (const s of specs) {
    const covered = new Set();
    for (const id of s.ids) {
      const pkg = packages.find((p) => p.id === id);
      assert(Boolean(pkg), `Package "${id}" must exist`);
      for (const q of questions.filter(pkg.filter)) {
        assert(!covered.has(q.id), `Question "${q.id}" duplicated across ${s.group} split packages`);
        covered.add(q.id);
      }
    }
    const groupTotal = questions.filter((q) => q.group === s.group && !String(q.pkg).startsWith('KEPMEN_674_')).length;
    assertEqual(covered.size, groupTotal, `Split packages must cover 100% of pre-674 ${s.group} (${groupTotal})`);
  }

  const k674Questions = questions.filter((q) => String(q.pkg).startsWith('KEPMEN_674_'));
  assertEqual(k674Questions.length, 60, `Expected 60 KEPMEN_674_* questions (got ${k674Questions.length})`);
  const k674Covered = new Set();
  for (const id of ['kepmen674_twk', 'kepmen674_tkp', 'kepmen674_tiu', 'kepmen674_full']) {
    const pkg = packages.find((p) => p.id === id);
    assert(Boolean(pkg), `Package "${id}" must exist`);
    for (const q of questions.filter(pkg.filter)) {
      if (String(q.pkg).startsWith('KEPMEN_674_')) {
        assert(!k674Covered.has(q.id), `KEPMEN_674 question "${q.id}" duplicated across kepmen674_* packages`);
        k674Covered.add(q.id);
      }
    }
  }
  assertEqual(k674Covered.size, 60, 'All 60 KEPMEN_674_* questions must be reachable via kepmen674_* packages');
});

// 7. Inline SVG validity on visual/figural items
suite.test('R2/R3: All q.svg strings are well-formed inline <svg>...</svg> and figural questions carry q.svg', () => {
  let svgTotal = 0;
  for (const q of questions) {
    if (q.svg !== undefined && q.svg !== null && q.svg !== '') {
      svgTotal++;
      assert(typeof q.svg === 'string', `Question "${q.id}" svg must be a string`);
      const trimmed = q.svg.trim();
      const hasInlineSvg = /<svg\b[^>]*>[\s\S]*<\/svg>/i.test(trimmed);
      const validWrapper = (trimmed.startsWith('<svg') && trimmed.endsWith('</svg>')) ||
        (trimmed.startsWith('<div') && trimmed.endsWith('</div>'));
      assert(hasInlineSvg && validWrapper, `Question "${q.id}" svg must contain valid inline <svg ...>...</svg>`);
      assert(!/<script/i.test(trimmed), `Question "${q.id}" svg must not contain <script>`);
    }
    if (/figural/i.test(q.subtopic || '')) {
      assert(typeof q.svg === 'string' && /<svg\b[^>]*>[\s\S]*<\/svg>/i.test(q.svg), `Figural question "${q.id}" (${q.subtopic}) must include inline <svg>`);
    }
  }
  assert(svgTotal >= 43, `Expanded bank with Kisi-Kisi Figural (20) + baseline (23) must have >= 43 SVGs (got ${svgTotal})`);
});

// 8. Existing package regression counts in Tier 1
suite.test('R2 Guard: fr_bocoran remains 28 and full SKD packages remain 110 (30 TWK, 35 TIU, 45 TKP)', () => {
  const fr = packages.find((p) => p.id === 'fr_bocoran');
  assert(Boolean(fr), 'fr_bocoran must exist');
  const frMatched = questions.filter(fr.filter);
  assertEqual(frMatched.length, 28, `fr_bocoran must remain strictly 28 questions (got ${frMatched.length})`);

  for (const skdId of ['skd_hots', 'skd_p1', 'skd_p2', 'skd_p3']) {
    const pkg = packages.find((p) => p.id === skdId);
    assert(Boolean(pkg), `Full SKD package "${skdId}" must exist`);
    const list = questions.filter(pkg.filter);
    assertEqual(list.length, 110, `${skdId} must match strictly 110 questions`);
    assertEqual(list.filter((q) => q.group === 'TWK').length, 30, `${skdId} TWK count must be 30`);
    assertEqual(list.filter((q) => q.group === 'TIU').length, 35, `${skdId} TIU count must be 35`);
    assertEqual(list.filter((q) => q.group === 'TKP').length, 45, `${skdId} TKP count must be 45`);
  }
});

module.exports = suite;

if (require.main === module) {
  suite.run().then((res) => {
    process.exit(res.failed > 0 ? 1 : 0);
  });
}
