/* قارئ — محرك واحد بيقرا نوعين: رواية (blocks نص) ودرس (blocks تمرين).
   الأجزاء بتتحمّل واحد واحد (lazy) عشان الرواية الكبيرة تفضل خفيفة على الموبايل. */
(function () {
  "use strict";

  var LS = "qaree:v1:";
  var S = {
    id: "",
    data: null,
    p: 0,
    part: null,
    st: null,
    sel: null,
    saveT: 0,
    cache: {}
  };

  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function loadState() {
    var raw = null;
    try { raw = localStorage.getItem(LS + S.id); } catch (e) { raw = null; }
    var st = null;
    if (raw) { try { st = JSON.parse(raw); } catch (e) { st = null; } }
    if (!st || typeof st !== "object") st = {};
    if (!Array.isArray(st.marks)) st.marks = [];
    if (!st.answers || typeof st.answers !== "object") st.answers = {};
    if (!st.sorted || typeof st.sorted !== "object") st.sorted = {};
    if (typeof st.part !== "number") st.part = 0;
    if (typeof st.ratio !== "number") st.ratio = 0;
    return st;
  }

  function save() {
    if (!S.id || !S.st) return;
    S.st.part = S.p;
    try { localStorage.setItem(LS + S.id, JSON.stringify(S.st)); } catch (e) { /* متخزّنش: نكمّل */ }
  }

  /* ---------- تحميل الأجزاء ---------- */

  function ensurePart(i) {
    if (S.cache[i]) return Promise.resolve(S.cache[i]);
    var meta = S.data.parts[i];
    if (!meta) return Promise.reject(new Error("no part"));
    if (!meta.file) { S.cache[i] = meta; return Promise.resolve(meta); }
    return fetch("./content/" + encodeURIComponent(S.id) + "/" + meta.file, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        if (!d.title && meta.title) d.title = meta.title;
        if (!d.label && meta.label) d.label = meta.label;
        S.cache[i] = d;
        return d;
      });
  }

  function prefetch(i) {
    if (i >= S.data.parts.length || S.cache[i]) return;
    var run = function () { ensurePart(i).catch(function () { /* بعدين */ }); };
    if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 2500 });
    else window.setTimeout(run, 1200);
  }

  /* ---------- النص ---------- */

  function markButton(def, find) {
    var on = S.st.marks.indexOf(def.id) >= 0;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "mk" + (on ? " on" : "");
    b.setAttribute("data-mark", def.id);
    b.setAttribute("aria-label", (on ? "مسجّل في السِّجِلّ: " : "افتح كارت: ") + def.name);
    b.appendChild(document.createTextNode(find));
    var dot = el("span", "mkd", on ? "◆" : "◇");
    b.appendChild(dot);
    return b;
  }

  function defs() {
    var out = {};
    (S.data.marks || []).forEach(function (m) { out[m.id] = m; });
    (S.part.marks || []).forEach(function (m) { out[m.id] = m; });
    return out;
  }

  function textBlock(b) {
    var wrap = el("div", "prose");
    var marks = b.marks || [];
    var map = defs();

    b.paras.forEach(function (txt, i) {
      var p = el("p");
      var t = String(txt);
      if (t.trim() === "***") { p.className = "sep"; p.textContent = "***"; wrap.appendChild(p); return; }
      if (t.trim().charAt(0) === "\u2014") p.className = "say";
      if (t.trim().charAt(0) === "\u00a9") p.className = "byline";

      var hits = [];
      marks.forEach(function (m) {
        if (m.para !== i) return;
        var at = t.indexOf(m.find);
        if (at >= 0) hits.push({ at: at, m: m });
      });
      hits.sort(function (a, c) { return a.at - c.at; });

      if (!hits.length) { p.textContent = t; wrap.appendChild(p); return; }

      var pos = 0;
      hits.forEach(function (h) {
        if (h.at < pos) return;
        if (h.at > pos) p.appendChild(document.createTextNode(t.slice(pos, h.at)));
        var def = map[h.m.id] || { id: h.m.id, name: h.find, role: "", line: "" };
        p.appendChild(markButton(def, h.m.find));
        pos = h.at + h.m.find.length;
      });
      if (pos < t.length) p.appendChild(document.createTextNode(t.slice(pos)));
      wrap.appendChild(p);
    });
    return wrap;
  }

  /* ---------- كارت الاسم ---------- */

  function openSheet(markId) {
    var def = defs()[markId];
    if (!def) return;
    var first = S.st.marks.indexOf(markId) < 0;
    if (first) { S.st.marks.push(markId); save(); }

    var sheet = $("#sheet");
    var body = $("#sheetBody");
    body.innerHTML = "";
    body.appendChild(el("div", "sheet-k", S.data.kind === "lesson" ? "من الدرس" : "السِّجِلّ · اسم اتسجل"));
    body.appendChild(el("h2", "sheet-name", def.name));
    if (def.role) body.appendChild(el("p", "sheet-role", def.role));
    if (def.line) body.appendChild(el("p", "sheet-line", def.line));
    body.appendChild(el("span", "sheet-st", first ? "اتسجل دلوقتي" : "مسجّل قبل كده"));
    sheet.hidden = false;
    document.body.style.overflow = "hidden";
    var x = $(".sheet-x");
    if (x) x.focus();

    if (first) {
      document.querySelectorAll('.mk[data-mark="' + markId + '"]').forEach(function (b) {
        b.classList.add("on");
        var d = b.querySelector(".mkd");
        if (d) d.textContent = "◆";
      });
      paintCounter();
    }
  }

  function closeSheet() {
    $("#sheet").hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------- بلوك الدرس: ترتيب ---------- */

  function allSorted(b) {
    return b.words.every(function (w, i) { return S.st.sorted[key(b, i)]; });
  }
  function key(b, i) { return b.id + ":" + i; }

  function sortBlock(b) {
    var root = el("div", "blk sort");
    if (b.title) root.appendChild(el("h2", "bh", b.title));
    if (b.prompt) root.appendChild(el("p", "bp", b.prompt));

    var pool = el("div", "pool");
    var boxes = el("div", "boxes");
    var fb = el("div", "fb");
    fb.setAttribute("aria-live", "polite");
    fb.textContent = "اختار كلمة من فوق، وبعدين دوس على الصندوق.";

    b.boxes.forEach(function (bx) {
      var d = el("div", "box");
      d.setAttribute("data-box", bx.id);
      d.setAttribute("role", "button");
      d.setAttribute("tabindex", "0");
      d.appendChild(el("div", "boxh", bx.label));
      var l = el("div", "boxl");
      l.setAttribute("data-list", bx.id);
      d.appendChild(l);
      function go() { place(bx.id); }
      d.addEventListener("click", go);
      d.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
      });
      boxes.appendChild(d);
    });

    function paint() {
      pool.innerHTML = "";
      b.words.forEach(function (w, i) {
        var k = key(b, i);
        if (S.st.sorted[k]) return;
        var btn = el("button", "word" + (S.sel === i ? " sel" : ""), w.w);
        btn.type = "button";
        btn.setAttribute("aria-pressed", S.sel === i ? "true" : "false");
        btn.addEventListener("click", function () {
          S.sel = (S.sel === i ? null : i);
          paint();
        });
        pool.appendChild(btn);
      });
      if (!pool.children.length) pool.appendChild(el("p", "bp", "خلصت الكلمات كلها."));

      b.boxes.forEach(function (bx) {
        var list = boxes.querySelector('[data-list="' + bx.id + '"]');
        list.innerHTML = "";
        b.words.forEach(function (w, i) {
          if (S.st.sorted[key(b, i)] === bx.id) list.appendChild(el("span", null, w.w));
        });
      });
      refreshLocks();
    }

    function place(boxId) {
      if (S.sel === null) {
        fb.className = "fb";
        fb.textContent = "اختار كلمة الأول من فوق.";
        return;
      }
      var i = S.sel, w = b.words[i], k = key(b, i);
      if (S.st.sorted[k]) { S.sel = null; paint(); return; }
      if (w.box === boxId) {
        S.st.sorted[k] = boxId;
        S.sel = null;
        save();
        fb.className = "fb ok";
        fb.textContent = "صح. " + w.why;
        paint();
        if (allSorted(b)) {
          fb.className = "fb ok";
          fb.textContent = "الست كلمات اترتّبوا. القاعدة ظهرت تحت — اقراها بعد اللي شفته.";
        }
      } else {
        var truth = b.boxes.filter(function (x) { return x.id === w.box; })[0];
        var chosen = b.boxes.filter(function (x) { return x.id === boxId; })[0];
        fb.className = "fb no";
        fb.textContent = "«" + w.w + "» مش «" + (chosen ? chosen.label : boxId) + "»: آخرها " +
          (truth ? truth.label : "") + " — " + (truth ? truth.rule : "");
        paint();
      }
    }

    root.appendChild(pool);
    root.appendChild(fb);
    root.appendChild(boxes);
    paint();
    return root;
  }

  /* ---------- بلوك الدرس: القاعدة ---------- */

  function rulesBlock(b) {
    var root = el("div", "blk rules");
    if (b.title) root.appendChild(el("h2", "bh", b.title));
    var items = el("div", "ritems");
    (b.items || []).forEach(function (it) {
      var d = el("div", "ritem");
      d.appendChild(el("b", null, it.label));
      d.appendChild(el("p", null, it.text));
      if (it.ex) d.appendChild(el("span", "ex", it.ex));
      items.appendChild(d);
    });
    root.appendChild(items);
    return root;
  }

  function refreshLocks() {
    var part = S.part;
    document.querySelectorAll(".lockedwrap").forEach(function (w) {
      var gateId = w.getAttribute("data-gate");
      var blockId = w.getAttribute("data-block");
      var gate = (part.blocks || []).filter(function (x) { return x.id === gateId; })[0];
      if (!gate || !allSorted(gate)) return;
      var src = (part.blocks || []).filter(function (x) { return x.id === blockId; })[0];
      if (!src) return;
      var node = renderOne(src);
      node.setAttribute("data-block", blockId);
      w.parentNode.replaceChild(node, w);
    });
  }

  /* ---------- بلوك الدرس: سؤال ---------- */

  function quizBlock(b) {
    var root = el("div", "blk quiz");
    if (b.title) root.appendChild(el("h2", "bh", b.title));
    if (b.prompt) root.appendChild(el("p", "bp", b.prompt));
    var opts = el("div", "opts");
    var ans = el("div", "answer");
    ans.setAttribute("aria-live", "polite");
    ans.hidden = true;

    b.options.forEach(function (o, i) {
      var btn = el("button", "opt", o.t);
      btn.type = "button";
      btn.addEventListener("click", function () {
        S.st.answers[b.id] = i;
        save();
        paint();
      });
      opts.appendChild(btn);
    });

    var keyed = b.options.some(function (o) { return o.ok; });

    function paint() {
      var pick = S.st.answers[b.id];
      Array.prototype.forEach.call(opts.children, function (btn, i) {
        btn.className = "opt";
        if (i !== pick) return;
        btn.classList.add("pick");
        if (keyed) btn.classList.add(b.options[i].ok ? "good" : "bad");
      });
      if (typeof pick === "number") {
        ans.hidden = false;
        ans.textContent = b.options[pick].why;
      }
    }

    root.appendChild(opts);
    root.appendChild(ans);
    paint();
    return root;
  }

  /* ---------- العدّاد ---------- */

  function paintCounter() {
    var c = $("#counter");
    if (!c || !S.part) return;
    var marks = (S.part.blocks || []).reduce(function (acc, b) {
      if (b.marks) acc = acc.concat(b.marks.map(function (m) { return m.id; }));
      return acc;
    }, []);
    if (!marks.length) { c.hidden = true; return; }
    c.hidden = false;
    var got = marks.filter(function (id) { return S.st.marks.indexOf(id) >= 0; }).length;
    c.innerHTML = "";
    var l = el("div");
    l.appendChild(document.createTextNode("أسماء اتسجلت: "));
    l.appendChild(el("b", null, String(got)));
    l.appendChild(document.createTextNode(" من " + String(marks.length)));
    c.appendChild(l);
    c.appendChild(el("div", "c-note", got === marks.length ? "السِّجِلّ شاف الجزء كله" : "دوس على الاسم الذهبي"));
  }

  /* ---------- التنقل ---------- */

  function go(i, restore) {
    if (i < 0 || i >= S.data.parts.length) return;
    var ratio = restore ? S.st.ratio : 0;
    loading(true);
    ensurePart(i).then(function (part) {
      S.p = i;
      S.part = part;
      S.sel = null;
      S.st.ratio = ratio;
      save();
      render(!!restore);
      prefetch(i + 1);
    }).catch(function () {
      loading(false);
      fail("الجزء ده مش راضي يفتح. جرّب تاني.");
    });
  }

  function loading(on) {
    var l = $("#loading");
    if (l) l.hidden = !on;
  }

  function nav() {
    var n = el("nav", "pnav");
    var last = S.p >= S.data.parts.length - 1;
    var next = el("button", "btn " + (last ? "is-off" : "primary"));
    next.type = "button";
    next.textContent = last
      ? (S.data.kind === "lesson" ? "آخر حاجة متاحة دلوقتي" : "آخر جزء متاح دلوقتي")
      : (S.data.kind === "lesson" ? "اللي بعده" : (S.p === 0 ? "ابدأ الفصل الأول" : "الفصل اللي بعده"));
    if (!last) next.addEventListener("click", function () { go(S.p + 1); });
    else next.disabled = true;
    n.appendChild(next);

    if (S.p > 0) {
      var prev = el("button", "btn ghost", S.data.kind === "lesson" ? "اللي قبله" : "الجزء اللي قبله");
      prev.type = "button";
      prev.addEventListener("click", function () { go(S.p - 1); });
      n.appendChild(prev);
    }
    var toc = el("button", "btn ghost", "الفهرس");
    toc.type = "button";
    toc.addEventListener("click", openToc);
    n.appendChild(toc);
    return n;
  }

  function footer() {
    var f = el("footer", "foot");
    if (S.data.source) f.appendChild(el("span", "src", S.data.source));
    f.appendChild(document.createTextNode("© جمال أيمن 2026"));
    return f;
  }

  /* ---------- الفهرس ---------- */

  function openToc() {
    var sheet = $("#toc");
    var list = $("#tocList");
    list.innerHTML = "";
    S.data.parts.forEach(function (part, i) {
      var li = el("li");
      var a = el("button", "toc-a");
      a.type = "button";
      if (i === S.p) a.setAttribute("aria-current", "true");
      a.appendChild(el("span", "toc-n", String(i + 1)));
      a.appendChild(el("span", "toc-t", part.title));
      a.addEventListener("click", function () {
        closeToc();
        if (i !== S.p) go(i);
      });
      li.appendChild(a);
      list.appendChild(li);
    });
    sheet.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeToc() {
    $("#toc").hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------- الرسم ---------- */

  function render(restoreScroll) {
    var part = S.part;
    var main = $("#main");
    main.innerHTML = "";
    document.title = part.title + " — " + S.data.title;
    $("#barTitle").textContent = S.data.title;
    $("#barKind").textContent = S.data.kind === "lesson" ? "درس" : "رواية";

    var head = el("div", "phead");
    head.appendChild(el("div", "plabel", part.label || (S.data.kind === "lesson" ? "الدرس" : "الفصل " + String(S.p + 1))));
    head.appendChild(el("h1", "ptitle", part.title));
    if (S.data.kind === "lesson" && S.data.subtitle) head.appendChild(el("div", "psub", S.data.subtitle));
    main.appendChild(head);
    main.appendChild(el("div", "rule-mark"));

    if (S.data.kind === "novel") {
      var c = el("div", "counter");
      c.id = "counter";
      main.appendChild(c);
    }

    (part.blocks || []).forEach(function (b) { main.appendChild(gated(b)); });

    main.appendChild(nav());
    main.appendChild(footer());
    paintCounter();
    loading(false);

    if (restoreScroll && S.st.ratio > 0.02) {
      var d = document.documentElement;
      var max = d.scrollHeight - d.clientHeight;
      window.scrollTo(0, Math.round(max * S.st.ratio));
    } else {
      window.scrollTo(0, 0);
    }
    onScroll();
  }

  function renderOne(b) {
    if (b.type === "text") return textBlock(b);
    if (b.type === "lead") return leadBlock(b);
    if (b.type === "sort") return sortBlock(b);
    if (b.type === "rules") return rulesBlock(b);
    if (b.type === "quiz") return quizBlock(b);
    if (b.type === "note") return noteBlock(b);
    return el("div");
  }

  function gated(b) {
    var part = S.part;
    if (b.lockedUntil) {
      var gate = (part.blocks || []).filter(function (x) { return x.id === b.lockedUntil; })[0];
      if (gate && !allSorted(gate)) {
        var w = el("div", "blk lockedwrap");
        w.setAttribute("data-gate", b.lockedUntil);
        w.setAttribute("data-block", b.id);
        if (b.title) w.appendChild(el("h2", "bh", b.title));
        w.appendChild(el("p", "lockmsg", b.lockedMsg || "لسه مقفولة."));
        return w;
      }
    }
    var node = renderOne(b);
    node.setAttribute("data-block", b.id);
    return node;
  }

  function leadBlock(b) {
    var d = el("div", "blk plain");
    d.appendChild(el("p", "lead", b.text));
    return d;
  }
  function noteBlock(b) {
    var d = el("div", "blk");
    if (b.title) d.appendChild(el("h2", "bh", b.title));
    d.appendChild(el("p", "bp", b.text));
    return d;
  }

  /* ---------- التخزين والتمرير ---------- */

  function onScroll() {
    var d = document.documentElement;
    var max = d.scrollHeight - d.clientHeight;
    var r = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    S.st.ratio = r;
    var bar = $("#prog");
    if (bar) bar.style.width = (r * 100).toFixed(1) + "%";
    if (S.saveT) return;
    S.saveT = window.setTimeout(function () { S.saveT = 0; save(); }, 500);
  }

  /* ---------- الأخطاء ---------- */

  function fail(msg) {
    var main = $("#main");
    main.innerHTML = "";
    var d = el("div", "wrap");
    d.appendChild(el("h1", "ptitle", "الصفحة مش راضية تفتح"));
    d.appendChild(el("p", "bp", msg || "الملف مش موجود أو النت قطع. جرّب ترجع للمكتبة وتفتح تاني."));
    var a = el("a", "btn primary", "رجوع للمكتبة");
    a.href = "./index.html";
    d.appendChild(a);
    main.appendChild(d);
  }

  /* ---------- البدء ---------- */

  function boot() {
    var q = new URLSearchParams(location.search);
    S.id = q.get("item") || "";
    if (!S.id) { location.replace("./index.html"); return; }
    loading(true);
    fetch("./content/" + encodeURIComponent(S.id) + ".json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        S.data = data;
        document.body.setAttribute("data-theme", data.theme === "lesson" ? "lesson" : "novel");
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute("content", data.theme === "lesson" ? "#fdfcf9" : "#0c0b0a");
        S.st = loadState();
        var want = parseInt(q.get("p"), 10);
        var idx;
        if (!isNaN(want) && want >= 0 && want < data.parts.length) {
          idx = want;
          S.st.ratio = 0;
        } else {
          idx = Math.min(S.st.part, data.parts.length - 1);
        }
        bindChrome();
        go(idx, S.st.ratio > 0.02);
      })
      .catch(function () { loading(false); fail(); });
  }

  function bindChrome() {
    document.addEventListener("click", function (e) {
      var mk = e.target.closest ? e.target.closest(".mk") : null;
      if (mk) { e.preventDefault(); openSheet(mk.getAttribute("data-mark")); return; }
      if (e.target.closest && e.target.closest("[data-close]")) {
        var sheet = e.target.closest(".sheet");
        if (sheet && sheet.id === "toc") closeToc(); else closeSheet();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (!$("#sheet").hidden) closeSheet();
      if (!$("#toc").hidden) closeToc();
    });
    $("#tocBtn").addEventListener("click", openToc);
    var back = $("#backLink");
    if (back) back.addEventListener("click", function () { save(); });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") save();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
