/* عدّ الكلمات والحروف */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var text = $('text');

  function stats(raw) {
    var t = raw.replace(/\u200f|\u200e/g, '');
    var trimmed = t.trim();
    var words = trimmed ? trimmed.split(/[\s\u00a0]+/).filter(function (w) {
      return /[\u0600-\u06FF0-9A-Za-z]/.test(w);
    }).length : 0;
    var chars = t.replace(/\s/g, '').length;
    var charsSp = t.replace(/\n/g, '').length;
    var sentences = trimmed ? (trimmed.split(/[.!?؟…]+|[\n]+/).filter(function (s) { return s.trim().length; }).length) : 0;
    var paras = trimmed ? trimmed.split(/\n+/).filter(function (p) { return p.trim().length; }).length : 0;
    return { words: words, chars: chars, charsSp: charsSp, sentences: sentences, paras: paras };
  }

  function fmtMin(words, wpm) {
    if (!words) return '0 دقيقة';
    var m = words / wpm;
    if (m < 1) return 'أقل من دقيقة';
    if (m < 60) return (Math.round(m * 10) / 10) + ' دقيقة';
    return Math.round(m / 6) / 10 + ' ساعة';
  }

  function render() {
    var s = stats(text.value);
    $('s-words').textContent = s.words.toLocaleString('ar-EG');
    $('s-chars').textContent = s.chars.toLocaleString('ar-EG');
    $('s-chars-sp').textContent = s.charsSp.toLocaleString('ar-EG');
    $('s-sent').textContent = s.sentences.toLocaleString('ar-EG');
    $('s-para').textContent = s.paras.toLocaleString('ar-EG');
    $('reading').innerHTML = 'وقت القراءة التقريبي: <b>' + fmtMin(s.words, 180) +
      '</b> · وقت الإلقاء: <b>' + fmtMin(s.words, 120) +
      '</b>. (القراءة 180 كلمة/دقيقة، والإلقاء 120 كلمة/دقيقة تقريبًا.)';
  }

  text.addEventListener('input', render);

  $('btn-clear').addEventListener('click', function () {
    text.value = '';
    render();
    text.focus();
  });

  $('btn-copy').addEventListener('click', function () {
    var s = stats(text.value);
    var line = 'كلمات: ' + s.words + ' · حروف بدون مسافات: ' + s.chars +
      ' · حروف مع المسافات: ' + s.charsSp + ' · جُمل: ' + s.sentences + ' · فقرات: ' + s.paras;
    var btn = this;
    function done() {
      btn.textContent = 'اتنسخت ✓';
      setTimeout(function () { btn.textContent = 'انسخ النتيجة'; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(line).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = line;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { }
      ta.remove();
    }
  });

  render();
})();
