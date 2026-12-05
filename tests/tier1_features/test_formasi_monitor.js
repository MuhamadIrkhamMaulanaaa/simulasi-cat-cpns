/**
 * tests/tier1_features/test_formasi_monitor.js
 * Tier 1: Feature Coverage for 100% Live Official SSCASN BKN 2026 Dataset & UI
 * Covers 132,498 seats · 22 agencies · 707 groups · 3,087 majors across SMA/SMK, D-I/II(0), D-III, D-IV, S-1, Profesi, S-2, S-3
 */

const { createSuite, assert, assertEqual, assertIncludes } = require('../harness');
const { mountAppSandbox } = require('../expansion_helper');
const { FORMASI_DATA } = require('../../data/formasi');
const { createFormasiMonitor } = require('../../js/formasi');

const suite = createSuite('Tier 1: Pantau Formasi CPNS 2026 (Live BKN 132.498 Kursi, Semua Jenjang & Public Guard)');

let activeCtx = null;
suite.afterEach(() => {
  if (activeCtx && typeof activeCtx.cleanup === 'function') {
    activeCtx.cleanup();
  }
  activeCtx = null;
});

suite.test('Live BKN dataset integrity: exact 132.498 seats, 22 agencies, 707 groups, 3.087 majors & all 9 education levels', () => {
  assertEqual(FORMASI_DATA.TOTAL_KURSI, 132498, 'Total live BKN seats must equal 132,498');
  assertEqual(FORMASI_DATA.SEED_INSTANSI.length, 22, 'Must have all 22 live BKN central agencies');
  assertEqual(Object.keys(FORMASI_DATA.AGENCY_LOGOS).length, 22, 'Must have 22 agency logo entries');
  assertEqual(FORMASI_DATA.SEED_FORMASI.length, 707, 'Must have all 707 aggregated live formasi groups');
  assertEqual(FORMASI_DATA.JURUSAN_INDEX_2026.length, 3087, 'Must have all 3,087 unique live BKN majors');

  const sumFormasi = FORMASI_DATA.SEED_FORMASI.reduce((acc, r) => acc + r.kuota, 0);
  const sumInstansi = FORMASI_DATA.SEED_INSTANSI.reduce((acc, i) => acc + i.total, 0);
  assertEqual(sumFormasi, 132498, 'Sum of 707 formasi groups must equal exact 132,498 seats');
  assertEqual(sumInstansi, 132498, 'Sum of 22 agencies must equal exact 132,498 seats');

  // Verify all 9 levels explicitly represented (including honest 0 for D-I and D-II)
  const byLvl = Object.fromEntries(FORMASI_DATA.JENJANG_SUMMARY.map((j) => [j.key, j.kursi]));
  assertEqual(byLvl['SMA/SMK'], 33009, 'SMA/SMK must equal 33,009');
  assertEqual(byLvl['D-I'], 0, 'D-I must honestly report 0');
  assertEqual(byLvl['D-II'], 0, 'D-II must honestly report 0');
  assertEqual(byLvl['D-III'], 30529, 'D-III must equal 30,529');
  assertEqual(byLvl['D-IV'], 37791, 'D-IV must equal 37,791');
  assertEqual(byLvl['S-1'], 49387, 'S-1 (incl. Guru SNT) must equal 49,387');
  assertEqual(byLvl['Profesi'], 10296, 'Profesi must equal 10,296');
  assertEqual(byLvl['S-2'], 8149, 'S-2 must equal 8,149');
  assertEqual(byLvl['S-3'], 767, 'S-3 must equal 767');

  // Verify previously missing Kemenag & BSSN and corrected Kemenkes
  const kemenkes = FORMASI_DATA.SEED_INSTANSI.find((i) => i.nama === 'Kementerian Kesehatan');
  const kemenag = FORMASI_DATA.SEED_INSTANSI.find((i) => i.nama === 'Kementerian Agama');
  const bssn = FORMASI_DATA.SEED_INSTANSI.find((i) => i.nama === 'Badan Siber dan Sandi Negara');
  assertEqual(kemenkes && kemenkes.total, 12612, 'Kemenkes must equal 12,612');
  assertEqual(kemenag && kemenag.total, 5840, 'Kemenag must equal 5,840');
  assertEqual(bssn && bssn.total, 200, 'BSSN must equal 200');
});

suite.test('Live lookup across all levels & cross-major exclusivity transparency (SMA/SMK, D-III, S-1, Profesi, S-2, S-3)', () => {
  const fm = createFormasiMonitor(FORMASI_DATA, null, {});

  // S-1 Ilmu Komunikasi: 30,121 eligible, 9 exclusive
  const kom = fm.lookupJurusan('S-1 ILMU KOMUNIKASI', 'all');
  assert(kom.matches.length >= 1);
  assertEqual(kom.matches[0].kebutuhan, 30121);
  assertEqual(kom.matches[0].eksklusif, 9);

  // SMK Rekayasa Perangkat Lunak -> BSSN (200)
  const smkRpl = fm.lookupJurusan('SMK REKAYASA PERANGKAT LUNAK', 'SMA/SMK');
  assert(smkRpl.matches.length >= 1, 'SMK RPL must be indexed');
  assertEqual(smkRpl.matches[0].kebutuhan, 200);
  assert(smkRpl.tableHits.some((r) => r.instansi === 'Badan Siber dan Sandi Negara'), 'SMK RPL must match BSSN');

  // Profesi Dokter: 4,711 eligible, 4,708 exclusive
  const dok = fm.lookupJurusan('PROFESI DOKTER', 'Profesi');
  assert(dok.matches.length >= 1);
  assertEqual(dok.matches[0].kebutuhan, 4711);
  assertEqual(dok.matches[0].eksklusif, 4708);

  // S-3 Hukum Islam -> Kemenag
  const s3 = fm.lookupJurusan('S-3 HUKUM ISLAM', 'S-3');
  assert(s3.matches.length >= 1);
  assertEqual(s3.matches[0].kebutuhan, 73);

  // PTI alias still resolves cleanly via deep prodiIds
  const pti = fm.lookupJurusan('pti', 'all');
  assert(pti.matches.length >= 1);
  assert(pti.tableHits.length >= 5, `PTI deep prodi search must match >= 5 live BKN groups, got ${pti.tableHits.length}`);
});

suite.test('Filtering across every education level (incl. D-I/D-II empty state), agency filter, sorting & pagination', () => {
  const fm = createFormasiMonitor(FORMASI_DATA, null, {});

  // Default sort: kuota_desc -> Polhut Ahli Pertama (21.000) first
  const allByKuota = fm.getFilteredRecords();
  assertEqual(allByKuota[0].kuota, 21000);

  // Sort by gaji_desc -> BPK Pemeriksa (19 jt) first
  fm.setSortBy('gaji_desc');
  assertEqual(fm.getFilteredRecords()[0].gajiMax, 19000000);
  assertEqual(fm.getFilteredRecords()[0].instansi, 'Badan Pemeriksa Keuangan');

  // SMA/SMK filter
  fm.setJenjangFilter('SMA/SMK');
  const smaList = fm.getFilteredRecords();
  assert(smaList.length === 33, `SMA/SMK must have 33 groups, got ${smaList.length}`);
  assertEqual(smaList.reduce((a, b) => a + b.kuota, 0), 33009);

  // D-I & D-II return exact 0
  fm.setJenjangFilter('D-I');
  assertEqual(fm.getFilteredRecords().length, 0, 'D-I must return 0 formasi');
  fm.setJenjangFilter('D-II');
  assertEqual(fm.getFilteredRecords().length, 0, 'D-II must return 0 formasi');

  // D-III filter
  fm.setJenjangFilter('D-III');
  assertEqual(fm.getFilteredRecords().reduce((a, b) => a + b.kuota, 0), 30529);

  // S-2 filter includes Kemenag Dosen Asisten Ahli (5.132)
  fm.setJenjangFilter('S-2');
  const s2List = fm.getFilteredRecords();
  assert(s2List.some((r) => r.instansi === 'Kementerian Agama' && r.kuota === 5132));

  // Pagination increases visibleLimit cleanly
  fm.setJenjangFilter('all');
  assertEqual(fm.getState().visibleLimit, 30);
  fm.loadMoreRows();
  assertEqual(fm.getState().visibleLimit, 60);
});

suite.test('Compare targets enforces max 3 items and persists across instances via localStorage', () => {
  const storeMap = new Map();
  const mockLs = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, String(v)),
    removeItem: (k) => storeMap.delete(k)
  };
  const fm1 = createFormasiMonitor(FORMASI_DATA, null, { localStorage: mockLs });
  assertEqual(fm1.getState().compareIds.length, 2, 'Default starts with 2 valid live compared targets');

  const extra = FORMASI_DATA.SEED_FORMASI.filter((r) => !fm1.getState().compareIds.includes(r.id));
  const add3 = fm1.toggleCompare(extra[0].id);
  assertEqual(add3.action, 'added');
  assertEqual(add3.size, 3);

  const add4 = fm1.toggleCompare(extra[1].id);
  assertEqual(add4.action, 'limit', '4th item must be blocked at max 3 limit');
  assertEqual(add4.size, 3);

  const fm2 = createFormasiMonitor(FORMASI_DATA, null, { localStorage: mockLs });
  assertIncludes(fm2.getState().compareIds, extra[0].id);
  assertEqual(fm2.getState().compareIds.length, 3);

  const rem = fm2.toggleCompare(extra[0].id);
  assertEqual(rem.action, 'removed');
  assertEqual(rem.size, 2);
});

suite.test('Public read-only compliance & CSV export: zero JSON sync UI, zero Fokus PTI branding, exact live export', () => {
  activeCtx = mountAppSandbox();
  const { window: win, document: doc, consoleErrors } = activeCtx;

  const html = doc.getElementById('formasiMonitorRoot').innerHTML;
  const topBarHtml = doc.getElementById('topDeadlineReminderBar').innerHTML;
  assertIncludes(html, '132.498', 'Mounted landing Formasi must display live 132.498 seat total');
  assertIncludes(topBarHtml, 'fmCountdownBanner', 'Top reminder bar must mount live countdown banner at top of page');
  assertIncludes(topBarHtml, 'fmCdDays', 'Top reminder bar must include Days tile');
  assertIncludes(topBarHtml, 'fmCdHours', 'Top reminder bar must include Hours tile');
  assertIncludes(topBarHtml, 'fmCdMinutes', 'Top reminder bar must include Minutes tile');
  assertIncludes(topBarHtml, 'fmCdSeconds', 'Top reminder bar must include Seconds tile');
  assert(!html.includes('fmCountdownBanner'), 'Countdown banner must NOT clutter Formasi section header');
  assert(!html.includes('fm-eyebrow'), 'Formasi header must NOT include removed Live SSCASN eyebrow pill');
  assert(!html.includes('Mencakup data live resmi BKN'), 'Formasi header must NOT include removed lead paragraph');

  // Verify exact countdown math before & after deadline (2026-12-21T23:59:59+07:00)
  const before = win.FormasiMonitor.getCountdownParts(new Date('2026-12-20T22:58:50+07:00'));
  assertEqual(before.expired, false);
  assertEqual(before.days, 1);
  assertEqual(before.hours, 1);
  assertEqual(before.minutes, 1);
  assertEqual(before.seconds, 9);
  assertEqual(before.secondsStr, '09');

  const after = win.FormasiMonitor.getCountdownParts(new Date('2026-12-22T00:00:05+07:00'));
  assertEqual(after.expired, true);
  assertEqual(after.compactText, 'Ditutup');
  assertEqual(after.secondsStr, '00');

  assertIncludes(html, 'fmJenjangStrip', 'Mounted landing Formasi must render all-levels jenjang strip');
  assertIncludes(html, 'fmRankTabs', 'Top rank card must include per-level switcher tabs (SMA/SMK, D-III, D-IV, S-1, S-2, etc.)');
  assertIncludes(html, 'fmBtnResetFilter', 'Filter bar must provide Reset Filter button');
  assert(!html.includes('fmBtnExportCsv'), 'Filter bar must replace Export CSV button with Reset Filter');
  assertIncludes(html, 'SMA/SMK', 'Jenjang strip must include SMA/SMK');
  assertIncludes(html, 'D-I', 'Jenjang strip must transparently include D-I');
  assertIncludes(html, 'D-II', 'Jenjang strip must transparently include D-II');
  assertIncludes(html, 'S-3', 'Jenjang strip must include S-3');
  assert(!html.includes('modalFormasiSync'), 'Public UI must NOT expose JSON sync modal');
  assert(!html.includes('Sync / Impor SSCASN'), 'Public UI must NOT expose JSON sync button');
  assert(!html.includes('Fokus S-1'), 'Public UI must NOT expose Fokus PTI chip or card');
  assert(!html.includes('workers.dev'), 'Public UI must NOT hardcode external workers.dev links');

  // Verify resetFilters clears all active filters back to default
  win.FormasiMonitor.setJenjangFilter('SMA/SMK');
  win.FormasiMonitor.setSortBy('gaji_desc');
  win.FormasiMonitor.handleLiveInput('SLTA');
  win.FormasiMonitor.resetFilters();
  const stAfter = win.FormasiMonitor.getState();
  assertEqual(stAfter.filters.jenjang, 'all');
  assertEqual(stAfter.filters.instansi, 'all');
  assertEqual(stAfter.filters.q, '');
  assertEqual(stAfter.filters.sortBy, 'kuota_desc');
  assertEqual(consoleErrors.length, 0, `Expected 0 console errors, got: ${consoleErrors.join(' | ')}`);
});

suite.test('Unified Landing + Logged-In Portal Tab & locked CAT exam protection', () => {
  activeCtx = mountAppSandbox({ pathname: '/formasi' });
  const { window: win, document: doc, consoleErrors } = activeCtx;

  assert(!doc.getElementById('screenHome').classList.contains('hidden'), '#screenHome must remain visible');
  assertEqual(
    doc.getElementById('formasiMonitorRoot').parentNode,
    doc.getElementById('sectionFormasi2026'),
    'Guest mode mounts Formasi directly inside #sectionFormasi2026 on landing page'
  );

  const reg = win.Auth.register({
    nama: 'Peserta Formasi',
    email: 'formasi@cpns2027.local',
    noHp: '081234567899',
    formasi: 'Badan Pusat Statistik (BPS)',
    pin: '123456',
    fotoDataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
  });
  assertEqual(reg.success, true, 'Candidate registration must succeed');

  win.switchHomeTab('formasi', false);
  assert(!doc.getElementById('homeTabFormasi').classList.contains('hidden'), '#homeTabFormasi must show when portal tab active');
  assertEqual(
    doc.getElementById('formasiMonitorRoot').parentNode,
    doc.getElementById('formasiPortalSlot'),
    'Logged-in portal tab moves Formasi cleanly into #formasiPortalSlot'
  );

  win.startDirectPackage('skd_hots', 'cat');
  assertEqual(win.Exam.getState().isActive, true, 'CAT exam must be active');
  const blocked = win.openFormasiSection();
  assertEqual(blocked, false, 'openFormasiSection() must be blocked during active locked CAT exam');
  assertEqual(consoleErrors.length, 0, `Expected 0 console errors overall, got: ${consoleErrors.join(' | ')}`);
});

module.exports = suite;

if (require.main === module) {
  suite.run().then((res) => {
    console.log(`Results for ${res.suiteName}: ${res.passed}/${res.total} passed in ${res.durationMs}ms`);
    process.exit(res.failed > 0 ? 1 : 0);
  });
}
