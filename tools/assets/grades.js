/* تقسيم كشوف الدرجات */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var rows = [];            /* array of arrays */
  var header = [];
  var fileName = '';
  var msg = $('msg-sheet'), opts = $('sheet-opts'), info = $('sheet-info');
  var modeSel = $('split-mode'), fldCol = $('fld-col'), fldRows = $('fld-rows');
  var colSel = $('col-select'), rowsInput = $('rows-count');
  var btnSplit = $('btn-split'), resSheet = $('res-sheet'), resHead = $('res-head'), resText = $('res-text');
  var pendingZip = null;

  function cleanRows(aoa) {
    var out = [];
    aoa.forEach(function (r) {
      if (!r) return;
      var any = r.some(function (c) { return String(c == null ? '' : c).trim() !== ''; });
      if (any) out.push(r.map(function (c) { return c == null ? '' : c; }));
    });
    return out;
  }

  function renderPreview() {
    var box = $('preview-box'), table = $('preview');
    var body = header.length ? rows.slice(1) : rows.slice();
    var take = body.slice(0, 6);
    if (!take.length) { box.hidden = true; return; }
    table.innerHTML = '';
    var thead = document.createElement('thead');
    var trh = document.createElement('tr');
    (header.length ? header : take[0]).forEach(function (h) {
      var th = document.createElement('th');
      th.textContent = String(h).slice(0, 30);
      trh.appendChild(th);
    });
    thead.appendChild(trh);
    table.appendChild(thead);
    var tbody = document.createElement('tbody');
    take.forEach(function (r) {
      var tr = document.createElement('tr');
      r.forEach(function (c) {
        var td = document.createElement('td');
        td.textContent = String(c).slice(0, 40);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    box.hidden = false;
  }

  AD.wireDrop($('drop-sheet'), $('in-sheet'), function (files) {
    var f = files[0];
    AD.showError(msg, '');
    opts.hidden = true;
    resSheet.hidden = true;
    fileName = f.name;
    AD.readArrayBuffer(f).then(function (ab) {
      var bytes = new Uint8Array(ab);
      var wb;
      if (/\.csv$/i.test(f.name)) {
        /* CSV: نقراه كنص عشان ما يحوّلش "3/1" لتاريخ */
        var text;
        try {
          text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        } catch (e) {
          try { text = new TextDecoder('windows-1256').decode(bytes); }
          catch (e2) { text = new TextDecoder('utf-8').decode(bytes); }
        }
        wb = XLSX.read(text.replace(/^\uFEFF/, ''), { type: 'string', raw: true });
      } else {
        wb = XLSX.read(bytes, { type: 'array', cellDates: true });
      }
      var sheet = wb.Sheets[wb.SheetNames[0]];
      var aoa = cleanRows(XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' }));
      if (aoa.length < 2) throw new Error('الكشف فاضي أو فيه سطر واحد بس.');
      rows = aoa;

      var useHeader = $('has-header').checked;
      header = useHeader ? rows[0] : [];
      var dataRows = useHeader ? rows.slice(1) : rows;
      if (!dataRows.length) throw new Error('مفيش صفوف بيانات بعد العناوين.');

      info.textContent = '';
      var fname = document.createElement('bdi');
      fname.textContent = f.name;
      info.appendChild(fname);
      info.appendChild(document.createTextNode(' · ' + dataRows.length + ' صف · ' + rows[0].length + ' أعمدة'));

      /* عمود التقسيم */
      colSel.innerHTML = '';
      var width = Math.max.apply(null, rows.map(function (r) { return r.length; }));
      for (var c = 0; c < width; c++) {
        var o = document.createElement('option');
        o.value = String(c);
        o.textContent = (useHeader && header[c] ? String(header[c]) : 'عمود ' + (c + 1));
        colSel.appendChild(o);
      }
      /* اقترح عمود اسمه فيه فصل/مجموعة/صف */
      for (var i = 0; i < colSel.options.length; i++) {
        if (/فصل|مجموع|صف|شعبة|قاعة/i.test(colSel.options[i].textContent)) { colSel.selectedIndex = i; break; }
      }

      renderPreview();
      opts.hidden = false;
    }).catch(function (e) {
      AD.showError(msg, 'تعذّر قراءة الكشف: ' + (e.message || ''));
    });
  });

  modeSel.addEventListener('change', function () {
    fldCol.hidden = modeSel.value !== 'column';
    fldRows.hidden = modeSel.value !== 'rows';
    resSheet.hidden = true;
  });
  $('has-header').addEventListener('change', function () {
    header = this.checked ? rows[0] : [];
    renderPreview();
  });

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function toCsv(aoa) {
    var text = aoa.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
    return new Uint8Array(new TextEncoder().encode('\uFEFF' + text + '\r\n'));
  }

  function toXlsx(aoa) {
    var ws = XLSX.utils.aoa_to_sheet(aoa);
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'الكشف');
    var out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
    return new Uint8Array(out);
  }

  btnSplit.addEventListener('click', function () {
    AD.showError(msg, '');
    resSheet.hidden = true;
    var useHeader = $('has-header').checked;
    var dataRows = useHeader ? rows.slice(1) : rows.slice();
    if (!dataRows.length) { AD.showError(msg, 'مفيش صفوف بيانات.'); return; }

    var format = $('out-format').value;
    var ext = format === 'xlsx' ? 'xlsx' : 'csv';
    var encode = format === 'xlsx' ? toXlsx : toCsv;
    var base = AD.safeName(fileName.replace(/\.[^.]+$/, ''), 'كشف');

    var groups = [];
    if (modeSel.value === 'column') {
      var col = parseInt(colSel.value, 10);
      var map = new Map();
      dataRows.forEach(function (r) {
        var key = String(r[col] == null ? '' : r[col]).trim();
        if (!key) key = 'بدون قيمة';
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(r);
      });
      map.forEach(function (list, key) { groups.push({ name: key, rows: list }); });
      groups.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); });
    } else {
      var n = parseInt(rowsInput.value, 10);
      if (!n || n < 1) { AD.showError(msg, 'اكتب عدد صفوف صحيح.'); return; }
      var idx = 1;
      for (var s = 0; s < dataRows.length; s += n) {
        var chunk = dataRows.slice(s, s + n);
        groups.push({ name: 'جزء ' + idx, rows: chunk });
        idx++;
      }
    }

    if (!groups.length) { AD.showError(msg, 'مفيش حاجة تتقسّم.'); return; }

    AD.setBusy(btnSplit, true, 'بنقسّم…');
    var entries = [];
    groups.forEach(function (g) {
      var aoa = header.length ? [header].concat(g.rows) : g.rows.slice();
      entries.push({
        name: base + ' - ' + AD.safeName(g.name, 'بدون قيمة') + '.' + ext,
        data: encode(aoa)
      });
    });

    try {
      pendingZip = entries;
      resHead.textContent = 'طلعنا ' + AD.count(entries.length, 'ملف واحد', 'ملفين', 'ملفات') + '.';
      resText.textContent = modeSel.value === 'column'
        ? 'كل قيمة في العمود «' + (colSel.options[colSel.selectedIndex] || {}).textContent + '» ليها ملف لوحده، ومجموعين كلهم في ZIP.'
        : 'كل ' + rowsInput.value + ' صف في ملف لوحده، ومجموعين في ZIP.';
      resSheet.hidden = false;
    } catch (e) {
      AD.showError(msg, e.message || 'حصلت مشكلة.');
    } finally {
      AD.setBusy(btnSplit, false);
    }
  });

  $('dl-sheet').addEventListener('click', function () {
    if (!pendingZip || !pendingZip.length) return;
    AD.zipAndDownload(pendingZip, AD.safeName(fileName.replace(/\.[^.]+$/, ''), 'كشف') + ' - مقسّم.zip');
  });
})();
