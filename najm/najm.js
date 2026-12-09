/* najm.js — نجم: شخصية بتتكلم في المتصفح.
   بدون مكتبات، بدون أي طلب شبكة، وبدون صوت مسجّل: الصوت من متصفح الجهاز نفسه.
   الاستخدام: <script src="najm.js"></script> ثم Najm.mount(عنصر, خيارات)
   © جمال أيمن */
(function (global) {
  'use strict';

  var SVG = ''
  + '<svg id="nj-svg" viewBox="0 0 400 520" preserveAspectRatio="xMidYMax meet" role="img" aria-label="نجم">'
  + '<defs><clipPath id="nj-card"><rect x="10" y="10" width="372" height="486" rx="24"/></clipPath></defs>'
  /* ------- poster backdrop (flat fills, hard shadow) ------- */
  + '<rect x="20" y="26" width="372" height="486" rx="24" fill="#0b3d39" opacity=".14"/>'
  + '<rect x="10" y="10" width="372" height="486" rx="24" fill="#f3ead6"/>'
  + '<g clip-path="url(#nj-card)">'
  +   '<circle cx="200" cy="206" r="122" fill="#f2ce56"/>'
  +   '<path d="M108 92 l6 15 15 6 -15 6 -6 15 -6 -15 -15 -6 15 -6z" fill="#e8b93f"/>'
  +   '<path d="M300 112 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5z" fill="#e8b93f"/>'
  +   '<circle cx="112" cy="196" r="7" fill="#f2ce56"/>'
  +   '<circle cx="292" cy="182" r="5" fill="#f2ce56"/>'
  +   '<rect x="10" y="404" width="372" height="92" fill="#0f5c55"/>'
  +   '<rect x="10" y="404" width="372" height="9" fill="#0a4a45"/>'
  + '</g>'
  /* ------- character ------- */
  + '<g clip-path="url(#nj-card)"><g id="nj-char">'
  +   '<g id="nj-body">'
  +     '<rect x="183" y="298" width="34" height="52" rx="10" fill="#d99a6c"/>'
  +     '<rect x="183" y="298" width="34" height="16" rx="8" fill="#b87b52"/>'
  +     '<path d="M200 338 q-66 6 -94 46 q-10 18 -12 40 l0 100 l212 0 l0 -100 q-2 -22 -12 -40 q-28 -40 -94 -46z" fill="#0f5c55"/>'
  +     '<path d="M106 384 q-10 18 -12 40 l0 100 l34 0 l0 -100 q0 -22 8 -40z" fill="#0a4a45" opacity=".6"/>'
  +     '<path d="M200 338 q-26 4 -36 16 q19 9 36 9 q17 0 36 -9 q-10 -12 -36 -16z" fill="#0a4a45"/>'
  +     '<path d="M118 356 q-18 26 -14 56 l30 8 q-4 -34 12 -56z" fill="#0f5c55"/>'
  +     '<path d="M282 356 q18 26 14 56 l-30 8 q4 -34 -12 -56z" fill="#0f5c55"/>'
  +     '<g id="nj-hands">'
  +       '<g id="nj-glow" opacity=".55">'
  +         '<path d="M200 378 l9 22 22 9 -22 9 -9 22 -9 -22 -22 -9 22 -9z" fill="#f7e08a"/>'
  +         '<path d="M148 396 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6z" fill="#f7e08a"/>'
  +         '<path d="M252 396 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6z" fill="#f7e08a"/>'
  +       '</g>'
  +       '<g transform="rotate(-6 200 424)">'
  +         '<rect x="146" y="392" width="108" height="64" rx="9" fill="#0a4a45"/>'
  +         '<rect x="150" y="396" width="100" height="56" rx="7" fill="#f2ce56"/>'
  +         '<rect x="158" y="402" width="84" height="44" rx="5" fill="#fdf6e6"/>'
  +         '<path d="M200 402 l0 44" stroke="#e0cf9f" stroke-width="3"/>'
  +         '<path d="M168 414 h24 M168 424 h24 M208 414 h24 M208 424 h24" stroke="#c9b98f" stroke-width="3" stroke-linecap="round"/>'
  +       '</g>'
  +       '<ellipse cx="149" cy="430" rx="13" ry="11" fill="#e0a273"/>'
  +       '<ellipse cx="251" cy="426" rx="13" ry="11" fill="#e0a273"/>'
  +     '</g>'
  +   '</g>'
  +   '<g id="nj-head">'
  +     '<ellipse cx="140" cy="258" rx="9" ry="13" fill="#d99a6c"/>'
  +     '<ellipse cx="260" cy="258" rx="9" ry="13" fill="#d99a6c"/>'
  +     '<ellipse cx="200" cy="252" rx="58" ry="66" fill="#e0a273"/>'
  +     '<path d="M144 250 q0 -50 32 -63 q-24 24 -24 63 q0 39 24 63 q-32 -13 -32 -63z" fill="#c98a5f" opacity=".45"/>'
  +     '<path d="M148 216 q8 -34 52 -34 q44 0 52 34 q-12 -16 -52 -16 q-40 0 -52 16z" fill="#22302f"/>'
  +     '<path d="M143 222 q-5 22 1 40 q7 -12 7 -36z" fill="#22302f"/>'
  +     '<path d="M257 222 q5 22 -1 40 q-7 -12 -7 -36z" fill="#22302f"/>'
  /* eyes */
  +     '<g id="nj-eyeL"><ellipse cx="176" cy="260" rx="13.5" ry="11.5" fill="#fdf6e6"/>'
  +       '<g id="nj-pupilL"><circle cx="176" cy="261" r="7" fill="#22302f"/><circle cx="178.5" cy="258" r="2.6" fill="#ffffff"/></g></g>'
  +     '<g id="nj-eyeR"><ellipse cx="224" cy="260" rx="13.5" ry="11.5" fill="#fdf6e6"/>'
  +       '<g id="nj-pupilR"><circle cx="224" cy="261" r="7" fill="#22302f"/><circle cx="226.5" cy="258" r="2.6" fill="#ffffff"/></g></g>'
  +     '<g id="nj-browL"><rect x="160" y="238" width="32" height="7.5" rx="3.7" fill="#22302f"/></g>'
  +     '<g id="nj-browR"><rect x="208" y="238" width="32" height="7.5" rx="3.7" fill="#22302f"/></g>'
  +     '<path d="M196 272 l8 0 -4 8 z" fill="#c98a5f"/>'
  +     '<ellipse cx="158" cy="286" rx="11" ry="6.5" fill="#e8836b" opacity=".3"/>'
  +     '<ellipse cx="242" cy="286" rx="11" ry="6.5" fill="#e8836b" opacity=".3"/>'
  /* mouth: smile when idle, open shape while talking */
  +     '<path id="nj-smile" d="M186 298 q14 9 28 0" stroke="#7a2b26" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
  +     '<g id="nj-mouthG" opacity="0">'
  +       '<ellipse id="nj-mouth" cx="200" cy="299" rx="16" ry="3" fill="#7a2b26"/>'
  +       '<ellipse id="nj-tongue" cx="200" cy="305" rx="7" ry="3.4" fill="#c9635a"/>'
  +     '</g>'
  /* graduation cap */
  +     '<rect x="166" y="192" width="68" height="22" rx="7" fill="#0e3230"/>'
  +     '<path d="M200 146 L288 176 L200 206 L112 176 Z" fill="#17494a"/>'
  +     '<path d="M112 176 L200 206 L200 216 L112 186 Z" fill="#0e3230"/>'
  +     '<path d="M200 146 L288 176 L200 186 L112 176 Z" fill="#1d5b5c"/>'
  +     '<g id="nj-tassel"><path d="M284 176 q12 16 9 34" stroke="#f2ce56" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
  +       '<rect x="287" y="208" width="12" height="17" rx="3" fill="#f2ce56"/></g>'
  +   '</g>'
  + '</g></g>'
  + '</svg>';

  var DIAC = /[\u064B-\u0652\u0670\u06D6-\u06ED]/g;
  var AR_LETTER = /[\u0621-\u064A]/g;

  /* تقدير عدد المقاطع في الكلمة: الحركات إن وُجدت، وإلا حرفان لكل مقطع تقريبًا */
  function syllables(word) {
    var w = word.replace(/\u0640/g, '');
    var marks = (w.match(/[\u064B-\u0652]/g) || []).length;
    var letters = (w.match(AR_LETTER) || []).length;
    if (!letters) return 0;
    if (marks) return Math.max(1, Math.min(letters, Math.round(marks + letters * 0.15)));
    return Math.max(1, Math.round(letters * 0.45));
  }

  /* شكل الفم تقريبًا من حروف المقطع: مدوّر للواو، عريض للألف والياء */
  function mouthShape(word, k) {
    var w = word.replace(DIAC, '');
    var i = Math.min(w.length - 1, Math.floor((k + 0.5) * w.length / Math.max(1, syllables(word))));
    var ch = w.charAt(i);
    if ('ومب'.indexOf(ch) >= 0) return { w: 0.78, o: 0.55 };
    if ('اويى'.indexOf(ch) >= 0) return { w: 1.18, o: 0.85 };
    if ('سصزثش'.indexOf(ch) >= 0) return { w: 1.05, o: 0.5 };
    if ('عحهخغ'.indexOf(ch) >= 0) return { w: 1.0, o: 0.95 };
    if ('فت'.indexOf(ch) >= 0) return { w: 0.95, o: 0.45 };
    return { w: 0.92, o: 0.8 };
  }

  function analyze(text) {
    var parts = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    var t = 0, words = [], totalSyl = 0;
    for (var i = 0; i < parts.length; i++) {
      var s = syllables(parts[i]);
      var d = Math.max(0.18, s * 0.205);
      words.push({ text: parts[i], syl: s, start: t, dur: d, end: t + d });
      t += d + 0.055;
      totalSyl += s;
    }
    return { words: words, total: t, syl: totalSyl };
  }

  function pickVoice(voices) {
    var ar = [];
    for (var i = 0; i < voices.length; i++) {
      if (/^ar\b/i.test(voices[i].lang) || /^ar[-_]/i.test(voices[i].lang)) ar.push(voices[i]);
    }
    if (!ar.length) return null;
    var local = ar.filter(function (v) { return v.localService; });
    var pool = local.length ? local : ar;
    var pref = ['ar-eg', 'ar-sa', 'ar-ae', 'ar'];
    for (var p = 0; p < pref.length; p++) {
      for (var j = 0; j < pool.length; j++) {
        if (pool[j].lang.toLowerCase().replace('_', '-').indexOf(pref[p]) === 0) return pool[j];
      }
    }
    return pool[0];
  }

  function mount(root, opts) {
    opts = opts || {};
    root.innerHTML = SVG;
    var $ = function (id) { return root.querySelector('#' + id); };
    var R = {
      head: $('nj-head'), body: $('nj-body'), hands: $('nj-hands'), glow: $('nj-glow'),
      eyeL: $('nj-eyeL'), eyeR: $('nj-eyeR'), pupilL: $('nj-pupilL'), pupilR: $('nj-pupilR'),
      browL: $('nj-browL'), browR: $('nj-browR'),
      smile: $('nj-smile'), mouthG: $('nj-mouthG'), mouth: $('nj-mouth'), tongue: $('nj-tongue'),
      tassel: $('nj-tassel')
    };

    var S = {
      speaking: false, words: [], total: 0, anchorEst: 0, anchorReal: 0,
      utt: null, uttDone: false, boundaries: 0, hold: false, holdStart: 0,
      rate: opts.rate || 0.95, pitch: opts.pitch || 1.02,
      voice: null, voices: [], voiceLang: opts.voiceLang || 'ar-EG',
      blinkAt: 1.6, blinkT: -1, nod: 0, brow: 0, glance: 0, gesture: 0,
      talkingSince: 0, raf: 0, last: 0, t: 0, hasArabic: null
    };

    function now() { return (global.performance && performance.now ? performance.now() : Date.now()) / 1000; }

    /* ---------- voices ---------- */
    function loadVoices() {
      if (!('speechSynthesis' in global)) { S.hasArabic = false; return; }
      S.voices = global.speechSynthesis.getVoices() || [];
      S.voice = pickVoice(S.voices);
      S.hasArabic = !!S.voice;
      if (opts.onvoices) opts.onvoices(S.voices, S.voice);
    }
    if ('speechSynthesis' in global) {
      loadVoices();
      global.speechSynthesis.onvoiceschanged = loadVoices;
    }

    /* ---------- speech ---------- */
    function speak(text) {
      text = (text || '').replace(/\s+/g, ' ').trim();
      if (!text) return false;
      stop();
      var A = analyze(text);
      S.words = A.words; S.total = A.total;
      S.speaking = true; S.uttDone = false; S.boundaries = 0; S.hold = false;
      S.anchorEst = 0; S.anchorReal = now(); S.talkingSince = now();
      S.gesture = 1;
      if ('speechSynthesis' in global) {
        try {
          var u = new SpeechSynthesisUtterance(text);
          if (!S.voice) loadVoices();
          if (S.voice) { u.voice = S.voice; u.lang = S.voice.lang; } else { u.lang = S.voiceLang; }
          u.rate = S.rate; u.pitch = S.pitch;
          u.onboundary = function (e) { if (typeof e.charIndex === 'number') onBoundary(e.charIndex); };
          u.onend = function () { S.uttDone = true; };
          u.onerror = function () { S.uttDone = true; };
          S.utt = u;
          global.speechSynthesis.speak(u);
        } catch (err) { S.uttDone = true; }
      } else { S.uttDone = true; }
      if (opts.onstate) opts.onstate(true);
      return true;
    }

    function onBoundary(charIndex) {
      var seen = 0;
      for (var i = 0; i < S.words.length; i++) {
        var len = S.words[i].text.length + 1;
        if (charIndex < seen + len) {
          S.boundaries++;
          S.anchorEst = S.words[i].start;
          S.anchorReal = now();
          S.nod = 1;
          if (/[.؟!،:]$/.test(S.words[i].text)) { S.brow = 1; S.gesture = 1; }
          return;
        }
        seen += len;
      }
    }

    function stop() {
      S.speaking = false; S.hold = false; S.words = [];
      if ('speechSynthesis' in global) { try { global.speechSynthesis.cancel(); } catch (e) {} }
      S.utt = null;
      if (opts.onstate) opts.onstate(false);
    }

    /* ---------- animation ---------- */
    function frame() {
      var t = now();
      var dt = Math.min(0.05, S.last ? t - S.last : 0.016);
      S.last = t; S.t += dt;

      /* idle rhythms */
      var breath = Math.sin(S.t * 1.45) * 1.9;
      var sway = Math.sin(S.t * 0.62) * 1.5;

      /* blink */
      var eyeOpen = 1;
      if (S.blinkT >= 0) {
        var bp = (t - S.blinkT) / 0.16;
        if (bp >= 1) { S.blinkT = -1; S.blinkAt = t + 2.2 + Math.random() * 4.5; }
        else eyeOpen = Math.abs(Math.cos(bp * Math.PI));
      } else if (t >= S.blinkAt) { S.blinkT = t; }

      /* speech position */
      var open = 0, wide = 1, talking = false;
      if (S.speaking) {
        var pos = S.anchorEst + (t - S.anchorReal);
        if (pos >= S.total) {
          if (S.uttDone || S.boundaries > 0) {
            stop();
          } else {
            if (!S.hold) { S.hold = true; S.holdStart = t; }
            if (t - S.holdStart > Math.max(6, S.total * 1.6)) stop();
            talking = true;
            var hp = (t - S.holdStart) * 3.1;
            open = 0.34 + 0.3 * Math.abs(Math.sin(hp));
            wide = 0.9 + 0.2 * Math.sin(hp * 0.5);
          }
        } else {
          talking = true;
          for (var i = 0; i < S.words.length; i++) {
            var w = S.words[i];
            if (pos >= w.start && pos < w.end) {
              var frac = (pos - w.start) / w.dur;
              var k = Math.min(w.syl - 1, Math.floor(frac * w.syl));
              var u = frac * w.syl - k;
              var shape = mouthShape(w.text, k);
              open = Math.sin(Math.PI * u) * (0.62 + 0.38 * Math.abs(Math.sin((i + 1) * 1.7 + k)));
              open *= shape.o;
              wide = shape.w;
              if (u < 0.06 && k === 0) S.nod = Math.max(S.nod, 0.55);
              break;
            }
          }
        }
      }

      /* decay the little impulses */
      S.nod *= Math.pow(0.002, dt);
      S.brow *= Math.pow(0.02, dt);
      S.gesture *= Math.pow(0.02, dt);

      var headRot = sway * 0.5 + (S.nod * 2.6) + (talking ? Math.sin(t * 2.3) * 0.5 : 0);
      var headY = breath * 0.35 + (S.nod * 2.4) - (talking ? 1.2 : 0);
      var browY = -S.brow * 3.4 - (talking ? 0.8 : 0);

      R.head.setAttribute('transform', 'translate(' + (sway * 0.7).toFixed(2) + ',' + headY.toFixed(2) + ') rotate(' + headRot.toFixed(2) + ',200,330)');
      R.body.setAttribute('transform', 'translate(0,' + (breath * 0.5).toFixed(2) + ')');
      R.eyeL.setAttribute('transform', 'translate(176,260) scale(1,' + eyeOpen.toFixed(3) + ') translate(-176,-260)');
      R.eyeR.setAttribute('transform', 'translate(224,260) scale(1,' + eyeOpen.toFixed(3) + ') translate(-224,-260)');
      R.pupilL.setAttribute('transform', 'translate(' + (Math.sin(S.t * 0.37) * 1.3).toFixed(2) + ',' + (Math.cos(S.t * 0.29) * 0.8).toFixed(2) + ')');
      R.pupilR.setAttribute('transform', 'translate(' + (Math.sin(S.t * 0.37) * 1.3).toFixed(2) + ',' + (Math.cos(S.t * 0.29) * 0.8).toFixed(2) + ')');
      R.browL.setAttribute('transform', 'translate(0,' + browY.toFixed(2) + ')');
      R.browR.setAttribute('transform', 'translate(0,' + browY.toFixed(2) + ')');

      if (talking || open > 0.02) {
        R.smile.setAttribute('opacity', '0');
        R.mouthG.setAttribute('opacity', '1');
        R.mouth.setAttribute('ry', (2 + open * 12).toFixed(2));
        R.mouth.setAttribute('rx', (10 + open * 7 * wide).toFixed(2));
        R.tongue.setAttribute('opacity', open > 0.35 ? '1' : '0');
        R.tongue.setAttribute('cy', (297 + open * 9).toFixed(2));
      } else {
        R.smile.setAttribute('opacity', '1');
        R.mouthG.setAttribute('opacity', '0');
      }

      R.hands.setAttribute('transform', 'translate(0,' + (-S.gesture * 5 - (talking ? 1.2 : 0)).toFixed(2) + ')');
      R.glow.setAttribute('opacity', (0.35 + (talking ? 0.45 * (0.6 + 0.4 * Math.sin(t * 7)) : 0.1 * Math.sin(t * 1.4))).toFixed(2));
      R.tassel.setAttribute('transform', 'rotate(' + (-headRot * 1.6 - (talking ? Math.sin(t * 5.2) * 4 : Math.sin(t * 1.1) * 2)).toFixed(2) + ',284,176)');

      S.raf = global.requestAnimationFrame(frame);
    }

    function start() { if (!S.raf) { S.last = 0; S.raf = global.requestAnimationFrame(frame); } }

    var api = {
      speak: speak,
      stop: stop,
      isSpeaking: function () { return S.speaking; },
      setRate: function (r) { S.rate = Math.min(1.4, Math.max(0.5, +r || 0.95)); },
      voices: function () { return S.voices; },
      hasArabicVoice: function () { return S.hasArabic; },
      destroy: function () { stop(); if (S.raf) global.cancelAnimationFrame(S.raf); S.raf = 0; }
    };

    start();
    return api;
  }

  global.Najm = { mount: mount, syllables: syllables };
})(window);
