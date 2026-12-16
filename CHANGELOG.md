# سجل التغييرات — التوأم الرقمي للقاعات / CHANGELOG — Rooms Digital Twin

يتبع هذا السجل ترقيم إصدار برقم عشري واحد (… 1.9 → 2.0).
Semantic single-decimal versioning (… 1.9 → 2.0).

## v9.1 — 2026-12-16
- تقارير الخدمة والمهام: كل النصوص داخل خانات الوصف والإجراءات تُكتب دائماً من اليمين إلى اليسار ومحاذاة لليمين.
  - سطر الحل أصبح «• الحل / Resolution: …» (وفي تقرير المهمة «• النتيجة / Outcome: …») بدل البدء بالإنجليزية الذي كان يقلب السطر لليسار.
  - «الجهاز / Device» و«النوع / Type» بالعربية أولاً، وعلامة اتجاه (RLM) في بداية كل سطر لتبقى النقطة • على اليمين.

## v9.0 — 2026-12-16
- إزالة خلفية التوقيع تلقائياً: عند رفع صورة توقيع (صورة جوال أو مسح ضوئي) تُزال خلفية الورق/المربع المظلل ويبقى حبر التوقيع فقط على خلفية شفافة، مع قصّ الهوامش وتعميق لون الحبر. تظهر النتيجة فوراً في لوحة التوقيع قبل الحفظ.
- التوقيعات المحفوظة سابقاً تُنظَّف أيضاً عند عرضها في تقارير الخدمة والمهام — دون الحاجة لإعادة التسجيل أو التوقيع.
- التوقيع يُحفظ PNG شفافاً (بحد أقصى 700 بكسل عرضاً) بدل التحويل إلى JPEG الذي كان يعيد الخلفية البيضاء.

## v8.9 — 2026-12-16
- زر «⟳ تحديث» بارز (برتقالي متوهج) يظهر في كل الصفحات: لوحة التشغيل، المستكشف، المعرض، التقارير، البلاغات، المهام، نقل الأجهزة.
  - يحدّث القاعات والأجهزة والبلاغات والمهام وطلبات النقل معاً دون إعادة تحميل الصفحة، ويحافظ على الفلاتر وموضع التمرير، ويعرض «آخر تحديث hh:mm:ss».
- خيار «تلقائي كل دقيقة»: يُحفظ في المتصفح، ويُبرز الزر بنبض عند تفعيله.
  - لا يقاطع العمل: يتخطى الدورة إذا كانت نافذة مفتوحة، أو أثناء الكتابة في حقل، أو إذا كان التبويب في الخلفية.
- خدمة خادم جديدة listRoomsSvc للتحديث (لا تُسجّل سطر دخول في AccessLog كل دقيقة).

## v8.8 — 2026-12-16
- تعليق أسفل كل صورة أو فيديو:
  - في نموذج البلاغ/المهمة: خانة «تعليق على الصورة/الفيديو (اختياري)» لكل ملف قبل الإرسال.
  - في نافذة البلاغ: يظهر التعليق أسفل المرفق، مع زر «✏ إضافة تعليق / تعديل التعليق» لصاحب المرفق أو للمدير.
  - يُحفظ التعليق أيضاً في وصف الملف داخل Drive، ويُسجَّل في سجل المتابعة.
- كل مرفق يوضح من قام برفعه «⬆ رفعها: البريد الكامل» مع تاريخ ووقت الرفع.

## v8.7 — 2026-12-16
- رفع صور وفيديو عند تقديم بلاغ جديد (وعند إنشاء مهمة):
  - خانة «📎 صور / فيديو (اختياري)» في النموذج: اختيار عدة ملفات، معاينة مصغّرة، وحذف أي ملف قبل الإرسال.
  - حتى 25 ميجابايت للملف و10 ملفات في النموذج (15 كحد أقصى للبلاغ)؛ الصور تُصغَّر تلقائياً إلى 1920 بكسل JPEG قبل الرفع.
  - يُحفظ البلاغ أولاً ثم تُرفع المرفقات واحداً واحداً مع عدّاد «جارٍ رفع المرفقات 1/3…».
- الملفات في مجلد Drive خاص «Digital Rooms Platform — Ticket attachments»، مشاركة للعرض لحسابات الجامعة فقط، وعمود جديد Attachments في ورقة Tickets (يُضاف تلقائياً).
- نافذة البلاغ/المهمة: قسم «📎 المرفقات» بصور مصغّرة وبطاقات فيديو تفتح في Drive، وزر «➕ إضافة صور / فيديو» لاحقاً، وحذف المرفق لصاحبه أو للمدير. كل رفع وحذف يُسجَّل في سجل المتابعة.
- قائمة البلاغات والمهام: علامة 📎 بعدد المرفقات بجانب العنوان.

## v8.6 — 2026-12-15
- إصلاح: شعار Zone Connect أعلى تقارير الخدمة وتقارير المهام، وشعار ITOC في تذييلها، أصبحا مضمّنين داخل الصفحة (data URI) بدل تحميلهما من GitHub Pages، فيظهران دائماً في العرض والطباعة وحفظ PDF.

## v8.5 — 2026-12-15
- التوقيع الإلكتروني المشفّر على تقرير المهمة، بالآلية نفسها لتقرير الخدمة (AES-256-GCM + PIN، صورة التوقيع في خزنة Drive الخاصة، بصمة تحقق تكشف أي تعديل بعد التوقيع).
  - أربع خانات: المنفّذ (المسند إليه) · منشئ المهمة · مدير DSSC · مدير العمليات (نفس الموقّعَين المحددين في لوحة الصلاحيات).
  - التوقيع متاح بعد «تم الإنجاز» فقط، وكل خانة لصاحبها فقط.
  - الختم الرقمي وصورة التوقيع يظهران في تقرير المهمة (منفرداً أو مجمّعاً)، وعمود «التوقيعات» في تبويب تقارير تنفيذ المهام.
- البريد:
  - عند «تم الإنجاز»: طلب توقيع لكل من لم يوقّع.
  - تذكير تلقائي كل 24 ساعة لمن لم يوقّع فقط (3 تذكيرات كحد أقصى)، ويتوقف عند اكتمال التوقيعات.
  - زر «📧 تذكير بالتوقيع (عدد الخانات المتبقية)» داخل قسم التوقيعات — للمحرر والمدير فقط — يعمل للبلاغات والمهام.
  - إعادة فتح المهمة تصفّر عدّاد تذكيرات التوقيع.
- تقرير المهمة يحمل ترويسة Zone Connect أعلى الصفحة مثل تقرير الخدمة.
- منشئ المهمة والموقّعون المحددون يرون المهمة ليتمكنوا من التوقيع.

## v8.4 — 2026-12-15
- تقرير تنفيذ المهمة (Task Report) على نمط تقرير الخدمة: صفحة A4 واحدة قابلة للتعديل والطباعة/PDF، بشعاري الجامعة والإدارة في الأعلى وشعار ITOC في التذييل.
  - الأقسام: بيانات المهمة · وصف المهمة والأولوية · التنفيذ (المسند إليه، الحالة، الساعات، الإجراءات المتخذة من سجل المتابعة مع الخط المائل) · الإنجاز والاعتماد (المنفّذ، منشئ المهمة، مدير DSSC، مدير العمليات).
  - زر «📄 تقرير المهمة (Task Report)» في نافذة كل مهمة.
- تبويب «📄 تقارير تنفيذ المهام» في صفحة المهام: فترة زمنية (من/إلى، حسب تاريخ المهمة أو تاريخ الإنجاز، اختصارات الفترات)، فلتر الحالة، وطباعة/حفظ الكل PDF دفعة واحدة.

## v8.3 — 2026-12-13
- نافذة طلب نقل الأجهزة: خانة «ملاحظة» أصبحت قبل زر «💾 تحديث وحفظ»، والزر يحفظ الحالة والإسناد والملاحظة معاً (أو الملاحظة وحدها). حُذف زر «إضافة ملاحظة» المنفصل، وأصبحت الأزرار في صف واحد: تحديث وحفظ · إلغاء الطلب · تم النقل.
- إصلاح: الأزرار الثانوية داخل النوافذ (مثل «إلغاء الطلب») كانت بيضاء على خلفية بيضاء فلا تظهر؛ أصبحت بإطار وخط بنفسجي.

## v8.2 — 2026-12-13
- صفحة التقارير: حذف صف البطاقات المكرّر (القاعات، السعة، مجهّزة، بلا أجهزة، نسبة التجهيز، إجمالي الأجهزة).
- بطاقة جديدة «إجمالي الأجهزة» ضمن البطاقات أعلى الصفحة (عدد الأجهزة، وعدد القاعات التي بها أجهزة، ومتوسطها لكل قاعة)؛ الضغط عليها يعرض القاعات التي بها أجهزة. البطاقات السبع في صف واحد.

## v8.1 — 2026-12-13
- نافذة البلاغ/المهمة: خانة «ملاحظة / وصف الحل» أصبحت قبل زر «💾 تحديث وحفظ»، والزر يحفظ الحالة والإسناد والملاحظة معاً بضغطة واحدة (أو الملاحظة وحدها). حُذف زر «إضافة ملاحظة» المنفصل، وبقي «✓ تم الإصلاح وإغلاق البلاغ» بجانب زر الحفظ.

## v8.0 — 2026-12-13
- أرقام تبويبات الفئات (الكل، قاعات المحاضرات، قاعات الاجتماعات…) أصبحت تتبع باقي الفلاتر (المبنى، الدور، الحالة، الجهاز، البحث)، فتطابق دائماً عدد القاعات المعروض. مثال: Part 1 + قاعات الاجتماعات ← التبويب والعداد كلاهما 3.

## v7.9 — 2026-12-13
- قائمة صغيرة «كل الأدوار» بجانب «كل المباني» (الأرضي، الأول، الثاني، الثالث، غير محدد)؛ تعمل في كل الصفحات، تظهر بالبنفسجي عند اختيارها، وتُلغى مع «إلغاء كل الفلاتر». تضييق القوائم قليلاً لتبقى كل الفلاتر في سطر واحد.
- قائمة «كل المباني» أصبحت تعمل في مستكشف المباني أيضاً، فيتطابق عدد القاعات دائماً.

## v7.8 — 2026-12-13
- مستكشف المباني: حذف صفّي تبويبات المباني والأدوار لتخفيف ازدحام الصفحة. اختيار المبنى من قائمة «كل المباني»؛ وبدونها تُعرض كل المباني التي فيها قاعات مطابقة للفلاتر واحداً تلو الآخر، فيتطابق عدد القاعات أعلى الصفحة مع المعروض. يظهر دور كل قاعة على بطاقتها.

## v7.7 — 2026-12-13
- بطاقات المؤشرات في مركز البلاغات والمهام ونقل الأجهزة أصغر حجماً وفي صف واحد (8 بطاقات للبلاغات والمهام، 6 لنقل الأجهزة)؛ وتعود لعدة صفوف تلقائياً على الشاشات الصغيرة.

## v7.6 — 2026-12-10
- صفحة «نقل الأجهزة» (ملف جديد apps-script/Transfers.gs، تبويب Transfers، أرقام N-0001): طلب نقل جهاز أو أكثر من قاعة إلى أخرى مع السبب والإسناد؛ الحالات جديد ← قيد التنفيذ ← تم النقل (أو ملغى). عند «تم النقل» تُحذف الأجهزة من القاعة المصدر وتُضاف للقاعة الوجهة في خطوة واحدة مع مواصفاتها وصورها وملفاتها وبيانات دخولها المحفوظة، فتتحدث محتويات القاعتين فوراً. زر «⇄ نقل جهاز» في تفاصيل كل قاعة.
- صفحة «المهام» (أرقام M-0001): نفس محرك البلاغات — إنشاء مهمة وإسنادها، الحالات، الملاحظات، الإنجاز وإعادة الفتح، سجل المتابعة، التقارير والتصدير والتذكير؛ القاعة اختيارية، وبريد تلقائي للمسند إليه عند الإسناد. المسند إليه يتابع مهمته وينجزها حتى لو كان دوره «مطّلع».
- زر «📧 تذكير» للمحرّر والمدير فقط (لم يعد متاحاً للفني)، والخادم يرفضه من غيرهما؛ تذكير المهمة يذهب للمسند إليه.
- ترجمة الصفحات الجديدة للإنجليزية ودعمها في الوضع الداكن.

## v7.5 — 2026-12-09
- رسائل البريد: تصميم بالجداول يعمل في Outlook (الشريط الملوّن والزر لا يختفيان)، شعار الجامعة والإدارة أعلى الرسالة وشعار ITOC أسفلها (مضمّنة داخل الرسالة)، ورابط «فتح البلاغ» يفتح البلاغ نفسه مباشرة.
- المنصة تفتح البلاغ تلقائياً عند الدخول بالرابط …/exec?ticket=T-0002.

## v7.4 — 2026-12-09
- زر «📧 تذكير» لكل بلاغ (في القائمة وفي تفاصيل البلاغ) يرسل بريد تذكير إلى av@sr.edu.sa، مع رقم أحمر صغير يبيّن عدد مرات التذكير؛ كل تذكير مرقّم ومسجّل في سجل المتابعة. متاح للمحرّر والفني والمدير.

## v7.3 — 2026-12-09
- إشعارات البريد للبلاغات (ملف جديد apps-script/Notify.gs):
  - فتح بلاغ ← من فتح البلاغ + av@ + m.omar@ + m.elmahdy@ (فوراً).
  - «تم الإصلاح» ← طلب توقيع تقرير الخدمة لموقّعي الخانات الأربع.
  - تذكير بعد 24 ساعة ← av@ + m.omar@ + m.elmahdy@: للبلاغ الذي لم يُصلح، وللتقرير الذي لم تكتمل توقيعاته.
  - تصعيد بعد 48 ساعة دون إصلاح ← nabounar@ + m.elmahdy@، مع إشعار av@ بأنه تم التصعيد، وتسجيل التصعيد في سجل المتابعة.
  - كل إشعار يُرسل مرة واحدة لكل بلاغ (عمود Notified)؛ وفشل البريد لا يوقف حفظ البلاغ.
- صلاحيات جديدة في appsscript.json: إرسال البريد والمشغّلات الزمنية — تتطلب تشغيل setupTicketNotifications() مرة واحدة من محرر Apps Script.

## v7.2 — 2026-12-07
- إضافة كل أعضاء ITOC Team Directory v1.0 الذين لديهم بريد بدور «محرّر» (لمرة واحدة، عند أول دخول أو فتح لوحة الصلاحيات)؛ من لديه دور مسبقاً يحتفظ به، وحساب المالك لا يتغيّر. سراج غير مضاف لعدم وجود بريد.

## v7.1 — 2026-12-07
- موقّع خانة SRU DSSC Manager أصبح m.omar@sr.edu.sa (بدل m.saleh@sr.edu.sa): القيمة الافتراضية في Sign.gs، وتحديث تلقائي لمرة واحدة للإعداد المحفوظ.

## v7.0 — 2026-12-07
- تقرير الخدمة: صورة التوقيع أكبر (44px) بعد قصّ الفراغ الأبيض حولها تلقائياً عند عرض التقرير — يعمل على التوقيعات المسجّلة سابقاً دون إعادة تسجيلها.
- التوقيعات الجديدة تُقصّ تلقائياً قبل التشفير والحفظ.

## v6.9 — 2026-12-07
- تقرير الخدمة: الحفاظ على إطار المقاطع (Border) كاملاً عند الطباعة — ارتفاع الصفحة 270mm بهامش 10mm بحيث لا يُقص الإطار السفلي أو الجانبي حتى مع هوامش المتصفح الأكبر، وطباعة ألوان خلفيات العناوين دائماً.

## v6.8 — 2026-12-07
- تقرير الخدمة: خط مائل يشطب الأسطر الفارغة في Initial Action، يبدأ تحت آخر سطر مكتوب ويمتد بعرض الخانة حتى نهايتها، ويتحرك تلقائياً عند الكتابة أو الحذف (ويختفي إن امتلأت الخانة).

## v6.7 — 2026-12-07
- تقرير الخدمة بحجم A4 كامل دائماً: الصفحة بارتفاع ثابت، وخانة Initial Action تتمدد بأسطر فارغة لتملأ المساحة المتبقية؛ وكذلك كل صفحة في الطباعة المجمّعة.

## v6.6 — 2026-12-07
- English version: «English / العربية» button in the header. The whole interface switches to English and left-to-right — pages, filters, tables, tickets center, forms, messages, confirmations and printed reports. User-entered data (room names, ticket text) stays as typed. Dictionary of ~480 phrases (I18N_EN in Script.html).
- Dark mode: 🌙 / ☀ button in the header; dark surfaces for every page, table, card, form and dialog; logos and the signature pad stay on white. Language and theme are remembered per browser.
- النسخة الإنجليزية والوضع الداكن، مع حفظ الاختيار لكل متصفح.

## v6.5 — 2026-12-07
- تقرير الخدمة: صورة التوقيع أصغر، وختم «Digitally signed» بجانبها في نفس السطر بدل أسفلها.

## v6.4 — 2026-12-07
- تقرير الخدمة: شعار ITOC — IT Operations Center في تذييل الصفحة (assets/logos/itoc-footer.png) بجانب نص المنصة.

## v6.3 — 2026-12-07
- تقرير الخدمة في صفحة A4 واحدة: هوامش وخط أصغر، تقليص الفراغات، ترويسة أقصر، خانات Explanation و Initial Action بحجم محتواها، وتاريخ/وقت الإغلاق في سطر واحد.
- Initial Action لا يتضمن إدخالات التوقيع والإسناد التلقائي (تظهر في خانات التوقيع).

## v6.2 — 2026-12-07
- إصلاح جذري: تواريخ البلاغات كانت «تنزاح» عدة ساعات مع كل حفظ (الـ Sheet يحوّل النص إلى تاريخ بتوقيت مختلف عن توقيت السكربت)، فكانت التواقيع تظهر «تغيّرت بيانات البلاغ بعد التوقيع» فور التوقيع. أصبح كل صف بلاغ يُكتب نصاً (@) ويُقرأ بتوقيت الـ Sheet نفسه.
- إصلاح لمرة واحدة: استعادة تاريخ الإنشاء والإصلاح وآخر تحديث لكل بلاغ من سجل المتابعة (الذي احتفظ بالأوقات الصحيحة).
- زر «إلغاء التوقيع» أوضح داخل الخانة الموقّعة.

## v6.1 — 2026-12-07
- كل بلاغ جديد يُسند تلقائياً إلى av@sr.edu.sa (TICKET_DEFAULT_ASSIGNEE)، مع تسجيل ذلك في سجل المتابعة؛ والبلاغات الحالية غير المسندة أُسندت مرة واحدة تلقائياً.
- زر «مركز البلاغات» في شريط الصفحات بخط أكبر وخلفية برتقالية مميزة بنفس لون مركز البلاغات.

## v6.0 — 2026-12-07
- الرقم السري للتوقيع يُكتب في نافذة خاصة بحقل مخفي (نقاط بدل الحروف) مع زر 👁 للإظهار عند الحاجة، بدل نافذة المتصفح التي كانت تُظهر الرقم أثناء الكتابة؛ واختيار التوقيع (إن وُجد أكثر من واحد) في نفس النافذة.
- إصلاح: تواريخ البلاغات كانت تظهر بصيغة «Mon Dec 07 2026 … GMT+0300» لأن الـ Sheet يحوّلها إلى تاريخ؛ أصبحت تُعرض yyyy-MM-dd HH:mm:ss، فتُحسب مدة الإصلاح وفلاتر الفترات بشكل صحيح.

## v5.9 — 2026-12-07
- لوحة الصلاحيات: قسم «✍ موقّعو تقرير الخدمة» يحدد فيه المدير موقّع كل خانة (بريد @sr.edu.sa أو «من فتح البلاغ») دون تعديل الكود؛ يُحفظ في خصائص السكربت RDT_SIGNERS، ويُسجَّل كل تغيير في AccessLog و SigningLog.
- القيم في Sign.gs (SG_FIXED) أصبحت قيماً افتراضية فقط.

## v5.8 — 2026-12-07
- موقّع محدد لكل خانة (SG_FIXED في Sign.gs):
  - Zone Connect Technical Support ← av@sr.edu.sa
  - SRU Technical Support ← حساب من فتح البلاغ
  - SRU DSSC Manager ← m.saleh@sr.edu.sa
  - SRU Operation Manager ← m.elmahdy@sr.edu.sa
- الخادم يرفض توقيع أي حساب في خانة غير مخصّصة له؛ وكل خانة تعرض بريد من ينتظر توقيعه.
- الموقّعون الثابتون يرون كل البلاغات (للاطلاع والتوقيع فقط) حتى لو كان دورهم «مطّلع».

## v5.7 — 2026-12-07
- أربع خانات توقيع لكل تقرير خدمة: Zone Connect Technical Support · SRU Technical Support · SRU DSSC Manager · SRU Operation Manager (يوقّعها المحرّر/الفني/المدير).
- تقرير الخدمة: قسم Client Approval بأربع خانات (الاسم + التوقيع) في شبكة 2×2؛ عمود التوقيعات يعرض n/4.
- توقيعات v5.6 تُقرأ تلقائياً: Technical Support ← SRU Technical Support، Authorized Personnel ← SRU Operation Manager.

## v5.6 — 2026-12-07
- التوقيع الإلكتروني على تقارير الخدمة — نفس آلية منصة SOP (سجل توقيعات خاص بالمنصة):
  - زر «✍ توقيعي الإلكتروني»: تسجيل التوقيع (رسم أو رفع صورة) مع الاسم والمسمّى، مشفّر داخل المتصفح AES-256-GCM برقم سري (PBKDF2-SHA256 × 310,000) لا يصل للخادم؛ معاينة، تغيير الرقم السري، حذف؛ قفل 15 دقيقة بعد 5 محاولات خاطئة.
  - خانتا توقيع لكل بلاغ بعد «تم الإصلاح»: «الدعم الفني» (محرّر/فني/مدير) و«المخوّل بالاعتماد» (المبلّغ أو أي مستخدم يرى البلاغ).
  - كل توقيع يحفظ بصمة SHA-256 لبيانات البلاغ؛ إن تغيّرت لاحقاً يظهر «⚠ تغيّرت بيانات البلاغ بعد التوقيع».
  - تقرير الخدمة يطبع صورة التوقيع وختم «Digitally signed» مع الاسم والوقت ورمز التحقق، ويملأ الاسمين تلقائياً؛ يعمل في التقرير الفردي والطباعة المجمّعة.
  - صور التوقيع في مجلد Drive خاص، وتُسلَّم فقط لمن يحق له رؤية البلاغ. سجل كامل في تبويب SigningLog.
- ملف جديد apps-script/Sign.gs، وأعمدة/تبويبات جديدة: Tickets.Signatures، Signers، SigningLog.

## v5.5 — 2026-12-07
- مركز البلاغات: زر «✕ إلغاء كل الفلاتر (العدد)» يظهر عند تفعيل أي فلتر (البحث، نوع البحث، تبويب الحالة/البطاقة، فترة وفلاتر تقارير الخدمة) ويُعيدها للوضع الافتراضي.

## v5.4 — 2026-12-07
- تبويب «📄 تقارير الخدمة» في مركز البلاغات: استعراض تقارير الخدمة لكل البلاغات، فلترة بفترة (من/إلى) حسب تاريخ البلاغ أو تاريخ الإصلاح، وحسب الحالة، مع اختصارات (هذا الشهر، آخر 7/30 يوماً، هذه السنة).
- «طباعة / حفظ الكل PDF»: كل تقارير الفترة في مستند واحد، كل تقرير في صفحة A4 مستقلة، وقابلة للتعديل قبل الطباعة.

## v5.3 — 2026-12-07
- تقرير الخدمة: ترويسة Zone Connect Co. أعلى التقرير كما في النموذج الأصلي (assets/logos/zone-header.png).

## v5.2 — 2026-12-07
- زر «📄 تقرير الخدمة (Service Report)» في تفاصيل كل بلاغ: تقرير بتخطيط نموذج Service Report (Client Information · Problem Description · AV Engineer · Client Approval) تُملأ بياناته تلقائياً من البلاغ والقاعة وسجل المتابعة، وكل حقل وخانة اختيار قابلة للتعديل، ثم طباعة أو حفظ PDF بمقاس A4.

## v5.1 — 2026-12-06
- بحث مركز البلاغات بنفس أسلوب صفحة القاعات: قائمة نوع البحث «بحث في الكل» · «اسم أو رقم القاعة» · «جهاز»، مع تلميح يتغيّر حسب الاختيار.

## v5.0 — 2026-12-06
- خانة بحث خاصة داخل «مركز البلاغات»: برقم البلاغ، القاعة، الجهاز، العنوان، التفاصيل، المبلّغ، الفني أو نوع المشكلة؛ تُطبَّق على القائمة والبطاقات والتقارير والتصدير، مع عدد النتائج.

## v4.9 — 2026-12-06
- صفحة البلاغات: إخفاء بطاقات مؤشرات القاعات ولوحة الفلاتر (التصنيفات، البحث، القوائم، إضافة قاعة) وترتيب القاعات؛ تعود تلقائياً عند الانتقال لأي صفحة أخرى.

## v4.8 — 2026-12-06
- بطاقات مؤشرات البلاغات قابلة للنقر: كل بطاقة تعرض بلاغاتها في القائمة (الإجمالي، كل حالة، العاجل المفتوح، والبلاغات التي تم إصلاحها لمتوسط المدة)، مع إبراز البطاقة المختارة.

## v4.7 — 2026-12-06
- حالات البلاغ: جديد · قيد المعالجة · تحت الاختبار · معلّق · تم الإصلاح.
- «تم الإصلاح» هي الحالة النهائية: تُختار من القائمة مع «تحديث وحفظ» أو بزر «✓ تم الإصلاح وإغلاق البلاغ»، وتشترط كتابة وصف الحل.
- البلاغات القديمة بحالة «مغلق» تُعامل كـ «تم الإصلاح» تلقائياً.
- بطاقة جديدة «تحت الاختبار» وتبويب حالة لها؛ التقارير تعرض «تم الإصلاح» و«نسبة الإصلاح».

## v4.6 — 2026-12-06
- نموذج البلاغ: حقل «مقدّم البلاغ» يُملأ تلقائياً ببريد المستخدم الحالي (للقراءة فقط؛ الخادم يسجّل الحساب الفعلي ولا يقبل غيره).
- إصلاح: حقل القاعة لم يعد يظهر أخضر قبل اختيار قاعة.

## v4.5 — 2026-12-06
- تفاصيل البلاغ: زر واحد «💾 تحديث وحفظ» يحفظ تغيير الحالة والإسناد معاً، ويأتي قبل قسم «ملاحظة / وصف الحل» وزرّي إضافة ملاحظة وإغلاق البلاغ.

## v4.4 — 2026-12-06
- صفحة البلاغات بهوية لونية مميزة (برتقالي دافئ): خلفية متدرجة بإطار، شريط عنوان «مركز البلاغات»، وتلوين البطاقات وتبويبات الحالة بنفس الطابع.

## v4.3 — 2026-12-06
- نموذج البلاغ: اختيار القاعة بالبحث — اكتب رقم القاعة أو اسمها أو المبنى فتظهر النتائج فوراً؛ اختيار بالنقر أو بالأسهم و Enter، ثم تُحمَّل أجهزة القاعة تلقائياً. لا يُرسل البلاغ إلا بعد اختيار قاعة من النتائج.

## v4.2 — 2026-12-06
- صفحة «البلاغات» الخامسة: تقديم بلاغ (قاعة، جهاز، نوع المشكلة، أولوية، عنوان، تفاصيل) برقم تلقائي T-0001.
- المتابعة: تغيير الحالة (جديد / قيد المعالجة / معلّق)، الإسناد لفني @sr.edu.sa، ملاحظات، إغلاق بوصف الحل، إعادة فتح؛ سجل متابعة كامل لكل بلاغ.
- الصلاحيات (على الخادم): أي مستخدم يقدّم بلاغاً ويتابع بلاغاته ويضيف ملاحظة؛ المحرّر والفني والمدير يرون كل البلاغات ويديرونها ويغلقونها.
- تقارير البلاغات: حسب الحالة، المبنى، القاعات الأكثر بلاغات، نوع المشكلة، الأولوية، أداء الفنيين (نسبة الإغلاق ومتوسط المدة)، السجل الكامل — مع CSV وطباعة/PDF.
- زر «⚠ إبلاغ عن عطل» في تفاصيل كل قاعة، وعدّاد أحمر للبلاغات المفتوحة على زر الصفحة.
- تبويب جديد Tickets في الـ Sheet، وكل إجراء يُسجَّل في AccessLog.

## v4.1 — 2026-12-06
- إصلاح: بطاقة «إجمالي القاعات» كانت تعدّ كل كتابة مختلفة لعمود المبنى مبنىً مستقلاً (مثل Part 4 - Female و Part 4 - Male) فتُظهر 8؛ أصبحت تعدّ المباني الرئيسية (Part 1–5 و Conference Hall) = 6، مطابقة لمستكشف المباني.

## v4.0 — 2026-12-03
- تكبير عدد النتائج (مثل «22 قاعة»): خط 18px عريض أبيض داخل شارة بنفسجية غامقة.

## v3.9 — 2026-12-03
- خيار نوع البحث بجانب خانة البحث: «بحث في الكل» · «اسم أو رقم القاعة» · «جهاز» (الاسم، الموديل، IP، MAC)، مع تلميح يتغيّر حسب الاختيار.

## v3.8 — 2026-12-03
- لوحة فلاتر موحّدة بلون بنفسجي أغمق تشمل تبويبات التصنيف وشريط البحث والقوائم، وكذلك تبويبات المباني والأدوار في مستكشف المباني.
- أي فلتر مُختار (تبويب أو قائمة أو بحث) يظهر بلون بنفسجي غامق بنص أبيض.

## v3.7 — 2026-12-03
- خلفية مميزة لشريط الفلاتر: لوحة بتدرّج بنفسجي→أزرق فاتح بإطار وظل خفيف لفصلها عن باقي الصفحة.

## v3.6 — 2026-12-03
- زر أحمر واضح «✕ إلغاء كل الفلاتر (العدد)» يظهر عند تفعيل أي فلتر، ويُعيد البحث والمبنى والفئة والحالة ونوع الجهاز والتصنيف وبطاقة KPI والدور إلى الوضع الافتراضي.
- ضبط عرض قائمة «كل الأجهزة».

## v3.5 — 2026-12-03
- التقارير أصبحت صفحة مستقلة رابعة بجانب لوحة التشغيل ومستكشف المباني والمعرض البصري (بدل النافذة المنبثقة).
- بطاقات مؤشرات أعلى الصفحة: القاعات، السعة، المجهّزة، بلا أجهزة، نسبة التجهيز، إجمالي الأجهزة.
- تبويبات للتقارير الخمسة مع التصدير والطباعة.

## v3.4 — 2026-12-03
- فلتر نوع الجهاز لا يميّز بين الحروف الكبيرة والصغيرة: «Bodypack tranmitter» و«Bodypack Tranmitter» نوع واحد، ويُعرض بالكتابة الأكثر استخداماً.

## v3.3 — 2026-12-03
- فلتر «نوع الجهاز» بجانب الفلاتر: يُملأ تلقائياً من أسماء الأجهزة المسجّلة مع عدد القاعات لكل نوع، وخيار «بلا أجهزة»؛ يعمل في العروض الثلاثة وفي التقارير عند تطبيق الفلاتر.

## v3.2 — 2026-12-03
- زر «التقارير» في الترويسة: ملخص حسب المبنى، ملخص حسب التصنيف، القاعات بلا أجهزة، جرد الأجهزة (دون كلمات المرور)، قائمة القاعات الكاملة.
- خيار تطبيق الفلاتر الحالية، وتصدير CSV يفتح في Excel، وطباعة/PDF بشعارات المنصة.

## v3.1 — 2026-11-29
- شارة «✓ مجهّزة · العدد» أو «! بلا أجهزة» في زاوية صورة كل بطاقة في المعرض البصري.

## v3.0 — 2026-11-29
- علامة ✓ خضراء على كل قاعة بها أجهزة مسجّلة، وعلامة ! صفراء على القاعات بلا أجهزة — في العروض الثلاثة، مع إضافتها إلى مفتاح الألوان.

## [2.9] — 2026-11-29
**العربية — لوحة الصلاحيات (Admin Panel)**
- أدوار بصلاحيات مختلفة لكل مستخدم: **مطّلع** (افتراضي لكل @sr.edu.sa — عرض فقط) · **محرّر** (إضافة/تعديل القاعات ورفع الصور والملفات) · **فنّي** (محرّر + بيانات دخول الأجهزة) · **مدير** (كل الصلاحيات + إدارة المستخدمين).
- لوحة «الصلاحيات» للمدير: إضافة مستخدم بالبريد الجامعي، تغيير الدور مباشرة من القائمة، ملاحظة لكل مستخدم، وحذفه (يعود «مطّلع»).
- الأدوار محفوظة في تبويب `Users`؛ نُقلت قائمة المشرفين السابقة تلقائياً (`m.elmahdy@sr.edu.sa` و `av@sr.edu.sa` = مدير). حساب المالك مقفل لا يُعدَّل ولا يُحذف.
- التحقق من الصلاحية على الخادم في كل عملية: المحرّر لا يستطيع رؤية بيانات الدخول أو تغييرها حتى لو أرسلها، ولا ترقية نفسه. يُقبل بريد @sr.edu.sa فقط.
- كل تغيير في الأدوار يُسجَّل في `AccessLog` (`SetRole` / `RemoveUser`)، وكذلك محاولات عرض كلمات المرور المرفوضة (`RevealCredDenied`).
- يظهر دور المستخدم الحالي في الترويسة.

**English — Admin Panel & roles**
- Per-user roles: **Viewer** (default for every @sr.edu.sa, read-only) · **Editor** (add/edit rooms, upload photos/files) · **Technician** (Editor + device credentials) · **Admin** (everything + manage users).
- Admin Panel: add a user by university email, change role inline, add a note, remove (back to Viewer).
- Roles stored in a `Users` tab; previous admin list migrated automatically (`m.elmahdy@sr.edu.sa`, `av@sr.edu.sa` = Admin). The owner account is locked.
- Server-side checks on every call: Editors cannot read or change credentials even if sent, and cannot promote themselves; only @sr.edu.sa accepted.
- Role changes logged to `AccessLog` (`SetRole` / `RemoveUser`), and so are denied password reveals (`RevealCredDenied`).
- The current user's role is shown in the header.

## [2.8] — 2026-11-29
- **العربية:** بطاقات المؤشرات أصبحت قابلة للضغط: كل بطاقة تعرض قاعاتها (النشطة، غير النشطة، بأجهزة، بصور)، و«السعة الإجمالية» ترتّب حسب السعة، و«إجمالي القاعات» يلغي التصفية. شريط يوضح التصفية الحالية مع زر إلغاء، والضغط مرة ثانية يلغيها. تعمل في الطرق الثلاث.
- **English:** KPI cards are now clickable: each shows its rooms (active, inactive, with devices, with photos); "Total capacity" sorts by capacity; "Total rooms" clears the filter. A banner shows the active filter with a clear button; clicking a card again clears it. Works in all three views.

## [2.7] — 2026-11-29
- **العربية:** إضافة `av@sr.edu.sa` مشرفاً (إضافة القاعات وتعديلها، رفع الصور والملفات، وعرض بيانات دخول الأجهزة مع تسجيل كل عرض).
- **English:** Added `av@sr.edu.sa` as an admin (add/edit rooms, upload photos and files, view device credentials, each reveal logged).

## [2.6] — 2026-11-29
**العربية — بيانات الدخول للأجهزة، صور متعددة، وملفات PDF**
- حقول جديدة لكل جهاز: **MAC Address · User Name · Password**.
- **حماية بيانات الدخول:** تُحفظ في تبويب مستقل `DeviceCredentials` ولا تُكتب في عمود الأجهزة. لا تصل لغير المشرفين إطلاقاً؛ المشرف يرى اسم المستخدم، وكلمة المرور مخفية تُعرض بزر «إظهار» عند الطلب فقط، ويُسجَّل كل عرض في `AccessLog` (`RevealCred`). ترك كلمة المرور فارغة عند التعديل يُبقي المحفوظة، وحذف الجهاز يحذف بياناته.
- **صور متعددة:** رفع أكثر من صورة دفعة واحدة للقاعة ولكل جهاز.
- **ملفات PDF لكل جهاز** (كتيبات، مواصفات): تُرفع إلى Drive بمشاركة داخل نطاق الجامعة فقط؛ تُرفض الأنواع الأخرى، والحد 10 ميجابايت للملف.
- صفحة تفاصيل القاعة تعرض لكل جهاز: MAC، صوره، روابط ملفاته، وبيانات الدخول للمشرفين.
- معرّف فريد لكل جهاز (`did`) يربطه ببيانات دخوله.

**English — device credentials, multiple photos, PDF files**
- New per-device fields: **MAC Address · User Name · Password**.
- **Credentials protected:** stored in a separate `DeviceCredentials` tab, never in the Devices column; never sent to non-admins. Admins see the user name; the password stays masked and is fetched on demand with "Show", each reveal logged to `AccessLog` (`RevealCred`). An empty password on edit keeps the stored one; deleting a device deletes its credentials.
- **Multiple photos** per room and per device in one upload.
- **PDF files per device** stored in Drive and shared within the university domain only; other types rejected; 10 MB limit per file.
- Room detail shows each device's MAC, photos, file links, and credentials for admins.
- Unique device id (`did`) links each device to its credentials.

## [2.5] — 2026-11-19
**العربية**
- تغيير اسم المنصة إلى **«منصة القاعات الرقمية»** (Digital Rooms Platform) في عنوان الصفحة والترويسة وشاشة الدخول والتذييل وصفحة GitHub وREADME.
- زر بطاقات المعرض أصبح «عرض تفاصيل القاعة».
- قيمة `Platform` في `AccessLog` بقيت `Rooms Digital Twin` للحفاظ على تجميع السجلات في ITOC Access Monitor.

**English**
- Platform renamed to **"منصة القاعات الرقمية" (Digital Rooms Platform)** across title, header, sign-in screen, footer, GitHub page and README.
- Gallery card button now reads "عرض تفاصيل القاعة".
- The `Platform` value written to `AccessLog` stays `Rooms Digital Twin` so ITOC Access Monitor history stays grouped.

## [2.4] — 2026-11-19
**العربية — قائمة المباني الرئيسية**
- قائمة «المباني» في شريط الفلاتر أصبحت المباني الرئيسية فقط بالترتيب: **Part 1 · Part 2 · Part 3 · Part 4 · Part 5 · Conference Hall** بدل الأسماء الخام (مثل `Part 4 - Female` / `Part 4 - Male`). اختيار «Part 4» يعرض قاعاته الـ 30 كلها (طالبات وطلاب).
- اعتماد **Part 5** ضمن المباني الرئيسية (21 قاعة).
- مزامنة بين القائمة وتبويبات مستكشف المباني في الاتجاهين، والقائمة مفعّلة في الطرق الثلاث.
- خانة «المبنى» في نموذج الإضافة/التعديل أصبحت قائمة منسدلة بالمباني الستة، مع الحفاظ على القيمة القديمة للقاعات المسجّلة (مثل `Part 4 - Female`) دون تغيير البيانات.

**English — main-building list**
- The "Buildings" filter now lists only the main buildings, in order: **Part 1 · Part 2 · Part 3 · Part 4 · Part 5 · Conference Hall**, instead of raw names (e.g. `Part 4 - Female` / `Part 4 - Male`). Choosing "Part 4" shows all 30 of its rooms.
- **Part 5** confirmed as a main building (21 rooms).
- Two-way sync between the dropdown and the Building Explorer tabs; the dropdown works in all three views.
- The "Building" field in the add/edit form is now a dropdown of the six buildings; existing rooms keep their stored value (e.g. `Part 4 - Female`) unchanged.

## [2.3] — 2026-11-19
**العربية — تعيين الأدوار تلقائياً من رقم القاعة**
- قاعدة الدور حسب أول رقم في رقم القاعة: **1 = الأرضي · 2 = الأول · 3 = الثاني · 4 = الثالث** (مثال: `(3254)` ← الثاني).
- تحديث لمرة واحدة يُطبَّق تلقائياً عند أول دخول للمشرف بعد النشر: يُعيَّن الدور لـ **118 قاعة من 124** (18 أرضي · 45 أول · 48 ثاني · 7 ثالث)، ويُكتب عمود الدور في عملية واحدة، ويُسجَّل في تبويب `_Meta` وفي `AccessLog`، ولا يُعاد تشغيله.
- طُبّقت القاعدة على جميع القاعات المرقّمة كما طُلب، بما فيها `SPSS Lab (1110)` (كانت «الأول» ← «الأرضي»).
- 6 قاعات بلا رقم في اسمها تبقى «غير محدد»: Library Meeting Room، Conference Hall، Auditorium (Female)، Auditorium (Male)، Multi-Purpose Hall 1 و 2.
- القاعات الجديدة: يُقترح الدور تلقائياً أثناء كتابة اسم القاعة في النموذج، ويُشتق عند الحفظ إن لم يُختر دور.
- دالة يدوية `applyFloorRuleNow()` لإعادة تطبيق القاعدة من محرر Apps Script عند الحاجة.
- اختُبر الكود الخادمي على نسخة من بيانات الـ Sheet الحية قبل النشر.

**English — automatic floors from the room number**
- Floor rule by the first digit of the room number: **1 = Ground · 2 = First · 3 = Second · 4 = Third** (e.g. `(3254)` → Second).
- One-time update that runs automatically on the admin's first visit after deploy: sets the floor for **118 of 124 rooms** (18/45/48/7), written as a single column update, recorded in a `_Meta` tab and in `AccessLog`, never re-run.
- Applied to every numbered room as requested, including `SPSS Lab (1110)` (First → Ground).
- 6 rooms with no number in their name stay "Unassigned".
- New rooms: the floor is suggested while typing the room name and derived on save when none is chosen.
- Manual `applyFloorRuleNow()` function to re-apply the rule from the Apps Script editor if needed.
- Server code tested against a copy of the live Sheet data before release.

## [2.2] — 2026-11-19
**العربية — مستكشف المباني: مبانٍ رئيسية + أدوار + تمييز قاعات الطالبات**
- تجميع المباني الرئيسية بغضّ النظر عن الفئة (مثل `Part 4 - Female` + `Part 4 - Male` ← **Part 4**) بالترتيب: Part 1 · Part 2 · Part 3 · Part 4 · Part 5 · Conference Hall.
- تبويبات أدوار ثابتة لمباني Part: **كل الأدوار · الأرضي · الأول · الثاني · الثالث** مع عدد القاعات لكل دور، وتبويب «غير محدد» للقاعات التي لم يُحدَّد دورها، وتنبيه عند عدم تعبئة الأدوار. Conference Hall بلا أدوار.
- **تمييز قاعات الطالبات بلون وردي واضح** مع شارة «طالبات»، وقاعات الطلاب بخلفية بيضاء؛ التصنيف يظهر كشريط ملوّن علوي ووسم نصي. ملخص المبنى يعرض عدد قاعات الطالبات والطلاب.
- شارة «طالبات» وردية أيضاً في لوحة التشغيل والمعرض البصري.
- خانة «الدور» في النموذج أصبحت قائمة منسدلة (الأرضي/الأول/الثاني/الثالث) لضمان تطابقها مع التبويبات، مع الحفاظ على أي قيمة قديمة مكتوبة يدوياً.
- تحسين داخلي: الوصول لحقول النموذج عبر `form.elements` القياسي.

**English — Building Explorer: main buildings + floors + female-room highlight**
- Main buildings grouped regardless of gender suffix (e.g. `Part 4 - Female` + `Part 4 - Male` → **Part 4**), ordered Part 1–5, then Conference Hall.
- Fixed floor tabs for Part buildings: **All · Ground · First · Second · Third** with per-floor counts, plus "Unassigned" and a hint when floors are not filled yet. No floors for Conference Hall.
- **Female rooms highlighted in a clear rose colour** with a "طالبات" badge; male rooms stay white; category shown as a top colour stripe + text label. Building summary shows female/male room counts.
- Rose "طالبات" pill added to the Console and Gallery views.
- The Floor field in the form is now a dropdown (Ground/First/Second/Third) to match the tabs; any legacy free-text value is preserved.
- Internal: form fields accessed via standard `form.elements`.

## [2.1] — 2026-11-19
**العربية — ثلاث طرق عرض قابلة للتبديل**
- مبدّل عرض في شريط الأدوات بين: **لوحة التشغيل** (جدول تشغيلي شامل) · **مستكشف المباني** (مخطط المبنى، مساحة كل قاعة تتناسب مع سعتها الفعلية، حول ممر، مع تبويبات المباني وفلتر الدور) · **المعرض البصري** (بطاقات بالصور وأسماء الأجهزة).
- شريط مؤشرات حيّ أعلى الصفحة: إجمالي القاعات، النشطة، غير النشطة، السعة الإجمالية، القاعات بأجهزة مسجّلة، القاعات بصور — محسوبة من البيانات الفعلية.
- خيار «ترتيب حسب» (الأكبر سعة / الاسم / المبنى) مشترك بين الطرق الثلاث، والفلاتر والبحث والتصنيفات تعمل على الثلاث.
- حفظ آخر طريقة عرض اختارها المستخدم تلقائياً.
- القاعات غير النشطة تظهر بحدود متقطّعة في المخطط؛ فلتر الدور يُفعَّل تلقائياً عند تعبئة خانة «الدور».
- اختُبرت الطرق الثلاث ببيانات القاعات الـ 124 الفعلية دون أخطاء.

**English — three switchable views**
- Toolbar view switcher: **Operations Console** (register table) · **Building Explorer** (schematic floor plan, tiles sized by real capacity around a corridor, building tabs + floor filter) · **Visual Gallery** (photo cards with device names).
- Live KPI strip computed from real data (total, active, inactive, total capacity, rooms with devices, rooms with photos).
- Shared "sort by" (capacity / name / building); search, filters and category tabs apply to all three views.
- The last chosen view is remembered per user.
- Inactive rooms render dashed on the plan; the floor filter enables itself once Floor data exists.
- All three views tested against the 124 real rooms with no errors.

## [2.0] — 2026-11-18
**العربية — تغيير معماري جذري (حل نهائي لمشكلة الاتصال)**
- أصبحت المنصة تُقدَّم من Apps Script نفسه عبر `HtmlService` (ملفات `Index.html` / `Style.html` / `Script.html`)، واستُبدل `fetch` بجسر `google.script.run` — فالاتصال الآن **بنفس الأصل تماماً: لا CORS ولا حاجة لوصول مجهول**.
- الأمان: النشر بصلاحية «Anyone within SRU» (يقصر الدخول على `@sr.edu.sa`)، وتُقرأ هوية المستخدم من الخادم عبر `Session.getActiveUser()`، ويُسجَّل الدخول في `AccessLog`. أُزيل تسجيل دخول Google Identity (لم يعد لازماً).
- صفحة GitHub صارت صفحة تحويل أنيقة تفتح رابط المنصة على Apps Script.
- حُدّث `appsscript.json` إلى `access: DOMAIN` ونطاق `userinfo.email`.

**English — radical architecture change (definitive connectivity fix)**
- The app is now served by Apps Script via `HtmlService` (`Index/Style/Script.html`); `fetch` replaced by the `google.script.run` bridge — calls are **same-origin: no CORS, no anonymous access needed**.
- Security: deploy as "Anyone within SRU" (restricts to `@sr.edu.sa`); identity read server-side via `Session.getActiveUser()`; sign-ins logged to `AccessLog`. Google Identity sign-in removed (no longer required).
- The GitHub page is now a styled redirect to the Apps Script app URL.
- `appsscript.json` set to `access: DOMAIN` with the `userinfo.email` scope.

## [1.9] — 2026-11-18
**العربية**
- إضافة كسر تخزين مؤقّت (cache-busting) بإلحاق `?v=1.9` بملفات `config.js` و `app.js` و CSS، فيُجبر المتصفح/شبكة GitHub على تحميل أحدث `config.js` (برابط النشرة العامة) بدل نسخة قديمة مخزَّنة — وهو السبب الأرجح لاستمرار خطأ CORS بعد تحديث الرابط.

**English**
- Added cache-busting (`?v=1.9` on `config.js`, `app.js`, CSS) so the browser/GitHub CDN always loads the newest `config.js` (with the public deployment URL) instead of a stale cached copy — the most likely reason the CORS error persisted after the URL fix.

## [1.8] — 2026-11-18
**العربية**
- تحديث رابط Web App في `config.js` إلى نشرة جديدة بصلاحية «Anyone» (صيغة `/macros/s/…/exec`) — هذا يحسم مشكلة «تعذّر الاتصال بالخادم».
- ملاحظة تشغيلية: يجب تحديث سرّ المستودع `DEPLOYMENT_ID` إلى معرّف النشرة الجديدة ليستمر النشر التلقائي على النشرة العامة نفسها.

**English**
- Updated the Web App URL in `config.js` to a new "Anyone"-access deployment (`/macros/s/…/exec`) — this resolves the "server connection failed" error.
- Ops note: repo secret `DEPLOYMENT_ID` must be updated to the new deployment ID so auto-deploy keeps targeting the public deployment.

## [1.7] — 2026-11-18
**العربية**
- رسائل خطأ دقيقة عند فشل الاتصال بالخادم: تمييز «رد الخادم بصفحة دخول (النشر ليس Anyone)» عن أخطاء الوصول/CORS، بدل رسالة «تعذّر الاتصال بالخادم» العامة. (الحل الجذري: ضبط صلاحية نشر Apps Script على «Anyone».)

**English**
- Precise error messages when the server call fails: distinguishes "server returned a login page (deployment not Anyone)" from access/CORS errors, replacing the generic "server connection failed". (Root fix: set the Apps Script deployment access to "Anyone".)

## [1.6] — 2026-11-18
**العربية**
- تصحيح شعار ITOC في تذييل الصفحة الداخلية (خلفية بيضاء مستديرة ليظهر فوق الخلفية الداكنة).
- إضافة تصنيف **«قاعات الاجتماعات»** إلى التبويبات ونموذج الإضافة/التعديل.
- إضافة خانة **«الدور»** لكل قاعة (نموذج + صفحة التفاصيل + بطاقة القاعة)، مع ترحيل آمن للعمود في Google Sheet تلقائياً دون المساس بالبيانات.
- إضافة **«اداريين»** و**«أعضاء هيئة التدريس»** إلى حقل الفئة وفلتر البحث.

**English**
- Fixed the ITOC logo in the internal-page footer (white rounded backdrop for legibility on the dark footer).
- Added a **"Meeting Halls"** category to the tabs and the add/edit form.
- Added a **"Floor"** field per room (form + detail + card), with safe automatic column migration in the Google Sheet that never touches existing data.
- Added **"Administrators"** and **"Faculty"** to the occupant-category field and the filter.

## [1.5] — 2026-11-18
**العربية**
- تفعيل الدخول الموحّد (SSO) التلقائي: `auto_select` + One-Tap، فإن كانت جلسة Google نشطة في المتصفح (مثل من دخل ITOC) يدخل المستخدم مباشرة دون زرّ أو اختيار حساب. شاشة التحقق بخطوتين تبقى من Google وتظهر فقط عند غياب جلسة Google.

**English**
- Enabled automatic single sign-on (SSO): `auto_select` + One-Tap, so a user with an active Google session (e.g. already signed into ITOC) is signed in silently without clicking or picking an account. Google's 2-step screen is Google's own and only appears when no Google session exists.

## [1.4] — 2026-11-18
**العربية**
- إصلاح «تعذّر الاتصال بالخادم»: تحويل رابط Web App إلى الشكل العام `/macros/s/.../exec` بدل الشكل المقيّد بالنطاق `/a/macros/sr.edu.sa/.../exec` الذي يكسر نداء المتصفح من GitHub. الأمان يبقى محفوظاً عبر التحقق من رمز Google ونطاق `@sr.edu.sa` داخل `Code.gs` (يتطلّب ضبط صلاحية النشر على "Anyone").

**English**
- Fixed "server connection failed": switched the Web App URL to the public `/macros/s/.../exec` form instead of the domain-restricted `/a/macros/sr.edu.sa/.../exec` form that breaks browser calls from GitHub. Security is still enforced by the Google-token + `@sr.edu.sa` domain check in `Code.gs` (requires the deployment's access set to "Anyone").

## [1.3] — 2026-11-18
**العربية**
- إصلاح رسالة «تعذّر تحميل خدمة تسجيل الدخول»: أصبح النظام ينتظر تحميل مكتبة Google (GIS) غير المتزامنة (حتى ٦ ثوانٍ) قبل إظهار الزر، مع زر «إعادة المحاولة» عند الفشل.
- تصحيح شكل شعار ITOC في شاشة الدخول: وُضع على خلفية بيضاء مستديرة ليظهر بوضوح فوق التدرّج البنفسجي.

**English**
- Fixed the "sign-in service failed to load" message: the app now waits for the async Google Identity Services library (up to 6s) before showing the button, with a Retry button on failure.
- Fixed the ITOC logo on the sign-in screen: placed on a white rounded backdrop so it reads clearly over the purple gradient.

## [1.2] — 2026-11-18
**العربية**
- ربط الخادم بالمعرّفات الفعلية: `SHEET_ID` (شيت القاعات) و `PHOTO_FOLDER_ID` (مجلد صور القاعات) و `GOOGLE_CLIENT_ID`.
- إضافة خط النشر التلقائي `.github/workflows/deploy.yml` (clasp) باستخدام أسرار المستودع `CLASPRC_JSON · SCRIPT_ID · DEPLOYMENT_ID`؛ النشر بـ `-i DEPLOYMENT_ID` يُبقي رابط Web App ثابتاً.

**English**
- Wired the backend to live IDs: `SHEET_ID`, `PHOTO_FOLDER_ID`, `GOOGLE_CLIENT_ID`.
- Added `.github/workflows/deploy.yml` (clasp auto-deploy) using repo secrets `CLASPRC_JSON · SCRIPT_ID · DEPLOYMENT_ID`; `-i DEPLOYMENT_ID` keeps the Web App URL constant.

## [1.1] — 2026-11-18
**العربية**
- إعادة تصميم إدخال الأجهزة: يُضاف كل جهاز على حدة بحقول **اسم الجهاز · الموديل · عنوان IP**، مع إمكانية إضافة **مواصفات أخرى** (مفتاح/قيمة) لكل جهاز.
- صفحة تفاصيل القاعة تعرض كل جهاز كبطاقة مستقلة بجدول مواصفاته.
- تُخزَّن الأجهزة كمصفوفة JSON في نفس عمود `Devices` (لا تغيير في بنية Google Sheet)، مع قراءة متوافقة للبيانات القديمة.

**English**
- Reworked device entry: each device added individually with **name · model · IP address**, plus optional **extra specs** (key/value) per device.
- Room detail shows each device as its own card with a specs table.
- Devices stored as a JSON array in the same `Devices` column (no Sheet schema change); legacy values still read correctly.

## [1.0] — 2026-11-18
النسخة الأولى. / Initial release.

**العربية**
- واجهة استعراض القاعات على GitHub بهوية الجامعة ونمط الشبكة المعتمد (SRU Tech Background · Network v1.0).
- تصنيف القاعات إلى: قاعات المحاضرات · قاعات الاختبار · القاعات الدراسية · الفصول الدراسية · أخرى، مع عدّادات لكل تصنيف.
- بحث وفلاتر (المبنى، الفئة طلاب/طالبات، الحالة) وبطاقات قاعات تعرض الصورة الأولى وعدد الأجهزة.
- صفحة تفاصيل القاعة: معرض الصور الحقيقية، وسوم الأجهزة، جدول المواصفات، والبيانات الوصفية.
- شاشة دخول ITOC تسبق تسجيل دخول Google، مقيّدة بحسابات `@sr.edu.sa` (تحقق على الخادم).
- تسجيل كل عملية دخول (البريد، التاريخ، الوقت) في تبويب `AccessLog` بـ Google Sheet.
- إضافة/تعديل القاعات للمشرفين، ورفع الصور إلى Google Drive وحفظ روابطها تلقائياً.
- الخادم: Google Apps Script Web App + Google Sheet (تبويبات Rooms و AccessLog).
- تضمين بيانات ١٢٤ قاعة حقيقية من ملف RoomWWExport كبذرة أولية.

**English**
- GitHub front-end with SRU identity and the approved network background pattern.
- Five categories with live counts; search + filters (building, gender, status).
- Room detail: real-photo gallery, device tags, specs table, metadata.
- ITOC branded sign-in screen before Google sign-in, restricted to `@sr.edu.sa` (server-verified).
- Every sign-in logged (email, date, time) to the `AccessLog` tab.
- Admin add/edit rooms; photo upload to Google Drive with auto-saved URLs.
- Backend: Apps Script Web App + Google Sheet (Rooms, AccessLog tabs).
- Seeded with 124 real rooms from the RoomWWExport file.

### المخطط البياني للتصنيفات في هذا الإصدار
| التصنيف | عدد القاعات |
|---|---|
| القاعات الدراسية | 45 |
| الفصول الدراسية | 40 |
| قاعات المحاضرات | 24 |
| أخرى (اجتماعات/مقابلات) | 11 |
| قاعات الاختبار | 4 |
| **الإجمالي** | **124** |
