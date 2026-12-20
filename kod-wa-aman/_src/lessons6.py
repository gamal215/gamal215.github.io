# -*- coding: utf-8 -*-
"""Lessons 31–34 and 41–45 for «كود وأمان» — the rest of levels 3 and 5."""


def _d(children):
    return {"type": "dir", "children": children}


def _root(children, **extra):
    d = {"type": "dir", "children": children}
    d.update(extra)
    return d


def _f(text, perm="-rw-r--r--"):
    return {"type": "file", "content": text, "perm": perm}


FILES = (
    "name          created            modified\n"
    "notes.txt     2026-12-19 10:02   2026-12-19 10:02\n"
    "invoice.pdf   2026-12-18 09:11   2026-12-19 03:47\n"
    "report.docx   2026-12-19 12:00   2026-12-19 11:58\n"
    "photo.jpg     2026-12-17 21:30   2026-12-17 21:30\n"
)

IR_RULE = (
    "الترتيب المتّبع في هذا الفريق:\n"
    "1) تثبيت الأدلة المتطايرة (الذاكرة) قبل أي إجراء.\n"
    "2) العزل عن الشبكة.\n"
    "3) الاستئصال.\n"
    "4) التعافي.\n"
)

IR_ACTIONS = (
    "A1 — أعد تشغيل السيرفر.\n"
    "A2 — خُذ نسخة من الذاكرة.\n"
    "A3 — اعزل الجهاز عن الشبكة.\n"
    "A4 — أبلغ الإدارة.\n"
)

AUTH = (
    "Dec 19 03:01:12 sshd[2210]: Failed password for admin from 203.0.113.77 port 51210\n"
    "Dec 19 03:01:19 sshd[2211]: Failed password for admin from 203.0.113.77 port 51212\n"
    "Dec 19 03:01:26 sshd[2212]: Failed password for admin from 203.0.113.77 port 51214\n"
    "Dec 19 03:01:33 sshd[2213]: Failed password for admin from 203.0.113.77 port 51216\n"
    "Dec 19 03:01:40 sshd[2214]: Failed password for admin from 203.0.113.77 port 51218\n"
    "Dec 19 03:01:47 sshd[2215]: Failed password for admin from 203.0.113.77 port 51220\n"
    "Dec 19 03:01:54 sshd[2216]: Failed password for admin from 203.0.113.77 port 51222\n"
    "Dec 19 03:02:01 sshd[2217]: Failed password for admin from 203.0.113.77 port 51224\n"
    "Dec 19 03:02:08 sshd[2218]: Failed password for admin from 203.0.113.77 port 51226\n"
    "Dec 19 03:02:15 sshd[2219]: Failed password for admin from 203.0.113.77 port 51228\n"
    "Dec 19 03:02:22 sshd[2220]: Failed password for admin from 203.0.113.77 port 51230\n"
    "Dec 19 03:02:29 sshd[2221]: Failed password for admin from 203.0.113.77 port 51232\n"
    "Dec 19 03:02:36 sshd[2222]: Failed password for admin from 203.0.113.77 port 51234\n"
    "Dec 19 03:02:43 sshd[2223]: Failed password for admin from 203.0.113.77 port 51236\n"
    "Dec 19 03:02:50 sshd[2224]: Failed password for admin from 203.0.113.77 port 51238\n"
    "Dec 19 03:02:57 sshd[2225]: Failed password for admin from 203.0.113.77 port 51240\n"
    "Dec 19 03:03:04 sshd[2226]: Failed password for admin from 203.0.113.77 port 51242\n"
    "Dec 19 03:03:11 sshd[2227]: Failed password for admin from 203.0.113.77 port 51244\n"
    "Dec 19 03:03:18 sshd[2228]: Failed password for admin from 203.0.113.77 port 51246\n"
    "Dec 19 03:03:25 sshd[2229]: Failed password for admin from 203.0.113.77 port 51248\n"
    "Dec 19 03:03:40 sshd[2230]: Accepted password for admin from 203.0.113.77 port 51250\n"
    "Dec 19 09:14:02 sshd[2410]: Failed password for learner from 198.51.100.9 port 44120\n"
    "Dec 19 09:14:31 sshd[2411]: Accepted password for learner from 198.51.100.9 port 44122\n"
    "Dec 19 11:02:07 sshd[2600]: Failed password for learner from 192.0.2.44 port 39110\n"
)

SCENARIOS = (
    "A — تختبر ثغرة على جهاز وهمي على جهازك.\n"
    "B — تفحص شبكة واي فاي الجار لتعرف كلمة السر.\n"
    "C — تجد ثغرة في تطبيق وتُبلغ الشركة عنها.\n"
    "D — تقرأ تقريرًا رسميًا عن تسريب سابق.\n"
)

OFFICE_SERVICES = (
    "22  ssh    — إدارة السيرفر\n"
    "80  http   — الموقع\n"
    "443 https  — الموقع\n"
    "53  dns    — سيرفر الأسماء الداخلي\n"
)

OFFICE_FIREWALL = (
    "22/tcp   ALLOW  Anywhere\n"
    "80/tcp   ALLOW  Anywhere\n"
    "443/tcp  ALLOW  Anywhere\n"
    "53/tcp   ALLOW  Anywhere\n"
    "21/tcp   ALLOW  Anywhere\n"
    "3306/tcp ALLOW  192.168.56.0/24\n"
)

FINDINGS = (
    "F-01  نسخة الخادم ظاهرة في الهيدر.\n"
    "F-02  لا حد لعدد محاولات الدخول.\n"
    "F-03  الكوكيز بلا خاصية Secure.\n"
    "F-04  طلب الفاتورة لا يفحص ملكية السجل.\n"
    "F-05  رسائل الخطأ تعرض تفاصيل الاستعلام.\n"
)

SEVERITY = (
    "F-01  Low\n"
    "F-02  High\n"
    "F-03  Medium\n"
    "F-04  Critical\n"
    "F-05  High\n"
)

ADS = (
    "إعلان 1 — مسؤول أنظمة مبتدئ\n"
    "المطلوب: Linux · Security+ · أساسيات الشبكات\n"
    "\n"
    "إعلان 2 — محلل أمن مبتدئ\n"
    "المطلوب: Security+ · SIEM · سكربتات\n"
    "\n"
    "إعلان 3 — مساعد مراجعة أمنية\n"
    "المطلوب: Security+ · تقارير · سحابة\n"
)

CERTS = (
    "Security+   — أساسيات الأمن، تُطلب في الوظائف المبتدئة.\n"
    "CCNA        — شبكات، مفيدة لمسؤول الأنظمة.\n"
    "eJPT        — اختبار اختراق مصرّح، للمسار الهجومي.\n"
)

WEEKS = (
    "الأسبوع 1 — أساسيات لينكس\n"
    "الطرفية 3 ساعات · المستخدمون والصلاحيات 4 ساعات · grep 3 ساعات\n"
    "\n"
    "الأسبوع 2 — الشبكات\n"
    "TCP/IP 3 ساعات · DNS 2 ساعة · الجدار الناري 4 ساعات\n"
)

AVAILABLE = "الوقت المتاح: 8 ساعات في الأسبوع.\n"


def tree_forensics(user):
    return _root({"home": _d({user: _d({
        "case": _d({"files.txt": _f(FILES)}),
    })}), })


def tree_first60(user):
    return _root({"home": _d({user: _d({
        "ir": _d({"rule.txt": _f(IR_RULE), "actions.txt": _f(IR_ACTIONS)}),
    })}), })


def tree_detect(user):
    return _root({"home": _d({user: _d({
        "logs": _d({"auth.log": _f(AUTH)}),
    })}), })


def tree_law(user):
    return _root({"home": _d({user: _d({
        "law": _d({"scenarios.txt": _f(SCENARIOS)}),
    })}), })


def tree_smallnet(user):
    return _root({"home": _d({user: _d({
        "office": _d({"services.txt": _f(OFFICE_SERVICES), "firewall.txt": _f(OFFICE_FIREWALL)}),
    })}), })


def tree_webreview(user):
    return _root({"home": _d({user: _d({
        "review": _d({"findings.txt": _f(FINDINGS), "severity.txt": _f(SEVERITY)}),
    })}), })


def tree_ctf(user):
    return _root({"home": _d({user: _d({
        "ctf": _d({"challenges": _d({"flag.txt": _f("KOD{perm_lab}")})}),
    })}), })


def tree_jobs(user):
    return _root({"home": _d({user: _d({
        "jobs": _d({"ads.txt": _f(ADS), "certs.txt": _f(CERTS)}),
    })}), })


def tree_plan30(user):
    return _root({"home": _d({user: _d({
        "plan": _d({"weeks.txt": _f(WEEKS), "available.txt": _f(AVAILABLE)}),
    })}), })


TREES6 = {
    "forensics": tree_forensics,
    "first60": tree_first60,
    "detect": tree_detect,
    "law": tree_law,
    "smallnet": tree_smallnet,
    "webreview": tree_webreview,
    "ctf": tree_ctf,
    "jobs": tree_jobs,
    "plan30": tree_plan30,
}


LESSONS6 = [
    # ---------------------------------------------------------------- 31 (level 3)
    {
        "slug": "forensics", "num": "٣١", "num_en": "31", "level": "٣", "level_en": "3",
        "time": "١٦–١٨ دقيقة", "time_en": "16–18 min",
        "ar": {
            "title": "الأدلة الجنائية الرقمية: ما يبقى بعد الحادث",
            "objectives": [
                "ترتب الأدلة بحسب سرعة زوالها.",
                "تعرف لماذا يُعمل على نسخة لا على الأصل.",
                "تقرأ طوابع زمنية وتكتشف العبث بها.",
            ],
            "sections": [
                ("h2", "الأدلة تختفي بسرعة"),
                ("p", "الذاكرة تضيع عند إعادة التشغيل، والملفات المؤقتة تُكتب فوقها، والسجل يُدوَّر بعد أيام. لذلك ترتيب العمل محدد: الأسرع زوالًا أولًا، والأبطأ بعد ذلك."),
                ("pre", "cat case/files.txt"),
                ("h2", "الطوابع الزمنية تكذب"),
                ("p", "الطابع الزمني قابل للتعديل. والملف الذي عُدّل قبل أن يُنشأ دليل على عبث، لا على خطأ بريء. الطوابع تُقارن ببعضها ولا تُصدَّق وحدها."),
                ("p", "قارن عمود <code>created</code> بعمود <code>modified</code>. الملف الذي يسبق تعديله إنشاءه مستحيل زمنيًا، ومنه يبدأ السؤال."),
                ("note", "خُذ بصمة (hash) للقرص قبل أي عمل، واعمل على نسخة. البصمة تجعل من يعمل بعدك يتأكد أن الأدلة لم تتغير بيدك."),
                ("table", [
                    ["الدليل", "سرعة زواله"],
                    ["الذاكرة", "تضيع عند الإطفاء"],
                    ["حالة الشبكة", "تتغير في دقائق"],
                    ["القرص", "يبقى إن لم يُكتب عليه"],
                ]),
            ],
            "exercise": {
                "mission": "في <code>case</code> قائمة ملفات بطوابعها. ملف واحد عُدّل قبل أن يُنشأ. اعرف اسمه واكتب <code>check</code> والاسم.",
                "steps": ["<code>cat case/files.txt</code>", "قارن <code>created</code> بـ<code>modified</code>", "الملف الذي تعديله قبل إنشائه", "<code>check</code> والاسم"],
                "flag": "report.docx",
            },
            "next": "أول ٦٠ دقيقة",
            "next_slug": "first60",
        },
        "en": {
            "title": "Digital forensics: what survives an incident",
            "objectives": [
                "Order evidence by how fast it disappears.",
                "Understand why you work on a copy, not the original.",
                "Read timestamps and spot tampering.",
            ],
            "sections": [
                ("h2", "Evidence disappears quickly"),
                ("p", "Memory is lost on restart, temporary files get overwritten, and logs rotate after a few days. So the order of work is fixed: the fastest to vanish first, the slowest after."),
                ("pre", "cat case/files.txt"),
                ("h2", "Timestamps lie"),
                ("p", "A timestamp can be changed. A file modified before it was created is evidence of tampering, not of an innocent mistake. Timestamps are compared with each other, never trusted alone."),
                ("p", "Compare the <code>created</code> column with <code>modified</code>. A file modified before it was created is impossible in time, and that is where the question starts."),
                ("note", "Take a hash of the disk before any work, and work on a copy. The hash lets whoever comes after you confirm the evidence did not change in your hands."),
                ("table", [
                    ["Evidence", "How fast it vanishes"],
                    ["Memory", "Lost on power off"],
                    ["Network state", "Changes in minutes"],
                    ["Disk", "Survives if not written to"],
                ]),
            ],
            "exercise": {
                "mission": "In <code>case</code> there is a file list with timestamps. One file was modified before it was created. Find its name and type <code>check</code> and the name.",
                "steps": ["<code>cat case/files.txt</code>", "Compare <code>created</code> with <code>modified</code>", "The file modified before it was created", "<code>check</code> and the name"],
                "flag": "report.docx",
            },
            "next": "The first 60 minutes",
            "next_slug": "first60",
        },
    },
    # ---------------------------------------------------------------- 32 (level 3)
    {
        "slug": "first60", "num": "٣٢", "num_en": "32", "level": "٣", "level_en": "3",
        "time": "١٤–١٦ دقيقة", "time_en": "14–16 min",
        "ar": {
            "title": "أول ٦٠ دقيقة في الاستجابة لحادث",
            "objectives": [
                "تعرف الإجراء الذي يجب أن يسبق غيره.",
                "تفهم لماذا إعادة التشغيل تمحو الدليل.",
                "ترتب خطوات الاستجابة بلا ارتباك.",
            ],
            "sections": [
                ("h2", "الستون دقيقة الأولى تحدّد الباقي"),
                ("p", "في الساعة الأولى تُتخذ قرارات لا رجعة فيها: هل نعزل الجهاز؟ هل نطفئه؟ من يعرف؟ الترتيب الخاطئ يمحو الأدلة أو يوسّع الضرر."),
                ("pre", "cat ir/rule.txt\ncat ir/actions.txt"),
                ("p", "القاعدة المكتوبة في الملف تحدد الترتيب: تثبيت الأدلة المتطايرة أولًا، ثم العزل، ثم الاستئصال، ثم التعافي. اقرأ القاعدة قبل أن تختار."),
                ("note", "إطفاء الجهاز يمحو الذاكرة. إن كان الجهاز يعمل فابدأ بالذاكرة، لا بمفتاح الطاقة."),
                ("table", [
                    ["المرحلة", "الهدف"],
                    ["تحديد", "ما الذي حدث؟"],
                    ["احتواء", "إيقاف الانتشار"],
                    ["استئصال", "إزالة السبب"],
                ]),
            ],
            "exercise": {
                "mission": "في <code>ir</code> قاعدة الترتيب وقائمة إجراءات. اعرف الإجراء الذي يجب أن يكون أولًا واكتب <code>check</code> ورمزه.",
                "steps": ["<code>cat ir/rule.txt</code>", "<code>cat ir/actions.txt</code>", "أول خطوة في القاعدة", "<code>check</code> والرمز"],
                "flag": "A2",
            },
            "next": "كشف الشذوذ في السجلات",
            "next_slug": "detect",
        },
        "en": {
            "title": "The first 60 minutes of an incident",
            "objectives": [
                "Know which action has to come before the others.",
                "Understand why a restart erases evidence.",
                "Order the response steps without panic.",
            ],
            "sections": [
                ("h2", "The first hour decides the rest"),
                ("p", "In the first hour you make decisions you cannot undo: do we isolate the machine? do we power it off? who knows? The wrong order erases evidence or widens the damage."),
                ("pre", "cat ir/rule.txt\ncat ir/actions.txt"),
                ("p", "The written rule fixes the order: capture volatile evidence first, then isolate, then eradicate, then recover. Read the rule before you choose."),
                ("note", "Powering off erases memory. If the machine is running, start with memory, not with the power switch."),
                ("table", [
                    ["Stage", "The goal"],
                    ["Identification", "What happened?"],
                    ["Containment", "Stop the spread"],
                    ["Eradication", "Remove the cause"],
                ]),
            ],
            "exercise": {
                "mission": "In <code>ir</code> there is the ordering rule and a list of actions. Find the action that must come first and type <code>check</code> and its code.",
                "steps": ["<code>cat ir/rule.txt</code>", "<code>cat ir/actions.txt</code>", "The first step in the rule", "<code>check</code> and the code"],
                "flag": "A2",
            },
            "next": "Spotting the anomaly",
            "next_slug": "detect",
        },
    },
    # ---------------------------------------------------------------- 33 (level 3)
    {
        "slug": "detect", "num": "٣٣", "num_en": "33", "level": "٣", "level_en": "3",
        "time": "١٥–١٧ دقيقة", "time_en": "15–17 min",
        "ar": {
            "title": "الدفاع: السجلات وكشف الشذوذ",
            "objectives": [
                "تفرّق بين خطأ مستخدم وهجوم آلي.",
                "تعدّ المحاولات لكل عنوان.",
                "تلاحظ النجاح الذي جاء بعد سلسلة فشل.",
            ],
            "sections": [
                ("h2", "الشذوذ ليس خطأً"),
                ("p", "الخطأ يظهر مرة، والهجوم يتكرر. عشرون محاولة فاشلة من عنوان واحد في دقيقتين ليست مستخدمًا نسي كلمة مروره، بل أداة تعمل."),
                ("pre", "cat logs/auth.log\ngrep -c Failed logs/auth.log"),
                ("p", "عدّ المحاولات لكل عنوان، ثم انظر إلى ما بعدها. النجاح بعد سلسلة فشل هو ما يستحق التحقيق، لا الفشل وحده."),
                ("note", "لا تغلق المنفذ وتكتفي. إن نجح دخول، فالحساب نفسه انكشف، وكلمة مروره تُغيَّر قبل أي شيء آخر."),
                ("table", [
                    ["المؤشر", "ما يعنيه"],
                    ["تكرار سريع", "أداة لا إنسان"],
                    ["توقيت غريب", "نشاط آلي"],
                    ["نجاح بعد فشل", "الحساب انكشف"],
                ]),
            ],
            "exercise": {
                "mission": "في <code>logs/auth.log</code> عنوان واحد حاول مرات كثيرة ثم نجح. اعرف العنوان واكتب <code>check</code> والعنوان.",
                "steps": ["<code>grep Failed logs/auth.log</code>", "<code>grep Accepted logs/auth.log</code>", "العنوان المشترك", "<code>check</code> والعنوان"],
                "flag": "203.0.113.77",
            },
            "next": "القانون والأخلاق",
            "next_slug": "law",
        },
        "en": {
            "title": "Defence: logs and spotting the anomaly",
            "objectives": [
                "Tell a user mistake from an automated attack.",
                "Count attempts per address.",
                "Notice a success that followed a run of failures.",
            ],
            "sections": [
                ("h2", "An anomaly is not a mistake"),
                ("p", "A mistake shows once; an attack repeats. Twenty failed attempts from one address in two minutes is not a user who forgot a password, it is a tool at work."),
                ("pre", "cat logs/auth.log\ngrep -c Failed logs/auth.log"),
                ("p", "Count the attempts per address, then look at what followed. A success after a run of failures is what deserves the investigation, not the failure alone."),
                ("note", "Do not just close the port. If a login succeeded, the account itself is exposed, and its password changes before anything else."),
                ("table", [
                    ["Signal", "What it means"],
                    ["Fast repetition", "A tool, not a person"],
                    ["An odd hour", "Automated activity"],
                    ["Success after failure", "The account is exposed"],
                ]),
            ],
            "exercise": {
                "mission": "In <code>logs/auth.log</code> one address tried many times and then succeeded. Find the address and type <code>check</code> and the address.",
                "steps": ["<code>grep Failed logs/auth.log</code>", "<code>grep Accepted logs/auth.log</code>", "The address in both", "<code>check</code> and the address"],
                "flag": "203.0.113.77",
            },
            "next": "Law and ethics",
            "next_slug": "law",
        },
    },
    # ---------------------------------------------------------------- 34 (level 3)
    {
        "slug": "law", "num": "٣٤", "num_en": "34", "level": "٣", "level_en": "3",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
        "ar": {
            "title": "القانون والأخلاق: أين يقف التعلّم",
            "objectives": [
                "تفرّق بين جهازك وجهاز غيرك.",
                "تعرف الطريق الصحيح عند اكتشاف ثغرة.",
                "تعرف لماذا لا يُشترط الضرر لوقوع المخالفة.",
            ],
            "sections": [
                ("h2", "سطر واحد يفصل"),
                ("p", "هل تملك الجهاز، أو كتب لك صاحبه تصريحًا؟ ما دون ذلك مخالفة، ولو لم يحدث ضرر. القانون المصري ١٧٥ لسنة ٢٠١٨ يعاقب على الدخول غير المصرّح به، والضرر ليس شرطًا."),
                ("pre", "cat law/scenarios.txt"),
                ("p", "اقرأ الحالات الأربع. ثلاث منها تعليمية وقانونية، وواحدة لا. المعيار ليس النية، بل الملكية أو التصريح."),
                ("h2", "عندما تجد ثغرة"),
                ("p", "الطريق واحد: بلاغ إلى صاحب النظام أو إلى جهة مسؤولة، بوصف واضح وبلا نشر. النشر قبل الإصلاح يعرّض الناس للخطر، ويحوّل الباحث إلى مشكلة."),
                ("note", "لا تُجرّب الثغرة لتعرف إن كانت تعمل. الوصف يكفي، والتجربة على نظام غيرك هي المخالفة نفسها."),
                ("table", [
                    ["الحالة", "الحكم"],
                    ["جهازك أو مختبرك", "تعليمي"],
                    ["جهاز مكتوب لك عليه", "مصرّح"],
                    ["جهاز غيرك", "مخالفة"],
                ]),
            ],
            "exercise": {
                "mission": "في <code>law</code> أربع حالات. واحدة مخالفة. اعرف رمزها واكتب <code>check</code> والرمز.",
                "steps": ["<code>cat law/scenarios.txt</code>", "ابحث عن الحالة التي على جهاز غيرك", "رمزها في أول السطر", "<code>check</code> والرمز"],
                "flag": "B",
            },
            "next": "تأمين تطبيقات الويب",
            "next_slug": "web-app",
        },
        "en": {
            "title": "Law and ethics: where learning stops",
            "objectives": [
                "Tell your machine from someone else's.",
                "Know the right route when you find a flaw.",
                "Understand why harm is not required for an offence.",
            ],
            "sections": [
                ("h2", "One line separates them"),
                ("p", "Do you own the machine, or does its owner have a written authorisation for you? Anything else is an offence, even with no harm done. Egyptian law 175/2018 punishes unauthorised access, and harm is not a condition."),
                ("pre", "cat law/scenarios.txt"),
                ("p", "Read the four cases. Three are educational and lawful, one is not. The test is not intent, it is ownership or authorisation."),
                ("h2", "When you find a flaw"),
                ("p", "There is one route: a report to the owner or to a responsible body, clearly described and not published. Publishing before a fix puts people at risk and turns the researcher into a problem."),
                ("note", "Do not test the flaw to see whether it works. A description is enough, and testing on someone else's system is the offence itself."),
                ("table", [
                    ["The case", "The verdict"],
                    ["Your machine or lab", "Educational"],
                    ["A machine you are cleared for", "Authorised"],
                    ["Someone else's machine", "An offence"],
                ]),
            ],
            "exercise": {
                "mission": "In <code>law</code> there are four cases. One is an offence. Find its code and type <code>check</code> and the code.",
                "steps": ["<code>cat law/scenarios.txt</code>", "Look for the case on someone else's system", "Its code at the start of the line", "<code>check</code> and the code"],
                "flag": "B",
            },
            "next": "Web application security",
            "next_slug": "web-app",
        },
    },
    # ---------------------------------------------------------------- 41 (level 5)
    {
        "slug": "smallnet", "num": "٤١", "num_en": "41", "level": "٥", "level_en": "5",
        "time": "١٨–٢٠ دقيقة", "time_en": "18–20 min",
        "ar": {
            "title": "تأمين شبكة صغيرة من الصفر",
            "objectives": [
                "تبدأ من الخدمات لا من الأوامر.",
                "تقارن المفتوح بالمطلوب.",
                "تغلق ما لا يحتاجه أحد قبل أن يُستغل.",
            ],
            "sections": [
                ("h2", "قبل أي قاعدة"),
                ("p", "لا تبدأ بقواعد الجدار الناري. ابدأ بسؤال: ما الخدمات التي يحتاجها هذا المكتب فعلًا؟ اكتبها، ثم أغلق كل شيء آخر. القاعدة المكتوبة تُراجع، والذاكرة لا تُراجع."),
                ("pre", "cat office/services.txt\ncat office/firewall.txt"),
                ("p", "قارن القائمتين سطرًا بسطر. كل منفذ مفتوح وليس في قائمة الخدمات فرصة لا يحتاجها أحد، وغالبًا نُسي بعد تجربة قديمة."),
                ("h2", "المنفذ والنسخة"),
                ("p", "غلق المنفذ لا يكفي إن كانت الخدمة قديمة. الاثنان يُعالجان معًا: النسخة تُحدَّث، والمنفذ يُفتح لمن يحتاجه فقط."),
                ("note", "راجع القواعد كل ثلاثة أشهر. القاعدة التي فُتحت لتجربة تبقى سنوات إن لم يسأل أحد عنها."),
                ("table", [
                    ["المنفذ", "الاستخدام"],
                    ["22", "إدارة السيرفر"],
                    ["80 و443", "الموقع"],
                    ["53", "أسماء داخلي"],
                ]),
            ],
            "exercise": {
                "mission": "في <code>office</code> قائمة الخدمات المطلوبة وحالة الجدار الناري. منفذ واحد مفتوح وليس مطلوبًا. اعرف رقمه واكتب <code>check</code> والرقم.",
                "steps": ["<code>cat office/services.txt</code>", "<code>cat office/firewall.txt</code>", "المنفذ المفتوح وغير المطلوب", "<code>check</code> والرقم"],
                "flag": "21",
            },
            "next": "مراجعة أمنية لتطبيق ويب",
            "next_slug": "webreview",
        },
        "en": {
            "title": "Securing a small network from scratch",
            "objectives": [
                "Start from the services, not from the commands.",
                "Compare what is open with what is needed.",
                "Close what nobody needs before it is used against you.",
            ],
            "sections": [
                ("h2", "Before any rule"),
                ("p", "Do not start with firewall rules. Start with a question: which services does this office actually need? Write them down, then close everything else. A written rule can be reviewed; memory cannot."),
                ("pre", "cat office/services.txt\ncat office/firewall.txt"),
                ("p", "Compare the two lists line by line. Every open port that is not on the services list is an opportunity nobody needs, usually forgotten after an old experiment."),
                ("h2", "The port and the version"),
                ("p", "Closing the port is not enough if the service is old. Both are handled together: the version is updated, and the port is opened only to those who need it."),
                ("note", "Review the rules every three months. A rule opened for an experiment stays for years if nobody asks about it."),
                ("table", [
                    ["Port", "Use"],
                    ["22", "Server administration"],
                    ["80 and 443", "The website"],
                    ["53", "Internal names"],
                ]),
            ],
            "exercise": {
                "mission": "In <code>office</code> there is the required services list and the firewall state. One port is open and not required. Find its number and type <code>check</code> and the number.",
                "steps": ["<code>cat office/services.txt</code>", "<code>cat office/firewall.txt</code>", "The open port that is not required", "<code>check</code> and the number"],
                "flag": "21",
            },
            "next": "A security review of a web app",
            "next_slug": "webreview",
        },
    },
    # ---------------------------------------------------------------- 42 (level 5)
    {
        "slug": "webreview", "num": "٤٢", "num_en": "42", "level": "٥", "level_en": "5",
        "time": "١٦–١٨ دقيقة", "time_en": "16–18 min",
        "ar": {
            "title": "مراجعة أمنية لتطبيق ويب على مختبرنا",
            "objectives": [
                "تقرأ ملاحظات وتصنّف خطورتها.",
                "تربط الملاحظة بدليلها لا بانطباعك.",
                "تخرج بملاحظة واحدة قابلة للتنفيذ.",
            ],
            "sections": [
                ("h2", "المراجعة قائمة قرارات"),
                ("p", "لكل ملاحظة أربعة أجزاء: ما هي، وأين، وما خطورتها، وما الإصلاح. المراجعة التي لا تقول الإصلاح ليست مراجعة، بل شكوى."),
                ("pre", "cat review/findings.txt\ncat review/severity.txt"),
                ("p", "الخطورة في ملف والوصف في آخر. اقرأ الاثنين معًا، ثم اختر الملاحظة التي تجمع بين أعلى خطورة وموضوع الصلاحية."),
                ("h2", "الدليل قبل الحكم"),
                ("p", "لا تُرسل ملاحظة بلا دليل: الطلب، والرد، والوقت. «يبدو غير آمن» لا يُصلَح، والطلب الذي أعاد بيانات غير صاحبه يُصلَح في اليوم نفسه."),
                ("note", "ابدأ بأخطر ملاحظة لا بأسهلها. القائمة الطويلة تُقرأ مرة، والملاحظة الحرجة تُصلَح فورًا."),
                ("table", [
                    ["الخطورة", "المعنى"],
                    ["Critical", "بيانات مستخدم مكشوفة"],
                    ["High", "يمكن استغلاله بسهولة"],
                    ["Medium", "يحتاج شرطًا إضافيًا"],
                ]),
            ],
            "exercise": {
                "mission": "في <code>review</code> قائمة ملاحظات وملف خطورة. ملاحظة واحدة <code>Critical</code> وموضوعها الصلاحية. اعرف رقمها واكتب <code>check</code> والرقم.",
                "steps": ["<code>cat review/severity.txt</code>", "<code>cat review/findings.txt</code>", "الملاحظة الحرجة عن الصلاحية", "<code>check</code> ورقمها"],
                "flag": "F-04",
            },
            "next": "ابنِ بيئة CTF",
            "next_slug": "ctf",
        },
        "en": {
            "title": "A security review of a web app on our lab",
            "objectives": [
                "Read findings and rank their severity.",
                "Tie a finding to its evidence, not to your impression.",
                "Come out with one finding that can be acted on.",
            ],
            "sections": [
                ("h2", "A review is a list of decisions"),
                ("p", "Every finding has four parts: what it is, where, how serious, and the fix. A review without a fix is not a review, it is a complaint."),
                ("pre", "cat review/findings.txt\ncat review/severity.txt"),
                ("p", "Severity sits in one file and the description in another. Read both, then pick the finding that combines the highest severity with authorization."),
                ("h2", "Evidence before verdict"),
                ("p", "Never send a finding without evidence: the request, the response, the time. \"Looks insecure\" does not get fixed; a request that returned someone else's data gets fixed the same day."),
                ("note", "Start with the most serious finding, not the easiest. A long list gets read once; a critical finding gets fixed at once."),
                ("table", [
                    ["Severity", "What it means"],
                    ["Critical", "User data exposed"],
                    ["High", "Easy to exploit"],
                    ["Medium", "Needs another condition"],
                ]),
            ],
            "exercise": {
                "mission": "In <code>review</code> there is a findings list and a severity file. One finding is <code>Critical</code> and about authorization. Find its number and type <code>check</code> and the number.",
                "steps": ["<code>cat review/severity.txt</code>", "<code>cat review/findings.txt</code>", "The critical finding about authorization", "<code>check</code> and its number"],
                "flag": "F-04",
            },
            "next": "Build a CTF",
            "next_slug": "ctf",
        },
    },
    # ---------------------------------------------------------------- 43 (level 5)
    {
        "slug": "ctf", "num": "٤٣", "num_en": "43", "level": "٥", "level_en": "5",
        "time": "١٤–١٦ دقيقة", "time_en": "14–16 min",
        "ar": {
            "title": "ابنِ بيئة CTF بنفسك",
            "objectives": [
                "تعرف ما يجعل التحدي تعليميًا.",
                "تضبط صلاحيات ملف الـflag.",
                "تتجنب الأخطاء التي تُفسد التحدي.",
            ],
            "sections": [
                ("h2", "التحدي الجيد سؤال واحد"),
                ("p", "التحدي الذي يحتاج عشرة تلميحات ليس تحديًا بل لغزًا. اجعل كل تحدي يعلّم فكرة واحدة، واكتب له هدفًا في سطر."),
                ("pre", "ls ctf/challenges\nls -l ctf/challenges"),
                ("p", "الصلاحيات جزء من اللغز. ملف مقروء للجميع يجعل الحل بلا معنى، لأن أي زائر يقرأه مباشرة."),
                ("h2", "أخطاء تُفسد التحدي"),
                ("p", "الحل مكتوب في المجلد نفسه، أو اسم الملف يكشف الفكرة، أو الـflag في صفحة الوصف. كل واحدة منها تُلغي التحدي قبل أن يبدأ."),
                ("note", "اجعل التحدي على بيئة معزولة، ولا تضع فيه أي بيانات حقيقية. التحدي للتعليم، لا لعرض مهارة على نظام حقيقي."),
                ("table", [
                    ["الخطأ", "الأثر"],
                    ["صلاحية مفتوحة", "الحل بلا معنى"],
                    ["حل في نفس المجلد", "التحدي انتهى"],
                    ["اسم يكشف الفكرة", "لا تعلّم"],
                ]),
            ],
            "exercise": {
                "mission": "في <code>ctf/challenges</code> ملف فيه الـflag ومقروء للجميع. غيّر صلاحياته إلى <code>600</code>، ثم اقرأ الـflag واكتب <code>check</code> والـflag.",
                "steps": ["<code>ls -l ctf/challenges</code>", "<code>chmod 600 ctf/challenges/flag.txt</code>", "<code>cat ctf/challenges/flag.txt</code>", "<code>check</code> والـflag"],
                "flag": "KOD{perm_lab}",
            },
            "next": "طريق الشغل والشهادات",
            "next_slug": "jobs",
        },
        "en": {
            "title": "Build your own CTF",
            "objectives": [
                "Know what makes a challenge educational.",
                "Set the permissions on the flag file.",
                "Avoid the mistakes that spoil a challenge.",
            ],
            "sections": [
                ("h2", "A good challenge is one question"),
                ("p", "A challenge that needs ten hints is a puzzle, not a challenge. Make each one teach a single idea, and write its goal in one line."),
                ("pre", "ls ctf/challenges\nls -l ctf/challenges"),
                ("p", "Permissions are part of the puzzle. A world-readable file makes the solution meaningless, because any visitor reads it directly."),
                ("h2", "Mistakes that spoil it"),
                ("p", "The solution sits in the same folder, the file name gives the idea away, or the flag is in the description page. Any one of these ends the challenge before it starts."),
                ("note", "Keep the challenge on an isolated environment and put no real data in it. A challenge is for teaching, not for showing off on a real system."),
                ("table", [
                    ["The mistake", "The effect"],
                    ["Open permissions", "The solution means nothing"],
                    ["A solution in the folder", "The challenge is over"],
                    ["A name that gives it away", "No learning"],
                ]),
            ],
            "exercise": {
                "mission": "In <code>ctf/challenges</code> a file holds the flag and is world-readable. Change its permissions to <code>600</code>, then read the flag and type <code>check</code> and the flag.",
                "steps": ["<code>ls -l ctf/challenges</code>", "<code>chmod 600 ctf/challenges/flag.txt</code>", "<code>cat ctf/challenges/flag.txt</code>", "<code>check</code> and the flag"],
                "flag": "KOD{perm_lab}",
            },
            "next": "The job and certification route",
            "next_slug": "jobs",
        },
    },
    # ---------------------------------------------------------------- 44 (level 5)
    {
        "slug": "jobs", "num": "٤٤", "num_en": "44", "level": "٥", "level_en": "5",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
        "ar": {
            "title": "طريق الشغل والشهادات",
            "objectives": [
                "تقرأ إعلانات وتستخرج المطلوب المشترك.",
                "تعرف ما تفتحه الشهادة وما لا تفتحه.",
                "تعرف ما يُسأل عنه في المقابلة فعلًا.",
            ],
            "sections": [
                ("h2", "ما تطلبه الإعلانات فعلًا"),
                ("p", "الإعلان يذكر أدوات، والمقابلة تسأل عن قرارات. الشهادة تفتح الباب، والتجربة تُدخلك. من يجمع شهادات بلا مشروع يبقى عند الباب."),
                ("pre", "cat jobs/ads.txt\ncat jobs/certs.txt"),
                ("p", "اقرأ الإعلانات الثلاثة وابحث عن المطلوب المشترك. ما يتكرر في الثلاثة ليس صدفة، بل الحد الأدنى الذي يفترضه السوق."),
                ("h2", "المشروع قبل الشهادة"),
                ("p", "مشروع واحد يعمل خير من خمس شهادات بلا شيء. مراجعة أمنية كتبتها بنفسك، أو مختبر بنيته ووثّقته، تُسأل عنها في المقابلة أكثر من أي شهادة."),
                ("note", "لا تكتب في سيرتك ما لا تستطيع شرحه في دقيقتين. السطر الذي لا تدافع عنه يُضعف ما حوله."),
                ("table", [
                    ["المسار", "ما يناسبه"],
                    ["أساسي", "وظائف مبتدئة"],
                    ["شبكات", "مسؤول أنظمة"],
                    ["هجومي مصرّح", "اختبار اختراق"],
                ]),
            ],
            "exercise": {
                "mission": "في <code>jobs</code> ثلاثة إعلانات وقائمة شهادات. شهادة واحدة مطلوبة في الإعلانات الثلاثة. اعرف اسمها واكتب <code>check</code> والاسم.",
                "steps": ["<code>cat jobs/ads.txt</code>", "قارن المطلوب في الثلاثة", "<code>cat jobs/certs.txt</code>", "<code>check</code> والاسم"],
                "flag": "Security+",
            },
            "next": "خطة ٣٠ يوم",
            "next_slug": "plan30",
        },
        "en": {
            "title": "The job and certification route",
            "objectives": [
                "Read job ads and pull out what they share.",
                "Know what a certificate opens and what it does not.",
                "Know what an interview actually asks.",
            ],
            "sections": [
                ("h2", "What the ads actually ask for"),
                ("p", "The ad lists tools; the interview asks about decisions. A certificate opens the door, experience walks you through. Collecting certificates without a project leaves you at the door."),
                ("pre", "cat jobs/ads.txt\ncat jobs/certs.txt"),
                ("p", "Read the three ads and look for what they share. What repeats in all three is not a coincidence, it is the minimum the market assumes."),
                ("h2", "The project before the certificate"),
                ("p", "One working project beats five certificates with nothing behind them. A security review you wrote, or a lab you built and documented, comes up in interviews more than any certificate."),
                ("note", "Do not put a line on your CV you cannot explain in two minutes. A line you cannot defend weakens the ones around it."),
                ("table", [
                    ["The route", "What it suits"],
                    ["Foundations", "Entry-level roles"],
                    ["Networking", "Systems administration"],
                    ["Authorised offensive", "Penetration testing"],
                ]),
            ],
            "exercise": {
                "mission": "In <code>jobs</code> there are three ads and a list of certificates. One certificate is required in all three. Find its name and type <code>check</code> and the name.",
                "steps": ["<code>cat jobs/ads.txt</code>", "Compare what all three require", "<code>cat jobs/certs.txt</code>", "<code>check</code> and the name"],
                "flag": "Security+",
            },
            "next": "A 30-day plan",
            "next_slug": "plan30",
        },
    },
    # ---------------------------------------------------------------- 45 (level 5)
    {
        "slug": "plan30", "num": "٤٥", "num_en": "45", "level": "٥", "level_en": "5",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
        "ar": {
            "title": "خطة ٣٠ يوم: بالأرقام لا بالنية",
            "objectives": [
                "تحسب ساعات الأسبوع قبل أن تبدأ.",
                "تقارن الخطة بالوقت المتاح فعلًا.",
                "تحذف مهمة بدل أن تمدّ الخطة.",
            ],
            "sections": [
                ("h2", "الخطة بالأرقام"),
                ("p", "اكتب المهام، ثم الساعات، ثم قارنها بما تملك. الخطة التي تحتاج ضعف وقتك تُترك في الأسبوع الثاني، ويبقى منها الشعور بالفشل لا التعلّم."),
                ("pre", "cat plan/weeks.txt\ncat plan/available.txt"),
                ("p", "اجمع ساعات الأسبوع الأول وقارنها بالساعات المتاحة. إن زادت، فاحذف مهمة قبل أن تبدأ، لا بعد أسبوعين."),
                ("h2", "الراحة جزء من الخطة"),
                ("p", "يوم راحة في الأسبوع ليس ترفًا. الخطة التي لا راحة فيها تنكسر في العشرين، ويعود منها المتعلم إلى الصفر."),
                ("note", "قِس الأسبوع بالنتيجة لا بالساعات: ماذا تستطيع أن تفعل في نهايته؟ هذا السؤال أنفع من عدّ الدقائق."),
                ("table", [
                    ["الأسبوع", "التركيز"],
                    ["1", "أساسيات لينكس"],
                    ["2", "الشبكات"],
                    ["3 و4", "التطبيق على مختبرك"],
                ]),
            ],
            "exercise": {
                "mission": "اجمع ساعات الأسبوع الأول من <code>plan/weeks.txt</code>. اكتب <code>check</code> ورقم الساعات.",
                "steps": ["<code>cat plan/weeks.txt</code>", "ساعات الأسبوع الأول", "اجمعها", "<code>check</code> والرقم"],
                "flag": "10",
            },
            "next": "",
            "next_slug": "",
        },
        "en": {
            "title": "A 30-day plan: numbers, not intentions",
            "objectives": [
                "Count the week's hours before you start.",
                "Compare the plan with the time you actually have.",
                "Cut a task rather than stretch the plan.",
            ],
            "sections": [
                ("h2", "The plan in numbers"),
                ("p", "Write the tasks, then the hours, then compare them with what you have. A plan that needs twice your time is dropped in week two, and what remains is the feeling of failure, not the learning."),
                ("pre", "cat plan/weeks.txt\ncat plan/available.txt"),
                ("p", "Add up the first week's hours and compare them with the hours available. If they exceed them, cut a task before you start, not after two weeks."),
                ("h2", "Rest is part of the plan"),
                ("p", "One rest day a week is not a luxury. A plan with no rest breaks around day twenty, and the learner comes back to zero."),
                ("note", "Measure the week by its result, not its hours: what can you do at the end of it? That question is more useful than counting minutes."),
                ("table", [
                    ["Week", "Focus"],
                    ["1", "Linux foundations"],
                    ["2", "Networking"],
                    ["3 and 4", "Practice on your lab"],
                ]),
            ],
            "exercise": {
                "mission": "Add up the first week's hours in <code>plan/weeks.txt</code>. Type <code>check</code> and the number of hours.",
                "steps": ["<code>cat plan/weeks.txt</code>", "The first week's hours", "Add them", "<code>check</code> and the number"],
                "flag": "10",
            },
            "next": "",
            "next_slug": "",
        },
    },
]
