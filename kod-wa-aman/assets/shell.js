/* كود وأمان — a tiny shell in the tab. No server, no install, no network. */
(function () {
  'use strict';
  var root = document.getElementById('kod-term');
  if (!root) return;

  var lang = document.documentElement.lang === 'en' ? 'en' : 'ar';
  var fsEl = document.getElementById('kod-fs');
  var FS = fsEl ? JSON.parse(fsEl.textContent) : { type: 'dir', children: {} };
  var ANSWER = FS._check || null;
  var T = {
    ar: {
      welcome: 'طرفية تدريب — كل شيء هنا وهمي على جهازك، لا سيرفر ولا شبكة.',
      hint: 'اكتب help إن لم تكن تعرف من أين تبدأ.',
      notfound: 'لا ملف أو مجلد بهذا الاسم: ',
      notdir: 'هذا ليس مجلدًا: ',
      isdir: 'هذا مجلد، لا ملف: ',
      perm: 'غير مسموح.',
      nocommand: 'هذا الأمر غير موجود في الطرفية التدريبية: ',
      usage: 'الاستخدام: ',
      solved: '✅ صحيح. حُلّ التمرين.',
      wrong: 'الـflag غير صحيح. راجع مرة أخرى، أو افتح المساعدة.',
      already: 'الـflag موجود في الملف الذي فتحته.'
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

  var lastOut = [];
  var stdinLines = null;

  function out(text, cls) {
    lastOut.push(String(text));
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
      return perm + '  ' + user + '  ' + user + '  ' + size.padStart(5) + '  ' + x;
    });
  }

  var COMMANDS = {
    help: function () {
      out('pwd · ls · cd · cat · grep · head · tail · wc · find · chmod · bash <script> · ps · systemctl · ss · ip · ping · df · du · journalctl · ssh-keygen · crontab -l · check <flag>');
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
        if (hex === ANSWER) { out(T.solved, 'ok'); solved = true; lessonMark(); }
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
      if (!f && stdinLines) { stdinLines.slice(0, 5).forEach(function (l) { out(l); }); return; }
      if (!f) return out(T.usage + 'head <file>', 'err');
      var n = node(resolve(f));
      if (!n || n.type !== 'file') return out(T.notfound + f, 'err');
      n.content.split('\n').slice(0, 5).forEach(function (l) { out(l); });
    },
    wc: function (args) {
      var f = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
      if (!f && stdinLines) { out(String(stdinLines.length)); return; }
      if (!f) return out(T.usage + 'wc -l <file>', 'err');
      var n = node(resolve(f));
      if (!n || n.type !== 'file') return out(T.notfound + f, 'err');
      out(String(n.content.replace(/\n$/, '').split('\n').length) + '  ' + f);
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
      var invert = args.indexOf('-v') !== -1;
      var nocase = args.indexOf('-i') !== -1;
      args = args.filter(function (a) { return a.charAt(0) !== '-'; });
      if (args.length < 2 && !(stdinLines && args.length === 1)) return out(T.usage + 'grep [-c] <pattern> <file>', 'err');
      var pat = args[0], f = args[1];
      if (!f && stdinLines) {
        var re0 = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), nocase ? 'i' : '');
        var hit0 = stdinLines.filter(function (l) { return invert ? !re0.test(l) : re0.test(l); });
        if (countOnly) return out(String(hit0.length));
        hit0.forEach(function (l) { out(l); });
        return;
      }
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
        ls: 'ls — يسرد محتويات المجلد. -a يعرض الملفات المخفية (التي تبدأ بنقطة)، و-l يعرض التفاصيل.',
        cd: 'cd — يغيّر المجلد الحالي. cd .. يصعد مجلدًا، وcd ~ يعيدك إلى مجلد المنزل.',
        cat: 'cat — يطبع محتوى ملف على الشاشة.',
        grep: 'grep — يبحث عن كلمة داخل ملف ويطبع السطور التي فيها.',
        find: 'find — يبحث عن ملف بالاسم من مكانك الحالي.',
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


  /* ---- system, network and disk commands (data comes from the page JSON) ---- */
  function pad(v, n) { v = String(v); while (v.length < n) v = ' ' + v; return v; }
  function padEnd(v, n) { v = String(v); while (v.length < n) v += ' '; return v; }

  var EXTRA = {
    ps: function (args) {
      var rows = FS._ps || [];
      var wide = args.join(' ').indexOf('a') !== -1;
      if (!rows.length) return out(T.notfound + 'processes', 'err');
      if (wide) {
        out('USER       PID %CPU %MEM COMMAND');
        rows.forEach(function (r) {
          out(padEnd(r.user, 10) + pad(r.pid, 5) + pad(r.cpu, 5) + pad(r.mem, 5) + ' ' + r.cmd);
        });
      } else {
        out('  PID TTY          TIME CMD');
        rows.forEach(function (r) { out(pad(r.pid, 5) + ' pts/0    00:00:0' + (r.pid % 9) + ' ' + r.cmd.split(' ')[0]); });
      }
    },
    systemctl: function (args) {
      var units = FS._units || {};
      var act = args[0], unit = args[1];
      if (!unit) return out(T.usage + 'systemctl status <unit>', 'err');
      var u = units[unit];
      if (!u) return out('Unit ' + unit + '.service could not be found.', 'err');
      if (act === 'restart' || act === 'start') {
        if (u.state === 'running') { u.state = 'running'; return out(''); }
        u.state = 'running'; u.since = 'now';
        return out('');
      }
      if (act === 'stop') { u.state = 'stopped'; return out(''); }
      out('\u25cf ' + unit + '.service - ' + u.desc);
      out('     Loaded: loaded (/lib/systemd/system/' + unit + '.service; enabled)');
      if (u.state === 'running') {
        out('     Active: active (running) since ' + (u.since || 'Sun 2026-12-20 09:14:02 EET'));
        out('   Main PID: ' + (u.pid || 812) + ' (' + unit + ')');
      } else {
        out('     Active: inactive (dead)');
      }
    },
    kill: function (args) {
      var pid = parseInt(args[0], 10);
      var rows = FS._ps || [];
      if (!pid) return out(T.usage + 'kill <pid>', 'err');
      var idx = -1;
      rows.forEach(function (r, i) { if (r.pid === pid) idx = i; });
      if (idx < 0) return out('kill: (' + args[0] + ') - No such process', 'err');
      if (rows[idx].user === 'root' && user !== 'root') return out('kill: (' + pid + ') - Operation not permitted', 'err');
      rows.splice(idx, 1);
    },
    ip: function (args) {
      var n = FS._net || {};
      if (args[0] === 'route' || args[0] === 'r') {
        if (!n.route) return out(T.usage + 'ip route', 'err');
        return out(n.route);
      }
      if (!n.addr) return out(T.usage + 'ip a', 'err');
      out('2: ' + (n.iface || 'enp0s3') + ': <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500');
      out('    link/ether 08:00:27:' + (n.mac || 'a1:b2:c3'));
      out('    inet ' + n.addr + ' brd 192.168.56.255 scope global ' + (n.iface || 'enp0s3'));
    },
    ss: function (args) {
      var n = FS._net || {};
      if (!n.ports) return out(T.usage + 'ss -tulpn', 'err');
      out('Netid State  Local Address:Port  Process');
      n.ports.forEach(function (p) {
        out(padEnd(p.proto, 6) + padEnd(p.state || 'LISTEN', 7) + padEnd(p.addr, 21) + (p.proc || ''));
      });
    },
    ping: function (args) {
      var host = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
      if (!host) return out(T.usage + 'ping -c1 <host>', 'err');
      var ip = (FS._hosts || {})[host];
      if (!ip) return out('ping: ' + host + ': Name or service not known', 'err');
      out('PING ' + host + ' (' + ip + ') 56(84) bytes of data.');
      out('64 bytes from ' + ip + ': icmp_seq=1 ttl=56 time=14.2 ms');
      out('');
      out('--- ' + host + ' ping statistics ---');
      out('1 packets transmitted, 1 received, 0% packet loss, time 0ms');
    },
    df: function (args) {
      var d = FS._disks || [];
      if (!d.length) return out(T.usage + 'df -h', 'err');
      out('Filesystem      Size  Used Avail Use% Mounted on');
      d.forEach(function (r) {
        out(padEnd(r.fs, 16) + pad(r.size, 5) + pad(r.used, 5) + pad(r.avail, 6) + pad(r.use, 5) + ' ' + r.mount);
      });
    },
    du: function (args) {
      var d = FS._du || {};
      var target = args.filter(function (a) { return a.charAt(0) !== '-'; })[0] || '.';
      var key = target.replace(/\/$/, '');
      var val = d[key] || d[key.split('/').pop()];
      if (!val) {
        var n = node(resolve(target));
        if (!n) return out(T.notfound + target, 'err');
        val = '4.0K';
      }
      out(val + '\t' + target);
    },
    lsblk: function (args) {
      var b = FS._blk || [];
      if (!b.length) return out(T.usage + 'lsblk', 'err');
      out('NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINT');
      b.forEach(function (r) {
        out(padEnd(r.name, 7) + '8:' + (r.minor || 0) + '   0 ' + pad(r.size, 5) + '  0 ' + padEnd(r.type, 5) + (r.mount || ''));
      });
    },
    tail: function (args) {
      var n = 10;
      var fi = args.indexOf('-n');
      if (fi !== -1) { n = parseInt(args[fi + 1], 10) || 10; args = args.slice(0, fi).concat(args.slice(fi + 2)); }
      var f = args[0];
      var body;
      if (!f) {
        if (!stdinLines) return out(T.usage + 'tail -n <file>', 'err');
        body = stdinLines.join('\n');
      } else {
        var nd = node(resolve(f));
        if (!nd || nd.type !== 'file') return out(T.notfound + f, 'err');
        body = nd.content.replace(/\n$/, '');
      }
      body.split('\n').slice(-n).forEach(function (l) { out(l); });
    },
    journalctl: function (args) {
      var rows = FS._journal || [];
      var unit = null, fi = args.indexOf('-u');
      if (fi !== -1) unit = args[fi + 1];
      var prio = args.indexOf('-p') !== -1 ? args[args.indexOf('-p') + 1] : null;
      if (!rows.length) return out('-- No entries --');
      rows.filter(function (r) {
        if (unit && r.unit !== unit) return false;
        if (prio && r.prio !== prio) return false;
        return true;
      }).forEach(function (r) { out(r.line); });
    },
    ssh: function (args) {
      var host = args[args.length - 1];
      if (!host || host.indexOf('@') === -1) return out(T.usage + 'ssh <user>@<host>', 'err');
      out('The authenticity of host can\'t be established.');
      out('Warning: Permanently added \'' + host.split('@')[1] + '\' (ED25519) to the list of known hosts.');
      out(host.split('@')[0] + '@' + host.split('@')[1] + ':~$');
      out('(training shell: the connection is simulated)');
    },
    sshkeygen: null,
    'ssh-keygen': function (args) {
      var fi = args.indexOf('-f');
      var f = fi !== -1 ? args[fi + 1] : '~/.ssh/id_ed25519';
      var parts = resolve(f);
      var parent = node(parts.slice(0, -1));
      if (!parent || parent.type !== 'dir') return out('Saving key "' + f + '" failed: No such file or directory', 'err');
      parent.children[parts[parts.length - 1]] = { type: 'file', content: '-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQ\n-----END OPENSSH PRIVATE KEY-----\n', perm: '-rw-------' };
      parent.children[parts[parts.length - 1] + '.pub'] = { type: 'file', content: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIKodWaAmanTrainingKeyOnly ' + user + '@kod\n', perm: '-rw-r--r--' };
      out('Generating public/private ed25519 key pair.');
      out('Your identification has been saved in ' + f);
      out('Your public key has been saved in ' + f + '.pub');
    },
    crontab: function (args) {
      if (args[0] === '-l') {
        var c = FS._cron;
        if (!c) return out('no crontab for ' + user, 'err');
        return c.split('\n').forEach(function (l) { out(l); });
      }
      out(T.usage + 'crontab -l', 'err');
    },
    curl: function (args) {
      var url = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
      if (!url) return out(T.usage + 'curl -I <url>', 'err');
      var key = url.indexOf('://') === -1 ? 'http://' + url : url;
      var h = (FS._http || {})[key];
      out('HTTP/1.1 ' + (h ? h.status : '200 OK'));
      out('server: ' + (h ? h.server : 'nginx'));
      out('content-type: text/html; charset=UTF-8');
      if (h && h.header) out(h.header);
    }
  };

  var MODES = { '600': '-rw-------', '640': '-rw-r-----', '644': '-rw-r--r--', '660': '-rw-rw----', '700': '-rwx------', '755': '-rwxr-xr-x', '777': '-rwxrwxrwx' };

  COMMANDS.chmod = function (args) {
    var mode = args[0], target = args[1];
    if (!mode || !target) return out(T.usage + 'chmod <mode> <file>', 'err');
    var n = node(resolve(target));
    if (!n) return out(T.notfound + target, 'err');
    if (!MODES[mode]) return out('chmod: invalid mode: ' + mode, 'err');
    n.perm = MODES[mode];
  };

  COMMANDS.bash = function (args) {
    var f = args[0];
    if (!f) return out(T.usage + 'bash <script>', 'err');
    var n = node(resolve(f));
    if (!n || n.type !== 'file') return out(T.notfound + f, 'err');
    var argv = args.slice(1);
    var vars = {};
    var rows = n.content.split('\n');
    var outCount = 0;
    for (var i = 0; i < rows.length; i++) {
      var line = rows[i].trim();
      if (!line || line.charAt(0) === '#') continue;
      var asg = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (asg) {
        var v = asg[2].replace(/^["']|["']$/g, '');
        v = v.replace(/\$(\d)/g, function (m, d) {
          var idx = parseInt(d, 10);
          return idx === 0 ? f : (argv[idx - 1] || '');
        });
        vars[asg[1]] = v;
        continue;
      }
      var cmdline = line
        .replace(/\$(\d)/g, function (m, d) {
          var idx = parseInt(d, 10);
          return idx === 0 ? f : (argv[idx - 1] || '');
        })
        .replace(/\$@/g, argv.join(' '))
        .replace(/\$([A-Za-z_][A-Za-z0-9_]*)/g, function (m, k) { return vars[k] || ''; });
      run(cmdline, true);
      outCount++;
    }
    if (!outCount) out('(the script ran but printed nothing)');
  };


  COMMANDS.dpkg = function (args) {
    var pkgs = FS._pkgs || [];
    if (!pkgs.length) return out(T.usage + 'dpkg -l', 'err');
    if (args[0] !== '-l') return out(T.usage + 'dpkg -l', 'err');
    out('Desired=Unknown/Install/Remove/Purge/Hold');
    out('||/ Name           Version      Architecture Description');
    pkgs.forEach(function (p) {
      out('ii  ' + padEnd(p.name, 16) + padEnd(p.version, 18) + 'amd64   ' + (p.desc || ''));
    });
  };

  COMMANDS.apt = function (args) {
    var sub = args[0] || '';
    var pkgs = FS._pkgs || [];
    if (sub === 'update') {
      out('Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease');
      out('Reading package lists... Done');
      return;
    }
    if (sub === 'upgrade') {
      out('Calculating upgrade... Done');
      out('0 upgraded, 0 newly installed, 0 to remove.');
      return;
    }
    if (sub === 'list') {
      out('Listing... Done');
      (FS._upgradable || []).forEach(function (p) { out(p); });
      return;
    }
    if (sub === 'install' || sub === 'remove') {
      var name = args[1];
      if (!name) return out(T.usage + 'apt ' + sub + ' <package>', 'err');
      if (sub === 'install') {
        out('The following NEW packages will be installed:');
        out('  ' + name);
        out('Setting up ' + name + ' ...');
        pkgs.push({ name: name, version: '1.0', desc: 'installed in this session' });
      } else {
        out('The following packages will be REMOVED:');
        out('  ' + name);
      }
      return;
    }
    if (sub === 'show') {
      var name2 = args[1];
      if (!name2) return out(T.usage + 'apt show <package>', 'err');
      out('Package: ' + name2);
      out('Version: 9.6p1-3ubuntu13');
      out('Description: secure shell client and server');
      return;
    }
    out(T.usage + 'apt update | upgrade | install | remove | show | list', 'err');
  };


  COMMANDS.dig = function (args) {
    var names = FS._dns || {};
    var host = args.filter(function (a) { return a.charAt(0) !== '+' && a.charAt(0) !== '@' && a.charAt(0) !== '-'; })[0];
    if (!host) return out(T.usage + 'dig <name>', 'err');
    var reverse = args.indexOf('-x') !== -1;
    var rec = names[(reverse ? 'PTR:' : '') + host];
    var short = args.indexOf('+short') !== -1;
    if (!rec) return out(';; status: NXDOMAIN');
    if (short) return out(rec.ip);
    out(';; ->>HEADER<<- opcode: QUERY, status: NOERROR');
    out('');
    out(';; ANSWER SECTION:');
    if (reverse) out(host + '.in-addr.arpa.\t' + (rec.ttl || 300) + '\tIN\tPTR\t' + rec.ip + '.');
    else out(host + '.\t\t' + (rec.ttl || 300) + '\tIN\t' + (rec.type || 'A') + '\t' + rec.ip);
  };

  COMMANDS.ufw = function (args) {
    var f = FS._ufw;
    if (!f) return out(T.usage + 'sudo ufw status', 'err');
    if (args[0] === 'delete') {
      var port = args[args.length - 1];
      var before = f.length;
      FS._ufw = f.filter(function (r) { return r.to.indexOf(String(port)) === -1; });
      if (FS._ufw.length === before) return out('Could not delete non-existent rule', 'err');
      return out('Rule deleted');
    }
    if (args[0] !== 'status') return out(T.usage + 'sudo ufw status', 'err');
    out('Status: active');
    out('');
    out('To                         Action      From');
    out('--                         ------      ----');
    f.forEach(function (r) {
      out(padEnd(r.to, 27) + padEnd(r.action, 12) + r.from);
    });
  };

  COMMANDS.nmcli = function (args) {
    var w = FS._wifi;
    if (!w) return out(T.usage + 'nmcli device wifi list', 'err');
    if (args[0] !== 'device' || args[1] !== 'wifi' || args[2] !== 'list') {
      return out(T.usage + 'nmcli device wifi list', 'err');
    }
    out('IN-USE  BSSID              SSID            MODE   CHAN  RATE     SIGNAL  SECURITY');
    w.forEach(function (r) {
      out(padEnd(r.inuse || '', 8) + padEnd(r.bssid, 19) + padEnd(r.ssid, 16) + 'Infra  ' + pad(r.chan, 3) + '   ' + padEnd(r.rate || '130 Mbit/s', 9) + pad(r.signal, 5) + '  ' + r.security);
    });
  };

  COMMANDS.passwd = function (args) {
    var list = FS._passwd || [];
    if (!list.length) return out(T.usage + 'sudo passwd -S <user>', 'err');
    var only = args.indexOf('-S') !== -1;
    var who = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
    if (!only) return out(T.usage + 'sudo passwd -S <user>', 'err');
    if (!who) {
      list.forEach(function (r) { out(r.user + ' ' + r.status + ' ' + r.date + ' ' + r.days + ' ' + r.warn + ' ' + r.max); });
      return;
    }
    var hit = list.filter(function (r) { return r.user === who; })[0];
    if (!hit) return out('passwd: user \'' + who + '\' does not exist', 'err');
    out(hit.user + ' ' + hit.status + ' ' + hit.date + ' ' + hit.days + ' ' + hit.warn + ' ' + hit.max);
  };

  COMMANDS.gpg = function (args) {
    var sigs = FS._gpg || {};
    var f = args[args.length - 1];
    if (args[0] !== '--verify' || !f) return out(T.usage + 'gpg --verify <file>', 'err');
    var rec = sigs[f];
    if (!rec) return out('gpg: no valid OpenPGP data found.', 'err');
    if (rec.good) {
      out('gpg: Signature made Sun 20 Dec 2026 09:00:00 EET');
      out('gpg:                using EDDSA key ' + (rec.key || 'ABCD1234EF567890'));
      out('gpg: Good signature from "' + rec.from + '" [ultimate]');
    } else {
      out('gpg: Signature made Sun 20 Dec 2026 09:00:00 EET');
      out('gpg: BAD signature from "' + rec.from + '" [unknown]');
    }
  };


  COMMANDS.sudo = function (args) {
    if (!args.length) return out(T.usage + 'sudo <command>', 'err');
    var inner = args[0];
    if (inner === '-l') {
      out('User ' + user + ' may run the following commands:');
      out('    (ALL : ALL) ALL');
      return;
    }
    if (!COMMANDS[inner]) return out(T.nocommand + inner, 'err');
    COMMANDS[inner](args.slice(1), stdinLines);
  };


  COMMANDS.id = function () {
    out('uid=1000(' + user + ') gid=1000(' + user + ') groups=1000(' + user + '),27(sudo)');
  };


  COMMANDS.which = function (args) {
    var have = FS._bin || [];
    var name = args[0];
    if (!name) return out(T.usage + 'which <command>', 'err');
    if (have.indexOf(name) === -1) return out('');
    out('/usr/bin/' + name);
  };

  COMMANDS.nmap = function (args) {
    var hosts = FS._nmap || {};
    var flags = args.filter(function (a) { return a.charAt(0) === '-'; });
    var target = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
    if (!target) return out(T.usage + 'nmap <target>', 'err');
    if (flags.indexOf('-sn') !== -1) {
      out('Nmap scan report for 192.168.56.1');
      out('Host is up (0.0021s latency).');
      var me = (FS._net || {}).addr;
      if (me) {
        out('Nmap scan report for ' + me.split('/')[0]);
        out('Host is up (0.00042s latency).');
      }
      Object.keys(hosts).forEach(function (h) {
        out('Nmap scan report for ' + h);
        out('Host is up (0.0013s latency).');
      });
      out('Nmap done: ' + (Object.keys(hosts).length + ((FS._net || {}).addr ? 2 : 1)) + ' IP addresses (all up) scanned in 1.42 seconds');
      return;
    }
    var rec = hosts[target];
    if (!rec) {
      out('Note: Host seems down. If it is really up, but blocking our ping probes, try -Pn');
      return;
    }
    out('Nmap scan report for ' + target);
    out('Host is up (0.0014s latency).');
    out('Not shown: 996 closed tcp ports (reset)');
    out('PORT     STATE SERVICE');
    rec.forEach(function (p) {
      out(padEnd(p.port, 9) + padEnd(p.state, 9) + p.service);
    });
  };

  COMMANDS.tcpdump = function (args) {
    var lines = FS._pcap || [];
    if (!lines.length) return out(T.usage + 'tcpdump -r <file>', 'err');
    lines.forEach(function (l) { out(l); });
  };


  COMMANDS.rm = function (args) {
    var f = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
    if (!f) return out(T.usage + 'rm <file>', 'err');
    var parts = resolve(f);
    var parent = node(parts.slice(0, -1));
    var name = parts[parts.length - 1];
    if (!parent || !parent.children || !parent.children[name]) return out(T.notfound + f, 'err');
    if (parent.children[name].type === 'dir') return out('rm: cannot remove \'' + f + '\': Is a directory', 'err');
    delete parent.children[name];
  };

  COMMANDS.mkdir = function (args) {
    var f = args.filter(function (a) { return a.charAt(0) !== '-'; })[0];
    if (!f) return out(T.usage + 'mkdir <dir>', 'err');
    var parts = resolve(f);
    var parent = node(parts.slice(0, -1));
    var name = parts[parts.length - 1];
    if (!parent || parent.type !== 'dir') return out('mkdir: cannot create directory \'' + f + '\': No such file or directory', 'err');
    if (parent.children[name]) return out('mkdir: cannot create directory \'' + f + '\': File exists', 'err');
    parent.children[name] = { type: 'dir', children: {} };
  };

  COMMANDS.sed = function (args) {
    var inplace = args.indexOf('-i') !== -1;
    var rest = args.filter(function (a) { return a.charAt(0) !== '-'; });
    var expr = rest[0], f = rest[1];
    if (!expr || !f) return out(T.usage + "sed -i 's/old/new/' <file>", 'err');
    var m = expr.match(/^s\/(.*)\/(.*)\/(g?)$/);
    if (!m) return out('sed: expression not supported here (use s/old/new/)', 'err');
    var n = node(resolve(f));
    if (!n || n.type !== 'file') return out(T.notfound + f, 'err');
    var from = m[1], to = m[2];
    var count = 0;
    var next = n.content.split(from).join(to);
    count = n.content.split(from).length - 1;
    if (!count) return out('sed: no match found for: ' + from, 'err');
    if (inplace) n.content = next;
    else next.split('\n').forEach(function (l) { out(l); });
  };

  Object.keys(EXTRA).forEach(function (k) { if (EXTRA[k]) COMMANDS[k] = EXTRA[k]; });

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

  function run(cmdline, quiet) {
    if (!quiet) out(user + '@kod:$ ' + cmdline, 'cmd');
    var stages = cmdline.split('|');
    var stdin = null;
    for (var k = 0; k < stages.length; k++) {
      var raw = stages[k].trim().split(/\s+/).filter(function (x) { return x; }).map(function (x) {
        return x.replace(/^["']|["']$/g, '');
      });
      var parts = expand(raw);
      var cmd = parts.shift();
      if (!cmd) return;
      if (!COMMANDS[cmd]) { out(T.nocommand + cmd, 'err'); failed(); return; }
      lastOut = [];
      var before = lines.length;
      try { COMMANDS[cmd](parts, stdin); } catch (e) { out('error: ' + e.message, 'err'); }
      for (var i = before; i < lines.length; i++) {
        if (lines[i].className.indexOf('err') !== -1) { failed(); return; }
      }
      stdin = lastOut.slice();
      stdinLines = stdin;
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


  /* ================= graded lab mode ================= */
  var labRoot = document.getElementById('kod-lab');
  var LAB = labRoot ? JSON.parse(labRoot.textContent) : null;
  var labEx = null;
  var labRan = [];

  function lessonMark() {
    var el = document.querySelector('[data-lesson-id]');
    if (!el) return;
    var id = el.getAttribute('data-lesson-id');
    if (!id) return;
    try {
      var o = JSON.parse(localStorage.getItem('kod.progress.v1') || '{}') || {};
      o[id] = 1;
      localStorage.setItem('kod.progress.v1', JSON.stringify(o));
    } catch (e) {}
  }

  function labProgress() {
    try { return JSON.parse(localStorage.getItem('kod.progress.v1') || '{}') || {}; } catch (e) { return {}; }
  }

  function labSave(id) {
    var o = labProgress();
    o['lab:' + id] = 1;
    try { localStorage.setItem('kod.progress.v1', JSON.stringify(o)); } catch (e) {}
  }

  function labDone(id) { return !!labProgress()['lab:' + id]; }

  function labNode(path) { return node(path.split('/').filter(function (x) { return x; })); }

  function labTest(t) {
    if (!t) return false;
    if (t.type === 'ran') {
      var re = new RegExp(t.match);
      return labRan.some(function (c) { return re.test(c); });
    }
    var n = labNode(t.path || '');
    if (t.type === 'perm') return !!(n && n.perm === (MODES[t.mode] || ('-' + modeString(t.mode))));
    if (t.type === 'exists') return !!n;
    if (t.type === 'unit') {
      var u = (FS._units || {})[t.name];
      return !!(u && u.state === t.state);
    }
    if (t.type === 'ufw-gone') {
      return !(FS._ufw || []).some(function (r) { return r.to.indexOf(String(t.port)) !== -1; });
    }
    if (t.type === 'ps-gone') {
      return !(FS._ps || []).some(function (r) { return String(r.pid) === String(t.pid); });
    }
    if (t.type === 'gone') return !n;
    if (t.type === 'contains') return !!(n && n.type === 'file' && n.content.indexOf(t.text) !== -1);
    if (t.type === 'lines') return !!(n && n.type === 'file' && n.content.replace(/\n$/, '').split('\n').length === t.count);
    return false;
  }

  function modeString(m) {
    var map = { '600': 'rw-------', '644': 'rw-r--r--', '700': 'rwx------', '755': 'rwxr-xr-x', '777': 'rwxrwxrwx', '640': 'rw-r-----' };
    return map[m] || '';
  }

  function labLoad(i) {
    var ex = LAB.ex[i];
    if (!ex) return;
    labEx = ex;
    labRan = [];
    FS = JSON.parse(JSON.stringify(ex.fs));
    cwd = ['home', user];
    lines = [];
    solved = false;
    var box = document.getElementById('lab-mission');
    if (box) {
      box.innerHTML = '<strong>' + (LAB.ui.task) + ' ' + (i + 1) + ' / ' + LAB.ex.length + '</strong><br>' + ex.mission;
    }
    var title = document.getElementById('lab-title');
    if (title) title.textContent = ex.title;
    var hint = document.getElementById('lab-hint');
    if (hint) { hint.textContent = ex.hint || ''; hint.hidden = true; }
    var link = document.getElementById('lab-lesson');
    if (link) {
      if (ex.lesson) { link.href = ex.lesson; link.hidden = false; } else { link.hidden = true; }
    }
    var state = document.getElementById('lab-state');
    if (state) {
      if (labDone(ex.id)) { state.textContent = LAB.ui.done; state.className = 'badge done'; }
      else { state.textContent = LAB.ui.todo; state.className = 'badge soon'; }
    }
    document.querySelectorAll('[data-lab-ex]').forEach(function (el) {
      el.classList.toggle('is-current', el.getAttribute('data-lab-ex') === String(i));
      el.classList.toggle('done', labDone(LAB.ex[parseInt(el.getAttribute('data-lab-ex'), 10)].id));
    });
    var next = document.getElementById('lab-next');
    if (next) next.hidden = true;
    out(LAB.ui.welcome);
    render();
    if (input) input.focus();
  }

  function labCheck() {
    if (!labEx) return;
    if (!labTest(labEx.test)) return;
    if (!labDone(labEx.id)) {
      labSave(labEx.id);
      out(LAB.ui.solved, 'ok');
      var state = document.getElementById('lab-state');
      if (state) { state.textContent = LAB.ui.done; state.className = 'badge done'; }
      var idx = LAB.ex.indexOf(labEx);
      var el = document.querySelector('[data-lab-ex="' + idx + '"]');
      if (el) el.classList.add('done');
      var next = document.getElementById('lab-next');
      if (next && LAB.ex[idx + 1]) { next.hidden = false; next.onclick = function () { labLoad(idx + 1); }; }
      else if (next) { next.hidden = true; }
      out(LAB.ui.saved);
    }
  }

  if (LAB) {
    var oldRun = run;
    run = function (cmdline, quiet) {
      oldRun(cmdline, quiet);
      if (!quiet) { labRan.push(cmdline.trim()); labCheck(); }
    };
    document.querySelectorAll('[data-lab-ex]').forEach(function (el) {
      el.addEventListener('click', function () { labLoad(parseInt(el.getAttribute('data-lab-ex'), 10)); });
    });
    var hb = document.getElementById('lab-hintbtn');
    if (hb) hb.addEventListener('click', function () {
      var h = document.getElementById('lab-hint');
      if (h) h.hidden = !h.hidden;
    });
    var want = 0;
    var h = (location.hash || '').replace('#', '');
    if (h) {
      LAB.ex.forEach(function (e, i) { if (e.id === h) want = i; });
    }
    labLoad(want);
  }

  if (!LAB) { out(T.welcome); out(T.hint); render(); input.focus(); } else { input.focus(); }
})();
