/* أدوات جمال — تفقيط الأرقام بالكلام العربي */
(function (root) {
  'use strict';

  var ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  var TEENS = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر',
    'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
  var TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var HUND = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة',
    'ثمانمئة', 'تسعمئة'];
  var SCALE = [
    null,
    { one: 'ألف', two: 'ألفان', many: 'آلاف', acc: 'ألفًا' },
    { one: 'مليون', two: 'مليونان', many: 'ملايين', acc: 'مليونًا' },
    { one: 'مليار', two: 'ملياران', many: 'مليارات', acc: 'مليارًا' }
  ];

  var CUR = {
    egp: {
      label: 'جنيه مصري',
      one: 'جنيه', two: 'جنيهان', many: 'جنيهات', acc: 'جنيهًا',
      adj: { one: 'مصري', two: 'مصريان', many: 'مصرية', acc: 'مصريًا' },
      fr: { one: 'قرش', two: 'قرشان', many: 'قروش', acc: 'قرشًا' }
    },
    sar: {
      label: 'ريال سعودي',
      one: 'ريال', two: 'ريالان', many: 'ريالات', acc: 'ريالًا',
      adj: { one: 'سعودي', two: 'سعوديان', many: 'سعودية', acc: 'سعوديًا' },
      fr: { one: 'هللة', two: 'هللتان', many: 'هللات', acc: 'هللة' }
    },
    aed: {
      label: 'درهم إماراتي',
      one: 'درهم', two: 'درهمان', many: 'دراهم', acc: 'درهمًا',
      adj: { one: 'إماراتي', two: 'إماراتيان', many: 'إماراتية', acc: 'إماراتيًا' },
      fr: { one: 'فلس', two: 'فلسان', many: 'فلوس', acc: 'فلسًا' }
    },
    kwd: {
      label: 'دينار كويتي',
      one: 'دينار', two: 'ديناران', many: 'دنانير', acc: 'دينارًا',
      adj: { one: 'كويتي', two: 'كويتيان', many: 'كويتية', acc: 'كويتيًا' },
      fr: { one: 'فلس', two: 'فلسان', many: 'فلوس', acc: 'فلسًا' }
    },
    usd: {
      label: 'دولار أمريكي',
      one: 'دولار', two: 'دولاران', many: 'دولارات', acc: 'دولارًا',
      adj: { one: 'أمريكي', two: 'أمريكيان', many: 'أمريكية', acc: 'أمريكيًا' },
      fr: { one: 'سنت', two: 'سنتان', many: 'سنتات', acc: 'سنتًا' }
    }
  };

  function join(a, b) { return a ? a + ' و' + b : b; }

  /* 0 .. 999 */
  function three(n) {
    var h = Math.floor(n / 100);
    var r = n % 100;
    var parts = [];
    if (h) parts.push(HUND[h]);
    if (r) {
      if (r < 10) parts.push(ONES[r]);
      else if (r === 10) parts.push('عشرة');
      else if (r < 20) parts.push(TEENS[r - 10]);
      else {
        var t = Math.floor(r / 10);
        var u = r % 10;
        if (u) parts.push(ONES[u]);
        parts.push(TENS[t]);
      }
    }
    return parts.join(' و');
  }

  /* المثنى يصير مجرورًا بالإضافة: ألفان ← ألفا */
  function idafa(word) {
    if (word.slice(-2) === 'ان') return word.slice(0, -2) + 'ا';
    return word;
  }

  /* تنوين النصب يختفي قبل المضاف إليه: أحد عشر ألفًا ← أحد عشر ألف */
  function dropTanween(word) {
    return word.replace(/ًا$/, '');
  }

  /* مجموعة من ١ لـ ٩٩٩ مع كلمتها (ألف، مليون، مليار) */
  function group(g, k) {
    if (k === 0) return three(g);
    var S = SCALE[k];
    var h = Math.floor(g / 100);
    var r = g % 100;
    if (g === 1) return S.one;
    if (g === 2) return S.two;
    if (r === 0) return idafa(three(g)) + ' ' + S.one;
    if (r === 1) return join(h ? three(h * 100) : '', S.one);
    if (r === 2) return join(h ? three(h * 100) : '', S.two);
    if (r <= 10) return three(g) + ' ' + S.many;
    return three(g) + ' ' + S.acc;
  }

  function words(n) {
    n = Math.floor(Math.abs(Number(n) || 0));
    if (n === 0) return 'صفر';
    var out = [];
    var i = 0;
    while (n > 0 && i < SCALE.length) {
      var g = n % 1000;
      if (g) out.unshift(group(g, i));
      n = Math.floor(n / 1000);
      i++;
    }
    return out.join(' و');
  }

  /* المبلغ مع اسم العملة بصيغة صحيحة */
  function money(i, C) {
    var A = C.adj;
    var r = i % 100;
    if (i === 1) return C.one + ' واحد' + (A ? ' ' + A.one : '');
    if (i === 2) return C.two + (A ? ' ' + A.two : '');
    if (r === 1) return words(i - 1) + ' و' + C.one + (A ? ' ' + A.one : '');
    if (r === 2) return words(i - 2) + ' و' + C.two + (A ? ' ' + A.two : '');
    if (r >= 3 && r <= 10) return words(i) + ' ' + C.many + (A ? ' ' + A.many : '');
    if (r >= 11) return words(i) + ' ' + C.acc + (A ? ' ' + A.acc : '');
    return dropTanween(idafa(words(i))) + ' ' + C.one + (A ? ' ' + A.one : '');
  }

  /* أرقام عربية أو إنجليزية ← رقم عادي */
  function normalize(str) {
    return String(str == null ? '' : str)
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[،٬,\s_]/g, '')
      .replace(/٫/g, '.');
  }

  function parse(str) {
    var s = normalize(str);
    if (!s || !/^(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
    var bits = s.split('.');
    var intPart = bits[0] || '0';
    var fracStr = bits[1] || '';
    if (intPart.length > 15) return null;
    var whole = parseInt(intPart, 10) || 0;
    var frac = 0;
    var fracRaw = 0;
    if (fracStr) {
      fracRaw = parseInt(fracStr.slice(0, 6), 10) || 0;
      var three_d = (fracStr + '000').slice(0, 3);
      frac = Math.round(parseInt(three_d, 10) / 10);
      if (frac === 100) { frac = 0; whole += 1; }
    }
    return { int: whole, frac: frac, fracRaw: fracRaw };
  }

  /* كلام عادي بدون عملة */
  function plain(str) {
    var p = parse(str);
    if (!p) return '';
    var s = words(p.int);
    if (p.fracRaw) s += ' فاصلة ' + words(p.fracRaw);
    return s;
  }

  /* تفقيط كامل */
  function tafqeet(str, code) {
    var p = parse(str);
    if (!p) return '';
    var C = CUR[code];
    if (!C) return plain(str);
    var out = [];
    if (p.int > 0 || !p.frac) out.push(money(p.int, C));
    if (p.frac > 0) out.push(money(p.frac, C.fr));
    return 'فقط ' + out.join(' و') + ' لا غير';
  }

  var T = {
    words: words,
    plain: plain,
    parse: parse,
    normalize: normalize,
    tafqeet: tafqeet,
    currencies: CUR
  };

  root.Tafqeet = T;
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
