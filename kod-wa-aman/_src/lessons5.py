# -*- coding: utf-8 -*-
"""Lessons 31–36 for «كود وأمان» — level 4: security at work.

Every exercise runs on the simulated machine in the tab; nothing leaves the browser.
"""


def _d(children):
    return {"type": "dir", "children": children}


def _root(children, **extra):
    d = {"type": "dir", "children": children}
    d.update(extra)
    return d


def _f(text, perm="-rw-r--r--"):
    return {"type": "file", "content": text, "perm": perm}


ACCESS = (
    "09:10:02 user=samir GET /invoice?id=1001 status=200\n"
    "09:10:44 user=samir GET /invoice?id=1002 status=200\n"
    "09:11:10 user=samir GET /invoice?id=1003 status=200\n"
    "09:12:31 user=samir GET /invoice?id=2077 status=200\n"
    "09:12:58 user=samir GET /invoice?id=2078 status=403\n"
    "09:13:20 user=layla GET /invoice?id=2077 status=200\n"
)

INVOICES = (
    "1001 samir\n"
    "1002 samir\n"
    "1003 samir\n"
    "2077 layla\n"
    "2078 layla\n"
)

POLICY = (
    '{"bucket": "kod-assets",  "principal": "arn:aws:iam::417:user/ci",    "action": "s3:GetObject"}\n'
    '{"bucket": "kod-backups", "principal": "*",                           "action": "s3:GetObject"}\n'
    '{"bucket": "kod-logs",    "principal": "arn:aws:iam::417:user/audit", "action": "s3:PutObject"}\n'
)

CONFIG = (
    "region: eu-south-1\n"
    "bucket: kod-assets\n"
    "access_key: AKIAIOSFODNN7EXAMPLE\n"
    "note: المفتاح للقراءة فقط.\n"
)

TIMELINE = (
    "01:58 web-01 nginx: 512 requests/s from 198.51.100.23\n"
    "02:03 web-01 nginx: POST /admin/login 200 user=admin from 198.51.100.23\n"
    "02:14 web-01 sudo: session opened for admin by uid=33(www-data)\n"
    "02:19 db-01 postgres: 4.2 GB copied to /tmp/dump.sql\n"
    "02:41 web-01 ufw: rule added allow 4444\n"
    "03:05 monitor: alert cpu 97% on db-01\n"
)

MANIFEST = (
    '{\n'
    '  "package": "com.kod.notes",\n'
    '  "permissions": ["INTERNET", "READ_CONTACTS", "RECORD_AUDIO", "ACCESS_FINE_LOCATION"]\n'
    '}\n'
)

SETTINGS = '{"theme": "dark", "sync": true}\n'

SESSION = (
    '{"user": "samir", "token": "eyJhbGciOiJIUzI1NiJ9.kod-demo-token", '
    '"expires": "2027-01-01"}\n'
)

MAIL_CEO = (
    "From: \"Kareem Adel\" <kareem@kod-payments.example>\n"
    "Reply-To: billing@secure-pay-example.com\n"
    "To: finance@kod-payments.example\n"
    "Subject: تحديث بيانات التحويل — عاجل\n"
    "\n"
    "مساء الخير،\n"
    "غيّرنا حساب الشركة. حوّل دفعة الموردين لهذا الأسبوع على الحساب الجديد المرفق،\n"
    "ولا تتصل بي على الموبايل الآن، أنا في اجتماع.\n"
    "\n"
    "IBAN: EG38 0019 0005 0000 0000 6302 143\n"
)

MAIL_NEWS = (
    "From: Kod Weekly <news@kod-weekly.example>\n"
    "Reply-To: news@kod-weekly.example\n"
    "Subject: عدد هذا الأسبوع\n"
    "\n"
    "ثلاث مقالات عن لينكس، وتمرين واحد. لا شيء عاجل.\n"
)

MAIL_INTERNAL = (
    "From: Nadia Fahmy <nadia@kod-payments.example>\n"
    "Reply-To: nadia@kod-payments.example\n"
    "Subject: مراجعة فواتير الربع\n"
    "\n"
    "أرفقت قائمة الفواتير. مراجعتها تحتاج ساعة تقريبًا.\n"
)

BASELINE = (
    "KOD-Corp      WPA2-Enterprise\n"
    "KOD-Guest     WPA2\n"
    "KOD-VIP       WPA2-Enterprise\n"
)

SCAN = (
    "KOD-Corp       WPA2-Enterprise   -47 dBm\n"
    "KOD-Guest      WPA2              -61 dBm\n"
    "KOD-VIP        WPA2-Enterprise   -55 dBm\n"
    "KOD-Corp-Free  open              -38 dBm\n"
    "KOD-Corp       WPA2-Enterprise   -71 dBm\n"
)


def tree_webapp(user):
    return _root({
        "home": _d({user: _d({
            "access.log": _f(ACCESS),
            "invoices.txt": _f(INVOICES),
        })}),
    })


def tree_cloud(user):
    return _root({
        "home": _d({user: _d({
            "deploy": _d({
                "policy.json": _f(POLICY),
                "config.yml": _f(CONFIG),
            }),
        })}),
    })


def tree_incident(user):
    return _root({
        "home": _d({user: _d({
            "incident": _d({"timeline.log": _f(TIMELINE)}),
        })}),
    })


def tree_mobile(user):
    return _root({
        "home": _d({user: _d({
            "app": _d({
                "manifest.json": _f(MANIFEST),
                "files": _d({
                    "settings.json": _f(SETTINGS),
                    "session.json": _f(SESSION, "-rw-r--r--"),
                }),
            }),
        })}),
    })


def tree_bec(user):
    return _root({
        "home": _d({user: _d({
            "mail": _d({
                "01-ceo.eml": _f(MAIL_CEO),
                "02-news.eml": _f(MAIL_NEWS),
                "03-internal.eml": _f(MAIL_INTERNAL),
            }),
        })}),
    })


def tree_wifient(user):
    return _root({
        "home": _d({user: _d({
            "wifi": _d({
                "baseline.txt": _f(BASELINE),
                "scan.txt": _f(SCAN),
            }),
        })}),
    })


TREES5 = {
    "web-app": tree_webapp,
    "cloud": tree_cloud,
    "incident": tree_incident,
    "mobile": tree_mobile,
    "bec": tree_bec,
    "wifient": tree_wifient,
}


LESSONS5 = [
    # ---------------------------------------------------------------- 31
    {
        "slug": "web-app", "num": "٣٥", "num_en": "35", "level": "٤", "level_en": "4",
        "time": "١٦–١٨ دقيقة", "time_en": "16–18 min",
        "ar": {
            "title": "تأمين تطبيقات الويب: من المدخل إلى الصلاحية",
            "objectives": [
                "تفرّق بين خطأ في المدخل وخطأ في الصلاحية.",
                "تقرأ سجل طلبات وتستخرج منه ما حدث فعلًا.",
                "تعرف الإصلاح الذي يمنع التكرار، لا الذي يخفي العرض.",
            ],
            "sections": [
                ("h2", "ثلاثة أبواب لا باب واحد"),
                ("p", "التطبيق الويب يُخترق من ثلاثة أبواب: مدخل يُفسَّر كأمر، أو جلسة يمكن سرقتها، أو صلاحية لا تُفحص. الباب الثالث هو الأكثر شيوعًا في الشغل اليومي، لأنه لا يظهر في أي فحص آلي."),
                ("h2", "IDOR: رقم في الرابط"),
                ("p", "تطبيق يقرأ الفاتورة من الرقم الذي في الرابط. إن لم يسأل السيرفر «هل هذه الفاتورة لهذا المستخدم؟» فكل من غيّر الرقم قرأ فاتورة غيره. لا ثغرة في الكود، بل فحص ناقص."),
                ("pre", "cat access.log\ncat invoices.txt"),
                ("p", "قارن الطلبات بملف الملكية. الطلب الذي أعاد <code>200</code> لفاتورة ليست له هو الدليل. والطلب الذي أعاد <code>403</code> يعني أن الفحص موجود لكنه غير مكتمل."),
                ("h2", "الإصلاح"),
                ("p", "الفحص يكون على السيرفر، في كل طلب، على المورد نفسه: هل هذا المستخدم يملك هذا السجل؟ إخفاء الرقم من الواجهة لا يصلح شيئًا، لأن الرقم يُخمَّن."),
                ("table", [
                    ["الخطأ", "الإصلاح"],
                    ["رقم في الرابط دون فحص", "فحص الملكية على السيرفر"],
                    ["رسالة خطأ مفصّلة", "رسالة عامة وسجل داخلي"],
                    ["جلسة بلا انتهاء", "مدة قصيرة وإبطال عند الخروج"],
                ]),
                ("note", "قاعدة تُقال في المراجعات: لا تثق بأي رقم يأتي من المستخدم، ولو كان مخفيًا في الصفحة."),
            ],
            "exercise": {
                "mission": "في مجلدك سجل طلبات وملف ملكية الفواتير. طلب واحد لمستخدم عادي وصل إلى فاتورة ليست له. اعرف رقم الفاتورة واكتب <code>check</code> والرقم.",
                "steps": ["<code>ls</code>", "<code>cat invoices.txt</code>", "<code>grep samir access.log</code>", "<code>check</code> ورقم الفاتورة"],
                "flag": "2077",
            },
            "next": "أمن السحابة",
            "next_slug": "cloud",
        },
        "en": {
            "title": "Web application security: from input to permission",
            "objectives": [
                "Tell an input bug apart from a permission bug.",
                "Read an access log and pull out what actually happened.",
                "Know the fix that stops a repeat, not the one that hides the symptom.",
            ],
            "sections": [
                ("h2", "Three doors, not one"),
                ("p", "A web app is broken through three doors: input interpreted as a command, a session that can be stolen, or a permission that is never checked. The third is the most common at work, because no scanner shows it."),
                ("h2", "IDOR: a number in the link"),
                ("p", "The app reads the invoice from the number in the link. If the server never asks \"does this user own this invoice?\", anyone who changes the number reads someone else's invoice. There is no bug in the code, only a missing check."),
                ("pre", "cat access.log\ncat invoices.txt"),
                ("p", "Compare the requests with the ownership file. The request that returned <code>200</code> for an invoice that is not theirs is the evidence. A request that returned <code>403</code> means the check exists but is incomplete."),
                ("h2", "The fix"),
                ("p", "The check belongs on the server, on every request, against the resource itself: does this user own this record? Hiding the number in the interface fixes nothing, because the number gets guessed."),
                ("table", [
                    ["The mistake", "The fix"],
                    ["A number in the link, unchecked", "An ownership check on the server"],
                    ["A detailed error message", "A generic message, a detailed log"],
                    ["A session that never expires", "A short lifetime, revoked on logout"],
                ]),
                ("note", "A rule worth repeating in reviews: trust no number that comes from the user, even when the page hides it."),
            ],
            "exercise": {
                "mission": "Your folder holds an access log and the invoice ownership file. One request from an ordinary user reached an invoice that is not theirs. Find the invoice number and type <code>check</code> and the number.",
                "steps": ["<code>ls</code>", "<code>cat invoices.txt</code>", "<code>grep samir access.log</code>", "<code>check</code> and the invoice number"],
                "flag": "2077",
            },
            "next": "Cloud security",
            "next_slug": "cloud",
        },
    },
    # ---------------------------------------------------------------- 32
    {
        "slug": "cloud", "num": "٣٦", "num_en": "36", "level": "٤", "level_en": "4",
        "time": "١٤–١٦ دقيقة", "time_en": "14–16 min",
        "ar": {
            "title": "أمن السحابة: مفاتيح وملكية ومساحات",
            "objectives": [
                "تقرأ سياسة وصول وتعرف من يُسمح له.",
                "تفرّق بين مفتاح في الإعدادات ومفتاح في متغير بيئة.",
                "تجدد المساحة المفتوحة للعالم قبل أن تجدها محركات البحث.",
            ],
            "sections": [
                ("h2", "ثلاثة أخطاء تكرر كل أسبوع"),
                ("p", "معظم حوادث السحابة ليست اختراقًا ذكيًا. ثلاثة أخطاء تتكرر: مساحة تخزين مفتوحة للعالم، مفتاح مكتوب في ملف داخل المستودع، وحساب له صلاحية أوسع مما يحتاج."),
                ("h2", "اقرأ السياسة"),
                ("p", "في سياسة الوصول، <code>principal</code> هو من يُسمح له، و<code>action</code> هو ما يُسمح به. القيمة <code>\"*\"</code> في <code>principal</code> تعني الجميع، ومنها من لا حساب له لديك."),
                ("pre", "cat deploy/policy.json\ncat deploy/config.yml"),
                ("p", "المفتاح المكتوب في <code>config.yml</code> ينتقل مع الملف إلى المستودع وإلى نسخ الاحتياطي وإلى جهاز كل من عمل على المشروع. الحل: متغير بيئة، أو خدمة تدير الأسرار، ومفتاح يُدوَّر دوريًا."),
                ("table", [
                    ["الخطأ", "الأثر"],
                    ["<code>principal: \"*\"</code>", "أي شخص يقرأ المحتوى"],
                    ["مفتاح في المستودع", "المفتاح في كل نسخة من المشروع"],
                    ["صلاحية كاملة لحساب خدمة", "خطأ واحد يفتح كل شيء"],
                ]),
                ("note", "إن انكشف مفتاح، التدوير أولًا ثم الحذف من المستودع. الحذف وحده لا يكفي: المفتاح موجود في تاريخ التغييرات وفي أي نسخة نُسخت."),
            ],
            "exercise": {
                "mission": "في <code>deploy</code> سياسة وصول لثلاث مساحات. مساحة واحدة مفتوحة للعالم كله. اعرف اسمها واكتب <code>check</code> والاسم.",
                "steps": ["<code>cat deploy/policy.json</code>", "ابحث عن <code>\"*\"</code> في <code>principal</code>", "اسم المساحة في السطر نفسه", "<code>check</code> والاسم"],
                "flag": "kod-backups",
            },
            "next": "الاستجابة للحوادث",
            "next_slug": "incident",
        },
        "en": {
            "title": "Cloud security: keys, ownership and buckets",
            "objectives": [
                "Read an access policy and see who is allowed.",
                "Tell a key in a config file from a key in an environment variable.",
                "Close a world-readable bucket before search engines find it.",
            ],
            "sections": [
                ("h2", "Three mistakes, every week"),
                ("p", "Most cloud incidents are not clever attacks. Three mistakes repeat: a storage bucket open to the world, a key written into a file inside the repository, and an account with more permission than it needs."),
                ("h2", "Read the policy"),
                ("p", "In an access policy, <code>principal</code> is who is allowed and <code>action</code> is what they may do. A <code>\"*\"</code> in <code>principal</code> means everyone, including people with no account of yours."),
                ("pre", "cat deploy/policy.json\ncat deploy/config.yml"),
                ("p", "A key written into <code>config.yml</code> travels with the file into the repository, into backups, and onto every machine that worked on the project. The fix: an environment variable, or a secrets service, and a key that is rotated."),
                ("table", [
                    ["The mistake", "The effect"],
                    ["<code>principal: \"*\"</code>", "Anyone can read the content"],
                    ["A key in the repository", "The key is in every copy of the project"],
                    ["A service account with full rights", "One mistake opens everything"],
                ]),
                ("note", "If a key leaks, rotate first, then remove it from the repository. Deleting alone is not enough: the key is in the history and in every copy taken."),
            ],
            "exercise": {
                "mission": "In <code>deploy</code> there is an access policy for three buckets. One bucket is open to the whole world. Find its name and type <code>check</code> and the name.",
                "steps": ["<code>cat deploy/policy.json</code>", "Look for <code>\"*\"</code> in <code>principal</code>", "The bucket name on that line", "<code>check</code> and the name"],
                "flag": "kod-backups",
            },
            "next": "Incident response",
            "next_slug": "incident",
        },
    },
    # ---------------------------------------------------------------- 33
    {
        "slug": "incident", "num": "٣٧", "num_en": "37", "level": "٤", "level_en": "4",
        "time": "١٦–٢٠ دقيقة", "time_en": "16–20 min",
        "ar": {
            "title": "الاستجابة للحوادث: من الإنذار إلى الاحتواء",
            "objectives": [
                "ترتب الأحداث في خط زمني واحد.",
                "تحدد لحظة انتقال المهاجم إلى صلاحية أعلى.",
                "تكتب تقريرًا بعد الحادث بجملتين يفهمهما من لم يكن هناك.",
            ],
            "sections": [
                ("h2", "الخط الزمني قبل أي قرار"),
                ("p", "في الحادث الحقيقي تصل الإنذارات متفرقة: تنبيه من السيرفر، وشكوى من مستخدم، وملاحظة من زميل. أول عمل هو ترتيبها في خط زمني واحد بالدقيقة. من دون ذلك، كل قرار يكون تخمينًا."),
                ("pre", "cat incident/timeline.log"),
                ("p", "اقرأ السطور بترتيب الوقت، واسأل عن كل سطر: هل هذا سبب أم نتيجة؟ الطلب الغريب سبب. وفتح جلسة بصلاحية أعلى نتيجة، وهي أخطر ما في السجل."),
                ("h2", "الاحتواء قبل السبب"),
                ("p", "السؤال الأول ليس «كيف دخل؟» بل «هل ما زال قادرًا على العمل؟». الاحتواء يعني قطع الطريق: تعطيل الحساب، وعزل الجهاز، وسحب المفتاح. السبب يأتي بعد ذلك، وبهدوء."),
                ("h2", "التقرير بعد الحادث"),
                ("p", "التقرير ليس لومًا. جملتان تكفيان: ما حدث ومتى، وما فعلناه وما سنفعله. من يقرأ التقرير بعد شهر لا يعرف السياق، فاكتب له."),
                ("table", [
                    ["المرحلة", "السؤال"],
                    ["الاكتشاف", "كيف عرفنا؟"],
                    ["الاحتواء", "كيف أوقفناه؟"],
                    ["الاستئصال", "كيف لا يتكرر؟"],
                ]),
                ("note", "احتفظ بالسجل الأصلي دون تعديل. التقرير يُكتب منفصلًا عنه، والسجل دليل لا مسودة."),
            ],
            "exercise": {
                "mission": "اقرأ الخط الزمني. اكتب <code>check</code> والوقت الذي انتقل فيه المهاجم من خدمة الويب إلى صلاحية أعلى. ثم اكتب في الصندوق تقريرًا من جملتين: ما حدث، وما ستفعله أولًا.",
                "steps": ["<code>cat incident/timeline.log</code>", "ابحث عن سطر <code>sudo</code>", "الوقت في أول السطر", "<code>check</code> والوقت، ثم اكتب التقرير"],
                "flag": "02:14",
                "write": {
                    "prompt": "التقرير بعد الحادث — جملتان: ما حدث ومتى، وما ستفعله أولًا.",
                    "require": ["02:14", "احتواء"],
                    "hint": "اذكر الوقت (02:14) وكلمة «احتواء» وما ستفعله.",
                },
            },
            "next": "أمن الموبايل",
            "next_slug": "mobile",
        },
        "en": {
            "title": "Incident response: from alert to containment",
            "objectives": [
                "Put the events on one timeline.",
                "Pinpoint the moment the attacker gained a higher privilege.",
                "Write a two-sentence post-incident report that someone who was not there can follow.",
            ],
            "sections": [
                ("h2", "The timeline before any decision"),
                ("p", "In a real incident the alerts arrive scattered: a server warning, a user complaint, a colleague's note. The first job is to put them on one timeline, to the minute. Without that, every decision is a guess."),
                ("pre", "cat incident/timeline.log"),
                ("p", "Read the lines in time order and ask of each: is this a cause or an effect? The odd request is a cause. A session opening at a higher privilege is an effect, and the most serious line in the log."),
                ("h2", "Contain before cause"),
                ("p", "The first question is not \"how did they get in?\" but \"can they still act?\". Containment means cutting the path: disable the account, isolate the machine, revoke the key. Cause comes after, calmly."),
                ("h2", "The post-incident report"),
                ("p", "A report is not blame. Two sentences are enough: what happened and when, and what we did and will do. Whoever reads it a month later has no context, so write for them."),
                ("table", [
                    ["Stage", "The question"],
                    ["Detection", "How did we find out?"],
                    ["Containment", "How did we stop it?"],
                    ["Eradication", "How does it not repeat?"],
                ]),
                ("note", "Keep the original log untouched. The report is written separately; the log is evidence, not a draft."),
            ],
            "exercise": {
                "mission": "Read the timeline. Type <code>check</code> and the time the attacker moved from the web service to a higher privilege. Then write a two-sentence report in the box: what happened, and what you would do first.",
                "steps": ["<code>cat incident/timeline.log</code>", "Look for the <code>sudo</code> line", "The time at the start of the line", "<code>check</code> and the time, then write the report"],
                "flag": "02:14",
                "write": {
                    "prompt": "The post-incident report — two sentences: what happened and when, and what you would do first.",
                    "require": ["02:14", "containment"],
                    "hint": "Name the time (02:14), the word containment, and what you would do.",
                },
            },
            "next": "Mobile security",
            "next_slug": "mobile",
        },
    },
    # ---------------------------------------------------------------- 34
    {
        "slug": "mobile", "num": "٣٨", "num_en": "38", "level": "٤", "level_en": "4",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
        "ar": {
            "title": "أمن الموبايل: ما يعرفه التطبيق عنك",
            "objectives": [
                "تقرأ صلاحيات تطبيق وتعرف أيها زائد.",
                "تعرف الفرق بين تخزين محمي وتخزين مقروء.",
                "تفهم لماذا تثبيت الشهادة يهم في تطبيق بنكي.",
            ],
            "sections": [
                ("h2", "التطبيق يطلب أكثر مما يحتاج"),
                ("p", "تطبيق ملاحظات لا يحتاج إلى قراءة جهات الاتصال ولا إلى الميكروفون. الصلاحية الزائدة ليست مشكلة اليوم، بل مشكلة يوم يُسرق التطبيق أو يُشترى."),
                ("pre", "cat app/manifest.json"),
                ("p", "قارن كل صلاحية بوظيفة في التطبيق. إن لم تجد الوظيفة، فالصلاحية زائدة، وحذفها لا يكسر شيئًا."),
                ("h2", "أين يُخزَّن السر"),
                ("p", "التوكن في ملف نصي داخل مجلد التطبيق مقروء لأي نسخة احتياطية ولأي أداة على الجهاز. التخزين المحمي (Keychain أو Keystore) موجود لهذا السبب بالضبط."),
                ("pre", "ls app/files\ncat app/files/session.json"),
                ("h2", "تثبيت الشهادة"),
                ("p", "التطبيق الذي يقبل أي شهادة يقبل أيضًا شهادة مهاجم في المنتصف. التثبيت يعني أن التطبيق يعرف الشهادة الصحيحة مسبقًا ويرفض غيرها، وهذا ما يفرّق تطبيقًا بنكيًا عن تطبيق عادي."),
                ("note", "إن وجدت توكنًا في ملف نصي داخل تطبيق حقيقي، فلا تنشره ولا تجربه. أبلغ صاحب التطبيق، وامسح التوكن من جهازك."),
            ],
            "exercise": {
                "mission": "في مجلد <code>app</code> إعدادات وصلاحيات وملفات. ملف واحد يخزّن توكن الجلسة نصًا مكشوفًا. اعرف اسمه واكتب <code>check</code> والاسم.",
                "steps": ["<code>ls app/files</code>", "<code>cat app/files/settings.json</code>", "<code>cat app/files/session.json</code>", "<code>check</code> والاسم"],
                "flag": "session.json",
            },
            "next": "انتحال المدير والفاتورة",
            "next_slug": "bec",
        },
        "en": {
            "title": "Mobile security: what the app knows about you",
            "objectives": [
                "Read an app's permissions and see which are surplus.",
                "Tell protected storage from readable storage.",
                "Understand why certificate pinning matters in a banking app.",
            ],
            "sections": [
                ("h2", "The app asks for more than it needs"),
                ("p", "A notes app does not need to read contacts or the microphone. A surplus permission is not a problem today; it is a problem the day the app is stolen or sold."),
                ("pre", "cat app/manifest.json"),
                ("p", "Match each permission to a feature. If there is no feature, the permission is surplus, and removing it breaks nothing."),
                ("h2", "Where the secret sits"),
                ("p", "A token in a text file inside the app folder is readable by any backup and any tool on the device. Protected storage (Keychain or Keystore) exists for exactly this reason."),
                ("pre", "ls app/files\ncat app/files/session.json"),
                ("h2", "Certificate pinning"),
                ("p", "An app that accepts any certificate also accepts an attacker's certificate in the middle. Pinning means the app knows the right certificate in advance and refuses others, and that is what separates a banking app from an ordinary one."),
                ("note", "If you find a token in a text file inside a real app, do not publish it and do not use it. Tell the app's owner, and remove the token from your device."),
            ],
            "exercise": {
                "mission": "The <code>app</code> folder holds settings, permissions and data files. One file stores the session token in plain text. Find its name and type <code>check</code> and the name.",
                "steps": ["<code>ls app/files</code>", "<code>cat app/files/settings.json</code>", "<code>cat app/files/session.json</code>", "<code>check</code> and the name"],
                "flag": "session.json",
            },
            "next": "CEO fraud and the invoice",
            "next_slug": "bec",
        },
    },
    # ---------------------------------------------------------------- 35
    {
        "slug": "bec", "num": "٣٩", "num_en": "39", "level": "٤", "level_en": "4",
        "time": "١٤–١٦ دقيقة", "time_en": "14–16 min",
        "ar": {
            "title": "الهندسة الاجتماعية المتقدمة: انتحال المدير والفاتورة",
            "objectives": [
                "تفرّق بين اسم العرض والعنوان الحقيقي.",
                "تقرأ <code>Reply-To</code> وتفهم أين سيذهب الرد.",
                "تعرف إجراء التحقق الوحيد الذي يصمد.",
            ],
            "sections": [
                ("h2", "الطلب الذي يبدو عاديًا"),
                ("p", "ليست رسالة تطلب كلمة مرور. هي رسالة من مديرك تطلب تحويل دفعة إلى حساب جديد، وفيها سبب مقنع: «أنا في اجتماع، لا تتصل». الطلب نفسه هو السلاح."),
                ("pre", "cat mail/01-ceo.eml\ncat mail/03-internal.eml"),
                ("p", "قارن الرسالتين. في الأولى اسم العرض صحيح، و<code>Reply-To</code> نطاق آخر. الرد سيذهب إلى المهاجم، لا إلى المدير. هذا الفرق لا يُخفى بسهولة، لأنه في الهيدر."),
                ("h2", "قاعدة التحقق"),
                ("p", "أي تغيير في بيانات تحويل يُتحقق منه بمكالمة على رقم معروف مسبقًا، لا برقم في الرسالة. المكالمة تستغرق دقيقتين، والخسارة تستغرق أسبوعًا من المراجعة."),
                ("table", [
                    ["العلامة", "ما تعنيه"],
                    ["<code>Reply-To</code> مختلف", "الرد يذهب لطرف آخر"],
                    ["استعجال وسرية", "منعك من التحقق"],
                    ["حساب جديد", "المال لا يعود"],
                ]),
                ("note", "لا تُجرّب الحساب ولا ترسل مبلغًا صغيرًا للتأكد. التحقق يكون بمكالمة، لا بتحويل."),
            ],
            "exercise": {
                "mission": "في مجلد <code>mail</code> ثلاث رسائل. واحدة طلب تحويل مزوّر. اعرف النطاق الذي سيذهب إليه الرد واكتب <code>check</code> والنطاق.",
                "steps": ["<code>ls mail</code>", "<code>cat mail/01-ceo.eml</code>", "ابحث عن <code>Reply-To</code>", "<code>check</code> والنطاق"],
                "flag": "secure-pay-example.com",
            },
            "next": "الواي فاي المؤسسي",
            "next_slug": "wifient",
        },
        "en": {
            "title": "Advanced social engineering: CEO fraud and the invoice",
            "objectives": [
                "Tell a display name from the real address.",
                "Read <code>Reply-To</code> and see where the reply will land.",
                "Know the one verification step that holds.",
            ],
            "sections": [
                ("h2", "The request that looks ordinary"),
                ("p", "It is not a message asking for a password. It is a message from your manager asking to send a payment to a new account, with a convincing reason: \"I am in a meeting, do not call.\" The request itself is the weapon."),
                ("pre", "cat mail/01-ceo.eml\ncat mail/03-internal.eml"),
                ("p", "Compare the two messages. In the first the display name is right and <code>Reply-To</code> is another domain. The reply goes to the attacker, not the manager. That difference is hard to hide, because it sits in the header."),
                ("h2", "The verification rule"),
                ("p", "Any change to payment details is verified by a call to a number known in advance, never a number in the message. The call takes two minutes; the loss takes a week of review."),
                ("table", [
                    ["The signal", "What it means"],
                    ["A different <code>Reply-To</code>", "The reply goes elsewhere"],
                    ["Urgency and secrecy", "Keeping you from verifying"],
                    ["A new account", "The money does not come back"],
                ]),
                ("note", "Do not test the account and do not send a small amount to check. Verification is a call, not a transfer."),
            ],
            "exercise": {
                "mission": "The <code>mail</code> folder holds three messages. One is a forged payment request. Find the domain the reply will go to and type <code>check</code> and the domain.",
                "steps": ["<code>ls mail</code>", "<code>cat mail/01-ceo.eml</code>", "Look for <code>Reply-To</code>", "<code>check</code> and the domain"],
                "flag": "secure-pay-example.com",
            },
            "next": "Enterprise Wi-Fi",
            "next_slug": "wifient",
        },
    },
    # ---------------------------------------------------------------- 36
    {
        "slug": "wifient", "num": "٤٠", "num_en": "40", "level": "٤", "level_en": "4",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
        "ar": {
            "title": "أمن الواي فاي المؤسسي: 802.1X وشبكة الضيوف",
            "objectives": [
                "تفرّق بين مفتاح مشترك ودخول بهوية.",
                "تعرف لماذا تُعزل شبكة الضيوف.",
                "تلاقي نقطة وصول دخيلة بمقارنة الفحص بالقائمة المعتمدة.",
            ],
            "sections": [
                ("h2", "مفتاح واحد للجميع"),
                ("p", "في الشبكة المنزلية مفتاح واحد يعرفه الجميع. في الشركة هذا يعني أن من يغادر يحتفظ بالمفتاح. الحل ليس تغييره كل شهر، بل الدخول بهوية: <code>802.1X</code> مع سيرفر <code>RADIUS</code> يفحص كل جهاز عند الاتصال."),
                ("h2", "شبكة الضيوف"),
                ("p", "شبكة الضيوف ليست كرمًا، بل عزلًا. الضيف يخرج إلى الإنترنت ولا يرى السيرفرات الداخلية. العزل يُضبط في الشبكة، لا في الجهاز."),
                ("pre", "cat wifi/baseline.txt\ncat wifi/scan.txt"),
                ("p", "قارن الفحص بالقائمة المعتمدة. اسم موجود في الفحص وليس في القائمة هو نقطة وصول دخيلة، وغالبًا بإشارة أقوى لتجذب الأجهزة."),
                ("table", [
                    ["النوع", "كيف يُفحص"],
                    ["WPA2-PSK", "مفتاح مشترك"],
                    ["WPA2-Enterprise", "هوية لكل جهاز"],
                    ["شبكة الضيوف", "عزل عن الداخل"],
                ]),
                ("note", "الإشارة القوية ليست دليل ثقة. المهاجم يقف قريبًا، فإشارته أقوى من إشارة الشبكة الحقيقية."),
            ],
            "exercise": {
                "mission": "في <code>wifi</code> قائمة الشبكات المعتمدة ونتيجة فحص. شبكة واحدة في الفحص ليست في القائمة. اعرف اسمها واكتب <code>check</code> والاسم.",
                "steps": ["<code>cat wifi/baseline.txt</code>", "<code>cat wifi/scan.txt</code>", "الاسم الموجود في الفحص فقط", "<code>check</code> والاسم"],
                "flag": "KOD-Corp-Free",
            },
            "next": "تأمين شبكة صغيرة من الصفر",
            "next_slug": "smallnet",
        },
        "en": {
            "title": "Enterprise Wi-Fi: 802.1X and the guest network",
            "objectives": [
                "Tell a shared key from an identity-based login.",
                "Understand why the guest network is isolated.",
                "Find a rogue access point by comparing a scan with the approved list.",
            ],
            "sections": [
                ("h2", "One key for everyone"),
                ("p", "At home one key is known to everyone. In a company that means whoever leaves keeps the key. The fix is not changing it monthly but logging in with an identity: <code>802.1X</code> with a <code>RADIUS</code> server that checks every device as it connects."),
                ("h2", "The guest network"),
                ("p", "A guest network is not hospitality, it is isolation. The guest reaches the internet and cannot see internal servers. The isolation is configured in the network, not on the device."),
                ("pre", "cat wifi/baseline.txt\ncat wifi/scan.txt"),
                ("p", "Compare the scan with the approved list. A name in the scan that is not on the list is a rogue access point, often with a stronger signal to pull devices in."),
                ("table", [
                    ["Type", "How it is checked"],
                    ["WPA2-PSK", "A shared key"],
                    ["WPA2-Enterprise", "An identity per device"],
                    ["Guest network", "Isolated from the inside"],
                ]),
                ("note", "A strong signal is not proof of trust. The attacker stands close, so their signal beats the real network's."),
            ],
            "exercise": {
                "mission": "In <code>wifi</code> there is the approved network list and a scan result. One network in the scan is not on the list. Find its name and type <code>check</code> and the name.",
                "steps": ["<code>cat wifi/baseline.txt</code>", "<code>cat wifi/scan.txt</code>", "The name only in the scan", "<code>check</code> and the name"],
                "flag": "KOD-Corp-Free",
            },
            "next": "Securing a small network from scratch",
            "next_slug": "smallnet",
        },
    },
]
