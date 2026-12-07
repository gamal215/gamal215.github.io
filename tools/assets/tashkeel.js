/* تشكيل أواخر الكلمات بالقواعد */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var H = { fatha: '\u064E', damma: '\u064F', kasra: '\u0650', sukun: '\u0652' };
  var NAMES = { fatha: 'فتحة', damma: 'ضمة', kasra: 'كسرة', sukun: 'سكون', none: 'بدون' };

  var PREPS = ['في', 'من', 'إلى', 'على', 'عن', 'مع', 'ب', 'ل', 'ك', 'منذ', 'حتى', 'عند', 'لدى', 'بين', 'أمام', 'خلف', 'فوق', 'تحت', 'حول', 'ضد', 'خلال', 'نحو', 'دون', 'سوى', 'غير', 'مثل', 'خارج', 'داخل', 'طوال', 'حسب'];
  var INNA = ['إن', 'أن', 'كأن', 'لكن', 'ليت', 'لعل'];
  var KANA = ['كان', 'أصبح', 'أمسى', 'أضحى', 'ظل', 'بات', 'صار', 'ليس', 'زال'];
  var PARTICLES = PREPS.concat(INNA, KANA, ['لم', 'لن', 'لا', 'قد', 'سوف', 'هل', 'ما', 'أن', 'هذا', 'هذه', 'ذلك', 'تلك', 'الذي', 'التي', 'الذين', 'هو', 'هي', 'هم', 'أنا', 'نحن', 'أنت']);

  function bare(w) { return w.replace(/[^\u0621-\u064A]/g, ''); }

  function decide(word, prev, sentenceStart) {
    var w = bare(word);
    if (!w) return { haraka: 'none', reason: 'مش كلمة' };
    if (/[\u064B-\u0652]$/.test(word)) return { haraka: 'none', reason: 'مشكّلة أصلًا' };
    if (PARTICLES.indexOf(w) > -1) return { haraka: 'none', reason: 'حرف أو ضمير، مبني ومحتاجش حركة' };
    if (/[اوى]$/.test(w)) return { haraka: 'none', reason: 'آخرها ألف أو واو، ما بتقبلش حركة' };
    if (/(ون|ين|ات)$/.test(w)) return { haraka: 'none', reason: 'جمع، الحركة على بنية الكلمة' };

    var p = bare(prev || '');
    if (PREPS.indexOf(p) > -1) return { haraka: 'kasra', reason: 'بعد حرف جر «' + p + '»: اسم مجرور' };
    if (INNA.indexOf(p) > -1) return { haraka: 'fatha', reason: 'بعد «' + p + '»: اسم إنّ منصوب' };
    if (KANA.indexOf(p) > -1) return { haraka: 'damma', reason: 'بعد «' + p + '»: خبر كان مرفوع (احتمال)' };
    if (p === 'لم') return { haraka: 'sukun', reason: 'بعد «لم»: مضارع مجزوم' };
    if (p === 'لن') return { haraka: 'fatha', reason: 'بعد «لن»: مضارع منصوب' };
    if (p === 'سوف') return { haraka: 'damma', reason: 'بعد «سوف»: مضارع مرفوع' };
    if (/^ال/.test(w)) return { haraka: 'damma', reason: 'معرفة بـ«ال»، والأصل الرفع (احتمال)' };
    return { haraka: 'none', reason: 'مش متأكد، سيبتها من غير حركة' };
  }

  function apply(word, haraka) {
    if (haraka === 'none') return word;
    return word + H[haraka];
  }

  function run() {
    var text = $('tin').value;
    if (!text.trim()) { AD.showError($('tmsg'), 'اكتب نص الأول.'); return; }
    AD.showError($('tmsg'), '');

    var tokens = text.split(/(\s+)/);
    var out = '';
    var rows = [];
    var prevWord = '';
    var sentenceStart = true;

    tokens.forEach(function (tok) {
      if (/^\s+$/.test(tok)) { out += tok; return; }
      var punct = (tok.match(/[.,،؛:!?؟»«"'()\-]+$/g) || [''])[0];
      var core = punct ? tok.slice(0, tok.length - punct.length) : tok;
      var d = decide(core, prevWord, sentenceStart);
      out += apply(core, d.haraka) + punct;
      rows.push({ word: core, haraka: d.haraka, reason: d.reason });
      prevWord = core;
      sentenceStart = /[.!?؟:\n]/.test(punct) || /^[.؟!]$/.test(punct);
      if (!core) sentenceStart = true;
    });

    $('tout').textContent = out;
    $('tres').hidden = false;

    var t = $('ttable');
    t.innerHTML = '';
    var thead = document.createElement('thead');
    var trh = document.createElement('tr');
    ['الكلمة', 'الحركة', 'السبب'].forEach(function (h) {
      var th = document.createElement('th');
      th.textContent = h;
      trh.appendChild(th);
    });
    thead.appendChild(trh);
    t.appendChild(thead);
    var tb = document.createElement('tbody');
    rows.slice(0, 80).forEach(function (r) {
      var tr = document.createElement('tr');
      [r.word, NAMES[r.haraka], r.reason].forEach(function (c) {
        var td = document.createElement('td');
        td.textContent = c;
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    $('tbox').hidden = false;
    $('btn-copy').hidden = false;
    window.__shakelOut = out;
  }

  $('btn-shakel').addEventListener('click', run);

  $('btn-copy').addEventListener('click', function () {
    var btn = this;
    var text = window.__shakelOut || '';
    function done() { btn.textContent = 'اتنسخ ✓'; setTimeout(function () { btn.textContent = 'انسخ النص المشكّل'; }, 1600); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fb(); });
    } else { fb(); }
    function fb() {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { }
      ta.remove();
    }
  });
})();
