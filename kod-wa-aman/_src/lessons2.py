# -*- coding: utf-8 -*-
"""Lessons 7–14 for «كود وأمان» — level 1, continuing after grep.

Every lesson ends with exactly one exercise on the in-tab terminal.
Only real Ubuntu commands are taught; every exercise command is implemented
in assets/shell.js and tested in a browser before publishing.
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
def tree_processes(user):
    return _root({
        "home": _d({user: _d({})}),
    }, _ps=[
        {"user": "root", "pid": 1, "cpu": "0.0", "mem": "0.1", "cmd": "/sbin/init"},
        {"user": "root", "pid": 812, "cpu": "0.2", "mem": "0.4", "cmd": "sshd: /usr/sbin/sshd"},
        {"user": user, "pid": 1042, "cpu": "0.0", "mem": "0.2", "cmd": "-bash"},
        {"user": user, "pid": 2210, "cpu": "0.1", "mem": "0.9", "cmd": "python3 sync.py"},
        {"user": user, "pid": 4417, "cpu": "98.4", "mem": "72.1", "cmd": "miner --pool x"},
        {"user": user, "pid": 4501, "cpu": "0.0", "mem": "0.1", "cmd": "less notes.txt"},
    ], _units={
        "ssh": {"desc": "OpenBSD Secure Shell server", "state": "running", "since": "Sun 2026-12-20 09:14:02 EET", "pid": 812},
        "cron": {"desc": "Regular background program processing daemon", "state": "running", "since": "Sun 2026-12-20 09:14:01 EET", "pid": 640},
        "nginx": {"desc": "A high performance web server", "state": "stopped"},
    })


def tree_network(user):
    return _root({
        "home": _d({user: _d({})}),
    }, _net={
        "iface": "enp0s3", "addr": "192.168.56.10/24", "mac": "a1:b2:c3",
        "ports": [
            {"proto": "tcp", "state": "LISTEN", "addr": "0.0.0.0:22", "proc": "users:((\"sshd\",pid=812))"},
            {"proto": "tcp", "state": "LISTEN", "addr": "127.0.0.1:631", "proc": "users:((\"cupsd\",pid=690))"},
            {"proto": "tcp", "state": "LISTEN", "addr": "0.0.0.0:4444", "proc": "users:((\"nc\",pid=2311))"},
            {"proto": "udp", "state": "UNCONN", "addr": "0.0.0.0:68", "proc": "users:((\"dhclient\",pid=455))"},
        ],
    }, _hosts={"ubuntu.com": "185.125.190.39", "example.com": "93.184.216.34"})


def tree_disks(user):
    return _root({
        "home": _d({user: _d({
            "work": _d({"a.txt": _f("x\n"), "b.txt": _f("y\n")}),
        })}),
    }, _disks=[
        {"fs": "/dev/sda1", "size": "25G", "used": "11G", "avail": "13G", "use": "46%", "mount": "/"},
        {"fs": "/dev/sda2", "size": "50G", "used": "49G", "avail": "0.2G", "use": "99%", "mount": "/var"},
        {"fs": "tmpfs", "size": "2.0G", "used": "12M", "avail": "2.0G", "use": "1%", "mount": "/run"},
    ], _du={"work": "8.0K", "/var/log": "3.2G", "/var/lib": "41G"},
       _blk=[
        {"name": "sda", "minor": 0, "size": "75G", "type": "disk"},
        {"name": "sda1", "minor": 1, "size": "25G", "type": "part", "mount": "/"},
        {"name": "sda2", "minor": 2, "size": "50G", "type": "part", "mount": "/var"},
    ])


def tree_ssh(user):
    return _root({
        "home": _d({user: _d({
            ".ssh": _d({"known_hosts": _f("|1|aGVsbG8=|d29ybGQ= ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIExample\n")}),
        })}),
    })


def tree_logs(user):
    return _root({
        "home": _d({user: _d({})}),
    }, _journal=[
        {"unit": "ssh", "prio": "info", "line": "Dec 20 09:14:02 kod sshd[812]: Server listening on 0.0.0.0 port 22."},
        {"unit": "ssh", "prio": "info", "line": "Dec 20 10:02:11 kod sshd[1201]: Failed password for root from 198.51.100.7 port 5512 ssh2"},
        {"unit": "ssh", "prio": "err", "line": "Dec 20 10:02:19 kod sshd[1201]: error: maximum authentication attempts exceeded for root"},
        {"unit": "backup", "prio": "err", "line": "Dec 20 03:00:04 kod backup.service: Failed with result 'exit-code'."},
        {"unit": "backup", "prio": "err", "line": "Dec 20 03:00:04 kod backup.service: Main process exited, code=exited, status=1/FAILURE"},
        {"unit": "cron", "prio": "info", "line": "Dec 20 03:00:01 kod cron[640]: (root) CMD (/usr/local/bin/backup.sh)"},
    ], _units={"backup": {"desc": "Nightly backup", "state": "stopped"}})


def tree_bash01(user):
    return _root({
        "home": _d({user: _d({
            "notes.txt": _f("سطر واحد\nسطران\nثلاثة\nأربعة\nخمسة\n"),
            "count.sh": _f("#!/bin/bash\n# يعدّ سطور الملف الذي تعطيه له\nfile=\"$1\"\nwc -l \"$file\"\n", "-rw-r--r--"),
        })}),
    })


def tree_bash02(user):
    return _root({
        "home": _d({user: _d({
            "notes.txt": _f("سطر واحد\nسطرين\nتلاتة\n"),
            "good.sh": _f("#!/bin/bash\nfile=\"$1\"\nwc -l \"$file\"\n"),
            "bad.sh": _f("#!/bin/bash\nfile=\"$0\"\nwc -l \"$file\"\n"),
        })}),
    })


def tree_backup(user):
    return _root({
        "home": _d({user: _d({
            "backup.sh": _f("#!/bin/bash\n# نسخة احتياطية يومية\nsrc=\"$HOME/work\"\ndst=\"/var/backups\"\ntar -czf \"$dst/work.tar.gz\" \"$src\"\necho \"done\"\n"),
            "work": _d({"a.txt": _f("x\n")}),
        })}),
    }, _cron="# m h  dom mon dow   command\n0 3 * * *   /usr/local/bin/backup.sh\n* * * * *   /home/" + user + "/sync.sh\n30 4 * * 0  /usr/local/bin/weekly.sh")


TREES2 = {
    "processes": tree_processes,
    "network": tree_network,
    "disks": tree_disks,
    "ssh": tree_ssh,
    "logs": tree_logs,
    "bash-01": tree_bash01,
    "bash-02": tree_bash02,
    "backup": tree_backup,
}


# ------------------------------------------------------------------ lessons
LESSONS2 = [
    # ---------------------------------------------------------------- 7
    {
        "slug": "processes", "num": "٧", "num_en": "7", "level": "١", "level_en": "1",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
        "ar": {
            "title": "العمليات: من يعمل، وكيف توقفه",
            "objectives": [
                "ترى كل ما يعمل على الجهاز، وتعثر على العملية التي تستهلك المعالج.",
                "تعرف الـPID وتستخدمه في kill.",
                "ترى خدمة systemd وتوقفها وتشغّلها.",
            ],
            "sections": [
                ("h2", "كل ما يعمل اسمه عملية"),
                ("p", "أي برنامج يعمل على لينكس يصبح <strong>عملية</strong> لها رقم اسمه <code>PID</code>. وهذا الرقم هو ما تستخدمه لإيقافها أو متابعتها."),
                ("pre", "ps\nps aux"),
                ("p", "<code>ps</code> وحده يعرض عملياتك في هذه الطرفية. <code>ps aux</code> يعرض كل شيء على الجهاز: صاحبه، والـPID، ونسبة المعالج، ونسبة الذاكرة، والأمر."),
                ("h2", "العملية التي تستهلك الجهاز"),
                ("p", "إذا صار الجهاز بطيئًا، فأول ما تنظر إليه هو عمود <code>%CPU</code>. عملية واحدة بـ 98٪ تعني أن شيئًا يشغّل المعالج كله: تعدين عملات، أو سكربت وقع في حلقة."),
                ("pre", "ps aux\nkill 4417"),
                ("note", "قبل إيقاف أي عملية تأكّد أنها ليست شيئًا تحتاجه. <code>kill</code> ترسل إشارة إغلاق نظيفة، فتأخذ العملية وقتها وتغلق ملفاتها. وإن رفضت، فثمة <code>kill -9</code>، لكنها تقطعها دون إغلاق شيء."),
                ("h2", "الخدمات: systemd"),
                ("p", "الخدمات التي تقوم مع الجهاز وتبقى عاملة (ssh، nginx، cron) لا تشغّلها بيدك، بل systemd هو الذي يديرها."),
                ("pre", "systemctl status ssh\nsystemctl restart ssh"),
                ("p", "<code>status</code> يخبرك أهي عاملة أم متوقفة ومنذ متى. و<code>restart</code> يغلقها ويشغّلها من جديد، وهو ما تفعله بعد تعديل إعدادات خدمة."),
                ("table", [
                    ["الأمر", "ما يفعله"],
                    ["<code>ps aux</code>", "كل العمليات وتفاصيلها"],
                    ["<code>kill PID</code>", "يقفل عملية بالرقم"],
                    ["<code>systemctl status X</code>", "حالة خدمة"],
                    ["<code>systemctl restart X</code>", "يعيد تشغيل خدمة"],
                ]),
            ],
            "exercise": {
                "mission": "عملية واحدة على الجهاز تعمل بـ ٩٨٪ من المعالج. اعرف رقمها (<code>PID</code>)، ثم اكتب <code>check</code> والرقم.",
                "steps": ["<code>ps aux</code>", "انظر إلى عمود <code>%CPU</code>", "الرقم المجاور لها هو الـPID", "<code>check</code> والرقم"],
                "flag": "4417",
            },
            "next": "الشبكة من الطرفية",
            "next_slug": "network",
        },
        "en": {
            "title": "Processes: who is running, and how to stop it",
            "objectives": [
                "See everything running, and find the process eating the CPU.",
                "Know the PID and use it with kill.",
                "Look at a systemd service, stop it and start it.",
            ],
            "sections": [
                ("h2", "Everything running is a process"),
                ("p", "Every program running on Linux is a <strong>process</strong> with a number called a <code>PID</code>. That number is what you use to stop it or watch it."),
                ("pre", "ps\nps aux"),
                ("p", "<code>ps</code> alone shows the processes in this terminal. <code>ps aux</code> shows everything on the machine: owner, PID, CPU, memory and the command."),
                ("h2", "The process eating the machine"),
                ("p", "When a machine feels slow, the first column to look at is <code>%CPU</code>. One process at 98% means something is using the whole CPU: a miner, or a script stuck in a loop."),
                ("pre", "ps aux\nkill 4417"),
                ("note", "Before you kill anything, make sure you do not need it. <code>kill</code> sends a clean shutdown signal; the process gets time to close its files. If it refuses, <code>kill -9</code> cuts it off without closing anything."),
                ("h2", "Services: systemd"),
                ("p", "Services that start with the machine and stay up (ssh, nginx, cron) are not started by hand: systemd runs them."),
                ("pre", "systemctl status ssh\nsystemctl restart ssh"),
                ("p", "<code>status</code> tells you if it is running and since when. <code>restart</code> stops and starts it again, which is what you do after changing a service's config."),
                ("table", [
                    ["Command", "What it does"],
                    ["<code>ps aux</code>", "every process, with details"],
                    ["<code>kill PID</code>", "stop a process by number"],
                    ["<code>systemctl status X</code>", "a service's state"],
                    ["<code>systemctl restart X</code>", "restart a service"],
                ]),
            ],
            "exercise": {
                "mission": "One process on this machine is using 98% of the CPU. Find its <code>PID</code>, then type <code>check</code> and the number.",
                "steps": ["<code>ps aux</code>", "Look at the <code>%CPU</code> column", "The number next to it is the PID", "<code>check</code> and the number"],
                "flag": "4417",
            },
            "next": "The network from the terminal",
            "next_slug": "network",
        },
    },
    # ---------------------------------------------------------------- 8
    {
        "slug": "network", "num": "٨", "num_en": "8", "level": "١", "level_en": "1",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
        "ar": {
            "title": "الشبكة من الطرفية",
            "objectives": [
                "تعرف عنوان جهازك وبوابته.",
                "ترى المنافذ المفتوحة ومن يستمع عليها.",
                "تتأكد إن جهاز تاني رد عليك ولا لأ.",
            ],
            "sections": [
                ("h2", "عنوانك"),
                ("p", "أول سؤال في أي مشكلة شبكة: ما عنواني؟ <code>ip a</code> يعرض كروت الشبكة وعناوينها."),
                ("pre", "ip a\nping -c1 ubuntu.com"),
                ("p", "<code>ping -c1</code> يرسل حزمة واحدة ويعود. فإن رجع <code>64 bytes from …</code> فالمسار سليم؛ وإن رجع <code>Name or service not known</code> فالمشكلة في DNS؛ وإن لم يعد رد فالمسار نفسه مغلق."),
                ("h2", "البورتات المفتوحة"),
                ("p", "كل خدمة بتسمع على بورت: ssh على ٢٢، الويب على ٨٠ و٤٤٣. <code>ss -tulpn</code> بيوريك كل بورت مفتوح ومين صاحبه."),
                ("pre", "ss -tulpn"),
                ("note", "المنفذ الذي لا تعرفه هو أول ما تشك فيه. وإن وجدت منفذًا مفتوحًا على <code>0.0.0.0</code> ولا تعرف من فتحه، فتعامل معه كاختراق حتى تثبت العكس."),
                ("h2", "الفرق بين 127.0.0.1 و 0.0.0.0"),
                ("p", "<code>127.0.0.1</code> تعني الجهاز نفسه فقط، فلا يصل إليه أحد من الخارج. و<code>0.0.0.0</code> تعني كل الشبكات، فأي أحد يستطيع المحاولة. وخدمة يُفترض أن تبقى محلية وهي مفتوحة على <code>0.0.0.0</code> خطأ إعداد شائع."),
                ("table", [
                    ["الأمر", "ماذا يعرض لك"],
                    ["<code>ip a</code>", "عناوينك"],
                    ["<code>ping -c1 HOST</code>", "الطريق واصل ولا لأ"],
                    ["<code>ss -tulpn</code>", "البورتات المفتوحة"],
                ]),
            ],
            "exercise": {
                "mission": "هناك منفذ واحد مفتوح على كل الشبكات (<code>0.0.0.0</code>) وليس لـssh ولا لـCUPS. اعثره واكتب <code>check</code> ورقم المنفذ.",
                "steps": ["<code>ss -tulpn</code>", "انظر إلى عمود Local Address", "الذي على 0.0.0.0 وليس 22", "<code>check</code> ورقم البورت"],
                "flag": "4444",
            },
            "next": "الأقراص والمساحة",
            "next_slug": "disks",
        },
        "en": {
            "title": "The network from the terminal",
            "objectives": [
                "Know your address and your gateway.",
                "See the open ports and who is listening on them.",
                "Check whether another machine answered.",
            ],
            "sections": [
                ("h2", "Your address"),
                ("p", "The first question in any network problem: what is my address? <code>ip a</code> shows the network cards and their addresses."),
                ("pre", "ip a\nping -c1 ubuntu.com"),
                ("p", "<code>ping -c1</code> sends one packet and comes back. <code>64 bytes from …</code> means the path works; <code>Name or service not known</code> means DNS; no answer at all means the path itself is blocked."),
                ("h2", "Open ports"),
                ("p", "Every service listens on a port: ssh on 22, the web on 80 and 443. <code>ss -tulpn</code> shows every open port and which process owns it."),
                ("pre", "ss -tulpn"),
                ("note", "A port you cannot explain is the first thing to suspect. A port open on <code>0.0.0.0</code> that you did not open should be treated as a break-in until you prove otherwise."),
                ("h2", "127.0.0.1 versus 0.0.0.0"),
                ("p", "<code>127.0.0.1</code> means this machine only: nobody outside can reach it. <code>0.0.0.0</code> means every interface: anyone can try. A service that should stay local but listens on <code>0.0.0.0</code> is a common misconfiguration."),
                ("table", [
                    ["Command", "What it shows"],
                    ["<code>ip a</code>", "your addresses"],
                    ["<code>ping -c1 HOST</code>", "whether the path works"],
                    ["<code>ss -tulpn</code>", "the open ports"],
                ]),
            ],
            "exercise": {
                "mission": "One port is open on every interface (<code>0.0.0.0</code>) and it is neither ssh nor CUPS. Find it and type <code>check</code> and the port number.",
                "steps": ["<code>ss -tulpn</code>", "Look at the Local Address column", "The one on 0.0.0.0 that is not 22", "<code>check</code> and the port number"],
                "flag": "4444",
            },
            "next": "Disks and space",
            "next_slug": "disks",
        },
    },
    # ---------------------------------------------------------------- 9
    {
        "slug": "disks", "num": "٩", "num_en": "9", "level": "١", "level_en": "1",
        "time": "١٠–١٢ دقيقة", "time_en": "10–12 min",
        "ar": {
            "title": "الأقراص والمساحة",
            "objectives": [
                "تعرف كل قسم في القرص وما بقي فيه.",
                "تعثر على المجلد الذي يستهلك المساحة.",
                "تفهم معنى قرص ممتلئ قبل أن يوقف الخدمات.",
            ],
            "sections": [
                ("h2", "المساحة على الأقسام"),
                ("p", "<code>df -h</code> بيوريك كل قسم (mount) وحجمه والفاضي فيه. عمود <code>Use%</code> هو المهم."),
                ("pre", "df -h"),
                ("note", "قرص بلغ 100٪ ليس مشكلة تخزين فقط، بل تسقط معه الخدمات. فإن امتلأ <code>/var</code> توقّف كتابة السجلات، وقد تتوقف قاعدة البيانات. راقب أي قسم يتجاوز 90٪."),
                ("h2", "مين بياكل المساحة"),
                ("p", "<code>du -sh</code> يعطي حجم مجلد كامل في سطر. وفي <code>/var</code> خاصة ستجد غالبًا السجلات أو الذاكرة المؤقتة."),
                ("pre", "du -sh /var/log\ndu -sh /var/lib"),
                ("h2", "القرص نفسه"),
                ("p", "<code>lsblk</code> يعرض الأقراص والأقسام داخلها دون الدخول في تفاصيل الملفات، وهو ما تستخدمه قبل التقسيم أو التركيب (mount)."),
                ("pre", "lsblk"),
                ("table", [
                    ["الأمر", "بيجاوب على سؤال"],
                    ["<code>df -h</code>", "كم المساحة المتبقية؟"],
                    ["<code>du -sh DIR</code>", "ما حجم هذا المجلد؟"],
                    ["<code>lsblk</code>", "كيف يُقسَّم القرص؟"],
                ]),
            ],
            "exercise": {
                "mission": "قسم واحد قارب أن يمتلئ (٩٩٪). اعرف اسمه كما هو مكتوب في عمود <code>Mounted on</code>، واكتب <code>check</code> والاسم.",
                "steps": ["<code>df -h</code>", "انظر إلى عمود Use%", "القسم الذي عليه 99%", "<code>check</code> والاسم"],
                "flag": "/var",
            },
            "next": "SSH: تدخل جهاز تاني",
            "next_slug": "ssh",
        },
        "en": {
            "title": "Disks and space",
            "objectives": [
                "Know every partition and how much is left on it.",
                "Find the folder eating the space.",
                "Understand what a full disk does before it stops services.",
            ],
            "sections": [
                ("h2", "Space on the partitions"),
                ("p", "<code>df -h</code> shows every mount, its size and what is free. The <code>Use%</code> column is the one that matters."),
                ("pre", "df -h"),
                ("note", "A disk at 100% is not just a storage problem: services fall over. If <code>/var</code> fills, logs stop being written and a database can stop. Watch any partition above 90%."),
                ("h2", "What is eating the space"),
                ("p", "<code>du -sh</code> gives the size of a whole folder in one line. On <code>/var</code> it is usually logs or cache."),
                ("pre", "du -sh /var/log\ndu -sh /var/lib"),
                ("h2", "The disk itself"),
                ("p", "<code>lsblk</code> shows the disks and the partitions inside them without going into files. It is what you look at before partitioning or mounting."),
                ("pre", "lsblk"),
                ("table", [
                    ["Command", "The question it answers"],
                    ["<code>df -h</code>", "how much space is left?"],
                    ["<code>du -sh DIR</code>", "how big is this folder?"],
                    ["<code>lsblk</code>", "how is the disk partitioned?"],
                ]),
            ],
            "exercise": {
                "mission": "One partition is nearly full (99%). Find its name exactly as it appears in the <code>Mounted on</code> column, then type <code>check</code> and the name.",
                "steps": ["<code>df -h</code>", "Look at the Use% column", "The partition at 99%", "<code>check</code> and the name"],
                "flag": "/var",
            },
            "next": "SSH: reaching another machine",
            "next_slug": "ssh",
        },
    },
    # ---------------------------------------------------------------- 10
    {
        "slug": "ssh", "num": "١٠", "num_en": "10", "level": "١", "level_en": "1",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
        "ar": {
            "title": "SSH: الدخول إلى جهاز آخر بأمان",
            "objectives": [
                "تنشئ مفتاح SSH وتفهم الفرق بين الخاص والعام.",
                "تعرف لماذا صلاحيات المفتاح الخاص ٦٠٠ بالضبط.",
                "تدخل جهازًا عبر الشبكة دون كلمة مرور.",
            ],
            "sections": [
                ("h2", "لماذا مفتاح وليس كلمة سر"),
                ("p", "كلمة السر قد تُخمَّن وتُسرق. أما المفتاح فقطعتان: <strong>خاصة</strong> تبقى على جهازك ولا يراها أحد، و<strong>عامة</strong> تضعها على السيرفر. فيطلب السيرفر من جهازك إثبات حيازته للخاصة، ولا تعبر كلمة سر الشبكة."),
                ("pre", "ssh-keygen -t ed25519"),
                ("p", "ينشئ الأمر ملفين في <code>~/.ssh</code>: <code>id_ed25519</code> (الخاص) و<code>id_ed25519.pub</code> (العام). والذي يذهب إلى السيرفر هو <code>.pub</code> فقط — لا ترسل الآخر أبدًا."),
                ("h2", "لماذا ٦٠٠"),
                ("p", "إن قرأ المفتاح الخاص أي مستخدم آخر على الجهاز فقد فقد سريته. لذلك يرفض SSH العمل إن كانت الصلاحيات مفتوحة، ويطلب منك <code>chmod 600</code>."),
                ("pre", "ls -l ~/.ssh\nchmod 600 ~/.ssh/id_ed25519"),
                ("h2", "الدخول"),
                ("p", "في أول دخول إلى سيرفر يعرض SSH بصمة مفتاحه ويسألك التأكيد، ثم يسجّلها في <code>known_hosts</code>. وإن تغيّرت البصمة لاحقًا أوقفك SSH، وهو محق: قد يعني وجود طرف في المنتصف."),
                ("pre", "ssh learner@192.168.56.20\nscp file.txt learner@host:~"),
                ("note", "<code>scp</code> بينسخ ملف على الجهاز التاني بنفس المفتاح. نفس قاعدة SSH: لو البصمة غريبة، اسأل قبل ما تكمل."),
            ],
            "exercise": {
                "mission": "أنشئ مفتاحًا جديدًا في <code>~/.ssh</code> باسم <code>kod</code>، ثم اعرض صلاحياته بـ<code>ls -l</code>. اكتب <code>check</code> والرقم الذي يجب أن تكون عليه صلاحيات المفتاح الخاص.",
                "steps": ["<code>ssh-keygen -t ed25519 -f ~/.ssh/kod</code>", "<code>ls -l ~/.ssh</code>", "انظر إلى أول حروف صلاحيات المفتاح الخاص", "<code>check</code> والرقم"],
                "flag": "600",
            },
            "next": "السجلات: journalctl",
            "next_slug": "logs",
        },
        "en": {
            "title": "SSH: reaching another machine safely",
            "objectives": [
                "Make an SSH key and know private from public.",
                "Understand why the private key must be 600.",
                "Log in to a machine over the network with no password.",
            ],
            "sections": [
                ("h2", "Why a key, not a password"),
                ("p", "A password can be guessed and stolen. A key is two pieces: the <strong>private</strong> one stays on your machine and nobody sees it, and the <strong>public</strong> one goes on the server. The server asks your machine to prove it holds the private half, and no password crosses the network."),
                ("pre", "ssh-keygen -t ed25519"),
                ("p", "The command creates two files in <code>~/.ssh</code>: <code>id_ed25519</code> (private) and <code>id_ed25519.pub</code> (public). Only the <code>.pub</code> goes to a server, never the other one."),
                ("h2", "Why 600"),
                ("p", "If another user on the machine can read your private key, it is no longer private. SSH refuses to use a key with open permissions and asks you to <code>chmod 600</code>."),
                ("pre", "ls -l ~/.ssh\nchmod 600 ~/.ssh/id_ed25519"),
                ("h2", "Logging in"),
                ("p", "The first time you reach a server, SSH shows you its key fingerprint and asks you to confirm. It then records it in <code>known_hosts</code>; if the fingerprint changes later, SSH stops you, and it is right to, because it can mean someone is in the middle."),
                ("pre", "ssh learner@192.168.56.20\nscp file.txt learner@host:~"),
                ("note", "<code>scp</code> copies a file to the other machine over the same key. Same rule as SSH: if the fingerprint looks wrong, ask before you continue."),
            ],
            "exercise": {
                "mission": "Make a new key in <code>~/.ssh</code> called <code>kod</code>, then look at its permissions with <code>ls -l</code>. Type <code>check</code> and the number a private key should be.",
                "steps": ["<code>ssh-keygen -t ed25519 -f ~/.ssh/kod</code>", "<code>ls -l ~/.ssh</code>", "Look at the first characters of the private key's permissions", "<code>check</code> and the number"],
                "flag": "600",
            },
            "next": "Logs: journalctl",
            "next_slug": "logs",
        },
    },
    # ---------------------------------------------------------------- 11
    {
        "slug": "logs", "num": "١١", "num_en": "11", "level": "١", "level_en": "1",
        "time": "١٢–١٤ دقيقة", "time_en": "12–14 min",
                "ar": {
            "title": "السجلات: journalctl",
            "objectives": [
                "أن تقرأ سجل خدمة معينة.",
                "أن تفلتر الأخطاء فقط.",
                "أن تجد سبب فشل خدمة من السجل نفسه.",
            ],
            "sections": [
                ("h2", "السجل ليس رفاهية"),
                ("p", "كل ما يجري على الجهاز يُكتب في السجل: خدمة قامت، خدمة توقفت، شخص حاول الدخول. <code>journalctl</code> هو ما يقرأ سجل systemd."),
                ("pre", "journalctl -u ssh\njournalctl -p err"),
                ("p", "<code>-u ssh</code> يقرأ سجل خدمة واحدة. <code>-p err</code> يعرض الأخطاء فقط، وهذا ما تستخدمه حين لا تعرف من أين تبدأ."),
                ("h2", "آخر السطور"),
                ("p", "السجل طويل، وأنت تريد عادة آخر ما حدث. <code>tail</code> يعطيك آخر سطور ملف، و<code>-n</code> تحدد عددها."),
                ("pre", "tail -n 5 /var/log/syslog\njournalctl -u ssh -p err"),
                ("note", "إن توقفت خدمة، فآخر سطرين في سجلها هما السبب غالبًا. اقرأ من الآخر إلى الأول، لا من الأول."),
                ("h2", "ما يبحث عن اختراق"),
                ("p", "محاولات الدخول الفاشلة تُسجَّل كلها. عشرات المحاولات من العنوان نفسه في دقائق تعني تخمين كلمة مرور آليًا، وهذا أشهر ما تراه على أي سيرفر مفتوح على الإنترنت."),
                ("pre", "journalctl -u ssh \\\n  | grep Failed\njournalctl -u ssh | grep -c"),
            ],
            "exercise": {
                "mission": "خدمة واحدة فشلت وهي عاملة. اقرأ الأخطاء فقط، واعرف اسم الخدمة التي فشلت (دون <code>.service</code>)، واكتب <code>check</code> والاسم.",
                "steps": ["<code>journalctl -p err</code>", "انظر إلى السطور التي فيها Failed", "اسم الخدمة قبل <code>.service</code>", "<code>check</code> والاسم"],
                "flag": "backup",
            },
            "next": "أول سكربت",
            "next_slug": "bash-01",
        },
        "en": {
            "title": "Logs: journalctl",
            "objectives": [
                "Read one service's log.",
                "Filter to errors only.",
                "Find why a service failed from the log itself.",
            ],
            "sections": [
                ("h2", "The log is not optional"),
                ("p", "Everything that happens on the machine is written down: a service started, a service fell over, someone tried to log in. <code>journalctl</code> reads the systemd log."),
                ("pre", "journalctl -u ssh\njournalctl -p err"),
                ("p", "<code>-u ssh</code> reads one service's log. <code>-p err</code> shows errors only, which is where you start when you do not know where to start."),
                ("h2", "The last lines"),
                ("p", "The log is long and you usually want the newest thing that happened. <code>tail</code> gives the last lines of a file and <code>-n</code> sets how many."),
                ("pre", "tail -n 5 /var/log/syslog\njournalctl -u ssh -p err"),
                ("note", "When a service fails, the last two lines of its log are usually the reason. Read backwards from the end, not forwards from the start."),
                ("h2", "What a break-in looks like"),
                ("p", "Failed logins are all recorded. Dozens from the same address within minutes means automated password guessing, the most common thing you will see on any machine open to the internet."),
                ("pre", "journalctl -u ssh \\\n  | grep Failed\njournalctl -u ssh | grep -c"),
            ],
            "exercise": {
                "mission": "One service failed while running. Read the errors only, find the name of the service that failed (without <code>.service</code>), and type <code>check</code> and the name.",
                "steps": ["<code>journalctl -p err</code>", "Look at the lines containing Failed", "The service name before <code>.service</code>", "<code>check</code> and the name"],
                "flag": "backup",
            },
            "next": "Your first script",
            "next_slug": "bash-01",
        },
    },
    # ---------------------------------------------------------------- 12
    {
        "slug": "bash-01", "num": "١٢", "num_en": "12", "level": "١", "level_en": "1",
        "time": "١٢–١٥ دقيقة", "time_en": "12–15 min",
                "ar": {
            "title": "أول سكربت: متغيرات ومدخلات",
            "objectives": [
                "أن تكتب سكربت bash صغيرًا وتشغّله.",
                "أن تفهم المتغير و<code>$1</code>.",
                "أن تعرف لماذا السكربت أفضل من كتابة الأوامر كل مرة.",
            ],
            "sections": [
                ("h2", "السكربت ملف أوامر"),
                ("p", "السكربت ملف فيه أوامر تُنفَّذ بالترتيب. بدل أن تكتب خمسة أوامر كل يوم، تكتبها مرة وتشغّل الملف."),
                ("pre", "cat count.sh\nbash count.sh notes.txt"),
                ("p", "أول سطر <code>#!/bin/bash</code> يقول للنظام بأي مفسّر يعمل. إن نسيته، فقد يشغّل النظام السكربت بـ sh بدل bash فتفشل أوامر كثيرة."),
                ("h2", "المتغيرات"),
                ("p", "المتغير اسم يحمل قيمة: <code>file=\"$1\"</code> معناها خذ أول ما كتبه المستخدم بعد اسم السكربت. <code>$1</code> أول مدخل، و<code>$2</code> الثاني، وهكذا."),
                ("pre", "file=\"$1\"\nwc -l \"$file\""),
                ("note", "ضع المتغير دائمًا بين علامتي تنصيص: <code>\"$file\"</code>. بدونها، أي مسافة في اسم الملف تكسر الأمر وتقسمه إلى اثنين."),
                ("h2", "تشغيله"),
                ("p", "<code>bash script.sh</code> يشغّله دون صلاحية تنفيذ. وإن أردت تشغيله وحده بـ<code>./script.sh</code>، فتحتاج أولًا إلى <code>chmod +x</code>."),
                ("pre", "chmod +x count.sh\n./count.sh notes.txt"),
            ],
            "exercise": {
                "mission": "داخل مجلدك <code>notes.txt</code> وسكربت <code>count.sh</code>. شغّل السكربت على الملف، واكتب <code>check</code> والرقم الذي طبعه.",
                "steps": ["<code>ls</code>", "<code>cat count.sh</code>", "<code>bash count.sh notes.txt</code>", "<code>check</code> والرقم"],
                "flag": "5",
            },
            "next": "سكربت يأخذ مدخلات",
            "next_slug": "bash-02",
        },
        "en": {
            "title": "Your first script: variables and input",
            "objectives": [
                "Write a small bash script and run it.",
                "Understand a variable and <code>$1</code>.",
                "See why a script beats typing the same commands again.",
            ],
            "sections": [
                ("h2", "A script is a file of commands"),
                ("p", "A script is a file of commands run in order. Instead of typing five commands every day, you write them once and run the file."),
                ("pre", "cat count.sh\nbash count.sh notes.txt"),
                ("p", "The first line, <code>#!/bin/bash</code>, tells the system which interpreter to use. Leave it out and the system may run the script with sh instead of bash, and many commands break."),
                ("h2", "Variables"),
                ("p", "A variable is a name holding a value: <code>file=\"$1\"</code> takes the first thing the user typed after the script name. <code>$1</code> is the first argument, <code>$2</code> the second."),
                ("pre", "file=\"$1\"\nwc -l \"$file\""),
                ("note", "Always quote a variable: <code>\"$file\"</code>. Without quotes, any space in a filename splits the command in two."),
                ("h2", "Running it"),
                ("p", "<code>bash script.sh</code> runs it without needing execute permission. To run it as <code>./script.sh</code>, first <code>chmod +x</code>."),
                ("pre", "chmod +x count.sh\n./count.sh notes.txt"),
            ],
            "exercise": {
                "mission": "Your home folder holds <code>notes.txt</code> and a script <code>count.sh</code>. Run the script on the file, then type <code>check</code> and the number it printed.",
                "steps": ["<code>ls</code>", "<code>cat count.sh</code>", "<code>bash count.sh notes.txt</code>", "<code>check</code> and the number"],
                "flag": "5",
            },
            "next": "A script that takes input",
            "next_slug": "bash-02",
        },
    },
    # ---------------------------------------------------------------- 13
    {
        "slug": "bash-02", "num": "١٣", "num_en": "13", "level": "١", "level_en": "1",
        "time": "١٢–١٥ دقيقة", "time_en": "12–15 min",
                "ar": {
            "title": "سكربت يأخذ مدخلات: $1 لا $0",
            "objectives": [
                "أن تفرّق بين <code>$0</code> و<code>$1</code>.",
                "أن تشغّل سكربتين وترى الفرق في النتيجة.",
                "أن تلاحظ الناتج الخاطئ قبل أن يتحول إلى مشكلة.",
            ],
            "sections": [
                ("h2", "أشهر خطأ في أول سكربت"),
                ("p", "<code>$0</code> اسم السكربت نفسه، و<code>$1</code> أول ما يعطيه المستخدم. من يكتب <code>$0</code> بدل <code>$1</code> يجد السكربت يحاول قراءة نفسه."),
                ("pre", "bash good.sh notes.txt\nbash bad.sh notes.txt"),
                ("p", "الثاني يطبع <code>bad.sh</code> بدل <code>notes.txt</code>، أي يعدّ سطور السكربت نفسه. لا رسالة خطأ، وهذا ما يجعل هذا الخطأ يعيش شهورًا."),
                ("h2", "اقرأ الخطأ"),
                ("p", "انظر إلى اسم الملف في ناتج <code>wc</code>. إن كان هذا الاسم اسم السكربت، فأنت تعرف أن المشكلة في <code>$0</code> لا في الملف الذي تريده."),
                ("h2", "انظر الفرق"),
                ("pre", "cat good.sh\ncat bad.sh"),
                ("table", [
                    ["المتغير", "قيمته"],
                    ["<code>$0</code>", "اسم السكربت"],
                    ["<code>$1</code>", "أول مدخل"],
                    ["<code>$2</code>", "المدخل الثاني"],
                    ["<code>$@</code>", "كل المدخلات"],
                ]),
            ],
            "exercise": {
                "mission": "سكربتان: واحد صحيح وواحد خاطئ. شغّل الاثنين على <code>notes.txt</code>، واكتب <code>check</code> ورقم المتغير الخاطئ (دون <code>$</code>).",
                "steps": ["<code>bash good.sh notes.txt</code>", "<code>bash bad.sh notes.txt</code>", "انظر اسم الملف في ناتج الثاني", "<code>check</code> ورقم المتغير"],
                "flag": "0",
            },
            "next": "سكربت النسخ الاحتياطي",
            "next_slug": "backup",
        },
        "en": {
            "title": "A script that takes input: $1, not $0",
            "objectives": [
                "Tell <code>$0</code> and <code>$1</code> apart.",
                "Run two scripts and see the difference in the result.",
                "Notice a wrong result before it becomes a problem.",
            ],
            "sections": [
                ("h2", "The most common first-script mistake"),
                ("p", "<code>$0</code> is the script's own name; <code>$1</code> is the first thing the user passes. Whoever writes <code>$0</code> instead of <code>$1</code> finds the script trying to read itself."),
                ("pre", "bash good.sh notes.txt\nbash bad.sh notes.txt"),
                ("p", "The second prints <code>bad.sh</code> instead of <code>notes.txt</code>: it counted the script itself. No error message, which is exactly why this mistake survives for months."),
                ("h2", "Read the error"),
                ("p", "Look at the filename in the <code>wc</code> output. If it is the script itself, the problem is <code>$0</code> and not the file you wanted."),
                ("h2", "See the difference"),
                ("pre", "cat good.sh\ncat bad.sh"),
                ("table", [
                    ["Variable", "Its value"],
                    ["<code>$0</code>", "the script's name"],
                    ["<code>$1</code>", "the first argument"],
                    ["<code>$2</code>", "the second argument"],
                    ["<code>$@</code>", "all the arguments"],
                ]),
            ],
            "exercise": {
                "mission": "There are two scripts: one works and one does not. Run both on <code>notes.txt</code>, then type <code>check</code> and the number of the wrong variable (no <code>$</code>).",
                "steps": ["<code>bash good.sh notes.txt</code>", "<code>bash bad.sh notes.txt</code>", "Look at the filename in the second output", "<code>check</code> and the number"],
                "flag": "0",
            },
            "next": "The backup script",
            "next_slug": "backup",
        },
    },
    # ---------------------------------------------------------------- 14
    {
        "slug": "backup", "num": "١٤", "num_en": "14", "level": "١", "level_en": "1",
        "time": "١٥–١٨ دقيقة", "time_en": "15–18 min",
                "ar": {
            "title": "سكربت النسخ الاحتياطي: tar وcron",
            "objectives": [
                "أن تنشئ أرشيفًا مضغوطًا من مجلد كامل.",
                "أن ترى جدول cron الذي يشغّل السكربتات وحدها.",
                "أن تجد الـjob الخاطئ قبل أن يوقف الجهاز.",
            ],
            "sections": [
                ("h2", "الأرشيف"),
                ("p", "<code>tar -czf</code> يجمع مجلدًا في ملف واحد مضغوط. <code>c</code> إنشاء، و<code>z</code> ضغط، و<code>f</code> اسم الملف."),
                ("pre", "tar -czf work.tar.gz work\ntar -tzf work.tar.gz"),
                ("p", "<code>-tzf</code> يقرأ الأرشيف دون فكّه، وبه تتأكد أن النسخة فيها الملفات فعلًا."),
                ("h2", "cron: السكربت الذي يعمل وحده"),
                ("p", "<code>crontab -l</code> يعرض جدول المهام. الخانات الخمس معناها: دقيقة، ساعة، يوم الشهر، الشهر، يوم الأسبوع. بعدها الأمر."),
                ("pre", "crontab -l"),
                ("table", [
                    ["الخانة", "معناها"],
                    ["<code>0 3 * * *</code>", "الساعة 3 صباحًا كل يوم"],
                    ["<code>* * * * *</code>", "كل دقيقة"],
                    ["<code>30 4 * * 0</code>", "4:30 صباح الأحد"],
                ]),
                ("note", "<code>* * * * *</code> لنسخة احتياطية معناها نسخة كل دقيقة: القرص يمتلئ والجهاز يبقى مشغولًا. هذا أشهر خطأ في cron."),
            ],
            "exercise": {
                "mission": "انظر إلى جدول cron وإلى <code>backup.sh</code>. فيه job واحد سيعمل كل دقيقة ويملأ القرص. اكتب <code>check</code> واسم السكربت الذي يشغّله (بالامتداد).",
                "steps": ["<code>crontab -l</code>", "ابحث عن <code>* * * * *</code>", "انظر اسم السكربت في آخر السطر", "<code>check</code> والاسم"],
                "flag": "sync.sh",
            },
            "next": "",
            "next_slug": "",
        },
        "en": {
            "title": "The backup script: tar and cron",
            "objectives": [
                "Make a compressed archive of a whole folder.",
                "Read the cron table that runs scripts on their own.",
                "Find the wrong job before it takes the machine down.",
            ],
            "sections": [
                ("h2", "The archive"),
                ("p", "<code>tar -czf</code> packs a folder into one compressed file: <code>c</code> create, <code>z</code> compress, <code>f</code> the filename."),
                ("pre", "tar -czf work.tar.gz work\ntar -tzf work.tar.gz"),
                ("p", "<code>-tzf</code> lists an archive without unpacking it, which is how you confirm a backup really holds the files."),
                ("h2", "cron: the script that runs itself"),
                ("p", "<code>crontab -l</code> shows the schedule. The five fields are minute, hour, day of month, month, day of week. The command comes after them."),
                ("pre", "crontab -l"),
                ("table", [
                    ["Field", "Meaning"],
                    ["<code>0 3 * * *</code>", "03:00 every day"],
                    ["<code>* * * * *</code>", "every minute"],
                    ["<code>30 4 * * 0</code>", "04:30 on Sunday"],
                ]),
                ("note", "<code>* * * * *</code> on a backup means a copy every minute: the disk fills and the machine stays busy. It is the most common cron mistake."),
            ],
            "exercise": {
                "mission": "Look at the cron table and at <code>backup.sh</code>. One job runs every minute and will fill the disk. Type <code>check</code> and the name of the script it runs (with its extension).",
                "steps": ["<code>crontab -l</code>", "Find <code>* * * * *</code>", "Look at the script name at the end of that line", "<code>check</code> and the name"],
                "flag": "sync.sh",
            },
            "next": "",
            "next_slug": "",
        },
    },
]
