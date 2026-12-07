/* دمج وتقسيم PDF */
(function () {
  'use strict';
  var libPromise = null;
  function loadLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    if (libPromise) return libPromise;
    libPromise = new Promise(function (resolve, reject) {
      var state = document.getElementById('lib-state');
      if (state) state.hidden = false;
      function done() { if (state) state.hidden = true; }
      var s = document.createElement('script');
      s.src = 'vendor/pdf-lib.min.js';
      s.onload = function () { done(); resolve(window.PDFLib); };
      s.onerror = function () {
        done();
        libPromise = null;
        reject(new Error('تعذّر تجهيز أداة PDF. اتأكد من الاتصال وجرّب تاني.'));
      };
      document.head.appendChild(s);
    });
    return libPromise;
  }
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- tabs ---------- */
  var tabMerge = $('tab-merge'), tabSplit = $('tab-split');
  var pMerge = $('p-merge'), pSplit = $('p-split');
  function selectTab(which) {
    var merge = which === 'merge';
    tabMerge.setAttribute('aria-selected', merge ? 'true' : 'false');
    tabSplit.setAttribute('aria-selected', merge ? 'false' : 'true');
    pMerge.hidden = !merge;
    pSplit.hidden = merge;
  }
  tabMerge.addEventListener('click', function () { selectTab('merge'); });
  tabSplit.addEventListener('click', function () { selectTab('split'); });

  /* ---------- shared ---------- */
  function loadPdf(bytes) {
    return loadLib().then(function (lib) {
      return lib.PDFDocument.load(bytes);
    }).catch(function (err) {
      var m = String(err && err.message || err);
      if (/encrypt/i.test(m)) throw new Error('الملف محمي بكلمة سر. شيل الحماية الأول وبعدها جرّب تاني.');
      if (/not a pdf|parse|header/i.test(m)) throw new Error('ده مش ملف PDF سليم. اتأكد من الملف وجرّب تاني.');
      throw new Error('تعذّر فتح الملف: ' + m);
    });
  }

  function saveBytes(doc) {
    return doc.save({ useObjectStreams: true });
  }

  var pending = { blob: null, name: '' };
  function showResult(area, textEl, text, blob, name) {
    pending.blob = blob; pending.name = name;
    textEl.textContent = text;
    area.hidden = false;
  }
  $('dl-merge').addEventListener('click', function () {
    if (pending.blob) AD.download(pending.blob, pending.name);
  });
  $('dl-split').addEventListener('click', function () {
    if (pending.blob) AD.download(pending.blob, pending.name);
  });

  /* ---------- merge ---------- */
  var mergeFiles = [];
  var listMerge = $('list-merge'), btnMerge = $('btn-merge'), clearMerge = $('clear-merge');
  var msgMerge = $('msg-merge'), resMerge = $('res-merge'), resMergeText = $('res-merge-text');

  function renderMerge() {
    listMerge.innerHTML = '';
    mergeFiles.forEach(function (item, i) {
      var li = document.createElement('li');
      var n = document.createElement('span');
      n.className = 'name';
      n.textContent = item.file.name;
      var meta = document.createElement('span');
      meta.className = 'meta';
      meta.textContent = item.pages + ' صفحة · ' + AD.fmtSize(item.bytes.byteLength);
      var box = document.createElement('span');
      box.className = 'fmeta';
      box.appendChild(n);
      box.appendChild(meta);
      li.appendChild(box);

      var up = document.createElement('button');
      up.className = 'iconbtn'; up.type = 'button'; up.title = 'لفوق'; up.textContent = '↑';
      up.disabled = i === 0;
      up.addEventListener('click', function () {
        var t = mergeFiles[i - 1]; mergeFiles[i - 1] = mergeFiles[i]; mergeFiles[i] = t; renderMerge();
      });

      var down = document.createElement('button');
      down.className = 'iconbtn'; down.type = 'button'; down.title = 'لتحت'; down.textContent = '↓';
      down.disabled = i === mergeFiles.length - 1;
      down.addEventListener('click', function () {
        var t = mergeFiles[i + 1]; mergeFiles[i + 1] = mergeFiles[i]; mergeFiles[i] = t; renderMerge();
      });

      var rm = document.createElement('button');
      rm.className = 'iconbtn'; rm.type = 'button'; rm.title = 'شيل الملف'; rm.textContent = '×';
      rm.addEventListener('click', function () {
        mergeFiles.splice(i, 1); renderMerge();
      });

      li.appendChild(up); li.appendChild(down); li.appendChild(rm);
      listMerge.appendChild(li);
    });
    listMerge.hidden = mergeFiles.length === 0;
    clearMerge.hidden = mergeFiles.length === 0;
    btnMerge.disabled = mergeFiles.length < 2;
    resMerge.hidden = true;
    AD.showError(msgMerge, '');
  }

  AD.wireDrop($('drop-merge'), $('in-merge'), async function (files) {
    AD.showError(msgMerge, '');
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') {
        AD.showError(msgMerge, '«' + f.name + '» مش ملف PDF.');
        continue;
      }
      try {
        var bytes = new Uint8Array(await AD.readArrayBuffer(f));
        var doc = await loadPdf(bytes);
        mergeFiles.push({ file: f, bytes: bytes, pages: doc.getPageCount() });
      } catch (e) {
        AD.showError(msgMerge, '«' + f.name + '»: ' + e.message);
      }
    }
    renderMerge();
  });

  clearMerge.addEventListener('click', function () { mergeFiles = []; renderMerge(); });

  btnMerge.addEventListener('click', async function () {
    if (mergeFiles.length < 2) return;
    AD.setBusy(btnMerge, true, 'بندمج…');
    AD.showError(msgMerge, '');
    try {
      var lib = await loadLib();
      var out = await lib.PDFDocument.create();
      for (var i = 0; i < mergeFiles.length; i++) {
        var src = await loadPdf(mergeFiles[i].bytes);
        var pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach(function (p) { out.addPage(p); });
      }
      var bytes = await saveBytes(out);
      var blob = new Blob([bytes], { type: 'application/pdf' });
      var name = AD.safeName('مدموج ' + new Date().toLocaleDateString('ar-EG'), 'مدموج') + '.pdf';
      showResult(resMerge, resMergeText,
        AD.count(out.getPageCount(), 'صفحة واحدة', 'صفحتين', 'صفحات') + '، ' + AD.fmtSize(blob.size) + '.', blob, name);
    } catch (e) {
      AD.showError(msgMerge, e.message || 'حصلت مشكلة أثناء الدمج.');
    } finally {
      AD.setBusy(btnMerge, false);
    }
  });

  /* ---------- split ---------- */
  var splitFile = null, splitBytes = null, splitPages = 0;
  var msgSplit = $('msg-split'), splitOpts = $('split-opts'), splitInfo = $('split-info');
  var modeSel = $('split-mode'), fldRanges = $('fld-ranges'), fldChunks = $('fld-chunks');
  var btnSplit = $('btn-split'), resSplit = $('res-split'), resSplitText = $('res-split-text');

  AD.wireDrop($('drop-split'), $('in-split'), async function (files) {
    var f = files[0];
    AD.showError(msgSplit, '');
    splitOpts.hidden = true;
    resSplit.hidden = true;
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') {
      AD.showError(msgSplit, 'اختار ملف PDF.');
      return;
    }
    try {
      splitBytes = new Uint8Array(await AD.readArrayBuffer(f));
      var doc = await loadPdf(splitBytes);
      splitPages = doc.getPageCount();
      splitFile = f;
      splitInfo.textContent = f.name + ' — ' + splitPages + ' صفحة، ' + AD.fmtSize(splitBytes.byteLength) + '.';
      splitOpts.hidden = false;
    } catch (e) {
      AD.showError(msgSplit, e.message);
    }
  });

  modeSel.addEventListener('change', function () {
    fldRanges.hidden = modeSel.value !== 'ranges';
    fldChunks.hidden = modeSel.value !== 'chunks';
    resSplit.hidden = true;
  });

  function parseRanges(text, total) {
    var parts = String(text).split(/[,،\s]+/).filter(Boolean);
    if (!parts.length) throw new Error('اكتب مدى صفحات، مثال: 1-3, 5');
    var out = [];
    parts.forEach(function (p) {
      var m = p.match(/^(\d+)\s*[-–]\s*(\d+)$/);
      if (m) {
        var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
        if (a > b) { var t = a; a = b; b = t; }
        if (a < 1 || b > total) throw new Error('المدى ' + p + ' برّه عدد الصفحات (' + total + ').');
        var arr = [];
        for (var i = a; i <= b; i++) arr.push(i - 1);
        out.push(arr);
      } else if (/^\d+$/.test(p)) {
        var n = parseInt(p, 10);
        if (n < 1 || n > total) throw new Error('الصفحة ' + n + ' مش موجودة، الملف فيه ' + total + ' صفحة.');
        out.push([n - 1]);
      } else {
        throw new Error('مش فاهم «' + p + '». اكتب زي كده: 1-3, 5, 8-10');
      }
    });
    return out;
  }

  btnSplit.addEventListener('click', async function () {
    if (!splitBytes) return;
    AD.setBusy(btnSplit, true, 'بنقسّم…');
    AD.showError(msgSplit, '');
    resSplit.hidden = true;
    try {
      var groups = [];
      var mode = modeSel.value;
      if (mode === 'each') {
        for (var i = 0; i < splitPages; i++) groups.push([i]);
      } else if (mode === 'ranges') {
        groups = parseRanges($('split-ranges').value, splitPages);
      } else {
        var n = parseInt($('split-chunk').value, 10);
        if (!n || n < 1) throw new Error('اكتب عدد صفحات صحيح.');
        for (var s = 0; s < splitPages; s += n) {
          var g = [];
          for (var j = s; j < Math.min(s + n, splitPages); j++) g.push(j);
          groups.push(g);
        }
      }

      var base = AD.safeName((splitFile.name || 'ملف').replace(/\.pdf$/i, ''), 'ملف');

      if (groups.length === 1) {
        var one = await (await loadLib()).PDFDocument.create();
        var src1 = await loadPdf(splitBytes);
        var pp = await one.copyPages(src1, groups[0]);
        pp.forEach(function (p) { one.addPage(p); });
        var b1 = await saveBytes(one);
        var blob1 = new Blob([b1], { type: 'application/pdf' });
        showResult(resSplit, resSplitText,
          'ملف واحد فيه ' + AD.count(groups[0].length, 'صفحة واحدة', 'صفحتين', 'صفحات') + '، ' + AD.fmtSize(blob1.size) + '.',
          blob1, base + ' - صفحات.pdf');
      } else {
        var entries = [];
        for (var k = 0; k < groups.length; k++) {
          var doc2 = await (await loadLib()).PDFDocument.create();
          var src2 = await loadPdf(splitBytes);
          var pgs = await doc2.copyPages(src2, groups[k]);
          pgs.forEach(function (p) { doc2.addPage(p); });
          var bytes2 = await saveBytes(doc2);
          var label = groups[k].length === 1
            ? 'صفحة ' + (groups[k][0] + 1)
            : 'صفحات ' + (groups[k][0] + 1) + '-' + (groups[k][groups[k].length - 1] + 1);
          entries.push({ name: base + ' - ' + label + '.pdf', data: new Uint8Array(bytes2) });
        }
        var zipBytes = fflate.zipSync(entries.reduce(function (o, e) { o[e.name] = e.data; return o; }, {}), { level: 6 });
        var zipBlob = new Blob([zipBytes], { type: 'application/zip' });
        showResult(resSplit, resSplitText,
          AD.count(entries.length, 'ملف واحد', 'ملفين', 'ملفات') + ' في أرشيف واحد، ' + AD.fmtSize(zipBlob.size) + '.',
          zipBlob, base + ' - مقسّم.zip');
      }
    } catch (e) {
      AD.showError(msgSplit, e.message || 'حصلت مشكلة أثناء التقسيم.');
    } finally {
      AD.setBusy(btnSplit, false);
    }
  });
})();
