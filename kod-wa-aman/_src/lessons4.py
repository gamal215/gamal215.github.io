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
        "[09:12] IT-Helpdesk: صباح الخير، بنحدّث نظام الدخول النهارده.\n"
        "[09:13] IT-Helpdesk: ابعتلي كود الـ2FA اللي وصلك دلوقتي عشان أفعّل حسابك على النظام الجديد.\n"
        "[09:20] Manager: الاجتماع اتأجل للساعة ٣.\n"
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
            "title": "كالي: إيه هو ومش إيه",
            "objectives": [
                "تعرف كالي إيه بالظبط: توزيعة فيها أدوات، مش سحر.",
                "تشوف الأدوات المثبتة على جهازك.",
                "تعرف ليه الأداة مش هي المهارة.",
            ],
            "sections": [
                ("h2", "توزيعة، مش قدرة"),
                ("p", "كالي لينكس توزيعة زي أي توزيعة، بس فيها أدوات أمنية متثبتة مقدماً. مفيش فيها حاجة بتخترق لوحدها. الأداة بتنفّذ اللي بتقوله؛ لو مش فاهم اللي بتقوله، النتيجة هتكون ضوضاء."),
                ("pre", "which nmap\nwhich tcpdump\nwhich hydra"),
                ("p", "<code>which</code> بيقولك الأداة متثبتة فين. لو مطبعتش حاجة، يبقى مش متثبتة — مش معنى إنها مش موجودة في العالم."),
                ("h2", "الأداة مش المهارة"),
                ("p", "اللي بيسأل «إيه أقوى أداة اختراق؟» لسه مش فاهم الشغل. السؤال الصح: «إيه اللي عايز أعرفه، وأنهي أداة بتجيب المعلومة دي، وإزاي أتأكد إنها صح؟»"),
                ("note", "أي أداة بتستخدمها لازم تكون على جهاز تملكه أو على شبكة مكتوب لك صريح إنك تختبرها. سطر واحد في القانون المصري (١٧٥ لسنة ٢٠١٨) بيفرّق بين تعليم ومخالفة."),
                ("table", [
                    ["الأداة", "بتعمل إيه"],
                    ["<code>nmap</code>", "يشوف الأجهزة والبورتات"],
                    ["<code>tcpdump</code>", "يقرا ترافيك محفوظ"],
                    ["<code>dig</code>", "يترجم الأسماء"],
                ]),
            ],
            "exercise": {
                "mission": "فيه أداة واحدة من التلاتة اللي فوق مش متثبتة على الجهاز. لاقي اسمها واكتب <code>check</code> والاسم.",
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
                "تفرّق بين شبكة البيت والشبكة المعزولة.",
                "تشوف الأجهزة اللي في المختبر.",
                "تعرف ليه Host-only مش Bridged.",
            ],
            "sections": [
                ("h2", "المختبر قبل الأداة"),
                ("p", "قبل أي تمرين، لازم يكون عندك مكان آمن تعمل فيه. في VirtualBox: شبكة <strong>Host-only</strong> معناها الجهازين الوهميين بيتكلموا مع بعض ومع جهازك، ومش شايفين شبكة البيت ولا النت."),
                ("pre", "ip a\nnmap -sn 192.168.56.0/24"),
                ("p", "<code>nmap -sn</code> بيعدّ الأجهزة الحيّة من غير ما يبص على بورتات. في المختبر بتاعك، المفروض تشوف عدد صغير معروف مقدماً: جهازك، والبوابة، والأجهزة الوهمية."),
                ("h2", "ليه مش Bridged"),
                ("p", "شبكة <strong>Bridged</strong> بتحط الجهاز الوهمي على شبكة البيت الحقيقية. ساعتها أي سكان بيطلع من المختبر بيوصل لشبكة الجيران. Host-only بتقفل الباب ده."),
                ("note", "لو شوفت في نتيجتك جهاز مش بتاعك، وقفت. مفيش «أنا آسف» بترجّع سكان اتعمل على شبكة حد تاني."),
            ],
            "exercise": {
                "mission": "اعرف كام جهاز حيّ في شبكة المختبر <code>192.168.56.0/24</code>، واكتب <code>check</code> والعدد.",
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
                "تعرف إيه اللي أي حد يقدر يعرفه عنك من برّه.",
                "تقرا سجل الـDNS العكسي.",
                "تقفل اللي مش محتاج يكون ظاهر.",
            ],
            "sections": [
                ("h2", "ابدأ بنفسك"),
                ("p", "قبل ما تبص على حد، بص على نفسك. أي دومين باسمك، وأي سيرفر بتاعك، فيه معلومات مكشوفة لأي حد على النت من غير أي اختراق."),
                ("pre", "dig kod-lab.example\ndig -x 203.0.113.44"),
                ("p", "<code>dig -x</code> بيعمل ترجمة عكسية: من العنوان للاسم. ساعات بيرجع اسم السيرفر الداخلي — وده اللي بيقول للمهاجم يبدأ منين."),
                ("h2", "المعلومات اللي بتتسرّب من غير ما تحس"),
                ("p", "اسم السيرفر الداخلي، نسخة البرنامج في الهيدر، اسم المستخدم في الإيميل، السيرة الذاتية اللي فيها كل حاجة. كل واحدة لوحدها مش خطيرة، ومجموعهم بيرسم صورة كاملة."),
                ("note", "القاعدة: لو معلومة مش محتاج إنها تكون عامة، شيلها. الأسهل من إنك تحمي حاجة إنها متبقاش موجودة أصلاً."),
            ],
            "exercise": {
                "mission": "اعمل ترجمة عكسية للعنوان <code>203.0.113.44</code>. اكتب <code>check</code> والاسم اللي رجع.",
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
                "تسكان جهاز في مختبرك وتقرا النتيجة.",
                "تفرّق بين open وfiltered.",
                "تعرف أنهي بورت مفتوح مش المفروض يكون مفتوح.",
            ],
            "sections": [
                ("h2", "السكان على جهازك"),
                ("p", "<code>nmap</code> بيبعت حزم ويقرا الردود. النتيجة مش «الجهاز ضعيف» — النتيجة قايمة بورتات وحالتها، وأنت اللي بتقرر إيه منها مشكلة."),
                ("pre", "nmap 192.168.56.20"),
                ("p", "<code>open</code> معناها حد سامع فعلاً. <code>closed</code> معناها الجهاز رد وقال مفيش حاجة هنا. <code>filtered</code> معناها في حاجة ساكتمة الرد (جدار ناري) — ودي معلومة في حد ذاتها."),
                ("h2", "البورت اللي مش المفروض"),
                ("p", "22 للـSSH و80 للويب متوقعين. <code>8080</code> على سيرفر داخل مش متوقع: يا إما تطبيق قديم اتنسي، يا إما باب خلفي. الاتنين يستاهلوا سؤال."),
                ("note", "السكان من غير إذن مكتوب جريمة في القانون المصري، حتى لو مفيش أي ضرر. اختبر جهازك أو جهاز مكتوب لك عليه، وبس."),
                ("table", [
                    ["الحالة", "معناها"],
                    ["<code>open</code>", "حد سامع"],
                    ["<code>closed</code>", "مفيش خدمة"],
                    ["<code>filtered</code>", "مخفي بجدار ناري"],
                ]),
            ],
            "exercise": {
                "mission": "اعمل سكان لـ<code>192.168.56.20</code>. فيه بورت مفتوح على خدمة مش متوقعة على السيرفر ده. اكتب <code>check</code> ورقم البورت.",
                "steps": ["<code>nmap 192.168.56.20</code>", "بص على البورتات <code>open</code>", "اللي مش 22", "<code>check</code> ورقم البورت"],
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
            "title": "Wireshark على شبكتك: الترافيك المكشوف",
            "objectives": [
                "تقرا ملف ترافيك محفوظ.",
                "تلاقي باسورد ماشي على HTTP.",
                "تعرف الفرق بين HTTP وHTTPS في اللقطة نفسها.",
            ],
            "sections": [
                ("h2", "اللقطة"),
                ("p", "Wireshark بيسجّل الحزم. <code>tcpdump -r</code> بيقرا نفس الملفات من الطرفية. المهم مش الأداة، المهم إنك تعرف تقرا: مين بيكلم مين، وعلى أنهي بورت، وإيه اللي ماشي."),
                ("pre", "tcpdump -r capture.pcap"),
                ("p", "أي حاجة على بورت 80 نص مكشوف. <code>POST /login</code> معناه بيانات بتتبعت، والسطر اللي بعده فيه البيانات نفسها."),
                ("h2", "اللي بيحصل في شبكة مفتوحة"),
                ("p", "ده بالظبط اللي بيشوفه اللي قاعد جنبك على واي فاي مفتوح. على HTTPS، نفس اللقطة بتوريك إن فيه اتصال حصل، بس مش المحتوى."),
                ("note", "لو لقيت باسورد في لقطة ترافيك على شبكتك، غيّره فوراً — مش بعد ما تخلص التحقيق. الباسورد ده اتكشف خلاص."),
            ],
            "exercise": {
                "mission": "افتح اللقطة، ولاقي الباسورد اللي ماشي على HTTP، واكتب <code>check</code> والباسورد زي ما هو.",
                "steps": ["<code>tcpdump -r capture.pcap</code>", "دور على <code>POST /login</code>", "السطر اللي بعده فيه <code>pass=</code>", "<code>check</code> والباسورد"],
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
                "تشوف ثغرة SQL Injection في تطبيق متعمّد.",
                "تعرف رقمها في قايمة OWASP ٢٠٢١.",
                "تفهم إزاي المدخل بيتحول لأمر.",
            ],
            "sections": [
                ("h2", "DVWA"),
                ("p", "DVWA تطبيق متعمّد الضعف، بيتثبت في المختبر عشان تتعلم عليه. مفيش فيه بيانات حقيقية، وكل التمارين بتحصل على <code>192.168.56.20</code> بتاعك."),
                ("pre", "curl 192.168.56.20/?id=1"),
                ("p", "لما تحط <code>'</code> بعد الرقم، التطبيق بيرجع <code>500</code> ورسالة SQL. ده مش «اختراق» — ده دليل إن المدخل بيوصل لقاعدة البيانات من غير تنقية."),
                ("pre", "curl \"192.168.56.20/?id=1'\""),
                ("h2", "الرقم في OWASP"),
                ("p", "قايمة OWASP Top 10 (٢٠٢١) فيها <strong>A03: Injection</strong>. أي مدخل من المستخدم بيتفسّر كأمر — SQL، أوامر نظام، HTML — بيدخل تحت البند ده. الإصلاح مش فلتر على الشكل، الإصلاح استعلام مُعامَل (parameterised query) بيفصل الكود عن البيانات."),
                ("note", "الرسالة اللي بتظهر للمستخدم لازم تكون عامة. تفاصيل الخطأ في السجل، مش على الشاشة."),
            ],
            "exercise": {
                "mission": "جرّب المدخل اللي بيكسر الاستعلام، وبعدها اكتب <code>check</code> ورقم البند في OWASP ٢٠٢١ اللي الثغرة دي بتقع تحته.",
                "steps": ["<code>curl 192.168.56.20/?id=1</code>", "زوّد <code>'</code> في آخر المدخل", "شوف رسالة الخطأ", "<code>check</code> ورقم البند"],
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
                "تقرا نشرة أمنية وتعرف منها النسخة المتأثرة.",
                "تفهم يعني إيه «مصرّح» في الاختبار.",
                "تعرف ترتيب الشغل: نشرة، نسخة، تحقق، إصلاح.",
            ],
            "sections": [
                ("h2", "قبل الأداة: النشرة"),
                ("p", "أي ثغرة ليها نشرة فيها رقم <code>CVE</code> والنسخ المتأثرة. قبل أي أداة، بتقرا النشرة: أنهي نسخة عندك؟ لو مش متأثرة، مفيش شغل."),
                ("pre", "cat advisory.txt\napache2 -v"),
                ("p", "<code>CVE</code> رقم فريد عالمي. النشرة بتقولك النسخة اللي فيها المشكلة والنسخة اللي صلّحتها. ده اللي بيخلي الشغل هندسة مش تخمين."),
                ("h2", "«مصرّح» معناها مكتوب"),
                ("p", "الاختبار المصرّح معناه تصريح مكتوب من صاحب النظام، بيحدد النطاق والوقت. من غير الورقة دي، الشغل نفسه جريمة حتى لو مكنش فيه أي ضرر."),
                ("note", "لو لقيت ثغرة على سيرفر مش بتاعك، الطريق الصح إنك تبلّغ صاحب السيرفر — مش إنك تجربها. ده اللي بيفرّق بين باحث ومخالف."),
            ],
            "exercise": {
                "mission": "افتح النشرة الأمنية، واكتب <code>check</code> ورقم الـCVE اللي فيها.",
                "steps": ["<code>cat advisory.txt</code>", "دور على السطر اللي فيه <code>CVE-</code>", "الرقم كامل", "<code>check</code> والرقم"],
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
            "title": "الهندسة الاجتماعية: الطلب اللي مش طبيعي",
            "objectives": [
                "تلاقي طلب تصيّد في محادثة عادية.",
                "تعرف العلامة اللي مش بتتزوّر: الطلب نفسه.",
                "تعرف الرد الصح اللي مش بيحرج حد.",
            ],
            "sections": [
                ("h2", "الثغرة هنا بشرية"),
                ("p", "أغلب الاختراقات بتبدأ بمحادثة، مش بأداة. حد بيتكلم بثقة، بيطلب حاجة صغيرة، والطلب بيبقى مش منطقي: كود، باسورد، تحويل، أو فتح ملف."),
                ("pre", "cat messages.txt"),
                ("p", "أي حد شرعي مش هيطلب منك كود <code>2FA</code>. الكود ده موجود عشان يثبت إنك أنت، واللي بيطلبه بيحاول يبقى أنت."),
                ("h2", "الرد الصح"),
                ("p", "مش محتاج تتخانق ولا تتهم حد. ردّك: «مش بابعت أكواد. هكلّم الدعم من الرقم اللي عندي.» وده بيقفل المحادثة من غير ما تكسر شغل."),
                ("note", "القاعدة: أي طلب مستعجل وسري ومش منطقي — وقّف. الاستعجال نفسه هو الأداة."),
            ],
            "exercise": {
                "mission": "افتح المحادثة. فيه رسالة واحدة هندسة اجتماعية. اكتب <code>check</code> واسم المرسل زي ما هو مكتوب.",
                "steps": ["<code>cat messages.txt</code>", "دور على الرسالة اللي بتطلب كود", "اسم المرسل قبل النقطتين", "<code>check</code> والاسم"],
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
