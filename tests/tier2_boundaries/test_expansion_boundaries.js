/**
 * tests/tier2_boundaries/test_expansion_boundaries.js
 * Tier 2 Boundary & Edge Case Tests for R1–R4 Expansion
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const {
  createSuite,
  createScoring,
  loadQuestions,
  loadPackages,
  assert,
  assertEqual
} = require('../harness');
const { renderMarkdownLite } = require('../../js/config');
const { STORAGE_KEYS } = require('../../js/storage');
const {
  ROOT_DIR,
  ALL_EXPANSION_PACKAGE_IDS,
  OPEN_PACKAGE_IDS,
  LOCKED_PACKAGE_IDS,
  FULL_SKD_IDS,
  getIndexHtmlScriptSrcs,
  mountAppSandbox
} = require('../expansion_helper');

const suite = createSuite('Tier 2: Expansion Boundaries, Isolation Guards & Rendering Safety');

let questions, packages;
let ctx = null;

suite.beforeEach(() => {
  questions = loadQuestions();
  packages = loadPackages();
});

suite.afterEach(() => {
  if (ctx) {
    ctx.cleanup();
    ctx = null;
  }
});

// 1. fr_bocoran SVG leakage guard (must remain strictly 28 questions)
suite.test('Boundary: fr_bocoran remains strictly 28 questions with zero leakage of new PDF/Kisi SVG items', () => {
  const fr = packages.find((p) => p.id === 'fr_bocoran');
  assert(Boolean(fr), 'fr_bocoran must exist');
  const matched = questions.filter(fr.filter);
  assertEqual(matched.length, 28, `fr_bocoran must match strictly 28 questions (got ${matched.length})`);

  const allowedPkgs = new Set(['BOCORAN', 'HOTS', 'SKD_P1', 'SKD_P2', 'SKD_P3']);
  for (const q of matched) {
    assert(allowedPkgs.has(q.pkg), `Unexpected question "${q.id}" (pkg="${q.pkg}") leaked into fr_bocoran`);
  }
});

// 2. Full SKD (110 Qs each) isolation guard
suite.test('Boundary: skd_hots, skd_p1, skd_p2, skd_p3 stay strictly at 110 Qs (30/35/45) with zero new bank leakage', () => {
  const newTags = new Set(['PDF_TWK', 'PDF_TIU', 'PDF_TKP', 'KISI_TWK_2026', 'KISI_TIU_2026', 'KISI_TKP_2026']);

  for (const id of FULL_SKD_IDS) {
    const pkg = packages.find((p) => p.id === id);
    assert(Boolean(pkg), `Full SKD "${id}" must exist`);
    const list = questions.filter(pkg.filter);
    assertEqual(list.length, 110, `${id} must stay strictly 110 questions (got ${list.length})`);
    assertEqual(list.filter((q) => q.group === 'TWK').length, 30, `${id} TWK must be 30`);
    assertEqual(list.filter((q) => q.group === 'TIU').length, 35, `${id} TIU must be 35`);
    assertEqual(list.filter((q) => q.group === 'TKP').length, 45, `${id} TKP must be 45`);
    assert(list.every((q) => !newTags.has(q.pkg)), `${id} must not contain any new PDF/Kisi questions`);
  }
});

// 3. Empty answers yield 0 score on fokus_* and kisi_*
suite.test('Boundary: Empty answers yield totalScore === 0 and percentage === 0 across fokus_* and kisi_*', () => {
  const scoring = createScoring();
  const targetIds = ALL_EXPANSION_PACKAGE_IDS.filter((id) => !id.endsWith('_drill'));

  for (const id of targetIds) {
    const pkg = packages.find((p) => p.id === id);
    assert(Boolean(pkg), `Package "${id}" must exist`);
    const qList = questions.filter(pkg.filter);
    assert(qList.length > 0, `Package "${id}" must have questions`);

    const res = scoring.calculateScores(qList, {});
    assertEqual(res.totalScore, 0, `${id} empty answers must score 0`);
    assertEqual(res.correctCount, 0, `${id} empty answers correctCount must be 0`);
    assertEqual(res.percentage, 0, `${id} empty answers percentage must be 0`);
    assertEqual(res.maxScore, 5 * qList.length, `${id} maxScore must equal 5 * ${qList.length}`);
  }
});

// 4. TKP minimum (all 1-pt choices) yields 1 * N (not 0) on kisi_tkp_2026 and fokus_tkp_pdf
suite.test('Boundary: Selecting all 1-point options on kisi_tkp_2026 and fokus_tkp_pdf yields totalScore === qList.length', () => {
  const scoring = createScoring();
  for (const id of ['kisi_tkp_2026', 'fokus_tkp_pdf']) {
    const pkg = packages.find((p) => p.id === id);
    assert(Boolean(pkg), `Package "${id}" must exist`);
    const qList = questions.filter(pkg.filter);
    assert(qList.length > 0, `Package "${id}" must match questions`);

    const minAnswers = {};
    for (const q of qList) {
      const minOpt = ['A', 'B', 'C', 'D', 'E'].find((l) => q.scores[l] === 1);
      assert(Boolean(minOpt), `TKP question "${q.id}" must have an option with score 1`);
      minAnswers[q.id] = minOpt;
    }

    const res = scoring.calculateScores(qList, minAnswers);
    assertEqual(res.totalScore, qList.length, `${id} all-1pt choices must score ${qList.length} (not 0)`);
    assertEqual(res.correctCount, 0, `${id} all-1pt choices must have correctCount === 0`);
  }
});

// 5. Optimal choices yield 5 * N and evaluatePassingGrade(isFullSKD=false) returns passAll=true, isCompetitive=false
suite.test('Boundary: Optimal answers on fokus_* and kisi_* yield 5 * N and non-SKD passing grade flags', () => {
  const scoring = createScoring();
  const targetIds = ALL_EXPANSION_PACKAGE_IDS.filter((id) => !id.endsWith('_drill'));

  for (const id of targetIds) {
    const pkg = packages.find((p) => p.id === id);
    assert(Boolean(pkg), `Package "${id}" must exist`);
    const qList = questions.filter(pkg.filter);
    assert(qList.length > 0, `Package "${id}" must match questions`);

    const bestAnswers = {};
    for (const q of qList) {
      bestAnswers[q.id] = q.answer;
    }

    const res = scoring.calculateScores(qList, bestAnswers);
    assertEqual(res.totalScore, 5 * qList.length, `${id} optimal totalScore must equal ${5 * qList.length}`);
    assertEqual(res.percentage, 100, `${id} optimal percentage must be 100`);

    const pg = scoring.evaluatePassingGrade(res.scoresByGroup, pkg.isFullSKD);
    assertEqual(pg.passAll, true, `${id} non-SKD passAll must be true`);
    assertEqual(pg.isCompetitive, false, `${id} non-SKD isCompetitive must be false`);
  }
});

// 6. XSS / Raw HTML / SVG leakage boundary on all new questions
suite.test('Boundary: New questions never contain raw <svg>/<script> in stem/options and renderMarkdownLite escapes HTML cleanly', () => {
  const newTags = new Set(['PDF_TWK', 'PDF_TIU', 'PDF_TKP', 'KISI_TWK_2026', 'KISI_TIU_2026', 'KISI_TKP_2026']);
  const newQuestions = questions.filter((q) => newTags.has(q.pkg));
  assert(newQuestions.length >= 285, `Expected newly added PDF + Kisi questions >= 285 (got ${newQuestions.length})`);

  for (const q of newQuestions) {
    assert(!/<svg/i.test(q.stem), `Question "${q.id}" stem must not embed raw <svg>`);
    assert(!/<script/i.test(q.stem), `Question "${q.id}" stem must not embed <script>`);

    const renderedStem = renderMarkdownLite(q.stem);
    assert(renderedStem.length > 0, `Rendered stem for "${q.id}" must be non-empty`);
    assert(!/<svg/i.test(renderedStem) && !/<script/i.test(renderedStem), `Rendered stem for "${q.id}" must not emit raw <svg>/<script>`);
    assert(!/\bundefined\b|\bNaN\b/.test(renderedStem), `Rendered stem for "${q.id}" must not contain undefined/NaN`);

    for (const l of ['A', 'B', 'C', 'D', 'E']) {
      const renderedOpt = renderMarkdownLite(q.options[l]);
      assert(renderedOpt.length > 0, `Rendered option ${l} for "${q.id}" must be non-empty`);
      assert(!/<script/i.test(renderedOpt), `Rendered option ${l} for "${q.id}" must not emit <script>`);
    }

    const renderedExp = renderMarkdownLite(q.pembahasan);
    assert(renderedExp.length > 0, `Rendered pembahasan for "${q.id}" must be non-empty`);
    assert(!/<script/i.test(renderedExp), `Rendered pembahasan for "${q.id}" must not emit <script>`);
  }
});

// 7. renderMarkdownLite special-character & math-token escaping integrity
suite.test('Boundary: renderMarkdownLite escapes <script>, &, > in adversarial strings while preserving math tokens', () => {
  const sample = 'Jika $x < y$ & $\\frac{3}{4} > 0$, cek <script>alert(1)</script> dan `a < b`';
  const html = renderMarkdownLite(sample);
  assert(!html.includes('<script>'), 'Raw <script> tag must be escaped');
  assert(html.includes('&lt;script&gt;'), 'Escaped &lt;script&gt; must be present');
  assert(html.includes('&amp;'), 'Ampersand must be escaped');
  assert(html.includes('(3)/(4)'), 'LaTeX \\frac must format cleanly');
  assert(html.includes('<code>a &lt; b</code>'), 'Inline code must preserve escaped angle bracket');
});

// 8. Admin / FEATURE_UNLOCKED access toggle unlocks all 12 locked packages while keeping 12 open packages open
suite.test('Boundary: ?admin=true and FEATURE_UNLOCKED="true" unlock all 12 locked packages without altering 12 open packages', () => {
  ctx = mountAppSandbox({ search: '?admin=true' });
  for (const id of [...LOCKED_PACKAGE_IDS, ...OPEN_PACKAGE_IDS]) {
    assertEqual(ctx.window.isPackageLocked(id), false, `?admin=true must unlock "${id}"`);
  }
  ctx.cleanup();

  ctx = mountAppSandbox({ localStorage: { [STORAGE_KEYS.FEATURE_UNLOCKED]: 'true' } });
  for (const id of [...LOCKED_PACKAGE_IDS, ...OPEN_PACKAGE_IDS]) {
    assertEqual(ctx.window.isPackageLocked(id), false, `FEATURE_UNLOCKED="true" must unlock "${id}"`);
  }
});

// 9. Re-locking via lockFeaturesManually() re-locks all 12 locked packages while keeping 12 open packages unlocked
suite.test('Boundary: lockFeaturesManually() re-locks all 12 locked packages while 12 open packages stay GRATIS', () => {
  ctx = mountAppSandbox({
    search: '?admin=true',
    localStorage: { [STORAGE_KEYS.FEATURE_UNLOCKED]: 'true' }
  });
  const { window: win } = ctx;

  for (const id of LOCKED_PACKAGE_IDS) {
    assertEqual(win.isPackageLocked(id), false, `Precondition: "${id}" unlocked with admin`);
  }

  win.lockFeaturesManually();

  for (const id of LOCKED_PACKAGE_IDS) {
    assertEqual(win.isPackageLocked(id), true, `After lockFeaturesManually, "${id}" must be locked again`);
  }
  for (const id of OPEN_PACKAGE_IDS) {
    assertEqual(win.isPackageLocked(id), false, `After lockFeaturesManually, "${id}" must remain unlocked (GRATIS)`);
  }
});

// 10. index.html size ceiling boundary (< 100,000 bytes)
suite.test('Boundary: index.html file size stays strictly below 100,000 bytes ceiling', () => {
  const stat = fs.statSync(path.join(ROOT_DIR, 'index.html'));
  assert(stat.size < 100000, `index.html size (${stat.size} bytes) must remain < 100,000 bytes`);
});

// 11. Browser script-load order vs Node CommonJS loader parity
suite.test('Boundary: Browser-ordered <script src="data/..."> execution in VM matches CommonJS loadQuestions() & loadPackages()', () => {
  const scriptSrcs = getIndexHtmlScriptSrcs().filter((s) => s.startsWith('data/'));
  assert(scriptSrcs.length >= 2, 'index.html must load at least data/questions*.js and data/packages.js');

  const sandbox = { window: {} };
  sandbox.window = sandbox;
  for (const rel of scriptSrcs) {
    const code = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
    vm.runInNewContext(code, sandbox, { filename: rel });
  }

  const browserQs = sandbox.window.ALL_QUESTIONS || [];
  const browserPkgs = sandbox.window.PACKAGES || [];

  assertEqual(browserQs.length, questions.length, 'Browser ALL_QUESTIONS length must match CommonJS loadQuestions()');
  assertEqual(browserPkgs.length, packages.length, 'Browser PACKAGES length must match CommonJS loadPackages()');

  const nodeIds = new Set(questions.map((q) => q.id));
  for (const q of browserQs) {
    assert(nodeIds.has(q.id), `Browser question "${q.id}" missing from CommonJS ALL_QUESTIONS`);
  }
});

// 12. Landing empty-search XSS escape & filter reset boundary
suite.test('Boundary: Landing search with special HTML chars escapes safely and resetPackageFilters restores all packages', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;

  win.Landing.setPackageSearch('<img src=x onerror=alert(1)>_NONE');
  const emptyHtml = doc.getElementById('packageList').innerHTML;
  assertIncludes(emptyHtml, 'empty-state-box', 'Non-matching query must show empty-state-box');
  assert(!emptyHtml.includes('<img src=x'), 'Search query must be HTML-escaped in empty-state message');
  assertIncludes(emptyHtml, '&lt;img src=x', 'Escaped query text must appear safely');

  win.Landing.resetPackageFilters();
  const fullHtml = doc.getElementById('packageList').innerHTML;
  assert(!fullHtml.includes('empty-state-box'), 'Resetting filters must restore package cards');
  assertEqual(ctx.consoleErrors.length, 0, 'Filter/search operations must produce zero console errors');
});

function assertIncludes(haystack, needle, msg) {
  if (!String(haystack).includes(String(needle))) {
    throw new Error(msg || `Expected "${needle}" in HTML`);
  }
}

module.exports = suite;

if (require.main === module) {
  suite.run().then((res) => {
    process.exit(res.failed > 0 ? 1 : 0);
  });
}
