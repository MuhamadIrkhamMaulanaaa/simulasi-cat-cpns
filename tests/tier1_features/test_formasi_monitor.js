/**
 * tests/tier1_features/test_formasi_monitor.js
 * Tier 1: Feature Coverage for Integrated Pantau Formasi CPNS 2026 Module
 * (Embedded in Main Landing Page + Logged-In Portal Tab, Public Read-Only UI)
 */

const { createSuite, assert, assertEqual, assertIncludes } = require('../harness');
const { mountAppSandbox } = require('../expansion_helper');
const { FORMASI_DATA } = require('../../data/formasi');
const { createFormasiMonitor, fmClassifyPtiStatus } = require('../../js/formasi');

const suite = createSuite('Tier 1: Pantau Formasi CPNS 2026 (Landing Embedded, Filter, Compare & Public Guard)');

let activeCtx = null;
suite.afterEach(() => {
  if (activeCtx && typeof activeCtx.cleanup === 'function') {
    activeCtx.cleanup();
  }
  activeCtx = null;
});

suite.test('Dataset schema: 21 agencies, 24 jurusan index, >= 23 verified formasi with S-1/D-IV/S-2 & PTI tags', () => {
  assertEqual(FORMASI_DATA.SEED_INSTANSI.length, 21, 'Must have 21 verified central agencies');
  assertEqual(Object.keys(FORMASI_DATA.AGENCY_LOGOS).length, 21, 'Must have 21 agency logo entries');
  assertEqual(FORMASI_DATA.JURUSAN_INDEX_2026.length, 24, 'Must have 24 verified jurusan index entries');
  assert(FORMASI_DATA.SEED_FORMASI.length >= 23, `Expected >= 23 formasi records, got ${FORMASI_DATA.SEED_FORMASI.length}`);

  const ids = new Set();
  for (const r of FORMASI_DATA.SEED_FORMASI) {
    assert(r.id && !ids.has(r.id), `Unique non-empty id required: ${r.id}`);
    ids.add(r.id);
    assert(r.kuota > 0, `Formasi ${r.id} must have positive kuota`);
    assert(r.gajiMax >= r.gajiMin && r.gajiMin > 0, `Formasi ${r.id} must have valid gaji range`);
    assert(r.ipkMin >= 2.0 && r.ipkMin <= 4.0, `Formasi ${r.id} must have valid ipkMin`);
    assert(['S1_PTI', 'S2_PTI', 'SERUMPUN', 'ALL_ONLY'].includes(r.ptiStatus), `Valid ptiStatus on ${r.id}`);
  }

  assert(FORMASI_DATA.SEED_FORMASI.some((r) => r.labelPendidikan.includes('S-1')), 'Must include S-1 formasi');
  assert(FORMASI_DATA.SEED_FORMASI.some((r) => r.labelPendidikan.includes('Diploma IV') || r.labelPendidikan.includes('D-IV')), 'Must include D-IV formasi');
  assert(FORMASI_DATA.SEED_FORMASI.some((r) => r.labelPendidikan.includes('S-2')), 'Must include S-2 formasi');
  assert(FORMASI_DATA.SEED_FORMASI.filter((r) => r.ptiStatus === 'S1_PTI').length >= 5, 'Must include >= 5 S1_PTI formasi');
  assert(FORMASI_DATA.SEED_FORMASI.some((r) => r.ptiStatus === 'S2_PTI'), 'Must include S2_PTI formasi');
});

suite.test('Live jurusan lookup supports exact majors, "pti" alias, and fallback on unknown queries', () => {
  const fm = createFormasiMonitor(FORMASI_DATA, null, {});

  const kom = fm.lookupJurusan('Ilmu Komunikasi');
  assert(kom.matches.length >= 1, 'Ilmu Komunikasi must match index');
  assertEqual(kom.matches[0].nama, 'S-1 Ilmu Komunikasi');
  assertEqual(kom.matches[0].kebutuhan, 30121);

  const pti = fm.lookupJurusan('pti');
  assert(pti.matches.length >= 1, 'Alias "pti" must match Pendidikan Teknologi Informasi');
  assertIncludes(pti.matches[0].nama, 'Pendidikan Teknologi Informasi');
  assert(pti.tableHits.length >= 5, `Alias "pti" must match >= 5 table hits, got ${pti.tableHits.length}`);

  const unknown = fm.lookupJurusan('Astrofisika Kuantum 9999');
  assertEqual(unknown.matches.length, 0);
  assertEqual(unknown.tableHits.length, 0);
});

suite.test('Filtering & sorting: instansi, jenjang (S-2), keyword search, and salary/kuota ordering', () => {
  const fm = createFormasiMonitor(FORMASI_DATA, null, {});

  const allByKuota = fm.getFilteredRecords();
  assertEqual(allByKuota[0].id, 'kemenhut-polhut');

  fm.setSortBy('gaji_desc');
  const allByGaji = fm.getFilteredRecords();
  assertEqual(allByGaji[0].id, 'bpk-pemeriksa');

  fm.setJenjangFilter('S-2');
  const s2List = fm.getFilteredRecords();
  assert(s2List.length >= 1, 'S-2 filter must return >= 1 record');
  assert(s2List.every((r) => r.labelPendidikan.includes('S-2')));

  fm.setJenjangFilter('all');
  fm.handleLiveInput('Hukum');
  const hukumList = fm.getFilteredRecords();
  assert(hukumList.length >= 4, `Hukum query must return >= 4 records, got ${hukumList.length}`);

  fm.clearSearch();
  fm.setInstansiFilter('Badan Pusat Statistik');
  const bpsList = fm.getFilteredRecords();
  assertEqual(bpsList.length, 2);
  assertEqual(fmClassifyPtiStatus('S-2 Pendidikan Teknologi Informasi', 'S-2'), 'S2_PTI');
});

suite.test('Compare targets enforces max 3 items and persists across instances via localStorage', () => {
  const storeMap = new Map();
  const mockLs = {
    getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
    setItem: (k, v) => storeMap.set(k, String(v)),
    removeItem: (k) => storeMap.delete(k)
  };
  const fm1 = createFormasiMonitor(FORMASI_DATA, null, { localStorage: mockLs });
  assertEqual(fm1.getState().compareIds.length, 2, 'Default starts with 2 compared targets');

  const add3 = fm1.toggleCompare('bps-prakom');
  assertEqual(add3.action, 'added');
  assertEqual(add3.size, 3);

  const add4 = fm1.toggleCompare('bpk-pemeriksa');
  assertEqual(add4.action, 'limit', '4th item must be blocked at max 3 limit');
  assertEqual(add4.size, 3);

  const fm2 = createFormasiMonitor(FORMASI_DATA, null, { localStorage: mockLs });
  assertIncludes(fm2.getState().compareIds, 'bps-prakom');
  assertEqual(fm2.getState().compareIds.length, 3);

  const rem = fm2.toggleCompare('bps-prakom');
  assertEqual(rem.action, 'removed');
  assertEqual(rem.size, 2);
});

suite.test('Public read-only compliance & CSV export: zero JSON import/sync UI exposed to visitors', () => {
  activeCtx = mountAppSandbox();
  const { window: win, document: doc, consoleErrors } = activeCtx;

  const html = doc.getElementById('formasiMonitorRoot').innerHTML;
  assertIncludes(html, 'Pantau formasi CPNS 2026', 'Formasi must mount directly on landing page at boot');
  assertIncludes(html, 'fm-search-card', 'Left card must use balanced flex card layout');
  assertIncludes(html, 'fm-rank-card', 'Right card must use balanced flex card layout');
  assert(!html.includes('modalFormasiSync'), 'Public UI must NOT expose JSON sync modal');
  assert(!html.includes('Sync / Impor SSCASN'), 'Public UI must NOT expose JSON sync button');
  assert(!html.includes('fmSyncJsonText'), 'Public UI must NOT expose JSON paste textarea');
  assert(!html.includes('Fokus S-1'), 'Public UI must NOT expose Fokus PTI chip or card');
  assert(!html.includes('fmFilterMode'), 'Public UI must NOT expose Fokus PTI dropdown filter');
  assert(!html.includes('workers.dev'), 'Public UI must NOT hardcode external workers.dev links');

  const exported = win.FormasiMonitor.buildCsvString();
  assertEqual(exported.count, FORMASI_DATA.SEED_FORMASI.length);
  assert(exported.csv.startsWith('\uFEFF'), 'CSV export must start with UTF-8 BOM');
  assertIncludes(exported.csv, 'Badan Pusat Statistik');
  assertEqual(consoleErrors.length, 0, `Expected 0 console errors, got: ${consoleErrors.join(' | ')}`);
});

suite.test('Unified Landing + Logged-In Portal Tab & locked CAT exam protection', () => {
  activeCtx = mountAppSandbox({ pathname: '/formasi' });
  const { window: win, document: doc, consoleErrors } = activeCtx;

  // 1. Guest landing keeps #screenHome visible and mounts Formasi into #sectionFormasi2026
  assert(!doc.getElementById('screenHome').classList.contains('hidden'), '#screenHome must remain visible for embedded Formasi');
  assertEqual(
    doc.getElementById('formasiMonitorRoot').parentNode,
    doc.getElementById('sectionFormasi2026'),
    'Guest mode mounts Formasi directly inside #sectionFormasi2026 on landing page'
  );

  // 2. Logged-in user switches to Portal Formasi tab -> re-attaches into #formasiPortalSlot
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

  // 3. Active locked CAT exam blocks openFormasiSection()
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
