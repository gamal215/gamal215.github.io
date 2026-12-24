/* أدوات جمال — سَطْر (سب تايتل عربي). من عمل جمال أيمن. */
(function () {
  'use strict';

  /* ============ أدوات صغيرة ============ */
  function $(id) { return document.getElementById(id); }
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }
  function arNum(s) {
    return String(s).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(+d); });
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ثواني → 00:01:02.345 */
  function tstamp(t, sep) {
    t = Math.max(0, Number(t) || 0);
    var ms = Math.round(t * 1000);
    var h = Math.floor(ms / 3600000); ms -= h * 3600000;
    var m = Math.floor(ms / 60000); ms -= m * 60000;
    var s = Math.floor(ms / 1000); ms -= s * 1000;
    return pad(h) + ':' + pad(m) + ':' + pad(s) + (sep || '.') + pad(ms, 3);
  }
  function parseTime(str) {
    var s = String(str || '').trim().replace(',', '.');
    var p = s.split(':').map(function (x) { return parseFloat(x) || 0; });
    if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
    if (p.length === 2) return p[0] * 60 + p[1];
    return p[0] || 0;
  }
  function short(t) { /* 0:05.2 — للعرض في الجدول */
    t = Math.max(0, Number(t) || 0);
    var m = Math.floor(t / 60), s = t - m * 60;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
  }

  /* ============ VTT → كابشن ============ */
  function parseVtt(vtt) {
    var out = [];
    var blocks = String(vtt || '').replace(/\r/g, '').split(/\n{2,}/);
    blocks.forEach(function (b) {
      var lines = b.split('\n').filter(function (l) { return l.trim() !== ''; });
      var idx = -1;
      for (var i = 0; i < lines.length; i++) { if (lines[i].indexOf('-->') > -1) { idx = i; break; } }
      if (idx < 0) return;
      var parts = lines[idx].split('-->');
      var s = parseTime(parts[0]);
      var e = parseTime(String(parts[1] || '').trim().split(/\s+/)[0]);
      var txt = lines.slice(idx + 1).join(' ')
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!txt) return;
      if (!(e > s)) e = s + 1.5;
      out.push({ s: s, e: e, t: txt });
    });
    return out;
  }

  /* ============ كابشن → SRT / VTT / نص ============ */
  function sortCues(cues) {
    return cues.slice().sort(function (a, b) { return a.s - b.s; });
  }
  function cleanCues(cues) {
    var out = [];
    sortCues(cues).forEach(function (c) {
      var t = String(c.t || '').replace(/\s+/g, ' ').trim();
      if (!t) return;
      var prev = out[out.length - 1];
      if (prev && prev.t === t) { prev.e = Math.max(prev.e, c.e); return; }
      var s = Math.max(0, c.s);
      var e = c.e > s ? c.e : s + 1.2;
      if (prev && s < prev.e) { prev.e = s; if (prev.e - prev.s < 0.4) { prev.e = prev.s + 0.4; } }
      out.push({ s: s, e: e, t: t });
    });
    return out.filter(function (c) { return c.t; });
  }
  function toSrt(cues) {
    return cleanCues(cues).map(function (c, i) {
      return (i + 1) + '\n' + tstamp(c.s, ',') + ' --> ' + tstamp(c.e, ',') + '\n' + c.t;
    }).join('\n\n') + '\n';
  }
  function toVtt(cues) {
    var body = cleanCues(cues).map(function (c, i) {
      return (i + 1) + '\n' + tstamp(c.s, '.') + ' --> ' + tstamp(c.e, '.') + '\n' + c.t;
    }).join('\n\n');
    return 'WEBVTT\n\n' + body + '\n';
  }
  function toTxt(cues) {
    return cleanCues(cues).map(function (c) { return c.t; }).join('\n') + '\n';
  }

  /* ============ تقسيم نص مكتوب لأسطر كابشن ============ */
  function splitText(text, duration) {
    var raw = String(text || '').replace(/\r/g, '');
    var pieces = [];
    raw.split(/\n+/).forEach(function (line) {
      line = line.trim();
      if (!line) return;
      /* نقسم على نهاية الجملة، وبعدين على الفاصلة لو الجملة طويلة */
      line.split(/(?<=[.!؟?…])\s+/).forEach(function (sent) {
        sent = sent.trim();
        if (!sent) return;
        if (sent.length <= 62) { pieces.push(sent); return; }
        sent.split(/(?<=[،,؛;:])\s+/).forEach(function (part) {
          part = part.trim();
          if (!part) return;
          if (part.length <= 62) { pieces.push(part); return; }
          var words = part.split(/\s+/), cur = '';
          words.forEach(function (w) {
            if ((cur + ' ' + w).trim().length > 46 && cur) { pieces.push(cur.trim()); cur = w; }
            else cur = (cur ? cur + ' ' : '') + w;
          });
          if (cur.trim()) pieces.push(cur.trim());
        });
      });
    });
    pieces = pieces.filter(Boolean);
    if (!pieces.length) return [];
    var total = Number(duration) || 0;
    if (!total) total = pieces.length * 3;
    /* التوزيع على حسب طول كل سطر مش بالتساوي */
    var weights = pieces.map(function (p) { return Math.max(1, p.split(/\s+/).length); });
    var sum = weights.reduce(function (a, b) { return a + b; }, 0);
    var cues = [], t = 0;
    pieces.forEach(function (p, i) {
      var d = Math.max(1.1, (weights[i] / sum) * total);
      cues.push({ s: t, e: Math.min(total, t + d), t: p });
      t += d;
    });
    return cleanCues(cues);
  }

  /* ============ صوت: فك الترميز → 16 كيلو مونو ============ */
  function decodeTo16k(arrayBuffer, onProgress) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return Promise.reject(new Error('متصفحك مش بيدعم تشغيل الصوت هنا'));
    var ctx = new AC();
    return new Promise(function (resolve, reject) {
      /* بعض المتصفحات القديمة بتحتاج الشكل القديم بالـ callbacks */
      var p;
      try { p = ctx.decodeAudioData(arrayBuffer, function (b) { resolve(b); }, function (e) { reject(e || new Error('مش قادر أقرا الصوت')); }); }
      catch (e) { reject(e); return; }
      if (p && p.then) p.then(resolve, reject);
    }).then(function (buf) {
      return ctx.close().catch(function () {}).then(function () { return buf; });
    }).then(function (buf) {
      var rate = 16000;
      var len = Math.max(1, Math.ceil(buf.duration * rate));
      var Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!Off) { /* fallback: خد القناة الأولى زي ما هي */
        return { data: buf.getChannelData(0), rate: buf.sampleRate, duration: buf.duration };
      }
      var off = new Off(1, len, rate);
      var src = off.createBufferSource();
      src.buffer = buf;
      src.connect(off.destination);
      src.start(0);
      if (onProgress) onProgress(0.5);
      return off.startRendering().then(function (r) {
        return { data: r.getChannelData(0), rate: rate, duration: r.duration };
      });
    });
  }

  /* Float32 → WAV 16-bit → base64 */
  function encodeWav(samples, rate) {
    var n = samples.length;
    var buffer = new ArrayBuffer(44 + n * 2);
    var view = new DataView(buffer);
    function wstr(off, s) { for (var i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); }
    wstr(0, 'RIFF'); view.setUint32(4, 36 + n * 2, true); wstr(8, 'WAVE');
    wstr(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    wstr(36, 'data'); view.setUint32(40, n * 2, true);
    var off = 44;
    for (var i = 0; i < n; i++) {
      var s = samples[i];
      s = s < -1 ? -1 : s > 1 ? 1 : s;
      view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
    return buffer;
  }
  function bufToBase64(buffer) {
    var bytes = new Uint8Array(buffer), out = '', chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(out);
  }

  /* ============ التخزين المؤقت للموديل المحلي ============ */
  var CACHE = '';

  window.ADSUBS = {
    parseVtt: parseVtt, toSrt: toSrt, toVtt: toVtt, toTxt: toTxt, splitText: splitText,
    cleanCues: cleanCues, tstamp: tstamp, parseTime: parseTime, decodeTo16k: decodeTo16k,
    encodeWav: encodeWav, bufToBase64: bufToBase64, short: short, arNum: arNum, clamp: clamp
  };

  /* ============ الحالة ============ */
  var S = { file: null, dur: 0, cues: [], mode: 'local', busy: false, url: null };
  var API = 'https://satar-api.pages.dev/transcribe'; /* خدمة التفريغ — Cloudflare Pages + Workers AI */

  function setStatus(msg, kind) {
    var el = $('status');
    el.textContent = msg || '';
    el.className = kind || '';
  }
  function setBurnStatus(msg, kind) {
    var el = $('burnstatus');
    el.textContent = msg || '';
    el.style.color = kind === 'err' ? 'var(--warn)' : kind === 'ok' ? 'var(--acc)' : 'var(--mut)';
    el.style.fontSize = '.92rem';
    el.style.marginTop = '10px';
    el.style.lineHeight = '1.7';
  }
  function setProgress(f) {
    var bar = $('bar');
    if (f == null) { bar.hidden = true; bar.firstElementChild.style.width = '0%'; return; }
    bar.hidden = false;
    bar.firstElementChild.style.width = Math.round(clamp(f, 0, 1) * 100) + '%';
  }
  function busy(on) {
    S.busy = on;
    ['btn-go-server', 'btn-go-local', 'btn-split-text', 'btn-burn'].forEach(function (id) {
      var b = $(id); if (b) b.disabled = on;
    });
  }

  /* ============ تحميل الملف ============ */
  function loadFile(file) {
    if (!file) return;
    if (!/^(video|audio)\//.test(file.type || '')) {
      var nm = (file.name || '').toLowerCase();
      if (!/\.(mp4|mov|webm|mkv|m4v|mp3|m4a|aac|wav|ogg|opus|flac)$/.test(nm)) {
        setStatus('الملف ده مش فيديو ولا صوت. اختار MP4 أو MP3 أو اللي زيها.', 'err');
        return;
      }
    }
    S.file = file;
    S.dur = 0;
    S.cues = [];
    renderCues();
    var v = $('video');
    if (S.url) { try { URL.revokeObjectURL(S.url); } catch (e) {} }
    S.url = URL.createObjectURL(file);
    v.src = S.url;
    v.hidden = false;
    v.load();
    $('finfo').innerHTML = '<b>' + (file.name || 'ملف') + '</b> — ' + (window.AD && AD.fmtSize ? AD.fmtSize(file.size) : Math.round(file.size / 1024) + ' ك.ب');
    setStatus('');
    setProgress(null);
    var restored = restoreSaved();
    if (restored) setStatus('رجّعت ' + arNum(restored) + ' سطر كانوا محفوظين من قبل على نفس الملف.', 'ok');
    if (file.size > 150 * 1024 * 1024) {
      setStatus('الملف كبير (' + (window.AD && AD.fmtSize ? AD.fmtSize(file.size) : '') + '). لو التليفون اتعب، استخرج الصوت بس وارفعه.', 'err');
    }
  }

  /* ============ رسم جدول الكابشن ============ */
  function renderCues() {
    var box = $('cues');
    box.innerHTML = '';
    if (!S.cues.length) {
      box.innerHTML = '<li class="empty">مفيش كابشن لسه. اختار الفيديو وابدأ التفريغ، أو الصق نص.</li>';
      $('cuecount').textContent = '٠ سطر';
      return;
    }
    var frag = document.createDocumentFragment();
    S.cues.forEach(function (c, i) {
      var li = document.createElement('li');
      li.className = 'cue';
      li.dataset.i = i;
      li.innerHTML =
        '<div class="n">' + arNum(i + 1) + '</div>' +
        '<div>' +
        '<textarea class="t" rows="1" spellcheck="false"></textarea>' +
        '<div class="meta">' +
        '<input class="st" inputmode="decimal" aria-label="بداية السطر">' +
        '<span style="color:var(--mut)">→</span>' +
        '<input class="en" inputmode="decimal" aria-label="نهاية السطر">' +
        '<button data-a="play" title="شغّل من هنا">▶</button>' +
        '<button data-a="here" title="بداية السطر = مكان الفيديو">⏱</button>' +
        '<button data-a="split">قصّ</button>' +
        '<button data-a="merge">دمج</button>' +
        '<button data-a="del">حذف</button>' +
        '</div></div>';
      li.querySelector('.t').value = c.t;
      li.querySelector('.st').value = short(c.s);
      li.querySelector('.en').value = short(c.e);
      frag.appendChild(li);
    });
    box.appendChild(frag);
    $('cuecount').textContent = arNum(S.cues.length) + ' سطر';
    if (typeof scheduleSave === 'function') scheduleSave();
  }

  /* ============ تعديلات على الكابشن ============ */
  function setCues(cues) {
    S.cues = cleanCues(cues || []);
    renderCues();
  }

  function autoSplitLong(maxLen) {
    var out = [];
    S.cues.forEach(function (c) {
      var t = String(c.t || '').trim();
      if (t.length <= maxLen) { out.push({ s: c.s, e: c.e, t: t }); return; }
      var words = t.split(/\s+/), cur = '', parts = [];
      words.forEach(function (w) {
        if ((cur + ' ' + w).trim().length > maxLen && cur) { parts.push(cur); cur = w; }
        else cur = cur ? cur + ' ' + w : w;
      });
      if (cur) parts.push(cur);
      var total = Math.max(0.6, c.e - c.s);
      var sum = parts.reduce(function (a, p) { return a + p.length; }, 0) || 1;
      var acc = c.s;
      parts.forEach(function (p) {
        var d = total * (p.length / sum);
        out.push({ s: acc, e: acc + d, t: p });
        acc += d;
      });
    });
    S.cues = cleanCues(out);
    renderCues();
  }

  function shiftAll(d) {
    S.cues = S.cues.map(function (c) { return { s: Math.max(0, c.s + d), e: Math.max(0.3, c.e + d), t: c.t }; });
    renderCues();
  }
  function splitCue(i) {
    var c = S.cues[i];
    if (!c) return;
    var words = c.t.split(/\s+/);
    if (words.length < 2) return;
    var half = Math.ceil(words.length / 2);
    var a = words.slice(0, half).join(' ');
    var b = words.slice(half).join(' ');
    var mid = c.s + (c.e - c.s) * (half / words.length);
    S.cues.splice(i, 1, { s: c.s, e: mid, t: a }, { s: mid, e: c.e, t: b });
    renderCues();
  }
  function mergeCue(i) {
    var c = S.cues[i], n = S.cues[i + 1];
    if (!c || !n) return;
    S.cues.splice(i, 2, { s: c.s, e: n.e, t: (c.t + ' ' + n.t).replace(/\s+/g, ' ').trim() });
    renderCues();
  }
  function playFrom(t) {
    var v = $('video');
    if (!v || !v.src) return;
    try { v.currentTime = Math.max(0, t); } catch (e) {}
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  function cueAt(t) {
    for (var i = 0; i < S.cues.length; i++) {
      if (t >= S.cues[i].s - 0.05 && t <= S.cues[i].e + 0.05) return i;
    }
    return -1;
  }

  /* ============ ربط الأزرار ============ */
  function wire() {
    var drop = $('drop'), input = $('file');
    drop.addEventListener('click', function () { input.click(); });
    drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
    input.addEventListener('change', function () { if (input.files && input.files[0]) loadFile(input.files[0]); });
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); });
    });
    drop.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) loadFile(f);
    });

    var v = $('video');
    v.addEventListener('loadedmetadata', function () {
      S.dur = v.duration || 0;
      if (!isFinite(S.dur)) S.dur = 0;
      if (S.file) {
        $('finfo').innerHTML = '<b>' + S.file.name + '</b> — ' +
          (window.AD && AD.fmtSize ? AD.fmtSize(S.file.size) : '') +
          (S.dur ? ' — الطول ' + arNum(short(S.dur)) : '');
      }
    });
    v.addEventListener('timeupdate', function () {
      var i = cueAt(v.currentTime);
      var rows = $('cues').children;
      for (var k = 0; k < rows.length; k++) {
        var on = Number(rows[k].dataset.i) === i;
        rows[k].classList.toggle('act', on);
      }
    });

    $('cues').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-a]');
      if (!b) return;
      var li = b.closest('.cue');
      var i = Number(li.dataset.i);
      var a = b.dataset.a;
      if (a === 'play') playFrom(S.cues[i].s);
      else if (a === 'here') { var t = $('video').currentTime || 0; S.cues[i].s = t; if (S.cues[i].e < t) S.cues[i].e = t + 1.5; renderCues(); }
      else if (a === 'split') splitCue(i);
      else if (a === 'merge') mergeCue(i);
      else if (a === 'del') { S.cues.splice(i, 1); renderCues(); }
    });
    $('cues').addEventListener('input', function (e) {
      var li = e.target.closest('.cue');
      if (!li) return;
      var i = Number(li.dataset.i);
      if (e.target.classList.contains('t')) { S.cues[i].t = e.target.value; }
      else if (e.target.classList.contains('st')) { S.cues[i].s = Math.max(0, parseTime(e.target.value)); }
      else if (e.target.classList.contains('en')) { S.cues[i].e = Math.max(0, parseTime(e.target.value)); }
    });
    $('cues').addEventListener('change', function (e) {
      if (e.target.classList.contains('st') || e.target.classList.contains('en')) renderCues();
    });

    $('btn-autosplit').addEventListener('click', function () {
      if (!S.cues.length) return;
      autoSplitLong(52);
      setStatus('تم تقسيم الأسطر الطويلة. راجعهم.', 'ok');
    });
    $('btn-import').addEventListener('click', function () { $('importfile').click(); });
    $('importfile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      f.text().then(function (txt) {
        var cues = parseVtt(txt);
        if (!cues.length) { setStatus('مش لاقي كابشن في الملف ده.', 'err'); return; }
        setCues(cues);
        setStatus('تم استيراد ' + arNum(S.cues.length) + ' سطر.', 'ok');
      }).catch(function () { setStatus('مش قادر أقرا الملف.', 'err'); });
      e.target.value = '';
    });

    $('btn-shift-back').addEventListener('click', function () { shiftAll(-0.5); });
    $('btn-shift-fwd').addEventListener('click', function () { shiftAll(0.5); });
    $('btn-clear').addEventListener('click', function () {
      if (!S.cues.length) return;
      if (!confirm('تمسح كل الكابشن؟')) return;
      S.cues = []; renderCues();
    });

    function setMode(m) {
      S.mode = m;
      [['server', 'mode-server'], ['local', 'mode-local'], ['text', 'mode-text']].forEach(function (p) {
        $(p[1]).setAttribute('aria-pressed', String(p[0] === m));
        $('pane-' + p[0]).hidden = p[0] !== m;
      });
    }
    $('mode-server').addEventListener('click', function () { setMode('server'); });
    $('mode-local').addEventListener('click', function () { setMode('local'); });
    $('mode-text').addEventListener('click', function () { setMode('text'); });

    $('btn-split-text').addEventListener('click', function () {
      var txt = $('textin').value;
      if (!txt.trim()) { setStatus('اكتب النص الأول.', 'err'); return; }
      var d = S.dur || 0;
      if (!d) { setStatus('اختار الفيديو الأول عشان أعرف أقسّم على طوله. (هقسّم على ٣ ثواني للسطر مؤقتًا)', 'ok'); }
      S.cues = splitText(txt, d);
      renderCues();
      setStatus('تم. راجع الأسطر وظبّط كل سطر بزرار ⏱ وانت بتسمع.', 'ok');
    });

    $('btn-srt').addEventListener('click', function () { downloadCues('srt'); });
    $('btn-vtt').addEventListener('click', function () { downloadCues('vtt'); });
    $('btn-txt').addEventListener('click', function () { downloadCues('txt'); });
  }

  /* ============ حفظ تلقائي (لو التاب اتقفل بالغلط) ============ */
  function saveKey() {
    if (!S.file) return '';
    return 'adsubs:' + S.file.name + ':' + S.file.size;
  }
  var saveTimer = null;
  function scheduleSave() {
    if (!S.file) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        if (!S.cues.length) { localStorage.removeItem(saveKey()); return; }
        localStorage.setItem(saveKey(), JSON.stringify(S.cues.slice(0, 4000)));
      } catch (e) {}
    }, 900);
  }
  function restoreSaved() {
    if (!S.file) return 0;
    try {
      var raw = localStorage.getItem(saveKey());
      if (!raw) return 0;
      var cues = JSON.parse(raw);
      if (!cues || !cues.length) return 0;
      S.cues = cleanCues(cues);
      renderCues();
      return S.cues.length;
    } catch (e) { return 0; }
  }

  function baseName() {
    var n = (S.file && S.file.name) ? S.file.name.replace(/\.[^.]+$/, '') : 'caption';
    return (window.AD && AD.safeName) ? AD.safeName(n, 'caption') : n;
  }
  function downloadCues(kind) {
    if (!S.cues.length) { setStatus('مفيش كابشن تنزّله لسه.', 'err'); return; }
    var body, name, type;
    if (kind === 'srt') { body = toSrt(S.cues); name = baseName() + '.srt'; type = 'application/x-subrip;charset=utf-8'; }
    else if (kind === 'vtt') { body = toVtt(S.cues); name = baseName() + '.vtt'; type = 'text/vtt;charset=utf-8'; }
    else { body = toTxt(S.cues); name = baseName() + '.txt'; type = 'text/plain;charset=utf-8'; }
    var blob = new Blob(['\ufeff' + body], { type: type });
    if (window.AD && AD.download) AD.download(blob, name);
    else {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name; a.click();
    }
    setStatus('تم تنزيل ' + name, 'ok');
  }

  /* ============ ١) التفريغ التلقائي عن طريق السيرفر ============ */
  function fetchJson(url, opts, ms) {
    return new Promise(function (resolve, reject) {
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var to = setTimeout(function () { if (ctl) ctl.abort(); reject(new Error('السيرفر اتأخر في الرد')); }, ms || 180000);
      opts.signal = ctl ? ctl.signal : undefined;
      fetch(url, opts).then(function (r) {
        clearTimeout(to);
        return r.text().then(function (txt) {
          var j = null;
          try { j = JSON.parse(txt); } catch (e) {}
          if (!r.ok) {
            var msg = (j && (j.error || j.message)) || ('خطأ ' + r.status);
            var err = new Error(msg); err.status = r.status; throw err;
          }
          if (!j) throw new Error('رد غير مفهوم من السيرفر');
          resolve(j);
        });
      }).catch(function (e) { clearTimeout(to); reject(e); });
    });
  }

  function segmentsFrom(json) {
    if (json && json.segments && json.segments.length) {
      var out = json.segments.map(function (s) {
        return { s: Number(s.start) || 0, e: Number(s.end) || (Number(s.start) + 1.5), t: String(s.text || '').trim() };
      }).filter(function (c) { return c.t; });
      if (out.length) return out;
    }
    if (json && json.vtt) {
      var c = parseVtt(json.vtt);
      if (c.length) return c;
    }
    if (json && json.text) return [{ s: 0, e: 3, t: String(json.text).trim() }];
    return [];
  }

  function transcribeServer() {
    if (!S.file) { setStatus('اختار فيديو أو صوت الأول.', 'err'); return; }
    if (S.busy) return;
    busy(true);
    setStatus('بجهّز الصوت من الملف…');
    setProgress(0.03);
    var t0 = Date.now();
    S.file.arrayBuffer().then(function (ab) {
      return decodeTo16k(ab, function (f) { setProgress(f * 0.08); });
    }).then(function (audio) {
      var rate = audio.rate, data = audio.data;
      var CH = 90; /* ثانية لكل جزء */
      var step = CH * rate;
      var chunks = [];
      for (var st = 0; st < data.length; st += step) {
        chunks.push({ start: st / rate, samples: data.subarray(st, Math.min(data.length, st + step)) });
      }
      if (!chunks.length) throw new Error('الصوت فاضي');
      var all = [];
      var chain = Promise.resolve();
      chunks.forEach(function (ch, i) {
        chain = chain.then(function () {
          setStatus('بفرّغ الجزء ' + arNum(i + 1) + ' من ' + arNum(chunks.length) + '… (' + arNum(Math.round(ch.start)) + ' ث)');
          var wav = encodeWav(ch.samples, rate);
          var b64 = bufToBase64(wav);
          return fetchJson(API, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ audio: b64, language: 'ar', task: 'transcribe' })
          }, 240000).then(function (json) {
            segmentsFrom(json).forEach(function (c) {
              all.push({ s: c.s + ch.start, e: c.e + ch.start, t: c.t });
            });
            setProgress(0.1 + 0.9 * ((i + 1) / chunks.length));
          });
        });
      });
      return chain.then(function () { return all; });
    }).then(function (cues) {
      busy(false);
      if (!cues.length) { setStatus('مفيش كلام اتعرّف عليه. جرّب ملف فيه صوت أوضح.', 'err'); setProgress(null); return; }
      setCues(cues);
      if (S.cues.some(function (c) { return c.t.length > 58; })) autoSplitLong(52);
      setProgress(1);
      var secs = Math.round((Date.now() - t0) / 1000);
      setStatus('خلصنا: ' + arNum(S.cues.length) + ' سطر في ' + arNum(secs) + ' ثانية. راجع الأسطر تحت.', 'ok');
    }).catch(function (e) {
      busy(false); setProgress(null);
      var m = (e && e.message) || 'حصلت مشكلة';
      if (e && (e.name === 'AbortError')) m = 'السيرفر اتأخر في الرد';
      setStatus('التفريغ التلقائي مش شغال دلوقتي: ' + m + ' — جرّب «على الجهاز» أو الصق النص.', 'err');
    });
  }

  /* ============ ٢) التفريغ على الجهاز ============ */
  function transcribeLocal() {
    if (!S.file) { setStatus('اختار فيديو أو صوت الأول.', 'err'); return; }
    if (S.busy) return;
    busy(true);
    setStatus('بجهّز الصوت…');
    setProgress(0.02);
    var model = $('local-model').value;
    var lang = $('local-lang').value;
    S.file.arrayBuffer().then(function (ab) {
      return decodeTo16k(ab, function (f) { setProgress(f * 0.08); });
    }).then(function (audio) {
      setStatus('بنزّل الموديل (أول مرة بس)…');
      return import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2').then(function (mod) {
        var env = mod.env;
        if (env) { env.allowLocalModels = false; env.useBrowserCache = true; }
        return mod.pipeline('automatic-speech-recognition', model, {
          dtype: 'q8',
          device: 'wasm',
          progress_callback: function (p) {
            if (p && p.status === 'progress' && p.total) {
              setProgress(0.1 + 0.25 * (p.loaded / p.total));
            }
          }
        });
      }).then(function (asr) {
        setStatus('بفرّغ الصوت على جهازك… سيب التاب مفتوح.');
        setProgress(0.4);
        return asr(audio.data, {
          language: lang,
          task: 'transcribe',
          return_timestamps: true,
          chunk_length_s: 30,
          stride_length_s: 5
        });
      });
    }).then(function (out) {
      busy(false);
      var cues = [];
      if (out && out.chunks && out.chunks.length) {
        out.chunks.forEach(function (c) {
          var ts = c.timestamp || [];
          var s = Number(ts[0]) || 0;
          var e = Number(ts[1]);
          if (!isFinite(e) || e == null) e = s + Math.max(1.2, String(c.text || '').split(/\s+/).length * 0.4);
          cues.push({ s: s, e: e, t: String(c.text || '').trim() });
        });
      } else if (out && out.text) {
        cues = splitText(out.text, S.dur || 0);
      }
      if (!cues.length) { setStatus('مفيش كلام اتعرّف عليه.', 'err'); setProgress(null); return; }
      setCues(cues);
      setProgress(1);
      setStatus('خلصنا على الجهاز: ' + arNum(S.cues.length) + ' سطر. راجعهم تحت.', 'ok');
    }).catch(function (e) {
      busy(false); setProgress(null);
      setStatus('التفريغ على الجهاز وقف: ' + ((e && e.message) || 'مشكلة') + ' — غالبًا النت أو الذاكرة. جرّب الموديل السريع أو السيرفر.', 'err');
    });
  }

  /* ============ ٣) حرق الكابشنز على الفيديو ============ */
  function wrapLines(ctx, text, maxW) {
    var words = String(text || '').split(/\s+/).filter(Boolean);
    var lines = [], cur = '';
    words.forEach(function (w) {
      var test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = test;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function drawCaption(ctx, text, W, H) {
    if (!text) return;
    var size = Number($('burn-size').value) || 52;
    var px = Math.max(16, Math.round(size * H / 720));
    var fontName = $('burn-font').value === 'naskh'
      ? '"Noto Naskh Arabic","Amiri",serif'
      : 'Tajawal,"Noto Kufi Arabic",sans-serif';
    ctx.font = '700 ' + px + 'px ' + fontName;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    var maxW = W * 0.88;
    var lines = wrapLines(ctx, text, maxW);
    var lh = px * 1.32;
    var blockH = lines.length * lh;
    var pos = $('burn-pos').value;
    var cy = pos === 'top' ? H * 0.1 + blockH / 2
      : pos === 'middle' ? H / 2
        : H - H * 0.07 - blockH / 2;
    var bg = $('burn-bg').value;
    if (bg === 'box') {
      var widest = 0;
      lines.forEach(function (l) { widest = Math.max(widest, ctx.measureText(l).width); });
      var padX = px * 0.45, padY = px * 0.28;
      var bx = W / 2 - widest / 2 - padX, by = cy - blockH / 2 - padY;
      var bw = widest + padX * 2, bh = blockH + padY * 2;
      var r = Math.min(18, bh / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.62)';
      ctx.beginPath();
      if (ctx.roundRect) { ctx.roundRect(bx, by, bw, bh, r); ctx.fill(); }
      else { ctx.fillRect(bx, by, bw, bh); }
    }
    lines.forEach(function (l, i) {
      var y = cy - blockH / 2 + lh * (i + 0.5);
      if (bg === 'stroke') {
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.strokeStyle = 'rgba(0,0,0,0.9)';
        ctx.lineWidth = Math.max(3, px * 0.18);
        ctx.strokeText(l, W / 2, y, maxW);
      } else if (bg === 'none') {
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = px * 0.35;
        ctx.shadowOffsetY = px * 0.06;
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillText(l, W / 2, y, maxW);
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    });
  }

  function pickMime() {
    var list = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
    for (var i = 0; i < list.length; i++) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(list[i])) return list[i];
    }
    return '';
  }

  function burn() {
    var v = $('video');
    if (!v || !v.src) { setBurnStatus('اختار فيديو الأول.', 'err'); return; }
    if (!S.cues.length) { setBurnStatus('مفيش كابشن تحرقه. اعمل الأسطر الأول.', 'err'); return; }
    if (!v.videoWidth) { setBurnStatus('الحرق بيشتغل على الفيديو بس (مش ملف صوت).', 'err'); return; }
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      setBurnStatus('متصفحك مش بيدعم الحرق. جرّب من كروم.', 'err'); return;
    }
    if (S.busy) return;
    busy(true);
    setBurnStatus('بنجهّز…');

    var maxH = 720;
    var vw = v.videoWidth, vh = v.videoHeight;
    var H = Math.min(vh, maxH);
    var W = Math.round(vw * H / vh);
    if (W % 2) W++;
    if (H % 2) H++;
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');

    var stream = canvas.captureStream(30);
    var audioAdded = false;
    try {
      var vs = v.captureStream ? v.captureStream() : (v.mozCaptureStream ? v.mozCaptureStream() : null);
      if (vs) {
        vs.getAudioTracks().forEach(function (t) { stream.addTrack(t); audioAdded = true; });
      }
    } catch (e) {}
    if (!audioAdded) {
      /* الصوت مش متاح — نكمل من غير صوت */
    }
    var mime = pickMime();
    var opts = { videoBitsPerSecond: 2500000 };
    if (mime) opts.mimeType = mime;
    var rec;
    try { rec = new MediaRecorder(stream, opts); }
    catch (e) { busy(false); setBurnStatus('مش قادر أسجّل الفيديو: ' + e.message, 'err'); return; }

    var chunks = [];
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      busy(false);
      var type = (mime || 'video/webm').split(';')[0];
      var blob = new Blob(chunks, { type: type });
      var url = URL.createObjectURL(blob);
      var out = $('burnout');
      out.src = url; out.hidden = false;
      var dl = $('btn-burn-dl');
      dl.href = url;
      dl.download = baseName() + '-caption' + (type.indexOf('mp4') > -1 ? '.mp4' : '.webm');
      dl.hidden = false;
      setBurnStatus('خلص الحرق. الفيديو تحت — دوس «نزّل الفيديو بالكابشنز».', 'ok');
      try { v.pause(); v.currentTime = 0; } catch (e) {}
    };

    /* تجهيز الخط قبل التسجيل */
    var fontReady = (document.fonts && document.fonts.load)
      ? document.fonts.load('700 ' + Math.round(Number($('burn-size').value) * H / 720) + 'px Tajawal').catch(function () {})
      : Promise.resolve();

    fontReady.then(function () {
      v.muted = false;
      v.currentTime = 0;
      rec.start(500);
      setBurnStatus('بنسجّل… سيب التاب مفتوح.');
      var draw = function () {
        if (v.ended || v.paused && v.currentTime >= (v.duration || 0) - 0.05) return;
        ctx.drawImage(v, 0, 0, W, H);
        var i = cueAt(v.currentTime);
        if (i > -1) drawCaption(ctx, S.cues[i].t, W, H);
        var pct = v.duration ? Math.round((v.currentTime / v.duration) * 100) : 0;
        setBurnStatus('بنسجّل… ' + arNum(pct) + '٪');
        requestAnimationFrame(draw);
      };
      v.onended = function () {
        setTimeout(function () {
          ctx.drawImage(v, 0, 0, W, H);
          var i = cueAt(Math.max(0, (v.duration || 0) - 0.2));
          if (i > -1) drawCaption(ctx, S.cues[i].t, W, H);
          try { rec.stop(); } catch (e) {}
          stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
        }, 260);
      };
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function (e) { setBurnStatus('المتصفح رفض يشغّل الفيديو: ' + e.message, 'err'); });
      requestAnimationFrame(draw);
    });
  }

  /* ============ التشغيل ============ */
  function markServerDown() {
    var b = $('btn-go-server');
    if (b) { b.disabled = true; b.textContent = 'السيرفر مش متاح دلوقتي'; }
    var pane = $('pane-server');
    if (pane && !pane.querySelector('.warnbox')) {
      var n = document.createElement('div');
      n.className = 'warnbox';
      n.textContent = 'التفريغ التلقائي من السيرفر مش متاح دلوقتي. استخدم «تلقائي — على الجهاز» أو الصق النص.';
      pane.appendChild(n);
    }
  }

  function init() {
    wire();
    renderCues();
    var b;
    if ((b = $('btn-go-server'))) b.addEventListener('click', function () {
      if (!S.serverConsent) {
        var ok = confirm('الصوت هيتبعت لخدمة تحويل الكلام على Cloudflare Workers AI عشان يتفرّغ.\n\n' +
          'متـرفعش تسجيل فيه أصوات تلاميذ من غير موافقة.\n\n' +
          'مدة احتفاظ الخدمة بالتسجيل مش معروفة عندنا.\n\n' +
          'تكمل بالرفع للسيرفر؟');
        if (!ok) { setStatus('تمام — لسه على مسار «على الجهاز»، مفيش حاجة اتبعتت.', 'ok'); return; }
        S.serverConsent = true;
      }
      transcribeServer();
    });
    if ((b = $('btn-go-local'))) b.addEventListener('click', transcribeLocal);
    if ((b = $('btn-burn'))) b.addEventListener('click', burn);
    /* بنشوف السيرفر شغال ولا لأ من غير ما نزعّج المستخدم */
    if (API) {
      fetch(API, { method: 'GET' })
        .then(function (r) { return r.ok; })
        .then(function (ok) { if (!ok) markServerDown(); })
        .catch(function () { markServerDown(); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
