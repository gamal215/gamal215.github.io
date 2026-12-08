/* أدوات جمال — الإعراب المساعد: تحليل مدرسي بسيط للجملة */
(function (root) {
  'use strict';

  /* ---------- قوائم ---------- */

  var PREP = ['في', 'من', 'إلى', 'على', 'عن', 'مع', 'منذ', 'حتى', 'عند', 'لدى', 'بين', 'أمام',
    'خلف', 'فوق', 'تحت', 'حول', 'ضد', 'خلال', 'نحو', 'دون', 'سوى', 'غير', 'مثل', 'خارج',
    'داخل', 'حسب', 'رغم', 'بعد', 'قبل', 'أثناء', 'عبر', 'وسط', 'إثر', 'إلى'];

  var INNA = ['إن', 'أن', 'كأن', 'لكن', 'ليت', 'لعل'];

  var KANA = ['كان', 'أصبح', 'أمسى', 'أضحى', 'ظل', 'بات', 'صار', 'ليس', 'زال', 'برح', 'فتئ', 'انفك'];

  var CONJ = ['و', 'ف', 'ثم', 'أو', 'أم', 'بل', 'لكن'];

  var NEG = ['لم', 'لن', 'لا', 'ما', 'ليس', 'قد', 'سوف', 'س'];

  var ASK = ['هل', 'أ', 'متى', 'أين', 'كيف', 'لماذا', 'كم'];

  var PRON = ['أنا', 'نحن', 'أنت', 'أنتِ', 'أنتما', 'أنتم', 'أنتن', 'هو', 'هي', 'هما', 'هم', 'هن'];

  var DEM = ['هذا', 'هذه', 'هذان', 'هاتان', 'هؤلاء', 'ذلك', 'تلك', 'أولئك'];

  var REL = ['الذي', 'التي', 'الذين', 'اللذان', 'اللتان', 'اللاتي', 'اللواتي'];

  var ADVERB = ['اليوم', 'أمس', 'غدا', 'غدًا', 'الآن', 'هنا', 'هناك', 'صباحا', 'صباحًا',
    'مساء', 'مساءً', 'دائما', 'دائمًا', 'أبدا', 'أبدًا', 'جدا', 'جدًا', 'أيضا', 'أيضًا'];

  /* أزواج: ماضٍ : مضارع */
  var VERBS = [
    ['كتب', 'يكتب'], ['قرأ', 'يقرأ'], ['درس', 'يدرس'], ['ذهب', 'يذهب'], ['لعب', 'يلعب'],
    ['فهم', 'يفهم'], ['قال', 'يقول'], ['أكل', 'يأكل'], ['شرب', 'يشرب'], ['سمع', 'يسمع'],
    ['رأى', 'يرى'], ['نظر', 'ينظر'], ['عمل', 'يعمل'], ['فتح', 'يفتح'], ['حفظ', 'يحفظ'],
    ['شرح', 'يشرح'], ['ساعد', 'يساعد'], ['نجح', 'ينجح'], ['سافر', 'يسافر'], ['عاد', 'يعود'],
    ['أخذ', 'يأخذ'], ['أعطى', 'يعطي'], ['وجد', 'يجد'], ['ظن', 'يظن'], ['علم', 'يعلم'],
    ['تكلم', 'يتكلم'], ['سأل', 'يسأل'], ['أجاب', 'يجيب'], ['بدأ', 'يبدأ'], ['انتهى', 'ينتهي'],
    ['خرج', 'يخرج'], ['دخل', 'يدخل'], ['صعد', 'يصعد'], ['نزل', 'ينزل'], ['جرى', 'يجري'],
    ['مشى', 'يمشي'], ['وقف', 'يقف'], ['نام', 'ينام'], ['استيقظ', 'يستيقظ'], ['رسم', 'يرسم'],
    ['جلس', 'يجلس'], ['ضرب', 'يضرب'], ['حمل', 'يحمل'], ['نظف', 'ينظف'], ['زرع', 'يزرع'],
    ['باع', 'يبيع'], ['اشترى', 'يشتري'], ['لبس', 'يلبس'], ['غسل', 'يغسل'], ['طبخ', 'يطبخ'],
    ['شاهد', 'يشاهد'], ['زار', 'يزور'], ['وصل', 'يصل'], ['رجع', 'يرجع'], ['سقط', 'يسقط'],
    ['طار', 'يطير'], ['سبح', 'يسبح'], ['صلى', 'يصلي'], ['بكى', 'يبكي'], ['ضحك', 'يضحك'],
    ['خاف', 'يخاف'], ['فرح', 'يفرح'], ['طلب', 'يطلب'], ['شكر', 'يشكر'], ['جمع', 'يجمع'],
    ['رتب', 'يرتب'], ['لخص', 'يلخص'], ['استمع', 'يستمع'], ['شارك', 'يشارك'], ['تعاون', 'يتعاون'],
    ['اجتهد', 'يجتهد'], ['تفوق', 'يتفوق'], ['تأخر', 'يتأخر'], ['حضر', 'يحضر'], ['غاب', 'يغيب'],
    ['صنع', 'يصنع'], ['بنى', 'يبني'], ['هدم', 'يهدم'], ['قابل', 'يقابل'], ['سلم', 'يسلم'],
    ['وزن', 'يزن'], ['قاس', 'يقيس'], ['عد', 'يعد'], ['فتح', 'يفتح'], ['أغلق', 'يغلق'],
    ['صاح', 'يصيح'], ['نادى', 'ينادي'], ['أعلن', 'يعلن'], ['قرر', 'يقرر'], ['وعد', 'يعد'],
    ['جاء', 'يجيء'], ['أتى', 'يأتي'], ['دعا', 'يدعو'], ['سعى', 'يسعى'], ['رمى', 'يرمي'],
    ['قضى', 'يقضي'], ['بقي', 'يبقى'], ['نما', 'ينمو'], ['صحا', 'يصحو'], ['حاول', 'يحاول'], ['استطاع', 'يستطيع'], ['أراد', 'يريد'], ['كره', 'يكره'], ['أحب', 'يحب']
  ];

  var PAST = {};
  var PRES = {};
  VERBS.forEach(function (p) {
    PAST[p[0]] = true;
    PRES[p[1]] = true;
    var stem = p[1].replace(/^[يتأن]/, '');
    ['ي', 'ت', 'أ', 'ن'].forEach(function (pre) { PRES[pre + stem] = true; });
  });

  /* ---------- أدوات ---------- */

  function verbForm(w) {
    if (PAST[w]) return 'past';
    if (PRES[w]) return 'present';
    var sufs = ['ون', 'ين', 'ان', 'وا', 'تم', 'تن', 'نا', 'ت', 'ن', 'ا'];
    for (var i = 0; i < sufs.length; i++) {
      var sfx = sufs[i];
      if (w.length > sfx.length + 1 && w.slice(-sfx.length) === sfx) {
        var stem = w.slice(0, w.length - sfx.length);
        if (PRES[stem]) return 'present';
        if (PAST[stem]) return 'past';
        if (/^[يتأن]/.test(stem) && PRES[stem.replace(/^[يتأن]/, 'ي')]) return 'present';
      }
    }
    return null;
  }

  var H = { fatha: '\u064E', damma: '\u064F', kasra: '\u0650', sukun: '\u0652' };

  function bare(w) {
    return String(w || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[^\u0621-\u064A]/g, '');
  }

  function has(defs, w) { return defs.indexOf(w) > -1; }

  /* شكل الكلمة لمعرفة علامة الإعراب */
  function shape(w) {
    if (/ان$/.test(w)) return 'dual';
    if (/ون$/.test(w)) return 'mp';
    if (/ين$/.test(w)) return 'mp2';
    if (/ات$/.test(w)) return 'fp';
    return 'single';
  }

  function weakEnd(w, orig) {
    if (/[\u064B\u064C\u064D]\u0627?$/.test(orig || '')) return false;
    return /[ىا]$/.test(w);
  }

  function marker(caseName, w, orig) {
    var s = shape(w);
    if (caseName === 'رفع') {
      if (s === 'dual') return { m: 'الألف', why: 'لأنه مثنى' };
      if (s === 'mp') return { m: 'الواو', why: 'لأنه جمع مذكر سالم' };
      if (weakEnd(w, orig)) return { m: 'الضمة المقدرة', why: 'لأن آخره حرف علة' };
      return { m: 'الضمة', why: s === 'fp' ? 'لأنه جمع مؤنث سالم' : '' };
    }
    if (caseName === 'نصب') {
      if (s === 'dual' || s === 'mp2') return { m: 'الياء', why: 'لأنه مثنى أو جمع مذكر سالم' };
      if (s === 'fp') return { m: 'الكسرة', why: 'لأنه جمع مؤنث سالم' };
      if (weakEnd(w, orig)) return { m: 'الفتحة المقدرة', why: 'لأن آخره حرف علة' };
      return { m: 'الفتحة', why: '' };
    }
    if (s === 'dual' || s === 'mp2') return { m: 'الياء', why: 'لأنه مثنى أو جمع مذكر سالم' };
    if (weakEnd(w, orig)) return { m: 'الكسرة المقدرة', why: 'لأن آخره حرف علة' };
    return { m: 'الكسرة', why: s === 'fp' ? 'وهو جمع مؤنث سالم يجر بالكسرة' : '' };
  }

  function irabText(role, caseName, word, orig) {
    var mk = marker(caseName, word, orig);
    var tail = ' وعلامة ' + (caseName === 'رفع' ? 'رفعه ' : caseName === 'نصب' ? 'نصبه ' : 'جره ') + mk.m +
      (mk.why ? ' ' + mk.why : '');
    return role + ' ' + (caseName === 'رفع' ? 'مرفوع' : caseName === 'نصب' ? 'منصوب' : 'مجرور') + tail;
  }

  /* ---------- التحليل ---------- */

  function analyze(text) {
    var tokens = String(text || '').split(/\s+/).filter(function (t) { return t.trim(); });
    var rows = [];
    var clause = null;      /* اسمية أو فعلية */
    var expect = 'start';   /* فاعل، مفعول، خبر، خبر إنّ، خبر كان، start */
    var after = null;       /* نوع الكلمة اللي قبل */
    var prevCase = null;    /* إعراب الكلمة السابقة للمعطوف */
    var prevKind = null;
    var hadSubject = false;
    var attachedSubject = false;
    var prevRoleText = '';

    function push(o) {
      rows.push(o);
    }

    tokens.forEach(function (raw) {
      var punct = (raw.match(/[.,،؛:!?؟»«"'()]+$/g) || [''])[0];
      var orig = punct ? raw.slice(0, raw.length - punct.length) : raw;
      var w = bare(orig);
      if (!w) return;

      /* واو أو فاء متصلة بالكلمة: «وذهب» = و + ذهب */
      if (/^[وف]/.test(w) && w.length >= 4) {
        var rest = w.slice(1);
        if (PAST[rest] || PRES[rest] || /^ال/.test(rest)) {
          push({ word: w.charAt(0), kind: 'حرف عطف', irab: 'حرف عطف مبني لا محل له من الإعراب', note: '', conf: 'مؤكد' });
          after = 'conj';
          prevKind = 'حرف';
          w = rest;
          orig = rest;
        }
      }

      var conf = 'مؤكد';
      var kind = 'اسم';
      var role = '';
      var note = '';

      /* حروف وأدوات */
      if (has(PREP, w)) {
        push({ word: w, kind: 'حرف جر', irab: 'حرف جر مبني على السكون لا محل له من الإعراب', note: 'اللي بعده اسم مجرور', conf: 'مؤكد' });
        after = 'prep';
        prevKind = 'حرف';
        return;
      }
      if (has(INNA, w)) {
        push({ word: w, kind: 'حرف ناسخ', irab: 'حرف ناسخ مبني على الفتح لا محل له من الإعراب', note: 'يرفع المبتدأ وينصب الخبر', conf: 'مؤكد' });
        after = 'inna';
        prevKind = 'حرف';
        return;
      }
      if (has(KANA, w) || PAST[w] && has(KANA, w)) {
        push({ word: w, kind: 'فعل ناسخ', irab: 'فعل ناسخ مبني على الفتح', note: 'يرفع الاسم وينصب الخبر', conf: 'مؤكد' });
        after = 'kana';
        if (!clause) clause = 'فعلية';
        prevKind = 'فعل';
        return;
      }
      if (has(CONJ, w) && w.length <= 3) {
        push({ word: w, kind: 'حرف عطف', irab: 'حرف عطف مبني لا محل له من الإعراب', note: 'اللي بعده معطوف على اللي قبله', conf: 'مؤكد' });
        after = 'conj';
        prevKind = 'حرف';
        return;
      }
      if (has(ASK, w)) {
        push({ word: w, kind: 'حرف استفهام', irab: 'حرف مبني لا محل له من الإعراب', note: '', conf: 'مؤكد' });
        after = 'ask';
        prevKind = 'حرف';
        return;
      }
      if (has(NEG, w)) {
        var negNote = w === 'لم' ? 'بيجزم المضارع' : w === 'لن' ? 'بينصب المضارع' : '';
        push({ word: w, kind: 'حرف', irab: 'حرف مبني لا محل له من الإعراب', note: negNote, conf: 'مؤكد' });
        after = w;
        prevKind = 'حرف';
        return;
      }

      /* أفعال */
      var vf = verbForm(w);
      var isPast = vf === 'past';
      var isPres = vf === 'present';
      var isImper = !isPast && !isPres && /^[ا-ي]{2,4}$/.test(w) && /^[ا-ي](ست|ن|ت)?[ا-ي]{1,3}$/.test(w) && !/^ال/.test(w) && false;

      if (isPast || isPres) {
        kind = 'فعل';
        if (!clause) clause = 'فعلية';
        if (isPast) {
          role = 'فعل ماضٍ مبني على الفتح';
          conf = 'مؤكد';
        } else {
          if (after === 'لم') { role = 'فعل مضارع مجزوم بالسكون'; }
          else if (after === 'لن') { role = 'فعل مضارع منصوب بالفتحة'; }
          else if (after === 'قد' || after === 'سوف') { role = 'فعل مضارع مرفوع بالضمة'; }
          else { role = 'فعل مضارع مرفوع وعلامة رفعه الضمة'; }
          conf = 'مؤكد';
        }
        if (/(وا|تم|تن|نا|ت)$/.test(w) && w.length > 3) {
          hadSubject = true;
          attachedSubject = true;
          note = 'الفاعل متصل بالفعل (واو الجماعة أو تاء الفاعل)';
        }
        push({ word: w, kind: kind, irab: role, note: note, conf: conf, shown: orig });
        if (clause === 'اسمية' && expect === 'خبر') {
          rows[rows.length - 1].note = 'الجملة الفعلية دي في محل رفع خبر للمبتدأ';
          expect = 'مفعول';
        } else {
          expect = 'فاعل';
        }
        after = 'verb';
        prevKind = 'فعل';
        return;
      }

      /* أسماء وأدوات مبنية */
      if (has(PRON, w)) {
        push({ word: w, kind: 'ضمير', irab: 'ضمير منفصل مبني في محل رفع مبتدأ', note: '', conf: 'غالبًا' });
        if (!clause) clause = 'اسمية';
        expect = 'خبر';
        after = 'pron';
        prevKind = 'اسم';
        prevCase = 'رفع';
        return;
      }
      if (has(DEM, w)) {
        var demRole = expect === 'start' ? 'اسم إشارة مبني في محل رفع مبتدأ' : 'اسم إشارة مبني في محل ' + (expect === 'مفعول' ? 'نصب مفعول به' : 'رفع');
        push({ word: w, kind: 'اسم إشارة', irab: demRole, note: '', conf: 'غالبًا' });
        if (!clause) clause = 'اسمية';
        expect = 'خبر';
        after = 'dem';
        prevKind = 'اسم';
        prevCase = 'رفع';
        return;
      }
      if (has(REL, w)) {
        push({ word: w, kind: 'اسم موصول', irab: 'اسم موصول مبني لا محل له من الإعراب في نفسه', note: 'وصلة الموصول بعده', conf: 'غالبًا' });
        after = 'rel';
        prevKind = 'اسم';
        return;
      }
      if (has(ADVERB, w)) {
        push({ word: w, kind: 'ظرف', irab: 'ظرف زمان منصوب وعلامة نصبه الفتحة', note: '', conf: 'غالبًا' });
        after = 'adv';
        prevKind = 'اسم';
        return;
      }

      /* اسم عادي: بنحدد موقعه */
      var definite = /^ال/.test(w) || has(DEM, w);

      if (/^(ب|ك)ال/.test(w) || /^لل/.test(w)) {
        var harf = w.charAt(0);
        push({ word: w, kind: 'اسم', irab: 'اسم مجرور بالحرف «' + harf + '» وعلامة جره الكسرة', note: 'الحرف «' + harf + '» متصل بالكلمة', conf: 'مؤكد' });
        after = 'prep';
        prevKind = 'اسم';
        prevCase = 'جر';
        return;
      }

      if (after === 'prep') {
        role = irabText('اسم', 'جر', w, orig);
        note = 'والجار والمجرور متعلقان بالفعل أو بالخبر';
        after = 'noun';
        prevCase = 'جر';
      } else if (after === 'inna') {
        role = irabText('اسم إنّ', 'نصب', w, orig);
        expect = 'خبر إنّ';
        after = 'noun';
        prevCase = 'نصب';
      } else if (after === 'kana') {
        role = irabText('اسم كان', 'رفع', w, orig);
        expect = 'خبر كان';
        after = 'noun';
        prevCase = 'رفع';
      } else if (expect === 'فاعل') {
        if (attachedSubject) {
          role = irabText('مفعول به', 'نصب', w, orig);
          note = 'الفاعل متصل بالفعل، فالاسم ده مفعول به';
          expect = 'مفعول';
          conf = 'غالبًا';
          attachedSubject = false;
        } else if (hadSubject && /^ال/.test(w)) {
          role = irabText('مفعول به', 'نصب', w, orig);
          note = 'الفاعل هنا ممكن يكون ضميرًا مستترًا، راجع الجملة';
          expect = 'مفعول';
          conf = 'راجعه';
        } else if (hadSubject) {
          role = irabText('فاعل', 'رفع', w, orig);
          note = 'فاعل جديد بعد حرف العطف';
          expect = 'مفعول';
          conf = 'غالبًا';
        } else {
          role = irabText('فاعل', 'رفع', w, orig);
          expect = 'مفعول';
          hadSubject = true;
        }
        after = 'noun';
        prevCase = 'رفع';
      } else if (expect === 'مفعول') {
        role = irabText('مفعول به', 'نصب', w, orig);
        expect = 'مفعول';
        after = 'noun';
        prevCase = 'نصب';
        conf = 'غالبًا';
      } else if (expect === 'خبر') {
        role = irabText('خبر', 'رفع', w, orig);
        after = 'noun';
        prevCase = 'رفع';
        expect = 'done';
      } else if (expect === 'خبر إنّ') {
        role = irabText('خبر إنّ', 'رفع', w, orig);
        after = 'noun';
        prevCase = 'رفع';
        expect = 'done';
      } else if (expect === 'خبر كان') {
        role = irabText('خبر كان', 'نصب', w, orig);
        after = 'noun';
        prevCase = 'نصب';
        expect = 'done';
      } else if (expect === 'start') {
        if (!clause) clause = 'اسمية';
        role = irabText('مبتدأ', 'رفع', w, orig);
        expect = 'خبر';
        after = 'noun';
        prevCase = 'رفع';
      } else if (after === 'conj' && prevCase) {
        role = irabText('معطوف', prevCase, w, orig);
        note = 'معطوف على الكلمة اللي قبله';
        after = 'noun';
        if (prevRoleText.indexOf('خبر') > -1) expect = 'خبر';
        prevCase = prevCase;
      } else if (prevKind === 'اسم' && !definite && /^ال/.test(w)) {
        role = irabText('مضاف إليه', 'جر', w, orig);
        note = 'الاسم اللي قبله مضاف (من غير «ال»)';
        after = 'noun';
        prevCase = 'جر';
        conf = 'غالبًا';
      } else if (prevKind === 'اسم' && prevCase) {
        role = irabText('نعت', prevCase, w, orig);
        note = 'بيوصف الكلمة اللي قبله، ولو مش وصف يبقى خبر تاني';
        after = 'noun';
        conf = 'غالبًا';
      } else {
        role = irabText('نعت أو خبر ثانٍ', prevCase === 'نصب' ? 'نصب' : 'رفع', w, orig);
        note = 'محتاج مراجعة: ممكن يكون نعت أو خبر تاني حسب الجملة';
        after = 'noun';
        conf = 'راجعه';
      }

      push({ word: w, kind: kind, irab: role, note: note, conf: conf, shown: orig });
      prevRoleText = role;
      prevKind = 'اسم';
    });

    return {
      clause: clause || 'اسمية',
      rows: rows
    };
  }

  var Irab = { analyze: analyze, verbs: { past: PAST, present: PRES } };
  root.Irab = Irab;
  if (typeof module !== 'undefined' && module.exports) module.exports = Irab;
})(typeof window !== 'undefined' ? window : globalThis);
