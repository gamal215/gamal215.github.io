/* كود وأمان — site scripts. No libraries, no network calls. */
(function(){
  'use strict';
  var KEY = 'kod.progress.v1';
  var LANGDISMISS = 'kod.langdismiss.v1';

  function load(){
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch(e){ return {}; }
  }
  function save(o){
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch(e){}
  }
  function mark(id, on){
    var o = load();
    if (on) { o[id] = 1; } else { delete o[id]; }
    save(o);
    paint();
  }
  function isDone(id){ return !!load()[id]; }

  /* ---- progress bars + lesson ticks + home "continue" ---- */
  function paint(){
    var o = load();
    var total = 0, done = 0;
    document.querySelectorAll('[data-lesson]').forEach(function(el){
      var id = el.getAttribute('data-lesson');
      var isReady = el.getAttribute('data-ready') !== '0';
      if (isReady) total++;
      var on = !!o[id];
      if (on && isReady) done++;
      el.classList.toggle('done', on);
      var badge = isReady ? el.querySelector('[data-state]') : null;
      if (badge) {
        badge.textContent = on ? badge.getAttribute('data-done-label') : badge.getAttribute('data-todo-label');
        badge.className = 'badge ' + (on ? 'done' : (badge.getAttribute('data-todo-class') || 'soon'));
      }
    });

    document.querySelectorAll('[data-levelbar]').forEach(function(bar){
      var level = bar.getAttribute('data-levelbar');
      var items = document.querySelectorAll('[data-lesson][data-level="' + level + '"][data-ready="1"]');
      var t = items.length, d = 0;
      items.forEach(function(el){ if (o[el.getAttribute('data-lesson')]) d++; });
      var fill = bar.querySelector('.bar-fill');
      var label = bar.querySelector('[data-count]');
      if (fill) fill.style.width = (t ? Math.round(d * 100 / t) : 0) + '%';
      if (label) label.textContent = d + ' ' + (bar.getAttribute('data-of') || '/') + ' ' + t;
    });

    var all = document.querySelector('[data-totalbar]');
    if (all) {
      var fill = all.querySelector('.bar-fill');
      var label = all.querySelector('[data-count]');
      if (fill) fill.style.width = (total ? Math.round(done * 100 / total) : 0) + '%';
      if (label) label.textContent = done + ' ' + (all.getAttribute('data-of') || '/') + ' ' + total;
    }

    /* lesson page toggle */
    var btn = document.querySelector('[data-donebtn]');
    if (btn) {
      var id = btn.getAttribute('data-donebtn');
      var on = !!o[id];
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? btn.getAttribute('data-on-label') : btn.getAttribute('data-off-label');
      btn.classList.toggle('ghost', on);
    }

    /* home continue card */
    var cont = document.querySelector('[data-continue]');
    var data = document.getElementById('kod-lessons');
    if (cont && data) {
      var list = [];
      try { list = JSON.parse(data.textContent) || []; } catch(e){ list = []; }
      var ready = list.filter(function(x){ return x.ready && x.href; });
      var next = null;
      for (var i = 0; i < ready.length; i++) { if (!o[ready[i].id]) { next = ready[i]; break; } }
      if (!next) next = ready.length ? ready[0] : null;
      if (next) {
        var h = document.createElement('h3');
        h.style.marginTop = '0';
        h.textContent = cont.getAttribute('data-continue-label') + ': ' + next.title;
        var p = document.createElement('p');
        p.style.margin = '6px 0 10px';
        p.textContent = cont.getAttribute('data-continue-note');
        var a = document.createElement('a');
        a.className = 'btn small';
        a.href = next.href;
        a.textContent = cont.getAttribute('data-open-label');
        cont.textContent = '';
        cont.appendChild(h); cont.appendChild(p); cont.appendChild(a);
      }
    }
  }

  /* ---- search on the learn page ---- */
  function initSearch(){
    var box = document.querySelector('[data-search]');
    if (!box) return;
    var count = document.querySelector('[data-searchcount]');
    var empty = document.querySelector('[data-searchempty]');
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-lesson]'));
    box.addEventListener('input', function(){
      var q = box.value.trim().toLowerCase();
      var shown = 0;
      items.forEach(function(el){
        var hay = (el.getAttribute('data-search-text') || '').toLowerCase();
        var hit = !q || hay.indexOf(q) !== -1;
        el.classList.toggle('hide', !hit);
        if (hit) shown++;
      });
      document.querySelectorAll('[data-levelblock]').forEach(function(b){
        var any = b.querySelectorAll('[data-lesson]:not(.hide)').length;
        b.style.display = any ? '' : 'none';
      });
      if (count) count.textContent = String(shown);
      if (empty) empty.style.display = shown ? 'none' : '';
    });
  }


  /* ---- glossary filter ---- */
  function initGlossary(){
    var box = document.querySelector('[data-gsearch]');
    if (!box) return;
    var terms = Array.prototype.slice.call(document.querySelectorAll('[data-term]'));
    var count = document.querySelector('[data-gcount]');
    var empty = document.querySelector('[data-gempty]');
    box.addEventListener('input', function(){
      var q = box.value.trim().toLowerCase();
      var shown = 0;
      terms.forEach(function(el){
        var hit = !q || (el.getAttribute('data-term') || '').indexOf(q) !== -1;
        el.classList.toggle('hide', !hit);
        if (hit) shown++;
      });
      document.querySelectorAll('[data-glossgroup]').forEach(function(g){
        var any = g.querySelectorAll('[data-term]:not(.hide)').length;
        g.style.display = any ? '' : 'none';
      });
      if (count) count.textContent = String(shown);
      if (empty) empty.style.display = shown ? 'none' : '';
    });
  }

  /* ---- copy buttons on code blocks ---- */
  function initCopy(){
    document.querySelectorAll('pre > code').forEach(function(code){
      var pre = code.parentNode;
      if (pre.querySelector('.copy')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'copy';
      b.textContent = (document.documentElement.lang === 'en') ? 'copy' : 'نسخ';
      b.addEventListener('click', function(){
        var text = code.innerText;
        var done = function(){ b.textContent = (document.documentElement.lang === 'en') ? 'copied' : 'اتنسخ'; setTimeout(function(){
          b.textContent = (document.documentElement.lang === 'en') ? 'copy' : 'نسخ'; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, done);
        } else {
          var ta = document.createElement('textarea');
          ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch(e){}
          document.body.removeChild(ta); done();
        }
      });
      pre.appendChild(b);
    });
  }

  /* ---- language suggestion for English browsers ---- */
  function initLangHint(){
    var bar = document.querySelector('[data-langhint]');
    if (!bar) return;
    var dismissed = false;
    try { dismissed = localStorage.getItem(LANGDISMISS) === '1'; } catch(e){}
    var wants = (navigator.language || '').toLowerCase().indexOf('en') === 0;
    if (wants && !dismissed) bar.hidden = false;
    var x = bar.querySelector('button');
    if (x) x.addEventListener('click', function(){
      bar.hidden = true;
      try { localStorage.setItem(LANGDISMISS, '1'); } catch(e){}
    });
  }

  /* ---- challenge flags ---- */
  async function sha256(s){
    var buf = new TextEncoder().encode(s.trim());
    var d = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(d)).map(function(b){ return b.toString(16).padStart(2,'0'); }).join('');
  }
  window.checkFlag = async function(ev){
    ev.preventDefault();
    var f = ev.target;
    var val = f.flag.value;
    var want = f.getAttribute('data-flag');
    var out = f.querySelector('[data-result]');
    var got = await sha256(val);
    if (got === want){
      out.innerHTML = '<span style="color:#4ec97a">' + (f.getAttribute('data-ok') || '✔') + '</span>';
      try { localStorage.setItem('kod-solved-' + want.slice(0,8), '1'); } catch(e){}
    } else {
      out.innerHTML = '<span style="color:#ff6b6b">' + (f.getAttribute('data-bad') || '✕') + '</span>';
    }
    return false;
  };

  document.addEventListener('click', function(ev){
    var btn = ev.target.closest('[data-donebtn]');
    if (btn) {
      var id = btn.getAttribute('data-donebtn');
      mark(id, !isDone(id));
    }
  });

  document.addEventListener('DOMContentLoaded', function(){
    paint(); initSearch(); initGlossary(); initCopy(); initLangHint();
  });
})();
