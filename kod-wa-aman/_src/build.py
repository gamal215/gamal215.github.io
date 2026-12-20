# -*- coding: utf-8 -*-
"""Static site generator for «كود وأمان» / Kod wa Aman.

    python3 build.py            # writes the site next to this folder
    python3 build.py --out DIR  # writes somewhere else

Output is plain HTML/CSS/JS, no build step at runtime, no dependencies.
"""
import hashlib
import html
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content as C
import world as W
import glossary as G
import lessons as LS
import lessons2 as LS2
import lessons3 as LS3
import lessons4 as LS4
import lessons5 as LS5
import lessons6 as LS6
import lab as LABMOD

HERE = os.path.dirname(os.path.abspath(__file__))
SITE_DIR = os.path.dirname(HERE)          # .../kod-wa-aman
BASE = C.SITE

LANGS = ("ar", "en")
LANG_ATTR = {"ar": ("ar", "rtl"), "en": ("en", "ltr")}

FAVICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'"
           "%3E%3Ctext y='19' font-size='19'%3E%26lt;/%26gt%3C/text%3E%3C/svg%3E")

BRAND_SVG = ('<svg viewBox="0 0 24 24" fill="none" stroke="#f0a93b" stroke-width="1.8" '
             'stroke-linecap="round" aria-hidden="true"><path d="M8 7 4 12l4 5"/>'
             '<path d="M16 7l4 5-4 5"/><path d="M13.5 5 10.5 19"/></svg>')

DESC = {
    "ar": "دورة لينكس وكالي بالعربية، مجانية، من الصفر — مع مختبر آمن وتحديات قانونية.",
    "en": "A free, from-scratch Linux and Kali course in Arabic and English, with a safe lab and legal challenges.",
}


def ui(lang, key):
    return C.UI[lang][key]


def abs_url(page, lang):
    return BASE + ("" if lang == "ar" else "en/") + page


def rel(page, lang, depth):
    return ("../" * depth) + ("" if lang == "ar" else "en/") + page


def esc(s):
    return html.escape(s, quote=False)


def head(lang, page, title, desc, depth, extra_head=""):
    la, dr = LANG_ATTR[lang]
    other = "en" if lang == "ar" else "ar"
    css = ("../" * depth) + "assets/style.css"
    parts = [
        "<!doctype html>",
        '<html lang="%s" dir="%s">' % (la, dr),
        "<head>",
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        "<title>%s</title>" % esc(title),
        '<meta name="description" content="%s">' % esc(desc),
        '<meta name="theme-color" content="#0d1117">',
        '<link rel="canonical" href="%s">' % abs_url(page, lang),
        '<link rel="alternate" hreflang="ar" href="%s">' % abs_url(page, "ar"),
        '<link rel="alternate" hreflang="en" href="%s">' % abs_url(page, "en"),
        '<link rel="alternate" hreflang="x-default" href="%s">' % abs_url(page, "ar"),
        '<meta property="og:type" content="website">',
        '<meta property="og:title" content="%s">' % esc(title),
        '<meta property="og:description" content="%s">' % esc(desc),
        '<meta property="og:url" content="%s">' % abs_url(page, lang),
        '<meta property="og:locale" content="%s">' % ("ar_EG" if lang == "ar" else "en_US"),
        '<meta name="twitter:card" content="summary">',
        '<link rel="stylesheet" href="%s">' % css,
        '<link rel="icon" href="%s">' % FAVICON,
        extra_head,
        "</head>",
    ]
    return "\n".join(p for p in parts if p)


def lang_hint(lang, page, depth):
    """A dismissible bar for visitors whose browser is in the other language."""
    other = "en" if lang == "ar" else "ar"
    label = C.UI[lang]["lang_hint"]
    go = C.UI[lang]["lang_hint_go"]
    close = C.UI[lang]["lang_hint_close"]
    href = rel(page, other, depth)
    return ('<div class="langbar" data-langhint hidden><div class="wrap">'
            '<span>%s</span> <a href="%s">%s</a>'
            '<button type="button" aria-label="%s">✕</button></div></div>'
            % (esc(label), href, esc(go), esc(close)))


def header(lang, page, depth, active):
    other = "en" if lang == "ar" else "ar"
    nav = []
    for key, path in C.NAV:
        cls = ' class="on"' if key == active else ""
        nav.append('<a href="%s"%s>%s</a>' % (rel(path, lang, depth), cls, ui(lang, "nav_" + key)))
    return "\n".join([
        '<a class="skip" href="#main">%s</a>' % ui(lang, "skip"),
        lang_hint(lang, page, depth) if page == "index.html" else "",
        '<header class="site"><div class="bar">',
        '<a class="brand" href="%s">%s<span>%s</span></a>' % (rel("index.html", lang, depth), BRAND_SVG, ui(lang, "brand")),
        '<a class="lang" href="%s" hreflang="%s" lang="%s">%s</a>'
        % (rel(page, other, depth), other, other, C.UI[lang]["lang_other"]),
        '<nav class="main" aria-label="%s">%s</nav>' % (esc(ui(lang, "nav_home")), "".join(nav)),
        "</div></header>",
    ])


def footer(lang, depth):
    links = ('<div class="links">'
             '<a href="%s">%s</a><a href="%s">%s</a><a href="%s">%s</a><a href="%s">%s</a><a href="%s">%s</a>'
             '<a href="%s">%s</a></div>') % (
        rel("learn/index.html", lang, depth), ui(lang, "nav_learn"),
        rel("lab/index.html", lang, depth), ui(lang, "nav_lab"),
        rel("world/index.html", lang, depth), ui(lang, "nav_world"),
        rel("community/index.html", lang, depth), ui(lang, "nav_community"),
        rel("about/index.html", lang, depth), ui(lang, "nav_about"),
        rel("certificate/index.html", lang, depth), ui(lang, "nav_cert"),
    )
    return ('<footer class="site">%s<div>%s</div><div style="margin-top:6px;font-size:13px">%s</div></footer>'
            % (links, ui(lang, "footer"), ui(lang, "free")))



CODE_ISOLATE = "<code dir='ltr' style='unicode-bidi:isolate'>"


def isolate_code(html):
    """Latin tokens inside Arabic prose get reordered by bidi. Isolating each inline
    <code> keeps it whole and in the order it was written. <pre><code> blocks are
    already LTR and are left alone."""
    return html.replace("<pre><code>", "\x00PRECODE\x00").replace("<code>", CODE_ISOLATE).replace("\x00PRECODE\x00", "<pre><code>")


def page_shell(lang, page, depth, active, title, desc, body, extra_head="", extra_scripts=""):
    js = ('<script src="%s" defer></script>' % (("../" * depth) + "assets/app.js"))
    return isolate_code("\n".join([
        head(lang, page, title, desc, depth, extra_head),
        "<body>",
        header(lang, page, depth, active),
        '<main class="wrap" id="main">',
        body,
        "</main>",
        footer(lang, depth),
        js,
        extra_scripts,
        "</body>",
        "</html>",
        "",
    ]))


def lessons_json(lang, depth):
    """Ordered lesson list for the continue-card (read by app.js)."""
    import json
    items = []
    for li, lvl in enumerate(C.LEVELS):
        for ei, ep in enumerate(lvl["episodes"]):
            lid = "l%d-%d" % (li, ei + 1)
            items.append({
                "id": lid,
                "title": ep[0] if lang == "ar" else ep[1],
                "href": rel("lesson/%s/index.html" % C.READY[(li, ei)], lang, depth) if (li, ei) in C.READY else "",
                "ready": 1 if (li, ei) in C.READY else 0,
            })
    return '<script type="application/json" id="kod-lessons">%s</script>' % json.dumps(items, ensure_ascii=False)


# ------------------------------------------------------------------ home
def build_home(lang):
    page, depth = "index.html", (0 if lang == "ar" else 1)
    t = C.UI[lang]
    n_ready = len(C.READY)
    n_levels = len(C.LEVELS)
    of_word = "من" if lang == "ar" else "of"
    levels = []
    for lvl in C.LEVELS:
        levels.append(
            '<div class="card lvl">'
            '<div class="num">%s</div><div>'
            "<h3 style=\"margin-top:0\">%s <span class=\"badge\">%s</span></h3>"
            '<p style="margin:4px 0">%s</p>'
            '<p style="margin:4px 0;color:var(--dim)"><strong>%s</strong> %s</p>'
            "</div></div>" % (
                lvl["num"] if lang == "ar" else lvl["num_en"],
                lvl["title"] if lang == "ar" else lvl["title_en"],
                lvl["badge"] if lang == "ar" else lvl["badge_en"],
                lvl["desc"] if lang == "ar" else lvl["desc_en"],
                t["after_level"], lvl["outcome"] if lang == "ar" else lvl["outcome_en"],
            ))

    ch = []
    for c in C.CHALLENGES:
        ch.append(
            '<a class="card link" href="%s">'
            '<span class="tag">%s</span>'
            '<h3 style="margin:8px 0 4px">%s</h3>'
            '<p style="margin:0;color:var(--dim)">%s</p>'
            '<p style="margin:8px 0 0;color:var(--dim);font-size:14px">⏱ %s · %s</p>'
            "</a>" % (
                rel("challenges/%s/index.html" % c["slug"], lang, depth), c["tag"],
                c["title"] if lang == "ar" else c["title_en"],
                c["desc"] if lang == "ar" else c["desc_en"],
                c["minutes"] if lang == "ar" else c["minutes_en"],
                t[c["diff"]],
            ))

    if lang == "ar":
        hero = """
<section class="hero">
  <h1>لينكس وكالي بالعربية، من الصفر — مجانًا.</h1>
  <p class="lead">%s درسًا على %s مستويات، كتبناها ولم ننقلها. مع مختبر آمن على جهازك،
  وتحديات قانونية على بيئتنا، وخريطة للمشهد العالمي الذي يُتحدَّث عنه.</p>
  <div class="stats">
    <div class="stat"><b>%s</b>درسًا</div>
    <div class="stat"><b>%s</b>مستويات</div>
    <div class="stat"><b>٣</b>تحديات عملية</div>
    <div class="stat"><b>٢</b>لغة: عربي وإنجليزي</div>
  </div>
  <div class="cta">
    <a class="btn" href="learn/index.html">ابدأ المسار</a>
    <a class="btn ghost" href="lab/index.html">جهّز مختبرك الآمن</a>
    <a class="btn ghost" href="world/index.html">اطّلع على خريطة عالم الأمن</a>
  </div>
  <div class="rule warn">
    <strong>قبل أي شيء:</strong> كل ما هنا تعليمي ودفاعي. تجربة أي شبكة أو جهاز لا تملكه
    جريمة في القانون المصري وفي كل مكان. جرّب على مختبرك فقط.
  </div>
</section>""" % (n_ready, n_levels, n_ready, n_levels)
        continue_card = ('<div class="card" data-continue data-continue-label="أكمل من هنا" '
                         'data-continue-note="يُحفظ التقدّم على جهازك فقط. بلا تسجيل وبلا بريد إلكتروني." '
                         'data-open-label="افتح الدرس"></div>')
        faq = """
<h2>أسئلة متكررة</h2>
<div class="card">
  <h3 style="margin-top:0">هل أحتاج إلى التسجيل؟</h3>
  <p style="margin-bottom:0">لا. لا حساب ولا بريد إلكتروني. يُحفظ التقدّم على جهازك، وإذا مسحت بيانات المتصفح يضيع — ولا يُرسل شيء إلى أي سيرفر.</p>
</div>
<div class="card">
  <h3 style="margin-top:0">هل أحتاج جهازًا قويًا؟</h3>
  <p style="margin-bottom:0">لا للمستويين الأولين. طرفية على أي توزيعة لينكس أو WSL تكفي. الأجهزة الوهمية تلزم من المستوى الثالث، و٤ جيجابايت من الذاكرة تعمل، لكن ببطء.</p>
</div>
<div class="card">
  <h3 style="margin-top:0">هل أستطيع التعلّم بالإنجليزية؟</h3>
  <p style="margin-bottom:0">نعم — زر <strong>English</strong> أعلى كل صفحة، والموقع كامل بالإنجليزية بنفس المحتوى والمسارات.</p>
</div>"""
        sec_path, sec_ch, sec_start = "المسار", "التحديات", "من أين تبدأ اليوم"
        start_card = ('<h3 style="margin-top:0">الدرس الأول: ما هو لينكس ولماذا تعمل به كل السيرفرات</h3>'
                      "<p>عشر دقائق تنفعك أكثر من عشرة كورسات. ابدأ بها ثم نفّذ أول تمرين.</p>"
                      '<a class="btn small" href="lesson/linux-01/index.html">افتح الدرس</a>')
    else:
        hero = """
<section class="hero">
  <h1>Linux and Kali, from zero — free.</h1>
  <p class="lead">%s lessons across %s levels, written by us rather than copied. A safe lab on your own machine,
  legal challenges on our own environment, and a map of the world everyone keeps talking about.</p>
  <div class="stats">
    <div class="stat"><b>%s</b>lessons</div>
    <div class="stat"><b>%s</b>levels</div>
    <div class="stat"><b>3</b>hands-on challenges</div>
    <div class="stat"><b>2</b>languages: Arabic and English</div>
  </div>
  <div class="cta">
    <a class="btn" href="en/learn/index.html">Start the path</a>
    <a class="btn ghost" href="en/lab/index.html">Set up your lab</a>
    <a class="btn ghost" href="en/world/index.html">See the security map</a>
  </div>
  <div class="rule warn">
    <strong>Before anything else:</strong> everything here is educational and defensive. Testing any network or
    device that is not yours is a crime in Egypt and almost everywhere else. Test your own lab, nothing else.
  </div>
</section>""" % (n_ready, n_levels, n_ready, n_levels)
        continue_card = ('<div class="card" data-continue data-continue-label="Continue here" '
                         'data-continue-note="Progress is saved on your device only. No sign-up, no email." '
                         'data-open-label="Open lesson"></div>')
        faq = """
<h2>Questions people ask</h2>
<div class="card">
  <h3 style="margin-top:0">Do I need to sign up?</h3>
  <p style="margin-bottom:0">No. No account, no email. Progress is stored in your browser and disappears if you clear it — nothing is sent to a server.</p>
</div>
<div class="card">
  <h3 style="margin-top:0">Do I need a powerful machine?</h3>
  <p style="margin-bottom:0">Not for the first two levels: a terminal on any Linux install or WSL is enough. Virtual machines start to matter at level 3, and 4 GB of RAM works, slowly.</p>
</div>
<div class="card">
  <h3 style="margin-top:0">Can I read it in Arabic?</h3>
  <p style="margin-bottom:0">Yes — the <strong>العربية</strong> button sits at the top of every page, and the whole site is mirrored in Arabic with the same lessons and paths.</p>
</div>"""
        sec_path, sec_ch, sec_start = "The path", "Challenges", "Start here today"
        start_card = ('<h3 style="margin-top:0">Lesson one: what Linux is, and why every server runs it</h3>'
                      "<p>Ten minutes that will do more for you than ten courses. Start there, then do the exercise.</p>"
                      '<a class="btn small" href="lesson/linux-01/index.html">Open the lesson</a>')

    if lang == "en":
        hero = (hero
                .replace('href="en/learn/index.html"', 'href="%s"' % rel("learn/index.html", lang, depth))
                .replace('href="en/lab/index.html"', 'href="%s"' % rel("lab/index.html", lang, depth))
                .replace('href="en/world/index.html"', 'href="%s"' % rel("world/index.html", lang, depth)))

    body = "\n".join([
        hero,
        continue_card,
        "<h2>%s</h2>" % sec_path,
        "\n".join(levels),
        '<p><a class="btn ghost small" href="%s">%s</a></p>' % (rel("learn/index.html", lang, depth), "المسار الكامل" if lang == "ar" else "See the full path"),
        "<h2>%s</h2>" % sec_ch,
        '<div class="grid">%s</div>' % "".join(ch),
        "<h2>%s</h2>" % sec_start,
        '<div class="card">%s</div>' % start_card,
        '<div class="card"><h3 style="margin-top:0">%s</h3><p style="margin:6px 0 10px">%s</p>'
        '<a class="btn small" href="%s">%s</a></div>'
        % (("أو جرّب دون تثبيت أي شيء" if lang == "ar" else "Or try it with nothing installed"),
           ("الطرفية داخل المتصفح: نظام ملفات وهمي وأوامر حقيقية، وأول تمرين فيه flag."
            if lang == "ar" else
            "The terminal in the tab: a simulated filesystem, real commands, and a first exercise with a flag."),
           rel("lab/shell/index.html", lang, depth),
           ("افتح الطرفية" if lang == "ar" else "Open the terminal")),
        faq,
        lessons_json(lang, depth),
    ])

    ld = ('<script type="application/ld+json">{"@context":"https://schema.org","@type":"Course",'
          '"name":"%s","description":"%s","inLanguage":["ar","en"],'
          '"provider":{"@type":"Person","name":"Gamal Ayman","url":"https://gamal215.github.io/"},'
          '"isAccessibleForFree":true,"hasCourseInstance":{"@type":"CourseInstance",'
          '"courseMode":"online","courseWorkload":"PT12H"}}</script>'
          % (esc("كود وأمان — لينكس وكالي بالعربية" if lang == "ar" else "Kod wa Aman — Linux and Kali"),
             esc(DESC[lang])))

    title = ("لينكس وكالي بالعربية — كود وأمان" if lang == "ar"
             else "Linux and Kali from zero — Kod wa Aman")
    return page_shell(lang, page, depth, "home", title, DESC[lang], body, extra_head=ld)


# ------------------------------------------------------------------ learn
def build_learn(lang):
    page, depth = "learn/index.html", (1 if lang == "ar" else 2)
    t = C.UI[lang]
    of_word = "من" if lang == "ar" else "of"
    blocks = []
    n = 0
    for li, lvl in enumerate(C.LEVELS):
        rows = []
        ready_n = sum(1 for _ei, _ep in enumerate(lvl["episodes"]) if C.READY.get((li, _ei)))
        for ei, ep in enumerate(lvl["episodes"]):
            n += 1
            lid = "l%d-%d" % (li, ei + 1)
            title = ep[0] if lang == "ar" else ep[1]
            mins = ep[2] if lang == "ar" else ep[3]
            slug = C.READY.get((li, ei))
            ready = bool(slug)
            num = ("%d" % n)
            if ready:
                inner = ('<a href="%s">%s</a>' % (rel("lesson/%s/index.html" % slug, lang, depth), esc(title)))
                state = ('<span class="badge ready" data-state data-done-label="%s" data-todo-label="%s" '
                         'data-todo-class="ready">%s</span>'
                         % (t["done_label"], t["ready"], t["ready"]))
            else:
                inner = esc(title)
                state = ('<span class="badge soon" data-state data-done-label="%s" data-todo-label="%s" '
                         'data-todo-class="soon">%s</span>'
                         % (t["done_label"], t["soon"], t["soon"]))
            rows.append(
                '<li data-lesson="%s" data-level="%d" data-ready="%d" data-search-text="%s">'
                '<span class="n" aria-hidden="true">%s</span>'
                '<span class="t">%s<span class="meta"><span>⏱ %s</span>%s</span></span>'
                "</li>" % (lid, li, 1 if ready else 0, esc(title + " " + lvl["title"] + " " + lvl["title_en"]), num, inner, esc(mins), state))

        blocks.append(
            '<section data-levelblock>'
            '<div class="lvlhead"><h2>%s %s — %s</h2>'
            '<span class="badge">%s</span><span class="badge">%s</span></div>'
            '<div class="progressline" data-levelbar="%d" data-of="%s"><span>%s</span><div class="bar-track">'
            '<div class="bar-fill"></div></div><span data-count>0 %s %d</span></div>'
            '<p style="color:var(--dim);margin:6px 0 0">%s</p>%s'
            '<ul class="lessons">%s</ul></section>' % (
                t["level_word"], lvl["num"] if lang == "ar" else lvl["num_en"],
                esc(lvl["title"] if lang == "ar" else lvl["title_en"]),
                lvl["badge"] if lang == "ar" else lvl["badge_en"],
                t[lvl["diff"]],
                li, of_word, t["progress"], of_word, ready_n,
                esc(lvl["desc"] if lang == "ar" else lvl["desc_en"]),
                ('<p class="coming">%s</p>' % (("%d دروس قادمة" % (len(lvl["episodes"]) - ready_n)) if lang == "ar"
                 else ("%d lessons coming" % (len(lvl["episodes"]) - ready_n)))) if len(lvl["episodes"]) - ready_n > 0 else "",
                "".join(rows),
            ))

    total = sum(1 for li, l in enumerate(C.LEVELS) for ei, _e in enumerate(l["episodes"]) if C.READY.get((li, ei)))
    lead = ("سِر بالترتيب. المستويان ٠ و١ هما ما يجعل الناس يكملون — لا تتخطَّهما."
            if lang == "ar" else
            "Take it in order. Levels 0 and 1 are what make people finish — do not skip them.")

    body = "\n".join([
        "<h1>%s</h1>" % ("مسار التعلّم" if lang == "ar" else "The learning path"),
        '<p class="lead">%s</p>' % lead,
        '<div class="card"><div class="progressline" data-totalbar data-of="%s"><strong>%s</strong>'
        '<div class="bar-track"><div class="bar-fill"></div></div>'
        "<span data-count>0 %s %d</span></div>"
        '<p style="margin:6px 0 0;color:var(--dim);font-size:14px">%s</p></div>'
        % (of_word, t["progress"], of_word, total, esc(t["continue_note"])),
        '<div class="search"><div class="searchrow">'
        '<input type="search" data-search placeholder="%s" aria-label="%s">'
        '<span class="count"><b data-searchcount>%d</b> %s</span></div>'
        '<p data-searchempty style="display:none;color:var(--dim)">%s</p></div>'
        % (esc(t["search_ph"]), esc(t["search_ph"]), total, esc(t["search_count"]), esc(t["no_results"])),
        "\n".join(blocks),
        '<div class="rule"><strong>%s</strong> %s</div>' % (
            ("الترتيب ليس اختياريًا:" if lang == "ar" else "Order is not optional:"),
            ("كل مستوى مبني على ما قبله. إن كنت تعرف شيئًا، فاعمل تمرين المستوى بسرعة وأكمل، ولا تتخطّه."
             if lang == "ar" else
             "Every level builds on the one before. If you already know something, do that level's exercise quickly and move on; do not skip it.")),
    ])

    title = ("مسار التعلّم — كود وأمان" if lang == "ar" else "The learning path — Kod wa Aman")
    return page_shell(lang, page, depth, "learn", title, DESC[lang], body)


# ------------------------------------------------------------------ lesson
def build_lesson(lang):
    page, depth = "lesson/linux-01/index.html", (2 if lang == "ar" else 3)
    t = C.UI[lang]
    L = C.LESSON1[lang]

    objs = "".join("<li>%s</li>" % esc(o) for o in L["objectives"])

    body_parts = []
    for kind, val in L["body"]:
        if kind == "pre":
            body_parts.append("<pre><code>%s</code></pre>" % val)
        elif kind in ("h2", "p"):
            body_parts.append("<%s>%s</%s>" % (kind, val, kind))
        elif kind == "ol":
            body_parts.append("<ol>%s</ol>" % "".join("<li>%s</li>" % i for i in val))
        elif kind == "table":
            head_row = "".join("<th>%s</th>" % esc(c) for c in val[0])
            rows = "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % esc(c) for c in r) for r in val[1:])
            body_parts.append("<table><tr>%s</tr>%s</table>" % (head_row, rows))
        elif kind == "exercise":
            body_parts.append('<div class="card"><ol style="margin:0">%s</ol></div>'
                              % "".join("<li>%s</li>" % i for i in val))

    mark = ('<div class="donebtn"><button class="btn" type="button" data-donebtn="l0-1" '
            'aria-pressed="false" data-off-label="%s" data-on-label="%s">%s</button>'
            '<span style="color:var(--dim);font-size:14px">%s</span></div>'
            % (esc(t["mark_done"]), esc(t["marked"]), esc(t["mark_done"]), esc(t["continue_note"])))

    body = "\n".join([
        '<p style="margin-top:20px"><a href="%s">%s</a></p>' % (rel("learn/index.html", lang, depth), t["back_path"]),
        "<h1>%s</h1>" % esc(L["title"]),
        '<div class="lessonmeta"><span class="badge ready">%s</span><span class="badge">⏱ %s</span></div>'
        % (esc(L["subtitle"]), esc(L["time"])),
        '<div class="objectives"><h2>%s</h2><ul>%s</ul></div>'
        % ("ماذا تخرج به من الدرس" if lang == "ar" else "What you take from this lesson", objs),
        '<div class="card" style="text-align:center;color:var(--dim)">%s</div>' % esc(L["video_note"]),
        "\n".join(body_parts),
        mark,
        '<div class="lessonnav">'
        '<a class="btn ghost small" href="%s">%s</a>'
        '<a class="btn ghost small is-disabled" href="#" aria-disabled="true">%s</a></div>'
        % (rel("learn/index.html", lang, depth), t["prev_lesson"], t["next_lesson"]),
    ])

    title = ("%s — كود وأمان" % L["title"] if lang == "ar" else "%s — Kod wa Aman" % L["title"])
    return page_shell(lang, page, depth, "learn", title, L["objectives"][0], body)


# ------------------------------------------------------------------ challenges
def build_challenges(lang):
    page, depth = "challenges/index.html", (1 if lang == "ar" else 2)
    t = C.UI[lang]
    cards = []
    for c in C.CHALLENGES:
        cards.append(
            '<a class="card link" href="%s"><span class="tag">%s</span>'
            '<h3 style="margin:8px 0 4px">%s</h3>'
            '<p style="margin:0;color:var(--dim)">%s</p>'
            '<p style="margin:8px 0 0;color:var(--dim);font-size:14px">⏱ %s · %s</p></a>' % (
                rel("challenges/%s/index.html" % c["slug"], lang, depth), c["tag"],
                c["title"] if lang == "ar" else c["title_en"],
                c["desc"] if lang == "ar" else c["desc_en"],
                c["minutes"] if lang == "ar" else c["minutes_en"], t[c["diff"]]))

    if lang == "ar":
        lead = "ثلاثة تحديات على بيئتنا نحن. كل واحد يعلّمك شيئًا واحدًا، وكلها قانونية بالكامل."
        warn = ('<strong>قبل أن تبدأ:</strong> كل تحدٍّ هنا على مختبر بنيناه نحن. لا هدف حقيقي، '
                "وممنوع أي خطوة منه على شبكة شخص آخر. القانون المصري يعتبر هذا جريمة، وأنت مسؤول عما تفعله.")
        h2 = "كيف تُحل"
        h1 = "التحديات"
    else:
        lead = "Three challenges on an environment we built. Each teaches one thing, and all of them are legal."
        warn = ('<strong>Before you start:</strong> every challenge here runs on a lab we built. There is no real target, '
                "and no step from any of them belongs on someone else's network. Egyptian law treats that as a crime, and you are responsible for what you do.")
        h2 = "How a challenge works"
        h1 = "Challenges"

    body = "\n".join([
        "<h1>%s</h1>" % h1,
        '<p class="lead">%s</p>' % lead,
        '<div class="rule warn">%s <a href="%s">%s</a></div>'
        % (warn, rel("lab/index.html", lang, depth), "جهّز مختبرك الآمن" if lang == "ar" else "Set up your safe lab"),
        '<div class="grid">%s</div>' % "".join(cards),
        "<h2>%s</h2>" % h2,
        '<div class="card"><ol style="margin:0">%s</ol></div>'
        % "".join("<li>%s</li>" % esc(s) for s in C.CHALLENGE_STEPS[lang]),
    ])
    title = ("التحديات — كود وأمان" if lang == "ar" else "Challenges — Kod wa Aman")
    return page_shell(lang, page, depth, "challenges", title, DESC[lang], body)


def build_challenge(lang, c):
    page, depth = "challenges/%s/index.html" % c["slug"], (2 if lang == "ar" else 3)
    t = C.UI[lang]
    title = c["title"] if lang == "ar" else c["title_en"]
    desc = c["desc"] if lang == "ar" else c["desc_en"]
    hint = c["hint"] if lang == "ar" else c["hint_en"]
    fname, ar_btn, en_btn, ar_note, en_note = c["file"]
    btn = ar_btn if lang == "ar" else en_btn
    note = ar_note if lang == "ar" else en_note

    if lang == "ar":
        golden = ('<strong>القاعدة الذهبية:</strong> هذا التحدي على بيئة بنيناها نحن. لا هدف حقيقي هنا، '
                  "وممنوع تطبيق أي خطوة منه على شبكة أو جهاز ليس لك.")
        h_file, h_hint, h_flag, h_stuck = "الملف" if c["slug"] != "open-door" else "التطبيق", "تلميح", "ابعت الـflag", "لو وقفت"
        flag_note = "الـflag شكله <code>KOD{...}</code>. يُتحقق منه في المتصفح، ولا يُرسل أي شيء إلى سيرفر."
        ok, bad = "صحيح ✅ حُلّ التحدي.", "غير صحيح. جرّب مرة أخرى."
        stuck = ('اكتب سؤالك في <a href="%s">المنتدى</a> واذكر اسم التحدي. لا كشف للحل — التلميحات فقط.'
                 % rel("community/index.html", lang, depth))
        back = "→ كل التحديات"
        req = ""
    else:
        golden = ('<strong>The golden rule:</strong> this challenge runs on an environment we built. There is no real '
                  "target here, and no step from it belongs on a network or device that is not yours.")
        h_file, h_hint, h_flag, h_stuck = "The file" if c["slug"] != "open-door" else "The app", "Hint", "Submit the flag", "If you are stuck"
        flag_note = "The flag looks like <code>KOD{...}</code>. It is checked in your browser; nothing is sent to a server."
        ok, bad = "Correct ✅ Challenge solved.", "Not right. Try again."
        stuck = ('Ask in the <a href="%s">community</a> and name the challenge. No spoilers — hints only.'
                 % rel("community/index.html", lang, depth))
        back = "→ All challenges"
        req = ""

    if c["slug"] == "log-trace":
        req = ('<h2>%s</h2><div class="card"><ol style="margin:0">%s</ol>'
               '<p style="margin-bottom:0;color:var(--dim)">%s</p></div>'
               % (("المطلوب" if lang == "ar" else "What to find"),
                  "".join("<li>%s</li>" % x for x in (
                      ["اعرف عنوان IP المهاجم.", "اعرف أول طلب في محاولة الاختراق.", "اعرف الخطأ في السيرفر الذي سمح للمحاولة بالنجاح."]
                      if lang == "ar" else
                      ["Find the attacker's IP address.", "Find the first request of the attack.", "Identify the server mistake that let the attempt work."])),
                  ("الـflag شكله <code>KOD{IP}</code> — حط عنوان الـIP مكان IP." if lang == "ar"
                   else "The flag looks like <code>KOD{IP}</code> — put the IP address where IP is.")))

    file_href = rel("challenges/%s/%s" % (c["slug"], fname), lang, depth)
    body = "\n".join([
        '<p style="margin-top:20px"><a href="%s">%s</a></p>' % (rel("challenges/index.html", lang, depth), back),
        "<h1>%s</h1>" % esc(title),
        '<p><span class="tag">%s</span> <span class="badge">%s</span> <span class="badge">⏱ %s</span></p>'
        % (c["tag"], t[c["diff"]], esc(c["minutes"] if lang == "ar" else c["minutes_en"])),
        '<div class="rule warn">%s</div>' % golden,
        "<p>%s</p>" % esc(desc),
        "<h2>%s</h2>" % h_file,
        '<div class="card"><p style="margin-top:0"><a class="btn small" href="%s"%s>%s</a></p>'
        '<p style="color:var(--dim);margin-bottom:0">%s</p></div>'
        % (file_href, "" if fname == "app.html" else " download", esc(btn), esc(note)),
        req,
        "<h2>%s</h2>" % h_hint,
        '<div class="card"><p style="margin:0">%s</p></div>' % esc(hint),
        "<h2>%s</h2>" % h_flag,
        '<div class="card"><p style="margin-top:0;color:var(--dim)">%s</p>'
        '<form data-flag="%s" data-ok="%s" data-bad="%s" onsubmit="return checkFlag(event)">'
        '<input type="text" name="flag" placeholder="KOD{...}" autocomplete="off" spellcheck="false" aria-label="flag">'
        '<p style="margin:10px 0 0"><button class="btn" type="submit">%s</button>'
        '<span data-result style="margin-inline-start:10px" aria-live="polite"></span></p></form></div>'
        % (flag_note, c["flag"], esc(ok), esc(bad), "تحقّق" if lang == "ar" else "Check"),
        "<h2>%s</h2>" % h_stuck,
        '<div class="card"><p style="margin:0">%s</p></div>' % stuck,
    ])

    title_full = ("%s — كود وأمان" % title if lang == "ar" else "%s — Kod wa Aman" % title)
    return page_shell(lang, page, depth, "challenges", title_full, desc, body)


# ------------------------------------------------------------------ lab / community / about
LAB = {
    "ar": {
        "h1": "مختبرك الآمن",
        "warn": ('<strong>اقرأ هذا أولًا.</strong> أي اختبار على شبكة أو جهاز ليس لك، حتى لو «تجربة صغيرة»، '
                 "جريمة في القانون المصري (قانون مكافحة جرائم تقنية المعلومات) وفي كل الدول تقريبًا، "
                 "وقد يتحول إلى قضية وأنت لا تنتبه. كل التطبيق هنا على جهازك أنت، على أجهزة وهمية داخله."),
        "need": "ما الذي تحتاجه",
        "need_items": [
            "جهاز فيه ٨ جيجا رام أو أكثر (٤ ممكنة لكنها ستكون بطيئة).",
            "VirtualBox — مجاني ومفتوح المصدر.",
            "صورة أوبنتو — مجانية من الموقع الرسمي.",
            "بعد المستوى ٣: أجهزة تدريب مخصصة للاختبار (مثل DVWA وMetasploitable) تُنزَّل على الجهاز الوهمي نفسه.",
        ],
        "steps": "الخطوات",
        "steps_items": [
            "نزّل VirtualBox وثبّته.",
            "اعمل جهاز وهمي جديد واختار صورة أوبنتو.",
            "خذ «snapshot» قبل أي تجربة، تعود به في ثانية إن خرب شيء.",
            "أنشئ شبكة داخلية (Host-only) بين أجهزتك الوهمية: بهذا تبقى التجارب معزولة عن شبكتك الحقيقية.",
        ],
        "rule": ('<strong>قاعدة ثابتة:</strong> «لا هدف غير مختبرك». إن لم تكن متأكدًا أن الجهاز لك، فلا تفعل شيئًا.'),
        "weak_h": "ليس لديك جهاز قوي؟",
        "weak": ("يمكنك أن تبدأ بالطرفية على أي لينكس، أو حتى WSL على ويندوز، للمستويين ٠ و١. الأجهزة الوهمية تلزم من المستوى ٣."),
    },
    "en": {
        "h1": "Your safe lab",
        "warn": ('<strong>Read this first.</strong> Testing any network or device that is not yours — even “a small test” — '
                 "is a crime under Egypt's cybercrime law and in almost every country, and it can turn into a case before "
                 "you notice. Everything you practise here happens on your own machine, inside virtual machines."),
        "need": "What you need",
        "need_items": [
            "A machine with 8 GB of RAM or more (4 GB works, slowly).",
            "VirtualBox — free and open source.",
            "An Ubuntu image — free from the official site.",
            "From level 3: practice targets built for testing (DVWA, Metasploitable) installed on the same virtual machine.",
        ],
        "steps": "The steps",
        "steps_items": [
            "Download VirtualBox and install it.",
            "Create a new virtual machine and point it at the Ubuntu image.",
            "Take a snapshot before anything you try — one second to roll back when something breaks.",
            "Put your virtual machines on a host-only network, so experiments stay away from your real network.",
        ],
        "rule": ('<strong>A fixed rule:</strong> “no target but your lab”. If you are not certain the machine is yours, do nothing.'),
        "weak_h": "No powerful machine?",
        "weak": ("A terminal on any Linux install, or WSL on Windows, carries you through levels 0 and 1. Virtual machines matter from level 3."),
    },
}

COMMUNITY = {
    "ar": {
        "h1": "المنتدى",
        "lead": "أسئلة، حلول، وأفكار — من غير تعقيد ومن غير فلوس.",
        "note": ('<strong>بصراحة:</strong> المنتدى لم يُفتح بعد. وإلى أن يوجد مكان مخصص للأسئلة، '
                 "يُرسل أي سؤال على صفحة المشاكل في GitHub، ونجيب هناك."),
        "btn": "افتح صفحة الأسئلة",
        "rules_h": "قواعد بسيطة",
        "rules": [
            "لا كشف لحلول التحديات — تلميحات فقط.",
            "لا كلام عن اختراق جهة حقيقية، ولا روابط لأسواق أو أدوات غير قانونية.",
            "السؤال الغامض يأخذ وقتًا أطول — اكتب ما فعلته وما ظهر لك.",
        ],
        "else_h": "وفي نفس الوقت",
        "else": [
            ("الخريطة", "خريطة عالم الأمن: أين كان كل منهم، وما الذي جرى، وما الدرس.", "world/index.html"),
            ("المختبر", "جهّز بيئة آمنة على جهازك قبل أي تمرين.", "lab/index.html"),
            ("عن الموقع", "سياسة المحتوى، ومين ورا المشروع.", "about/index.html"),
        ],
    },
    "en": {
        "h1": "Community",
        "lead": "Questions, solutions and ideas — no friction, no money.",
        "note": ('<strong>Straight answer:</strong> the forum is not open yet. Until there is a dedicated place for '
                 "questions, ask on the GitHub issues page and we answer there."),
        "btn": "Open the questions page",
        "rules_h": "A few rules",
        "rules": [
            "No spoiling challenge answers — hints only.",
            "Nothing about attacking a real organisation, and no links to markets or unlawful tools.",
            "A vague question takes longer — write what you did and what you saw.",
        ],
        "else_h": "Meanwhile",
        "else": [
            ("The map", "The security world map: who was where, what happened, what it teaches.", "world/index.html"),
            ("The lab", "Set up a safe environment before you practise.", "lab/index.html"),
            ("About", "Content policy, and who is behind this.", "about/index.html"),
        ],
    },
}

ABOUT = {
    "ar": {
        "h1": "عن كود وأمان",
        "lead": "قناة وموقع بيعليمك لينكس والأمن بالعربي، من الصفر، وببلاش.",
        "policy_h": "سياسة المحتوى",
        "policy": [
            ("تعليمي ودفاعي.", "نشرح كيف تحدث الهجمة لتحمي نفسك، لا لتعتدي على أحد."),
            ("لا هدف حقيقي.", "كل التطبيق على مختبر يعمل على جهازك."),
            ("القانون.", "الاختبار على أنظمة ليست لك جريمة. لا استثناء ولا «لكن للتجربة»."),
            ("الديب ويب.", "نشرح كيف يعمل وكيف يُتتبَّع فيه وكيف تتحمى منه — لا روابط ولا توصيل لأي شيء غير قانوني."),
            ("اللغات.", "لكل صفحة نسخة عربية وإنجليزية بالمحتوى نفسه. لا نسخة «أقل» من الأخرى."),
        ],
        "who_h": "مين وراه",
        "who": ("جمال أيمن — مدرّس عربي يصنع محتوى تعليميًا بالعربية. الموقع والقناة مشروع واحد: "
                "الدرس على يوتيوب، والنص والتمرين والتحدي هنا."),
        "free": "كل شيء هنا مجاني: لا اشتراك، ولا محتوى مدفوع، ولا إعلانات داخل الدروس.",
    },
    "en": {
        "h1": "About Kod wa Aman",
        "lead": "A channel and a site that teach Linux and security in Arabic and English, from zero, for free.",
        "policy_h": "Content policy",
        "policy": [
            ("Educational and defensive.", "We explain how an attack works so you can defend against it, not so you can use it on someone."),
            ("No real target.", "All practice happens in a lab on your own machine."),
            ("Law.", "Testing systems that are not yours is a crime. No exceptions, no “just trying it”."),
            ("The dark web.", "We explain how it works, how it is traced and how to defend against it — with no links and no access to anything unlawful."),
            ("Languages.", "Every page exists in Arabic and English with the same content. Neither is the “lesser” version."),
        ],
        "who_h": "Who is behind it",
        "who": ("Gamal Ayman — an Arabic teacher who makes educational content in Arabic. The site and the channel are one project: "
                "the episode on YouTube, the text, the exercise and the challenge here."),
        "free": "Everything here is free: no subscription, no paid content, no ads inside lessons.",
    },
}




def build_certificate(lang):
    page, depth = "certificate/index.html", (1 if lang == "ar" else 2)
    ar = lang == "ar"
    T = {
        "h1": "شهادة إتمام" if ar else "Certificate of completion",
        "lead": ("الشهادة تُولَّد على جهازك من تقدّمك المحفوظ. لا حساب، ولا إرسال، ولا شيء يخرج من متصفحك."
                 if ar else
                 "The certificate is generated on your device from your saved progress. No account, nothing sent, nothing leaves your browser."),
        "lessons": "الدروس المكتملة" if ar else "Lessons completed",
        "exercises": "تمارين المختبر المحلولة" if ar else "Lab exercises solved",
        "need": ("تُفتح الشهادة بعد حل كل تمارين المختبر (٢٤ تمرينًا)."
                 if ar else "The certificate unlocks when every lab exercise is solved (24)."),
        "name": "اسمك كما تريد أن يظهر" if ar else "Your name, as you want it shown",
        "make": "ولّد الشهادة" if ar else "Generate the certificate",
        "print": "اطبع أو احفظ PDF" if ar else "Print or save as PDF",
        "title": "شهادة إتمام — كود وأمان" if ar else "Certificate of completion — Kod wa Aman",
        "given": "تُمنح إلى" if ar else "Awarded to",
        "body": ("لإتمام %s درسًا و%s تمرينًا في مسار كود وأمان: من أساسيات لينكس إلى المختبر الأمني."
                 if ar else
                 "for completing %s lessons and %s lab exercises on Kod wa Aman, from Linux basics to the security lab."),
        "date": "التاريخ" if ar else "Date",
        "disc": ("شهادة إتمام من موقع كود وأمان. ليست اعتمادًا مهنيًا معتمدًا من أي جهة."
                 if ar else
                 "A certificate of completion from the Kod wa Aman site. It is not a professional accreditation from any body."),
        "locked": "لم تُفتح بعد" if ar else "Not unlocked yet",
    }
    js = """
(function(){
  var KEY='kod.progress.v1', LAB=24, LESSONS=45;
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ return {}; } }
  var o=load();
  var doneLessons=Object.keys(o).filter(function(k){ return k.indexOf('lab:')!==0 && o[k]; }).length;
  var doneLab=Object.keys(o).filter(function(k){ return k.indexOf('lab:')===0 && o[k]; }).length;
  document.getElementById('c-lessons').textContent=doneLessons+'\u00A0/\u00A0'+LESSONS;
  document.getElementById('c-lab').textContent=doneLab+'\u00A0/\u00A0'+LAB;
  var btn=document.getElementById('c-make'), name=document.getElementById('c-name'), out=document.getElementById('cert');
  var ok = doneLab>=LAB;
  if(!ok){ btn.disabled=true; btn.textContent=btn.getAttribute('data-locked'); }
  name.value = localStorage.getItem('kod.name.v1') || '';
  btn.addEventListener('click', function(){
    var n=(name.value||'').trim();
    if(!n){ name.focus(); return; }
    try{ localStorage.setItem('kod.name.v1', n); }catch(e){}
    document.getElementById('c-to').textContent=n;
    document.getElementById('c-body').textContent=document.getElementById('c-body').getAttribute('data-tpl')
      .replace('%s', doneLessons).replace('%s', doneLab);
    var d=new Date();
    document.getElementById('c-date').textContent=d.toLocaleDateString(document.documentElement.lang==='en'?'en-GB':'ar-EG',
      {year:'numeric',month:'long',day:'numeric'});
    out.hidden=false;
    out.scrollIntoView({behavior:'smooth',block:'start'});
  });
  document.getElementById('c-print').addEventListener('click', function(){ window.print(); });
})();
"""
    body = "\n".join([
        "<h1>%s</h1>" % T["h1"],
        '<p class="lead">%s</p>' % T["lead"],
        '<div class="labcard">',
        '<p><strong>%s:</strong> <span id="c-lessons" dir="ltr" style="unicode-bidi:isolate">—</span></p>' % T["lessons"],
        '<p><strong>%s:</strong> <span id="c-lab" dir="ltr" style="unicode-bidi:isolate">—</span></p>' % T["exercises"],
        '<p style="color:var(--dim);font-size:14px">%s</p>' % T["need"],
        '<p><label>%s<br><input type="text" id="c-name" maxlength="60" autocomplete="off" style="max-width:320px"></label></p>' % T["name"],
        '<p><button class="btn" type="button" id="c-make" data-locked="%s">%s</button></p>' % (T["locked"], T["make"]),
        "</div>",
        '<div id="cert" class="cert" hidden>',
        '<div class="cert-title">%s</div>' % T["title"],
        '<div class="cert-given">%s</div>' % T["given"],
        '<div class="cert-name" id="c-to">—</div>',
        '<p class="cert-body" id="c-body" data-tpl="%s">—</p>' % T["body"],
        '<p class="cert-date"><strong>%s:</strong> <span id="c-date">—</span></p>' % T["date"],
        '<p class="cert-disc">%s</p>' % T["disc"],
        '<p class="cert-sign">© جمال أيمن ٢٠٢٦ — كود وأمان</p>' if ar else '<p class="cert-sign">© Gamal Ayman 2026 — Kod wa Aman</p>',
        "</div>",
        '<p><button class="btn ghost small" type="button" id="c-print">%s</button></p>' % T["print"],
        "<script>%s</script>" % js,
    ])
    title = ("شهادة إتمام — كود وأمان" if ar else "Certificate — Kod wa Aman")
    return page_shell(lang, page, depth, "certificate", title,
                      "شهادة إتمام من موقع كود وأمان، تُولَّد على جهازك دون تسجيل." if ar else
                      "A completion certificate from Kod wa Aman, generated on your device with no account.",
                      body)


def build_lab_graded(lang):
    """The graded lab: 3 levels, each exercise runs in the in-tab terminal."""
    page, depth = "lab/index.html", (1 if lang == "ar" else 2)
    user = "متدرب" if lang == "ar" else "learner"
    ex_list = []
    items = []
    for i, ex in enumerate(LABMOD.EXERCISES):
        fs = ex["fs"](user)
        entry = {
            "id": ex["id"],
            "title": ex["title_ar"] if lang == "ar" else ex["title_en"],
            "mission": ex["mission_ar"] if lang == "ar" else ex["mission_en"],
            "hint": ex["hint_ar"] if lang == "ar" else ex["hint_en"],
            "fs": fs,
            "test": json.loads(json.dumps(ex["test"]).replace("{user}", user)),
        }
        if ex.get("lesson"):
            entry["lesson"] = rel("lesson/%s/index.html" % ex["lesson"], lang, depth)
        ex_list.append(entry)
        lvl = ex["level"]
        items.append(
            '<li><button type="button" class="labitem" data-lab-ex="%d">'
            '<span class="labnum">%d</span><span class="labname">%s</span>'
            '<span class="labtick" aria-hidden="true">✓</span></button></li>'
            % (i, i + 1, esc(entry["title"])))

    by_level = []
    pos = 0
    for lvl in (1, 2, 3):
        count = sum(1 for e in LABMOD.EXERCISES if e["level"] == lvl)
        chunk = items[pos:pos + count]
        pos += count
        name = LABMOD.LEVELS[lvl][0] if lang == "ar" else LABMOD.LEVELS[lvl][1]
        by_level.append('<div class="lablevel"><h3>%s</h3><ol class="lablist">%s</ol></div>' % (esc(name), "".join(chunk)))

    ui = {
        "task": "التمرين" if lang == "ar" else "Exercise",
        "done": "تم الحل" if lang == "ar" else "solved",
        "todo": "لم يُحل" if lang == "ar" else "to do",
        "solved": "✅ صحيح. تم حل التمرين." if lang == "ar" else "✅ Correct. Exercise solved.",
        "saved": "التقدّم محفوظ على جهازك." if lang == "ar" else "Progress saved on your device.",
        "welcome": ("اكتب الأمر هنا. يتم التصحيح تلقائيًا بمجرد تنفيذ ما تطلبه المهمة."
                    if lang == "ar" else
                    "Type the command here. It is checked the moment you do what the task asks."),
    }
    payload = {"ui": ui, "ex": ex_list}

    body = "\n".join([
        "<h1>%s</h1>" % ("المختبر: تمارين متدرجة" if lang == "ar" else "The lab: graded exercises"),
        '<p class="lead">%s</p>' % ("٢٤ تمرينًا على ثلاثة مستويات، جميعها داخل المتصفح: بلا تثبيت، وبلا سيرفر، وبلا شبكة. يُحفظ التقدّم على جهازك دون تسجيل."
                                    if lang == "ar" else
                                    "24 exercises across 3 levels, all inside the tab: nothing to install, no server, no network. Progress is saved on your device with no account."),
        '<div class="labwrap">',
        '<aside class="labside">%s</aside>' % "".join(by_level),
        '<div class="labmain">',
        '<div class="labcard">',
        '<div class="labhead"><h2 id="lab-title" style="margin:0">—</h2><span class="badge soon" id="lab-state">—</span></div>',
        '<p id="lab-mission" class="labmission">—</p>',
        ('<p><button class="btn ghost small" type="button" id="lab-hintbtn">%s</button>'
         ' <a class="btn ghost small" id="lab-lesson" href="#" hidden>%s</a></p>'
         '<p id="lab-hint" class="hintnote" hidden></p>') % (
            ("تلميح" if lang == "ar" else "Hint"),
            ("افتح الدرس" if lang == "ar" else "Open the lesson")),
        '</div>',
        ('<div class="term" id="kod-term" data-user="%s"><div class="term-scroll"><div class="term-body" data-term-body></div>'
         '<div class="term-line"><span class="term-prompt" data-term-prompt></span> '
         '<input class="term-input" data-term-input type="text" autocomplete="off" autocapitalize="off" '
         'spellcheck="false" aria-label="command" dir="ltr"></div></div></div>') % user,
        '<p><button class="btn" type="button" id="lab-next" hidden>%s</button></p>' % ("التمرين التالي ←" if lang == "ar" else "Next exercise →"),
        '</div>',
        '</div>',
        '<script type="application/json" id="kod-lab">%s</script>' % json.dumps(payload, ensure_ascii=False),
    ])
    title = ("المختبر — كود وأمان" if lang == "ar" else "The lab — Kod wa Aman")
    return page_shell(lang, page, depth, "lab", title, DESC[lang], body,
                      extra_scripts='<script src="%s" defer></script>' % (("../" * depth) + "assets/shell.js"))


def build_lab(lang):
    page, depth = "lab/index.html", (1 if lang == "ar" else 2)
    d = LAB[lang]
    body = "\n".join([
        "<h1>%s</h1>" % d["h1"],
        '<div class="rule warn">%s</div>' % d["warn"],
        "<h2>%s</h2>" % d["need"],
        "<ul>%s</ul>" % "".join("<li>%s</li>" % esc(x) for x in d["need_items"]),
        "<h2>%s</h2>" % d["steps"],
        "<ol>%s</ol>" % "".join("<li>%s</li>" % esc(x) for x in d["steps_items"]),
        '<div class="rule ok">%s</div>' % d["rule"],
        "<h2>%s</h2>" % d["weak_h"],
        "<p>%s</p>" % esc(d["weak"]),
        '<div class="card"><h3 style="margin-top:0">%s</h3><p style="margin:6px 0 10px">%s</p>'
        '<a class="btn small" href="%s">%s</a></div>'
        % (("لا تريد تثبيت شيء الآن؟" if lang == "ar" else "Not ready to install anything?"),
           ("جرّب الطرفية داخل التاب: نظام ملفات وهمي وأوامر لينكس حقيقية، دون تثبيت ولا سيرفر."
            if lang == "ar" else
            "Try the terminal in the tab: a simulated filesystem and real Linux commands, with nothing to install and no server."),
           rel("lab/shell/index.html", lang, depth),
           ("افتح الطرفية" if lang == "ar" else "Open the terminal")),
        '<p><a class="btn ghost small" href="%s">%s</a></p>'
        % (rel("challenges/index.html", lang, depth), C.UI[lang]["nav_challenges"]),
    ])
    title = ("المختبر الآمن — كود وأمان" if lang == "ar" else "Your safe lab — Kod wa Aman")
    return page_shell(lang, page, depth, "lab", title, DESC[lang], body)


def build_community(lang):
    page, depth = "community/index.html", (1 if lang == "ar" else 2)
    d = COMMUNITY[lang]
    issues = "https://github.com/gamal215/gamal215.github.io/issues/new"
    body = "\n".join([
        "<h1>%s</h1>" % d["h1"],
        '<p class="lead">%s</p>' % d["lead"],
        '<div class="card"><p style="margin-top:0">%s</p>'
        '<p style="margin-bottom:0"><a class="btn" href="%s" rel="noopener" target="_blank">%s</a></p></div>'
        % (d["note"], issues, d["btn"]),
        "<h2>%s</h2>" % d["rules_h"],
        '<div class="card"><ul style="margin:0">%s</ul></div>' % "".join("<li>%s</li>" % esc(r) for r in d["rules"]),
        "<h2>%s</h2>" % d["else_h"],
        '<div class="grid">%s</div>' % "".join(
            '<a class="card link" href="%s"><h3 style="margin:0 0 4px">%s</h3>'
            '<p style="margin:0;color:var(--dim)">%s</p></a>' % (rel(href, lang, depth), esc(t), esc(x))
            for t, x, href in d["else"]),
    ])
    title = ("المنتدى — كود وأمان" if lang == "ar" else "Community — Kod wa Aman")
    return page_shell(lang, page, depth, "community", title, DESC[lang], body)


def build_about(lang):
    page, depth = "about/index.html", (1 if lang == "ar" else 2)
    d = ABOUT[lang]
    body = "\n".join([
        "<h1>%s</h1>" % d["h1"],
        '<p class="lead">%s</p>' % d["lead"],
        "<h2>%s</h2>" % d["policy_h"],
        '<div class="card"><ul style="margin:0">%s</ul></div>'
        % "".join("<li><strong>%s</strong> %s</li>" % (esc(a), esc(b)) for a, b in d["policy"]),
        "<h2>%s</h2>" % d["who_h"],
        "<p>%s</p>" % esc(d["who"]),
        '<div class="rule ok">%s</div>' % esc(d["free"]),
        '<p><a class="btn ghost small" href="%s">%s</a></p>'
        % (rel("world/index.html", lang, depth), C.UI[lang]["nav_world"]),
    ])
    title = ("عن كود وأمان" if lang == "ar" else "About Kod wa Aman")
    return page_shell(lang, page, depth, "about", title, DESC[lang], body)


# ------------------------------------------------------------------ world
def build_world(lang):
    page, depth = "world/index.html", (1 if lang == "ar" else 2)
    t = C.UI[lang]

    rows = []
    for r in W.ROWS:
        name = r["name"]
        years = r["years"] if lang == "ar" else r["years_en"]
        status = r["status_ar"] if lang == "ar" else r["status_en"]
        what = r["what_ar"] if lang == "ar" else r["what_en"]
        who = r["who_ar"] if lang == "ar" else r["who_en"]
        fate = r["fate_ar"] if lang == "ar" else r["fate_en"]
        lesson = r["lesson_ar"] if lang == "ar" else r["lesson_en"]
        srcs = " · ".join('<a href="%s" rel="noopener" target="_blank">%s</a>' % (u, esc(lbl)) for lbl, u in r["src"])
        lab_name = "الاسم" if lang == "ar" else "Name"
        lab_what = "ما الذي كان يُباع" if lang == "ar" else "What was sold"
        lab_who = "من" if lang == "ar" else "Who"
        lab_fate = "ما الذي جرى" if lang == "ar" else "What happened"
        lab_lesson = "الدرس" if lang == "ar" else "Lesson"
        rows.append(
            "<tr>"
            '<td data-label="%s" class="name"><strong>%s</strong><br><span class="pill %s">%s</span> <span class="src">%s</span></td>'
            '<td data-label="%s" class="what">%s</td>'
            '<td data-label="%s">%s</td>'
            '<td data-label="%s">%s<br><span class="src">%s</span></td>'
            '<td data-label="%s">%s</td>'
            "</tr>" % (
                lab_name, esc(name), r["status"], esc(status), esc(years),
                lab_what, esc(what),
                lab_who, esc(who),
                lab_fate, esc(fate), srcs,
                lab_lesson, esc(lesson),
            ))

    heads = (("الاسم", "ما الذي كان يُباع", "من", "ما الذي جرى", "الدرس") if lang == "ar"
             else ("Name", "What was sold", "Who", "What happened", "Lesson"))
    table = ('<div class="world"><table><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>'
             % ("".join("<th>%s</th>" % h for h in heads), "".join(rows)))

    pats = "".join('<div class="card"><h3 style="margin-top:0">%s</h3><p style="margin-bottom:0">%s</p></div>'
                   % (esc(a), esc(b)) for a, b in W.PATTERNS[lang])
    caught = "".join("<li><strong>%s</strong> — %s</li>" % (esc(a), esc(b)) for a, b in W.CAUGHT[lang])
    defence = "".join('<div class="card"><h3 style="margin-top:0">%s</h3><p style="margin-bottom:0">%s</p></div>'
                      % (esc(a), esc(b)) for a, b in W.DEFENCE[lang])
    law = "".join("<li>%s</li>" % esc(x) for x in W.LAW[lang])
    comms = "".join(
        '<a class="card link" href="%s" rel="noopener" target="_blank">'
        '<h3 style="margin:0 0 4px">%s</h3>'
        '<p style="margin:0;color:var(--dim)">%s</p>'
        '<p style="margin:8px 0 0;font-size:13.5px;color:var(--dim)">%s</p></a>' % (
            c["url"], esc(c["name"]),
            esc(c["what_ar"] if lang == "ar" else c["what_en"]),
            esc(("المستوى: " if lang == "ar" else "Level: ") + (c["level_ar"] if lang == "ar" else c["level_en"])))
        for c in W.COMMUNITIES)
    srcs = "".join('<li><a href="%s" rel="noopener" target="_blank">%s</a></li>' % (u, esc(lbl))
                   for lbl, u in W.SOURCES)

    docs_cards = "".join(
        '<a class="card link doc" href="%s" rel="noopener" target="_blank">'
        '<span class="badge">%s</span>'
        '<h3 style="margin:8px 0 4px">%s</h3>'
        '<p style="margin:0;color:var(--dim)">%s</p></a>' % (
            url, esc(issuer),
            esc(t_ar if lang == "ar" else t_en),
            esc(w_ar if lang == "ar" else w_en))
        for t_ar, t_en, w_ar, w_en, issuer, url in W.DOCS)
    h_docs = "المستندات الأصلية" if lang == "ar" else "The original documents"
    docs_note = ("الوثيقة نفسها، لا مقال عنها. عليها يُبنى الدرس، وهي التي تمنع أي رقم من أن يصير تخمينًا."
                 if lang == "ar" else
                 "The document itself, not an article about it. This is what an episode gets built on, and what stops any number from being a guess.")

    if lang == "ar":
        h1 = "خريطة عالم الأمن"
        lead = ("أين كان كل منهم، وما الذي جرى له، وما الذي يتعلمه منه العامل في هذا المجال. "
                "وخلف كل صف في الجدول مصدر رسمي — نحن نقرأ التقارير، لا الموقع نفسه.")
        warn = ('<strong>خط أحمر:</strong> لا نزور مواقع التسريبات ولا نسجّل في أي منتدى، ولا رابط لها هنا. '
                "وكل ما في هذه الصفحة من تقارير رسمية وصحفية، وهو ما يجعلها دقيقة — إذ تلك المنتديات نفسها مليئة بكلام متضارب ونصب.")
        h_table = "المنتديات والأسواق"
        h_pat = "القصة كلها في 6 سطور"
        h_caught = "ما الذي يوقعهم"
        h_def = "ما يهمّك أنت"
        h_law = "القانون"
        h_comm = "مجتمعات مفتوحة تستحق المتابعة"
        h_src = "المصادر"
        comm_note = "كلها مجانية ومفتوحة ولا تحتاج دعوة."
    else:
        h1 = "Map of the security world"
        lead = ("Who was where, what happened to them, and what the people doing this work learn from it. "
                "Every row cites an official source — we read the reports, not the sites.")
        warn = ('<strong>A red line:</strong> we do not visit leak sites, we do not register on any forum, and there is no link '
                "to one here. Everything on this page comes from official and press reporting, which is also what makes it "
                "accurate — those forums are full of contradictory claims and scams.")
        h_table = "Forums and markets"
        h_pat = "The whole game in six lines"
        h_caught = "What gets them caught"
        h_def = "What it means for you"
        h_law = "The law"
        h_comm = "Open communities worth following"
        h_src = "Sources"
        comm_note = "All free, all open, none of them needs an invitation."

    body = "\n".join([
        "<h1>%s</h1>" % h1,
        '<p class="lead">%s</p>' % lead,
        '<div class="rule warn">%s</div>' % warn,
        "<h2>%s</h2>" % h_table,
        table,
        '<p class="src">%s</p>' % esc(t["source_note"]),
        "<h2>%s</h2>" % h_pat,
        pats,
        "<h2>%s</h2>" % h_caught,
        '<div class="card"><ul style="margin:0">%s</ul></div>' % caught,
        "<h2>%s</h2>" % h_def,
        defence,
        "<h2>%s</h2>" % h_law,
        '<div class="card"><ul style="margin:0">%s</ul></div>' % law,
        "<h2>%s</h2>" % h_comm,
        '<p style="color:var(--dim)">%s</p>' % comm_note,
        '<div class="grid">%s</div>' % comms,
        "<h2>%s</h2>" % h_docs,
        '<p style="color:var(--dim)">%s</p>' % docs_note,
        '<div class="grid">%s</div>' % docs_cards,
        "<h2>%s</h2>" % h_src,
        '<div class="card"><ul style="margin:0;font-size:14.5px">%s</ul></div>' % srcs,
    ])

    title = ("خريطة عالم الأمن — كود وأمان" if lang == "ar" else "Map of the security world — Kod wa Aman")
    desc = ("أين كان كل منهم في عالم منتديات التسريب والأسواق المظلمة، وما الذي جرى لهم، وما الدرس."
            if lang == "ar" else
            "Who was where in the world of leak forums and dark markets, what happened to them, and what it teaches.")
    return page_shell(lang, page, depth, "world", title, desc, body)


# ------------------------------------------------------------------ extras
def build_app(lang):
    """The deliberately broken login page used by the open-door challenge."""
    la, dr = LANG_ATTR[lang]
    depth = 3 if lang == "en" else 2
    other = "en" if lang == "ar" else "ar"
    if lang == "ar":
        title = "تسجيل الدخول — الباب المفتوح"
        user_l, pass_l, go = "اسم المستخدم", "كلمة السر", "دخول"
        warn = "محاكاة تعليمية. لا سيرفر ولا بيانات حقيقية."
        ok, bad = "دخلت ✅", "لا مستخدم بهذه البيانات."
        back = "→ رجوع للتحدي"
    else:
        title = "Sign in — The open door"
        user_l, pass_l, go = "Username", "Password", "Sign in"
        warn = "A teaching simulation. No server, no real data."
        ok, bad = "You are in ✅", "No user with those details."
        back = "→ Back to the challenge"

    css = ("../" * depth) + "assets/style.css"
    back_href = ("../" * (depth - 1)) + "index.html" if lang == "ar" else ("../" * (depth - 1)) + "index.html"
    other_href = ("../" * depth) + ("en/" if lang == "ar" else "") + "challenges/open-door/app.html"
    return "\n".join([
        "<!doctype html>",
        '<html lang="%s" dir="%s"><head><meta charset="utf-8">' % (la, dr),
        '<meta name="viewport" content="width=device-width,initial-scale=1">',
        "<title>%s</title>" % esc(title),
        '<meta name="description" content="%s">' % esc("صفحة تسجيل دخول فيها ثغرة مقصودة، داخل تحدي الباب المفتوح. محاكاة تعليمية." if lang == "ar" else "A login page with a deliberate flaw, inside the open-door challenge. A teaching simulation."),
        '<meta name="robots" content="noindex">',
        '<link rel="canonical" href="%s">' % abs_url("challenges/open-door/app.html", lang),
        '<link rel="stylesheet" href="%s">' % css,
        '<link rel="icon" href="%s">' % FAVICON,
        "</head><body>",
        '<main class="wrap" id="main" style="max-width:520px">',
        '<h1 style="margin-top:28px">%s</h1>' % ("تسجيل الدخول" if lang == "ar" else "Sign in"),
        '<div class="rule warn">%s</div>' % esc(warn),
        '<div class="card">',
        '<p style="margin-top:0"><label>%s<br><input type="text" id="u" autocomplete="off" spellcheck="false"></label></p>' % esc(user_l),
        '<p><label>%s<br><input type="text" id="p" autocomplete="off" spellcheck="false"></label></p>' % esc(pass_l),
        '<p><button class="btn" type="button" id="go">%s</button></p>' % esc(go),
        '<pre id="q" style="margin-bottom:0" aria-live="polite"></pre>',
        '<p id="r" style="margin-bottom:0" aria-live="polite"></p>',
        "</div>",
        '<p><a href="index.html">%s</a> · <a href="%s" hreflang="%s" lang="%s">%s</a></p>'
        % (esc(back), other_href, other, other, C.UI[lang]["lang_other"]),
        "</main>",
        "<script>",
        'var USERS=[{u:"admin",p:"KOD{always_true_wins}"},{u:"guest",p:"guest"}];',
        'var OK=%s, BAD=%s;' % (repr(ok).replace("'", '"'), repr(bad).replace("'", '"')),
        """
function login(){
  var u=document.getElementById('u').value, p=document.getElementById('p').value;
  var query = "SELECT * FROM users WHERE user = '" + u + "' AND pass = '" + p + "'";
  document.getElementById('q').textContent = query;
  var rows;
  try{
    var m = query.match(/WHERE\\s+user\\s*=\\s*'(.*)'\\s*AND\\s+pass\\s*=\\s*'(.*)'/i);
    if(!m) throw new Error('bad');
    var uu=m[1], pp=m[2];
    if(uu.indexOf("' OR ")>-1 || pp.indexOf("' OR ")>-1 || uu.indexOf("'OR")>-1 || pp.indexOf("'OR")>-1){
      rows = USERS.slice();
    } else {
      rows = USERS.filter(function(x){ return x.u===uu && x.p===pp; });
    }
  }catch(e){ rows=[]; }
  var r=document.getElementById('r');
  if(rows.length){
    var out = '<span style="color:#4ec97a">'+OK+'</span>';
    rows.forEach(function(x){ out += '<pre style="margin-top:10px">user: '+x.u+'  |  pass: '+x.p+'</pre>'; });
    r.innerHTML = out;
  } else {
    r.innerHTML = '<span style="color:#ff6b6b">'+BAD+'</span>';
  }
}
document.getElementById('go').addEventListener('click', login);
""",
        "</script></body></html>",
        "",
    ])


# ------------------------------------------------------------------ glossary
def build_glossary(lang):
    page, depth = "glossary/index.html", (1 if lang == "ar" else 2)
    t = C.UI[lang]

    groups_html = []
    for gid, g_ar, g_en in G.GROUPS:
        items = [x for x in G.TERMS if x[2] == gid]
        if not items:
            continue
        cards = []
        for en, ar, _g, ar_exp, en_exp, ar_ex, en_ex, src in items:
            title = "%s <span style=\"color:var(--dim);font-weight:400\">— %s</span>" % (esc(en), esc(ar))
            ex = ar_ex if lang == "ar" else en_ex
            src_html = ""
            if src:
                src_html = ('<p class="src"><a href="%s" rel="noopener" target="_blank">%s</a></p>' % (src[1], esc(src[0])))
            cards.append(
                '<div class="term" data-term="%s">'
                "<h3>%s</h3>"
                "<p>%s</p>"
                '<p class="ex"><strong>%s</strong> %s</p>%s</div>' % (
                    esc((en + " " + ar + " " + ar_exp + " " + en_exp).lower()),
                    title,
                    esc(ar_exp if lang == "ar" else en_exp),
                    "مثال:" if lang == "ar" else "Example:",
                    esc(ex), src_html))
        groups_html.append(
            '<section data-glossgroup><h2>%s</h2>%s</section>'
            % (esc(g_ar if lang == "ar" else g_en), "".join(cards)))

    if lang == "ar":
        h1 = "قاموس الأمن"
        lead = ("المصطلح الإنجليزي هو ما ستسمعه في العمل والفيديوهات، والشرح بعربية بسيطة في سطرين، "
                "ومعه مثال من حادثة حقيقية.")
        ph = "ابحث عن مصطلح… (ransomware، ثغرة، MFA)"
        cnt = "مصطلح ظاهر"
        empty = "لا يوجد مصطلح بهذا الاسم."
    else:
        h1 = "Security glossary"
        lead = ("The English term is what you will hear at work and in videos; the explanation is short and plain, "
                "with a real example.")
        ph = "Search a term… (ransomware, patch, MFA)"
        cnt = "terms shown"
        empty = "No term by that name."

    body = "\n".join([
        "<h1>%s</h1>" % h1,
        '<p class="lead">%s</p>' % esc(lead),
        '<div class="search"><div class="searchrow">'
        '<input type="search" data-gsearch placeholder="%s" aria-label="%s">'
        '<span class="count"><b data-gcount>%d</b> %s</span></div>'
        '<p data-gempty style="display:none;color:var(--dim)">%s</p></div>'
        % (esc(ph), esc(ph), len(G.TERMS), esc(cnt), esc(empty)),
        "".join(groups_html),
    ])
    title = ("قاموس الأمن — كود وأمان" if lang == "ar" else "Security glossary — Kod wa Aman")
    desc = ("قاموس مصطلحات الأمن بالعربي المصري، بمثال من حادثة حقيقية لكل مصطلح."
            if lang == "ar" else
            "Security terms explained plainly, each with a real example.")
    return page_shell(lang, page, depth, "glossary", title, desc, body)


# ------------------------------------------------------------------ shell demo
def _f(text):
    return {"type": "file", "content": text}


def _d(children):
    return {"type": "dir", "children": children}


def fs_for(user):
    return _d({
        "home": _d({
            user: _d({
                "notes.txt": _f(
                    "ملاحظاتي السريعة:\n"
                    "- المشروع القديم ما زال في projects/old.\n"
                    "- ليست كل الملفات تظهر وحدها.\n"
                    "- لو نسيت أمر، man بيفكّرك."),
                "projects": _d({
                    "readme.txt": _f(
                        "backup.sh بيشتغل كل يوم ٢ بالليل.\n"
                        "لو غيّرت مسار النسخ، فغيّره هنا أيضًا."),
                    "backup.sh": _f(
                        "#!/bin/bash\n"
                        "tar -czf /home/" + user + "/backup.tgz /home/" + user + "/projects\n"
                        'echo "done"'),
                    "old": _d({
                        ".todo": _f(
                            "TODO: أزيل السكربت القديم هذا.\n"
                            "KOD{first_shell}\n")}),
                }),
            }),
        }),
        "etc": _d({
            "passwd": _f(
                "root:x:0:0:root:/root:/bin/bash\n"
                + user + ":x:1000:1000:" + user + ":/home/" + user + ":/bin/bash\n")}),
        "var": _d({
            "log": _d({
                "auth.log": _f(
                    "Dec 20 01:01:11 sshd[1123]: Accepted password for " + user + " from 203.0.113.11\n"
                    "Dec 20 01:02:02 sshd[1124]: Failed password for root from 203.0.113.77\n"
                    "Dec 20 01:02:09 sshd[1125]: Failed password for admin from 203.0.113.77\n")})}),
    })


SEARCH_LOG = "\n".join([
    "2026-12-18 22:01:02 start deploy site-redesign",
    "2026-12-18 22:01:04 copying files",
    "2026-12-18 22:01:09 upload 118 files",
    "2026-12-18 22:01:11 cache cleared",
    "2026-12-18 22:02:00 deploy finished",
    "2026-12-19 09:12:40 start deploy invoices",
    "2026-12-19 09:12:41 copying files",
    "2026-12-19 09:12:44 warning: old token in config",
    "2026-12-19 09:13:02 deploy finished",
    "2026-12-19 18:30:11 start backup",
    "2026-12-19 18:30:19 backup written to backup-2024/old.tar.gz",
    "2026-12-20 07:00:01 cron: rotate logs",
    "2026-12-20 07:00:02 cron: done",
    "2026-12-20 11:44:10 start deploy scripts",
    "2026-12-20 11:44:12 PASS=KOD{found_by_grep}",
    "2026-12-20 11:44:13 deploy finished",
    "2026-12-20 11:45:00 cleanup",
])


def fs_search(user):
    return _d({
        "home": _d({
            user: _d({
                "projects": _d({
                    "site-redesign": _d({
                        "notes.txt": _f("غيّرت الألوان والخطوط. الباقي كما هو."),
                        "todo.md": _f("- صوّر الصفحة الرئيسية\n- راجع نسخة الموبايل")}),
                    "backup-2024": _d({
                        "readme.txt": _f("النسخة القديمة. لا تلمسها."),
                        "old.tar.gz": _f("(ملف مضغوط وهمي — لا تحتاج إلى فتحه)")}),
                    "invoices": _d({
                        "jan.txt": _f("فاتورة يناير — ٤٥٠ جنيه"),
                        "feb.txt": _f("فاتورة فبراير — ٤٥٠ جنيه")}),
                    "scripts": _d({
                        "deploy.sh": _f("#!/bin/bash\nrsync -av . /var/www/site\necho done"),
                        "deploy.log": _f(SEARCH_LOG)}),
                }),
            }),
        }),
        "etc": _d({"passwd": _f("root:x:0:0:root:/root:/bin/bash\n" + user + ":x:1000:1000:" + user + ":/home/" + user + ":/bin/bash\n")}),
    })


EXERCISES = {
    "hidden": {
        "path": "lab/shell/index.html",
        "fs": None,
        "check": "0e4c4a4042101b245a414fbd0958cc75ca6e22d2e1bafa01f227218f79532cf3",
        "ar": {
            "h1": "الطرفية داخل التاب",
            "lead": "تمرين طرفية حقيقي دون تثبيت ولا سيرفر: نظام ملفات وهمي داخل المتصفح، وأوامر حقيقية. كل شيء على جهازك، ولا شبكة.",
            "mission": "<strong>التمرين:</strong> ملف مخفي داخل مجلد المشروع القديم فيه الـflag. المشروع في <code>projects/old</code>، والملفات التي تبدأ بنقطة لا تظهر في <code>ls</code> وحدها.",
            "steps": ["اكتب <code>ls</code> لتعرف أين أنت.", "اذهب إلى المجلد: <code>cd projects/old</code>.",
                      "اعرض الملفات المخفية: <code>ls -a</code>.", "افتح الملف: <code>cat .todo</code>."],
            "next": "التمرين الثاني: ابحث عن الملف",
        },
        "en": {
            "h1": "A terminal in the tab",
            "lead": "A real terminal exercise with nothing to install and no server: a fake filesystem inside your browser, with the actual commands. Everything is local; there is no network.",
            "mission": "<strong>The exercise:</strong> a hidden file in the old project folder holds the flag. The project is in <code>projects/old</code>, and files starting with a dot do not show up in plain <code>ls</code>.",
            "steps": ["Type <code>ls</code> to see where you are.", "Go to the folder: <code>cd projects/old</code>.",
                      "Show hidden files: <code>ls -a</code>.", "Open the file: <code>cat .todo</code>."],
            "next": "Second exercise: find the file",
        },
    },
    "search": {
        "path": "lab/shell/search/index.html",
        "fs": "search",
        "check": "903d848504d15ee3f5ea0c645a1331cedf41a85b45b644fa94501cc21fb31351",
        "ar": {
            "h1": "ابحث عن الملف",
            "lead": "نفس الطرفية، تمرين ثانٍ: لن تفتح الملفات واحدًا واحدًا. ستستخدم <code>grep</code> لتجد سطرًا واحدًا داخل ملف طويل.",
            "mission": "<strong>التمرين:</strong> ملف داخل <code>projects/scripts</code> فيه سطر فيه <code>PASS=</code> والقيمة التي بعده هي الـflag. اعثر عليه بـ<code>grep</code>، ثم اكتب <code>check</code> والـflag بعده.",
            "steps": ["<code>cd projects/scripts</code>", "<code>ls</code> لترى الملفات.",
                      "<code>grep PASS deploy.log</code>", "اكتب <code>check</code> ثم الـflag الذي ظهر."],
            "next": "التمرين الأول: الملف المخفي",
        },
        "en": {
            "h1": "Find the file",
            "lead": "Same terminal, second exercise: you are not opening files one by one. You use <code>grep</code> to find one line inside a long file.",
            "mission": "<strong>The exercise:</strong> a file inside <code>projects/scripts</code> has a line with <code>PASS=</code> and the value after it is the flag. Find it with <code>grep</code>, then type <code>check</code> and the flag.",
            "steps": ["<code>cd projects/scripts</code>", "<code>ls</code> to see the files.",
                      "<code>grep PASS deploy.log</code>", "Type <code>check</code> followed by the flag."],
            "next": "First exercise: the hidden file",
        },
    },
}


def build_shell(lang, key="hidden"):
    ex = EXERCISES[key]
    page = ex["path"]
    depth = page.count("/") + (0 if lang == "ar" else 1)
    user = "متدرب" if lang == "ar" else "learner"
    data = fs_search(user) if ex["fs"] == "search" else fs_for(user)
    data["_check"] = ex["check"]
    fs_json = json.dumps(data, ensure_ascii=False)
    T = ex[lang]
    other = "search" if key == "hidden" else "hidden"

    body = "\n".join([
        '<p style="margin-top:20px"><a href="%s">%s</a></p>' % (rel("lab/index.html", lang, depth),
                                                                "→ المختبر" if lang == "ar" else "→ Lab"),
        "<h1>%s</h1>" % T["h1"],
        '<p class="lead">%s</p>' % T["lead"],
        '<div class="rule"><p style="margin:0">%s</p></div>' % T["mission"],
        '<div class="helpbox">'
        '<button class="btn ghost small" type="button" data-help-btn data-next-label="%s" data-done-label="%s">%s</button>'
        '<ol class="helpsteps" data-help-steps>%s</ol>'
        '<p class="hintnote" data-help-note hidden>%s</p></div>' % (
            ("خطوة أخرى" if lang == "ar" else "One more step"),
            ("هذا كل التلميح" if lang == "ar" else "That is all the help"),
            ("تلميح" if lang == "ar" else "Hint"),
            "".join('<li class="is-hidden">%s</li>' % x for x in T["steps"]),
            ("يبدو أنك تحتاج مساعدة، فهذه أول خطوة." if lang == "ar"
             else "You look stuck, so here is the first step.")),
        "<h2>%s</h2>" % ("جرّب بنفسك" if lang == "ar" else "Try it yourself"),
        ('<div class="term" id="kod-term" data-user="%s"><div class="term-scroll"><div class="term-body" data-term-body></div>'
         '<div class="term-line"><span class="term-prompt" data-term-prompt></span> '
         '<input class="term-input" data-term-input type="text" autocomplete="off" autocapitalize="off" '
         'spellcheck="false" aria-label="command" dir="ltr"></div></div></div>') % user,
        '<script type="application/json" id="kod-fs">%s</script>' % fs_json,
        '<p style="color:var(--dim);font-size:14px">%s</p>'
        % ("لا يخرج أي أمر من المتصفح. هذا النظام وهمي بالكامل." if lang == "ar"
           else "No command here leaves the browser. The system is entirely simulated."),
        '<p><a class="btn ghost small" href="%s">%s</a></p>'
        % (rel(EXERCISES[other]["path"], lang, depth), T["next"]),
        "<h2>%s</h2>" % ("لا تعرف من أين تبدأ؟" if lang == "ar" else "Stuck?"),
        '<div class="card"><p style="margin:0">%s</p></div>'
        % ("اكتب <code>help</code> لكل الأوامر، و<code>man ls</code> لو نسيت أمر. الأوامر هنا مبسّطة عمدًا."
           if lang == "ar" else
           "Type <code>help</code> for every command, and <code>man ls</code> when you forget one. The commands are deliberately simplified."),
    ])
    title = ("%s — كود وأمان" % T["h1"]) if lang == "ar" else ("%s — Kod wa Aman" % T["h1"])
    desc = ("تمرين طرفية في المتصفح من غير تثبيت: نظام ملفات وهمي وأوامر لينكس حقيقية."
            if lang == "ar" else
            "A terminal exercise in your browser with nothing to install: a simulated filesystem and real Linux commands.")
    js = '<script src="%s" defer></script>' % (("../" * depth) + "assets/shell.js")
    return page_shell(lang, page, depth, "lab", title, desc, body, extra_scripts=js)


# ------------------------------------------------------------------ in-tab terminal (shared)
def term_markup(user, data, check=None):
    payload = dict(data)
    if check:
        c = check.strip()
        if len(c) == 64 and all(ch in "0123456789abcdef" for ch in c):
            payload["_check"] = c
        else:
            payload["_check"] = hashlib.sha256(c.encode("utf-8")).hexdigest()
    fs_json = json.dumps(payload, ensure_ascii=False)
    return ("".join([
        ('<div class="term" id="kod-term" data-user="%s"><div class="term-scroll"><div class="term-body" data-term-body></div>'
         '<div class="term-line"><span class="term-prompt" data-term-prompt></span> '
         '<input class="term-input" data-term-input type="text" autocomplete="off" autocapitalize="off" '
         'spellcheck="false" aria-label="command" dir="ltr"></div></div></div>') % user,
        '<script type="application/json" id="kod-fs">%s</script>' % fs_json,
    ]))


def _pf(text, perm="-rw-r--r--"):
    return {"type": "file", "content": text, "perm": perm}


def fs_vm(user):
    return _d({
        "home": _d({user: _d({
            "Downloads": _d({
                "SHA256SUMS": _pf("4e2c8a3d1f0b9a7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c  ubuntu-24.04-desktop-amd64.iso\n"),
                "ubuntu.iso": _pf("ISO-DATA ubuntu-24.04-desktop-amd64"),
                "ubuntu.iso.part": _pf("ISO-DATA ubuntu-24.04-desktop-amd64-truncated"),
            }),
        })})})


def fs_terminal(user):
    return _d({
        "home": _d({user: _d({
            "notes.txt": _pf("المسار: work/2024/logs\n(المسار نسبي من هنا.)"),
            "work": _d({"2024": _d({"logs": _d({
                "flag.txt": _pf("KOD{paths_are_places}")})})}),
        })})})


def fs_users(user):
    return _d({
        "srv": _d({"share": _d({
            "public.txt": _pf("ملاحظات الفريق. لا شيء سري هنا.", "-rw-r--r--"),
            "report.txt": _pf("تقرير الشهر. للقراءة فقط.", "-rw-r-----"),
            "notes.txt": _pf("KOD{world_writable}", "-rwxrwxrwx"),
        })}),
        "home": _d({user: _d({})}),
    })


def fs_packages(user):
    tree = _d({
        "var": _d({"log": _d({"apt": _d({
            "history.log": _pf(
                "Start-Date: 2026-12-18  06:12:01\n"
                "Commandline: apt upgrade\n"
                "Upgrade: curl:amd64 (8.5.0, 8.6.0)\n"
                "End-Date: 2026-12-18  06:12:44\n\n"
                "Start-Date: 2026-12-19  06:12:02\n"
                "Commandline: apt upgrade\n"
                "Upgrade: openssl:amd64 (3.0.13, 3.0.14)\n"
                "Note: openssl held back, kept at 3.0.13 (dependency conflict)\n"
                "End-Date: 2026-12-19  06:12:31\n")})})}),
        "etc": _d({"apt": _d({"sources.list": _pf("deb http://archive.ubuntu.com/ubuntu noble main restricted")})}),
        "home": _d({user: _d({})}),
    })
    tree["_pkgs"] = [
        {"name": "openssh-client", "version": "9.6p1-3ubuntu13", "desc": "secure shell client"},
        {"name": "openssh-server", "version": "9.6p1-3ubuntu13", "desc": "secure shell server"},
        {"name": "curl", "version": "8.5.0-2ubuntu10", "desc": "command line tool for transferring data"},
        {"name": "openssl", "version": "3.0.13-0ubuntu3", "desc": "Secure Sockets Layer toolkit"},
        {"name": "vim", "version": "9.1.0016-1", "desc": "Vi IMproved - enhanced vi editor"},
    ]
    tree["_upgradable"] = ["curl/noble-updates 8.6.0-1 amd64 [upgradable from: 8.5.0-2ubuntu10]",
                           "openssl/noble-updates 3.0.14-1 amd64 [upgradable from: 3.0.13-0ubuntu3]"]
    return tree


def fs_grep(user):
    lines = ["Dec 20 01:01:11 sshd[1123]: Accepted password for " + user + " from 203.0.113.11"]
    for i in range(7):
        lines.append("Dec 20 01:0%d:%02d sshd[%d]: Failed password for root from 203.0.113.77" % (2 + (i % 3), 10 + i, 1200 + i))
    for i in range(4):
        lines.append("Dec 20 02:1%d:00 sshd[%d]: Failed password for admin from 198.51.100.%d" % (i, 1300 + i, 20 + i))
    lines.append("Dec 20 03:00:00 sshd[1400]: Accepted password for " + user + " from 203.0.113.11")
    return _d({"var": _d({"log": _d({"auth.log": _pf("\n".join(lines) + "\n")})}),
               "home": _d({user: _d({})})})


FS_TREES = {"vm": fs_vm, "terminal": fs_terminal, "users": fs_users, "packages": fs_packages, "grep": fs_grep}
FS_TREES.update(LS2.TREES2)
FS_TREES.update(LS3.TREES3)
FS_TREES.update(LS4.TREES4)
FS_TREES.update(LS5.TREES5)
FS_TREES.update(LS6.TREES6)


def build_lesson_ex(lang, L):
    slug = L["slug"]
    page, depth = "lesson/%s/index.html" % slug, (2 if lang == "ar" else 3)
    user = "متدرب" if lang == "ar" else "learner"
    T = L[lang]
    ex = T["exercise"]

    objs = "".join("<li>%s</li>" % esc(o) for o in T["objectives"])
    parts = []
    for kind, val in T["sections"]:
        if kind == "pre":
            parts.append("<pre><code>%s</code></pre>" % val)
        elif kind == "p":
            parts.append("<p>%s</p>" % val)
        elif kind == "h2":
            parts.append("<h2>%s</h2>" % val)
        elif kind == "note":
            parts.append('<div class="rule"><p style="margin:0">%s</p></div>' % val)
        elif kind == "ol":
            parts.append("<ol>%s</ol>" % "".join("<li>%s</li>" % i for i in val))
        elif kind == "table":
            head_row = "".join("<th>%s</th>" % esc(c) for c in val[0])
            rows = "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % c for c in r) for r in val[1:])
            parts.append("<table><tr>%s</tr>%s</table>" % (head_row, rows))

    steps = "".join('<li class="is-hidden">%s</li>' % x for x in ex["steps"])
    lab_ex = next((e for e in LABMOD.EXERCISES if e.get("lesson") == slug), None)
    lab_link = ('<p><a class="btn ghost small" href="%s">%s</a></p>'
                % (rel("lab/index.html", lang, depth) + "#" + lab_ex["id"],
                   "جرّبه في المختبر" if lang == "ar" else "Try it in the lab")) if lab_ex else ''
    path_id = ""
    for (li_, lvl_) in enumerate(C.LEVELS):
        for ei_, _ep in enumerate(lvl_["episodes"]):
            if C.READY.get((li_, ei_)) == slug:
                path_id = "l%d-%d" % (li_, ei_ + 1)
    wr = ex.get("write")
    write_html, write_js = "", ""
    if wr:
        ok_msg = ("تم. التقرير مقبول، وسُجّل الدرس كمكتمل." if lang == "ar"
                  else "Done. The report is accepted and the lesson is marked complete.")
        bad_msg = ("لم يكتمل بعد: جملتان على الأقل، وخمسة عشر كلمة، وذكر الوقت وكلمة «احتواء»." if lang == "ar"
                   else "Not yet: at least two sentences, fifteen words, and the time and the word containment.")
        write_html = (
            '<div class="card" data-writebox data-slug="%s" data-req="%s" data-ok="%s" data-bad="%s">'
            '<h2 style="margin-top:0">%s</h2>'
            '<p>%s</p>'
            '<textarea data-writearea rows="4" dir="%s" style="width:100%%;background:#0d1117;color:#e6edf3;'
            'border:1px solid #30363d;border-radius:8px;padding:10px;font:inherit;box-sizing:border-box"></textarea>'
            '<p style="margin:10px 0 0"><button class="btn small" type="button" data-writecheck>%s</button></p>'
            '<p data-writeresult style="margin:8px 0 0"></p>'
            '<p style="color:var(--dim);font-size:14px;margin:8px 0 0">%s</p>'
            '</div>'
        ) % (path_id, esc(",".join(wr.get("require", []))), ok_msg, bad_msg,
             ("تقريرك" if lang == "ar" else "Your report"), wr["prompt"],
             "rtl" if lang == "ar" else "ltr",
             ("تحقق من التقرير" if lang == "ar" else "Check the report"), esc(wr["hint"]))
        write_js = """
<script>
document.addEventListener('DOMContentLoaded', function(){
  var box=document.querySelector('[data-writebox]'); if(!box) return;
  var btn=box.querySelector('[data-writecheck]'), ta=box.querySelector('[data-writearea]'),
      out=box.querySelector('[data-writeresult]');
  btn.addEventListener('click', function(){
    var v=(ta.value||'').trim();
    var NL=String.fromCharCode(10), QM=String.fromCharCode(1567);
    var flat=v.split(NL).join('. ');
    var sents=flat.split(new RegExp('[.!?' + QM + ']')).filter(function(x){ return x.trim().length>2; }).length;
    var words=v.split(/\s+/).filter(Boolean).length;
    var need=(box.getAttribute('data-req')||'').split(',').filter(Boolean);
    var low=v.toLowerCase();
    var missing=need.filter(function(t){ return low.indexOf(t.toLowerCase())===-1; });
    if(sents>=2 && words>=15 && missing.length===0){
      out.innerHTML='<span style="color:#4ec97a">'+box.getAttribute('data-ok')+'</span>';
      try{
        var o=JSON.parse(localStorage.getItem('kod.progress.v1')||'{}')||{};
        o[box.getAttribute('data-slug')]=1;
        localStorage.setItem('kod.progress.v1', JSON.stringify(o));
      }catch(e){}
    } else {
      out.innerHTML='<span style="color:#ff6b6b">'+box.getAttribute('data-bad')+'</span>';
    }
  });
});
</script>"""

    have_next = bool(T.get("next_slug")) and T.get("next_slug") in FS_TREES
    next_href = rel("lesson/%s/index.html" % T["next_slug"], lang, depth) if have_next else ""

    body = "\n".join([
        '<p style="margin-top:20px"><a href="%s">%s</a></p>' % (rel("learn/index.html", lang, depth), C.UI[lang]["back_path"]),
        "<h1>%s</h1>" % esc(T["title"]),
        '<div class="lessonmeta"><span class="badge ready">%s %s · %s %s</span><span class="badge">⏱ %s</span></div>'
        % (C.UI[lang]["level_word"], L["level"] if lang == "ar" else L["level_en"],
           "الدرس" if lang == "ar" else "lesson", L["num"] if lang == "ar" else L["num_en"],
           esc(L["time"] if lang == "ar" else L["time_en"])),
        '<div class="objectives"><h2>%s</h2><ul>%s</ul></div>'
        % ("ماذا تخرج به من الدرس" if lang == "ar" else "What you take from this lesson", objs),
        "\n".join(parts),
        "<h2>%s</h2>" % ("التمرين" if lang == "ar" else "Exercise"),
        '<div class="rule"><p style="margin:0">%s</p></div>' % ex["mission"],
        lab_link,
        '<div class="helpbox">'
        '<button class="btn ghost small" type="button" data-help-btn data-next-label="%s" data-done-label="%s">%s</button>'
        '<ol class="helpsteps" data-help-steps>%s</ol>'
        '<p class="hintnote" data-help-note hidden>%s</p></div>' % (
            ("خطوة أخرى" if lang == "ar" else "One more step"),
            ("هذا كل التلميح" if lang == "ar" else "That is all the help"),
            ("تلميح" if lang == "ar" else "Hint"),
            steps,
            ("يبدو أنك تحتاج مساعدة، فهذه أول خطوة." if lang == "ar"
             else "You look stuck, so here is the first step.")),
        '<span data-lesson-id="%s" hidden></span>' % path_id,
        term_markup(user, FS_TREES[slug](user), ex["flag"]),
        write_html,
        '<p style="color:var(--dim);font-size:14px">%s</p>'
        % ("لا يخرج أي أمر من المتصفح. هذا النظام وهمي بالكامل." if lang == "ar"
           else "No command here leaves the browser. The system is entirely simulated."),
        '<div class="lessonnav">'
        '<a class="btn ghost small" href="%s">%s</a>%s</div>' % (
            rel("learn/index.html", lang, depth), C.UI[lang]["prev_lesson"],
            ('<a class="btn ghost small" href="%s">%s: %s</a>' % (next_href, C.UI[lang]["next_lesson"], esc(T["next"]))) if next_href else ""),
    ])
    title = ("%s — كود وأمان" % T["title"]) if lang == "ar" else ("%s — Kod wa Aman" % T["title"])
    js = '<script src="%s" defer></script>' % (("../" * depth) + "assets/shell.js") + write_js
    return page_shell(lang, page, depth, "learn", title, T["objectives"][0], body, extra_scripts=js)


def build_sitemap(pages):
    """pages: the (path, html) list the build just wrote, so nothing is missed."""
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
           'xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    seen = set()
    for path, _html in pages:
        if not path.endswith(".html") or path in seen or path.endswith("app.html"):
            continue
        seen.add(path)
        if path.startswith("en/"):
            continue
        out.append("  <url>")
        out.append("    <loc>%s</loc>" % abs_url(path, "ar"))
        out.append('    <xhtml:link rel="alternate" hreflang="en" href="%s"/>' % abs_url(path, "en"))
        out.append('    <xhtml:link rel="alternate" hreflang="ar" href="%s"/>' % abs_url(path, "ar"))
        out.append("  </url>")
        out.append("  <url>")
        out.append("    <loc>%s</loc>" % abs_url(path, "en"))
        out.append('    <xhtml:link rel="alternate" hreflang="ar" href="%s"/>' % abs_url(path, "ar"))
        out.append('    <xhtml:link rel="alternate" hreflang="en" href="%s"/>' % abs_url(path, "en"))
        out.append("  </url>")
    out.append("</urlset>")
    return "\n".join(out) + "\n"


def build_robots():
    return "User-agent: *\nAllow: /\nDisallow: /kod-wa-aman/_src/\nSitemap: %ssitemap.xml\n" % BASE


AR_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")


def normalize_digits(text):
    """Latin digits everywhere on the site: it is a technical site with ports,
    versions and command output, so one numeral system, not two."""
    return text.translate(AR_DIGITS)


def write(path, text):
    text = normalize_digits(text)
    full = os.path.join(SITE_DIR, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(text)
    return full


def main():
    out = SITE_DIR
    if "--out" in sys.argv:
        out = sys.argv[sys.argv.index("--out") + 1]
        globals()["SITE_DIR"] = out

    pages = []
    for lang in LANGS:
        pre = "" if lang == "ar" else "en/"
        pages.append((pre + "index.html", build_home(lang)))
        pages.append((pre + "learn/index.html", build_learn(lang)))
        pages.append((pre + "lesson/linux-01/index.html", build_lesson(lang)))
        for L in LS.LESSONS + LS2.LESSONS2 + LS3.LESSONS3 + LS4.LESSONS4 + LS5.LESSONS5 + LS6.LESSONS6:
            pages.append((pre + "lesson/%s/index.html" % L["slug"], build_lesson_ex(lang, L)))
        pages.append((pre + "challenges/index.html", build_challenges(lang)))
        for c in C.CHALLENGES:
            pages.append((pre + "challenges/%s/index.html" % c["slug"], build_challenge(lang, c)))
        pages.append((pre + "challenges/open-door/app.html", build_app(lang)))
        pages.append((pre + "lab/index.html", build_lab_graded(lang)))
        pages.append((pre + "lab/shell/index.html", build_shell(lang, "hidden")))
        pages.append((pre + "lab/shell/search/index.html", build_shell(lang, "search")))
        pages.append((pre + "world/index.html", build_world(lang)))
        pages.append((pre + "glossary/index.html", build_glossary(lang)))
        pages.append((pre + "community/index.html", build_community(lang)))
        pages.append((pre + "about/index.html", build_about(lang)))
        pages.append((pre + "certificate/index.html", build_certificate(lang)))

    for path, text in pages:
        write(path, text)
    write("sitemap.xml", build_sitemap(pages))
    write("robots.txt", build_robots())
    print("wrote %d pages" % len(pages))


if __name__ == "__main__":
    main()
