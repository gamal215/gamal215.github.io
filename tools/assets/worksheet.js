/* مذكرة وورقة عمل للطباعة */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var TITLES = { worksheet: 'ورقة عمل', notes: 'مذكرة شرح', quiz: 'اختبار قصير' };

  function ar(n) {
    return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }

  function render() {
    var type = $('w-type').value;
    var title = $('w-title').value.trim() || TITLES[type];
    $('s-title').textContent = title;

    var subj = $('w-subject').value.trim();
    $('s-subject').textContent = subj;
    $('s-subject').style.display = subj ? '' : 'none';

    var teacher = $('w-teacher').value.trim();
    $('s-teacher').textContent = teacher ? 'إعداد: ' + teacher : '';
    $('s-teacher').style.display = teacher ? '' : 'none';

    $('s-student').style.display = $('w-student').checked ? '' : 'none';
    $('s-grade').style.display = $('w-grade').checked ? '' : 'none';

    var lines = parseInt($('w-lines').value, 10);
    $('w-lines-val').textContent = lines;

    var body = $('s-body');
    body.innerHTML = '';

    var rows = $('w-body').value.split('\n');
    var num = 0;
    rows.forEach(function (raw) {
      var line = raw.trim();
      if (!line) return;

      if (line.charAt(0) === '#') {
        var h = document.createElement('div');
        h.className = 'sub-h';
        h.textContent = line.replace(/^#+\s*/, '');
        body.appendChild(h);
        return;
      }

      num++;
      var q = document.createElement('div');
      q.className = 'q';
      var n = document.createElement('span');
      n.className = 'q-num';
      n.textContent = ar(num) + '.';
      var t = document.createElement('span');
      t.className = 'q-text';
      t.textContent = line;
      q.appendChild(n);
      q.appendChild(t);
      body.appendChild(q);

      if (lines > 0) {
        for (var i = 0; i < lines; i++) {
          var l = document.createElement('div');
          l.className = 'ans-line';
          body.appendChild(l);
        }
        var gap = document.createElement('div');
        gap.className = 'ans-gap';
        body.appendChild(gap);
      }
    });

    if (!num) {
      var empty = document.createElement('p');
      empty.style.color = '#888';
      empty.textContent = 'اكتب الأسئلة فوق وهتظهر هنا.';
      body.appendChild(empty);
    }
  }

  var t;
  function schedule() { clearTimeout(t); t = setTimeout(render, 140); }

  ['w-type', 'w-title', 'w-subject', 'w-teacher', 'w-body', 'w-lines', 'w-student', 'w-grade'].forEach(function (id) {
    $(id).addEventListener('input', schedule);
    $(id).addEventListener('change', schedule);
  });

  $('w-type').addEventListener('change', function () {
    var current = $('w-title').value.trim();
    var wasDefault = Object.keys(TITLES).some(function (k) { return TITLES[k] === current; });
    if (!current || wasDefault) $('w-title').value = TITLES[this.value];
    schedule();
  });

  $('w-print').addEventListener('click', function () {
    try { window.print(); }
    catch (e) { AD.showError($('w-msg'), 'المتصفح منع الطباعة. استخدم قائمة المتصفح ← طباعة.'); }
  });

  render();
})();
