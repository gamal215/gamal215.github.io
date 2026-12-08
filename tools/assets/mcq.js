/* أدوات جمال — مولّد أسئلة اختيار من متعدد من نص المستخدم */
(function (root) {
  'use strict';

  var STOP = {};
  ['من', 'في', 'على', 'إلى', 'عن', 'أن', 'إن', 'مع', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي',
    'الذي', 'الذين', 'هو', 'هي', 'هم', 'هن', 'ما', 'لا', 'لم', 'لن', 'قد', 'ثم', 'أو',
    'و', 'ف', 'ب', 'ل', 'ك', 'كل', 'بعض', 'بين', 'عند', 'حتى', 'إذا', 'كما', 'لكن',
    'بل', 'هناك', 'هنا', 'الآن', 'هؤلاء', 'أي', 'أين', 'كيف', 'متى', 'لماذا', 'نحن',
    'أنا', 'أنت', 'كان', 'كانت', 'يكون', 'تكون', 'ليس', 'غير', 'سوى', 'نفس', 'جميع',
    'كثير', 'قليل', 'جدا', 'أيضا', 'فقط', 'هل', 'نعم', 'به', 'بها', 'له', 'لها', 'فيه',
    'فيها', 'منه', 'منها', 'عليه', 'عليها', 'إليه', 'إليها', 'أنه', 'أنها', 'إنه', 'إنها',
    'ولا', 'وما', 'ومن', 'وفي', 'وعلى', 'اللذان', 'اللتان', 'اللاتي', 'اللواتي'
  ].forEach(function (w) { STOP[w] = 1; });

  var WORD = /[\u0621-\u064A\u064B-\u0652\u0670]+/g;
  var MARKS = '.!?؟؛:\n';

  function rngFrom(seed) {
    var a = (seed == null ? (Math.random() * 1e9) | 0 : seed) | 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rnd) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function splitSentences(text) {
    var out = [];
    var cur = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      cur += ch;
      if (MARKS.indexOf(ch) > -1) {
        if (cur.trim()) out.push(cur.trim());
        cur = '';
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function tokenize(s) {
    var parts = [];
    var last = 0;
    var m;
    WORD.lastIndex = 0;
    while ((m = WORD.exec(s))) {
      if (m.index > last) parts.push({ t: 'sep', v: s.slice(last, m.index) });
      parts.push({ t: 'word', v: m[0] });
      last = m.index + m[0].length;
    }
    if (last < s.length) parts.push({ t: 'sep', v: s.slice(last) });
    return parts;
  }

  function bare(w) {
    return String(w || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '');
  }

  function isContent(w) {
    var b = bare(w);
    if (b.length < 3) return false;
    if (STOP[b]) return false;
    return true;
  }

  function countWords(s) {
    var n = 0;
    tokenize(s).forEach(function (p) { if (p.t === 'word') n++; });
    return n;
  }

  /* أسئلة إكمال الفراغ من نص */
  function cloze(text, count, seed) {
    var rnd = rngFrom(seed);
    var sents = splitSentences(String(text || '')).filter(function (s) { return countWords(s) >= 5; });
    var pool = [];
    sents.forEach(function (s) {
      tokenize(s).forEach(function (p) { if (p.t === 'word' && isContent(p.v)) pool.push(p.v); });
    });
    if (!sents.length || pool.length < 4) return [];

    /* الكلمات اللي أولها واو أو فاء عطف بنستبعدها، عشان السؤال يبقى نضيف */
    var inText = {};
    pool.forEach(function (w) { inText[bare(w)] = 1; });
    var raw = String(text || '');
    function clean(w) {
      var b = bare(w);
      if (/^[وف]ال/.test(b)) return false;
      if (/^و[يتأن]/.test(b)) return false;
      if (/^[وفبلك]/.test(b) && raw.indexOf(b.slice(1)) > -1) return false;
      return true;
    }
    pool = pool.filter(clean);

    var out = [];
    var used = {};
    var order = shuffle(sents.slice(), rnd);

    var guard = 0;
    var maxGuard = count * 12;
    for (var i = 0; i < order.length && out.length < count; i = (i + 1) % order.length) {
      if (++guard > maxGuard) break;
      var parts = tokenize(order[i]);
      var spots = [];
      for (var k = 0; k < parts.length; k++) {
        if (parts[k].t === 'word' && isContent(parts[k].v) && clean(parts[k].v) && !used[parts[k].v]) spots.push(k);
      }
      if (!spots.length) continue;

      var pick = spots[Math.floor(rnd() * spots.length)];
      var answer = parts[pick].v;

      /* كلمات الجملة نفسها ما تبقاش اختيارات، والإجابة نفسها طبعًا */
      var inSentence = {};
      parts.forEach(function (pt) { if (pt.t === 'word') inSentence[bare(pt.v)] = 1; });
      var answerBare = bare(answer);
      var answerDef = /^ال/.test(answerBare) ? 1 : 0;

      /* أفعل التفضيل (أطول، أكبر) ما ينفعش يكون اختيار لمكان اسم */
      function isAfal(b) { return /^أ[\u0621-\u064A]{3}$/.test(b); }
      var answerAfal = isAfal(answerBare);

      function usable(w) {
        var b = bare(w);
        if (b === answerBare) return false;
        if (inSentence[b]) return false;
        if (!answerAfal && isAfal(b)) return false;
        return true;
      }
      var cands = pool.filter(usable);
      /* الأقرب في الشكل: نفس التعريف (بالـ«ال» أو لأ) ونفس طول الكلمة تقريبًا */
      var sameDef = cands.filter(function (w) {
        var b = bare(w);
        return (/^ال/.test(b) ? 1 : 0) === answerDef && Math.abs(b.length - answerBare.length) <= 3;
      });
      var loose = cands.filter(function (w) {
        return Math.abs(bare(w).length - answerBare.length) <= 4;
      });
      var near = sameDef.length >= 3 ? sameDef : (loose.length >= 3 ? loose : cands);
      if (near.length < 3) continue;

      var opts = [];
      var seen = {};
      seen[answerBare] = 1;
      for (var t = 0; t < 60 && opts.length < 3; t++) {
        var cand = near[Math.floor(rnd() * near.length)];
        if (cand && !seen[bare(cand)]) { seen[bare(cand)] = 1; opts.push(cand); }
      }
      if (opts.length < 3) continue;

      var options = shuffle([answer].concat(opts), rnd);
      var pre = '';
      var post = '';
      for (var j = 0; j < parts.length; j++) {
        if (j < pick) pre += parts[j].v;
        else if (j > pick) post += parts[j].v;
      }

      out.push({
        kind: 'cloze',
        pre: pre,
        post: post,
        q: pre + ' ( ...... ) ' + post,
        options: options,
        answer: options.indexOf(answer),
        source: order[i]
      });
      used[answer] = 1;
    }
    return out;
  }

  /* سطور «الكلمة: المعنى» */
  function parseDefs(text) {
    var out = [];
    String(text || '').split(/\n+/).forEach(function (line) {
      var m = line.match(/^\s*([^:：=\u2013\u2014-]{2,60}?)\s*[:：=\u2013\u2014-]\s*(.{2,})\s*$/);
      if (m) out.push({ term: m[1].trim(), meaning: m[2].trim() });
    });
    return out;
  }

  function defs(text, count, seed) {
    var rnd = rngFrom(seed);
    var list = parseDefs(text);
    if (list.length < 4) return [];

    var meanings = list.map(function (d) { return d.meaning; });
    var out = [];
    var order = shuffle(list.slice(), rnd);

    for (var i = 0; i < order.length && out.length < count; i++) {
      var d = order[i];
      var others = meanings.filter(function (m) { return m !== d.meaning; });
      var opts = [];
      var seen = {};
      seen[d.meaning] = 1;
      for (var t = 0; t < 40 && opts.length < 3; t++) {
        var cand = others[Math.floor(rnd() * others.length)];
        if (cand && !seen[cand]) { seen[cand] = 1; opts.push(cand); }
      }
      if (opts.length < 3) continue;
      var options = shuffle([d.meaning].concat(opts), rnd);
      out.push({
        kind: 'def',
        pre: 'معنى كلمة «' + d.term + '»: ',
        post: '',
        q: 'معنى كلمة «' + d.term + '»: ',
        options: options,
        answer: options.indexOf(d.meaning),
        source: d.term + ': ' + d.meaning
      });
    }
    return out;
  }

  var M = {
    cloze: cloze,
    defs: defs,
    parseDefs: parseDefs,
    splitSentences: splitSentences,
    countWords: countWords
  };
  root.Mcq = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
