/* كود وأمان — a tiny shell in the tab. No server, no install, no network. */
(function () {
  'use strict';
  var root = document.getElementById('kod-term');
  if (!root) return;

  var lang = document.documentElement.lang === 'en' ? 'en' : 'ar';
  var FS = JSON.parse(document.getElementById('kod-fs').textContent);
  var ANSWER = FS._check || null;
  var T = {
    ar: {
      welcome: 'طرفية تدريب — كل حاجة هنا وهمية على جهازك، مفيش سيرفر ولا شبكة.',
      hint: 'اكتب help لو مش عارف تبدأ منين.',
      notfound: 'مفيش ملف أو مجلد بالاسم ده: ',
      notdir: 'ده مش مجلد: ',
      isdir: 'ده مجلد، مش ملف: ',
      perm: 'مش مسموح.',
      nocommand: 'الأمر ده مش موجود في الطرفية التدريبية: ',
      usage: 'الاستخدام: ',
      solved: '✅ صح. التمرين اتحل.',
      wrong: 'الـflag مش صح. بص تاني، أو افتح المساعدة.',
      already: 'الـflag موجود في الملف اللي فتحته.'
    },
    en: {
      welcome: 'A training terminal — everything here is fake and local. No server, no network.',
      hint: 'Type help if you do not know where to start.',
      notfound: 'No such file or directory: ',
      notdir: 'Not a directory: ',
      isdir: 'That is a directory, not a file: ',
      perm: 'Permission denied.',
      nocommand: 'That command is not in this training shell: ',
      usage: 'Usage: ',
      solved: '✅ You found the flag. That is a full terminal exercise inside the tab.',
      already: 'The flag is in the file you just opened.',
      wrong: 'Not the right flag. Look again, or open the help.'
    }
  }[lang];

  var user = root.getAttribute('data-user') || 'learner';
  var cwd = ['home', user];
  var lines = [];

  function node(path) {
    var n = FS;
    for (var i = 0; i < path.length; i++) {
      if (!n.children || !n.children[path[i]]) return null;
      n = n.children[path[i]];
    }
    return n;
  }
  function resolve(arg) {
    if (!arg) return cwd.slice();
    var isHome = arg === '~' || arg.indexOf('~/') === 0;
    if (isHome) arg = arg.slice(1) || '/';
    var parts;
    if (isHome) parts = ['home', user];
    else if (arg.charAt(0) === '/') parts = [];
    else parts = cwd.slice();
    var seg = arg.split('/');
    for (var i = 0; i < seg.length; i++) {
      var s = seg[i];
      if (!s || s === '.') continue;
      if (s === '..') { parts.pop(); continue; }
      parts.push(s);
    }
    return parts;
  }
  function pathOf(p) { return '/' + p.join('/'); }

  function out(text, cls) {
    var div = document.createElement('div');
    div.className = 'line' + (cls ? ' ' + cls : '');
    div.textContent = text;
    lines.push(div);
  }

  function listFiles(n, showHidden, long) {
    var names = Object.keys(n.children).sort();
    if (!showHidden) names = names.filter(function (x) { return x.charAt(0) !== '.'; });
    if (!names.length) return [];
    if (!long) {
      return names.map(function (x) { return n.children[x].type === 'dir' ? x + '/' : x; }).join('   ').split('\n');
    }
    return names.map(function (x) {
      var c = n.children[x];
      var size = c.type === 'file' ? String(c.content.length) : '4096';
      var perm = c.perm || (c.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--');
      return perm + '  student  student  ' + size.padStart(5) + '  ' + x;
    });
  }

  var COMMANDS = {
    help: function () {
      out('pwd · ls [-a] [-l] · cd <dir> · cat <file> · grep [-c] <pattern> <file> · find <name> · head <file> · wc -l <file> · sha256sum <file> · man <command> · whoami · echo · clear · check <flag>');
      out(T.hint);
    },
    pwd: function () { out(pathOf(cwd)); },
    whoami: function () { out(user); },
    check: function (args) {
      var v = (args[0] || '').trim();
      if (!ANSWER) return out(T.usage + 'check <flag>', 'err');
      if (!v) return out(T.usage + 'check <flag>', 'err');
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)).then(function (d) {
        var hex = Array.prototype.map.call(new Uint8Array(d), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        if (hex === ANSWER) { out(T.solved, 'ok'); solved = true; }
        else { out(T.wrong, 'err'); failed(); }
        render();
      });
    },
    echo: function (args) { out(args.join(' ')); },
    clear: function () { lines = []; render(); },
    cd: function (args) {
      var target = args[0] || '~';
      if (target === '-') {
        if (!prevCwd) return out(T.notfound + '-', 'err');
        var back = cwd.slice(); cwd = prevCwd; prevCwd = back;
        return out(pathOf(cwd));
      }
      var p = resolve(target);
      var n = node(p);
      if (!n) return out(T.notfound + target, 'err');
      if (n.type !== 'dir') return out(T.notdir + target, 'err');
      if (pathOf(p) !== pathOf(cwd)) prevCwd = cwd.slice();
      cwd = p;
    },
    ls: function (args) {
      var showHidden = args.indexOf('-a') !== -1 || args.indexOf('-la') !== -1 || args.indexOf('-al') !== -1;
      var long = args.indexOf('-l') !== -1 || args.indexOf('-la') !== -1 || args.indexOf('-al') !== -1;
      var dirArg = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
      var p = dirArg ? resolve(dirArg) : cwd.slice();
      var n = node(p);
      if (!n) return out(T.notfound + dirArg, 'err');
      if (n.type !== 'dir') return out(T.notdir + dirArg, 'err');
      listFiles(n, showHidden, long).forEach(function (l) { out(l); });
    },
    cat: function (args) {
      if (!args[0]) return out(T.usage + 'cat <file>', 'err');
      var n = node(resolve(args[0]));
      if (!n) return out(T.notfound + args[0], 'err');
      if (n.type === 'dir') return out(T.isdir + args[0], 'err');
      n.content.split('\n').forEach(function (l) { out(l); });
      if (n.content.indexOf('KOD{') !== -1) { out(T.solved, 'ok'); solved = true; }
    },
    head: function (args) {
      var f = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
      if (!f) return out(T.usage + 'head <file>', 'err');
      var n = node(resolve(f));
      if (!n || n.type !== 'file') return out(T.notfound + f, 'err');
      n.content.split('\n').slice(0, 5).forEach(function (l) { out(l); });
    },
    wc: function (args) {
      var f = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
      if (!f) return out(T.usage + 'wc -l <file>', 'err');
      var n = node(resolve(f));
      if (!n || n.type !== 'file') return out(T.notfound + f, 'err');
      out(String(n.content.split('\n').length) + '  ' + f);
    },
    sha256sum: function (args) {
      if (!args[0]) return out(T.usage + 'sha256sum <file>', 'err');
      args.forEach(function (f) {
        var n = node(resolve(f));
        if (!n || n.type !== 'file') return out(T.notfound + f, 'err');
        crypto.subtle.digest('SHA-256', new TextEncoder().encode(n.content)).then(function (d) {
          var hex = Array.prototype.map.call(new Uint8Array(d), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
          out(hex + '  ' + f);
          render();
        });
      });
    },
    grep: function (args) {
      var countOnly = args.indexOf('-c') !== -1;
      args = args.filter(function (a) { return a.charAt(0) !== '-'; });
      if (args.length < 2) return out(T.usage + 'grep [-c] <pattern> <file>', 'err');
      var pat = args[0], f = args[1];
      var n = node(resolve(f));
      if (!n || n.type !== 'file') return out(T.notfound + f, 'err');
      var hits = n.content.split('\n').filter(function (l) { return l.indexOf(pat) !== -1; });
      if (countOnly) return out(String(hits.length));
      if (!hits.length) return out('');
      hits.forEach(function (l) { out(l); });
    },
    find: function (args) {
      var q = (args[0] || '').replace(/^\.?\/*/, '');
      var found = [];
      (function walk(n, p) {
        Object.keys(n.children || {}).forEach(function (k) {
          var c = n.children[k], cp = p.concat([k]);
          if (k.indexOf(q) !== -1) found.push(pathOf(cp) + (c.type === 'dir' ? '/' : ''));
          if (c.type === 'dir') walk(c, cp);
        });
      })(FS, []);
      if (!found.length) return out('');
      found.forEach(function (l) { out(l); });
    },
    man: function (args) {
      var c = args[0];
      var M = {
        ls: 'ls — يسرد محتويات المجلد. -a يوريك الملفات المخفية (اللي بتبدأ بنقطة)، -l يعرض تفاصيل.',
        cd: 'cd — يغيّر المجلد الحالي. cd .. يطلعلك مجلد فوق، cd ~ يرجّعك للبيت.',
        cat: 'cat — يطبع محتوى ملف على الشاشة.',
        grep: 'grep — يدوّر على كلمة جوه ملف ويطبع السطور اللي فيها.',
        find: 'find — يدوّر على ملف بالاسم من المكان اللي انت فيه.',
        head: 'head — أول ٥ سطور من ملف.',
        wc: 'wc -l — يعدّ سطور ملف.'
      };
      var E = {
        ls: 'ls — list a directory. -a shows hidden files (names starting with a dot), -l shows details.',
        cd: 'cd — change directory. cd .. goes up one level, cd ~ goes home.',
        cat: 'cat — print a file to the screen.',
        grep: 'grep — search a pattern inside a file and print matching lines.',
        find: 'find — search for a file by name from where you are.',
        head: 'head — the first five lines of a file.',
        wc: 'wc -l — count the lines in a file.'
      };
      var M2 = lang === 'ar' ? M : E;
      out(M2[c] || (T.nocommand + c), M2[c] ? '' : 'err');
    }
  };

  var solved = false;
  var prevCwd = null;

  var fails = 0;

  function failed() {
    fails++;
    if (fails === 3 || (fails > 3 && (fails - 3) % 2 === 0)) revealStep(true);
  }

  function expand(parts) {
    var res = [];
    parts.forEach(function (p) {
      if (p.indexOf('*') === -1 && p.indexOf('?') === -1) { res.push(p); return; }
      var slash = p.lastIndexOf('/');
      var dirPart = slash >= 0 ? (p.slice(0, slash) || '/') : '';
      var pat = slash >= 0 ? p.slice(slash + 1) : p;
      var d = node(resolve(dirPart || '.'));
      if (!d || !d.children) { res.push(p); return; }
      var rx = new RegExp('^' + pat.replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
      var hits = Object.keys(d.children).filter(function (n) {
        return n.charAt(0) !== '.' && rx.test(n);
      }).sort();
      if (!hits.length) { res.push(p); return; }
      hits.forEach(function (n) { res.push(dirPart ? dirPart.replace(/\/$/, '') + '/' + n : n); });
    });
    return res;
  }

  function run(cmdline) {
    var parts = expand(cmdline.trim().split(/\s+/));
    var cmd = parts.shift();
    if (!cmd) return;
    out(user + '@kod:$ ' + cmdline, 'cmd');
    if (!COMMANDS[cmd]) { out(T.nocommand + cmd, 'err'); failed(); return; }
    var before = lines.length;
    try { COMMANDS[cmd](parts); } catch (e) { out('error: ' + e.message, 'err'); }
    for (var i = before; i < lines.length; i++) {
      if (lines[i].className.indexOf('err') !== -1) { failed(); break; }
    }
  }

  /* ---- progressive help ---- */
  var helpBtn = document.querySelector('[data-help-btn]');
  var helpSteps = Array.prototype.slice.call(document.querySelectorAll('[data-help-steps] li'));
  var helpNote = document.querySelector('[data-help-note]');
  var revealed = 0;

  function revealStep(auto) {
    if (revealed >= helpSteps.length) return;
    helpSteps[revealed].classList.remove('is-hidden');
    revealed++;
    if (helpBtn) {
      helpBtn.textContent = revealed >= helpSteps.length
        ? (helpBtn.getAttribute('data-done-label') || helpBtn.textContent)
        : (helpBtn.getAttribute('data-next-label') || helpBtn.textContent);
      if (revealed >= helpSteps.length) helpBtn.disabled = true;
    }
    if (auto && helpNote) helpNote.hidden = false;
  }

  if (helpBtn) {
    helpBtn.addEventListener('click', function () { revealStep(false); });
  }

  function render() {
    var body = root.querySelector('[data-term-body]');
    body.textContent = '';
    lines.forEach(function (l) { body.appendChild(l); });
    var prompt = root.querySelector('[data-term-prompt]');
    prompt.textContent = user + '@kod:' + pathOf(cwd) + '$';
    body.parentNode.scrollTop = body.parentNode.scrollHeight;
  }

  var input = root.querySelector('[data-term-input]');
  var hist = [], hi = -1;

  input.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') {
      var v = input.value;
      input.value = '';
      if (v.trim()) { hist.push(v); hi = hist.length; }
      run(v);
      render();
    } else if (ev.key === 'ArrowUp') {
      if (hi > 0) { hi--; input.value = hist[hi] || ''; ev.preventDefault(); }
    } else if (ev.key === 'ArrowDown') {
      if (hi < hist.length - 1) { hi++; input.value = hist[hi] || ''; }
      else { hi = hist.length; input.value = ''; }
      ev.preventDefault();
    }
  });

  root.querySelector('[data-term-body]').addEventListener('click', function () { input.focus(); });

  out(T.welcome);
  out(T.hint);
  render();
  input.focus();
})();
