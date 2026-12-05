// js/formasi.js - Pantau Formasi CPNS 2026 (Semua Jurusan & Fokus PTI)
// Zero-Build Browser Module + CommonJS Dual Export + Node Test Sandbox Safe

function fmEsc(str) {
  if (typeof escapeHtml === 'function') return escapeHtml(str);
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmFormatInt(n) {
  const num = Number(n) || 0;
  if (typeof Intl !== 'undefined' && typeof Intl.NumberFormat === 'function') {
    try {
      return new Intl.NumberFormat('id-ID').format(num);
    } catch (_) {
      // Fallback below
    }
  }
  return String(Math.round(num)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function fmFormatMillion(n) {
  const num = Number(n) || 0;
  return `Rp${(num / 1e6).toFixed(2).replace('.', ',')} jt`;
}

function fmFormatIDR(n) {
  return `Rp${fmFormatInt(n)}`;
}

function fmClassifyPtiStatus(jurusanText, jenjangText) {
  const text = `${jurusanText || ''} ${jenjangText || ''}`.toLowerCase();
  if (text.includes('pendidikan teknologi informasi')) {
    return (text.includes('s-2') || text.includes('magister')) ? 'S2_PTI' : 'S1_PTI';
  }
  if (text.includes('pendidikan informatika') || text.includes('teknologi pendidikan') || text.includes('kependidikan')) {
    return 'SERUMPUN';
  }
  return 'ALL_ONLY';
}

function fmInferRecommendedPkg(record) {
  const hay = `${record.jabatan || ''} ${record.jurusan || ''}`.toLowerCase();
  if (hay.includes('pranata komputer') || hay.includes('sandiman') || hay.includes('sistem dan teknologi informasi')) {
    return 'skb_prakom';
  }
  if (hay.includes('teknologi pembelajaran') || hay.includes('guru') || hay.includes('dosen') || hay.includes('laboratorium pendidikan')) {
    return 'skb_ptp_guru';
  }
  return 'skd_hots';
}

function fmShortAgency(name) {
  return String(name || '')
    .replace('Kementerian Pendidikan Tinggi, Sains, dan Teknologi', 'Kemdiktisaintek')
    .replace('Kementerian Pendidikan Dasar dan Menengah', 'Kemendikdasmen')
    .replace('Badan Pengawasan Keuangan dan Pembangunan', 'BPKP')
    .replace('Badan Pemeriksa Keuangan', 'BPK RI')
    .replace('Badan Pusat Statistik', 'BPS')
    .replace('Kementerian Keuangan', 'Kemenkeu')
    .replace('Kejaksaan Republik Indonesia', 'Kejaksaan RI')
    .replace('Kementerian Luar Negeri', 'Kemenlu')
    .replace('Kementerian Hukum', 'Kemenkum')
    .replace('Kementerian Hak Asasi Manusia', 'Kemenham')
    .replace('Kementerian Kehutanan', 'Kemenhut')
    .replace('Kementerian Imigrasi dan Pemasyarakatan', 'Kemenimipas')
    .replace('Kementerian Kependudukan dan Pembangunan Keluarga / BKKBN', 'BKKBN')
    .replace('Mahkamah Agung RI', 'MA RI');
}

function createFormasiMonitor(rawData, storage, env) {
  const data = rawData || (typeof window !== 'undefined' && window.FORMASI_DATA) || {
    SNAPSHOT_LABEL: '5 Des 2026',
    DEADLINE_ISO: '2026-12-21T23:59:59+07:00',
    AGENCY_LOGOS: {},
    JURUSAN_INDEX_2026: [],
    SEED_INSTANSI: [],
    SEED_FORMASI: []
  };

  const COMPARE_KEY = (env && env.STORAGE_KEYS && env.STORAGE_KEYS.FORMASI_COMPARE) || 'cat_formasi_compare';
  const CUSTOM_KEY = (env && env.STORAGE_KEYS && env.STORAGE_KEYS.FORMASI_CUSTOM_RECORDS) || 'cat_formasi_custom_records';

  function normalizeRecord(r, idx) {
    const jurusan = String(r.jurusan || 'Sesuai SSCASN');
    const labelPendidikan = String(r.labelPendidikan || r.label_pendidikan || r.jenjang || 'S-1/Sarjana');
    const rec = {
      id: String(r.id || `imp-${idx}`),
      instansi: String(r.instansi || 'Instansi SSCASN'),
      jabatan: String(r.jabatan || 'Jabatan CPNS'),
      labelPendidikan,
      kuota: Math.max(0, Number(r.kuota !== undefined ? r.kuota : 1) || 0),
      rincianKuota: String(r.rincianKuota || r.rincian_kuota || 'Hasil sinkronisasi SSCASN'),
      gajiMin: Math.max(0, Number(r.gajiMin !== undefined ? r.gajiMin : (r.gaji_min || 0)) || 0),
      gajiMax: Math.max(0, Number(r.gajiMax !== undefined ? r.gajiMax : (r.gaji_max || 0)) || 0),
      ipkMin: Number(r.ipkMin !== undefined ? r.ipkMin : (r.ipk_min || 2.75)) || 2.75,
      jurusan,
      penempatan: String(r.penempatan || 'Sesuai Portal SSCASN'),
      suratResmi: String(r.suratResmi || r.surat_resmi || 'Sinkronisasi SSCASN'),
      syaratKhusus: String(r.syaratKhusus || r.syarat_khusus || 'Cek pengumuman resmi instansi.'),
      skbInfo: String(r.skbInfo || r.skb_info || 'SKB CAT BKN.'),
      ptiStatus: String(r.ptiStatus || r.pti_status || fmClassifyPtiStatus(jurusan, labelPendidikan)),
      recommendedPkgId: String(r.recommendedPkgId || '')
    };
    if (!rec.recommendedPkgId) {
      rec.recommendedPkgId = fmInferRecommendedPkg(rec);
    }
    return rec;
  }

  function loadStoredJson(key, fallback) {
    try {
      if (storage && typeof storage.getRaw === 'function') {
        const raw = storage.getRaw(key, null);
        return raw ? JSON.parse(raw) : fallback;
      }
      if (env && env.localStorage && typeof env.localStorage.getItem === 'function') {
        const raw = env.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      }
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      }
    } catch (_) {
      return fallback;
    }
    return fallback;
  }

  function saveStoredJson(key, val) {
    try {
      const serialized = JSON.stringify(val);
      if (storage && typeof storage.setRaw === 'function') {
        storage.setRaw(key, serialized);
      } else if (env && env.localStorage && typeof env.localStorage.setItem === 'function') {
        env.localStorage.setItem(key, serialized);
      } else if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, serialized);
      }
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function removeStoredKey(key) {
    try {
      if (storage && typeof storage.removeRaw === 'function') {
        storage.removeRaw(key);
      } else if (env && env.localStorage && typeof env.localStorage.removeItem === 'function') {
        env.localStorage.removeItem(key);
      } else if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
    } catch (_) {
      // Ignore storage errors
    }
  }

  const initialCustom = loadStoredJson(CUSTOM_KEY, null);
  const initialRecords = Array.isArray(initialCustom) && initialCustom.length > 0
    ? initialCustom.map(normalizeRecord)
    : (data.SEED_FORMASI || []).map(normalizeRecord);

  const initialCompareRaw = loadStoredJson(COMPARE_KEY, ['bps-statistisi', 'bpkp-auditor']);
  const initialCompare = Array.isArray(initialCompareRaw)
    ? initialCompareRaw.filter((id) => typeof id === 'string').slice(0, 3)
    : ['bps-statistisi', 'bpkp-auditor'];

  const state = {
    mounted: false,
    activeTab: 'formasi',
    isCustomDataset: Array.isArray(initialCustom) && initialCustom.length > 0,
    filters: {
      q: '',
      instansi: 'all',
      jenjang: 'all',
      ptiOnly: false,
      sortBy: 'kuota_desc'
    },
    records: initialRecords,
    compare: new Set(initialCompare),
    selectedDetailId: null
  };

  function getDoc() {
    return (env && env.document) || (typeof document !== 'undefined' ? document : null);
  }

  function getAgencyLogoHtml(instansi, small) {
    const logos = data.AGENCY_LOGOS || {};
    const instLow = String(instansi || '').toLowerCase();
    const key = Object.keys(logos).find((k) => {
      const kl = k.toLowerCase();
      return instLow.includes(kl) || kl.includes(instLow) || (instLow.includes('bkkbn') && kl.includes('bkkbn'));
    });
    const item = key ? logos[key] : { abbr: 'RI', url: '' };
    const cls = small ? 'fm-agency-logo fm-agency-logo-sm' : 'fm-agency-logo';
    if (!item.url) {
      return `<span class="${cls}" title="${fmEsc(instansi)}"><span class="fm-agency-logo-fallback" style="display:inline-flex;">${fmEsc(item.abbr)}</span></span>`;
    }
    return `<span class="${cls}" title="${fmEsc(instansi)}"><img src="${fmEsc(item.url)}" alt="Logo ${fmEsc(instansi)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';"><span class="fm-agency-logo-fallback">${fmEsc(item.abbr)}</span></span>`;
  }

  function getPtiBadgeHtml(ptiStatus) {
    if (ptiStatus === 'S1_PTI') return '<span class="fm-badge fm-badge-green">S-1 PTI</span>';
    if (ptiStatus === 'S2_PTI') return '<span class="fm-badge fm-badge-blue">S-2 PTI</span>';
    if (ptiStatus === 'SERUMPUN') return '<span class="fm-badge fm-badge-warm">Serumpun Kependidikan</span>';
    return '';
  }

  function showToast(msg) {
    const doc = getDoc();
    if (!doc) return;
    const region = doc.getElementById('fmToastRegion');
    if (!region || typeof doc.createElement !== 'function') return;
    const el = doc.createElement('div');
    el.className = 'fm-toast';
    el.textContent = msg;
    if (typeof region.appendChild === 'function') {
      region.appendChild(el);
    }
    const timerFn = (env && env.setTimeout) || (typeof setTimeout === 'function' ? setTimeout : null);
    if (timerFn) {
      timerFn(() => {
        if (el && typeof el.remove === 'function') el.remove();
        else if (el && el.parentNode && typeof el.parentNode.removeChild === 'function') {
          el.parentNode.removeChild(el);
        }
      }, 3200);
    }
  }

  function getFilteredRecords() {
    const f = state.filters;
    const q = (f.q || '').trim().toLowerCase();
    const list = state.records.filter((r) => {
      if (f.ptiOnly && !['S1_PTI', 'S2_PTI', 'SERUMPUN'].includes(r.ptiStatus)) {
        return false;
      }
      if (f.instansi !== 'all' && r.instansi !== f.instansi) {
        return false;
      }
      if (f.jenjang !== 'all' && !r.labelPendidikan.includes(f.jenjang)) {
        return false;
      }
      if (q) {
        const hay = `${r.instansi} ${r.jabatan} ${r.jurusan} ${r.penempatan} ${r.rincianKuota}`.toLowerCase();
        if (q === 'pti') {
          if (!hay.includes('pendidikan teknologi informasi') && !['S1_PTI', 'S2_PTI'].includes(r.ptiStatus)) {
            return false;
          }
        } else if (!hay.includes(q)) {
          return false;
        }
      }
      return true;
    });

    if (f.sortBy === 'kuota_desc') {
      list.sort((a, b) => b.kuota - a.kuota);
    } else if (f.sortBy === 'gaji_desc') {
      list.sort((a, b) => b.gajiMax - a.gajiMax);
    } else {
      list.sort((a, b) => a.instansi.localeCompare(b.instansi));
    }
    return list;
  }

  function lookupJurusan(rawQ) {
    const q = String(rawQ || '').trim();
    const ql = q.toLowerCase();
    const indexList = data.JURUSAN_INDEX_2026 || [];
    if (!ql) {
      return { query: '', matches: [], tableHits: state.records };
    }
    const matches = indexList.filter((j) =>
      j.nama.toLowerCase().includes(ql) ||
      j.ringkas.toLowerCase().includes(ql) ||
      (ql === 'pti' && j.nama.toLowerCase().includes('pendidikan teknologi informasi'))
    );
    const tableHits = state.records.filter((r) => {
      const hay = `${r.instansi} ${r.jabatan} ${r.jurusan} ${r.penempatan}`.toLowerCase();
      if (ql === 'pti') {
        return hay.includes('pendidikan teknologi informasi') || ['S1_PTI', 'S2_PTI'].includes(r.ptiStatus);
      }
      return hay.includes(ql);
    });
    return { query: q, matches, tableHits };
  }

  function computeCountdownText(nowDate) {
    const now = nowDate instanceof Date ? nowDate : new Date();
    const deadline = new Date(data.DEADLINE_ISO || '2026-12-21T23:59:59+07:00');
    const diff = deadline.getTime() - now.getTime();
    if (isNaN(diff)) return '21 Des 2026';
    if (diff <= 0) return 'Ditutup';
    const days = Math.floor(diff / 86400000);
    const hrs = Math.floor((diff % 86400000) / 3600000);
    return `${days}h ${hrs}j`;
  }

  function buildShellHtml() {
    const chipsHtml = [
      '<button type="button" class="fm-chip active" data-fm-chip="">Semua Jurusan</button>',
      '<button type="button" class="fm-chip fm-chip-pti" id="fmQuickPtiBtn" onclick="FormasiMonitor.togglePtiFocus()">Fokus S-1/S-2 PTI</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 Ilmu Komunikasi">S-1 Ilmu Komunikasi (30.121)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 Hukum">S-1 Hukum (28.675)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 Kehutanan">S-1 Kehutanan (22.262)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 Statistika">S-1 Statistika (7.060)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 Akuntansi">S-1 Akuntansi (5.729)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 Teknik Sipil">S-1 Teknik Sipil (4.513)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 Teknik Informatika">S-1 Teknik Informatika (4.374)</button>'
    ].join('');

    return `
      <div class="fm-shell">
        <div class="fm-context-bar">
          <div class="fm-context-left">
            <button type="button" class="btn btn-outline fm-btn-xs" onclick="showScreen('home')">&larr; Kembali ke Beranda CAT</button>
            <span class="fm-badge fm-badge-blue fm-num" id="fmSyncStamp">Data: ${fmEsc(data.SNAPSHOT_LABEL || '5 Des 2026')}</span>
          </div>
          <div class="fm-context-actions">
            <button type="button" class="btn btn-secondary fm-btn-xs" id="fmBtnOpenSync" onclick="FormasiMonitor.openSyncModal()">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>
              Sync / Impor SSCASN
            </button>
            <button type="button" class="btn btn-primary fm-btn-xs" onclick="openPortalTabOrLogin('pkg', 'skd_hots')">Mulai Tryout SKD &rarr;</button>
          </div>
        </div>

        <section class="fm-hero">
          <span class="fm-eyebrow fm-num">Daftar Formasi SSCASN 2026 &bull; 21 Instansi Pusat &bull; Tutup 21 Des 2026</span>
          <h1>Pantau formasi CPNS 2026 <span class="fm-accent">semua jurusan.</span></h1>
          <p class="fm-lead">
            Ketik jurusan apa saja (termasuk S-1/S-2 Pendidikan Teknologi Informasi) untuk melihat kuota kebutuhan, 21 instansi pembuka, estimasi gaji resmi, dan langsung latihan tryout CAT standar BKN.
          </p>
        </section>

        <section class="fm-top-grid" aria-label="Pencarian cepat semua jurusan dan peringkat terbanyak">
          <div class="fm-card">
            <div class="fm-card-kicker">Cek Kuota Semua Jurusan</div>
            <h2 class="fm-card-title">Ketik jurusan, langsung muncul jumlah formasinya</h2>
            <p class="fm-text-sm fm-muted" style="margin:0;">
              Mencakup indeks S-1, D-IV, D-III, dan S-2 dari Daftar Formasi SSCASN BKN (per 1 Des 2026) serta Pengumuman Kemdiktisaintek (5 Des 2026).
            </p>

            <div class="fm-search-wrap">
              <svg class="fm-search-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input id="fmLiveJurusanInput" class="fm-search-input" type="search" autocomplete="off"
                placeholder="Ketik jurusan (cth: PTI, Ilmu Komunikasi, Hukum, Akuntansi, Teknik Informatika)..."
                oninput="FormasiMonitor.handleLiveInput(this.value)">
              <button type="button" class="fm-clear-btn" id="fmLiveJurusanClear" aria-label="Hapus pencarian" onclick="FormasiMonitor.clearSearch()">&times;</button>
            </div>

            <div class="fm-chips-row" id="fmQuickJurusanChips">${chipsHtml}</div>
            <div class="fm-live-results hidden" id="fmLiveJurusanResults" aria-live="polite"></div>

            <div class="fm-kpi-strip">
              <div class="fm-kpi-box">
                <span class="fm-kpi-val is-blue fm-num" id="fmKpiSlots">48.891+</span>
                <span class="fm-kpi-lbl" id="fmKpiSlotsLbl">Formasi S-1/D-IV Tayang</span>
              </div>
              <div class="fm-kpi-box">
                <span class="fm-kpi-val fm-num" id="fmKpiAgencies">21 Instansi</span>
                <span class="fm-kpi-lbl" id="fmKpiAgenciesLbl">Kementerian &amp; Lembaga</span>
              </div>
              <div class="fm-kpi-box">
                <span class="fm-kpi-val fm-num" id="fmKpiSalary">Rp19,00 jt</span>
                <span class="fm-kpi-lbl" id="fmKpiSalaryLbl">Gaji Maks. S-1 (BPK RI)</span>
              </div>
              <div class="fm-kpi-box">
                <span class="fm-kpi-val fm-num" id="fmKpiCountdown">&mdash;</span>
                <span class="fm-kpi-lbl">Batas Akhir 21 Des 2026</span>
              </div>
            </div>
          </div>

          <div class="fm-card fm-rank-card">
            <div>
              <div class="fm-card-kicker">Peringkat Kuota Terbanyak 2026</div>
              <h2 class="fm-card-title">Top 5 Jurusan Peluang Terbesar</h2>
              <p class="fm-text-xs fm-muted" style="margin:0;">Klik jurusan di bawah untuk langsung memfilter daftar formasi &amp; estimasi gajinya.</p>
              <div class="fm-rank-list" id="fmTopJurusanRank"></div>
            </div>

            <div class="fm-tryout-cta">
              <div>
                <div class="fm-tryout-cta-title">Siap Tes SKD &amp; SKB?</div>
                <div class="fm-tryout-cta-desc">Uji target skor 430+ di simulasi CAT BKN resmi.</div>
              </div>
              <button type="button" class="btn btn-primary fm-btn-xs" onclick="openPortalTabOrLogin('pkg', 'skd_hots')">Uji di Tryout &rarr;</button>
            </div>
          </div>
        </section>

        <div class="fm-tabs-center">
          <div class="fm-segmented-tabs" role="tablist" aria-label="Menu Pemantauan Formasi">
            <button type="button" class="fm-seg-btn" role="tab" id="fmTabFormasi" aria-selected="true" onclick="FormasiMonitor.switchTab('formasi')">
              Daftar Formasi &amp; Gaji <span class="fm-seg-count fm-num" id="fmCountFormasi">0</span>
            </button>
            <button type="button" class="fm-seg-btn" role="tab" id="fmTabInstansi" aria-selected="false" onclick="FormasiMonitor.switchTab('instansi')">
              Peta 21 Instansi <span class="fm-seg-count fm-num" id="fmCountInstansi">21</span>
            </button>
            <button type="button" class="fm-seg-btn" role="tab" id="fmTabGaji" aria-selected="false" onclick="FormasiMonitor.switchTab('gaji')">
              Grafik Estimasi Gaji
            </button>
            <button type="button" class="fm-seg-btn" role="tab" id="fmTabBandingkan" aria-selected="false" onclick="FormasiMonitor.switchTab('bandingkan')">
              Bandingkan Target <span class="fm-seg-count fm-num" id="fmCountCompare">0</span>
            </button>
          </div>
        </div>

        <section id="fmPanelFormasi" role="tabpanel">
          <div class="fm-card fm-filter-card">
            <div class="fm-filter-bar">
              <div class="fm-field">
                <label for="fmFilterQ">Cari Jabatan / Jurusan / Lokasi</label>
                <input id="fmFilterQ" class="fm-input" type="search" placeholder="Contoh: Pranata Komputer, PTI, Auditor..."
                  oninput="FormasiMonitor.handleTableSearch(this.value)">
              </div>
              <div class="fm-field">
                <label for="fmFilterInstansi">Filter Instansi</label>
                <select id="fmFilterInstansi" class="fm-select" onchange="FormasiMonitor.setInstansiFilter(this.value)">
                  <option value="all">Semua 21 Instansi</option>
                </select>
              </div>
              <div class="fm-field">
                <label for="fmFilterJenjang">Jenjang</label>
                <select id="fmFilterJenjang" class="fm-select" onchange="FormasiMonitor.setJenjangFilter(this.value)">
                  <option value="all">Semua Jenjang</option>
                  <option value="S-1">S-1 / Sarjana</option>
                  <option value="D-IV">D-IV</option>
                  <option value="S-2">S-2 / Magister</option>
                </select>
              </div>
              <div class="fm-field">
                <label for="fmFilterMode">Cakupan Jurusan</label>
                <select id="fmFilterMode" class="fm-select" onchange="FormasiMonitor.setPtiOnly(this.value === 'pti')">
                  <option value="all">Semua Jurusan</option>
                  <option value="pti">Fokus PTI &amp; Serumpun</option>
                </select>
              </div>
              <div class="fm-field">
                <label for="fmFilterSort">Urutkan</label>
                <select id="fmFilterSort" class="fm-select" onchange="FormasiMonitor.setSortBy(this.value)">
                  <option value="kuota_desc">Kuota Terbanyak</option>
                  <option value="gaji_desc">Gaji Tertinggi</option>
                  <option value="instansi_asc">Nama Instansi (A&ndash;Z)</option>
                </select>
              </div>
              <button type="button" class="btn btn-secondary fm-btn-xs" id="fmBtnExportCsv" onclick="FormasiMonitor.exportCsv()">Ekspor CSV</button>
            </div>
          </div>

          <div class="fm-table-wrap">
            <table class="fm-table">
              <thead>
                <tr>
                  <th>Instansi &amp; Jabatan</th>
                  <th>Kualifikasi Jurusan</th>
                  <th>Kebutuhan</th>
                  <th>Estimasi Gaji / Bln</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody id="fmFormasiTbody"></tbody>
            </table>
          </div>
        </section>

        <section id="fmPanelInstansi" role="tabpanel" class="hidden">
          <div class="fm-instansi-grid" id="fmInstansiGrid"></div>
        </section>

        <section id="fmPanelGaji" role="tabpanel" class="hidden">
          <div class="fm-card">
            <div class="fm-chart-head">
              <div>
                <div class="fm-card-kicker">Komparasi Penghasilan Resmi</div>
                <h2 class="fm-card-title">Top 10 Formasi dengan Estimasi Gaji Tertinggi (Rp Juta / Bulan)</h2>
              </div>
              <span class="fm-badge fm-badge-blue fm-num" id="fmChartStamp">Data: ${fmEsc(data.SNAPSHOT_LABEL || '5 Des 2026')}</span>
            </div>
            <div class="fm-chart-legend">
              <span class="fm-legend-item"><span class="fm-legend-dot is-min"></span> Gaji Minimum</span>
              <span class="fm-legend-item"><span class="fm-legend-dot is-max"></span> Gaji Maksimum</span>
            </div>
            <div class="fm-salary-chart" id="fmSalaryChart"></div>
          </div>
        </section>

        <section id="fmPanelBandingkan" role="tabpanel" class="hidden">
          <div class="fm-compare-grid" id="fmCompareGrid"></div>
        </section>
      </div>

      <div id="modalFormasiDetail" class="modal-overlay hidden" onclick="if(event.target===this)FormasiMonitor.closeDetailModal()">
        <div class="modal-card" style="max-width:640px; padding:24px;">
          <div class="fm-modal-head">
            <div>
              <div id="fmDetailTitle" style="font-size:1.05rem; font-weight:800; color:var(--text-primary);"></div>
              <div id="fmDetailSubtitle" class="fm-text-xs fm-muted" style="margin-top:4px;"></div>
            </div>
            <button type="button" class="modal-close-btn" style="position:static;" onclick="FormasiMonitor.closeDetailModal()" aria-label="Tutup">&times;</button>
          </div>
          <div id="fmDetailBody"></div>
          <div class="fm-modal-foot">
            <button type="button" class="btn btn-outline fm-btn-xs" id="fmBtnDetailCompare" onclick="FormasiMonitor.toggleSelectedDetailCompare()">Bandingkan</button>
            <button type="button" class="btn btn-primary fm-btn-xs" id="fmBtnDetailTryout" onclick="FormasiMonitor.startTryoutFromDetail()">Latihan Tryout SKD &rarr;</button>
          </div>
        </div>
      </div>

      <div id="modalFormasiSync" class="modal-overlay hidden" onclick="if(event.target===this)FormasiMonitor.closeSyncModal()">
        <div class="modal-card" style="max-width:580px; padding:24px;">
          <div class="fm-modal-head">
            <div>
              <div style="font-size:1.05rem; font-weight:800; color:var(--text-primary);">Refresh / Impor Data Formasi SSCASN</div>
              <div class="fm-text-xs fm-muted" style="margin-top:3px;">Unggah file JSON hasil ekspor dari <code>tools/sscasn-sync</code> (<code>/api/export.json</code>) atau tempel array JSON formasi secara langsung.</div>
            </div>
            <button type="button" class="modal-close-btn" style="position:static;" onclick="FormasiMonitor.closeSyncModal()" aria-label="Tutup">&times;</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:14px;">
            <div class="fm-sync-upload-box">
              <div>
                <div style="font-size:0.82rem; font-weight:700; color:var(--text-primary);">Unggah File JSON SSCASN</div>
                <div class="fm-text-xs fm-muted">Mendukung format <code>[...]</code> maupun <code>{"items": [...]}</code></div>
              </div>
              <input id="fmSyncFileInput" type="file" accept=".json,application/json" onchange="FormasiMonitor.handleJsonFileUpload(this)" style="font-size:0.78rem; max-width:220px;">
            </div>
            <div class="fm-field">
              <label for="fmSyncJsonText">Atau Tempel JSON Formasi</label>
              <textarea id="fmSyncJsonText" class="fm-textarea" rows="5"
                placeholder='[{"instansi":"Kementerian ...","jabatan":"Pranata Komputer Ahli Pertama","kuota":10,"gajiMin":6500000,"gajiMax":8500000,"labelPendidikan":"S-1/Sarjana","jurusan":"S-1 Pendidikan Teknologi Informasi"}]'></textarea>
            </div>
            <div id="fmSyncStatusMsg" class="fm-text-xs fm-muted"></div>
          </div>
          <div class="fm-modal-foot">
            <a href="https://sscasn.bkn.go.id/daftar-formasi/" target="_blank" rel="noopener noreferrer" class="btn btn-outline fm-btn-xs">Portal SSCASN &#8599;</a>
            <button type="button" class="btn btn-secondary fm-btn-xs" id="fmBtnResetSeed" onclick="FormasiMonitor.resetToSeedData()">Reset Data Bawaan</button>
            <button type="button" class="btn btn-primary fm-btn-xs" id="fmBtnApplyJson" onclick="FormasiMonitor.applyJsonFromModal()">Terapkan JSON</button>
          </div>
        </div>
      </div>

      <div class="fm-toast-region" id="fmToastRegion" aria-live="polite"></div>
    `;
  }

  function renderTopJurusanRank() {
    const doc = getDoc();
    if (!doc) return;
    const container = doc.getElementById('fmTopJurusanRank');
    if (!container) return;
    const top5 = (data.JURUSAN_INDEX_2026 || []).slice(0, 5);
    if (!top5.length) return;
    const maxVal = top5[0].kebutuhan || 1;
    container.innerHTML = top5.map((j, idx) => {
      const pct = Math.max(8, Math.round((j.kebutuhan / maxVal) * 100));
      return `
        <button type="button" class="fm-rank-item" onclick="FormasiMonitor.pickJurusan('${fmEsc(j.nama).replace(/'/g, '&#39;')}', '${fmEsc(j.query).replace(/'/g, '&#39;')}', true)">
          <div class="fm-rank-top">
            <span class="fm-rank-title"><span class="fm-rank-num fm-num">${idx + 1}</span> ${fmEsc(j.nama)}</span>
            <span class="fm-rank-quota fm-num">${fmFormatInt(j.kebutuhan)} kursi</span>
          </div>
          <div class="fm-bar-bg"><div class="fm-bar-fill" style="width:${pct}%;"></div></div>
        </button>
      `;
    }).join('');
  }

  function syncChipStates(activeJurusan) {
    const doc = getDoc();
    if (!doc) return;
    const qLow = String(activeJurusan || '').trim().toLowerCase();
    const wrap = doc.getElementById('fmQuickJurusanChips');
    if (wrap && typeof wrap.querySelectorAll === 'function') {
      wrap.querySelectorAll('[data-fm-chip]').forEach((btn) => {
        const val = String((btn.dataset && btn.dataset.fmChip) || '').toLowerCase();
        btn.classList.toggle('active', !state.filters.ptiOnly && val === qLow);
      });
    }
    const ptiBtn = doc.getElementById('fmQuickPtiBtn');
    if (ptiBtn) {
      ptiBtn.classList.toggle('active', Boolean(state.filters.ptiOnly));
    }
    const modeSel = doc.getElementById('fmFilterMode');
    if (modeSel) {
      modeSel.value = state.filters.ptiOnly ? 'pti' : 'all';
    }
  }

  function renderLiveJurusanLookup(rawQ) {
    const doc = getDoc();
    if (!doc) return;
    const q = String(rawQ || '').trim();
    const box = doc.getElementById('fmLiveJurusanResults');
    const clearBtn = doc.getElementById('fmLiveJurusanClear');
    const kSlots = doc.getElementById('fmKpiSlots');
    const kSlotsLbl = doc.getElementById('fmKpiSlotsLbl');
    const kAg = doc.getElementById('fmKpiAgencies');
    const kAgLbl = doc.getElementById('fmKpiAgenciesLbl');
    const kSal = doc.getElementById('fmKpiSalary');
    const kSalLbl = doc.getElementById('fmKpiSalaryLbl');

    if (clearBtn) clearBtn.classList.toggle('is-visible', q.length > 0);
    syncChipStates(q);

    if (!q && !state.filters.ptiOnly) {
      if (box) {
        box.classList.add('hidden');
        box.innerHTML = '';
      }
      if (kSlots) kSlots.textContent = '48.891+';
      if (kSlotsLbl) kSlotsLbl.textContent = 'Formasi S-1/D-IV Tayang';
      if (kAg) kAg.textContent = `${(data.SEED_INSTANSI || []).length || 21} Instansi`;
      if (kAgLbl) kAgLbl.textContent = 'Kementerian & Lembaga';
      if (kSal) kSal.textContent = 'Rp19,00 jt';
      if (kSalLbl) kSalLbl.textContent = 'Gaji Maks. S-1 (BPK RI)';
      return;
    }

    const effectiveQuery = q || (state.filters.ptiOnly ? 'Pendidikan Teknologi Informasi' : '');
    const { matches, tableHits } = lookupJurusan(effectiveQuery);

    if (matches.length >= 1) {
      const top = matches[0];
      if (kSlots) kSlots.textContent = fmFormatInt(top.kebutuhan);
      if (kSlotsLbl) kSlotsLbl.textContent = matches.length === 1 ? `Kebutuhan ${top.nama}` : `Terbanyak: ${top.nama}`;
      if (kAg) kAg.textContent = matches.length === 1 ? `${top.instansiCount} Instansi` : `${matches.length} Prodi`;
      if (kAgLbl) kAgLbl.textContent = matches.length === 1 ? 'Instansi Pembuka' : 'Jurusan Cocok';
    } else {
      const sum = tableHits.reduce((acc, item) => acc + item.kuota, 0);
      if (kSlots) kSlots.textContent = fmFormatInt(sum);
      if (kSlotsLbl) kSlotsLbl.textContent = `Cocok untuk "${effectiveQuery}"`;
      if (kAg) kAg.textContent = `${new Set(tableHits.map((x) => x.instansi)).size} Instansi`;
      if (kAgLbl) kAgLbl.textContent = 'Instansi pada Tabel';
    }

    if (tableHits.length > 0) {
      if (kSal) kSal.textContent = fmFormatMillion(Math.max(...tableHits.map((r) => r.gajiMax)));
      if (kSalLbl) kSalLbl.textContent = 'Gaji Maks. Hasil Filter';
    }

    if (!box) return;
    box.classList.remove('hidden');
    if (matches.length > 0) {
      box.innerHTML = matches.slice(0, 6).map((j) => `
        <button type="button" class="fm-lj-item" onclick="FormasiMonitor.pickJurusan('${fmEsc(j.nama).replace(/'/g, '&#39;')}', '${fmEsc(j.query).replace(/'/g, '&#39;')}', false)">
          <div class="fm-lj-head">
            <span class="fm-lj-name">${fmEsc(j.nama)}</span>
            <span class="fm-lj-count fm-num">${fmFormatInt(j.kebutuhan)} kursi</span>
          </div>
          <div class="fm-lj-sub">${j.instansiCount} instansi &middot; ${fmEsc(j.ringkas)}</div>
        </button>
      `).join('');
    } else {
      const sum = tableHits.reduce((acc, item) => acc + item.kuota, 0);
      box.innerHTML = `
        <div class="fm-lj-item" style="grid-column:1 / -1; cursor:default;">
          <div class="fm-lj-head">
            <span class="fm-lj-name">${tableHits.length > 0 ? `Ditemukan ${tableHits.length} formasi cocok untuk "${fmEsc(effectiveQuery)}"` : `Belum ada di snapshot lokal untuk "${fmEsc(effectiveQuery)}"`}</span>
            <span class="fm-lj-count fm-num">${fmFormatInt(sum)} kursi</span>
          </div>
          <div class="fm-lj-sub">${tableHits.length > 0 ? 'Tabel di bawah otomatis difilter sesuai pencarian Anda.' : 'Gunakan tombol Sync / Impor SSCASN atau cek langsung di sscasn.bkn.go.id untuk prodi spesifik tersebut.'}</div>
        </div>
      `;
    }
  }

  function populateInstansiSelect() {
    const doc = getDoc();
    if (!doc) return;
    const sel = doc.getElementById('fmFilterInstansi');
    if (!sel) return;
    const names = Array.from(new Set([
      ...(data.SEED_INSTANSI || []).map((i) => i.nama),
      ...state.records.map((r) => r.instansi)
    ])).sort();
    sel.innerHTML = `<option value="all">Semua ${names.length} Instansi</option>` +
      names.map((n) => `<option value="${fmEsc(n)}">${fmEsc(n)}</option>`).join('');
    sel.value = names.includes(state.filters.instansi) ? state.filters.instansi : 'all';
  }

  function renderTable() {
    const doc = getDoc();
    if (!doc) return;
    const list = getFilteredRecords();
    const countFormasi = doc.getElementById('fmCountFormasi');
    const countCompare = doc.getElementById('fmCountCompare');
    if (countFormasi) countFormasi.textContent = String(list.length);
    if (countCompare) countCompare.textContent = String(state.compare.size);

    const tbody = doc.getElementById('fmFormasiTbody');
    if (!tbody) return;

    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:32px;" class="fm-muted">Tidak ada formasi yang cocok dengan filter saat ini.</td></tr>';
      return;
    }

    tbody.innerHTML = list.map((item) => {
      const isCmp = state.compare.has(item.id);
      const ptiBadge = getPtiBadgeHtml(item.ptiStatus);
      const safeId = fmEsc(item.id).replace(/'/g, '&#39;');
      return `
        <tr>
          <td>
            <div class="fm-agency-cell">
              ${getAgencyLogoHtml(item.instansi, false)}
              <div>
                <div class="fm-jabatan-name">${fmEsc(item.jabatan)}</div>
                <div class="fm-text-xs fm-muted" style="margin-top:2px;">${fmEsc(item.instansi)}</div>
                <div class="fm-badge-row">
                  <span class="fm-badge fm-badge-slate">${fmEsc(item.labelPendidikan)}</span>
                  ${ptiBadge}
                </div>
              </div>
            </div>
          </td>
          <td style="max-width:300px;">
            <div class="fm-text-xs" style="color:var(--text-secondary); line-height:1.48;">${fmEsc(item.jurusan)}</div>
          </td>
          <td>
            <div class="fm-num" style="font-weight:800; font-size:0.95rem; color:var(--text-primary);">${fmFormatInt(item.kuota)}</div>
            <div class="fm-text-xs fm-muted" style="margin-top:2px; max-width:190px;">${fmEsc(item.rincianKuota)}</div>
          </td>
          <td>
            <div class="fm-salary-val fm-num">${fmFormatMillion(item.gajiMin)} &ndash; ${fmFormatMillion(item.gajiMax)}</div>
            <div class="fm-text-xs fm-muted fm-num" style="margin-top:2px;">IPK min ${item.ipkMin.toFixed(2).replace('.', ',')}</div>
          </td>
          <td>
            <div class="fm-action-group">
              <button type="button" class="btn btn-outline fm-btn-xs" onclick="FormasiMonitor.openDetail('${safeId}')">Detail</button>
              <button type="button" class="btn ${isCmp ? 'btn-primary' : 'btn-secondary'} fm-btn-xs" onclick="FormasiMonitor.toggleCompare('${safeId}')">${isCmp ? 'Ditandai' : 'Bandingkan'}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderInstansiGrid() {
    const doc = getDoc();
    if (!doc) return;
    const grid = doc.getElementById('fmInstansiGrid');
    if (!grid) return;
    const instansiList = data.SEED_INSTANSI || [];
    const countEl = doc.getElementById('fmCountInstansi');
    if (countEl) countEl.textContent = String(instansiList.length);
    if (!instansiList.length) return;

    const maxSlots = Math.max(...instansiList.map((i) => i.s1d4), 1);
    grid.innerHTML = instansiList.map((inst) => {
      const pct = Math.max(4, Math.round((inst.s1d4 / maxSlots) * 100));
      const safeNama = fmEsc(inst.nama).replace(/'/g, '&#39;');
      return `
        <button type="button" class="fm-instansi-card" onclick="FormasiMonitor.selectInstansiCard('${safeNama}')">
          <div class="fm-instansi-head">
            ${getAgencyLogoHtml(inst.nama, true)}
            <strong class="fm-instansi-name">${fmEsc(inst.nama)}</strong>
          </div>
          <div class="fm-instansi-meta">
            <span>S-1 / D-IV: <strong class="fm-num" style="color:var(--primary);">${fmFormatInt(inst.s1d4)}</strong></span>
            <span>Total: <strong class="fm-num" style="color:var(--text-primary);">${fmFormatInt(inst.total)}</strong></span>
          </div>
          <div class="fm-bar-bg"><div class="fm-bar-fill" style="width:${pct}%;"></div></div>
          <div class="fm-text-xs fm-muted" style="line-height:1.45;">${fmEsc(inst.catatan)}</div>
        </button>
      `;
    }).join('');
  }

  function renderSalaryChart() {
    const doc = getDoc();
    if (!doc) return;
    const box = doc.getElementById('fmSalaryChart');
    if (!box) return;
    const top = [...state.records].sort((a, b) => b.gajiMax - a.gajiMax).slice(0, 10);
    if (!top.length) {
      box.innerHTML = '<div class="fm-muted" style="text-align:center; padding:24px;">Belum ada data gaji untuk ditampilkan.</div>';
      return;
    }
    const maxVal = Math.max(...top.map((i) => i.gajiMax), 1);
    box.innerHTML = top.map((item) => {
      const pctMin = Math.max(4, Math.round((item.gajiMin / maxVal) * 100));
      const pctMax = Math.max(6, Math.round((item.gajiMax / maxVal) * 100));
      const shortAgency = fmShortAgency(item.instansi);
      const shortRole = item.jabatan.length > 34 ? `${item.jabatan.slice(0, 32)}…` : item.jabatan;
      const titleTip = `${item.instansi} — ${item.jabatan}: ${fmFormatIDR(item.gajiMin)} s.d. ${fmFormatIDR(item.gajiMax)}`;
      return `
        <div class="fm-chart-row" title="${fmEsc(titleTip)}">
          <div>
            <div class="fm-chart-label">${fmEsc(shortAgency)}</div>
            <div class="fm-chart-sublabel">${fmEsc(shortRole)}</div>
          </div>
          <div class="fm-chart-bars">
            <div class="fm-chart-track"><div class="fm-chart-fill-min" style="width:${pctMin}%;"></div></div>
            <div class="fm-chart-track"><div class="fm-chart-fill-max" style="width:${pctMax}%;"></div></div>
          </div>
          <div class="fm-chart-val fm-num">
            ${fmFormatMillion(item.gajiMax)}
            <span class="fm-chart-val-min">min ${fmFormatMillion(item.gajiMin)}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderCompare() {
    const doc = getDoc();
    if (!doc) return;
    const box = doc.getElementById('fmCompareGrid');
    if (!box) return;
    const items = Array.from(state.compare)
      .map((id) => state.records.find((r) => r.id === id))
      .filter(Boolean);

    if (!items.length) {
      box.innerHTML = '<div class="fm-card fm-muted" style="grid-column:1 / -1; text-align:center;">Belum ada formasi ditandai. Klik tombol <strong>Bandingkan</strong> pada tabel formasi (maks. 3 target).</div>';
      return;
    }

    box.innerHTML = items.map((item) => {
      const safeId = fmEsc(item.id).replace(/'/g, '&#39;');
      const recPkg = fmEsc(item.recommendedPkgId || 'skd_hots').replace(/'/g, '&#39;');
      return `
        <div class="fm-card fm-compare-card">
          <div class="fm-agency-cell">
            ${getAgencyLogoHtml(item.instansi, false)}
            <div>
              <div class="fm-jabatan-name">${fmEsc(item.jabatan)}</div>
              <div class="fm-text-xs fm-muted">${fmEsc(item.instansi)}</div>
            </div>
          </div>
          <div class="fm-compare-rows">
            <div><span class="fm-muted">Kebutuhan:</span> <strong class="fm-num">${fmFormatInt(item.kuota)} kursi</strong></div>
            <div><span class="fm-muted">Estimasi Gaji:</span> <strong class="fm-num" style="color:var(--tonal-green-text);">${fmFormatIDR(item.gajiMin)} &ndash; ${fmFormatIDR(item.gajiMax)}</strong></div>
            <div><span class="fm-muted">IPK Minimal:</span> <strong class="fm-num">${item.ipkMin.toFixed(2).replace('.', ',')}</strong></div>
            <div class="fm-text-xs fm-muted"><strong>Penempatan:</strong> ${fmEsc(item.penempatan)}</div>
            <div class="fm-text-xs fm-muted"><strong>SKB:</strong> ${fmEsc(item.skbInfo)}</div>
          </div>
          <div class="fm-compare-actions">
            <button type="button" class="btn btn-outline fm-btn-xs" onclick="FormasiMonitor.toggleCompare('${safeId}')">Hapus</button>
            <button type="button" class="btn btn-primary fm-btn-xs" onclick="openPortalTabOrLogin('pkg', '${recPkg}')">Latihan Tryout &rarr;</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function updateCountdown() {
    const doc = getDoc();
    if (!doc) return;
    const el = doc.getElementById('fmKpiCountdown');
    if (el) el.textContent = computeCountdownText();
  }

  function updateSyncStamps() {
    const doc = getDoc();
    if (!doc) return;
    const label = state.isCustomDataset
      ? `Data Kustom: ${state.records.length} Formasi`
      : `Data: ${data.SNAPSHOT_LABEL || '5 Des 2026'}`;
    const s1 = doc.getElementById('fmSyncStamp');
    const s2 = doc.getElementById('fmChartStamp');
    if (s1) s1.textContent = label;
    if (s2) s2.textContent = label;
  }

  function switchTab(name) {
    const valid = ['formasi', 'instansi', 'gaji', 'bandingkan'];
    const target = valid.includes(name) ? name : 'formasi';
    state.activeTab = target;
    const doc = getDoc();
    if (!doc) return;
    const map = {
      formasi: ['fmTabFormasi', 'fmPanelFormasi'],
      instansi: ['fmTabInstansi', 'fmPanelInstansi'],
      gaji: ['fmTabGaji', 'fmPanelGaji'],
      bandingkan: ['fmTabBandingkan', 'fmPanelBandingkan']
    };
    valid.forEach((t) => {
      const btn = doc.getElementById(map[t][0]);
      const panel = doc.getElementById(map[t][1]);
      if (btn && typeof btn.setAttribute === 'function') {
        btn.setAttribute('aria-selected', String(t === target));
      }
      if (panel) {
        panel.classList.toggle('hidden', t !== target);
      }
    });
    if (target === 'gaji') renderSalaryChart();
    if (target === 'bandingkan') renderCompare();
  }

  function handleLiveInput(val) {
    state.filters.q = String(val || '');
    const doc = getDoc();
    const filterQ = doc && doc.getElementById('fmFilterQ');
    if (filterQ && filterQ.value !== state.filters.q) filterQ.value = state.filters.q;
    renderLiveJurusanLookup(state.filters.q);
    renderTable();
  }

  function handleTableSearch(val) {
    state.filters.q = String(val || '');
    const doc = getDoc();
    const liveInput = doc && doc.getElementById('fmLiveJurusanInput');
    if (liveInput && liveInput.value !== state.filters.q) liveInput.value = state.filters.q;
    renderLiveJurusanLookup(state.filters.q);
    renderTable();
  }

  function clearSearch() {
    state.filters.q = '';
    state.filters.ptiOnly = false;
    const doc = getDoc();
    const liveInput = doc && doc.getElementById('fmLiveJurusanInput');
    const filterQ = doc && doc.getElementById('fmFilterQ');
    if (liveInput) liveInput.value = '';
    if (filterQ) filterQ.value = '';
    renderLiveJurusanLookup('');
    renderTable();
  }

  function pickJurusan(displayLabel, tableQuery, jumpToFormasi) {
    state.filters.ptiOnly = false;
    state.filters.q = String(tableQuery || '');
    const doc = getDoc();
    const liveInput = doc && doc.getElementById('fmLiveJurusanInput');
    const filterQ = doc && doc.getElementById('fmFilterQ');
    if (liveInput) liveInput.value = displayLabel || '';
    if (filterQ) filterQ.value = state.filters.q;
    renderLiveJurusanLookup(displayLabel || '');
    if (jumpToFormasi) switchTab('formasi');
    renderTable();
  }

  function setInstansiFilter(instansi) {
    state.filters.instansi = instansi || 'all';
    const doc = getDoc();
    const sel = doc && doc.getElementById('fmFilterInstansi');
    if (sel) sel.value = state.filters.instansi;
    renderTable();
  }

  function selectInstansiCard(instansi) {
    setInstansiFilter(instansi);
    switchTab('formasi');
    showToast(`Menampilkan formasi ${instansi}`);
  }

  function setJenjangFilter(jenjang) {
    state.filters.jenjang = jenjang || 'all';
    const doc = getDoc();
    const sel = doc && doc.getElementById('fmFilterJenjang');
    if (sel) sel.value = state.filters.jenjang;
    renderTable();
  }

  function setPtiOnly(enabled) {
    state.filters.ptiOnly = Boolean(enabled);
    renderLiveJurusanLookup(state.filters.q);
    renderTable();
  }

  function togglePtiFocus() {
    setPtiOnly(!state.filters.ptiOnly);
    showToast(state.filters.ptiOnly ? 'Mode Fokus S-1/S-2 PTI diaktifkan.' : 'Menampilkan semua jurusan.');
  }

  function setSortBy(sortBy) {
    state.filters.sortBy = ['kuota_desc', 'gaji_desc', 'instansi_asc'].includes(sortBy) ? sortBy : 'kuota_desc';
    const doc = getDoc();
    const sel = doc && doc.getElementById('fmFilterSort');
    if (sel) sel.value = state.filters.sortBy;
    renderTable();
  }

  function toggleCompare(id) {
    if (state.compare.has(id)) {
      state.compare.delete(id);
      saveStoredJson(COMPARE_KEY, Array.from(state.compare));
      renderTable();
      renderCompare();
      showToast('Formasi dihapus dari perbandingan.');
      return { action: 'removed', size: state.compare.size };
    }
    if (state.compare.size >= 3) {
      showToast('Maksimal 3 target perbandingan.');
      return { action: 'limit', size: state.compare.size };
    }
    state.compare.add(id);
    saveStoredJson(COMPARE_KEY, Array.from(state.compare));
    renderTable();
    renderCompare();
    showToast('Formasi ditambahkan ke Bandingkan Target.');
    return { action: 'added', size: state.compare.size };
  }

  function openDetail(id) {
    const item = state.records.find((r) => r.id === id);
    if (!item) return false;
    state.selectedDetailId = id;
    const doc = getDoc();
    if (!doc) return true;
    const modal = doc.getElementById('modalFormasiDetail');
    const titleEl = doc.getElementById('fmDetailTitle');
    const subEl = doc.getElementById('fmDetailSubtitle');
    const bodyEl = doc.getElementById('fmDetailBody');
    const cmpBtn = doc.getElementById('fmBtnDetailCompare');

    if (titleEl) {
      titleEl.innerHTML = `<span class="fm-agency-cell" style="align-items:center;">${getAgencyLogoHtml(item.instansi, false)}<span>${fmEsc(item.jabatan)}</span></span>`;
    }
    if (subEl) subEl.textContent = `${item.instansi} · ${item.suratResmi}`;
    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="fm-modal-kpi">
          <div class="fm-kpi-box"><span class="fm-kpi-val is-blue fm-num">${fmFormatInt(item.kuota)}</span><span class="fm-kpi-lbl">Kebutuhan</span></div>
          <div class="fm-kpi-box"><span class="fm-kpi-val is-green fm-num">${fmFormatMillion(item.gajiMin)} &ndash; ${fmFormatMillion(item.gajiMax)}</span><span class="fm-kpi-lbl">Estimasi Gaji / Bln</span></div>
          <div class="fm-kpi-box"><span class="fm-kpi-val fm-num">&ge; ${item.ipkMin.toFixed(2).replace('.', ',')}</span><span class="fm-kpi-lbl">IPK Minimal</span></div>
        </div>
        <div class="fm-detail-list">
          <div><strong>Kualifikasi Pendidikan:</strong><br><span class="fm-muted">${fmEsc(item.jurusan)}</span></div>
          <div><strong>Rincian Kuota:</strong><br><span class="fm-muted">${fmEsc(item.rincianKuota)}</span></div>
          <div><strong>Lokasi Penempatan:</strong><br><span class="fm-muted">${fmEsc(item.penempatan)}</span></div>
          <div><strong>Syarat Khusus:</strong><br><span class="fm-muted">${fmEsc(item.syaratKhusus)}</span></div>
          <div><strong>Tahapan SKB:</strong><br><span class="fm-muted">${fmEsc(item.skbInfo)}</span></div>
        </div>
      `;
    }
    if (cmpBtn) {
      cmpBtn.textContent = state.compare.has(id) ? 'Hapus dari Perbandingan' : 'Tandai untuk Dibandingkan';
    }
    if (modal) modal.classList.remove('hidden');
    return true;
  }

  function closeDetailModal() {
    const doc = getDoc();
    const modal = doc && doc.getElementById('modalFormasiDetail');
    if (modal) modal.classList.add('hidden');
  }

  function toggleSelectedDetailCompare() {
    if (!state.selectedDetailId) return;
    toggleCompare(state.selectedDetailId);
    openDetail(state.selectedDetailId);
  }

  function startTryoutFromDetail() {
    const item = state.records.find((r) => r.id === state.selectedDetailId);
    closeDetailModal();
    const opener = (env && env.openPortalTabOrLogin) || (typeof window !== 'undefined' && window.openPortalTabOrLogin);
    if (typeof opener === 'function') {
      opener('pkg', item ? (item.recommendedPkgId || 'skd_hots') : 'skd_hots');
    }
  }

  function openSyncModal() {
    const doc = getDoc();
    const modal = doc && doc.getElementById('modalFormasiSync');
    const msgEl = doc && doc.getElementById('fmSyncStatusMsg');
    if (msgEl) {
      msgEl.textContent = state.isCustomDataset
        ? `Saat ini menggunakan ${state.records.length} formasi hasil impor kustom.`
        : `Saat ini menggunakan ${state.records.length} formasi terverifikasi bawaan (${data.SNAPSHOT_LABEL || '5 Des 2026'}).`;
    }
    if (modal) modal.classList.remove('hidden');
  }

  function closeSyncModal() {
    const doc = getDoc();
    const modal = doc && doc.getElementById('modalFormasiSync');
    if (modal) modal.classList.add('hidden');
  }

  function importJsonString(rawText) {
    try {
      const parsed = JSON.parse(String(rawText || ''));
      const arr = Array.isArray(parsed)
        ? parsed
        : (parsed && Array.isArray(parsed.items) ? parsed.items : null);
      if (!arr || !arr.length) {
        return { success: false, error: 'JSON harus berisi array formasi (atau objek {"items": [...]}) yang tidak kosong.' };
      }
      state.records = arr.map(normalizeRecord);
      state.isCustomDataset = true;
      saveStoredJson(CUSTOM_KEY, state.records);
      populateInstansiSelect();
      updateSyncStamps();
      renderTable();
      if (state.activeTab === 'gaji') renderSalaryChart();
      if (state.activeTab === 'bandingkan') renderCompare();
      return { success: true, count: state.records.length };
    } catch (_) {
      return { success: false, error: 'Format JSON tidak valid. Pastikan berupa array JSON atau hasil ekspor SSCASN.' };
    }
  }

  function applyJsonFromModal() {
    const doc = getDoc();
    const txt = doc && doc.getElementById('fmSyncJsonText');
    const msg = doc && doc.getElementById('fmSyncStatusMsg');
    const res = importJsonString(txt ? txt.value : '');
    if (res.success) {
      closeSyncModal();
      showToast(`Berhasil memuat ${res.count} formasi baru.`);
    } else {
      if (msg) msg.textContent = res.error;
      showToast(res.error);
    }
    return res;
  }

  function handleJsonFileUpload(inputEl) {
    if (!inputEl || !inputEl.files || !inputEl.files[0]) return;
    if (typeof FileReader === 'undefined') return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      const content = ev && ev.target ? String(ev.target.result || '') : '';
      const doc = getDoc();
      const txt = doc && doc.getElementById('fmSyncJsonText');
      if (txt) txt.value = content;
      applyJsonFromModal();
    };
    reader.readAsText(inputEl.files[0]);
  }

  function resetToSeedData() {
    state.records = (data.SEED_FORMASI || []).map(normalizeRecord);
    state.isCustomDataset = false;
    removeStoredKey(CUSTOM_KEY);
    populateInstansiSelect();
    updateSyncStamps();
    renderTable();
    if (state.activeTab === 'gaji') renderSalaryChart();
    if (state.activeTab === 'bandingkan') renderCompare();
    closeSyncModal();
    showToast(`Data dikembalikan ke ${state.records.length} formasi terverifikasi bawaan.`);
    return state.records.length;
  }

  function buildCsvString() {
    const list = getFilteredRecords();
    const headers = ['Instansi', 'Jabatan', 'Jenjang', 'Kebutuhan', 'Gaji Min', 'Gaji Max', 'IPK Min', 'Status PTI', 'Jurusan'];
    const rows = list.map((r) => [
      r.instansi,
      r.jabatan,
      r.labelPendidikan,
      r.kuota,
      r.gajiMin,
      r.gajiMax,
      r.ipkMin,
      r.ptiStatus,
      r.jurusan
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));
    return {
      count: list.length,
      csv: `\uFEFF${[headers.join(','), ...rows].join('\n')}`
    };
  }

  function exportCsv() {
    const { count, csv } = buildCsvString();
    const doc = getDoc();
    if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && doc) {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = doc.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'catcpns-formasi-2026.csv';
      if (typeof a.click === 'function') a.click();
    }
    showToast(`Diekspor ${count} baris ke CSV.`);
    return { count, csv };
  }

  function bindChipDelegation() {
    const doc = getDoc();
    if (!doc) return;
    const chipsWrap = doc.getElementById('fmQuickJurusanChips');
    if (chipsWrap && typeof chipsWrap.addEventListener === 'function') {
      chipsWrap.addEventListener('click', (e) => {
        const target = e && e.target;
        const btn = target && typeof target.closest === 'function' ? target.closest('[data-fm-chip]') : null;
        if (!btn) return;
        const jur = (btn.dataset && btn.dataset.fmChip) || '';
        const qUse = jur.replace(/^(S-1|D-IV|D-III|S-2)\s+/i, '');
        pickJurusan(jur, qUse, false);
      });
    }
  }

  function mount() {
    const doc = getDoc();
    if (!doc) return false;
    const root = doc.getElementById('formasiMonitorRoot');
    if (!root) return false;
    if (!state.mounted) {
      root.innerHTML = buildShellHtml();
      state.mounted = true;
      bindChipDelegation();
    }
    populateInstansiSelect();
    renderTopJurusanRank();
    updateCountdown();
    updateSyncStamps();
    renderLiveJurusanLookup(state.filters.q);
    renderTable();
    renderInstansiGrid();
    renderCompare();
    if (state.activeTab === 'gaji') renderSalaryChart();
    return true;
  }

  function syncTheme() {
    if (state.mounted && state.activeTab === 'gaji') {
      renderSalaryChart();
    }
  }

  function getState() {
    return {
      mounted: state.mounted,
      activeTab: state.activeTab,
      isCustomDataset: state.isCustomDataset,
      filters: { ...state.filters },
      recordsCount: state.records.length,
      compareIds: Array.from(state.compare)
    };
  }

  return {
    mount,
    syncTheme,
    switchTab,
    handleLiveInput,
    handleTableSearch,
    clearSearch,
    pickJurusan,
    setInstansiFilter,
    selectInstansiCard,
    setJenjangFilter,
    setPtiOnly,
    togglePtiFocus,
    setSortBy,
    toggleCompare,
    openDetail,
    closeDetailModal,
    toggleSelectedDetailCompare,
    startTryoutFromDetail,
    openSyncModal,
    closeSyncModal,
    importJsonString,
    applyJsonFromModal,
    handleJsonFileUpload,
    resetToSeedData,
    buildCsvString,
    exportCsv,
    getFilteredRecords,
    lookupJurusan,
    computeCountdownText,
    getState
  };
}

const FormasiMonitor = typeof window !== 'undefined'
  ? createFormasiMonitor(window.FORMASI_DATA, window.Storage, window)
  : null;

if (typeof window !== 'undefined') {
  window.FormasiMonitor = FormasiMonitor;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createFormasiMonitor,
    fmFormatInt,
    fmFormatMillion,
    fmFormatIDR,
    fmClassifyPtiStatus
  };
}
