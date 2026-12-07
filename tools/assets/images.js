/* ضغط الصور */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var items = [];
  var listImg = $('list-img'), btnImg = $('btn-img'), clearImg = $('clear-img');
  var msgImg = $('msg-img'), resImg = $('res-img'), resImgText = $('res-img-text'), resImgHead = $('res-img-head');
  var q = $('opt-q'), qVal = $('q-val');

  q.addEventListener('input', function () { qVal.textContent = q.value + '%'; });

  function renderList() {
    listImg.innerHTML = '';
    items.forEach(function (it, i) {
      var li = document.createElement('li');

      var thumb = document.createElement('img');
      thumb.src = it.thumb;
      thumb.alt = '';
      thumb.style.cssText = 'width:40px;height:40px;object-fit:cover;border-radius:7px;flex:none;border:1px solid var(--line)';

      var n = document.createElement('span');
      n.className = 'name';
      n.textContent = it.file.name;

      var meta = document.createElement('span');
      meta.className = 'meta';
      if (it.outBlob) {
        var saved = Math.round((1 - it.outBlob.size / it.file.size) * 100);
        meta.textContent = AD.fmtSize(it.file.size) + ' ← ' + AD.fmtSize(it.outBlob.size) +
          (saved > 0 ? ' · وفّرت ' + saved + '%' : ' · زي ما هو');
      } else {
        meta.textContent = AD.fmtSize(it.file.size);
      }

      li.appendChild(thumb);
      var box = document.createElement('span');
      box.className = 'fmeta';
      box.appendChild(n);
      box.appendChild(meta);
      li.appendChild(box);

      if (it.outBlob) {
        var dl = document.createElement('button');
        dl.className = 'iconbtn'; dl.type = 'button'; dl.title = 'تنزيل'; dl.textContent = '↓';
        dl.addEventListener('click', function () { AD.download(it.outBlob, it.outName); });
        li.appendChild(dl);
      } else {
        var rm = document.createElement('button');
        rm.className = 'iconbtn'; rm.type = 'button'; rm.title = 'شيل'; rm.textContent = '×';
        rm.addEventListener('click', function () {
          URL.revokeObjectURL(it.thumb);
          items.splice(i, 1);
          renderList();
        });
        li.appendChild(rm);
      }
      listImg.appendChild(li);
    });
    listImg.hidden = items.length === 0;
    clearImg.hidden = items.length === 0;
    btnImg.disabled = items.length === 0;
  }

  AD.wireDrop($('drop-img'), $('in-img'), function (files) {
    AD.showError(msgImg, '');
    resImg.hidden = true;
    var bad = [];
    files.forEach(function (f) {
      if (/heic|heif/i.test(f.type) || /\.hei[cf]$/i.test(f.name)) { bad.push(f.name); return; }
      if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)) { bad.push(f.name); return; }
      items.push({ file: f, thumb: URL.createObjectURL(f), outBlob: null, outName: '', outBytes: null });
    });
    if (bad.length) AD.showError(msgImg, 'مش هقدر أفتح: ' + bad.join('، ') + '. (صور HEIC لازم تتحول لـJPG الأول من إعدادات الآيفون.)');
    renderList();
  });

  clearImg.addEventListener('click', function () {
    items.forEach(function (it) { URL.revokeObjectURL(it.thumb); });
    items = [];
    resImg.hidden = true;
    renderList();
  });

  function toBitmap(file) {
    if (window.createImageBitmap) {
      return createImageBitmap(file, { imageOrientation: 'from-image' })
        .catch(function () { return createImageBitmap(file); })
        .catch(function () { return viaImg(file); });
    }
    return viaImg(file);
  }

  function viaImg(file) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('مش قادر أفتح الصورة')); };
      img.src = url;
    });
  }

  function compressOne(it, maxSide, quality, type) {
    return toBitmap(it.file).then(function (bmp) {
      var w = bmp.width, h = bmp.height;
      var scale = 1;
      if (maxSide && Math.max(w, h) > maxSide) scale = maxSide / Math.max(w, h);
      var cw = Math.max(1, Math.round(w * scale));
      var ch = Math.max(1, Math.round(h * scale));

      var canvas = document.createElement('canvas');
      canvas.width = cw; canvas.height = ch;
      var ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      if (type === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch); }
      ctx.drawImage(bmp, 0, 0, cw, ch);
      if (bmp.close) bmp.close();

      return new Promise(function (resolve) {
        canvas.toBlob(function (blob) {
          resolve({ blob: blob, w: cw, h: ch, ow: w, oh: h });
        }, type, quality);
      });
    }).then(function (r) {
      if (!r.blob) throw new Error('المتصفح مش قادر يحوّل الصورة');
      var ext = type === 'image/webp' ? 'webp' : 'jpg';

      if (r.blob.size >= it.file.size && r.w === r.ow && r.h === r.oh) {
        it.outBlob = it.file;
        it.outName = it.file.name;
        it.outBytes = null;
        return;
      }
      var base = it.file.name.replace(/\.[^.]+$/, '');
      it.outBlob = r.blob;
      it.outName = AD.safeName(base, 'صورة') + '-مضغوط.' + ext;
      return r.blob.arrayBuffer().then(function (ab) { it.outBytes = new Uint8Array(ab); });
    });
  }

  btnImg.addEventListener('click', async function () {
    var maxSide = parseInt($('opt-size').value, 10);
    var quality = parseInt(q.value, 10) / 100;
    var type = $('opt-type').value;
    AD.setBusy(btnImg, true, 'بنضغط…');
    AD.showError(msgImg, '');
    resImg.hidden = true;

    var before = 0, after = 0, done = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      try {
        await compressOne(it, maxSide, quality, type);
        done++;
        before += it.file.size;
        after += it.outBlob.size;
      } catch (e) {
        AD.showError(msgImg, '«' + it.file.name + '»: ' + (e.message || 'حصلت مشكلة'));
      }
    }
    renderList();

    if (done) {
      var saved = before > 0 ? Math.round((1 - after / before) * 100) : 0;
      resImgHead.textContent = 'خلصنا ' + AD.count(done, 'صورة واحدة', 'صورتين', 'صور') + '.';
      resImgText.textContent = 'قبل: ' + AD.fmtSize(before) + '، بعد: ' + AD.fmtSize(after) +
        (saved > 0 ? ' (وفّرت ' + saved + '%)' : '') + '. نزّل كل صورة من الجمب، أو نزّلهم كلهم مرة واحدة.';
      resImg.hidden = false;
    }
    AD.setBusy(btnImg, false);
  });

  $('dl-img-all').addEventListener('click', function () {
    var ready = items.filter(function (i) { return i.outBlob; });
    if (!ready.length) return;
    Promise.all(ready.map(function (it) {
      if (it.outBytes) return Promise.resolve({ name: it.outName, data: it.outBytes });
      return it.outBlob.arrayBuffer().then(function (ab) {
        return { name: it.outName, data: new Uint8Array(ab) };
      });
    })).then(function (list) {
      AD.zipAndDownload(list, 'صور مضغوطة.zip');
    });
  });
})();
