/**
 * tests/tier4_scenarios/test_expansion_e2e.js
 * Tier 4 End-to-End Scenarios: Full Candidate Workflows across Open Drills, Focus Tryouts, Kisi-Kisi Banks, Recovery & Local-Only Compliance (R1–R4)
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
  NEW_OPEN_PACKAGE_IDS,
  mountAppSandbox,
  extractCardHtml
} = require('../expansion_helper');

const suite = createSuite('Tier 4: Expansion Real-World E2E Scenarios (R1–R4)');

let ctx = null;

suite.afterEach(() => {
  if (ctx) {
    ctx.cleanup();
    ctx = null;
  }
});

function registerCandidate(win, nama, email, noHp, pin = '123456') {
  const auth = win.createAuth(win.Storage, win);
  const res = auth.register({
    nama,
    email,
    noHp,
    formasi: 'Analis Sumber Daya Manusia Aparatur',
    pin
  });
  assertEqual(res.success, true, `Registration for ${nama} must succeed`);
  return res.user;
}

// Scenario 1: Candidate opens twk_drill, tiu_drill, tkp_drill directly without password modal and finishes a drill
suite.test('Scenario 1: Candidate verifies open drills (twk_drill, tiu_drill, tkp_drill) without password gate and persists drill history', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  const user = registerCandidate(win, 'Sari Wulandari', 'sari@cpns2027.local', '081111222333');

  win.Landing.refresh();
  const pkgHtml = doc.getElementById('packageList').innerHTML;
  for (const id of ['twk_drill', 'tiu_drill', 'tkp_drill']) {
    const card = extractCardHtml(pkgHtml, id);
    assert(Boolean(card), `Landing must render "${id}"`);
    assertIncludes(card, 'GRATIS', `Drill "${id}" must show GRATIS badge`);
  }

  // Start twk_drill directly in study mode via openLockedPackage
  win.openLockedPackage('twk_drill', 'study');
  assert(doc.getElementById('modalPasswordLock').classList.contains('hidden'), 'Password lock modal must NOT appear');
  const st = win.Exam.getState();
  assertEqual(st.questions.length, 120, `twk_drill must load 120 SKD drill questions (got ${st.questions.length})`);

  // Complete all questions
  for (let i = 0; i < st.questions.length; i++) {
    win.jumpTo(i);
    win.selectOption(st.questions[i].answer);
  }
  win.confirmFinishExam();

  const hist = win.Storage.getHistory(user.id);
  assertEqual(hist.length, 1);
  assertEqual(hist[0].pkgId, 'twk_drill');
  assertEqual(hist[0].totalScore, st.questions.length * 5);
  assertIncludes(doc.getElementById('packageList').innerHTML, `Terbaik: ${st.questions.length * 5}/${st.questions.length * 5}`, 'Landing must render best score badge after completion');
});

// Scenario 2: Candidate completes all 3 PDF-themed focus tryouts in CAT mode with isolated multi-user history
suite.test('Scenario 2: Candidate completes fokus_twk_pdf, fokus_tiu_pdf, fokus_tkp_pdf in CAT mode with per-user history isolation', () => {
  ctx = mountAppSandbox();
  const { window: win } = ctx;
  const userA = registerCandidate(win, 'Andi Pratama', 'andi@cpns2027.local', '081200000001');

  const eng = win.createExamEngine(win.Storage, win.ALL_QUESTIONS, win.PACKAGES, win);

  for (const id of ['fokus_twk_pdf', 'fokus_tiu_pdf', 'fokus_tkp_pdf']) {
    const pkg = (win.PACKAGES || []).find((p) => p.id === id);
    assert(Boolean(pkg), `Focus package "${id}" must exist`);

    const st = eng.start(id, 'cat');
    assert(st.questions.length >= 10, `${id} must contain extracted PDF questions`);
    for (const q of st.questions) {
      eng.selectOption(q.id, q.answer);
    }
    const entry = eng.finish();
    assertEqual(entry.percentage, 100, `${id} must achieve 100% score`);
    assertEqual(entry.passingGrade.passAll, true, `${id} non-SKD passAll must be true`);
  }

  const histA = win.Storage.getHistory(userA.id);
  assertEqual(histA.length, 3, 'User A must have 3 completed focus tryout entries');

  // Switch to a second registered user and verify history isolation
  const userB = registerCandidate(win, 'Dewi Lestari', 'dewi@cpns2027.local', '081200000002');
  assertEqual(win.Storage.getHistory(userB.id).length, 0, 'User B must see 0 entries from User A');
});

// Scenario 3: Candidate completes kisi_twk_2026 (40 Qs) and kisi_tkp_2026 (30 Qs with mixed 1-5 scores) + mistake review
suite.test('Scenario 3: Candidate completes kisi_twk_2026 (40 Qs, 200 max) and kisi_tkp_2026 (30 Qs, mixed 1-5) with mistake review', () => {
  ctx = mountAppSandbox();
  const { window: win } = ctx;
  const user = registerCandidate(win, 'Rizky Ramadhan', 'rizky@cpns2027.local', '081200000003');

  // 1. kisi_twk_2026
  const twkPkg = (win.PACKAGES || []).find((p) => p.id === 'kisi_twk_2026');
  assert(Boolean(twkPkg), 'Package "kisi_twk_2026" must exist');
  win.startDirectPackage('kisi_twk_2026', 'study');
  const twkSt = win.Exam.getState();
  assertEqual(twkSt.questions.length, 40);
  for (let i = 0; i < twkSt.questions.length; i++) {
    win.jumpTo(i);
    win.selectOption(twkSt.questions[i].answer);
  }
  win.confirmFinishExam();

  // 2. kisi_tkp_2026 (25 x 5pt + 5 x 2pt = 135)
  const tkpPkg = (win.PACKAGES || []).find((p) => p.id === 'kisi_tkp_2026');
  assert(Boolean(tkpPkg), 'Package "kisi_tkp_2026" must exist');
  win.startDirectPackage('kisi_tkp_2026', 'study');
  const tkpSt = win.Exam.getState();
  assertEqual(tkpSt.questions.length, 30);

  for (let i = 0; i < tkpSt.questions.length; i++) {
    win.jumpTo(i);
    const q = tkpSt.questions[i];
    if (i < 5) {
      const twoPt = ['A', 'B', 'C', 'D', 'E'].find((l) => q.scores[l] === 2);
      win.selectOption(twoPt);
    } else {
      win.selectOption(q.answer);
    }
  }
  win.confirmFinishExam();

  const hist = win.Storage.getHistory(user.id);
  assertEqual(hist.length, 2);
  const tkpEntry = hist.find((e) => e.pkgId === 'kisi_tkp_2026');
  const twkEntry = hist.find((e) => e.pkgId === 'kisi_twk_2026');
  assertEqual(twkEntry.totalScore, 200);
  assertEqual(tkpEntry.totalScore, 135);

  win.History.reviewEntry(tkpEntry.id, true);
  assertEqual(win.Exam.getState().questions.length, 5, 'Mistake review on kisi_tkp_2026 must list exact 5 non-5 items');
});

// Scenario 4: Candidate runs kisi_tiu_numerik_2_2026 (70 Qs), saves mid-session, recovers in fresh sandbox, finishes 350/350
suite.test('Scenario 4: Candidate takes kisi_tiu_numerik_2_2026 (70 Qs), crashes mid-exam, recovers in fresh sandbox, finishes 350/350', () => {
  const sharedStorage = {};
  ctx = mountAppSandbox();
  const { window: win } = ctx;
  const user = registerCandidate(win, 'Nadia Putri', 'nadia@cpns2027.local', '081200000004');

  const tiuPkg = (win.PACKAGES || []).find((p) => p.id === 'kisi_tiu_numerik_2_2026');
  assert(Boolean(tiuPkg), 'Package "kisi_tiu_numerik_2_2026" must exist');

  const eng1 = win.createExamEngine(win.Storage, win.ALL_QUESTIONS, win.PACKAGES, win);
  const st1 = eng1.start('kisi_tiu_numerik_2_2026', 'cat');
  assertEqual(st1.questions.length, 70, 'kisi_tiu_numerik_2_2026 must contain 70 questions');

  // Answer first 35 questions before simulated browser refresh/crash
  for (let i = 0; i < 35; i++) {
    eng1.jumpTo(i);
    eng1.selectOption(st1.questions[i].id, st1.questions[i].answer);
  }
  eng1.saveProgress();

  // Dump localStorage and remount in fresh sandbox
  const dump = ctx.localStorage._dump();
  Object.assign(sharedStorage, dump);
  ctx.cleanup();

  ctx = mountAppSandbox({ localStorage: sharedStorage });
  const win2 = ctx.window;
  win2.Landing.renderRecoveryBanner();
  assertIncludes(ctx.document.getElementById('examRecoveryBanner').innerHTML, '35 / 70 soal', 'Recovery banner must display 35 / 70 soal');

  const eng2 = win2.createExamEngine(win2.Storage, win2.ALL_QUESTIONS, win2.PACKAGES, win2);
  const recovered = eng2.recoverSession(user.id);
  assertEqual(recovered, true, 'Fresh sandbox must recover saved kisi_tiu_numerik_2_2026 session');

  const st2 = eng2.getState();
  assertEqual(st2.questions.length, 70);
  assertEqual(Object.keys(st2.answers).length, 35, '35 answers must survive crash recovery');

  for (let i = 35; i < st2.questions.length; i++) {
    eng2.selectOption(st2.questions[i].id, st2.questions[i].answer);
  }
  const finalEntry = eng2.finish();
  assertEqual(finalEntry.totalScore, 350, 'kisi_tiu_numerik_2_2026 all-correct score must be 70 * 5 = 350');
  assertEqual(finalEntry.maxScore, 350);
});

// Scenario 5: Candidate blocked on skb_p4, unlocks via password, while fr_bocoran (28) & skd_hots (110) remain intact
suite.test('Scenario 5: Candidate blocked on skb_p4 until password verified, while fr_bocoran (28) & skd_hots (110) stay intact', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc } = ctx;
  registerCandidate(win, 'Bagus Santoso', 'bagus@cpns2027.local', '081200000005');

  // Verify fr_bocoran & skd_hots counts and open access
  const fr = (win.PACKAGES || []).find((p) => p.id === 'fr_bocoran');
  const skd = (win.PACKAGES || []).find((p) => p.id === 'skd_hots');
  assertEqual((win.ALL_QUESTIONS || []).filter(fr.filter).length, 28, 'fr_bocoran must stay 28');
  assertEqual((win.ALL_QUESTIONS || []).filter(skd.filter).length, 110, 'skd_hots must stay 110');
  assertEqual(win.isPackageLocked('fr_bocoran'), false);
  assertEqual(win.isPackageLocked('skd_hots'), false);

  // Attempt skb_p4 -> blocked
  win.openLockedPackage('skb_p4', 'study');
  assert(!doc.getElementById('modalPasswordLock').classList.contains('hidden'), 'skb_p4 must open password modal');
  assert(doc.getElementById('screenExam').classList.contains('hidden'), 'skb_p4 must not enter exam before password');

  // Enter valid password -> unlocks & enters skb_p4
  doc.getElementById('inputFeaturePassword').value = win.CAT_CONFIG.featureAccessPassword;
  win.verifyFeaturePassword();
  assert(doc.getElementById('modalPasswordLock').classList.contains('hidden'));
  assertEqual(win.Exam.getState().pkg.id, 'skb_p4');
  assertEqual(win.Exam.getState().questions.length, 100);
});

// Scenario 6: Zero console/JS runtime errors across full Landing -> Filter -> Exam -> Result -> History + local-only audit
suite.test('Scenario 6: Zero JS/console errors across Landing -> Filter -> Exam (SVG) -> Result -> History & local-only compliance', () => {
  ctx = mountAppSandbox();
  const { window: win, document: doc, consoleErrors, scriptSrcs } = ctx;

  assert(scriptSrcs.includes('js/app.js'), 'index.html must include js/app.js');
  registerCandidate(win, 'Citra Melati', 'citra@cpns2027.local', '081200000006');

  // Exercise Landing -> Filter -> Search -> Reset -> All open packages preview
  win.Landing.refresh();
  win.Landing.setTimelineTrack('drill');
  win.Landing.setPackageCategory('drill');
  win.Landing.setPackageSearch('Kisi-Kisi');
  win.Landing.resetPackageFilters();

  for (const pkgId of NEW_OPEN_PACKAGE_IDS) {
    const pkg = (win.PACKAGES || []).find((p) => p.id === pkgId);
    assert(Boolean(pkg), `Package "${pkgId}" must exist before runtime walkthrough`);
  }

  // Run an exam with SVG rendering + Result + History (unlocking locked kisi_tiu_figural_2026 via password)
  win.openLockedPackage('kisi_tiu_figural_2026', 'study');
  assert(!doc.getElementById('modalPasswordLock').classList.contains('hidden'), 'Locked kisi_tiu_figural_2026 must prompt password');
  doc.getElementById('inputFeaturePassword').value = win.CAT_CONFIG.featureAccessPassword;
  win.verifyFeaturePassword();
  const st = win.Exam.getState();
  const figIdx = st.questions.findIndex((q) => Boolean(q.svg));
  assert(figIdx >= 0, 'kisi_tiu_figural_2026 must contain SVG figural items');
  win.jumpTo(figIdx);
  win.selectOption(st.questions[figIdx].answer);
  win.confirmFinishExam();
  win.switchHomeTab('hist', false);
  win.showScreen('home');

  assertEqual(consoleErrors.length, 0, `Expected 0 console/runtime errors, got: ${consoleErrors.join(' | ')}`);

  // R4 Local-only compliance: index.html < 100KB & no remote push/deploy script in tests/ or package.json
  const htmlSize = fs.statSync(path.join(ROOT_DIR, 'index.html')).size;
  assert(htmlSize < 100000, `index.html (${htmlSize} bytes) must remain < 100,000 bytes`);

  const pkgJsonPath = path.join(ROOT_DIR, 'package.json');
  if (fs.existsSync(pkgJsonPath)) {
    const pkgContent = fs.readFileSync(pkgJsonPath, 'utf8');
    assert(!/\b(git\s+push|wrangler\s+deploy|vercel\s+(--prod|deploy))\b/i.test(pkgContent), 'package.json must not execute remote push/deploy');
  }
});

module.exports = suite;

if (require.main === module) {
  suite.run().then((res) => {
    process.exit(res.failed > 0 ? 1 : 0);
  });
}
