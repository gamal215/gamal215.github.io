/* najm.js — نجم: شخصية بتتكلم في المتصفح.
   بدون مكتبات، بدون أي طلب شبكة، وبدون صوت مسجّل: الصوت من متصفح الجهاز نفسه.
   الاستخدام: <script src="najm.js"></script> ثم Najm.mount(عنصر, خيارات)
   © جمال أيمن */
(function (global) {
  'use strict';

  var SVG = ''
  + '<svg id="nj-svg" viewBox="0 0 400 520" preserveAspectRatio="xMidYMax meet" role="img" aria-label="نجم">'
  + '<defs><clipPath id="nj-card"><rect x="10" y="10" width="372" height="486" rx="24"/></clipPath></defs>'
  /* ------- لوحة الخلفية: تلوين مسطّح وظل حاد ------- */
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
  /* ------- الشخصية ------- */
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
  +     '<g id="nj-eyeL"><ellipse cx="176" cy="260" rx="13.5" ry="11.5" fill="#fdf6e6"/>'
  +       '<g id="nj-pupilL"><circle cx="176" cy="261" r="7" fill="#22302f"/><circle cx="178.5" cy="258" r="2.6" fill="#ffffff"/></g></g>'
  +     '<g id="nj-eyeR"><ellipse cx="224" cy="260" rx="13.5" ry="11.5" fill="#fdf6e6"/>'
  +       '<g id="nj-pupilR"><circle cx="224" cy="261" r="7" fill="#22302f"/><circle cx="226.5" cy="258" r="2.6" fill="#ffffff"/></g></g>'
  +     '<g id="nj-eyeSmile" opacity="0">'
  +       '<path d="M162 262 q14 -13 28 0" stroke="#22302f" stroke-width="5.5" fill="none" stroke-linecap="round"/>'
  +       '<path d="M210 262 q14 -13 28 0" stroke="#22302f" stroke-width="5.5" fill="none" stroke-linecap="round"/>'
  +     '</g>'
  +     '<g id="nj-browL"><rect x="160" y="238" width="32" height="7.5" rx="3.7" fill="#22302f"/></g>'
  +     '<g id="nj-browR"><rect x="208" y="238" width="32" height="7.5" rx="3.7" fill="#22302f"/></g>'
  +     '<path d="M196 272 l8 0 -4 8 z" fill="#c98a5f"/>'
  +     '<ellipse id="nj-blushL" cx="158" cy="286" rx="11" ry="6.5" fill="#e8836b" opacity=".3"/>'
  +     '<ellipse id="nj-blushR" cx="242" cy="286" rx="11" ry="6.5" fill="#e8836b" opacity=".3"/>'
  +     '<path id="nj-smile" d="M186 298 q14 9 28 0" stroke="#7a2b26" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
  +     '<g id="nj-mouthG" opacity="0">'
  +       '<ellipse id="nj-mouth" cx="200" cy="299" rx="16" ry="3" fill="#7a2b26"/>'
  +       '<rect id="nj-teeth" x="192" y="295" width="16" height="3.4" rx="1.4" fill="#fffaf0" opacity="0"/>'
  +       '<ellipse id="nj-tongue" cx="200" cy="303" rx="7" ry="3.2" fill="#c9635a" opacity="0"/>'
  +     '</g>'
  +     '<rect x="166" y="192" width="68" height="22" rx="7" fill="#0e3230"/>'
  +     '<path d="M200 146 L288 176 L200 206 L112 176 Z" fill="#17494a"/>'
  +     '<path d="M112 176 L200 206 L200 216 L112 186 Z" fill="#0e3230"/>'
  +     '<path d="M200 146 L288 176 L200 186 L112 176 Z" fill="#1d5b5c"/>'
  +     '<g id="nj-tassel"><path d="M284 176 q12 16 9 34" stroke="#f2ce56" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
  +       '<rect x="287" y="208" width="12" height="17" rx="3" fill="#f2ce56"/></g>'
  +   '</g>'
  + '</g></g>'
  + '</svg>';

  /* ------------------------------------------------------------------ */
  /* نطق عربي تقريبي: مقاطع من الحركات، ولو مفيش تشكيل بنقدّر الحركة      */
  /* ------------------------------------------------------------------ */

  var MARK = { '\u064E': 'a', '\u064F': 'u', '\u0650': 'i', '\u064B': 'a', '\u064C': 'u', '\u064D': 'i' };
  var LONGV = { '\u0627': 'a', '\u0649': 'a', '\u0623': 'a', '\u0622': 'a', '\u0625': 'i', '\u0626': 'i', '\u064A': 'i', '\u0624': 'u', '\u0648': 'u' };
  var SUKUN = '\u0652', SHADDA = '\u0651';
  var AR = /[\u0621-\u064A]/;

  var VOW = {
    a: { open: 1.0, wide: 1.12, round: 0, press: 0 },
    i: { open: 0.52, wide: 1.2, round: 0, press: 0 },
    u: { open: 0.6, wide: 0.62, round: 0.9, press: 0 }
  };

  /* شكل الفم لحرف ساكن: مقفول للشفايف، ضيّق للصفير، واسع للحلق */
  var CONS = {
    '\u0645': [0.04, 0.9, 0.15, 1], '\u0628': [0.04, 0.9, 0.1, 1], '\u0641': [0.18, 1.0, 0.1, 0.45],
    '\u0633': [0.26, 1.15, 0, 0], '\u0635': [0.26, 1.05, 0, 0], '\u0632': [0.26, 1.05, 0, 0], '\u062B': [0.24, 1.05, 0, 0],
    '\u062A': [0.28, 1.08, 0, 0.25], '\u062F': [0.3, 1.02, 0, 0.1], '\u0637': [0.34, 1.0, 0.05, 0.2], '\u0636': [0.34, 1.0, 0.05, 0.1],
    '\u0638': [0.34, 1.0, 0, 0], '\u0646': [0.3, 1.0, 0, 0], '\u0644': [0.32, 1.08, 0, 0], '\u0631': [0.28, 0.92, 0.25, 0],
    '\u0634': [0.3, 0.72, 0.35, 0], '\u062C': [0.3, 0.78, 0.25, 0], '\u0643': [0.42, 0.95, 0, 0], '\u0642': [0.4, 0.9, 0.1, 0],
    '\u063A': [0.38, 0.88, 0.2, 0], '\u062E': [0.38, 0.88, 0.2, 0], '\u0639': [0.6, 1.0, 0, 0], '\u062D': [0.55, 1.0, 0, 0],
    '\u0647': [0.5, 1.05, 0, 0], '\u0621': [0.5, 1.0, 0, 0], '\u0648': [0.4, 0.66, 0.9, 0], '\u064A': [0.35, 1.15, 0, 0]
  };

  function syllabify(word) {
    var chars = Array.from(word), out = [], hasMark = false;
    for (var m = 0; m < chars.length; m++) { if (MARK[chars[m]] || chars[m] === SUKUN) { hasMark = true; break; } }
    var i = 0;
    while (i < chars.length) {
      var c = chars[i];
      if (!AR.test(c)) { i++; continue; }
      if ('\u0627\u0648\u064A\u0649'.indexOf(c) >= 0 && out.length && !out[out.length - 1].long) {
        out[out.length - 1].vowel = LONGV[c] || 'a';
        out[out.length - 1].long = true;
        i++; continue;
      }
      var s = { onset: c, vowel: 'a', long: false, w: 1 };
      var nxt = chars[i + 1];
      if (nxt && MARK[nxt]) { s.vowel = MARK[nxt]; i++; }
      else if (nxt === SUKUN) { s.vowel = null; i++; }
      else if (nxt === SHADDA) { s.w = 1.3; i++; }
      if (!hasMark) {
        /* نص من غير تشكيل: نوّع الحركة بشكل ثابت من الحرف والموقع */
        var code = c.charCodeAt(0) + out.length * 7;
        s.vowel = code % 3 === 0 ? 'i' : (code % 3 === 1 ? 'a' : 'u');
      }
      out.push(s); i++;
    }
    return out;
  }

  function splitSentences(text) {
    var out = [], buf = '', chars = Array.from(text);
    for (var i = 0; i < chars.length; i++) {
      buf += chars[i];
      if (/[.؟!…]/.test(chars[i])) { if (buf.trim()) out.push(buf.trim()); buf = ''; }
    }
    if (buf.trim()) out.push(buf.trim());
    return out.length ? out : [text.trim()];
  }

  /* درس كامل ملزوق في بلوك واحد من غير سطور: بنقسمه مجموعات سنتين
     عشان النبرة تتنوّع زي ما بتتنوّع لما كل جملة في سطر لوحدها */
  function paragraphsOf(text) {
    var out = [];
    String(text || '').split('\n').forEach(function (line) {
      var s = splitSentences(line).filter(function (x) { return x.trim(); });
      if (!s.length) return;
      if (s.length <= 2) { out.push(s); return; }
      for (var i = 0; i < s.length; i += 2) out.push(s.slice(i, i + 2));
    });
    return out;
  }

  /* كلمات بتتحدد كلمة كلمة، مش جوه كلمة تانية (غلط مش جوه غلطة، ولا لأ جوه الأهم) */
  function norm(s) {
    return ' ' + String(s).replace(/[^\u0621-\u064A\s]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  }
  function hasAny(t, list) {
    for (var i = 0; i < list.length; i++) { if (t.indexOf(' ' + list[i] + ' ') >= 0) return true; }
    return false;
  }

  var PRAISE = ['برافو', 'أحسنت', 'احسنت', 'أحسنتم', 'احسنتم', 'ممتاز', 'ممتازة', 'شاطر', 'شاطرة', 'عاش', 'رائع', 'رائعة', 'بطل', 'أبطال', 'تمام', 'صح', 'مظبوط'];
  var FIRM = ['غلط', 'خطأ', 'لأ', 'لاء', 'مش صح', 'مش مظبوط'];
  var ALERT = ['خد بالك', 'خلي بالك', 'انتبه', 'انتبهوا', 'احترس', 'ممنوع', 'لازم', 'واجب', 'فرض', 'لا يجوز', 'يجوز', 'حرام', 'حلال', 'ركز', 'مهم', 'الصح إنك', 'الصح إن'];
  var ASK = ['مين', 'إيه', 'ايه', 'ليه', 'ليش', 'ازاي', 'إزاي', 'امتى', 'إمتى', 'فين', 'كام', 'هل', 'ماذا', 'لماذا', 'كيف', 'متى', 'أين', 'أذكر', 'اذكر', 'علل'];

  function detectEmotion(s) {
    var t = norm(s);
    if (/[؟]/.test(s) || hasAny(t, ASK)) return 'curious';
    /* «لو زميلك غلط...» دي نصيحة مش تصحيح ليه */
    if (/^\s*لو\s/.test(s) && hasAny(t, FIRM)) return 'alert';
    if (hasAny(t, FIRM)) return 'firm';
    if (hasAny(t, PRAISE)) return 'happy';
    if (hasAny(t, ALERT)) return 'alert';
    /* سؤال من غير علامة استفهام: «سورة الأعلى سورة:» */
    if (/[:]\s*$/.test(s) && String(s).split(/\s+/).filter(Boolean).length <= 7) return 'curious';
    return null;
  }

  /* كلمات بتاخد التشديد لما الجملة تكون مدح أو تصحيح أو تنبيه */
  var EMPH_WORD = /^(أهم|اهم|لكن|لازم|ممنوع|خطأ|غلط|انتبه|بالك|احترس|ركز|برافو|ممتاز|أوي|اوي|بجد|دايماً|دائماً|أبداً|ابدا|مش|بطل|صح)$/;

  /* كلمات مالهاش وزن في الجملة، مش بنشدد عليها */
  var STOP = ('من في على إلى الي عن أن ان إن اللي ما لا مع بعد قبل كل هو هي دي ده زي أو ثم لكن بس عند بين حتى قد كان كانت يكون بتبقى بقي ' +
    'أنا انا إحنا احنا إنت انت أنت انتم أنتم إنتوا هم هما إحنا ' +
    'اللي اللي واحدة واحد شيء حاجة كده كذلك أيضا كمان ولا فيه فيها منه منها ليه علشان عشان').split(' ');

  function clean(w) { return String(w).replace(/[^\u0621-\u064A]/g, ''); }
  /* «وفي» و«وبين» مش كلمات معنى، بنشيل و/ف من الأول قبل ما نحكم */
  function core(w) {
    var c = clean(w);
    if (c.length > 2 && (c.charAt(0) === '\u0648' || c.charAt(0) === '\u0641')) return c.slice(1);
    return c;
  }

  var COP = ['هو', 'هي', 'يعني', 'بتعني', 'معناه', 'معناها', 'اختصار', 'تعريف', 'اسمها'];

  /* ماينفعش نشدد على كلمة وظيفة زي «وهي» أو «في» */
  function validIdx(words, idx) {
    if (idx < 0 || idx >= words.length) return -1;
    var c = core(words[idx]);
    if (!c || c.length < 3 || STOP.indexOf(c) >= 0 || COP.indexOf(c) >= 0) return -1;
    return idx;
  }

  /* الكلمة اللي الجملة بتتكلم عنها: كلمة مقتبسة، أو موضوع التعريف، وإلا أول كلمة معنى */
  function pickEmphasis(words, text, emo) {
    var i, w, best = -1;

    /* ١) كلمة تحذير/مدح/تصحيح — بس لما الجملة نفسها بنبرة مش هدوء */
    if (emo && emo !== 'calm') {
      for (i = 0; i < words.length; i++) {
        w = clean(words[i]);
        if (w && EMPH_WORD.test(w) && validIdx(words, i) >= 0) return i;
      }
    }

    /* ٢) موضوع التعريف: الكلمة اللي قبل هو/هي/يعني/معناه/اختصار */
    for (i = 1; i <= 3 && i < words.length; i++) {
      if (COP.indexOf(core(words[i])) >= 0) {
        for (var j = i - 1; j >= 0; j--) {
          var cj = core(words[j]);
          if (cj.length >= 3 && STOP.indexOf(cj) < 0 && validIdx(words, j) >= 0) return j;
        }
        break;
      }
    }

    /* ٣) كلمة بين علامات تنصيص: «فسوّى» */
    var q = String(text || '').match(/[«"]([^»"]{2,40})[»"]/);
    if (q) {
      var qt = q[1].replace(/\s+/g, ' ').trim();
      for (i = 0; i < words.length; i++) { if (clean(words[i]) && qt.indexOf(clean(words[i])) >= 0 && validIdx(words, i) >= 0) return i; }
    }

    /* ٤) أول كلمة ليها معنى في الجملة */
    for (i = 0; i < words.length; i++) {
      var cw2 = core(words[i]);
      if (cw2.length >= 3 && STOP.indexOf(cw2) < 0 && validIdx(words, i) >= 0) return i;
    }

    /* ٥) أطول كلمة */
    var bestLen = 0;
    for (i = 0; i < words.length; i++) {
      w = clean(words[i]);
      if (w.length > bestLen) { bestLen = w.length; best = i; }
    }
    return bestLen >= 3 ? validIdx(words, best) : -1;
  }

  function pauseAfter(w) {
    if (/[…]+\s*$/.test(w)) return 0.45;
    if (/[،,]\s*$/.test(w)) return 0.2;
    if (/[;؛]\s*$/.test(w)) return 0.26;
    if (/[:]\s*$/.test(w)) return 0.18;
    if (/[-–—]\s*$/.test(w)) return 0.16;
    if (/[.؟!]\s*$/.test(w)) return 0.34;
    return 0.05;
  }

  function buildSentence(text, fixedEmo) {
    var words = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    var emoName = fixedEmo || detectEmotion(text) || 'calm';
    var emphIdx = pickEmphasis(words, text, emoName);
    var isQ = /[؟]\s*$/.test(text);
    var breath = (words.length >= 9 || text.replace(/\s+/g, ' ').length >= 55) ? 0.3 : 0;
    var keys = [], list = [], segs = [], t = breath, wordIdx = 0;
    if (breath) {
      keys.push({ t: 0.03, open: 0.12, wide: 0.95, round: 0, press: 0 });
      keys.push({ t: breath - 0.02, open: 0.02, wide: 0.9, round: 0, press: 0 });
    }
    for (var i = 0; i < words.length; i++) {
      var w = words[i], syl = syllabify(w);
      if (!syl.length) { t += 0.1; continue; }
      var emph = i === emphIdx;
      var start = t;
      for (var k = 0; k < syl.length; k++) {
        var s = syl[k];
        var d = 0.155 * (s.w || 1) * (s.long ? 1.5 : 1) * (emph ? 1.18 : 1);
        /* آخر كلمة في السؤال تتشد شوية */
        if (isQ && i === words.length - 1 && k === syl.length - 1) d *= 1.32;
        segs.push({ t: t, dur: d, onset: s.onset, vowel: s.vowel || 'a', long: !!s.long, emph: emph, wi: i });
        var cv = CONS[s.onset] || [0.3, 1.0, 0, 0];
        var vv = VOW[s.vowel || 'a'] || VOW.a;
        keys.push({ t: t + 0.01, open: cv[0] * 0.65, wide: cv[1], round: cv[2] || 0, press: cv[3] || 0 });
        keys.push({ t: t + d * 0.28, open: cv[0] * 0.3 + vv.open * 0.8, wide: cv[1] * 0.45 + vv.wide * 0.55,
                    round: (cv[2] || 0) * 0.5 + vv.round * 0.5, press: (cv[3] || 0) * 0.4 });
        keys.push({ t: t + d * 0.58, open: vv.open, wide: vv.wide, round: vv.round, press: 0 });
        keys.push({ t: t + d * 0.88, open: vv.open * 0.66, wide: vv.wide * 0.95, round: vv.round * 0.8, press: 0 });
        t += d;
      }
      keys.push({ t: t + 0.02, open: 0.06, wide: 0.9, round: 0, press: 0.2 });
      list.push({ text: w, start: start, end: t, i: wordIdx++, emph: emph, wi: i });
      t += pauseAfter(w);
    }
    return {
      text: text, words: list, keys: keys, segs: segs, dur: Math.max(0.4, t), breath: breath,
      emo: emoName
    };
  }

  function sample(keys, pos) {
    if (!keys.length) return { open: 0, wide: 1, round: 0, press: 0 };
    if (pos <= keys[0].t) return { open: keys[0].open, wide: keys[0].wide, round: keys[0].round || 0, press: keys[0].press || 0 };
    var i = 0;
    while (i < keys.length - 1 && keys[i + 1].t <= pos) i++;
    var a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
    var f = b.t > a.t ? Math.min(1, Math.max(0, (pos - a.t) / (b.t - a.t))) : 0;
    f = f * f * (3 - 2 * f);
    var ar = a.round || 0, br = b.round || 0, ap = a.press || 0, bp = b.press || 0;
    return {
      open: a.open + (b.open - a.open) * f,
      wide: a.wide + (b.wide - a.wide) * f,
      round: ar + (br - ar) * f,
      press: ap + (bp - ap) * f
    };
  }

  /* انفعالات: حواجب، عين، ابتسامة، ميل الراس، حيوية الإيد */
  var EMO = {
    calm:    { brow: 0,    tilt: 0,    eye: 1.00, smile: 0.35, head: 0,    gesture: 0.55, pitch: 1.00, rate: 1.00, oneBrow: 0, happyEyes: 0, cut: 3600, vib: 7 },
    happy:   { brow: -3.4, tilt: 2.2,  eye: 1.00, smile: 1.25, head: 3.0,  gesture: 1.00, pitch: 1.10, rate: 1.05, oneBrow: 0, happyEyes: 1, cut: 4300, vib: 11 },
    curious: { brow: -2.4, tilt: 4.5,  eye: 1.12, smile: 0.10, head: -5.5, gesture: 0.70, pitch: 1.05, rate: 0.98, oneBrow: 6.0, happyEyes: 0, cut: 3900, vib: 8 },
    firm:    { brow: 3.2,  tilt: -4.0, eye: 0.80, smile: -0.95, head: 0.8, gesture: 0.60, pitch: 0.92, rate: 0.95, oneBrow: 0, happyEyes: 0, cut: 3000, vib: 3.5 },
    alert:   { brow: 1.4,  tilt: 0.8,  eye: 1.05, smile: 0.10, head: -1.6, gesture: 0.62, pitch: 0.98, rate: 0.99, oneBrow: 3.2, happyEyes: 0, cut: 3400, vib: 5.5 }
  };

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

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


  /* ------------------------------------------------------------------ */
  /* صوت نجم: مركّب صوت على WebAudio — يشتغل على أي جهاز ومن غير إنترنت   */
  /* ------------------------------------------------------------------ */

  var VF = { a: [730, 1090, 2440], i: [270, 2290, 3010], u: [300, 870, 2240] };
  var NASAL = '\u0645\u0646';
  var LIQUID = '\u0644\u0631\u0648\u064A\u0649';
  var PLOSIVE = '\u0628\u062A\u062F\u0637\u0636\u0643\u0642\u062C\u0621\u0623';
  var FRIC = {
    '\u0633': [5200, 1.6, 0.34], '\u0635': [4700, 1.8, 0.36], '\u0632': [4400, 1.8, 0.26],
    '\u0634': [2700, 1.3, 0.32], '\u062B': [5600, 1.6, 0.24], '\u0638': [4500, 1.8, 0.28],
    '\u0641': [1900, 1.2, 0.2], '\u062D': [1500, 1.1, 0.22], '\u062E': [1300, 1.1, 0.26],
    '\u063A': [1000, 1.1, 0.22], '\u0647': [1000, 1.0, 0.16]
  };

  function noiseBuffer(ctx) {
    if (ctx.__njNoise) return ctx.__njNoise;
    var n = Math.floor(ctx.sampleRate * 0.6);
    var buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    try { ctx.__njNoise = buf; } catch (e) {}
    return buf;
  }

  function voiced(ctx, dest, t0, dur, f0, vowel, amp, scale, nodes, opt) {
    if (dur <= 0.012) return;
    var v = VF[vowel] || VF.a;
    var pv = (opt && opt.prev && VF[opt.prev]) || null;
    var glide = Math.min(0.05, dur * 0.55);
    var osc = ctx.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f0, t0);
    osc.frequency.linearRampToValueAtTime(f0 * 0.975, t0 + dur);
    if (opt && opt.vib) { try { opt.vib.connect(osc.detune); } catch (e) {} }
    var sum = ctx.createGain(); sum.gain.value = 1;
    var gs = [1.0, 0.58, 0.24], qs = [5, 7, 9];
    for (var i = 0; i < 3; i++) {
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      var tgt = v[i] * (scale || 1);
      if (pv) {
        bp.frequency.setValueAtTime(pv[i] * (scale || 1), t0);
        bp.frequency.linearRampToValueAtTime(tgt, t0 + glide);
      } else { bp.frequency.value = tgt; }
      bp.Q.value = qs[i];
      var g = ctx.createGain(); g.gain.value = gs[i];
      osc.connect(bp); bp.connect(g); g.connect(sum);
    }
    var env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(Math.max(0.01, amp), t0 + Math.min(0.035, dur * 0.35));
    env.gain.setValueAtTime(Math.max(0.01, amp), t0 + dur * 0.68);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    sum.connect(env); env.connect(dest);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
    nodes.push(osc, sum, env);
  }

  function hiss(ctx, dest, t0, dur, freq, q, amp, nodes) {
    if (dur <= 0.005) return;
    var src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx); src.loop = true;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q;
    var env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(Math.max(0.005, amp), t0 + dur * 0.4);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp); bp.connect(env); env.connect(dest);
    src.start(t0); src.stop(t0 + dur + 0.02);
    nodes.push(src, env);
  }

  function scheduleSentence(ctx, dest, sent, o, t0, nodes) {
    var base = (o && o.pitch) || 172;
    var rate = (o && o.rate) || 1;
    var question = /[؟]\s*$/.test(sent.text);
    var segs = sent.segs || [];
    var n = segs.length || 1;

    /* مخرج واحد بفلتر خفيف: الصوت يبقى دافي مش حاد */
    var bus = ctx.createGain(); bus.gain.value = 1;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = (o && o.cut) || 3600; lp.Q.value = 0.6;
    bus.connect(lp); lp.connect(dest); nodes.push(bus, lp);

    /* رعشة خفيفة في النغمة (فايبراتو) عشان مايبقاش صوت ميكانيكي */
    var lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 5.3;
    var lfoG = ctx.createGain(); lfoG.gain.value = (o && o.vib != null) ? o.vib : 7;
    lfo.connect(lfoG); lfo.start(t0);
    nodes.push(lfo, lfoG);

    /* نفس عميق قبل الجملة الطويلة */
    if (sent.breath) hiss(ctx, bus, t0, sent.breath * 0.85, 950, 0.75, 0.14, nodes);

    var prev = null;
    for (var i = 0; i < segs.length; i++) {
      var sg = segs[i], t = t0 + sg.t / rate;
      var d = sg.dur / rate;
      var prog = i / n;
      var f0 = base * (1 - 0.17 * prog);
      if (question && prog > 0.7) f0 *= 1.1 + 0.12 * (prog - 0.7);
      f0 *= 1 + (Math.random() - 0.5) * 0.022;
      var c = sg.onset, cd = Math.min(0.075, d * 0.36), vd = Math.max(0.045, d - cd);
      var amp = sg.emph ? 1.15 : 1;
      if (sg.emph) f0 *= 1.09;
      var opt = { prev: prev, vib: lfoG };
      if (NASAL.indexOf(c) >= 0) {
        voiced(ctx, bus, t, cd + 0.02, f0, sg.vowel, 0.6 * amp, 0.55, nodes, opt);
      } else if (FRIC[c]) {
        var f = FRIC[c];
        hiss(ctx, bus, t, cd + 0.03, f[0], f[1], f[2], nodes);
      } else if (PLOSIVE.indexOf(c) >= 0) {
        hiss(ctx, bus, t + cd * 0.5, 0.014, 1500, 0.9, 0.32, nodes);
      } else if (LIQUID.indexOf(c) >= 0) {
        voiced(ctx, bus, t, cd + 0.02, f0, sg.vowel, 0.55 * amp, 0.85, nodes, opt);
      } else {
        voiced(ctx, bus, t, cd, f0, sg.vowel, 0.45 * amp, 1, nodes, opt);
      }
      voiced(ctx, bus, t + cd, vd, f0, sg.vowel, 1.25 * amp, 1, nodes, opt);
      prev = sg.vowel;
    }
    try { lfo.stop(t0 + Math.max(0.2, sent.dur / rate) + 0.2); } catch (e) {}
  }

  function encodeWav(buffer) {
    var ch = buffer.numberOfChannels, len = buffer.length, sr = buffer.sampleRate;
    var bytes = 44 + len * ch * 2, ab = new ArrayBuffer(bytes), dv = new DataView(ab);
    var ws = function (o, s) { for (var i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); dv.setUint32(4, bytes - 8, true); ws(8, 'WAVE');
    ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
    dv.setUint16(22, ch, true); dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true);
    ws(36, 'data'); dv.setUint32(40, len * ch * 2, true);
    var off = 44, chans = [];
    for (var c = 0; c < ch; c++) chans.push(buffer.getChannelData(c));
    for (var i = 0; i < len; i++) {
      for (var c2 = 0; c2 < ch; c2++) {
        var v = Math.max(-1, Math.min(1, chans[c2][i]));
        dv.setInt16(off, v < 0 ? v * 0x8000 : v * 0x7fff, true); off += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  /* ---------- الكلام ---------- */
  /* النبرة مابتتقلبش عشان كلمة واحدة في نص شرح */
  function smoothMood(reg, mood, text) {
    if (!reg) return mood;
    var w = String(text).split(/\s+/).filter(Boolean).length;
    var explicitWarn = /خد بالك|خلي بالك|انتبه|احترس|ممنوع/.test(text);
    if (mood === 'alert' && reg.mood === 'calm' && !explicitWarn && w > 6) return 'calm';
    if (mood === 'alert' && reg.mood === 'firm') return 'firm';
    if (mood === 'calm' && reg.left > 0) return reg.mood;
    return mood;
  }

  /* لو المزاج اتغيّر بعد تنعيم الفقرة، نعيد اختيار الكلمة المشدّدة */
  function reEmph(b) {
    var words = b.text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    var idx = pickEmphasis(words, b.text, b.emo);
    var i;
    for (i = 0; i < b.words.length; i++) b.words[i].emph = (b.words[i].wi === idx);
    for (i = 0; i < b.segs.length; i++) b.segs[i].emph = (b.segs[i].wi === idx);
  }

  /* الكلمة اللي الجملة بتشدّد عليها — بنعرضها في التعليق */
  function emphWord(b) {
    for (var i = 0; i < b.words.length; i++) { if (b.words[i].emph) return b.words[i].text; }
    return null;
  }

  /* نبني كل جمل النص بنفس منطق النبرة — بيتستدعى من الكلام ومن تصدير WAV */
  function planSentences(text, fixed) {
    var sents = [];
    paragraphsOf(text).forEach(function (para) {
      var reg = null;
      para.forEach(function (s) {
        var b = buildSentence(s, fixed);
        if (!b.words.length) return;
        if (!fixed) {
          var before = b.emo;
          b.emo = smoothMood(reg, b.emo, b.text);
          if (b.emo !== before) reEmph(b);
          var warnOpen = /خد بالك|خلي بالك|انتبه|احترس|ممنوع/.test(b.text);
          if (b.emo === 'happy' || b.emo === 'firm' || (b.emo === 'alert' && warnOpen)) reg = { mood: b.emo, left: 1 };
          else if (reg && reg.left > 0) reg.left--;
          else reg = { mood: b.emo, left: 0 };
        }
        sents.push(b);
      });
    });
    return sents;
  }

  function renderWav(text, o) {
    o = o || {};
    var AC = global.OfflineAudioContext || global.webkitOfflineAudioContext;
    if (!AC) return Promise.reject(new Error('no offline audio'));
    var sents = [], dur = 0;
    planSentences(String(text || ''), null).forEach(function (b) {
      if (b.words.length) { sents.push(b); dur += b.dur + 0.22; }
    });
    if (!sents.length) return Promise.reject(new Error('empty'));
    var sr = o.sampleRate || 24000;
    var ctx = new AC(1, Math.ceil((dur + 0.4) * sr), sr);
    var master = ctx.createGain(); master.gain.value = 1.45;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -9; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.16;
    master.connect(comp); comp.connect(ctx.destination);
    var t = 0.06;
    sents.forEach(function (b) {
      scheduleSentence(ctx, master, b, { pitch: o.pitch || 172, rate: o.rate || 1, cut: o.cut, vib: o.vib }, t, []);
      t += b.dur + 0.22;
    });
    return ctx.startRendering().then(function (buf) {
      return { blob: encodeWav(buf), duration: buf.duration, buffer: buf };
    });
  }

  function mount(root, opts) {
    opts = opts || {};
    root.innerHTML = SVG;
    var $ = function (id) { return root.querySelector('#' + id); };
    var R = {
      head: $('nj-head'), body: $('nj-body'), hands: $('nj-hands'), glow: $('nj-glow'),
      eyeL: $('nj-eyeL'), eyeR: $('nj-eyeR'), pupilL: $('nj-pupilL'), pupilR: $('nj-pupilR'),
      browL: $('nj-browL'), browR: $('nj-browR'), blushL: $('nj-blushL'), blushR: $('nj-blushR'),
      eyeSmile: $('nj-eyeSmile'), smile: $('nj-smile'), mouthG: $('nj-mouthG'), mouth: $('nj-mouth'), teeth: $('nj-teeth'),
      tongue: $('nj-tongue'), tassel: $('nj-tassel')
    };

    var S = {
      speaking: false, mode: 'idle', queue: [], qi: 0, cur: null,
      anchorEst: 0, anchorReal: 0, sentStart: 0, uttDone: false, boundaries: 0, gen: 0,
      rate: opts.rate || 0.95, pitch: opts.pitch || 1.02, fixedEmo: opts.emotion || 'auto',
      voice: null, voices: [], voiceLang: opts.voiceLang || 'ar-EG', hasArabic: null,
      openS: 0, wideS: 1, roundS: 0, pressS: 0, emphT: -9, emphK: 1, emo: { brow: 0, tilt: 0, eye: 1, smile: 0.35, head: 0, gesture: 0.55, oneBrow: 0, happyEyes: 0 },
      emoName: 'calm',
      blinkAt: 1.6, blinkT: -1, nod: 0, browHit: 0, gesture: 0, lastWord: -1, shake: 0,
      raf: 0, last: 0, t: 0, lookX: 0, lookY: 0,
      voiceMode: opts.voiceMode || 'auto', ac: null, master: null, analyser: null,
      wave: null, spec: null, nodes: [], timers: [], audioStart: 0
    };

    function now() { return (global.performance && performance.now ? performance.now() : Date.now()) / 1000; }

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

    /* ---------- الصوت ---------- */
    function resolveMode() {
      if (S.voiceMode === 'najm') return 'najm';
      if (S.voiceMode === 'tts') return S.hasArabic ? 'audio' : 'najm';
      return S.hasArabic ? 'audio' : 'najm';
    }

    function ensureAudio() {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!S.ac) {
        S.ac = new AC();
        S.master = S.ac.createGain(); S.master.gain.value = 1.45;
        var comp = S.ac.createDynamicsCompressor();
        comp.threshold.value = -9; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.16;
        S.analyser = S.ac.createAnalyser();
        S.analyser.fftSize = 512; S.analyser.smoothingTimeConstant = 0.45;
        S.master.connect(comp); comp.connect(S.analyser); S.analyser.connect(S.ac.destination);
        S.wave = new Uint8Array(S.analyser.fftSize);
        S.spec = new Uint8Array(S.analyser.frequencyBinCount);
      }
      if (S.ac.state === 'suspended') { try { S.ac.resume(); } catch (e) {} }
      return S.ac;
    }

    function stopAudio() {
      for (var i = 0; i < S.timers.length; i++) clearTimeout(S.timers[i]);
      S.timers = [];
      for (var j = 0; j < S.nodes.length; j++) {
        var n = S.nodes[j];
        try { if (n.stop) n.stop(); } catch (e) {}
        try { n.disconnect(); } catch (e) {}
      }
      S.nodes = [];
    }

    function sentRate(s) {
      var e = EMO[s.emo] || EMO.calm;
      return clamp(S.rate * e.rate, 0.5, 1.5);
    }

    function startNajm(s) {
      var ac = ensureAudio();
      if (!ac) { S.mode = 'visual'; return; }
      S.nodes = [];
      var rate = sentRate(s), e = EMO[s.emo] || EMO.calm;
      var t0 = ac.currentTime + 0.06;
      scheduleSentence(ac, S.master, s, { pitch: 172 * e.pitch, rate: rate, cut: e.cut, vib: e.vib }, t0, S.nodes);
      S.audioStart = t0;
      var gen = S.gen;
      S.timers.push(setTimeout(function () { if (gen === S.gen) nextSentence(); }, (s.dur / rate + 0.18) * 1000));
    }

    function mouthFromAudio(s, pos) {
      var est = sample(s.keys, Math.max(0, Math.min(pos, s.dur)));
      if (!S.analyser || !S.ac) return est;
      S.analyser.getByteTimeDomainData(S.wave);
      var rms = 0, i, v;
      for (i = 0; i < S.wave.length; i++) { v = (S.wave[i] - 128) / 128; rms += v * v; }
      rms = Math.sqrt(rms / S.wave.length);
      S.lastRms = rms;
      if (rms < 0.006) return { open: 0.04, wide: est.wide, round: est.round, press: est.press };
      S.analyser.getByteFrequencyData(S.spec);
      var binHz = S.ac.sampleRate / S.analyser.fftSize, b, num = 0, den = 0;
      for (b = Math.floor(200 / binHz); b < Math.floor(1600 / binHz); b++) { num += b * S.spec[b]; den += S.spec[b]; }
      var cog = den ? (num / den) * binHz : 0;
      S.lastRatio = cog;
      /* الفتحة مقاسة من الصوت نفسه، وشكل الفم (مدوّر/عريض) من الصوت + الحروف */
      var audioWide = clamp(0.64 + (cog - 690) / 340, 0.62, 1.28);
      return {
        open: clamp((rms - 0.008) * 5.4, 0.05, 1.05),
        wide: clamp(0.55 * audioWide + 0.45 * est.wide, 0.6, 1.3),
        round: est.round, press: est.press
      };
    }

    /* ---------- الكلام ---------- */
    function speak(text) {
      text = (text || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim();
      if (!text) return false;
      stop();
      var fixed = S.fixedEmo && S.fixedEmo !== 'auto' ? S.fixedEmo : null;
      var sents = planSentences(text, fixed);
      if (!sents.length) return false;
      S.queue = sents; S.qi = 0; S.speaking = true; S.gen++;
      S.pausedAt = -1; S.lastText = text;
      if (!S.hasArabic) loadVoices();
      S.mode = resolveMode();
      if (S.mode === 'najm') ensureAudio();
      if (opts.onstate) opts.onstate(true);
      startSentence();
      return true;
    }

    function startSentence() {
      var s = S.queue[S.qi];
      if (!s) { finish(); return; }
      S.cur = s; S.anchorEst = 0; S.anchorReal = now(); S.sentStart = now();
      if (/^\s*لا(\s|$)/.test(s.text)) S.shake = 1;
      S.uttDone = false; S.boundaries = 0; S.lastWord = -1;
      S.emoName = s.emo;
      if (opts.onemo) opts.onemo(s.emo);
      if (opts.onsentence) opts.onsentence(s.text, { emph: emphWord(s), emo: s.emo, i: S.qi, n: S.queue.length });
      if (S.mode === 'najm') { startNajm(s); return; }
      if (S.mode !== 'audio') return;
      var gen = S.gen, e = EMO[s.emo] || EMO.calm;
      try {
        var u = new SpeechSynthesisUtterance(s.text);
        if (S.voice) { u.voice = S.voice; u.lang = S.voice.lang; } else { u.lang = S.voiceLang; }
        u.rate = clamp(S.rate * e.rate, 0.5, 1.6);
        u.pitch = clamp(S.pitch * e.pitch, 0.6, 1.6);
        u.onboundary = function (ev) { if (gen === S.gen && typeof ev.charIndex === 'number') onBoundary(ev.charIndex); };
        u.onend = function () { if (gen === S.gen) nextSentence(); };
        u.onerror = function () { if (gen === S.gen) S.uttDone = true; };
        global.speechSynthesis.speak(u);
      } catch (err) { S.uttDone = true; }
    }

    function nextSentence() {
      S.qi++;
      if (S.qi >= S.queue.length) finish(); else startSentence();
    }

    function onBoundary(charIndex) {
      var seen = 0, list = S.cur ? S.cur.words : [];
      for (var i = 0; i < list.length; i++) {
        var len = list[i].text.length + 1;
        if (charIndex < seen + len) {
          S.boundaries++;
          S.anchorEst = list[i].start;
          S.anchorReal = now();
          S.nod = Math.max(S.nod, 0.7);
          if (/[.؟!،:]$/.test(list[i].text)) { S.browHit = 1; S.gesture = 1; }
          return;
        }
        seen += len;
      }
    }

    function finish() { stop(); if (opts.onend) opts.onend(); }

    function stop() {
      S.speaking = false; S.cur = null; S.queue = []; S.mode = 'idle'; S.gen++;
      S.pausedAt = -1; S.lastText = '';
      stopAudio();
      if ('speechSynthesis' in global) { try { global.speechSynthesis.cancel(); } catch (e) {} }
      if (opts.onstate) opts.onstate(false);
    }

    /* وقفة مؤقتة: بنحفظ مكاننا في الدرس عشان نكمّل من نفس الجملة */
    function pause() {
      if (!S.speaking || !S.queue.length) return false;
      S.pausedAt = S.qi;
      S.speaking = false; S.cur = null; S.mode = 'idle'; S.gen++;
      stopAudio();
      if ('speechSynthesis' in global) { try { global.speechSynthesis.cancel(); } catch (e) {} }
      if (opts.onstate) opts.onstate(false);
      return true;
    }

    function resume() {
      if (S.speaking || S.pausedAt < 0 || !S.queue.length) return false;
      S.qi = Math.min(S.pausedAt, S.queue.length - 1);
      S.pausedAt = -1;
      S.speaking = true; S.gen++;
      if (!S.hasArabic) loadVoices();
      S.mode = resolveMode();
      if (S.mode === 'najm') ensureAudio();
      if (opts.onstate) opts.onstate(true);
      startSentence();
      return true;
    }

    /* ---------- الرسم ---------- */
    function frame() {
      var t = now();
      var dt = Math.min(0.05, S.last ? t - S.last : 0.016);
      S.last = t; S.t += dt;

      var breath = Math.sin(S.t * 1.45) * 1.9;
      var sway = Math.sin(S.t * 0.62) * 1.5;
      var smooth = 1 - Math.exp(-dt * 24);
      var esmooth = 1 - Math.exp(-dt * 9);

      /* رمشة */
      var eyeOpen = 1;
      if (S.blinkT >= 0) {
        var bp = (t - S.blinkT) / 0.16;
        if (bp >= 1) { S.blinkT = -1; S.blinkAt = t + 2.2 + Math.random() * 4.5; }
        else eyeOpen = Math.abs(Math.cos(bp * Math.PI));
      } else if (t >= S.blinkAt) { S.blinkT = t; }

      /* وضع الكلام */
      var talking = false, target = { open: 0, wide: 1 };
      if (S.speaking && S.cur) {
        var s = S.cur, pos;
        if (S.mode === 'najm') {
          pos = (S.ac ? S.ac.currentTime : 0) - S.audioStart;
          if (pos > s.dur / sentRate(s) + 0.35) { nextSentence(); }
          if (S.speaking && S.cur) { talking = true; target = mouthFromAudio(s, pos); }
        } else if (S.mode === 'audio') {
          pos = S.anchorEst + (t - S.anchorReal);
          if (pos > s.dur + 1.2 && S.uttDone) { nextSentence(); pos = 0; s = S.cur || s; }
          else if (t - S.sentStart > s.dur + 5) { nextSentence(); }
          if (S.cur) {
            talking = true;
            target = sample(s.keys, Math.min(pos, s.dur));
            if (pos > s.dur) target = { open: 0.28 + 0.22 * Math.abs(Math.sin(t * 3.2)), wide: 0.95 };
          }
        } else {
          pos = t - S.sentStart;
          if (pos > s.dur) { nextSentence(); if (!S.speaking) { talking = false; } }
          if (S.speaking && S.cur) { talking = true; target = sample(S.cur.keys, Math.max(0, pos)); }
        }
        /* إيماءة عند بداية كل كلمة */
        if (talking && S.cur) {
          var wi = -1;
          for (var q = 0; q < S.cur.words.length; q++) { if (pos >= S.cur.words[q].start && pos < S.cur.words[q].end) { wi = S.cur.words[q].i; break; } }
          if (wi >= 0 && wi !== S.lastWord) {
            S.lastWord = wi;
            var wEmph = !!(S.cur.words[wi] && S.cur.words[wi].emph);
            var calmNow = S.cur.emo === 'calm';
            S.nod = Math.max(S.nod, wEmph ? (calmNow ? 0.75 : 1.15) : 0.5);
            if (wEmph) { S.emphT = t; S.emphK = calmNow ? 0.5 : 1; }
          }
        }
      }

      /* نعومة الفم والانفعال */
      S.openS += (target.open - S.openS) * smooth;
      S.wideS += (target.wide - S.wideS) * smooth;
      S.roundS += ((target.round || 0) - S.roundS) * smooth;
      S.pressS += ((target.press || 0) - S.pressS) * smooth;
      var emo = EMO[S.emoName] || EMO.calm;
      for (var k in emo) { if (typeof emo[k] === 'number') S.emo[k] += (emo[k] - S.emo[k]) * esmooth; }
      if (!talking) { S.emo.smile += (0.35 - S.emo.smile) * esmooth; }

      S.nod *= Math.pow(0.0015, dt);
      S.browHit *= Math.pow(0.02, dt);
      S.gesture *= Math.pow(0.02, dt);
      S.shake *= Math.pow(0.06, dt);

      var headRot = sway * 0.5 + S.emo.head + S.nod * 2.6 + (talking ? Math.sin(t * 2.3) * 0.5 : 0);
      var headY = breath * 0.35 + S.nod * 2.4 - (talking ? 1.2 : 0);
      var emphLift = clamp(1 - (t - S.emphT) / 0.55, 0, 1) * 2.6 * (S.emphK || 1);
      var browY = -S.browHit * 3.2 + S.emo.brow - (talking ? 0.8 : 0) - emphLift;
      var eyeScale = S.emo.eye * eyeOpen;

      var shakeX = Math.sin(t * 16) * 4 * S.shake;
      R.head.setAttribute('transform', 'translate(' + (sway * 0.7 + shakeX).toFixed(2) + ',' + headY.toFixed(2) + ') rotate(' + headRot.toFixed(2) + ',200,330)');
      R.body.setAttribute('transform', 'translate(0,' + (breath * 0.5).toFixed(2) + ')');
      var he = clamp(S.emo.happyEyes, 0, 1);
      R.eyeL.setAttribute('opacity', (1 - he).toFixed(2));
      R.eyeR.setAttribute('opacity', (1 - he).toFixed(2));
      R.eyeSmile.setAttribute('opacity', he.toFixed(2));
      R.eyeL.setAttribute('transform', 'translate(176,260) scale(1,' + eyeScale.toFixed(3) + ') translate(-176,-260)');
      R.eyeR.setAttribute('transform', 'translate(224,260) scale(1,' + eyeScale.toFixed(3) + ') translate(-224,-260)');
      var lx = Math.sin(S.t * 0.37) * 1.3, ly = Math.cos(S.t * 0.29) * 0.8;
      R.pupilL.setAttribute('transform', 'translate(' + lx.toFixed(2) + ',' + ly.toFixed(2) + ')');
      R.pupilR.setAttribute('transform', 'translate(' + lx.toFixed(2) + ',' + ly.toFixed(2) + ')');
      R.browL.setAttribute('transform', 'translate(0,' + (browY - S.emo.oneBrow).toFixed(2) + ') rotate(' + (-S.emo.tilt).toFixed(2) + ',160,241)');
      R.browR.setAttribute('transform', 'translate(0,' + browY.toFixed(2) + ') rotate(' + (S.emo.tilt).toFixed(2) + ',240,241)');
      var blush = clamp(0.14 + S.emo.smile * 0.22, 0.05, 0.45);
      R.blushL.setAttribute('opacity', blush.toFixed(2));
      R.blushR.setAttribute('opacity', blush.toFixed(2));

      /* الفم */
      var open = S.openS, wide = S.wideS;
      if (talking || open > 0.03) {
        var ry = 1.8 + open * 13.5 * (1 + 0.14 * S.roundS);
        var rx = (11 + open * 8.5 * wide) * (1 - 0.3 * S.roundS) + S.pressS * 3.4;
        R.smile.setAttribute('opacity', '0');
        R.mouthG.setAttribute('opacity', '1');
        R.mouth.setAttribute('ry', ry.toFixed(2));
        R.mouth.setAttribute('rx', rx.toFixed(2));
        R.teeth.setAttribute('opacity', open > 0.48 ? '1' : '0');
        R.teeth.setAttribute('y', (300 - ry + 1.6).toFixed(1));
        R.teeth.setAttribute('x', (200 - rx * 0.52).toFixed(1));
        R.teeth.setAttribute('width', (rx * 1.04).toFixed(1));
        R.tongue.setAttribute('opacity', open > 0.32 ? '1' : '0');
        R.tongue.setAttribute('cy', (300 + ry * 0.42).toFixed(1));
        R.tongue.setAttribute('rx', (rx * 0.44).toFixed(1));
      } else {
        var sm = clamp(S.emo.smile, -1, 1);
        R.smile.setAttribute('opacity', '1');
        R.smile.setAttribute('d', 'M186 297 q14 ' + (9 * sm).toFixed(1) + ' 28 0');
        R.mouthG.setAttribute('opacity', '0');
      }

      R.hands.setAttribute('transform', 'translate(0,' + (-S.gesture * 5 - (talking ? 1.2 : 0)).toFixed(2) + ')');
      R.glow.setAttribute('opacity', (0.35 + (talking ? 0.45 * (0.6 + 0.4 * Math.sin(t * 7)) : 0.1 * Math.sin(t * 1.4))).toFixed(2));
      R.tassel.setAttribute('transform', 'rotate(' + (-headRot * 1.6 - (talking ? Math.sin(t * 5.2) * 4 : Math.sin(t * 1.1) * 2)).toFixed(2) + ',284,176)');

      S.raf = global.requestAnimationFrame(frame);
    }

    function start() { if (!S.raf) { S.last = 0; S.raf = global.requestAnimationFrame(frame); } }

    var api = {
      speak: speak, stop: stop, pause: pause, resume: resume,
      canResume: function () { return S.pausedAt >= 0 && !!S.queue.length; },
      position: function () { return { at: (S.pausedAt >= 0 ? S.pausedAt : S.qi) + 1, of: (S.queue || []).length }; },
      isSpeaking: function () { return S.speaking; },
      setRate: function (r) { S.rate = clamp(+r || 0.95, 0.5, 1.4); },
      setEmotion: function (e) { S.fixedEmo = e || 'auto'; },
      setVoiceMode: function (m) { S.voiceMode = (m === 'tts' || m === 'najm') ? m : 'auto'; },
      voiceMode: function () { return S.voiceMode; },
      activeVoice: function () { return resolveMode(); },
      emotion: function () { return S.emoName; },
      voices: function () { return S.voices; },
      setVoice: function (v) { S.voice = v || pickVoice(S.voices); S.hasArabic = !!S.voice; },
      hasArabicVoice: function () { return S.hasArabic; },
      debug: function () { return { mode: S.mode, rms: S.lastRms || 0, ratio: S.lastRatio || 0, speaking: S.speaking, emph: S.cur ? S.cur.words.filter(function (w) { return w.emph; }).map(function (w) { return w.text; }).join(' ') : '', moods: (S.queue || []).map(function (q) { return q.emo; }).join(','), emphList: (S.queue || []).map(function (q) { return q.words.filter(function (w) { return w.emph; }).map(function (w) { return w.text; }).join(' '); }).join('|') }; },
      destroy: function () { stop(); if (S.raf) global.cancelAnimationFrame(S.raf); S.raf = 0; }
    };

    start();
    return api;
  }

  global.Najm = { mount: mount, renderWav: renderWav, syllabify: syllabify, splitSentences: splitSentences, paragraphsOf: paragraphsOf, planSentences: planSentences, pickEmphasis: pickEmphasis, detectEmotion: detectEmotion };
})(window);
