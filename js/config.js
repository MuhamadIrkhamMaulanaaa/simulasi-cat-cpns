// js/config.js - Application Configuration & Text/Math Rendering Utilities

function sha256Hex(asciiOrUtf8) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const bytes = [];
  const str = String(asciiOrUtf8);
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i);
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0xd800 || code >= 0xe000) {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      i++;
      code = 0x10000 + (((code & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      );
    }
  }
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  let H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ];
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  bytes.push(
    (hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff,
    (lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff
  );
  const W = new Array(64);
  for (let offset = 0; offset < bytes.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      const j = offset + i * 4;
      W[i] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
    }
    for (let i = 16; i < 64; i++) {
      const s0 = (rightRotate(W[i - 15], 7) ^ rightRotate(W[i - 15], 18) ^ (W[i - 15] >>> 3)) >>> 0;
      const s1 = (rightRotate(W[i - 2], 17) ^ rightRotate(W[i - 2], 19) ^ (W[i - 2] >>> 10)) >>> 0;
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H = [
      (H[0] + a) >>> 0, (H[1] + b) >>> 0, (H[2] + c) >>> 0, (H[3] + d) >>> 0,
      (H[4] + e) >>> 0, (H[5] + f) >>> 0, (H[6] + g) >>> 0, (H[7] + h) >>> 0
    ];
  }
  return H.map((v) => v.toString(16).padStart(8, '0')).join('');
}

const CAT_CONFIG = {
  featureAccessPassword: '5uk53sCPnS202tujuh!',
  private674Salt: 'CAT_KEPMEN674_OWNER_SALT_2026',
  private674PasswordHash: 'bd9b2963084a067fede1ef425ec3e0926a4009078f29eb2494d81a2759e0d93b',
  verifyPrivate674Password(candidate) {
    if (!candidate || typeof candidate !== 'string') return false;
    const digest = sha256Hex(`${this.private674Salt}::${candidate.trim()}`);
    return digest === this.private674PasswordHash;
  },
  adminWhatsApp: '087784800668',
  communityLinks: {
    discussionGroupUrl: 'https://chat.whatsapp.com/GLZnlPPEzBMIV5nqrDjgkF?s=cl&p=a&iam=2',
    simultaneousTryoutUrl: 'https://chat.whatsapp.com/GLZnlPPEzBMIV5nqrDjgkF?s=cl&p=a&iam=2'
  },
  defaultSheetUrl: 'https://script.google.com/macros/s/AKfycbysWUcwKQKOf7QD3Br4vZZBFtMaDaxc_2EYVZIzC7vtnIErmsM8THi4OlGcRMK4jKxsUA/exec',
  passingGrade: {
    TWK: 65,
    TIU: 80,
    TKP: 166,
    MIN_CUMULATIVE_UMUM: 311,
    COMPETITIVE: 430,
    MAX_TOTAL: 550,
    CUMLAUDE_DIASPORA: { TOTAL: 311, TIU: 85 },
    DISABILITAS_PAPUA: { TOTAL: 286, TIU: 60 }
  },
  driveLinks: {
    modul1: 'https://drive.google.com/file/d/1RJIz_azD8TarhpekTl8CtrSvLTMvB-q9/view?usp=drive_link',
    modul2: 'https://drive.google.com/file/d/1WqMYbwp9IIRQPQT0PEnahvnl-FqTFL6c/view?usp=drive_link',
    folder: 'https://drive.google.com/drive/folders/1KMh26ixMnDYKk63a7NWdsZZNz5AjqBoO?usp=sharing'
  },
  get googleSheetScriptUrl() {
    try {
      return (typeof localStorage !== 'undefined' && localStorage.getItem('cat_sheet_script_url')) || this.defaultSheetUrl;
    } catch (_) {
      return this.defaultSheetUrl;
    }
  },
  set googleSheetScriptUrl(val) {
    try {
      if (typeof localStorage === 'undefined') return;
      if (val && String(val).trim()) {
        localStorage.setItem('cat_sheet_script_url', String(val).trim());
      } else {
        localStorage.removeItem('cat_sheet_script_url');
      }
    } catch (_) {
      // Ignore storage errors
    }
  }
};

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMathTokens(str) {
  if (!str) return '';
  return String(str)
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1')
    .replace(/\\rightarrow|\\implies/g, '→')
    .replace(/\\equiv/g, '≡')
    .replace(/\\neg/g, '~')
    .replace(/\\land/g, '∧')
    .replace(/\\lor/g, '∨')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\pm/g, '±')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\%/g, '%')
    .replace(/\\dots|\\ldots|\\cdots/g, '...')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³');
}

function renderMarkdownLite(raw) {
  if (!raw) return '';
  const lines = String(raw).split('\n');
  let html = '';
  let inCode = false;
  let codeLines = [];
  let inTable = false;
  let tableRows = [];
  let inList = false;
  let listItems = [];

  function inlineFormat(s) {
    let out = formatMathTokens(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Protect inline code spans (including empty `` pairs) before math/bold/italic transforms
    const codeTokens = [];
    out = out.replace(/`([^`\n]*)`/g, (_, c) => {
      if (!c) return '';
      const idx = codeTokens.length;
      codeTokens.push('<code>' + c + '</code>');
      return `\u0000CODE${idx}\u0000`;
    });

    out = out
      .replace(/\$\$([^$]+)\$\$/g, (_, m) => '<strong>' + formatMathTokens(m) + '</strong>')
      .replace(/\$([^$]+)\$/g, (_, m) => '<span class="math-inline">' + formatMathTokens(m) + '</span>')
      .replace(/\*\*\*((?:[^*]|\*(?!\*\*))+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*((?:[^*]|\*(?!\*))+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');

    if (codeTokens.length) {
      out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)] || '');
    }
    return out;
  }

  function flushTable() {
    if (!inTable) return;
    inTable = false;
    if (!tableRows.length) return;
    let tHtml = '<table>';
    tableRows.forEach((row, idx) => {
      if (/^\|?[\s\-:|]+\|?$/.test(row.trim())) return;
      const cells = row.trim().replace(/^\||\|$/g, '').split('|');
      const tag = idx === 0 ? 'th' : 'td';
      tHtml += '<tr>' + cells.map((c) => `<${tag}>${inlineFormat(c.trim())}</${tag}>`).join('') + '</tr>';
    });
    tHtml += '</table>';
    html += tHtml;
    tableRows = [];
  }

  function flushList() {
    if (!inList) return;
    inList = false;
    if (!listItems.length) return;
    html += '<ul class="md-list">' + listItems.map((item) => `<li>${inlineFormat(item)}</li>`).join('') + '</ul>';
    listItems = [];
  }

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      flushTable();
      flushList();
      if (inCode) {
        inCode = false;
        html += '<pre><code>' + codeLines.join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</code></pre>';
      } else {
        inCode = true;
        codeLines = [];
      }
    } else if (inCode) {
      codeLines.push(line);
    } else if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      flushList();
      inTable = true;
      tableRows.push(line);
    } else if (/^[-*]\s+/.test(trimmed)) {
      flushTable();
      inList = true;
      listItems.push(trimmed.replace(/^[-*]\s+/, ''));
    } else {
      flushTable();
      flushList();
      if (trimmed !== '') {
        html += '<p>' + inlineFormat(line) + '</p>';
      }
    }
  }

  flushTable();
  flushList();
  if (inCode && codeLines.length) {
    html += '<pre><code>' + codeLines.join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</code></pre>';
  }
  return html;
}

if (typeof window !== 'undefined') {
  window.CAT_CONFIG = CAT_CONFIG;
  window.sha256Hex = sha256Hex;
  window.escapeHtml = escapeHtml;
  window.formatMathTokens = formatMathTokens;
  window.renderMarkdownLite = renderMarkdownLite;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CAT_CONFIG,
    sha256Hex,
    escapeHtml,
    formatMathTokens,
    renderMarkdownLite
  };
}
