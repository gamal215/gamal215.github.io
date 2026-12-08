/* أدوات جمال — مساعدات مشتركة */
(function () {
  'use strict';

  var AD = {};

  AD.fmtSize = function (bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return bytes + ' بايت';
    var kb = bytes / 1024;
    if (kb < 1024) return (kb < 10 ? kb.toFixed(1) : Math.round(kb)) + ' ك.ب';
    var mb = kb / 1024;
    return (mb < 10 ? mb.toFixed(1) : Math.round(mb)) + ' م.ب';
  };

  /* الأحجام بأرقام عربية-هندية زي باقي الموقع */
  (function () {
    var base = AD.fmtSize;
    AD.fmtSize = function (b) {
      return String(base(b)).replace(/[0-9]/g, function (d) {
        return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(+d);
      });
    };
  })();

  AD.safeName = function (name, fallback) {
    var s = String(name || '')
      .replace(/[\\/:*?"<>|\r\n\t]+/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
    if (!s) s = fallback || 'ملف';
    return s.slice(0, 90);
  };

  AD.download = function (blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      a.remove();
    }, 6000);
  };

  /* entries: [{name, data: Uint8Array}] */
  AD.zipAndDownload = function (entries, zipName) {
    var obj = {};
    var used = {};
    entries.forEach(function (e, i) {
      var n = e.name;
      if (used[n]) { used[n]++; n = n.replace(/(\.[^.]+)$/, '-' + used[n] + '$1'); }
      else used[n] = 1;
      obj[n] = e.data;
    });
    var out = fflate.zipSync(obj, { level: 6 });
    AD.download(new Blob([out], { type: 'application/zip' }), zipName);
    return out.length;
  };

  /* تحميل مكتبة عند الحاجة فقط */
  AD._scripts = {};
  AD.loadScript = function (src) {
    if (AD._scripts[src]) return AD._scripts[src];
    AD._scripts[src] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () {
        delete AD._scripts[src];
        reject(new Error('تعذّر تجهيز الأداة. اتأكد من الاتصال وجرّب تاني.'));
      };
      document.head.appendChild(s);
    });
    return AD._scripts[src];
  };

  AD.readArrayBuffer = function (file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(r.result); };
      r.onerror = function () { reject(new Error('تعذّر قراءة الملف')); };
      r.readAsArrayBuffer(file);
    });
  };

  /* جمع عربي مبسّط: ١ / ٢ / ٣+ */
  AD.count = function (n, one, two, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    /* أرقام عربية-هندية زي باقي الموقع */
    var ar = String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); });
    return ar + ' ' + many;
  };

  AD.setBusy = function (btn, busy, busyLabel) {
    if (!btn) return;
    if (busy) {
      btn.dataset.label = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="spin"></span> ' + (busyLabel || 'لحظة…');
    } else {
      btn.disabled = false;
      if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
    }
  };

  AD.showError = function (el, text) {
    if (!el) return;
    el.textContent = text || '';
    el.hidden = !text;
  };

  /* drop zone wiring: onFiles(filesArray) */
  AD.wireDrop = function (zone, input, onFiles) {
    function handle(list) {
      var files = Array.prototype.slice.call(list || []);
      if (files.length) onFiles(files);
    }
    zone.addEventListener('click', function (e) {
      if (e.target === input) return;
      input.click();
    });
    zone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
    });
    input.addEventListener('change', function () {
      handle(input.files);
      input.value = '';
    });
    ['dragenter', 'dragover'].forEach(function (ev) {
      zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.remove('over'); });
    });
    zone.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files) handle(e.dataTransfer.files);
    });
  };

  window.AD = AD;

  document.addEventListener('DOMContentLoaded', function () {
    var y = document.querySelectorAll('[data-year]');
    for (var i = 0; i < y.length; i++) y[i].textContent = new Date().getFullYear();
  });
})();

/* توقيع جمال: كتابة اسمه على أي صفحة بتطلّع توقيع صغير وبيختفي */
(function () {
  'use strict';
  var CODES = ['\u062c\u0645\u0627\u0644', 'gamal']; /* جمال */
  var buf = '';
  var lastShown = 0;

  function isField(el) {
    if (!el || !el.tagName) return false;
    var t = el.tagName;
    return t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || el.isContentEditable === true;
  }

  function reveal() {
    var now = Date.now();
    if (now - lastShown < 5000) return;
    lastShown = now;
    var d = document.createElement('div');
    d.className = 'ad-sign';
    d.setAttribute('aria-hidden', 'true');
    var b = document.createElement('b');
    b.textContent = '\u062c\u0645\u0627\u0644 \u0623\u064a\u0645\u0646';
    var s = document.createElement('span');
    s.textContent = '\u00a9 ' + new Date().getFullYear();
    d.appendChild(b);
    d.appendChild(s);
    document.body.appendChild(d);
    requestAnimationFrame(function () { d.classList.add('on'); });
    setTimeout(function () { d.classList.remove('on'); }, 2400);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3200);
  }

  document.addEventListener('keydown', function (e) {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (isField(e.target)) return;
    if (!e.key || e.key.length !== 1) return;
    buf = (buf + e.key).slice(-10);
    for (var i = 0; i < CODES.length; i++) {
      var c = CODES[i];
      if (buf.slice(-c.length) === c) { buf = ''; reveal(); return; }
    }
  });
})();
