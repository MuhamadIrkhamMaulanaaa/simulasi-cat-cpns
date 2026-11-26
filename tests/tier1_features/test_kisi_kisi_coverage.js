/**
 * tests/tier1_features/test_kisi_kisi_coverage.js
 * Tier 1 Feature Tests: Kisi-Kisi SKD CPNS 2026 & Update TIU Terbaru Banks (R3)
 * Validates exact 5 questions x 5 options (A-E) per canonical materi across TWK (8), TIU (43), TKP (6).
 */

const {
  createSuite,
  loadQuestions,
  loadPackages,
  assert,
  assertEqual
} = require('../harness');

const {
  TIU_VERBAL_MATERI,
  TIU_NUMERIK_MATERI,
  TIU_FIGURAL_MATERI,
  CANONICAL_KISI_MATERI
} = require('../expansion_helper');

const suite = createSuite('Tier 1: Kisi-Kisi 2026 & Update TIU Coverage (5 Qs x 5 Opts / Materi)');

let questions, packages;

suite.beforeEach(() => {
  questions = loadQuestions();
  packages = loadPackages();
});

function validateOptionsAndScores(q, expectedGroup) {
  const letters = ['A', 'B', 'C', 'D', 'E'];
  assertEqual(q.group, expectedGroup, `Question "${q.id}" must belong to group ${expectedGroup}`);
  assert(q.options && typeof q.options === 'object', `Question "${q.id}" must have options`);
  assertEqual(Object.keys(q.options).sort().join(','), 'A,B,C,D,E', `Question "${q.id}" must have options A-E`);
  for (const l of letters) {
    assert(typeof q.options[l] === 'string' && q.options[l].trim().length > 0, `Question "${q.id}" option ${l} must be non-empty`);
  }
  assert(letters.includes(q.answer), `Question "${q.id}" must have valid answer A-E`);
  assert(q.scores && typeof q.scores === 'object', `Question "${q.id}" must have scores`);
  if (expectedGroup === 'TKP') {
    const sorted = letters.map((l) => q.scores[l]).sort((a, b) => a - b);
    assertEqual(sorted.join(','), '1,2,3,4,5', `TKP question "${q.id}" must have weights 1..5`);
    assertEqual(q.scores[q.answer], 5, `TKP question "${q.id}" answer must point to weight 5`);
  } else {
    assertEqual(q.scores[q.answer], 5, `Question "${q.id}" answer must score 5`);
    for (const l of letters) {
      if (l !== q.answer) assertEqual(q.scores[l], 0, `Question "${q.id}" non-answer ${l} must score 0`);
    }
  }
}

// 1. Kisi-Kisi TWK 2026: 8 canonical materi x 5 = 40 questions
suite.test('R3: kisi_twk_2026 covers all 8 canonical TWK materi with exactly 5 valid questions each (40 total)', () => {
  const pkg = packages.find((p) => p.id === 'kisi_twk_2026');
  assert(Boolean(pkg), 'Package "kisi_twk_2026" must exist in PACKAGES');
  assertEqual(pkg.isFullSKD, false, 'kisi_twk_2026 must have isFullSKD === false');

  const matched = questions.filter(pkg.filter);
  assertEqual(matched.length, 40, `kisi_twk_2026 must contain exactly 40 questions (got ${matched.length})`);

  const byMateri = new Map();
  for (const q of matched) {
    validateOptionsAndScores(q, 'TWK');
    byMateri.set(q.subtopic, (byMateri.get(q.subtopic) || 0) + 1);
  }

  assertEqual(CANONICAL_KISI_MATERI.twk.length, 8);
  for (const materi of CANONICAL_KISI_MATERI.twk) {
    assertEqual(byMateri.get(materi) || 0, 5, `TWK materi "${materi}" must have exact count === 5`);
  }
});

const KISI_TIU_SPLIT_IDS = [
  'kisi_tiu_verbal_2026',
  'kisi_tiu_numerik_1_2026',
  'kisi_tiu_numerik_2_2026',
  'kisi_tiu_figural_2026'
];

// 2. Kisi-Kisi TIU 2026 (split into 4 realistic banks): 43 canonical materi x 5 = 215 questions
suite.test('R3: Split kisi_tiu_*_2026 banks cover all 43 canonical TIU materi with exactly 5 questions each (215 total)', () => {
  const matched = [];
  for (const id of KISI_TIU_SPLIT_IDS) {
    const pkg = packages.find((p) => p.id === id);
    assert(Boolean(pkg), `Package "${id}" must exist in PACKAGES`);
    assertEqual(pkg.isFullSKD, false, `${id} must have isFullSKD === false`);
    matched.push(...questions.filter(pkg.filter));
  }
  assertEqual(matched.length, 215, `Combined kisi_tiu_*_2026 must contain exactly 215 questions (got ${matched.length})`);

  const byMateri = new Map();
  for (const q of matched) {
    validateOptionsAndScores(q, 'TIU');
    byMateri.set(q.subtopic, (byMateri.get(q.subtopic) || 0) + 1);
  }

  assertEqual(CANONICAL_KISI_MATERI.tiu.length, 43);
  for (const materi of CANONICAL_KISI_MATERI.tiu) {
    assertEqual(byMateri.get(materi) || 0, 5, `TIU materi "${materi}" must have exact count === 5`);
  }
});

// 3. TIU Verbal (65), Numerik (60 + 70 = 130), Figural (20 with inline SVG) exact sub-counts
suite.test('R3: Split kisi_tiu_*_2026 banks have exact 65 Verbal, 130 Numerik, and 20 Figural questions with valid inline <svg>', () => {
  const vPkg = packages.find((p) => p.id === 'kisi_tiu_verbal_2026');
  const n1Pkg = packages.find((p) => p.id === 'kisi_tiu_numerik_1_2026');
  const n2Pkg = packages.find((p) => p.id === 'kisi_tiu_numerik_2_2026');
  const fPkg = packages.find((p) => p.id === 'kisi_tiu_figural_2026');
  assert(Boolean(vPkg && n1Pkg && n2Pkg && fPkg), 'All 4 split kisi_tiu_*_2026 packages must exist');

  const verbalQs = questions.filter(vPkg.filter);
  const numerikQs = [...questions.filter(n1Pkg.filter), ...questions.filter(n2Pkg.filter)];
  const figuralQs = questions.filter(fPkg.filter);

  assertEqual(verbalQs.length, 65, `TIU Verbal must have 13*5 = 65 questions (got ${verbalQs.length})`);
  assertEqual(numerikQs.length, 130, `TIU Numerik must have 26*5 = 130 questions (got ${numerikQs.length})`);
  assertEqual(figuralQs.length, 20, `TIU Figural must have 4*5 = 20 questions (got ${figuralQs.length})`);

  for (const fq of figuralQs) {
    assert(typeof fq.svg === 'string' && /<svg\b[^>]*>[\s\S]*<\/svg>/i.test(fq.svg) && !/<script/i.test(fq.svg),
      `Figural question "${fq.id}" (${fq.subtopic}) must have valid inline <svg>...</svg> in q.svg`);
  }
});

// 4. Kisi-Kisi TKP 2026: 6 canonical materi x 5 = 30 questions with 1..5 weights
suite.test('R3: kisi_tkp_2026 covers all 6 canonical TKP materi with exactly 5 weighted questions each (30 total)', () => {
  const pkg = packages.find((p) => p.id === 'kisi_tkp_2026');
  assert(Boolean(pkg), 'Package "kisi_tkp_2026" must exist in PACKAGES');
  assertEqual(pkg.isFullSKD, false, 'kisi_tkp_2026 must have isFullSKD === false');

  const matched = questions.filter(pkg.filter);
  assertEqual(matched.length, 30, `kisi_tkp_2026 must contain exactly 30 questions (got ${matched.length})`);

  const byMateri = new Map();
  for (const q of matched) {
    validateOptionsAndScores(q, 'TKP');
    byMateri.set(q.subtopic, (byMateri.get(q.subtopic) || 0) + 1);
  }

  assertEqual(CANONICAL_KISI_MATERI.tkp.length, 6);
  for (const materi of CANONICAL_KISI_MATERI.tkp) {
    assertEqual(byMateri.get(materi) || 0, 5, `TKP materi "${materi}" must have exact count === 5`);
  }
});

// 5. Zero unknown or unmapped subtopics across all Kisi-Kisi banks
suite.test('R3: Zero unknown or unmapped subtopics exist inside all Kisi-Kisi banks', () => {
  const checks = [
    { pkgId: 'kisi_twk_2026', allowed: new Set(CANONICAL_KISI_MATERI.twk) },
    { pkgId: 'kisi_tiu_verbal_2026', allowed: new Set(TIU_VERBAL_MATERI) },
    { pkgId: 'kisi_tiu_numerik_1_2026', allowed: new Set(TIU_NUMERIK_MATERI) },
    { pkgId: 'kisi_tiu_numerik_2_2026', allowed: new Set(TIU_NUMERIK_MATERI) },
    { pkgId: 'kisi_tiu_figural_2026', allowed: new Set(TIU_FIGURAL_MATERI) },
    { pkgId: 'kisi_tkp_2026', allowed: new Set(CANONICAL_KISI_MATERI.tkp) }
  ];

  for (const chk of checks) {
    const pkg = packages.find((p) => p.id === chk.pkgId);
    assert(Boolean(pkg), `Package "${chk.pkgId}" must exist`);
    const matched = questions.filter(pkg.filter);
    assert(matched.length > 0, `Package "${chk.pkgId}" must not be empty`);

    for (const q of matched) {
      assert(chk.allowed.has(q.subtopic), `Unmapped subtopic "${q.subtopic}" found in ${chk.pkgId} (question ${q.id})`);
    }
  }
});

// 6. Kisi-Kisi banks use distinct pkg tags and zero overlap between banks
suite.test('R3: Kisi-Kisi banks use distinct pkg tags (KISI_TWK_2026, KISI_TIU_2026, KISI_TKP_2026) with zero question overlap', () => {
  const expectedTags = {
    kisi_twk_2026: 'KISI_TWK_2026',
    kisi_tiu_verbal_2026: 'KISI_TIU_2026',
    kisi_tiu_numerik_1_2026: 'KISI_TIU_2026',
    kisi_tiu_numerik_2_2026: 'KISI_TIU_2026',
    kisi_tiu_figural_2026: 'KISI_TIU_2026',
    kisi_tkp_2026: 'KISI_TKP_2026'
  };
  const globalSeen = new Set();

  for (const [id, tag] of Object.entries(expectedTags)) {
    const pkg = packages.find((p) => p.id === id);
    assert(Boolean(pkg), `Package "${id}" must exist`);
    const matched = questions.filter(pkg.filter);
    assert(matched.length > 0, `Package "${id}" must not be empty`);

    for (const q of matched) {
      assertEqual(q.pkg, tag, `Question "${q.id}" in ${id} must have pkg === "${tag}"`);
      assert(!globalSeen.has(q.id), `Question "${q.id}" overlaps across kisi-kisi banks`);
      globalSeen.add(q.id);
    }
  }

  assertEqual(globalSeen.size, 285, `Combined kisi-kisi banks must total 40+215+30 = 285 unique questions (got ${globalSeen.size})`);
});

module.exports = suite;

if (require.main === module) {
  suite.run().then((res) => {
    process.exit(res.failed > 0 ? 1 : 0);
  });
}
