# -*- coding: utf-8 -*-
"""«قاموس الأمن» — terms in plain Egyptian Arabic, with an example where it helps.

Each term: (english, arabic, group, ar_explanation, en_explanation, example_ar, example_en, source)
source is (label, url) or None.
"""

GROUPS = [
    ("basics", "الأساسيات", "Basics"),
    ("attack", "الهجوم", "Attack"),
    ("defence", "الدفاع", "Defence"),
    ("practice", "في الشغل", "On the job"),
]

TERMS = [
    # ---------------------------------------------------------------- basics
    ("Malware", "برمجية خبيثة", "basics",
     "أي برنامج اتعمل عشان يضر: يسرق، يقفل، يتجسس، أو يفتح باب.",
     "Any program built to do harm: steal, lock, spy, or open a door.",
     "الفيروس والتروجان وبرامج الفدية كلهم تحت الاسم ده.",
     "Viruses, trojans and ransomware all sit under this name.", None),

    ("Vulnerability", "ثغرة", "basics",
     "غلطة في الكود أو في الإعداد بتسمح لحد يعمل حاجة مش المفروض يعملها.",
     "A mistake in code or configuration that lets someone do something they should not.",
     "الثغرة مش اختراق — دي الباب اللي لسه مفتوح.",
     "A vulnerability is not a breach — it is the door left open.", None),

    ("Zero-day", "ثغرة يوم الصفر", "basics",
     "ثغرة المصنّع نفسه ما يعرفهاش، فمفيش تحديث لسه. أغلى حاجة في السوق.",
     "A flaw the vendor does not know about yet, so no patch exists. The most expensive thing in the market.",
     "من غير ما تعرف إنها موجودة، مفيش حاجة تقدر تعملها غير إنك تقلل الضرر لو حصل.",
     "If nobody knows it exists, the only thing you can do is limit the damage afterwards.", None),

    ("Patch", "تحديث أمني", "basics",
     "إصلاح بيتنزل للمصنّع بيسد الثغرة. أهم عادة أمنية في الدنيا.",
     "The vendor's fix that closes the hole. The single most important security habit there is.",
     "أغلب الاختراقات الكبيرة بتحصل بثغرة ليها تحديث من سنين ومحدش نصّبه.",
     "Most big breaches use a flaw that had a patch for years and nobody installed it.", None),

    ("Exploit", "استغلال", "basics",
     "الكود أو الطريقة اللي بتستغل الثغرة فعليًا. الثغرة نظرية، الاستغلال تنفيذ.",
     "The code or method that actually uses a vulnerability. The flaw is theory; the exploit is practice.",
     "نفس الثغرة ممكن يكون ليها استغلال سهل واستغلال معقّد — ده اللي بيحدد خطورتها.",
     "The same flaw can have an easy exploit and a hard one — that is what decides how dangerous it is.", None),

    ("Payload", "الحمولة", "basics",
     "اللي بيتنفّذ بعد ما الاختراق ينجح: سكربت، برنامج، أو مجرد أمر.",
     "What runs once the exploit lands: a script, a program, or just a command.",
     "الاستغلال بيدخل، والحمولة هي اللي بتعمل الشغل.",
     "The exploit gets in; the payload does the work.", None),

    ("Hash", "بصمة", "basics",
     "بصمة رياضية للملف: أي تغيير حرف واحد بيغيّر البصمة كلها.",
     "A mathematical fingerprint of a file: change one character and the whole fingerprint changes.",
     "التحديات هنا بتتحقق من الـflag بالـSHA-256 جوّه المتصفح، من غير أي سيرفر.",
     "The challenges here check the flag with SHA-256 inside your browser, with no server at all.", None),

    ("Encryption", "تشفير", "basics",
     "تحويل البيانات لحاجة ملهاش معنى من غير المفتاح. مش نفس الـhash: ده بيرجع.",
     "Turning data into something meaningless without the key. Not the same as a hash: this one reverses.",
     "HTTPS معناه إن اللي بينك وبين الموقع مشفّر، بس مش معناه إن الموقع أمين.",
     "HTTPS means the link to the site is encrypted, not that the site is honest.", None),

    # ---------------------------------------------------------------- attack
    ("Phishing", "تصيّد", "attack",
     "رسالة بتنتحل جهة أو شخص تعرفه، عشان تدوس لينك أو تدّي بيانات.",
     "A message posing as someone you trust, to make you click or hand over details.",
     "أشهر اختراق في ٢٠٢٠ (حسابات تويتر) بدأ بمكالمة ورسايل لموظفين، مش بثغرة في الكود.",
     "The 2020 Twitter hack started with calls and messages to employees, not with a code flaw.",
     ("U.S. DOJ — Twitter hack charges, 2020", "https://www.justice.gov/archives/opa/pr/three-individuals-charged-alleged-roles-twitter-hack")),

    ("Spear phishing", "تصيّد موجّه", "attack",
     "نفس فكرة التصيّد بس مكتوبة لشخص واحد بعينه، بمعلومات عنه هو.",
     "Phishing written for one specific person, using what is known about them.",
     "لما الرسالة فيها اسمك ومشروعك اللي بتشتغل عليه، الغلط بيبقى أسهل بكتير.",
     "When the message names your project, the mistake becomes much easier to make.", None),

    ("Social engineering", "هندسة اجتماعية", "attack",
     "التلاعب بالإنسان بدل ما تتعب في اختراق الجهاز.",
     "Manipulating the person instead of doing the work of breaking the machine.",
     "أرخص طريقة تدخل بيها مكان مش إنك تكسر الباب — إنك تخلّي حد يفتحهولك.",
     "The cheapest way in is not breaking the door, it is getting someone to open it.", None),

    ("Credential stuffing", "حقن بيانات مسروقة", "attack",
     "تجرّب يوزر/باس ظهر في تسريب على مواقع تانية، لأن الناس بتعيد نفس الكلمة.",
     "Trying a username and password from one breach on other sites, because people reuse them.",
     "ده اللي بيخلّي تسريب منتدى صغير يتحوّل لمشكلة في بنك.",
     "This is how a small forum leak turns into a problem at a bank.", None),

    ("Infostealer", "سارق معلومات", "attack",
     "برنامج بيسرق اللي المتصفح مخزّنه: كلمات سر، كوكيز، وبيانات الفورم.",
     "Malware that takes what the browser stores: passwords, cookies, form data.",
     "الكوكيز المسروقة خطيرة أكتر من كلمة السر، لأنها بتفتح الجلسة من غير كلمة سر أصلاً.",
     "Stolen cookies are worse than a password, because they open a live session without one.",
     ("Europol — Genesis Market takedown, 2023", "https://www.europol.europa.eu/media-press/newsroom/news/takedown-of-notorious-hacker-marketplace-selling-your-identity-to-criminals")),

    ("Stealer logs", "سجلات السرقة", "attack",
     "ملفات فيها كل اللي اتسرق من أجهزة مصابة، بتتباع بالجملة على منتديات.",
     "Files holding everything stolen from infected machines, sold in bulk on forums.",
     "منتدى LeakBase كان متخصص في النوع ده تحديدًا قبل ما يتفكّك في مارس ٢٠٢٦.",
     "LeakBase specialised in exactly this before it was dismantled in March 2026.",
     ("Europol — LeakBase dismantled, 2026", "https://www.europol.europa.eu/media-press/newsroom/news/major-data-leak-forum-dismantled-in-global-action-against-cybercrime-forum")),

    ("Brute force", "تخمين بالقوة", "attack",
     "تجربة كل الاحتمالات لحد ما تلاقي كلمة السر. بطيء، بس بيفلح مع كلمات ضعيفة.",
     "Trying every possibility until the password gives. Slow, but it works on weak ones.",
     "عشان كده المواقع بتحدد عدد المحاولات وبتطلب حاجة تانية بعد كام محاولة.",
     "That is why sites cap attempts and ask for a second factor after a few.", None),

    ("Backdoor", "باب خلفي", "attack",
     "مدخل سري بيسيبه المهاجم عشان يرجع تاني من غير ما يعيد الاختراق.",
     "A secret way in that the attacker leaves so they can come back without breaking in again.",
     "أخطر من الاختراق نفسه: لو مسحت الأعراض وسيبته، هيرجع.",
     "Worse than the breach itself: clean the symptoms and leave it, and they come back.", None),

    ("Botnet", "شبكة أجهزة مصابة", "attack",
     "مئات آلاف الأجهزة المصابة بتستقبل أمر واحد وتنفّذه في نفس اللحظة.",
     "Hundreds of thousands of infected machines taking one order and running it at once.",
     "شبكة Mirai (٢٠١٦) كانت كاميرات وراوترات مكسورة، ووقّعت مواقع ضخمة.",
     "The Mirai botnet was broken cameras and routers, and it took down huge sites.",
     ("U.S. DOJ — Mirai charges and pleas, 2017", "https://www.justice.gov/archives/opa/pr/justice-department-announces-charges-and-guilty-pleas-three-computer-crime-cases-involving")),

    ("DDoS", "إغراق بالطلبات", "attack",
     "إغراق خدمة بترافيك لحد ما تقف، من غير أي اختراق.",
     "Flooding a service with traffic until it falls over, without breaking in at all.",
     "الهدف منه الإسكات مش السرقة.",
     "The goal is silence, not theft.", None),

    ("Ransomware", "برنامج فدية", "attack",
     "بيشفّر ملفاتك أو بيقفل نظامك، ويطلب فلوس مقابل المفتاح.",
     "Encrypts your files or locks your system and asks for money for the key.",
     "خط أنابيب كولونيال (٢٠٢١) وقف بسبب هجوم فدية، ووزارة العدل استرجعت جزء من الفلوس.",
     "Colonial Pipeline stopped in 2021 over a ransomware attack, and the DOJ clawed back part of the payment.",
     ("U.S. DOJ — DarkSide ransom seizure, 2021", "https://www.justice.gov/archives/opa/pr/department-justice-seizes-23-million-cryptocurrency-paid-ransomware-extortionists-darkside")),

    ("Supply chain attack", "هجوم على سلسلة التوريد", "attack",
     "بتضرب مورد بيستخدمه غيرك بدل ما تضرب غيرك مباشرة. ضربة واحدة بتوصل لآلاف.",
     "Hit a supplier everyone uses instead of hitting the target directly. One blow reaches thousands.",
     "SolarWinds (٢٠٢٠): التحديث نفسه هو اللي كان مصاب، ووصل لجهات حكومية وشركات.",
     "SolarWinds (2020): the update itself was infected, and it reached governments and companies.",
     ("CISA — AA20-352A", "https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a")),

    ("Lateral movement", "التحرك الجانبي", "attack",
     "بعد ما دخل جهاز واحد، بيتحرك جوّه الشبكة من جهاز لجهاز لحد ما يوصل للهدف.",
     "After getting one machine, moving inside the network from host to host towards the goal.",
     "عشان كده تقسيم الشبكة بيوجعهم أكتر من أي جدار ناري.",
     "That is why network segmentation hurts them more than any firewall.", None),

    ("C2", "سيرفر التحكم", "attack",
     "السيرفر اللي الجهاز المصاب بياخد منه الأوامر ويبعتله اللي سرقه.",
     "The server an infected machine takes orders from and reports stolen data to.",
     "لو قطعت الاتصال بالـC2، الجهاز المصاب بيبقى أداة معطّلة.",
     "Cut the C2 link and the infected machine becomes a dead tool.", None),

    ("APT", "خصم مستمر متقدم", "attack",
     "مجموعة منظمة (غالبًا مدعومة من دولة) بتشتغل على هدف واحد لشهور من غير ما تبان.",
     "An organised group, often state-backed, working one target for months without being seen.",
     "مش هاكر عايز فلوس سريع — ده استثمار طويل.",
     "Not a hacker after quick money — this is a long investment.", None),

    # ---------------------------------------------------------------- defence
    ("MFA / 2FA", "تحقق بخطوتين", "defence",
     "طبقة تانية غير كلمة السر: تطبيق، مفتاح، أو كود. بتمنع ٩٩٪ من هجمات كلمة السر.",
     "A second layer beyond the password: app, key, or code. It stops the overwhelming majority of password attacks.",
     "أهم حاجة تعملها النهاردة على إيميلك وحسابك البنكي.",
     "The most important thing to switch on today, on your email and your bank.", None),

    ("SIM swap", "تبديل الشريحة", "defence",
     "بيحوّلوا رقمك على شريحة تانية عشان يستلموا كود الـSMS بتاعك.",
     "They move your number onto another SIM so the SMS code arrives to them.",
     "عشان كده تطبيق المصادقة أو المفتاح المادي أحسن من رسالة SMS.",
     "That is why an authenticator app or a hardware key beats SMS.", None),

    ("Firewall", "جدار ناري", "defence",
     "قواعد بتحدد مين يقدر يكلّم مين وأنهي بورت. الباب اللي مقفول مش محتاج حارس.",
     "Rules for who may talk to whom on which port. A closed door needs no guard.",
     "أول حاجة تتظبط على أي سيرفر جديد: تقفل كل حاجة ما عدا اللي محتاجه.",
     "First thing to set on any new server: close everything except what you need.", None),

    ("Honeypot", "فخ", "defence",
     "نظام متعمد يبان سهل عشان المهاجم يدخله، وكل حركة جواه بتتسجل.",
     "A system that deliberately looks easy, so the attacker walks in and every move is recorded.",
     "الشرطة الهولندية سطّرت على سوق Hansa وسابته شغّال شهر وهي بتراقب.",
     "Dutch police took over the Hansa market and ran it for a month while watching.",
     ("Europol — AlphaBay and Hansa, 2017", "https://www.europol.europa.eu/media-press/newsroom/news/massive-blow-criminal-dark-web-activities-after-globally-coordinated-operation")),

    ("IOC", "أثر اختراق", "defence",
     "حاجة ملموسة بتدل على إن فيه اختراق: IP، دومين، بصمة ملف، مفتاح في السجل.",
     "Something concrete that points to a breach: an IP, a domain, a file hash, a registry key.",
     "في تحدي «أثر في السجل» انت بتدوّر على IOC بالظبط.",
     "In the “trace in the log” challenge you are hunting an IOC.", None),

    ("SIEM / SOC", "تجميع سجلات / مركز مراقبة", "defence",
     "الـSIEM بيلمّ السجلات في مكان واحد، والـSOC هو الفريق اللي بيبص عليها ٢٤ ساعة.",
     "SIEM gathers logs in one place; the SOC is the team watching them around the clock.",
     "من غير سجلات، الاستجابة للحادث بتبقى تخمين.",
     "Without logs, incident response is guesswork.", None),

    # ---------------------------------------------------------------- practice
    ("Pentest", "اختبار اختراق", "practice",
     "محاولة اختراق بإذن مكتوب وحدود متفق عليها (scope). من غير الورقة دي، دي جريمة.",
     "An authorised attempt with written permission and agreed limits (scope). Without that paper it is a crime.",
     "الورقة هي الفرق كله — مش النية.",
     "The paper is the whole difference — not the intent.", None),

    ("Red team / Blue team", "فريق هجوم / فريق دفاع", "practice",
     "الأحمر بيهاجم عشان يختبر، والأزرق بيدافع ويراقب. والبنفسجي هو الاتنين مع بعض.",
     "Red attacks to test, blue defends and watches. Purple is the two together.",
     "الهدف مش إن الأحمر يكسب — الهدف إن الأزرق يبقى أقوى.",
     "The point is not for red to win, it is for blue to get stronger.", None),

    ("CTF", "مسابقة تحديات", "practice",
     "مسابقة أمن فيها تحديات بأنواع (ويب، جنائي، تشفير) وكل واحدة ليها flag.",
     "A security competition of challenges (web, forensics, crypto), each with a flag.",
     "التحديات التلاتة على الموقع ده نفس الفكرة، بس أصغر.",
     "The three challenges on this site are the same idea, smaller.", None),

    ("Scope", "نطاق العمل", "practice",
     "الورقة اللي بتحدد إيه المسموح بالظبط: أي أنظمة، أي أوقات، وإيه اللي ممنوع.",
     "The document that says exactly what is allowed: which systems, which hours, what is off limits.",
     "الخروج عن النطاق بيحوّل الشغل القانوني لجريمة في دقيقة.",
     "Stepping outside scope turns legal work into a crime in a minute.", None),

    ("Disclosure", "الإفصاح المسؤول", "practice",
     "تبلّغ المصنّع بالثغرة وتديله وقت يصلّحها قبل ما تنشرها.",
     "Tell the vendor about a flaw and give them time to fix it before you publish.",
     "النشر الفوري بيفيد المهاجمين أكتر من المستخدمين.",
     "Publishing immediately helps attackers more than users.", None),
]
