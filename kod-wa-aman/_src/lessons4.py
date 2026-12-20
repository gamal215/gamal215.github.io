# -*- coding: utf-8 -*-
"""Lessons 23–30 for «كود وأمان» — level 3: Kali in a safe lab.

Every exercise runs against the simulated machine only (192.168.56.0/24),
never a real target.
"""


def _d(children):
    return {"type": "dir", "children": children}


def _root(children, **extra):
    d = {"type": "dir", "children": children}
    d.update(extra)
    return d


def _f(text, perm="-rw-r--r--"):
    return {"type": "file", "content": text, "perm": perm}


# ------------------------------------------------------------------ trees
def tree_kali(user):
    return _root({
        "home": _d({user: _d({})}),
    }, _bin=["nmap", "tcpdump", "dig", "curl", "openssl", "whois", "ssh"])


def tree_lab(user):
    return _root({
        "home": _d({user: _d({})}),
    }, _net={"iface": "enp0s3", "addr": "192.168.56.10/24", "mac": "a1:b2:c3",
             "route": "default via 192.168.56.1 dev enp0s3"},
       _nmap={"192.168.56.20": [{"port": "22/tcp", "state": "open", "service": "ssh"},
                                {"port": "80/tcp", "state": "open", "service": "http"}]})


def tree_osint(user):
    return _root({
        "home": _d({user: _d({})}),
    }, _dns={
        "kod-lab.example": {"ip": "203.0.113.44", "ttl": 300},
        "PTR:203.0.113.44": {"ip": "kod-lab.example", "type": "PTR", "ttl": 3600},
    })


def tree_nmap(user):
    return _root({
        "home": _d({user: _d({})}),
    }, _nmap={"192.168.56.20": [
        {"port": "22/tcp", "state": "open", "service": "ssh"},
        {"port": "8080/tcp", "state": "open", "service": "http-proxy"},
        {"port": "3306/tcp", "state": "filtered", "service": "mysql"},
    ]})


def tree_wireshark(user):
    pcap = (
        "09:41:02.114 IP 192.168.56.10.51422 > 192.168.56.20.80: Flags [P.], length 142\n"
        "09:41:02.116 IP 192.168.56.20.80 > 192.168.56.10.51422: Flags [P.], length 610\n"
        "09:41:07.882 IP 192.168.56.10.51424 > 192.168.56.20.80: Flags [P.], length 96\n"
        "        POST /login HTTP/1.1\n"
        "        Host: 192.168.56.20\n"
        "        user=admin&pass=Summer2026!\n"
        "09:41:08.004 IP 192.168.56.20.80 > 192.168.56.10.51424: Flags [P.], length 88\n"
    )
    return _root({
        "home": _d({user: _d({"capture.pcap": _f(pcap)})}),
    }, _pcap=[l for l in pcap.split("\n") if l])


def tree_owasp(user):
    return _root({
        "home": _d({user: _d({})}),
    }, _http={
        "http://192.168.56.20/?id=1": {"status": "200 OK", "server": "Apache/2.4.58",
                                            "header": "content-length: 4312"},
        "http://192.168.56.20/?id=1'": {"status": "500 Internal Server Error", "server": "Apache/2.4.58",
                                             "header": "x-error: You have an error in your SQL syntax"},
    })


def tree_metasploit(user):
    adv = (
        "APACHE HTTP SERVER 2.4.49 — PATH TRAVERSAL\n"
        "CVE-2021-41773\n"
        "A flaw in path normalisation lets a request escape the document root.\n"
        "Affected: 2.4.49 (2.4.50 fixed it, then CVE-2021-42013).\n"
        "Fixed in: 2.4.51\n"
    )
    return _root({
        "home": _d({user: _d({"advisory.txt": _f(adv)})}),
    })


def tree_social(user):
    msgs = (
        "[09:12] IT-Helpdesk: صباح الخير، نحدّث نظام الدخول اليوم.\n"
        "[09:13] IT-Helpdesk: أرسل لي كود الـ2FA الذي وصلك الآن لتفعيل حسابك على النظام الجديد.\n"
        "[09:20] Manager: تأجل الاجتماع إلى الساعة 3.\n"
    )
    return _root({
        "home": _d({user: _d({"messages.txt": _f(msgs)})}),
    })


TREES4 = {
    "kali": tree_kali,
    "lab": tree_lab,
    "osint": tree_osint,
    "nmap": tree_nmap,
    "wireshark": tree_wireshark,
    "owasp": tree_owasp,
    "metasploit": tree_metasploit,
    "social": tree_social,
}


LESSONS4 = [
    # ---------------------------------------------------------------- 23
    {
        "slug": "kali", "num": "٢٣", "num_en": "23", "level": "٣", "level_en": "3",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
                "ar": {
            "title": "كالي: ما هو وما ليس هو",
            "objectives": [
                "أن تعرف ما كالي بالتحديد: توزيعة فيها أدوات، لا سحر.",
                "أن ترى الأدوات المثبتة على جهازك.",
                "أن تعرف لماذا الأداة ليست المهارة.",
            ],
            "sections": [
                ("h2", "توزيعة، لا قدرة"),
                ("p", "كالي لينكس توزيعة مثل أي توزيعة، لكن فيها أدوات أمنية مثبتة مسبقًا. لا شيء فيها يخترق من تلقاء نفسه. الأداة تنفّذ ما تقوله لها؛ وإن لم تفهم ما قلته، فالنتيجة ضجيج."),
                ("pre", "which nmap\nwhich tcpdump\nwhich hydra"),
                ("p", "<code>which</code> يخبرك أين ثُبِّتت الأداة. إن لم يظهر شيء فهي غير مثبتة، وليس معنى ذلك أنها غير موجودة في العالم."),
                ("h2", "الأداة ليست المهارة"),
                ("p", "من يسأل «ما أقوى أداة اختراق؟» لم يفهم العمل بعد. السؤال الصحيح: ما الذي أريد معرفته، وأي أداة تجيب هذه المعلومة، وكيف أتأكد أنها صحيحة؟"),
                ("note", "كل أداة تستخدمها يجب أن تكون على جهاز تملكه أو على شبكة مكتوب لك صراحةً أن تختبرها. سطر واحد في القانون المصري (175 لسنة 2018) يفرّق بين التعلّم والمخالفة."),
                ("table", [
                    ["الأداة", "ما تفعله"],
                    ["<code>nmap</code>", "يرى الأجهزة والمنافذ"],
                    ["<code>tcpdump</code>", "يقرأ ترافيك محفوظ"],
                    ["<code>dig</code>", "يترجم الأسماء"],
                ]),
            ],
            "exercise": {
                "mission": "أداة واحدة من الثلاث المذكورة أعلاه غير مثبتة على هذا الجهاز. اعرف اسمها واكتب <code>check</code> والاسم.",
                "steps": ["<code>which nmap</code>", "<code>which tcpdump</code>", "<code>which hydra</code>", "<code>check</code> والاسم"],
                "flag": "hydra",
            },
            "next": "بناء مختبر آمن",
            "next_slug": "lab",
        },
        "en": {
            "title": "Kali: what it is, and what it is not",
            "objectives": [
                "Know what Kali actually is: a distro with tools, not magic.",
                "See which tools are installed on your machine.",
                "Understand why the tool is not the skill.",
            ],
            "sections": [
                ("h2", "A distro, not a power"),
                ("p", "Kali Linux is a distribution like any other, with security tools preinstalled. Nothing in it breaks in by itself. A tool runs what you tell it; if you do not understand what you told it, the output is noise."),
                ("pre", "which nmap\nwhich tcpdump\nwhich hydra"),
                ("p", "<code>which</code> tells you where a tool is installed. No output means it is not installed, not that it does not exist."),
                ("h2", "The tool is not the skill"),
                ("p", "Anyone asking \"what is the strongest hacking tool?\" has not understood the job. The right question: what do I want to know, which tool answers it, and how do I check the answer is real?"),
                ("note", "Every tool you run belongs on a machine you own or a network you have written permission to test. One line of Egyptian law (175/2018) separates learning from an offence."),
                ("table", [
                    ["Tool", "What it does"],
                    ["<code>nmap</code>", "sees hosts and ports"],
                    ["<code>tcpdump</code>", "reads saved traffic"],
                    ["<code>dig</code>", "resolves names"],
                ]),
            ],
            "exercise": {
                "mission": "One of the three tools above is not installed on this machine. Find its name and type <code>check</code> and the name.",
                "steps": ["<code>which nmap</code>", "<code>which tcpdump</code>", "<code>which hydra</code>", "<code>check</code> and the name"],
                "flag": "hydra",
            },
            "next": "Building a safe lab",
            "next_slug": "lab",
        },
    },
    # ---------------------------------------------------------------- 24
    {
        "slug": "lab", "num": "٢٤", "num_en": "24", "level": "٣", "level_en": "3",
        "time": "١٦–١٨ دقيقة", "time_en": "16–18 min",
                "ar": {
            "title": "بناء مختبر آمن على جهازك",
            "objectives": [
                "أن تفرّق بين شبكة المنزل والشبكة المعزولة.",
                "أن ترى الأجهزة الموجودة في المختبر.",
                "أن تعرف لماذا Host-only وليس Bridged.",
            ],
            "sections": [
                ("h2", "المختبر قبل الأداة"),
                ("p", "قبل أي تمرين تحتاج مكانًا آمنًا تعمل فيه. في VirtualBox: شبكة <strong>Host-only</strong> تعني أن الجهازين الوهميين يتحدثان مع بعضهما ومع جهازك، ولا يريان شبكة المنزل ولا الإنترنت."),
                ("pre", "ip a\nnmap -sn 192.168.56.0/24"),
                ("p", "<code>nmap -sn</code> يعدّ الأجهزة الحيّة دون النظر إلى المنافذ. في مختبرك يجب أن ترى عددًا صغيرًا معروفًا مسبقًا: جهازك، والبوابة، والأجهزة الوهمية."),
                ("h2", "لماذا لا Bridged"),
                ("p", "شبكة <strong>Bridged</strong> تضع الجهاز الوهمي على شبكة المنزل الحقيقية. عندها أي فحص يخرج من المختبر يصل إلى شبكة الجيران. Host-only تغلق هذا الباب."),
                ("note", "إن رأيت في نتيجتك جهازًا ليس لك، فتوقّف. لا «أنا آسف» تُرجع فحصًا جرى على شبكة شخص آخر."),
            ],
            "exercise": {
                "mission": "اعرف كم جهازًا حيًّا في شبكة المختبر <code>192.168.56.0/24</code>، واكتب <code>check</code> والعدد.",
                "steps": ["<code>ip a</code>", "<code>nmap -sn 192.168.56.0/24</code>", "عدّ سطور <code>Nmap scan report</code>", "<code>check</code> والعدد"],
                "flag": "3",
            },
            "next": "OSINT على نفسك",
            "next_slug": "osint",
        },
        "en": {
            "title": "Building a safe lab on your machine",
            "objectives": [
                "Tell a home network from an isolated one.",
                "See the machines in your lab.",
                "Understand why Host-only beats Bridged.",
            ],
            "sections": [
                ("h2", "The lab comes before the tool"),
                ("p", "Before any exercise you need a safe place to run it. In VirtualBox, a <strong>Host-only</strong> network means the virtual machines talk to each other and to yours, and cannot see your home network or the internet."),
                ("pre", "ip a\nnmap -sn 192.168.56.0/24"),
                ("p", "<code>nmap -sn</code> counts live hosts without looking at ports. In your own lab you should see a small number you already know: your machine, the gateway, the virtual machines."),
                ("h2", "Why not Bridged"),
                ("p", "A <strong>Bridged</strong> network puts the virtual machine on your real home network. Any scan from the lab then reaches the neighbours' devices. Host-only closes that door."),
                ("note", "If a machine you do not recognise shows up in your results, stop. No apology undoes a scan of someone else's network."),
            ],
            "exercise": {
                "mission": "Find how many hosts are up on the lab network <code>192.168.56.0/24</code>, then type <code>check</code> and the number.",
                "steps": ["<code>ip a</code>", "<code>nmap -sn 192.168.56.0/24</code>", "Count the <code>Nmap scan report</code> lines", "<code>check</code> and the number"],
                "flag": "3",
            },
            "next": "OSINT on yourself",
            "next_slug": "osint",
        },
    },
    # ---------------------------------------------------------------- 25
    {
        "slug": "osint", "num": "٢٥", "num_en": "25", "level": "٣", "level_en": "3",
        "time": "١٤–١٦ دقيقة", "time_en": "14–16 min",
                "ar": {
            "title": "OSINT على نفسك",
            "objectives": [
                "أن تعرف ما يمكن لأي شخص معرفته عنك من الخارج.",
                "أن تقرأ سجل DNS العكسي.",
                "أن تغلق ما لا يحتاج إلى أن يكون ظاهرًا.",
            ],
            "sections": [
                ("h2", "ابدأ بنفسك"),
                ("p", "قبل أن تنظر إلى غيرك، انظر إلى نفسك. أي نطاق باسمك وأي سيرفر لك فيه معلومات مكشوفة لأي شخص على الإنترنت، دون أي اختراق."),
                ("pre", "dig kod-lab.example\ndig -x 203.0.113.44"),
                ("p", "<code>dig -x</code> يجري ترجمة عكسية: من العنوان إلى الاسم. أحيانًا يعيد اسم السيرفر الداخلي، وهذا ما يقول للمهاجم من أين يبدأ."),
                ("h2", "معلومات تتسرّب دون أن تنتبه"),
                ("p", "اسم السيرفر الداخلي، وإصدار البرنامج في الهيدر، واسم المستخدم في البريد، والسيرة الذاتية التي فيها كل شيء. كل واحدة وحدها ليست خطيرة، ومجموعها يرسم صورة كاملة."),
                ("note", "القاعدة: إن كانت المعلومة لا تحتاج إلى أن تكون عامة، فأزلها. الأسهل من حماية شيء ألا يكون موجودًا أصلًا."),
            ],
            "exercise": {
                "mission": "اعمل ترجمة عكسية للعنوان <code>203.0.113.44</code>. اكتب <code>check</code> والاسم الذي رجع.",
                "steps": ["<code>dig -x 203.0.113.44</code>", "الاسم في سطر الإجابة", "<code>check</code> والاسم"],
                "flag": "kod-lab.example",
            },
            "next": "nmap وقراءة النتائج",
            "next_slug": "nmap",
        },
        "en": {
            "title": "OSINT on yourself",
            "objectives": [
                "Know what anyone outside can learn about you.",
                "Read a reverse DNS record.",
                "Close what does not need to be visible.",
            ],
            "sections": [
                ("h2", "Start with yourself"),
                ("p", "Before you look at anyone else, look at yourself. Any domain with your name on it, any server of yours, exposes information to anyone on the internet without any break-in."),
                ("pre", "dig kod-lab.example\ndig -x 203.0.113.44"),
                ("p", "<code>dig -x</code> is a reverse lookup: address to name. It sometimes returns an internal server name, which tells an attacker where to start."),
                ("h2", "What leaks without you noticing"),
                ("p", "An internal hostname, the software version in a header, your username in an email, a CV that lists everything. Each alone is harmless; together they draw the whole picture."),
                ("note", "The rule: if a fact does not need to be public, remove it. The easiest thing to protect is the thing that is not there."),
            ],
            "exercise": {
                "mission": "Reverse-look up the address <code>203.0.113.44</code>. Type <code>check</code> and the name it returns.",
                "steps": ["<code>dig -x 203.0.113.44</code>", "The name in the answer section", "<code>check</code> and the name"],
                "flag": "kod-lab.example",
            },
            "next": "nmap and reading the results",
            "next_slug": "nmap",
        },
    },
    # ---------------------------------------------------------------- 26
    {
        "slug": "nmap", "num": "٢٦", "num_en": "26", "level": "٣", "level_en": "3",
        "time": "١٦–١٨ دقيقة", "time_en": "16–18 min",
                "ar": {
            "title": "nmap وقراءة النتائج",
            "objectives": [
                "أن تفحص جهازًا في مختبرك وتقرأ النتيجة.",
                "أن تفرّق بين open وfiltered.",
                "أن تعرف أي منفذ مفتوح لا يجب أن يكون مفتوحًا.",
            ],
            "sections": [
                ("h2", "الفحص على جهازك"),
                ("p", "<code>nmap</code> يرسل حزمًا ويقرأ الردود. النتيجة ليست «الجهاز ضعيف»؛ النتيجة قائمة منافذ وحالتها، وأنت من يقرر أيها مشكلة."),
                ("pre", "nmap 192.168.56.20"),
                ("p", "<code>open</code> تعني أن أحدًا يسمع فعلًا. <code>closed</code> تعني أن الجهاز ردّ وقال لا شيء هنا. <code>filtered</code> تعني أن شيئًا يمنع الرد (جدار ناري)، وهذه معلومة في حد ذاتها."),
                ("h2", "المنفذ الذي لا يجب أن يكون"),
                ("p", "22 للـSSH و80 للويب متوقعان. <code>8080</code> على سيرفر داخلي غير متوقع: إما تطبيق قديم نُسي، وإما باب خلفي. كلاهما يستحق سؤالًا."),
                ("note", "الفحص دون إذن مكتوب جريمة في القانون المصري، حتى دون أي ضرر. اختبر جهازك أو جهازًا مكتوبًا لك عليه، فقط."),
                ("table", [
                    ["الحالة", "معناها"],
                    ["<code>open</code>", "أحد يسمع"],
                    ["<code>closed</code>", "لا خدمة"],
                    ["<code>filtered</code>", "مخفي بجدار ناري"],
                ]),
            ],
            "exercise": {
                "mission": "افحص <code>192.168.56.20</code>. فيه منفذ مفتوح على خدمة غير متوقعة على هذا السيرفر. اكتب <code>check</code> ورقم المنفذ.",
                "steps": ["<code>nmap 192.168.56.20</code>", "انظر إلى المنافذ <code>open</code>", "الذي ليس 22", "<code>check</code> ورقم المنفذ"],
                "flag": "8080",
            },
            "next": "Wireshark على شبكتك",
            "next_slug": "wireshark",
        },
        "en": {
            "title": "nmap and reading the results",
            "objectives": [
                "Scan a machine in your lab and read the result.",
                "Tell open from filtered.",
                "Know which open port should not be open.",
            ],
            "sections": [
                ("h2", "Scanning your own machine"),
                ("p", "<code>nmap</code> sends packets and reads the answers. The result is not \"this machine is weak\": it is a list of ports and states, and you decide which one is a problem."),
                ("pre", "nmap 192.168.56.20"),
                ("p", "<code>open</code> means something is listening. <code>closed</code> means the machine answered and said nothing is there. <code>filtered</code> means something swallowed the answer (a firewall), which is information too."),
                ("h2", "The port that should not be there"),
                ("p", "22 for SSH and 80 for the web are expected. <code>8080</code> on an internal server is not: either an old app nobody remembers, or a back door. Both deserve a question."),
                ("note", "Scanning without written permission is an offence under Egyptian law even with no damage. Test your own machine, or one you have permission for, and nothing else."),
                ("table", [
                    ["State", "Meaning"],
                    ["<code>open</code>", "something is listening"],
                    ["<code>closed</code>", "no service"],
                    ["<code>filtered</code>", "hidden by a firewall"],
                ]),
            ],
            "exercise": {
                "mission": "Scan <code>192.168.56.20</code>. One open port is a service you would not expect on that server. Type <code>check</code> and the port number.",
                "steps": ["<code>nmap 192.168.56.20</code>", "Look at the <code>open</code> ports", "The one that is not 22", "<code>check</code> and the port number"],
                "flag": "8080",
            },
            "next": "Wireshark on your network",
            "next_slug": "wireshark",
        },
    },
    # ---------------------------------------------------------------- 27
    {
        "slug": "wireshark", "num": "٢٧", "num_en": "27", "level": "٣", "level_en": "3",
        "time": "١٤–١٦ دقيقة", "time_en": "14–16 min",
                "ar": {
            "title": "Wireshark على شبكتك: حركة الشبكة المكشوفة",
            "objectives": [
                "أن تقرأ ملف حركة محفوظًا.",
                "أن تجد كلمة مرور تمرّ على HTTP.",
                "أن تعرف الفرق بين HTTP وHTTPS في اللقطة نفسها.",
            ],
            "sections": [
                ("h2", "اللقطة"),
                ("p", "Wireshark يسجّل الحزم. <code>tcpdump -r</code> يقرأ الملفات نفسها من الطرفية. المهم ليس الأداة، المهم أن تعرف كيف تقرأ: من يتحدث مع من، وعلى أي منفذ، وما الذي يمرّ."),
                ("pre", "tcpdump -r capture.pcap"),
                ("p", "أي شيء على المنفذ 80 نص مكشوف. <code>POST /login</code> يعني أن بيانات تُرسل، والسطر التالي فيه البيانات نفسها."),
                ("h2", "ما يحدث في شبكة مفتوحة"),
                ("p", "هذا بالضبط ما يراه من يجلس بجانبك على واي فاي مفتوح. على HTTPS، اللقطة نفسها تُظهر أن اتصالًا حدث، لا المحتوى."),
                ("note", "إن وجدت كلمة مرور في لقطة على شبكتك فغيّرها فورًا، لا بعد انتهاء التحقيق. كلمة المرور هذه انكشفت بالفعل."),
            ],
            "exercise": {
                "mission": "افتح اللقطة، واعرف كلمة المرور التي تمرّ على HTTP، واكتب <code>check</code> وكلمة المرور كما هي.",
                "steps": ["<code>tcpdump -r capture.pcap</code>", "ابحث عن <code>POST /login</code>", "السطر التالي فيه <code>pass=</code>", "<code>check</code> وكلمة المرور"],
                "flag": "Summer2026!",
            },
            "next": "OWASP Top 10 على DVWA",
            "next_slug": "owasp",
        },
        "en": {
            "title": "Wireshark on your network: traffic in the open",
            "objectives": [
                "Read a saved capture.",
                "Find a password travelling over HTTP.",
                "Tell HTTP from HTTPS in the same capture.",
            ],
            "sections": [
                ("h2", "The capture"),
                ("p", "Wireshark records packets. <code>tcpdump -r</code> reads the same files from the terminal. The tool matters less than knowing how to read: who is talking to whom, on which port, and what is inside."),
                ("pre", "tcpdump -r capture.pcap"),
                ("p", "Anything on port 80 is plain text. <code>POST /login</code> means credentials are being sent, and the line after it holds them."),
                ("h2", "What an open network looks like"),
                ("p", "This is exactly what the person next to you on open Wi-Fi sees. Over HTTPS the same capture shows that a connection happened, not what was in it."),
                ("note", "If you find a password in a capture on your own network, change it immediately, not after the investigation. It is already exposed."),
            ],
            "exercise": {
                "mission": "Open the capture, find the password travelling over HTTP, and type <code>check</code> and the password exactly as written.",
                "steps": ["<code>tcpdump -r capture.pcap</code>", "Find <code>POST /login</code>", "The line after it holds <code>pass=</code>", "<code>check</code> and the password"],
                "flag": "Summer2026!",
            },
            "next": "OWASP Top 10 on DVWA",
            "next_slug": "owasp",
        },
    },
    # ---------------------------------------------------------------- 28
    {
        "slug": "owasp", "num": "٢٨", "num_en": "28", "level": "٣", "level_en": "3",
        "time": "١٦–١٨ دقيقة", "time_en": "16–18 min",
                "ar": {
            "title": "OWASP Top 10 على DVWA",
            "objectives": [
                "أن ترى ثغرة SQL Injection في تطبيق متعمّد الضعف.",
                "أن تعرف رقمها في قائمة OWASP 2021.",
                "أن تفهم كيف يتحول المدخل إلى أمر.",
            ],
            "sections": [
                ("h2", "DVWA"),
                ("p", "DVWA تطبيق متعمّد الضعف، يُثبَّت في المختبر للتعلّم عليه. لا بيانات حقيقية فيه، وكل التمارين تجري على <code>192.168.56.20</code> الخاص بك."),
                ("pre", "curl 192.168.56.20/?id=1"),
                ("p", "عندما تضع <code>'</code> بعد الرقم، يعيد التطبيق <code>500</code> ورسالة SQL. هذا ليس «اختراقًا»؛ هذا دليل على أن المدخل يصل إلى قاعدة البيانات دون تنقية."),
                ("pre", "curl \"192.168.56.20/?id=1'\""),
                ("h2", "الرقم في OWASP"),
                ("p", "قائمة OWASP Top 10 (2021) فيها <strong>A03: Injection</strong>. أي مدخل من المستخدم يُفسَّر كأمر — SQL، أو أوامر نظام، أو HTML — يدخل تحت هذا البند. الإصلاح ليس فلترًا على الشكل، الإصلاح استعلام مُعامَل (parameterised query) يفصل الكود عن البيانات."),
                ("note", "الرسالة التي تظهر للمستخدم يجب أن تكون عامة. تفاصيل الخطأ في السجل، لا على الشاشة."),
            ],
            "exercise": {
                "mission": "جرّب المدخل الذي يكسر الاستعلام، ثم اكتب <code>check</code> ورقم البند في OWASP 2021 الذي تقع تحته هذه الثغرة.",
                "steps": ["<code>curl 192.168.56.20/?id=1</code>", "أضف <code>'</code> في آخر المدخل", "انظر إلى رسالة الخطأ", "<code>check</code> ورقم البند"],
                "flag": "A03",
            },
            "next": "Metasploit للاختبار المصرّح",
            "next_slug": "metasploit",
        },
        "en": {
            "title": "OWASP Top 10 on DVWA",
            "objectives": [
                "See a SQL injection in a deliberately broken app.",
                "Know its number in OWASP 2021.",
                "Understand how input becomes a command.",
            ],
            "sections": [
                ("h2", "DVWA"),
                ("p", "DVWA is an app that is broken on purpose, installed in your lab to learn on. It holds no real data, and every exercise happens on your own <code>192.168.56.20</code>."),
                ("pre", "curl 192.168.56.20/?id=1"),
                ("p", "Add <code>'</code> after the number and the app returns <code>500</code> with a SQL error. That is not a break-in: it is proof the input reaches the database unfiltered."),
                ("pre", "curl \"192.168.56.20/?id=1'\""),
                ("h2", "The OWASP number"),
                ("p", "The OWASP Top 10 (2021) lists <strong>A03: Injection</strong>. Any input interpreted as a command, SQL, shell or HTML, falls under it. The fix is not filtering by shape; it is a parameterised query that keeps code and data apart."),
                ("note", "The message shown to the user stays generic. Error detail goes to the log, not to the screen."),
            ],
            "exercise": {
                "mission": "Send the input that breaks the query, then type <code>check</code> and the OWASP 2021 number this flaw falls under.",
                "steps": ["<code>curl 192.168.56.20/?id=1</code>", "Add <code>'</code> to the end of the input", "Read the error", "<code>check</code> and the number"],
                "flag": "A03",
            },
            "next": "Metasploit for authorised testing",
            "next_slug": "metasploit",
        },
    },
    # ---------------------------------------------------------------- 29
    {
        "slug": "metasploit", "num": "٢٩", "num_en": "29", "level": "٣", "level_en": "3",
        "time": "١٤–١٦ دقيقة", "time_en": "14–16 min",
                "ar": {
            "title": "Metasploit للاختبار المصرّح",
            "objectives": [
                "أن تقرأ نشرة أمنية وتعرف منها النسخة المتأثرة.",
                "أن تفهم معنى «مصرّح» في الاختبار.",
                "أن تعرف ترتيب العمل: نشرة، نسخة، تحقق، إصلاح.",
            ],
            "sections": [
                ("h2", "قبل الأداة: النشرة"),
                ("p", "لكل ثغرة نشرة فيها رقم <code>CVE</code> والنسخ المتأثرة. قبل أي أداة اقرأ النشرة: أي نسخة لديك؟ إن لم تكن متأثرة فلا عمل."),
                ("pre", "cat advisory.txt\napache2 -v"),
                ("p", "<code>CVE</code> رقم فريد عالمي. النشرة تخبرك بالنسخة التي فيها المشكلة والنسخة التي صلّحتها. هذا ما يجعل العمل هندسة لا تخمينًا."),
                ("h2", "«مصرّح» تعني مكتوبًا"),
                ("p", "الاختبار المصرّح يعني تصريحًا مكتوبًا من صاحب النظام، يحدد النطاق والوقت. بدون هذه الورقة، العمل نفسه جريمة حتى دون أي ضرر."),
                ("note", "إن وجدت ثغرة على سيرفر ليس لك، فالطريق الصحيح أن تبلّغ صاحب السيرفر، لا أن تجربها. هذا ما يفرّق بين باحث ومخالف."),
            ],
            "exercise": {
                "mission": "افتح النشرة الأمنية، واكتب <code>check</code> ورقم الـCVE الذي فيها.",
                "steps": ["<code>cat advisory.txt</code>", "ابحث عن السطر الذي فيه <code>CVE-</code>", "الرقم كاملًا", "<code>check</code> والرقم"],
                "flag": "CVE-2021-41773",
            },
            "next": "الهندسة الاجتماعية",
            "next_slug": "social",
        },
        "en": {
            "title": "Metasploit for authorised testing",
            "objectives": [
                "Read an advisory and find the affected version.",
                "Understand what \"authorised\" means.",
                "Know the order: advisory, version, verify, fix.",
            ],
            "sections": [
                ("h2", "Before the tool: the advisory"),
                ("p", "Every flaw has an advisory with a <code>CVE</code> number and the affected versions. Before any tool, read it: which version do you run? Not affected, no work."),
                ("pre", "cat advisory.txt\napache2 -v"),
                ("p", "A <code>CVE</code> is a globally unique number. The advisory names the broken version and the fixed one. That is what makes this engineering rather than guessing."),
                ("h2", "Authorised means written"),
                ("p", "Authorised testing means written permission from the system's owner, naming the scope and the window. Without that paper, the work is an offence even with no damage."),
                ("note", "If you find a flaw on a server that is not yours, the right move is to tell its owner, not to try it. That is what separates a researcher from an offender."),
            ],
            "exercise": {
                "mission": "Open the advisory and type <code>check</code> and the CVE number inside it.",
                "steps": ["<code>cat advisory.txt</code>", "Find the line with <code>CVE-</code>", "The whole number", "<code>check</code> and the number"],
                "flag": "CVE-2021-41773",
            },
            "next": "Social engineering",
            "next_slug": "social",
        },
    },
    # ---------------------------------------------------------------- 30
    {
        "slug": "social", "num": "٣٠", "num_en": "30", "level": "٣", "level_en": "3",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
                "ar": {
            "title": "الهندسة الاجتماعية: الطلب الذي ليس طبيعيًا",
            "objectives": [
                "أن تجد طلب تصيّد في محادثة عادية.",
                "أن تعرف العلامة التي لا تُزوَّر: الطلب نفسه.",
                "أن تعرف الرد الصحيح الذي لا يحرج أحدًا.",
            ],
            "sections": [
                ("h2", "الثغرة هنا بشرية"),
                ("p", "أغلب الاختراقات تبدأ بمحادثة، لا بأداة. شخص يتحدث بثقة، ويطلب شيئًا صغيرًا، والطلب يكون غير منطقي: كود، أو كلمة مرور، أو تحويل، أو فتح ملف."),
                ("pre", "cat messages.txt"),
                ("p", "أي شخص شرعي لن يطلب منك كود <code>2FA</code>. هذا الكود موجود ليُثبت أنك أنت، ومن يطلبه يحاول أن يكون أنت."),
                ("h2", "الرد الصحيح"),
                ("p", "لا تحتاج إلى جدال ولا إلى اتهام أحد. ردّك: «لا أرسل الأكواد. سأتصل بالدعم من الرقم الموجود عندي.» وهذا يغلق المحادثة دون أن يكسر عملًا."),
                ("note", "القاعدة: أي طلب مستعجل وسري وغير منطقي — توقّف. الاستعجال نفسه هو الأداة."),
            ],
            "exercise": {
                "mission": "افتح المحادثة. فيها رسالة واحدة هندسة اجتماعية. اكتب <code>check</code> واسم المرسل كما هو مكتوب.",
                "steps": ["<code>cat messages.txt</code>", "ابحث عن الرسالة التي تطلب كودًا", "اسم المرسل قبل النقطتين", "<code>check</code> والاسم"],
                "flag": "IT-Helpdesk",
            },
            "next": "",
            "next_slug": "",
        },
        "en": {
            "title": "Social engineering: the request that is not normal",
            "objectives": [
                "Spot a phishing request inside an ordinary conversation.",
                "Know the sign that cannot be faked: the request itself.",
                "Know the answer that does not embarrass anyone.",
            ],
            "sections": [
                ("h2", "The flaw here is human"),
                ("p", "Most break-ins start with a conversation, not a tool. Someone speaks with confidence, asks for something small, and the request does not make sense: a code, a password, a transfer, a file."),
                ("pre", "cat messages.txt"),
                ("p", "Nobody legitimate asks you for a <code>2FA</code> code. The code exists to prove you are you, and whoever asks for it is trying to be you."),
                ("h2", "The right reply"),
                ("p", "You do not need an argument or an accusation. Say: \"I do not send codes. I will call support on the number I have.\" That ends it without breaking the working relationship."),
                ("note", "The rule: any request that is urgent, secret and illogical, stop. The urgency is the tool."),
            ],
            "exercise": {
                "mission": "Open the conversation. One message is social engineering. Type <code>check</code> and the sender's name exactly as written.",
                "steps": ["<code>cat messages.txt</code>", "Find the message asking for a code", "The sender name before the colon", "<code>check</code> and the name"],
                "flag": "IT-Helpdesk",
            },
            "next": "",
            "next_slug": "",
        },
    },
]
