// js/formasi.js - Pantau Formasi CPNS 2026 (100% Live Official SSCASN BKN Dataset)
// Covers ALL Education Levels: SMA/SMK, D-I (0), D-II (0), D-III, D-IV, S-1, Profesi, S-2, S-3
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
    .replace('Kementerian Kesehatan', 'Kemenkes')
    .replace('Kementerian Agama', 'Kemenag')
    .replace('Kementerian Koperasi', 'Kemenkop')
    .replace('Kementerian Pertanian', 'Kementan')
    .replace('Kementerian Kelautan dan Perikanan', 'KKP')
    .replace('Kementerian Imigrasi dan Pemasyarakatan', 'Kemenimipas')
    .replace('Kementerian Kependudukan Dan Pembangunan Keluarga/Badan Kependudukan Dan Keluarga Berencana Nasional', 'BKKBN')
    .replace('Badan Siber dan Sandi Negara', 'BSSN')
    .replace('Badan Gizi Nasional', 'BGN')
    .replace('Badan Intelijen Negara', 'BIN')
    .replace('Kepolisian Negara', 'Polri')
    .replace('Mahkamah Agung RI', 'MA RI');
}

function createFormasiMonitor(rawData, storage, env) {
  const data = rawData || (typeof window !== 'undefined' && window.FORMASI_DATA) || {
    SNAPSHOT_LABEL: '5 Des 2026',
    TOTAL_KURSI: 132498,
    TOTAL_LOKASI_BARIS: 21429,
    TOTAL_INSTANSI: 22,
    TOTAL_PRODI: 0,
    DEADLINE_ISO: '2026-12-21T23:59:59+07:00',
    AGENCY_LOGOS: {},
    JENJANG_SUMMARY: [],
    PRODI_LIST: [],
    JURUSAN_INDEX_2026: [],
    SEED_INSTANSI: [],
    SEED_FORMASI: []
  };

  const PRODI_LIST = Array.isArray(data.PRODI_LIST) ? data.PRODI_LIST : [];
  const PRODI_LOWER = PRODI_LIST.map((p) => String(p || '').toLowerCase());
  const COMPARE_KEY = (env && env.STORAGE_KEYS && env.STORAGE_KEYS.FORMASI_COMPARE) || 'cat_formasi_compare';
  const PAGE_SIZE = 30;

  function normalizeRecord(r, idx) {
    const jurusan = String(r.jurusan || 'Sesuai SSCASN');
    const labelPendidikan = String(r.labelPendidikan || r.label_pendidikan || r.jenjang || 'S-1/Sarjana');
    const rec = {
      id: String(r.id || `fm-${idx}`),
      instansi: String(r.instansi || 'Instansi SSCASN'),
      jabatan: String(r.jabatan || 'Jabatan CPNS'),
      labelPendidikan,
      jenjangTags: Array.isArray(r.jenjangTags) && r.jenjangTags.length ? r.jenjangTags : ['S-1'],
      kuota: Math.max(0, Number(r.kuota !== undefined ? r.kuota : 1) || 0),
      lokasiCount: Math.max(1, Number(r.lokasiCount || 1) || 1),
      rincianKuota: String(r.rincianKuota || r.rincian_kuota || 'Data Live SSCASN BKN'),
      gajiMin: Math.max(0, Number(r.gajiMin !== undefined ? r.gajiMin : (r.gaji_min || 0)) || 0),
      gajiMax: Math.max(0, Number(r.gajiMax !== undefined ? r.gajiMax : (r.gaji_max || 0)) || 0),
      usiaMin: Number(r.usiaMin || 18) || 18,
      usiaMax: Number(r.usiaMax || 35) || 35,
      butuhStr: Boolean(r.butuhStr),
      prodiIds: Array.isArray(r.prodiIds) ? r.prodiIds : [],
      prodiCount: Number(r.prodiCount || (Array.isArray(r.prodiIds) ? r.prodiIds.length : 0)) || 0,
      jurusan,
      penempatan: String(r.penempatan || 'Sesuai Portal SSCASN'),
      suratResmi: String(r.suratResmi || r.surat_resmi || 'Live API Resmi SSCASN BKN (5 Des 2026)'),
      syaratKhusus: String(r.syaratKhusus || r.syarat_khusus || 'Lihat pengumuman resmi instansi.'),
      jobdesc: String(r.jobdesc || ''),
      recommendedPkgId: String(r.recommendedPkgId || '')
    };
    if (!rec.recommendedPkgId) {
      rec.recommendedPkgId = fmInferRecommendedPkg(rec);
    }
    rec._hayBase = `${rec.instansi} ${fmShortAgency(rec.instansi)} ${rec.jabatan} ${rec.labelPendidikan} ${rec.penempatan} ${rec.jurusan}`.toLowerCase();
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

  const allRecords = (data.SEED_FORMASI || []).map(normalizeRecord);
  const validIdSet = new Set(allRecords.map((r) => r.id));

  function pickDefaultCompareIds() {
    const picks = [];
    const bps = allRecords.find((r) => r.instansi === 'Badan Pusat Statistik' && r.jabatan.toLowerCase().includes('statistisi'));
    const bpkp = allRecords.find((r) => r.instansi === 'Badan Pengawasan Keuangan dan Pembangunan' && r.jabatan.toLowerCase().includes('auditor'));
    if (bps) picks.push(bps.id);
    if (bpkp) picks.push(bpkp.id);
    if (picks.length < 2) {
      for (const r of allRecords) {
        if (!picks.includes(r.id)) picks.push(r.id);
        if (picks.length >= 2) break;
      }
    }
    return picks;
  }

  const storedCompareRaw = loadStoredJson(COMPARE_KEY, null);
  const restoredCompare = Array.isArray(storedCompareRaw)
    ? storedCompareRaw.filter((id) => typeof id === 'string' && validIdSet.has(id)).slice(0, 3)
    : [];
  const initialCompare = restoredCompare.length ? restoredCompare : pickDefaultCompareIds();

  const state = {
    mounted: false,
    activeTab: 'formasi',
    visibleLimit: PAGE_SIZE,
    countdownTimerId: null,
    filters: {
      q: '',
      instansi: 'all',
      jenjang: 'all',
      sortBy: 'kuota_desc'
    },
    records: allRecords,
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
      return instLow === kl || instLow.includes(kl) || kl.includes(instLow) || (instLow.includes('bkkbn') && kl.includes('bkkbn'));
    });
    const item = key ? logos[key] : { abbr: 'RI', url: '' };
    const cls = small ? 'fm-agency-logo fm-agency-logo-sm' : 'fm-agency-logo';
    if (!item.url) {
      return `<span class="${cls}" title="${fmEsc(instansi)}"><span class="fm-agency-logo-fallback" style="display:inline-flex;">${fmEsc(item.abbr)}</span></span>`;
    }
    return `<span class="${cls}" title="${fmEsc(instansi)}"><img src="${fmEsc(item.url)}" alt="Logo ${fmEsc(instansi)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';"><span class="fm-agency-logo-fallback">${fmEsc(item.abbr)}</span></span>`;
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

  function findMatchingProdiIdSet(queryLower) {
    if (!queryLower || !PRODI_LOWER.length) return null;
    const isPtiAlias = queryLower === 'pti';
    const matched = new Set();
    for (let i = 0; i < PRODI_LOWER.length; i++) {
      const p = PRODI_LOWER[i];
      if (isPtiAlias ? p.includes('pendidikan teknologi informasi') : p.includes(queryLower)) {
        matched.add(i);
      }
    }
    return matched;
  }

  function matchesJenjang(record, jenjangKey) {
    if (!jenjangKey || jenjangKey === 'all') return true;
    if (jenjangKey === 'D-I' || jenjangKey === 'D-II') return false;
    return record.jenjangTags.includes(jenjangKey);
  }

  function getFilteredRecords() {
    const f = state.filters;
    const q = (f.q || '').trim().toLowerCase();
    const matchedProdiIds = q ? findMatchingProdiIdSet(q) : null;

    const list = state.records.filter((r) => {
      if (f.instansi !== 'all' && r.instansi !== f.instansi) {
        return false;
      }
      if (!matchesJenjang(r, f.jenjang)) {
        return false;
      }
      if (q) {
        if (r._hayBase.includes(q)) return true;
        if (q === 'pti' && r._hayBase.includes('pendidikan teknologi informasi')) return true;
        if (matchedProdiIds && matchedProdiIds.size > 0 && r.prodiIds.length > 0) {
          for (let i = 0; i < r.prodiIds.length; i++) {
            if (matchedProdiIds.has(r.prodiIds[i])) return true;
          }
        }
        return false;
      }
      return true;
    });

    if (f.sortBy === 'kuota_desc') {
      list.sort((a, b) => b.kuota - a.kuota || b.gajiMax - a.gajiMax);
    } else if (f.sortBy === 'gaji_desc') {
      list.sort((a, b) => b.gajiMax - a.gajiMax || b.kuota - a.kuota);
    } else {
      list.sort((a, b) => a.instansi.localeCompare(b.instansi) || b.kuota - a.kuota);
    }
    return list;
  }

  function lookupJurusan(rawQ, jenjangKey) {
    const q = String(rawQ || '').trim();
    const ql = q.toLowerCase();
    const jFilter = jenjangKey !== undefined ? jenjangKey : state.filters.jenjang;
    const indexList = data.JURUSAN_INDEX_2026 || [];
    if (!ql) {
      return { query: '', matches: [], tableHits: getFilteredRecords() };
    }
    const matches = indexList.filter((j) => {
      if (jFilter && jFilter !== 'all' && j.jenjang !== jFilter) return false;
      const nl = j.nama.toLowerCase();
      if (ql === 'pti') return nl.includes('pendidikan teknologi informasi');
      return nl.includes(ql) || j.ringkas.toLowerCase().includes(ql);
    });
    const matchedIds = findMatchingProdiIdSet(ql);
    const tableHits = state.records.filter((r) => {
      if (jFilter && jFilter !== 'all' && !matchesJenjang(r, jFilter)) return false;
      if (r._hayBase.includes(ql)) return true;
      if (matchedIds && matchedIds.size > 0) {
        for (let i = 0; i < r.prodiIds.length; i++) {
          if (matchedIds.has(r.prodiIds[i])) return true;
        }
      }
      return false;
    });
    return { query: q, matches, tableHits };
  }

  function getCountdownParts(nowDate) {
    const now = nowDate instanceof Date ? nowDate : new Date();
    const deadline = new Date(data.DEADLINE_ISO || '2026-12-21T23:59:59+07:00');
    const diff = deadline.getTime() - now.getTime();
    if (isNaN(diff) || diff <= 0) {
      return {
        expired: true,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        daysStr: '00',
        hoursStr: '00',
        minutesStr: '00',
        secondsStr: '00',
        compactText: 'Ditutup'
      };
    }
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    const pad2 = (n) => String(n).padStart(2, '0');
    return {
      expired: false,
      days,
      hours,
      minutes,
      seconds,
      daysStr: pad2(days),
      hoursStr: pad2(hours),
      minutesStr: pad2(minutes),
      secondsStr: pad2(seconds),
      compactText: `${days}h ${pad2(hours)}j ${pad2(minutes)}m`
    };
  }

  function computeCountdownText(nowDate) {
    return getCountdownParts(nowDate).compactText;
  }

  function buildJenjangStripHtml() {
    const totalKursi = data.TOTAL_KURSI || state.records.reduce((acc, r) => acc + r.kuota, 0);
    const levels = data.JENJANG_SUMMARY || [];
    const pills = [
      `<button type="button" class="fm-jenjang-pill ${state.filters.jenjang === 'all' ? 'active' : ''}" onclick="FormasiMonitor.setJenjangFilter('all')">Semua Jenjang <span class="fm-jenjang-cnt fm-num">${fmFormatInt(totalKursi)}</span></button>`
    ];
    for (const lv of levels) {
      const isZero = lv.kursi === 0;
      const isAct = state.filters.jenjang === lv.key;
      const safeKey = fmEsc(lv.key).replace(/'/g, '&#39;');
      pills.push(
        `<button type="button" class="fm-jenjang-pill ${isAct ? 'active' : ''} ${isZero ? 'is-zero' : ''}" title="${fmEsc(lv.note)}" onclick="FormasiMonitor.setJenjangFilter('${safeKey}')">${fmEsc(lv.key)} <span class="fm-jenjang-cnt fm-num">${fmFormatInt(lv.kursi)}</span></button>`
      );
    }
    return pills.join('');
  }

  function buildDefaultHighlightsHtml() {
    return `
      <button type="button" class="fm-lj-item" onclick="FormasiMonitor.setJenjangFilter('SMA/SMK')">
        <div class="fm-lj-head">
          <span class="fm-lj-name">SMA / SMK / SLTA</span>
          <span class="fm-lj-count fm-num">33.009 kursi</span>
        </div>
        <div class="fm-lj-sub">Polhut Pemula, Manggala Agni, Kemenimipas, MA, Kemenkeu, BSSN</div>
      </button>
      <button type="button" class="fm-lj-item" onclick="FormasiMonitor.setJenjangFilter('D-III')">
        <div class="fm-lj-head">
          <span class="fm-lj-name">Diploma III (D-III)</span>
          <span class="fm-lj-count fm-num">30.529 kursi</span>
        </div>
        <div class="fm-lj-sub">Polhut Terampil, Kemenkes, Kemenimipas, Kejaksaan, Kemendikdasmen</div>
      </button>
      <button type="button" class="fm-lj-item" onclick="FormasiMonitor.setJenjangFilter('S-1')">
        <div class="fm-lj-head">
          <span class="fm-lj-name">S-1 &amp; D-IV</span>
          <span class="fm-lj-count fm-num">49.387 kursi</span>
        </div>
        <div class="fm-lj-sub">Kemenhut, BPS, MA, BPKP, BGN, Kemenkeu, BPK RI (Rp18–19 jt)</div>
      </button>
      <button type="button" class="fm-lj-item" onclick="FormasiMonitor.setJenjangFilter('S-2')">
        <div class="fm-lj-head">
          <span class="fm-lj-name">Profesi, S-2 &amp; S-3</span>
          <span class="fm-lj-count fm-num">19.210 kursi</span>
        </div>
        <div class="fm-lj-sub">Dokter/Gigi Kemenkes (8.486+), Dosen Kemenag S-2/S-3 (5.840)</div>
      </button>
    `;
  }

  function buildShellHtml() {
    const totalKursi = data.TOTAL_KURSI || 132498;
    const totalInst = data.TOTAL_INSTANSI || (data.SEED_INSTANSI || []).length || 22;
    const totalProdi = data.TOTAL_PRODI || PRODI_LIST.length || 3087;
    const chipsHtml = [
      '<button type="button" class="fm-chip active" data-fm-chip="">Semua Jurusan</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="SLTA SEDERAJAT">SLTA Sederajat (30.966)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 ILMU KOMUNIKASI">S-1 Ilmu Komunikasi (30.121)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 PERTANIAN">S-1 Pertanian (29.618)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 ILMU HUKUM">S-1 Ilmu Hukum (28.713)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="D-III KEHUTANAN">D-III Kehutanan (20.134)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 MANAJEMEN">S-1 Manajemen (11.680)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="S-1 AKUNTANSI">S-1 Akuntansi (5.729)</button>',
      '<button type="button" class="fm-chip fm-num" data-fm-chip="PROFESI DOKTER">Profesi Dokter (4.711)</button>'
    ].join('');

    return `
      <div class="fm-shell">
        <div class="fm-hero">
          <span class="fm-eyebrow fm-num">Live SSCASN BKN 2026 &bull; ${fmFormatInt(totalKursi)} Kursi &bull; ${totalInst} Instansi Pusat &bull; Tutup 21 Des 2026</span>
          <h2 class="fm-hero-title">Pantau formasi CPNS 2026 <span class="fm-accent">semua jenjang &amp; jurusan.</span></h2>
          <p class="fm-lead">
            Mencakup data live resmi BKN per ${fmEsc(data.SNAPSHOT_LABEL || '5 Des 2026')} untuk jenjang SMA/SMK, D-I/D-II, D-III, D-IV, S-1, Profesi, S-2, dan S-3 (${fmFormatInt(totalProdi)} jurusan unik).
          </p>
        </div>

        <div class="fm-countdown-banner" id="fmCountdownBanner" role="timer" aria-live="off" aria-label="Hitung mundur batas akhir pendaftaran SSCASN 2026">
          <div class="fm-cd-info">
            <span class="fm-cd-kicker"><span class="fm-cd-dot" aria-hidden="true"></span> <span id="fmCdStatusLabel">Hitung Mundur Penutupan Pendaftaran SSCASN 2026</span></span>
            <span class="fm-cd-sub">Batas akhir unggah berkas: <strong>Senin, 21 Desember 2026 pukul 23:59 WIB</strong></span>
          </div>
          <div class="fm-cd-clock">
            <div class="fm-cd-tile"><span class="fm-cd-num" id="fmCdDays">00</span><span class="fm-cd-lbl">Hari</span></div>
            <span class="fm-cd-sep" aria-hidden="true">:</span>
            <div class="fm-cd-tile"><span class="fm-cd-num" id="fmCdHours">00</span><span class="fm-cd-lbl">Jam</span></div>
            <span class="fm-cd-sep" aria-hidden="true">:</span>
            <div class="fm-cd-tile"><span class="fm-cd-num" id="fmCdMinutes">00</span><span class="fm-cd-lbl">Menit</span></div>
            <span class="fm-cd-sep" aria-hidden="true">:</span>
            <div class="fm-cd-tile"><span class="fm-cd-num" id="fmCdSeconds">00</span><span class="fm-cd-lbl">Detik</span></div>
          </div>
        </div>

        <div class="fm-jenjang-strip" id="fmJenjangStrip" aria-label="Filter Jenjang Pendidikan CPNS 2026">${buildJenjangStripHtml()}</div>

        <div class="fm-top-grid" aria-label="Pencarian cepat semua jurusan dan peringkat terbanyak">
          <div class="fm-card fm-search-card">
            <div>
              <div class="fm-card-kicker">Cek Kuota ${fmFormatInt(totalProdi)} Jurusan Resmi BKN</div>
              <h3 class="fm-card-title">Ketik jurusan apa saja dari SMA/SMK hingga S-3</h3>
              <p class="fm-text-sm fm-muted" style="margin:0;">
                Angka kursi mencakup peluang lintas-prodi beserta rincian kursi khusus 1 jurusan agar transparan.
              </p>

              <div class="fm-search-wrap">
                <svg class="fm-search-ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                <input id="fmLiveJurusanInput" class="fm-search-input" type="search" autocomplete="off"
                  placeholder="Ketik jurusan (cth: SMK RPL, SLTA, D-III Radiologi, Hukum, Akuntansi, Dokter, S-2)..."
                  oninput="FormasiMonitor.handleLiveInput(this.value)">
                <button type="button" class="fm-clear-btn" id="fmLiveJurusanClear" aria-label="Hapus pencarian" onclick="FormasiMonitor.clearSearch()">&times;</button>
              </div>

              <div class="fm-chips-row" id="fmQuickJurusanChips">${chipsHtml}</div>
              <div class="fm-live-results" id="fmLiveJurusanResults" aria-live="polite"></div>
            </div>

            <div class="fm-kpi-strip">
              <div class="fm-kpi-box">
                <span class="fm-kpi-val is-blue fm-num" id="fmKpiSlots">${fmFormatInt(totalKursi)}</span>
                <span class="fm-kpi-lbl" id="fmKpiSlotsLbl">Total Kursi CPNS Live</span>
              </div>
              <div class="fm-kpi-box">
                <span class="fm-kpi-val fm-num" id="fmKpiAgencies">${totalInst} Instansi</span>
                <span class="fm-kpi-lbl" id="fmKpiAgenciesLbl">Kementerian &amp; Lembaga</span>
              </div>
              <div class="fm-kpi-box">
                <span class="fm-kpi-val fm-num" id="fmKpiSalary">Rp19,00 jt</span>
                <span class="fm-kpi-lbl" id="fmKpiSalaryLbl">Gaji Maks. (BPK RI)</span>
              </div>
              <div class="fm-kpi-box">
                <span class="fm-kpi-val fm-num" id="fmKpiCountdown">&mdash;</span>
                <span class="fm-kpi-lbl">Batas Akhir 21 Des 2026</span>
              </div>
            </div>
          </div>

          <div class="fm-card fm-rank-card">
            <div>
              <div class="fm-card-kicker" id="fmRankKicker">Peringkat Kuota Eligible Terbanyak 2026</div>
              <h3 class="fm-card-title" id="fmRankTitle">Top Jurusan Peluang Terbesar (SMA/SMK &ndash; S-2)</h3>
              <p class="fm-text-sm fm-muted" style="margin:0;">Pilih jenjang di bawah untuk melihat Top 5 prodi per tingkat pendidikan. Klik jurusan untuk memfilter tabel.</p>
              <div class="fm-rank-tabs" id="fmRankTabs" role="tablist" aria-label="Pilih jenjang peringkat jurusan"></div>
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
        </div>

        <div class="fm-tabs-center">
          <div class="fm-segmented-tabs" role="tablist" aria-label="Menu Pemantauan Formasi">
            <button type="button" class="fm-seg-btn" role="tab" id="fmTabFormasi" aria-selected="true" onclick="FormasiMonitor.switchTab('formasi')">
              Daftar Formasi &amp; Gaji <span class="fm-seg-count fm-num" id="fmCountFormasi">0</span>
            </button>
            <button type="button" class="fm-seg-btn" role="tab" id="fmTabInstansi" aria-selected="false" onclick="FormasiMonitor.switchTab('instansi')">
              Peta ${totalInst} Instansi <span class="fm-seg-count fm-num" id="fmCountInstansi">${totalInst}</span>
            </button>
            <button type="button" class="fm-seg-btn" role="tab" id="fmTabGaji" aria-selected="false" onclick="FormasiMonitor.switchTab('gaji')">
              Grafik Estimasi Gaji
            </button>
            <button type="button" class="fm-seg-btn" role="tab" id="fmTabBandingkan" aria-selected="false" onclick="FormasiMonitor.switchTab('bandingkan')">
              Bandingkan Target <span class="fm-seg-count fm-num" id="fmCountCompare">0</span>
            </button>
          </div>
        </div>

        <div id="fmPanelFormasi" role="tabpanel">
          <div class="fm-card fm-filter-card">
            <div class="fm-filter-bar">
              <div class="fm-field">
                <label for="fmFilterQ">Cari Jabatan / Jurusan / Lokasi</label>
                <input id="fmFilterQ" class="fm-input" type="search" placeholder="Contoh: Polhut, Dokter, Dosen, SMK, Auditor..."
                  oninput="FormasiMonitor.handleTableSearch(this.value)">
              </div>
              <div class="fm-field">
                <label for="fmFilterInstansi">Filter Instansi</label>
                <select id="fmFilterInstansi" class="fm-select" onchange="FormasiMonitor.setInstansiFilter(this.value)">
                  <option value="all">Semua ${totalInst} Instansi</option>
                </select>
              </div>
              <div class="fm-field">
                <label for="fmFilterJenjang">Jenjang Pendidikan</label>
                <select id="fmFilterJenjang" class="fm-select" onchange="FormasiMonitor.setJenjangFilter(this.value)">
                  <option value="all">Semua Jenjang (132.498)</option>
                  <option value="SMA/SMK">SMA / SMK / SLTA (33.009)</option>
                  <option value="D-I">Diploma I / D-I (0)</option>
                  <option value="D-II">Diploma II / D-II (0)</option>
                  <option value="D-III">Diploma III / D-III (30.529)</option>
                  <option value="D-IV">Diploma IV / D-IV (37.791)</option>
                  <option value="S-1">S-1 / Sarjana (49.387)</option>
                  <option value="Profesi">Profesi / Spesialis (10.296)</option>
                  <option value="S-2">S-2 / Magister (8.149)</option>
                  <option value="S-3">S-3 / Doktor (767)</option>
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
              <button type="button" class="btn btn-outline fm-btn-xs" id="fmBtnResetFilter" onclick="FormasiMonitor.resetFilters()">Reset Filter</button>
            </div>
          </div>

          <div class="fm-table-wrap">
            <table class="fm-table">
              <thead>
                <tr>
                  <th>Instansi &amp; Jabatan</th>
                  <th>Kualifikasi Pendidikan</th>
                  <th>Kebutuhan</th>
                  <th>Estimasi Gaji / Bln</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody id="fmFormasiTbody"></tbody>
            </table>
            <div id="fmLoadMoreWrap" class="fm-loadmore-wrap hidden"></div>
          </div>

          <div class="fm-source-note">
            <span>Data live API SSCASN BKN per <strong>${fmEsc(data.SNAPSHOT_LABEL || '5 Des 2026')}</strong> (Seleksi CASN Nasional 2026: ${fmFormatInt(totalKursi)} kursi &bull; ${totalInst} instansi &bull; ${fmFormatInt(data.TOTAL_LOKASI_BARIS || 21429)} titik penempatan). Pengumuman terbaru instansi yang masih sinkronisasi (mis. Kemdiktisaintek) dapat dicek di SSCASN.</span>
            <a href="https://sscasn.bkn.go.id/daftar-formasi/" target="_blank" rel="noopener noreferrer" class="fm-source-link">Buka Portal Resmi SSCASN &#8599;</a>
          </div>
        </div>

        <div id="fmPanelInstansi" role="tabpanel" class="hidden">
          <div class="fm-instansi-grid" id="fmInstansiGrid"></div>
        </div>

        <div id="fmPanelGaji" role="tabpanel" class="hidden">
          <div class="fm-card">
            <div class="fm-chart-head">
              <div>
                <div class="fm-card-kicker">Komparasi Penghasilan Resmi BKN</div>
                <h3 class="fm-card-title">Top 10 Formasi dengan Estimasi Gaji Tertinggi (Rp Juta / Bulan)</h3>
              </div>
              <span class="fm-badge fm-badge-blue fm-num" id="fmChartStamp">Live BKN: ${fmEsc(data.SNAPSHOT_LABEL || '5 Des 2026')}</span>
            </div>
            <div class="fm-chart-legend">
              <span class="fm-legend-item"><span class="fm-legend-dot is-min"></span> Gaji Minimum</span>
              <span class="fm-legend-item"><span class="fm-legend-dot is-max"></span> Gaji Maksimum</span>
            </div>
            <div class="fm-salary-chart" id="fmSalaryChart"></div>
          </div>
        </div>

        <div id="fmPanelBandingkan" role="tabpanel" class="hidden">
          <div class="fm-compare-grid" id="fmCompareGrid"></div>
        </div>
      </div>

      <div id="modalFormasiDetail" class="modal-overlay hidden" onclick="if(event.target===this)FormasiMonitor.closeDetailModal()">
        <div class="modal-card" style="max-width:660px; padding:24px;">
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

      <div class="fm-toast-region" id="fmToastRegion" aria-live="polite"></div>
    `;
  }

  function formatExclusivityNote(kebutuhan, eksklusif) {
    if (eksklusif >= kebutuhan && kebutuhan > 0) return 'Khusus 1 jurusan';
    if (eksklusif > 0) return `Lintas prodi · Khusus 1 jurusan: ${fmFormatInt(eksklusif)}`;
    return 'Lintas prodi (bersaing dg prodi lain)';
  }

  function renderJenjangStrip() {
    const doc = getDoc();
    if (!doc) return;
    const strip = doc.getElementById('fmJenjangStrip');
    if (strip) strip.innerHTML = buildJenjangStripHtml();
  }

  function renderRankTabs() {
    const doc = getDoc();
    if (!doc) return;
    const tabsEl = doc.getElementById('fmRankTabs');
    if (!tabsEl) return;
    const opts = [
      { key: 'all', label: 'Semua' },
      { key: 'SMA/SMK', label: 'SMA/SMK' },
      { key: 'D-III', label: 'D-III' },
      { key: 'D-IV', label: 'D-IV' },
      { key: 'S-1', label: 'S-1' },
      { key: 'Profesi', label: 'Profesi' },
      { key: 'S-2', label: 'S-2' },
      { key: 'S-3', label: 'S-3' }
    ];
    tabsEl.innerHTML = opts.map((o) => {
      const act = state.filters.jenjang === o.key;
      const safeKey = fmEsc(o.key).replace(/'/g, '&#39;');
      return `<button type="button" class="fm-rank-tab ${act ? 'active' : ''}" onclick="FormasiMonitor.setJenjangFilter('${safeKey}')">${fmEsc(o.label)}</button>`;
    }).join('');
  }

  function renderTopJurusanRank() {
    const doc = getDoc();
    if (!doc) return;
    renderRankTabs();
    const container = doc.getElementById('fmTopJurusanRank');
    const titleEl = doc.getElementById('fmRankTitle');
    if (!container) return;

    const jKey = state.filters.jenjang;
    if (titleEl) {
      titleEl.textContent = jKey === 'all'
        ? 'Top Peluang Tiap Jenjang (SMA/SMK · D-III · D-IV · S-1 · S-2)'
        : `Top 5 Jurusan Peluang Terbesar (${jKey})`;
    }

    if (jKey === 'D-I' || jKey === 'D-II') {
      container.innerHTML = `
        <div class="fm-empty-notice">
          <strong>0 Formasi untuk jenjang ${fmEsc(jKey)}</strong><br>
          Hasil audit live API SSCASN BKN (${fmEsc(data.SNAPSHOT_LABEL || '5 Des 2026')}) pada seluruh 21.429 baris Seleksi CASN Nasional 2026 menunjukkan <strong>tidak terdapat pembukaan formasi ${fmEsc(jKey)}</strong>. Pertimbangkan jalur <strong>SMA/SMK (33.009 kursi)</strong> atau jenjang lain yang tersedia.
        </div>
      `;
      return;
    }

    const indexAll = data.JURUSAN_INDEX_2026 || [];
    let top5 = [];
    if (jKey === 'all') {
      const targetLevels = ['SMA/SMK', 'D-III', 'D-IV', 'S-1', 'S-2'];
      for (const lv of targetLevels) {
        const best = indexAll.find((j) => j.jenjang === lv);
        if (best) top5.push(best);
      }
    } else {
      top5 = indexAll.filter((j) => j.jenjang === jKey).slice(0, 5);
    }

    if (!top5.length) {
      container.innerHTML = '<div class="fm-empty-notice">Tidak ada indeks jurusan untuk jenjang ini.</div>';
      return;
    }
    const maxVal = Math.max(...top5.map((x) => x.kebutuhan || 0), 1);
    container.innerHTML = top5.map((j, idx) => {
      const pct = Math.max(8, Math.round((j.kebutuhan / maxVal) * 100));
      const safeName = fmEsc(j.nama).replace(/'/g, '&#39;');
      const exNote = formatExclusivityNote(j.kebutuhan, j.eksklusif || 0);
      const badgeHtml = jKey === 'all'
        ? `<span class="fm-rank-level-pill">${fmEsc(j.jenjang)}</span>`
        : `<span class="fm-rank-num fm-num">${idx + 1}</span>`;
      return `
        <button type="button" class="fm-rank-item" onclick="FormasiMonitor.pickJurusan('${safeName}', '${safeName}', true)">
          <div class="fm-rank-top">
            <span class="fm-rank-title">${badgeHtml} ${fmEsc(j.nama)}</span>
            <span class="fm-rank-quota fm-num">${fmFormatInt(j.kebutuhan)} kursi</span>
          </div>
          <div class="fm-bar-bg"><div class="fm-bar-fill" style="width:${pct}%;"></div></div>
          <div class="fm-rank-meta">
            <span>${fmEsc(exNote)}</span>
            <span>${j.instansiCount} instansi</span>
          </div>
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
        btn.classList.toggle('active', val === qLow);
      });
    }
  }

  function renderLiveJurusanLookup(rawQ) {
    const doc = getDoc();
    if (!doc) return;
    const q = String(rawQ || '').trim();
    const jKey = state.filters.jenjang;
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

    if (!q) {
      if (box) {
        box.classList.remove('hidden');
        box.innerHTML = buildDefaultHighlightsHtml();
      }
      if (jKey === 'all') {
        if (kSlots) kSlots.textContent = fmFormatInt(data.TOTAL_KURSI || 132498);
        if (kSlotsLbl) kSlotsLbl.textContent = 'Total Kursi CPNS Live';
        if (kAg) kAg.textContent = `${(data.SEED_INSTANSI || []).length || 22} Instansi`;
        if (kAgLbl) kAgLbl.textContent = 'Kementerian & Lembaga';
        if (kSal) kSal.textContent = 'Rp19,00 jt';
        if (kSalLbl) kSalLbl.textContent = 'Gaji Maks. (BPK RI)';
      } else {
        const lvlObj = (data.JENJANG_SUMMARY || []).find((l) => l.key === jKey);
        const filtered = getFilteredRecords();
        const instCount = new Set(filtered.map((x) => x.instansi)).size;
        const maxSal = filtered.length ? Math.max(...filtered.map((x) => x.gajiMax)) : 0;
        if (kSlots) kSlots.textContent = fmFormatInt(lvlObj ? lvlObj.kursi : 0);
        if (kSlotsLbl) kSlotsLbl.textContent = `Kursi Jenjang ${jKey}`;
        if (kAg) kAg.textContent = `${instCount} Instansi`;
        if (kAgLbl) kAgLbl.textContent = `Pembuka ${jKey}`;
        if (kSal) kSal.textContent = maxSal > 0 ? fmFormatMillion(maxSal) : '—';
        if (kSalLbl) kSalLbl.textContent = maxSal > 0 ? `Gaji Maks. ${jKey}` : 'Tidak ada formasi';
      }
      return;
    }

    const { matches, tableHits } = lookupJurusan(q, jKey);

    if (matches.length >= 1) {
      const top = matches[0];
      if (kSlots) kSlots.textContent = fmFormatInt(top.kebutuhan);
      if (kSlotsLbl) kSlotsLbl.textContent = matches.length === 1 ? `Eligible ${top.nama}` : `Terbanyak: ${top.nama}`;
      if (kAg) kAg.textContent = matches.length === 1 ? `${top.instansiCount} Instansi` : `${matches.length} Prodi`;
      if (kAgLbl) kAgLbl.textContent = matches.length === 1 ? 'Instansi Pembuka' : 'Jurusan Cocok';
    } else {
      const sum = tableHits.reduce((acc, item) => acc + item.kuota, 0);
      if (kSlots) kSlots.textContent = fmFormatInt(sum);
      if (kSlotsLbl) kSlotsLbl.textContent = `Cocok untuk "${q}"`;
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
      box.innerHTML = matches.slice(0, 4).map((j) => {
        const safeName = fmEsc(j.nama).replace(/'/g, '&#39;');
        const exNote = formatExclusivityNote(j.kebutuhan, j.eksklusif || 0);
        return `
          <button type="button" class="fm-lj-item" onclick="FormasiMonitor.pickJurusan('${safeName}', '${safeName}', false)">
            <div class="fm-lj-head">
              <span class="fm-lj-name">${fmEsc(j.nama)}</span>
              <span class="fm-lj-count fm-num">${fmFormatInt(j.kebutuhan)} kursi</span>
            </div>
            <div class="fm-lj-sub">${fmEsc(exNote)} &middot; ${j.instansiCount} instansi (${fmEsc(j.ringkas)})</div>
          </button>
        `;
      }).join('');
    } else {
      const sum = tableHits.reduce((acc, item) => acc + item.kuota, 0);
      box.innerHTML = `
        <div class="fm-lj-item" style="grid-column:1 / -1; cursor:default;">
          <div class="fm-lj-head">
            <span class="fm-lj-name">${tableHits.length > 0 ? `Ditemukan ${tableHits.length} grup jabatan cocok untuk "${fmEsc(q)}"` : `Tidak ditemukan di data live BKN untuk "${fmEsc(q)}"`}</span>
            <span class="fm-lj-count fm-num">${fmFormatInt(sum)} kursi</span>
          </div>
          <div class="fm-lj-sub">${tableHits.length > 0 ? 'Tabel di bawah otomatis difilter sesuai pencarian Anda.' : 'Cek ejaan jurusan atau pilih "Semua Jenjang" untuk menelusuri seluruh 3.087 jurusan di SSCASN BKN.'}</div>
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
      names.map((n) => `<option value="${fmEsc(n)}">${fmEsc(fmShortAgency(n))} — ${fmEsc(n)}</option>`).join('');
    sel.value = names.includes(state.filters.instansi) ? state.filters.instansi : 'all';
  }

  function renderTable() {
    const doc = getDoc();
    if (!doc) return;
    const list = getFilteredRecords();
    const countFormasi = doc.getElementById('fmCountFormasi');
    const countCompare = doc.getElementById('fmCountCompare');
    if (countFormasi) countFormasi.textContent = fmFormatInt(list.length);
    if (countCompare) countCompare.textContent = String(state.compare.size);

    const tbody = doc.getElementById('fmFormasiTbody');
    const loadWrap = doc.getElementById('fmLoadMoreWrap');
    if (!tbody) return;

    if (!list.length) {
      const emptyMsg = (state.filters.jenjang === 'D-I' || state.filters.jenjang === 'D-II')
        ? `Pada data live SSCASN BKN (${fmEsc(data.SNAPSHOT_LABEL || '5 Des 2026')}), tidak terdapat formasi untuk jenjang <strong>${fmEsc(state.filters.jenjang)}</strong> (0 kursi).`
        : 'Tidak ada formasi yang cocok dengan filter saat ini.';
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:32px;" class="fm-muted">${emptyMsg}</td></tr>`;
      if (loadWrap) {
        loadWrap.classList.add('hidden');
        loadWrap.innerHTML = '';
      }
      return;
    }

    const shown = list.slice(0, state.visibleLimit);
    tbody.innerHTML = shown.map((item) => {
      const isCmp = state.compare.has(item.id);
      const safeId = fmEsc(item.id).replace(/'/g, '&#39;');
      const prodiBadge = item.prodiCount === 1
        ? '<span class="fm-badge fm-badge-green">Khusus 1 prodi</span>'
        : (item.prodiCount > 1 ? `<span class="fm-badge fm-badge-blue">Lintas ${item.prodiCount} prodi</span>` : '');
      const strBadge = item.butuhStr ? '<span class="fm-badge fm-badge-warm">Wajib STR</span>' : '';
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
                  ${prodiBadge}
                  ${strBadge}
                </div>
              </div>
            </div>
          </td>
          <td style="max-width:300px;">
            <div class="fm-text-xs" style="color:var(--text-secondary); line-height:1.48;">${fmEsc(item.jurusan)}</div>
          </td>
          <td>
            <div class="fm-num" style="font-weight:800; font-size:0.95rem; color:var(--text-primary);">${fmFormatInt(item.kuota)}</div>
            <div class="fm-text-xs fm-muted" style="margin-top:2px; max-width:190px;">${fmEsc(item.rincianKuota)} &middot; ${fmFormatInt(item.lokasiCount)} lokasi</div>
          </td>
          <td>
            <div class="fm-salary-val fm-num">${fmFormatMillion(item.gajiMin)} &ndash; ${fmFormatMillion(item.gajiMax)}</div>
            <div class="fm-text-xs fm-muted fm-num" style="margin-top:2px;">Usia ${item.usiaMin}&ndash;${item.usiaMax} thn</div>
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

    if (loadWrap) {
      if (list.length > shown.length) {
        const rem = list.length - shown.length;
        loadWrap.classList.remove('hidden');
        loadWrap.innerHTML = `
          <span class="fm-text-xs fm-muted fm-num">Menampilkan ${fmFormatInt(shown.length)} dari ${fmFormatInt(list.length)} grup formasi</span>
          <button type="button" class="btn btn-secondary fm-btn-xs" onclick="FormasiMonitor.loadMoreRows()">Tampilkan ${Math.min(PAGE_SIZE, rem)} Berikutnya</button>
        `;
      } else {
        loadWrap.classList.add('hidden');
        loadWrap.innerHTML = '';
      }
    }
  }

  function loadMoreRows() {
    state.visibleLimit += PAGE_SIZE;
    renderTable();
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

    const maxSlots = Math.max(...instansiList.map((i) => i.total || 0), 1);
    grid.innerHTML = instansiList.map((inst) => {
      const pct = Math.max(4, Math.round(((inst.total || 0) / maxSlots) * 100));
      const safeNama = fmEsc(inst.nama).replace(/'/g, '&#39;');
      const jEntries = Object.entries(inst.jenjang || {}).sort((a, b) => b[1] - a[1]).slice(0, 4);
      const jTagsHtml = jEntries.map(([k, v]) => `<span class="fm-instansi-tag fm-num">${fmEsc(k)}: ${fmFormatInt(v)}</span>`).join('');
      return `
        <button type="button" class="fm-instansi-card" onclick="FormasiMonitor.selectInstansiCard('${safeNama}')">
          <div class="fm-instansi-head">
            ${getAgencyLogoHtml(inst.nama, true)}
            <strong class="fm-instansi-name">${fmEsc(inst.nama)}</strong>
          </div>
          <div class="fm-instansi-meta">
            <span>Total Kursi: <strong class="fm-num" style="color:var(--primary);">${fmFormatInt(inst.total)}</strong></span>
            <span>Gaji: <strong class="fm-num" style="color:var(--tonal-green-text);">${fmFormatMillion(inst.gajiMin)}–${fmFormatMillion(inst.gajiMax)}</strong></span>
          </div>
          <div class="fm-bar-bg"><div class="fm-bar-fill" style="width:${pct}%;"></div></div>
          <div class="fm-instansi-tags">${jTagsHtml}</div>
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
    const top = [...state.records].sort((a, b) => b.gajiMax - a.gajiMax || b.kuota - a.kuota).slice(0, 10);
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
      const titleTip = `${item.instansi} — ${item.jabatan} (${item.labelPendidikan}): ${fmFormatIDR(item.gajiMin)} s.d. ${fmFormatIDR(item.gajiMax)}`;
      return `
        <div class="fm-chart-row" title="${fmEsc(titleTip)}">
          <div>
            <div class="fm-chart-label">${fmEsc(shortAgency)} &middot; ${fmEsc(item.jenjangTags.join('/'))}</div>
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
              <div class="fm-text-xs fm-muted">${fmEsc(item.instansi)} &middot; ${fmEsc(item.labelPendidikan)}</div>
            </div>
          </div>
          <div class="fm-compare-rows">
            <div><span class="fm-muted">Kebutuhan:</span> <strong class="fm-num">${fmFormatInt(item.kuota)} kursi</strong> (${fmFormatInt(item.lokasiCount)} lokasi)</div>
            <div><span class="fm-muted">Estimasi Gaji:</span> <strong class="fm-num" style="color:var(--tonal-green-text);">${fmFormatIDR(item.gajiMin)} &ndash; ${fmFormatIDR(item.gajiMax)}</strong></div>
            <div><span class="fm-muted">Batas Usia:</span> <strong class="fm-num">${item.usiaMin}&ndash;${item.usiaMax} tahun</strong></div>
            <div class="fm-text-xs fm-muted"><strong>Rincian:</strong> ${fmEsc(item.rincianKuota)}</div>
            <div class="fm-text-xs fm-muted"><strong>Penempatan:</strong> ${fmEsc(item.penempatan)}</div>
          </div>
          <div class="fm-compare-actions">
            <button type="button" class="btn btn-outline fm-btn-xs" onclick="FormasiMonitor.toggleCompare('${safeId}')">Hapus</button>
            <button type="button" class="btn btn-primary fm-btn-xs" onclick="openPortalTabOrLogin('pkg', '${recPkg}')">Latihan Tryout &rarr;</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function updateCountdown(nowDate) {
    const doc = getDoc();
    if (!doc) return;
    const p = getCountdownParts(nowDate);
    const kpiEl = doc.getElementById('fmKpiCountdown');
    if (kpiEl) kpiEl.textContent = p.compactText;

    const dEl = doc.getElementById('fmCdDays');
    const hEl = doc.getElementById('fmCdHours');
    const mEl = doc.getElementById('fmCdMinutes');
    const sEl = doc.getElementById('fmCdSeconds');
    const banner = doc.getElementById('fmCountdownBanner');
    const statusLbl = doc.getElementById('fmCdStatusLabel');

    if (dEl) dEl.textContent = p.daysStr;
    if (hEl) hEl.textContent = p.hoursStr;
    if (mEl) mEl.textContent = p.minutesStr;
    if (sEl) sEl.textContent = p.secondsStr;
    if (banner && banner.classList) banner.classList.toggle('is-expired', p.expired);
    if (statusLbl) {
      statusLbl.textContent = p.expired
        ? 'Pendaftaran CPNS 2026 Telah Ditutup'
        : 'Hitung Mundur Penutupan Pendaftaran SSCASN 2026';
    }
  }

  function stopCountdownLoop() {
    if (state.countdownTimerId !== null) {
      const clearFn = (env && env.clearInterval) || (typeof clearInterval === 'function' ? clearInterval : null);
      if (clearFn) clearFn(state.countdownTimerId);
      state.countdownTimerId = null;
    }
  }

  function startCountdownLoop() {
    stopCountdownLoop();
    updateCountdown();
    const intervalFn = (env && env.setInterval) || (typeof setInterval === 'function' ? setInterval : null);
    if (intervalFn) {
      state.countdownTimerId = intervalFn(() => {
        const p = getCountdownParts();
        updateCountdown();
        if (p.expired) stopCountdownLoop();
      }, 1000);
    }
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
    state.visibleLimit = PAGE_SIZE;
    const doc = getDoc();
    const filterQ = doc && doc.getElementById('fmFilterQ');
    if (filterQ && filterQ.value !== state.filters.q) filterQ.value = state.filters.q;
    renderLiveJurusanLookup(state.filters.q);
    renderTable();
  }

  function handleTableSearch(val) {
    state.filters.q = String(val || '');
    state.visibleLimit = PAGE_SIZE;
    const doc = getDoc();
    const liveInput = doc && doc.getElementById('fmLiveJurusanInput');
    if (liveInput && liveInput.value !== state.filters.q) liveInput.value = state.filters.q;
    renderLiveJurusanLookup(state.filters.q);
    renderTable();
  }

  function resetFilters() {
    state.filters.q = '';
    state.filters.instansi = 'all';
    state.filters.jenjang = 'all';
    state.filters.sortBy = 'kuota_desc';
    state.visibleLimit = PAGE_SIZE;
    const doc = getDoc();
    const liveInput = doc && doc.getElementById('fmLiveJurusanInput');
    const filterQ = doc && doc.getElementById('fmFilterQ');
    const instSel = doc && doc.getElementById('fmFilterInstansi');
    const jenSel = doc && doc.getElementById('fmFilterJenjang');
    const sortSel = doc && doc.getElementById('fmFilterSort');
    if (liveInput) liveInput.value = '';
    if (filterQ) filterQ.value = '';
    if (instSel) instSel.value = 'all';
    if (jenSel) jenSel.value = 'all';
    if (sortSel) sortSel.value = 'kuota_desc';
    renderJenjangStrip();
    renderTopJurusanRank();
    renderLiveJurusanLookup('');
    renderTable();
    showToast('Semua filter formasi direset ke tampilan awal.');
  }

  function clearSearch() {
    resetFilters();
  }

  function pickJurusan(displayLabel, tableQuery, jumpToFormasi) {
    state.filters.q = String(tableQuery || '');
    state.visibleLimit = PAGE_SIZE;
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
    state.visibleLimit = PAGE_SIZE;
    const doc = getDoc();
    const sel = doc && doc.getElementById('fmFilterInstansi');
    if (sel) sel.value = state.filters.instansi;
    renderTable();
  }

  function selectInstansiCard(instansi) {
    setInstansiFilter(instansi);
    switchTab('formasi');
    showToast(`Menampilkan formasi ${fmShortAgency(instansi)}`);
  }

  function sortBySalaryAndFocus() {
    state.filters.instansi = 'all';
    setSortBy('gaji_desc');
    switchTab('formasi');
    showToast('Diurutkan berdasarkan estimasi gaji tertinggi.');
  }

  function setJenjangFilter(jenjang) {
    state.filters.jenjang = jenjang || 'all';
    state.visibleLimit = PAGE_SIZE;
    const doc = getDoc();
    const sel = doc && doc.getElementById('fmFilterJenjang');
    if (sel) sel.value = state.filters.jenjang;
    renderJenjangStrip();
    renderTopJurusanRank();
    renderLiveJurusanLookup(state.filters.q);
    renderTable();
  }

  function setSortBy(sortBy) {
    state.filters.sortBy = ['kuota_desc', 'gaji_desc', 'instansi_asc'].includes(sortBy) ? sortBy : 'kuota_desc';
    state.visibleLimit = PAGE_SIZE;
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

    const fullProdis = item.prodiIds.map((pid) => PRODI_LIST[pid]).filter(Boolean);
    const prodiDisplay = fullProdis.length > 0
      ? fullProdis.slice(0, 24).join(', ') + (fullProdis.length > 24 ? ` (+${fullProdis.length - 24} prodi lainnya di SSCASN)` : '')
      : item.jurusan;

    if (titleEl) {
      titleEl.innerHTML = `<span class="fm-agency-cell" style="align-items:center;">${getAgencyLogoHtml(item.instansi, false)}<span>${fmEsc(item.jabatan)}</span></span>`;
    }
    if (subEl) subEl.textContent = `${item.instansi} · ${item.labelPendidikan} · ${item.suratResmi}`;
    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="fm-modal-kpi">
          <div class="fm-kpi-box"><span class="fm-kpi-val is-blue fm-num">${fmFormatInt(item.kuota)}</span><span class="fm-kpi-lbl">Kebutuhan (${fmFormatInt(item.lokasiCount)} lokasi)</span></div>
          <div class="fm-kpi-box"><span class="fm-kpi-val is-green fm-num">${fmFormatMillion(item.gajiMin)} &ndash; ${fmFormatMillion(item.gajiMax)}</span><span class="fm-kpi-lbl">Estimasi Gaji / Bln</span></div>
          <div class="fm-kpi-box"><span class="fm-kpi-val fm-num">${item.usiaMin}&ndash;${item.usiaMax} thn</span><span class="fm-kpi-lbl">Batas Usia${item.butuhStr ? ' · Wajib STR' : ''}</span></div>
        </div>
        <div class="fm-detail-list">
          ${item.jobdesc ? `<div><strong>Uraian Tugas (BKN):</strong><br><span class="fm-muted">${fmEsc(item.jobdesc)}</span></div>` : ''}
          <div><strong>Kualifikasi Pendidikan (${item.prodiCount || 'Linier'} prodi):</strong><br><span class="fm-muted">${fmEsc(prodiDisplay)}</span></div>
          <div><strong>Rincian Jenis Formasi:</strong><br><span class="fm-muted">${fmEsc(item.rincianKuota)}</span></div>
          <div><strong>Lokasi Penempatan:</strong><br><span class="fm-muted">${fmEsc(item.penempatan)}</span></div>
          <div><strong>Persyaratan Administrasi (BKN):</strong><br><span class="fm-muted">${fmEsc(item.syaratKhusus)}</span></div>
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

  function buildCsvString() {
    const list = getFilteredRecords();
    const headers = ['Instansi', 'Jabatan', 'Jenjang', 'Kebutuhan', 'Lokasi', 'Gaji Min', 'Gaji Max', 'Usia Min', 'Usia Max', 'Jumlah Prodi', 'Kualifikasi Pendidikan'];
    const rows = list.map((r) => [
      r.instansi,
      r.jabatan,
      r.labelPendidikan,
      r.kuota,
      r.lokasiCount,
      r.gajiMin,
      r.gajiMax,
      r.usiaMin,
      r.usiaMax,
      r.prodiCount,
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
      a.download = 'catcpns-formasi-2026-live-bkn.csv';
      if (typeof a.click === 'function') a.click();
    }
    showToast(`Diekspor ${fmFormatInt(count)} grup formasi ke CSV.`);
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
        pickJurusan(jur, jur, false);
      });
    }
  }

  function attachToHost(hostId) {
    const doc = getDoc();
    if (!doc) return false;
    const root = doc.getElementById('formasiMonitorRoot');
    const host = doc.getElementById(hostId);
    if (!root || !host) return false;
    if (root.parentNode !== host && typeof host.appendChild === 'function') {
      host.appendChild(root);
    }
    return true;
  }

  function mount(targetHostId) {
    const doc = getDoc();
    if (!doc) return false;
    if (targetHostId) {
      attachToHost(targetHostId);
    }
    const root = doc.getElementById('formasiMonitorRoot');
    if (!root) return false;
    if (!state.mounted) {
      root.innerHTML = buildShellHtml();
      state.mounted = true;
      bindChipDelegation();
    }
    populateInstansiSelect();
    renderJenjangStrip();
    renderTopJurusanRank();
    startCountdownLoop();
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
      visibleLimit: state.visibleLimit,
      filters: { ...state.filters },
      recordsCount: state.records.length,
      compareIds: Array.from(state.compare)
    };
  }

  return {
    mount,
    attachToHost,
    syncTheme,
    switchTab,
    handleLiveInput,
    handleTableSearch,
    clearSearch,
    resetFilters,
    pickJurusan,
    setInstansiFilter,
    selectInstansiCard,
    sortBySalaryAndFocus,
    setJenjangFilter,
    setSortBy,
    loadMoreRows,
    toggleCompare,
    openDetail,
    closeDetailModal,
    toggleSelectedDetailCompare,
    startTryoutFromDetail,
    buildCsvString,
    exportCsv,
    getFilteredRecords,
    lookupJurusan,
    getCountdownParts,
    computeCountdownText,
    startCountdownLoop,
    stopCountdownLoop,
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
