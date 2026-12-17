/* أدوات جمال — بحث في الأدوات بتطبيع عربي */
(function () {
  'use strict';

  var input = document.getElementById('q');
  var out = document.getElementById('sres');
  if (!input || !out) return;

  var AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DF]/g;

  function norm(s) {
    s = String(s || '').toLowerCase();
    s = s.replace(DIAC, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671\u0672\u0673]/g, '\u0627'); /* أ إ آ ← ا */
    s = s.replace(/\u0649/g, '\u064A');   /* ى ← ي */
    s = s.replace(/\u0629/g, '\u0647');   /* ة ← ه */
    s = s.replace(/[\u0624]/g, '\u0648'); /* ؤ ← و */
    s = s.replace(/[\u0626\u06CC]/g, '\u064A'); /* ئ ← ي */
    s = s.replace(/\u0621/g, '');         /* ء */
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return AR.indexOf(d); });
    s = s.replace(/[^\u0600-\u06FF0-9a-z]+/g, ' ');
    return s.replace(/^\s+|\s+$/g, '');
  }

  var cards = [].slice.call(document.querySelectorAll('.card'));
  cards.forEach(function (c) {
    var h = c.querySelector('h3');
    var p = c.querySelector('p');
    var a = c.querySelector('a.go');
    c._hay = norm((h ? h.textContent : '') + ' ' + (p ? p.textContent : '') + ' ' +
                  (c.getAttribute('data-kw') || '') + ' ' + (a ? a.getAttribute('href') : ''));
  });

  var secs = [].slice.call(document.querySelectorAll('h2.sec'));

  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); });
  }

  function apply() {
    var q = norm(input.value);
    var words = q ? q.split(' ') : [];
    var shown = 0;

    cards.forEach(function (c) {
      var ok = true;
      for (var i = 0; i < words.length; i++) {
        if (c._hay.indexOf(words[i]) === -1) { ok = false; break; }
      }
      c.hidden = !ok;
      if (ok) shown++;
    });

    secs.forEach(function (h) {
      var ul = h.nextElementSibling;
      if (!ul || ul.tagName !== 'UL') return;
      var any = [].slice.call(ul.children).some(function (li) { return !li.hidden; });
      h.hidden = !any;
      ul.hidden = !any;
    });

    if (!words.length) {
      out.hidden = true;
      out.textContent = '';
      return;
    }
    out.hidden = false;
    if (shown === 0) {
      out.innerHTML = 'مفيش أداة بالاسم ده. جرّب كلمة تانية، زي «شهادة» أو «صور» أو «إعراب».';
    } else {
      out.innerHTML = '<b>' + ar(shown) + '</b> ' + (shown === 1 ? 'أداة' : (shown === 2 ? 'أداتين' : 'أدوات')) +
        ' فيها «' + input.value.replace(/[<>&]/g, '') + '»';
    }
  }

  input.addEventListener('input', apply);
  input.addEventListener('search', apply);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { input.value = ''; apply(); }
  });
  document.getElementById('search-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var first = cards.filter(function (c) { return !c.hidden; })[0];
    var a = first && first.querySelector('a.go');
    if (a) window.location.href = a.getAttribute('href');
  });
  apply();
})();
