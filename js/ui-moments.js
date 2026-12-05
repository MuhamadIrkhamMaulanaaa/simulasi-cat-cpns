// js/ui-moments.js - Clean Material 3 Interactive Modules (Zero Gradients, 60fps Sliders, Interactive CAT Room Preview)

const UiMoments = (function () {
  const MINI_QUESTIONS = [
    {
      id: 'MINI_TWK',
      group: 'TWK',
      tag: 'Empat Konsensus Kebangsaan',
      stem: 'KepmenPANRB 674/2026 mewajibkan alokasi minimal 2% formasi PNS bagi penyandang disabilitas beserta akomodasi layak. Nilai Pancasila utama yang diwujudkan adalah...',
      options: [
        { k: 'A', text: 'Keadilan sosial substantif (Sila ke-5) menjamin kesetaraan kesempatan', score: 5 },
        { k: 'B', text: 'Persamaan mutlak tanpa penyesuaian waktu ujian dalam kondisi apa pun', score: 0 },
        { k: 'C', text: 'Penghapusan syarat kualifikasi pendidikan bagi pelamar khusus', score: 0 },
        { k: 'D', text: 'Pemberian kelulusan otomatis tanpa melalui tahapan seleksi CAT', score: 0 },
        { k: 'E', text: 'Pemisahan instansi kerja khusus di luar kementerian/lembaga umum', score: 0 }
      ],
      hack: 'Trik Cepat: Afirmasi akses & kuota kelompok rentan sesuai kualifikasi = Keadilan Substantif Sila ke-5.'
    },
    {
      id: 'MINI_TIU',
      group: 'TIU',
      tag: 'Penalaran Induktif 2026',
      stem: 'Jumlah aduan keterlambatan dokumen 4 bulan terakhir: Jan 320, Feb 240, Mar 180, Apr 135. Jika rasio penurunan konsisten, perkiraan bulan Mei adalah...',
      options: [
        { k: 'A', text: '90 aduan', score: 0 },
        { k: 'B', text: '101 aduan (rasio tetap ×0,75 tiap bulan)', score: 5 },
        { k: 'C', text: '105 aduan', score: 0 },
        { k: 'D', text: '112 aduan', score: 0 },
        { k: 'E', text: '120 aduan', score: 0 }
      ],
      hack: 'Trik Cepat: Rasio 240/320 = 3/4 dan 180/240 = 3/4, maka 135 × 3/4 = 101,25 ≈ 101 aduan.'
    },
    {
      id: 'MINI_TKP',
      group: 'TKP',
      tag: 'Adaptasi TIK • Skala 1–5',
      stem: 'Rekan kerja menyalin draf surat berisi NIK warga ke AI publik gratis agar ringkasannya cepat jadi. Sikap paling tepat Anda adalah...',
      options: [
        { k: 'A', text: 'Gunakan AI setelah anonimisasi data pribadi & susun panduan etika data tim', score: 5 },
        { k: 'B', text: 'Tetap kerja manual tanpa AI dan diam selama belum ditegur pimpinan', score: 3 },
        { k: 'C', text: 'Ikut mengunggah draf lalu menghapus riwayat percakapan setelah selesai', score: 1 },
        { k: 'D', text: 'Mengingatkan rekan menghapus data NIK sebelum memakai alat bantu AI', score: 4 },
        { k: 'E', text: 'Melarang penggunaan seluruh teknologi digital di unit kerja secara total', score: 2 }
      ],
      hack: 'Prinsip Skor 5: Produktif memanfaatkan TIK sekaligus menjaga pelindungan data pribadi & edukasi sistemik.'
    }
  ];

  const BKN_SCHEDULE_STEPS = [
    {
      num: 1,
      title: 'Pengumuman Seleksi',
      date: '25 November – 9 Desember 2026',
      important: true,
      badge: 'Penting',
      tip: 'Cermati rincian formasi 15 Kementerian & 9 Lembaga pembuka serta ketentuan KepmenPANRB No. 674/2026.'
    },
    {
      num: 2,
      title: 'Pendaftaran Seleksi',
      date: '27 November – 21 Desember 2026',
      important: true,
      badge: 'Penting',
      tip: 'Daftar akun dan unggah dokumen persyaratan melalui portal resmi https://sscasn.bkn.go.id/.'
    },
    {
      num: 3,
      title: 'Seleksi Administrasi',
      date: '27 November 2026 – 4 Januari 2027',
      important: true,
      badge: '',
      tip: 'Manfaatkan masa verifikasi berkas untuk mencicil latihan dasar TWK, TIU Penalaran Induktif, dan TKP.'
    },
    {
      num: 4,
      title: 'Pengumuman Hasil Seleksi Administrasi',
      date: '5 – 8 Januari 2027',
      important: false,
      badge: '',
      tip: 'Cek status kelulusan berkas pada akun SSCASN dan catat jadwal masa sanggah bila diperlukan.'
    },
    {
      num: 5,
      title: 'Masa Sanggah & Jawab Sanggah',
      date: '9 – 13 Januari 2027',
      important: false,
      badge: '',
      tip: 'Fokus tingkatkan akurasi di Tryout SKD Penuh 110 soal menuju skor kompetitif 430+.'
    },
    {
      num: 6,
      title: 'Pelaksanaan SKD CAT BKN',
      date: 'Februari – Maret 2027 (Terjadwal)',
      important: false,
      badge: '',
      tip: 'Biasakan simulasi mode layar penuh 100 menit dengan manajemen waktu <54 detik per butir soal.'
    },
    {
      num: 7,
      title: 'Pelaksanaan Seleksi Kompetensi Bidang (SKB)',
      date: 'April – Mei 2027 (3x Formasi)',
      important: false,
      badge: '',
      tip: 'Peserta peringkat 3x formasi yang lulus PG SKD melanjutkan ke tahap SKB CAT bobot 60%.'
    }
  ];

  const FAQ_ITEMS = [
    {
      q: 'Apakah soal di sini sudah sesuai standar HOTS terbaru?',
      a: 'Ya. Seluruh soal dan ambang batas mengacu pada <strong>Keputusan Menteri PANRB Nomor 674 Tahun 2026</strong> (ditetapkan <strong>20 November 2026</strong>), mencakup Empat Konsensus Kebangsaan, TIU Penalaran Induktif, Perbandingan 2–3 Data, dan Figural Matriks.'
    },
    {
      q: 'Apakah tersedia fasilitas Tryout Gratis tanpa biaya?',
      a: 'Tersedia <strong>12+ paket gratis</strong> yang langsung bisa dikerjakan (4 Tryout Full SKD 110 soal, FR Kedinasan, serta Drill Fokus TWK, TIU, dan TKP) lengkap dengan kunci pembahasan.'
    },
    {
      q: 'Apa perbedaan Paket Gratis dan Paket Terkunci?',
      a: 'Paket Gratis mencakup seluruh fondasi SKD penuh dan drill utama. Paket Terkunci berisi pendalaman lanjutan subtopik spesifik, bank soal SKB teknis, dan modul rangkuman PDF.'
    },
    {
      q: 'Bagaimana sistem penilaian dan Passing Grade dihitung?',
      a: 'TWK &amp; TIU dinilai Benar +5, Salah/Kosong 0; TKP berskala 1–5 (Kosong 0). Sistem otomatis mengecek PG Umum (<strong>65 / 80 / 166</strong>), Cum Laude/Diaspora (<strong>≥311 &amp; TIU ≥85</strong>), serta Disabilitas/Papua (<strong>≥286 &amp; TIU ≥60</strong>).'
    },
    {
      q: 'Bagaimana cara kerja AI Kamera & Anti-Screenshot?',
      a: 'Saat mode Simulasi CAT aktif, sistem memantau keberadaan wajah secara <strong>lokal di browser Anda</strong> (tanpa merekam ke server), mengunci layar penuh, dan memburamkan soal otomatis bila terdeteksi PrintScreen atau pindah tab.'
    },
    {
      q: 'Apakah ada Tryout Serentak dan Grup Pembahasan?',
      a: 'Ya! Sudah bergabung <strong>1.300+ peserta di Grup WhatsApp Pembahasan</strong> dan <strong>500+ akun peserta di web</strong> untuk mengikuti jadwal Tryout Serentak serta diskusi bedah soal gratis.'
    },
    {
      q: 'Instansi mana saja yang tersedia pada pilihan target CPNS 2026?',
      a: 'Pilihan akun mencakup daftar <strong>15 Kementerian dan 9 Lembaga pusat pembuka CPNS 2026</strong> (Kemendiktisaintek, Kemendikdasmen, Kemenkes, Kemenkeu, Kemenag, MA, Kejaksaan, BPK, BPKP, BGN, BPS, BIN, BSSN, Polri, dll.).'
    },
    {
      q: 'Apakah riwayat skor aman jika satu laptop dipakai bersama?',
      a: 'Aman. Setiap akun peserta dilindungi PIN 6 digit sehingga riwayat nilai, grafik progres, dan sesi ujian yang tersimpan terisolasi rapi antar-pengguna.'
    }
  ];

  let heroVisualTab = 'mini'; // 'mini' | 'visual'
  let previewSubMode = 'ai'; // 'ai' | 'antiss' | 'timer'
  let aiWarnSimulated = false;
  let previewShieldSimulated = false;
  let timerRefreshSimulated = false;
  let miniIdx = 0;
  let miniAnswers = {};
  let activeScheduleIdx = 1;
  let activeFeatureTab = 'free'; // 'free' | 'security' | 'kepmen674' | 'community'
  let shieldDemoActive = false;
  let pgScheme = 'umum'; // 'umum' | 'cumlaude' | 'disabilitas'
  let pgValues = { twk: 100, tiu: 115, tkp: 195 };
  let pgAnimFrame = null;
  let openFaqIndex = -1;
  let odometerDone = false;
  let initialized = false;

  function esc(str) {
    if (typeof escapeHtml === 'function') return escapeHtml(str);
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getGroupUrl() {
    if (typeof window !== 'undefined' && window.CAT_CONFIG && window.CAT_CONFIG.communityLinks) {
      return window.CAT_CONFIG.communityLinks.discussionGroupUrl || 'https://chat.whatsapp.com/GLZnlPPEzBMIV5nqrDjgkF?s=cl&p=a&iam=2';
    }
    return 'https://chat.whatsapp.com/GLZnlPPEzBMIV5nqrDjgkF?s=cl&p=a&iam=2';
  }

  function prefersReducedMotion() {
    try {
      return typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
      return false;
    }
  }

  function buildInteractiveRoomPreviewHtml() {
    let stageVisualHtml = '';
    if (previewSubMode === 'ai') {
      stageVisualHtml = `
        <div class="room-sim-grid">
          <div class="room-cam-viewport ${aiWarnSimulated ? 'is-warn' : 'is-ok'}">
            <div class="room-cam-hud-top">
              <span class="room-cam-live-pill">
                <span class="room-cam-dot"></span>
                ${aiWarnSimulated ? 'PERINGATAN PENGAWAS' : 'AI LOKAL AKTIF'}
              </span>
              <span class="room-cam-privacy">0 UPLOAD SERVER</span>
            </div>
            <div class="room-cam-svg-wrap">
              <svg viewBox="0 0 220 132" width="220" height="132" aria-hidden="true">
                <path d="M58 24H42v16M162 24h16v16M58 108H42V92M162 108h16V92" fill="none" stroke="${aiWarnSimulated ? '#f59e0b' : '#22c55e'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                <g transform="${aiWarnSimulated ? 'translate(34, 4)' : 'translate(0, 0)'}">
                  <circle cx="110" cy="54" r="20" fill="${aiWarnSimulated ? '#fde68a' : '#93c5fd'}" fill-opacity="0.25" stroke="${aiWarnSimulated ? '#fbbf24' : '#60a5fa'}" stroke-width="2.2"/>
                  <path d="M76 106c4-18 18-28 34-28s30 10 34 28" fill="none" stroke="${aiWarnSimulated ? '#fbbf24' : '#60a5fa'}" stroke-width="2.4" stroke-linecap="round"/>
                </g>
              </svg>
            </div>
            <div class="room-cam-hud-foot">
              <span>${aiWarnSimulated ? 'Wajah keluar area fokus! Tercatat di log integritas.' : '1 wajah terdeteksi stabil di tengah frame.'}</span>
            </div>
          </div>
          <div class="room-explain-col">
            <span class="mini-quiz-badge">1. Cara Kerja AI Kamera Lokal</span>
            <h4>Deteksi fokus wajah langsung di perangkat Anda</h4>
            <p>Algoritma pendeteksi wajah berjalan murni di dalam browser untuk melatih kedisiplinan posisi duduk layaknya ruang CAT BKN tanpa mengirim rekaman video ke server mana pun.</p>
            <div class="room-sim-actions">
              <button type="button" class="btn ${aiWarnSimulated ? 'btn-warning-solid' : 'btn-primary'}" onclick="UiMoments.togglePreviewAiWarn()">
                ${aiWarnSimulated ? 'Kembalikan Posisi Fokus' : 'Uji Simulasi Palingkan Wajah'}
              </button>
            </div>
          </div>
        </div>
      `;
    } else if (previewSubMode === 'antiss') {
      stageVisualHtml = `
        <div class="room-sim-grid">
          <div class="room-ss-viewport ${previewShieldSimulated ? 'is-blurred' : ''}">
            <div class="room-ss-mock-head">
              <span>Soal Nomor 14</span>
              <span class="room-ss-tag">TIU &bull; Induktif</span>
            </div>
            <div class="room-ss-mock-body">
              <div class="room-ss-line w90"></div>
              <div class="room-ss-line w75"></div>
              <div class="room-ss-opt"><span>A</span><div class="room-ss-line w60"></div></div>
              <div class="room-ss-opt active"><span>B</span><div class="room-ss-line w70"></div></div>
              <div class="room-ss-opt"><span>C</span><div class="room-ss-line w55"></div></div>
            </div>
            <div class="room-ss-shield-overlay">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 6h2v6h-2V7zm0 8h2v2h-2v-2z"/></svg>
              <strong>LAYAR SOAL DISAMARKAN</strong>
              <span>Tangkapan layar / pindah jendela diblokir otomatis</span>
            </div>
          </div>
          <div class="room-explain-col">
            <span class="mini-quiz-badge">2. Cara Kerja Anti-Screenshot</span>
            <h4>Layar otomatis terkunci &amp; buram saat pindah fokus</h4>
            <p>Ketika tombol <code>PrintScreen</code>, <code>Win+Shift+S</code>, klik kanan, atau perpindahan tab terdeteksi, soal seketika disamarkan oleh Privacy Shield dan clipboard dikosongkan.</p>
            <div class="room-sim-actions">
              <button type="button" class="btn btn-primary" onclick="UiMoments.togglePreviewShield()">
                ${previewShieldSimulated ? 'Buka Kembali Layar Soal' : 'Simulasikan Tekan PrintScreen'}
              </button>
            </div>
          </div>
        </div>
      `;
    } else {
      stageVisualHtml = `
        <div class="room-sim-grid">
          <div class="room-timer-viewport">
            <div class="room-timer-digits">
              <div><strong>01</strong><span>JAM</span></div>
              <em>:</em>
              <div><strong>39</strong><span>MENIT</span></div>
              <em>:</em>
              <div><strong>${timerRefreshSimulated ? '42' : '48'}</strong><span>DETIK</span></div>
            </div>
            <div class="room-pacing-bars">
              <div class="room-pace-item"><span>TWK (30 Soal)</span><strong>~25 Menit</strong></div>
              <div class="room-pace-item"><span>TIU (35 Soal)</span><strong>~35 Menit</strong></div>
              <div class="room-pace-item"><span>TKP (45 Soal)</span><strong>~40 Menit</strong></div>
            </div>
            <div class="room-autosave-pill ${timerRefreshSimulated ? 'is-restored' : ''}">
              ${timerRefreshSimulated ? '&#10003; Sisa waktu 01:39:42 &amp; jawaban pulih otomatis!' : 'Auto-Save Aktif &bull; Rata-rata 54 detik/soal'}
            </div>
          </div>
          <div class="room-explain-col">
            <span class="mini-quiz-badge">3. Manajemen Waktu 100 Menit</span>
            <h4>Timer presisi <em>wall-clock</em> &amp; tahan refresh mendadak</h4>
            <p>Durasi 100 menit untuk 110 soal dihitung berbasis waktu nyata. Jika koneksi terputus atau browser ter-refresh, jawaban dan sisa detik tetap aman tanpa mengulang dari awal.</p>
            <div class="room-sim-actions">
              <button type="button" class="btn btn-primary" onclick="UiMoments.togglePreviewTimerSave()">
                ${timerRefreshSimulated ? 'Sesi Berhasil Dipulihkan ✓' : 'Simulasikan Refresh Browser'}
              </button>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="hero-stage-fixed-panel room-preview-panel">
        <div class="room-sub-pills" role="tablist" aria-label="Fitur Ruang Ujian">
          <button type="button" class="room-sub-pill ${previewSubMode === 'ai' ? 'active' : ''}" onclick="UiMoments.setPreviewSubMode('ai')">
            AI Kamera Lokal
          </button>
          <button type="button" class="room-sub-pill ${previewSubMode === 'antiss' ? 'active' : ''}" onclick="UiMoments.setPreviewSubMode('antiss')">
            Anti-Screenshot
          </button>
          <button type="button" class="room-sub-pill ${previewSubMode === 'timer' ? 'active' : ''}" onclick="UiMoments.setPreviewSubMode('timer')">
            Waktu 100 Menit
          </button>
        </div>
        ${stageVisualHtml}
      </div>
    `;
  }

  function renderHeroInteractive() {
    if (typeof document === 'undefined') return;
    const host = document.getElementById('heroInteractiveStage');
    if (!host) return;

    const totalQ = MINI_QUESTIONS.length;
    const answeredCount = Object.keys(miniAnswers).length;
    const isFinished = miniIdx >= totalQ;
    const currentQ = MINI_QUESTIONS[Math.min(miniIdx, totalQ - 1)];
    const chosenKey = currentQ ? miniAnswers[currentQ.id] : null;
    const chosenObj = currentQ && chosenKey
      ? currentQ.options.find((o) => o.k === chosenKey)
      : null;

    let totalMiniScore = 0;
    MINI_QUESTIONS.forEach((q) => {
      const k = miniAnswers[q.id];
      const o = q.options.find((opt) => opt.k === k);
      if (o) totalMiniScore += o.score;
    });

    let bodyHtml = '';
    if (heroVisualTab === 'visual') {
      bodyHtml = buildInteractiveRoomPreviewHtml();
    } else if (isFinished) {
      const pct = Math.round((totalMiniScore / 15) * 100);
      bodyHtml = `
        <div class="hero-stage-fixed-panel mini-result-box">
          <div>
            <div class="mini-result-pill">Skor Mini-Tes Instan</div>
            <div class="mini-result-score"><span>${totalMiniScore}</span> <small>/ 15 Poin (${pct}%)</small></div>
            <p class="mini-result-desc">${totalMiniScore >= 13
              ? 'Penalaran awal Anda sangat tajam. Lanjutkan ke simulasi SKD penuh 110 soal.'
              : 'Pemanasan selesai. Pertajam kecepatan hitung dan analisis di paket latihan gratis.'}</p>
            <div class="mini-result-actions">
              <button type="button" class="btn btn-primary" onclick="openPortalTabOrLogin('pkg', 'skd_hots')">Mulai Tryout Penuh</button>
              <button type="button" class="btn btn-outline" onclick="UiMoments.resetMiniQuiz()">Ulangi Mini-Tes</button>
            </div>
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="hero-stage-fixed-panel mini-quiz-panel">
          <div>
            <div class="mini-quiz-head">
              <span class="mini-quiz-badge">${esc(currentQ.group)} &bull; ${esc(currentQ.tag)}</span>
              <span class="mini-quiz-step">${miniIdx + 1} / ${totalQ}</span>
            </div>
            <div class="mini-quiz-progress"><span style="width:${Math.round(((miniIdx + (chosenObj ? 1 : 0)) / totalQ) * 100)}%"></span></div>
            <p class="mini-quiz-stem">${esc(currentQ.stem)}</p>
            <div class="mini-quiz-options">
              ${currentQ.options.map((opt) => {
                const isSelected = chosenKey === opt.k;
                const isBest = opt.score === 5;
                let cls = 'mini-opt-btn';
                if (chosenObj) {
                  if (isSelected && isBest) cls += ' is-correct';
                  else if (isSelected && !isBest) cls += ' is-wrong';
                  else if (isBest) cls += ' is-correct-hint';
                }
                return `
                  <button type="button" class="${cls}" onclick="UiMoments.selectMiniAnswer('${currentQ.id}', '${opt.k}')">
                    <span class="mini-opt-key">${opt.k}</span>
                    <span class="mini-opt-text">${esc(opt.text)}</span>
                    ${chosenObj ? `<span class="mini-opt-pts">+${opt.score}</span>` : ''}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
          ${chosenObj ? `
            <div class="mini-quiz-feedback ${chosenObj.score === 5 ? 'is-ok' : 'is-warn'}">
              <span><strong>${chosenObj.score === 5 ? 'Tepat (+5 Poin)' : `Skor +${chosenObj.score}`}</strong> &mdash; ${esc(currentQ.hack)}</span>
              <button type="button" class="mini-next-btn" onclick="UiMoments.nextMiniQuestion()">${miniIdx + 1 < totalQ ? 'Soal Berikutnya &rarr;' : 'Lihat Skor &rarr;'}</button>
            </div>
          ` : `
            <div class="mini-quiz-hint">Pilih salah satu opsi A&ndash;E untuk mencoba simulasi kilat tanpa login.</div>
          `}
        </div>
      `;
    }

    host.innerHTML = `
      <div class="hero-stage-card">
        <div class="leaf-tabs hero-stage-tabs" role="tablist" aria-label="Mode Preview">
          <button type="button" role="tab" aria-selected="${heroVisualTab === 'mini'}" class="leaf-tab ${heroVisualTab === 'mini' ? 'active' : ''}" onclick="UiMoments.setHeroVisualTab('mini')">
            Coba Mini-Tes (${answeredCount}/${totalQ})
          </button>
          <button type="button" role="tab" aria-selected="${heroVisualTab === 'visual'}" class="leaf-tab ${heroVisualTab === 'visual' ? 'active' : ''}" onclick="UiMoments.setHeroVisualTab('visual')">
            Preview Ruang Ujian (AI, Anti-SS &amp; Waktu)
          </button>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  function renderStatsStrip() {
    if (typeof document === 'undefined') return;
    const host = document.getElementById('landingStatsStrip');
    if (!host) return;
    const totalQ = Array.isArray(window.ALL_QUESTIONS) ? window.ALL_QUESTIONS.length : 1574;
    const totalPkg = Array.isArray(window.PACKAGES) ? window.PACKAGES.length : 28;

    host.innerHTML = `
      <div class="kpi-strip-inner">
        <div class="kpi-minimal-item">
          <div class="kpi-val" data-count-to="1300" data-suffix="+">1.300+</div>
          <div class="kpi-label">Peserta di Grup WA Pembahasan</div>
        </div>
        <div class="kpi-minimal-item">
          <div class="kpi-val" data-count-to="500" data-suffix="+">500+</div>
          <div class="kpi-label">Akun peserta terdaftar di web</div>
        </div>
        <div class="kpi-minimal-item">
          <div class="kpi-val" data-count-to="${totalQ}" data-suffix="">${totalQ.toLocaleString('id-ID')}</div>
          <div class="kpi-label">Butir soal HOTS &amp; 97 diagram SVG</div>
        </div>
        <div class="kpi-minimal-item">
          <div class="kpi-val">12 / ${totalPkg}</div>
          <div class="kpi-label">Paket tryout terbuka gratis langsung</div>
        </div>
      </div>
    `;
  }

  function computePgEvaluation() {
    const twk = Math.round(pgValues.twk);
    const tiu = Math.round(pgValues.tiu);
    const tkp = Math.round(pgValues.tkp);
    const total = twk + tiu + tkp;

    const twkOk = pgScheme !== 'umum' || twk >= 65;
    const tiuCutoff = pgScheme === 'cumlaude' ? 85 : (pgScheme === 'disabilitas' ? 60 : 80);
    const tiuOk = tiu >= tiuCutoff;
    const tkpOk = pgScheme !== 'umum' || tkp >= 166;

    let passed = false;
    let statusLabel = '';
    let statusDetail = '';

    if (pgScheme === 'umum') {
      passed = twk >= 65 && tiu >= 80 && tkp >= 166;
      statusLabel = passed
        ? (total >= 430 ? 'LULUS PG & ZONA KOMPETITIF 430+' : 'LULUS AMBANG BATAS KEBUTUHAN UMUM')
        : 'BELUM MEMENUHI AMBANG BATAS UMUM';
      statusDetail = passed
        ? (total >= 430 ? 'Ketiga subtes lulus dan melampaui target 3x formasi.' : `Lulus ketiga subtes. Tambah +${430 - total} poin ke zona aman 430.`)
        : `Belum tercapai: ${[twk < 65 ? `TWK (${twk}/65)` : '', tiu < 80 ? `TIU (${tiu}/80)` : '', tkp < 166 ? `TKP (${tkp}/166)` : ''].filter(Boolean).join(', ')}.`;
    } else if (pgScheme === 'cumlaude') {
      passed = total >= 311 && tiu >= 85;
      statusLabel = passed ? 'LULUS AMBANG BATAS CUM LAUDE / DIASPORA' : 'BELUM MEMENUHI PG CUM LAUDE / DIASPORA';
      statusDetail = passed
        ? `Total ${total} (≥ 311) & TIU ${tiu} (≥ 85) memenuhi syarat.`
        : `Syarat Cum Laude & Diaspora: Total ≥ 311 dan TIU ≥ 85.`;
    } else {
      passed = total >= 286 && tiu >= 60;
      statusLabel = passed ? 'LULUS AMBANG BATAS DISABILITAS / PAPUA' : 'BELUM MEMENUHI PG DISABILITAS / PAPUA';
      statusDetail = passed
        ? `Total ${total} (≥ 286) & TIU ${tiu} (≥ 60) memenuhi syarat.`
        : `Syarat Disabilitas & Papua: Total ≥ 286 dan TIU ≥ 60.`;
    }

    return { twk, tiu, tkp, total, twkOk, tiuOk, tkpOk, tiuCutoff, passed, statusLabel, statusDetail };
  }

  function syncPgLiveDOM(syncInputValues = false) {
    if (typeof document === 'undefined') return false;
    const verdictBox = document.getElementById('pgVerdictBox');
    if (!verdictBox) return false;

    const ev = computePgEvaluation();
    const rows = [
      { key: 'twk', val: ev.twk, max: 150, ok: ev.twkOk, cutoffPct: (65 / 150) * 100 },
      { key: 'tiu', val: ev.tiu, max: 175, ok: ev.tiuOk, cutoffPct: (ev.tiuCutoff / 175) * 100 },
      { key: 'tkp', val: ev.tkp, max: 225, ok: ev.tkpOk, cutoffPct: (166 / 225) * 100 }
    ];

    rows.forEach((r) => {
      const valEl = document.getElementById(`pgVal_${r.key}`);
      if (valEl) {
        valEl.textContent = `${r.val} / ${r.max}`;
        valEl.className = r.ok ? 'c-ok' : 'c-fail';
      }
      const fillEl = document.getElementById(`pgFill_${r.key}`);
      if (fillEl) {
        fillEl.style.width = `${Math.min(100, Math.max(0, (r.val / r.max) * 100)).toFixed(2)}%`;
        fillEl.classList.toggle('is-below', !r.ok);
      }
      const pinEl = document.getElementById(`pgPin_${r.key}`);
      if (pinEl) pinEl.style.left = `${r.cutoffPct.toFixed(2)}%`;
      if (syncInputValues) {
        const inputEl = document.getElementById(`pgInput_${r.key}`);
        if (inputEl) inputEl.value = String(r.val);
      }
    });

    verdictBox.className = `pg-verdict-col ${ev.passed ? 'is-pass' : 'is-fail'}`;
    const pillEl = document.getElementById('pgVerdictPill');
    if (pillEl) pillEl.textContent = ev.statusLabel;
    const textEl = document.getElementById('pgVerdictText');
    if (textEl) textEl.textContent = ev.statusDetail;
    const totalEl = document.getElementById('pgTotalNum');
    if (totalEl) totalEl.innerHTML = `${ev.total} <span>/ 550</span>`;
    return true;
  }

  function renderPgSimulator() {
    if (typeof document === 'undefined') return;
    const host = document.getElementById('landingPgSimulator');
    if (!host) return;

    const ev = computePgEvaluation();

    const scheduleHtml = BKN_SCHEDULE_STEPS.map((s, idx) => {
      const isExpanded = activeScheduleIdx === idx;
      return `
        <button type="button" class="bkn-sched-row ${s.important ? 'is-important' : ''}" onclick="UiMoments.toggleScheduleStep(${idx})">
          <div class="bkn-sched-main">
            <span class="bkn-sched-num">${s.num}</span>
            <span class="bkn-sched-info">
              <div class="bkn-sched-title">${esc(s.title)}</div>
              <div class="bkn-sched-date">${esc(s.date)}</div>
            </span>
            ${s.badge ? `<span class="bkn-sched-pill">${esc(s.badge)}</span>` : ''}
          </div>
          ${isExpanded ? `<div class="bkn-sched-tip">${esc(s.tip)}</div>` : ''}
        </button>
      `;
    }).join('');

    host.innerHTML = `
      <div class="section-heading-clean">
        <span class="section-pill-tag">Regulasi &amp; Tahapan Seleksi</span>
        <h2>Jadwal resmi &amp; <span class="text-solid-accent">simulasi ambang batas</span></h2>
        <p>Pantau linimasa tahapan seleksi sekaligus geser target skor per subtes secara interaktif.</p>
      </div>

      <div class="schedule-pg-split">
        <div class="bkn-schedule-card">
          <div class="bkn-card-head-row">
            <span class="section-pill-tag" style="margin-bottom:0;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/></svg>
              Jadwal Resmi BKN
            </span>
            <a href="https://sscasn.bkn.go.id/" target="_blank" rel="noopener noreferrer" class="bkn-official-pill">
              Web Resmi SSCASN &#8599;
            </a>
          </div>
          <p class="bkn-schedule-sub">Pendaftaran CPNS 2026 dibuka 27 November s.d. 21 Desember 2026. Klik tahap untuk tips persiapan.</p>
          <div class="bkn-schedule-list">
            ${scheduleHtml}
          </div>
          <div class="bkn-schedule-foot">
            <span>Portal Pendaftaran Resmi: <a href="https://sscasn.bkn.go.id/" target="_blank" rel="noopener noreferrer" class="bkn-foot-ext">sscasn.bkn.go.id &#8599;</a></span>
            <button type="button" onclick="openPortalTabOrLogin('pkg')">Mulai Latihan &rarr;</button>
          </div>
        </div>

        <div class="pg-sim-card">
          <div class="pg-sim-head">
            <div>
              <span class="bento-kicker">Kalkulator Passing Grade 674/2026</span>
              <h3>Simulasi Target Skor SKD</h3>
            </div>
            <div class="pg-sim-presets">
              <button type="button" class="pg-preset-btn" onclick="UiMoments.applyPgPreset('pass')">Batas Minimum</button>
              <button type="button" class="pg-preset-btn" onclick="UiMoments.applyPgPreset('safe')">Target 430+</button>
              <button type="button" class="pg-preset-btn" onclick="UiMoments.applyPgPreset('low')">Uji Gagal</button>
            </div>
          </div>

          <div class="plan-picker" role="radiogroup" aria-label="Pilih Jalur Kebutuhan">
            <button type="button" class="plan-option ${pgScheme === 'umum' ? 'active' : ''}" onclick="UiMoments.setPgScheme('umum')">
              <strong>Umum</strong>
              <span>65 / 80 / 166</span>
            </button>
            <button type="button" class="plan-option ${pgScheme === 'cumlaude' ? 'active' : ''}" onclick="UiMoments.setPgScheme('cumlaude')">
              <strong>Cum Laude</strong>
              <span>Total ≥311 &bull; TIU ≥85</span>
            </button>
            <button type="button" class="plan-option ${pgScheme === 'disabilitas' ? 'active' : ''}" onclick="UiMoments.setPgScheme('disabilitas')">
              <strong>Disabilitas / Papua</strong>
              <span>Total ≥286 &bull; TIU ≥60</span>
            </button>
          </div>

          <div class="pg-sliders-col">
            <label class="pg-slider-row">
              <div class="pg-slider-meta">
                <span>TWK (30 Soal &bull; PG 65 &bull; Maks 150)</span>
                <strong id="pgVal_twk" class="${ev.twkOk ? 'c-ok' : 'c-fail'}">${ev.twk} / 150</strong>
              </div>
              <div class="pg-slider-track-wrap">
                <div class="pg-track-rail"><div id="pgFill_twk" class="pg-track-fill ${ev.twkOk ? '' : 'is-below'}" style="width:${((ev.twk / 150) * 100).toFixed(2)}%"></div></div>
                <span id="pgPin_twk" class="pg-cutoff-pin" style="left:${((65 / 150) * 100).toFixed(2)}%" title="Ambang batas TWK: 65"></span>
                <input id="pgInput_twk" type="range" min="0" max="150" step="1" value="${ev.twk}" oninput="UiMoments.updatePgSlider('twk', this.value)" aria-label="Skor TWK">
              </div>
            </label>
            <label class="pg-slider-row">
              <div class="pg-slider-meta">
                <span>TIU (35 Soal &bull; PG ${ev.tiuCutoff} &bull; Maks 175)</span>
                <strong id="pgVal_tiu" class="${ev.tiuOk ? 'c-ok' : 'c-fail'}">${ev.tiu} / 175</strong>
              </div>
              <div class="pg-slider-track-wrap">
                <div class="pg-track-rail"><div id="pgFill_tiu" class="pg-track-fill ${ev.tiuOk ? '' : 'is-below'}" style="width:${((ev.tiu / 175) * 100).toFixed(2)}%"></div></div>
                <span id="pgPin_tiu" class="pg-cutoff-pin" style="left:${((ev.tiuCutoff / 175) * 100).toFixed(2)}%" title="Ambang batas TIU: ${ev.tiuCutoff}"></span>
                <input id="pgInput_tiu" type="range" min="0" max="175" step="1" value="${ev.tiu}" oninput="UiMoments.updatePgSlider('tiu', this.value)" aria-label="Skor TIU">
              </div>
            </label>
            <label class="pg-slider-row">
              <div class="pg-slider-meta">
                <span>TKP (45 Soal &bull; PG 166 &bull; Maks 225)</span>
                <strong id="pgVal_tkp" class="${ev.tkpOk ? 'c-ok' : 'c-fail'}">${ev.tkp} / 225</strong>
              </div>
              <div class="pg-slider-track-wrap">
                <div class="pg-track-rail"><div id="pgFill_tkp" class="pg-track-fill ${ev.tkpOk ? '' : 'is-below'}" style="width:${((ev.tkp / 225) * 100).toFixed(2)}%"></div></div>
                <span id="pgPin_tkp" class="pg-cutoff-pin" style="left:${((166 / 225) * 100).toFixed(2)}%" title="Ambang batas TKP: 166"></span>
                <input id="pgInput_tkp" type="range" min="0" max="225" step="1" value="${ev.tkp}" oninput="UiMoments.updatePgSlider('tkp', this.value)" aria-label="Skor TKP">
              </div>
            </label>
          </div>

          <div id="pgVerdictBox" class="pg-verdict-col ${ev.passed ? 'is-pass' : 'is-fail'}">
            <div>
              <div id="pgVerdictPill" class="pg-verdict-pill">${esc(ev.statusLabel)}</div>
              <p id="pgVerdictText" class="pg-verdict-text">${esc(ev.statusDetail)}</p>
            </div>
            <div style="text-align:right;">
              <div id="pgTotalNum" class="pg-total-num">${ev.total} <span>/ 550</span></div>
              <button type="button" class="btn btn-primary" style="margin-top:8px; border-radius:999px; padding:7px 15px; font-size:0.78rem;" onclick="openPortalTabOrLogin('pkg', 'skd_hots')">Uji di Tryout &rarr;</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderFeatureBento() {
    if (typeof document === 'undefined') return;
    const host = document.getElementById('landingFeatureBento');
    if (!host) return;
    const groupUrl = getGroupUrl();

    const tabs = [
      { id: 'free', label: 'Akses Gratis' },
      { id: 'security', label: 'Keamanan AI & Anti-SS' },
      { id: 'kepmen674', label: 'Materi Baru 2026' },
      { id: 'community', label: 'Tryout Serentak' }
    ];

    let detailHtml = '';
    if (activeFeatureTab === 'free') {
      detailHtml = `
        <div class="bento-showcase-grid">
          <div class="bento-main-panel">
            <span class="bento-kicker">Tanpa Biaya Langganan</span>
            <h3>Belasan paket latihan terbuka gratis sejak hari pertama</h3>
            <p>Langsung berlatih simulasi penuh maupun drill per subtes lengkap dengan pembahasan analitis dan filter evaluasi soal yang masih salah.</p>
            <ul class="stroke-checklist">
              <li><span class="chk-icon">&#10003;</span> 4 Paket Tryout SKD Penuh (110 soal / 100 menit) gratis</li>
              <li><span class="chk-icon">&#10003;</span> 8 Paket Drill Fokus TWK, TIU, TKP &amp; FR Kedinasan gratis</li>
              <li><span class="chk-icon">&#10003;</span> Mode Latihan Mandiri santai atau Mode Karantina CAT</li>
            </ul>
            <div class="bento-actions">
              <button type="button" class="btn btn-primary" onclick="openPortalTabOrLogin('pkg')">Buka Daftar Paket</button>
            </div>
          </div>
          <div class="bento-side-panel">
            <div class="compare-mini-card">
              <div class="compare-mini-head">Cakupan Fasilitas Portal</div>
              <table class="compare-mini-table">
                <tr><th>Fasilitas</th><th>Gratis</th><th>Penuh</th></tr>
                <tr><td>Tryout SKD 110 Soal</td><td class="ok">&#10003; 4 Paket</td><td class="ok">&#10003; Semua</td></tr>
                <tr><td>Drill Subtes &amp; SVG</td><td class="ok">&#10003; 8 Paket</td><td class="ok">&#10003; 20 Paket</td></tr>
                <tr><td>Pengawas AI &amp; Anti-SS</td><td class="ok">&#10003; Aktif</td><td class="ok">&#10003; Aktif</td></tr>
                <tr><td>Grup WA (1.300+ Peserta)</td><td class="ok">&#10003; Gratis</td><td class="ok">&#10003; Gratis</td></tr>
              </table>
            </div>
          </div>
        </div>
      `;
    } else if (activeFeatureTab === 'security') {
      detailHtml = `
        <div class="bento-showcase-grid">
          <div class="bento-main-panel">
            <span class="bento-kicker">Protokol Integritas Ujian</span>
            <h3>Simulasi steril dengan kamera AI lokal &amp; proteksi layar</h3>
            <p>Melatih fokus dan ketenangan mental seperti ruang CAT sesungguhnya. Pemrosesan kamera berjalan 100% di browser perangkat Anda tanpa dikirim ke server.</p>
            <ul class="stroke-checklist">
              <li><span class="chk-icon">&#10003;</span> Deteksi wajah keluar frame atau multi-wajah secara real-time</li>
              <li><span class="chk-icon">&#10003;</span> Privacy Shield menyamarkan layar saat tombol screenshot ditekan</li>
              <li><span class="chk-icon">&#10003;</span> Timer presisi &amp; penyimpanan otomatis tahan refresh mendadak</li>
            </ul>
            <div class="bento-actions">
              <button type="button" class="btn btn-primary" onclick="UiMoments.toggleShieldPreview()">${shieldDemoActive ? 'Matikan Simulasi Blur' : 'Coba Simulasi Anti-SS Blur'}</button>
            </div>
          </div>
          <div class="bento-side-panel">
            <div class="security-demo-box ${shieldDemoActive ? 'is-shielded' : ''}">
              <div class="sec-demo-top">
                <span class="sec-dot-live"></span>
                <span>AI PROCTOR AKTIF</span>
                <span class="sec-mono-tag">STERIL</span>
              </div>
              <div class="sec-demo-grid">
                <div class="sec-chip"><span>Kamera Lokal</span><strong>1 Wajah Fokus</strong></div>
                <div class="sec-chip"><span>Layar Ujian</span><strong>Fullscreen</strong></div>
                <div class="sec-chip"><span>Salin Teks</span><strong>Dinonaktifkan</strong></div>
                <div class="sec-chip"><span>Anti-Screenshot</span><strong>Siaga Aktif</strong></div>
              </div>
              <div class="sec-demo-curtain">
                <strong>LAYAR DISAMARKAN</strong>
                <span style="font-size:0.8rem; color:#cbd5e1;">Soal otomatis tertutup saat terdeteksi tangkapan layar.</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (activeFeatureTab === 'kepmen674') {
      detailHtml = `
        <div class="bento-showcase-grid">
          <div class="bento-main-panel">
            <span class="bento-kicker">Kisi-Kisi Terbaru</span>
            <h3>Disusun merujuk Keputusan Menteri PANRB No. 674 Tahun 2026</h3>
            <p>Mengikuti regulasi mekanisme seleksi dan nilai ambang batas terbaru yang ditetapkan pada <strong>20 November 2026</strong>, bukan sekadar kumpulan soal lama.</p>
            <ul class="stroke-checklist">
              <li><span class="chk-icon">&#10003;</span> TWK mencakup Empat Konsensus Kebangsaan &amp; Bahasa Negara evaluatif</li>
              <li><span class="chk-icon">&#10003;</span> TIU dilengkapi Penalaran Induktif, 2–3 Data Tabel, &amp; Matriks SVG</li>
              <li><span class="chk-icon">&#10003;</span> Urutan penentu peringkat skor imbang BKN: TKP &rarr; TIU &rarr; TWK</li>
            </ul>
          </div>
          <div class="bento-side-panel">
            <div class="reg-spec-card">
              <div class="reg-spec-badge">Ringkasan Regulasi 674/2026</div>
              <div class="reg-spec-row"><span>Ditetapkan</span><strong>20 November 2026</strong></div>
              <div class="reg-spec-row"><span>Komposisi SKD</span><strong>30 TWK &middot; 35 TIU &middot; 45 TKP</strong></div>
              <div class="reg-spec-row"><span>Durasi &amp; Skor Maks</span><strong>100 Menit &middot; 550 Poin</strong></div>
              <div class="reg-spec-row"><span>Ambang Batas Umum</span><strong>65 / 80 / 166</strong></div>
            </div>
          </div>
        </div>
      `;
    } else {
      detailHtml = `
        <div class="bento-showcase-grid">
          <div class="bento-main-panel">
            <span class="bento-kicker">1.300+ Anggota Grup WA &bull; 500+ Akun Web</span>
            <h3>Tryout serentak berkala &amp; diskusi pembahasan gratis</h3>
            <p>Bergabung bersama <strong>1.300+ pejuang CPNS di Grup WhatsApp</strong> dan <strong>500+ akun peserta di web</strong> untuk mengukur kesiapan, membedah soal jebakan, dan menjaga konsistensi belajar.</p>
            <ul class="stroke-checklist">
              <li><span class="chk-icon">&#10003;</span> Info jadwal sesi Tryout Serentak standar 110 soal</li>
              <li><span class="chk-icon">&#10003;</span> Diskusi terbuka trik pengerjaan cepat TIU &amp; analisis opsi TKP</li>
              <li><span class="chk-icon">&#10003;</span> 100% gratis tanpa syarat berlangganan</li>
            </ul>
            <div class="bento-actions">
              <a href="${esc(groupUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Gabung Grup WhatsApp</a>
              <button type="button" class="btn btn-outline copy-morph-btn" onclick="UiMoments.copyWithMorph(this, '${esc(groupUrl)}', 'Link Disalin ✓')">Salin Link</button>
            </div>
          </div>
          <div class="bento-side-panel">
            <div class="community-schedule-card">
              <div class="comm-bento-head">
                <span class="comm-group-badge-wrap">
                  <img src="assets/community-group.png" alt="Ilustrasi Komunitas Pejuang CPNS" class="comm-group-illus" width="46" height="46" loading="lazy">
                </span>
                <div>
                  <div class="sched-pill" style="margin-bottom:2px;">Komunitas Aktif</div>
                  <h4 style="font-size:1.05rem; font-weight:800; margin:0; color:var(--text-primary);">1.300+ Peserta di Grup Diskusi</h4>
                </div>
              </div>
              <p style="font-size:0.84rem; color:var(--text-secondary); line-height:1.55; margin:12px 0 14px;">Terbuka gratis untuk berdiskusi soal harian, berbagi kisi-kisi instansi, dan memantau jadwal tryout bersama.</p>
              <a href="${esc(groupUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-block-action">Buka Undangan Grup &rarr;</a>
            </div>
          </div>
        </div>
      `;
    }

    host.innerHTML = `
      <div class="section-heading-clean">
        <span class="section-pill-tag">Fitur Unggulan</span>
        <h2>Dirancang fokus untuk <span class="text-solid-accent">pengalaman latihan terbaik</span></h2>
        <p>Antarmuka bersih tanpa distraksi dengan instrumen evaluasi yang presisi.</p>
      </div>
      <div class="leaf-tabs feature-bento-tabs" role="tablist" aria-label="Fitur Unggulan Platform">
        ${tabs.map((t) => `
          <button type="button" role="tab" aria-selected="${activeFeatureTab === t.id}" class="leaf-tab ${activeFeatureTab === t.id ? 'active' : ''}" onclick="UiMoments.setFeatureTab('${t.id}')">
            ${esc(t.label)}
          </button>
        `).join('')}
      </div>
      ${detailHtml}
    `;
  }

  function renderCommunityBanner() {
    if (typeof document === 'undefined') return;
    const host = document.getElementById('landingCommunityBanner');
    if (!host) return;
    const groupUrl = getGroupUrl();

    host.innerHTML = `
      <div class="community-cta-banner">
        <div class="community-cta-left">
          <span class="community-cta-pill">1.300+ Anggota Grup WA &bull; 500+ Akun Web</span>
          <h3>Gabung diskusi gratis bersama 1.300+ pejuang CPNS</h3>
          <p>Dapatkan pengingat jadwal Tryout Serentak, bedah soal HOTS harian, dan info instansi langsung di Grup WhatsApp resmi.</p>
          <div class="community-cta-actions" style="margin-top:20px;">
            <a href="${esc(groupUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="border-radius:999px; padding:11px 22px;">Gabung Grup WA (1.300+) &rarr;</a>
            <button type="button" class="btn btn-outline copy-morph-btn" style="border-radius:999px; padding:11px 18px;" onclick="UiMoments.copyWithMorph(this, '${esc(groupUrl)}', 'Tersalin ✓')">Salin Link</button>
          </div>
        </div>

        <a href="${esc(groupUrl)}" target="_blank" rel="noopener noreferrer" class="community-visual-invite" aria-label="Buka Grup Diskusi WhatsApp">
          <div class="comm-invite-top">
            <div class="comm-group-brand">
              <span class="comm-group-badge-wrap">
                <img src="assets/community-group.png" alt="Ilustrasi Komunitas Pejuang CPNS" class="comm-group-illus" width="46" height="46" loading="lazy">
              </span>
              <div class="comm-group-meta">
                <strong>Komunitas Pejuang CPNS</strong>
                <span class="comm-count-pill">+1.300 Anggota WA</span>
              </div>
            </div>
            <span class="comm-live-badge"><span class="comm-live-dot"></span> Aktif Diskusi</span>
          </div>
          <div class="comm-chat-bubbles">
            <div class="comm-bubble b1">
              <span class="comm-bubble-tag">Jadwal Tryout Serentak</span>
              <p>Sesi SKD 110 soal malam ini pukul 19.30 WIB sudah dibuka gratis!</p>
            </div>
            <div class="comm-bubble b2">
              <div class="comm-wa-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2z"/></svg>
              </div>
              <div>
                <strong>Klik untuk Masuk Grup &rarr;</strong>
                <span>Bahas trik TIU &amp; TKP skor 5 bersama</span>
              </div>
            </div>
          </div>
        </a>
      </div>
    `;
  }

  function renderFaqAccordion() {
    if (typeof document === 'undefined') return;
    const grid = document.getElementById('faqAccordionList');
    if (!grid) return;

    grid.innerHTML = FAQ_ITEMS.map((item, idx) => {
      const isOpen = openFaqIndex === idx;
      return `
        <div class="faq-item faq-acc-item ${isOpen ? 'is-open' : ''}">
          <button type="button" class="faq-acc-trigger" aria-expanded="${isOpen}" onclick="UiMoments.toggleFaqAccordion(${idx})">
            <span class="faq-q">${esc(item.q)}</span>
            <span class="faq-plus-circle" aria-hidden="true">
              <svg class="faq-plus-svg" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M7 2v10M2 7h10"/>
              </svg>
            </span>
          </button>
          <div class="faq-acc-body ${isOpen ? '' : 'hidden'}">
            <div class="faq-a">${item.a}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function setupOdometers() {
    if (odometerDone || typeof document === 'undefined' || prefersReducedMotion()) return;
    const els = document.querySelectorAll('[data-count-to]');
    if (!els || !els.length) return;

    const animateEl = (el) => {
      const target = Number(el.getAttribute('data-count-to')) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      const duration = 640;
      const start = Date.now();
      const step = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = Math.round(target * eased);
        el.textContent = val.toLocaleString('id-ID') + suffix;
        if (progress < 1 && typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(step);
        } else {
          el.textContent = target.toLocaleString('id-ID') + suffix;
        }
      };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(step);
    };

    if (typeof IntersectionObserver === 'function') {
      const obs = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          odometerDone = true;
          els.forEach(animateEl);
          obs.disconnect();
        }
      }, { threshold: 0.25 });
      const strip = document.getElementById('landingStatsStrip');
      if (strip) obs.observe(strip);
    } else {
      odometerDone = true;
    }
  }

  function triggerCodeShake(elOrId) {
    if (typeof document === 'undefined' || prefersReducedMotion()) return;
    const el = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
    if (!el || !el.classList) return;
    el.classList.remove('ui-code-shake');
    try { void el.offsetWidth; } catch (_) {}
    el.classList.add('ui-code-shake');
    setTimeout(() => {
      if (el && el.classList) el.classList.remove('ui-code-shake');
    }, 440);
  }

  function copyWithMorph(btn, textToCopy, doneLabel = 'Tersalin ✓') {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try { navigator.clipboard.writeText(String(textToCopy || '')); } catch (_) {}
    }
    if (!btn) return;
    const prev = btn.getAttribute('data-orig-label') || btn.textContent;
    btn.setAttribute('data-orig-label', prev);
    btn.textContent = doneLabel;
    btn.classList.add('is-copied');
    setTimeout(() => {
      btn.textContent = prev;
      btn.classList.remove('is-copied');
    }, 1800);
  }

  function setHeroVisualTab(tab) {
    heroVisualTab = tab === 'visual' ? 'visual' : 'mini';
    renderHeroInteractive();
  }

  function setPreviewSubMode(mode) {
    previewSubMode = ['ai', 'antiss', 'timer'].includes(mode) ? mode : 'ai';
    renderHeroInteractive();
  }

  function togglePreviewAiWarn() {
    aiWarnSimulated = !aiWarnSimulated;
    renderHeroInteractive();
  }

  function togglePreviewShield() {
    previewShieldSimulated = !previewShieldSimulated;
    renderHeroInteractive();
  }

  function togglePreviewTimerSave() {
    timerRefreshSimulated = !timerRefreshSimulated;
    renderHeroInteractive();
  }

  function selectMiniAnswer(qId, letter) {
    miniAnswers[qId] = letter;
    renderHeroInteractive();
  }

  function nextMiniQuestion() {
    miniIdx++;
    renderHeroInteractive();
  }

  function resetMiniQuiz() {
    miniIdx = 0;
    miniAnswers = {};
    renderHeroInteractive();
  }

  function toggleScheduleStep(idx) {
    activeScheduleIdx = activeScheduleIdx === idx ? -1 : idx;
    renderPgSimulator();
  }

  function setFeatureTab(tab) {
    activeFeatureTab = tab || 'free';
    shieldDemoActive = false;
    renderFeatureBento();
  }

  function toggleShieldPreview() {
    shieldDemoActive = !shieldDemoActive;
    renderFeatureBento();
    if (shieldDemoActive) {
      setTimeout(() => {
        if (shieldDemoActive) {
          shieldDemoActive = false;
          renderFeatureBento();
        }
      }, 1500);
    }
  }

  function setPgScheme(scheme) {
    pgScheme = ['umum', 'cumlaude', 'disabilitas'].includes(scheme) ? scheme : 'umum';
    renderPgSimulator();
  }

  function updatePgSlider(key, val) {
    if (pgValues[key] === undefined) return;
    if (pgAnimFrame && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(pgAnimFrame);
      pgAnimFrame = null;
    }
    pgValues[key] = Math.max(0, Number(val) || 0);
    if (!syncPgLiveDOM(false)) {
      renderPgSimulator();
    }
  }

  function applyPgPreset(preset) {
    const target = preset === 'pass'
      ? { twk: 65, tiu: 80, tkp: 166 }
      : (preset === 'safe' ? { twk: 110, tiu: 140, tkp: 195 } : { twk: 60, tiu: 120, tkp: 190 });

    if (
      typeof document === 'undefined' ||
      !document.getElementById('pgVerdictBox') ||
      typeof requestAnimationFrame !== 'function' ||
      prefersReducedMotion()
    ) {
      pgValues = { ...target };
      renderPgSimulator();
      return;
    }

    if (pgAnimFrame && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(pgAnimFrame);
    }
    const startVals = { ...pgValues };
    const startTime = Date.now();
    const duration = 260;

    const tick = () => {
      const t = Math.min(1, (Date.now() - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      pgValues = {
        twk: Math.round(startVals.twk + (target.twk - startVals.twk) * ease),
        tiu: Math.round(startVals.tiu + (target.tiu - startVals.tiu) * ease),
        tkp: Math.round(startVals.tkp + (target.tkp - startVals.tkp) * ease)
      };
      syncPgLiveDOM(true);
      if (t < 1) {
        pgAnimFrame = requestAnimationFrame(tick);
      } else {
        pgAnimFrame = null;
      }
    };
    pgAnimFrame = requestAnimationFrame(tick);
  }

  function toggleFaqAccordion(idx) {
    openFaqIndex = openFaqIndex === idx ? -1 : idx;
    renderFaqAccordion();
  }

  function init() {
    renderHeroInteractive();
    renderStatsStrip();
    renderFeatureBento();
    renderPgSimulator();
    renderCommunityBanner();
    renderFaqAccordion();
    if (!initialized) {
      initialized = true;
      setupOdometers();
    }
  }

  return {
    init,
    renderHeroInteractive,
    renderStatsStrip,
    renderFeatureBento,
    renderPgSimulator,
    renderCommunityBanner,
    renderFaqAccordion,
    setHeroVisualTab,
    setPreviewSubMode,
    togglePreviewAiWarn,
    togglePreviewShield,
    togglePreviewTimerSave,
    selectMiniAnswer,
    nextMiniQuestion,
    resetMiniQuiz,
    toggleScheduleStep,
    setFeatureTab,
    toggleShieldPreview,
    setPgScheme,
    updatePgSlider,
    applyPgPreset,
    toggleFaqAccordion,
    triggerCodeShake,
    copyWithMorph
  };
})();

if (typeof window !== 'undefined') {
  window.UiMoments = UiMoments;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { UiMoments };
}
