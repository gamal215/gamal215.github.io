/* تحويل نص لصورة */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ctx = cv.getContext('2d');

  var PRESETS = {
    teal:   { from: '#0f5c55', to: '#0b4a44', ink: '#f7f3e8' },
    cream:  { from: '#faf7f0', to: '#f1ead9', ink: '#1d2a2a' },
    night:  { from: '#12263a', to: '#1d3b52', ink: '#eaf1f6' },
    sunset: { from: '#8a3b1f', to: '#0f5c55', ink: '#fff8ef' },
    sand:   { from: '#efe6d2', to: '#e0d2b2', ink: '#2a2620' }
  };

  function wrap(text, maxWidth) {
    var words = text.replace(/\s+/g, ' ').trim().split(' ');
    var lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function draw() {
    var text = $('ctext').value.trim() || ' ';
    var preset = PRESETS[$('bg').value] || PRESETS.teal;
    var dims = $('size').value.split('x');
    var W = parseInt(dims[0], 10), H = parseInt(dims[1], 10);
    cv.width = W; cv.height = H;

    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, preset.from);
    g.addColorStop(1, preset.to);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var base = parseInt($('fs').value, 10) * (W / 1080);
    var maxWidth = W * 0.82;
    var size = base, lines;

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (var guard = 0; guard < 40; guard++) {
      ctx.font = '700 ' + size + 'px "Noto Naskh Arabic","Amiri",Tahoma,serif';
      lines = wrap(text, maxWidth);
      var lineHeight = size * 1.62;
      if (lines.length * lineHeight <= H * 0.70 || size <= 20) break;
      size -= Math.max(2, Math.round(size * 0.06));
    }

    var lineHeight = size * 1.62;
    var blockH = lines.length * lineHeight;
    var startY = (H - blockH) / 2 + lineHeight / 2;

    ctx.fillStyle = preset.ink;
    lines.forEach(function (ln, i) {
      ctx.fillText(ln, W / 2, startY + i * lineHeight);
    });

    /* التوقيع */
    var wm = Math.max(18, Math.round(W * 0.026));
    ctx.font = '400 ' + wm + 'px "Noto Naskh Arabic",Tahoma,serif';
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = preset.ink;
    ctx.fillText('© جمال أيمن', W / 2, H - Math.round(H * 0.055));
    ctx.globalAlpha = 1;

    $('fs-val').textContent = $('fs').value;
  }

  var t;
  function schedule() { clearTimeout(t); t = setTimeout(draw, 120); }

  ['ctext', 'bg', 'size'].forEach(function (id) {
    $(id).addEventListener('input', schedule);
    $(id).addEventListener('change', schedule);
  });
  $('fs').addEventListener('input', schedule);

  $('btn-dl').addEventListener('click', function () {
    var btn = this;
    AD.setBusy(btn, true, 'بنحضّر…');
    cv.toBlob(function (blob) {
      AD.setBusy(btn, false);
      if (!blob) { AD.showError($('cmsg'), 'تعذّر تجهيز الصورة. جرّب تقصّر النص شوية.'); return; }
      var d = new Date();
      var stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      AD.download(blob, 'كارت - ' + stamp + '.png');
    }, 'image/png');
  });

  draw();
})();
