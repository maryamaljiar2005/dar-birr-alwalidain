/* ---------- modal ---------- */
const dlg = $('#dlg');
let M = null;
// title is markup (labels may be bilingual); callers escape names
function modal(o) {
  M = {...o, dirty: false};
  dlg.className = o.wide ? 'wide' : '';
  dlg.innerHTML = `<form id="mf" novalidate><div class="mh"><h2>${o.title}</h2><button type="button" class="xb" data-act="close" aria-label="${t('إغلاق', 'Close')}">${I.x}</button></div><div class="mb" id="mb">${o.body}</div>${o.save ? `<div class="mfoot"><button type="submit" class="btn pri">${esc(o.saveLabel || t('حفظ', 'Save'))}</button><button type="button" class="btn" data-act="close">${L('إلغاء', 'Cancel')}</button>${o.extra || ''}</div>` : ''}</form>`;
  if (!dlg.open) dlg.showModal();
  if (o.v) for (const [n, v] of Object.entries(o.v)) { const el = dlg.querySelector(`[name="${CSS.escape(n)}"]`); if (el) { if (el.type === 'checkbox') el.checked = !!v; else el.value = v; } }
}
function closeM() { if (dlg.open) dlg.close(); M = null; }
dlg.addEventListener('close', () => { if (!dlg.open) { M = null; render(); } });
dlg.addEventListener('input', e => { if (M && !M.save && typing(e.target)) M.dirty = true; });
function vals(form) {
  const o = {};
  for (const el of form.elements) { if (!el.name) continue; if (el.type === 'checkbox') { if (el.dataset.multi) { (o[el.name] ||= []); if (el.checked) o[el.name].push(el.value); } else o[el.name] = el.checked; } else o[el.name] = el.value.trim(); }
  return o;
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'mf') return;
  e.preventDefault();
  if (!M?.save) return;
  const btn = e.target.querySelector('[type=submit]'); btn.disabled = true;
  const r = await M.save(vals(e.target));
  btn.disabled = false;
  if (r !== false) closeM();
});
const MOD = {};
function openM(k, a, v) { MOD[k](a, v); if (M) { M.k = k; M.a = a; } }
let askCb = null;
function ask(text, yes, label = t('حذف', 'Delete')) {
  askCb = yes;
  modal({title: L('تأكيد', 'Confirm'), body: `<p style="font-size:17px">${esc(text)}</p><div class="row" style="margin-top:18px"><button type="button" class="btn pri" data-act="askYes">${esc(label)}</button><button type="button" class="btn" data-act="close">${L('إلغاء', 'Cancel')}</button></div>`});
}
const req = (v, label) => { if (!v) { toast(t('يرجى إدخال ', 'Please enter ') + label); return false; } return true; };
const lab = (a, e, input, full) => `<label${full ? ' class="full"' : ''}>${L(a, e)}${input}</label>`;

MOD.settings = (a, v) => {
  const s = SETTINGS;
  modal({title: L('الإعدادات', 'Settings'), wide: true, v, body: `<div class="fg">
    ${lab('اسم الدار', 'Name', `<input name="name" value="${esc(NAME())}">`)}
    ${lab('اسم دار القرآن', 'Quran school name', `<input name="qName" value="${esc(QNAME())}">`)}
    ${lab('الهاتف', 'Phone', `<input name="phone" type="tel" dir="ltr" value="${esc(s.phone || '')}">`)}
    ${lab('العملة', 'Currency', `<input name="currency" value="${esc(s.currency || 'جنيه')}">`)}
    ${lab('العنوان', 'Address', `<input name="address" value="${esc(s.address || '')}">`, 1)}
    ${lab('لغة رسائل واتساب والإيصالات', 'Language of WhatsApp messages and receipts', `<select name="msgLang">${opt('ar', tb('عربي', 'Arabic'), s.msgLang || 'ar')}${opt('en', tb('إنجليزي', 'English'), s.msgLang || 'ar')}</select>`)}</div>
    <p class="mut sm" style="margin-top:10px">${t('الاسم يظهر في أعلى الصفحة وفي توقيع الرسائل والإيصالات، واسم دار القرآن يُضاف لرسائل دار القرآن.', 'The name appears at the top and in message and receipt signatures; the Quran school name is added to Quran school messages.')}</p>
    <div class="soft" style="margin-top:16px;display:grid;gap:12px"><b>${L('اللغة والمظهر على هذا الجهاز', 'Language and look on this device')}</b>
      <div class="fg"><label>${L('لغة البرنامج', 'Language')}<select id="prefLang">${opt('ar', 'عربي', LANG)}${opt('en', 'English', LANG)}${opt('both', 'عربي مع English', LANG)}</select></label>
      <label>${L('المظهر', 'Theme')}<select id="prefTheme">${opt('auto', tb('تلقائي حسب الجهاز', 'Automatic'), THEME)}${opt('light', tb('فاتح', 'Light'), THEME)}${opt('dark', tb('داكن', 'Dark'), THEME)}</select></label></div>
      <p class="mut sm">${t('يمكن التبديل بسرعة من زرّي اللغة والمظهر أعلى الصفحة.', 'You can also switch quickly with the language and theme buttons at the top.')}</p></div>
    ${LOCAL ? `<div class="soft" style="margin-top:12px;display:grid;gap:10px"><b>${L('تحديثات البرنامج', 'App updates')}</b>
      <span class="sm">${t('النسخة الحالية', 'Current version')}: <b style="display:inline">${esc(buildT(UPD.build))}</b>${window.DAR_SWAPPED ? ' · ' + t('محدّثة تلقائيًا', 'updated automatically') : ''}</span>
      <span class="mut sm">${UPD.base || UPD.pwa ? t('البرنامج يبحث عن نسخة جديدة تلقائيًا كل ما يكون فيه إنترنت، وبياناتك تفضل زي ما هي.', 'The app looks for a new version by itself whenever there is internet, and your data stays as it is.') : t('التحديث التلقائي غير مفعّل في هذه النسخة.', 'Automatic updates are not set up in this copy.')}</span>
      <div class="row">${UPD.base || UPD.pwa ? `<button type="button" class="btn" data-act="updCheck" ${UPD.busy ? 'disabled' : ''}>${L(UPD.busy ? 'جارٍ البحث…' : 'البحث عن تحديث', UPD.busy ? 'Checking…' : 'Check for updates')}</button>` : ''}${UPD.ready ? `<button type="button" class="btn pri" data-act="updNow">${L('تحديث الآن', 'Update now')}</button>` : ''}${window.DAR_SWAPPED ? `<button type="button" class="btn ghost" data-act="updBack">${L('الرجوع للنسخة المثبتة', 'Back to the installed version')}</button>` : ''}</div></div>` : ''}
    <div class="soft row between" style="margin-top:12px"><span>${t('المزامنة بين الأجهزة، والنسخ الاحتياطي، والاستيراد من Excel في صفحة البيانات.', 'Sync between devices, backup, restore and Excel import are on the Data page.')}</span><a class="btn" href="#data" data-act="close">${L('صفحة البيانات', 'Data page')}</a></div>`,
    save: x => req(x.name, t('الاسم', 'the name')) && put('settings/main', {...SETTINGS, ...x})});
};
// downloading the desktop and Android versions from inside the page; the iPhone copy is a home-screen app on GitHub Pages
const IPHONE_URL = 'https://maryamaljiar2005.github.io/dar-birr-alwalidain/';
const APPS = [
  // the Windows installer is in the GitHub repository, so this link works from every copy of the app
  {k: 'win', url: 'https://github.com/maryamaljiar2005/dar-birr-alwalidain/raw/main/downloads/DarSetup.exe', t: ['الكمبيوتر (ويندوز)', 'Computer (Windows)'], d: ['نزّل <bdi style="white-space:nowrap">DarSetup.exe</bdi> وشغّله. لو ظهرت رسالة ويندوز الزرقاء اضغط «مزيد من المعلومات» ثم «تشغيل على أي حال». بعد التثبيت تظهر أيقونة «دار بر الوالدين - برنامج» على سطح المكتب.', 'Download <bdi style="white-space:nowrap">DarSetup.exe</bdi> and run it. If the blue Windows message appears, choose "More info" then "Run anyway". A desktop icon appears after setup.']},
  {k: 'android', file: '/_blob/41a0917c49c61720a6a0f02a5b2eaf7c', name: 'Dar-Birr-Alwalidain-Android.zip', t: ['موبايل أندرويد', 'Android phone'], d: ['نزّله من متصفح Chrome على الموبايل، افتح الملف المضغوط واضغط <bdi style="white-space:nowrap">Dar-Birr-Alwalidain.apk</bdi>، ووافق على التثبيت من هذا المصدر لو طلبها الموبايل.', 'Download it in Chrome on the phone, open the zip and tap <bdi style="white-space:nowrap">Dar-Birr-Alwalidain.apk</bdi>, allowing installs from this source if asked.']},
  {k: 'html', file: 'apps/dar-alwalidain-offline.txt', name: 'Dar-Birr-Alwalidain.html', t: ['ملف يعمل على أي كمبيوتر', 'One file for any computer'], d: ['ملف واحد يفتح بمتصفح Chrome أو Edge من غير تثبيت ولا إنترنت (يصلح للماك أيضًا).', 'A single file that opens in Chrome or Edge with no install and no internet (works on a Mac too).']}
];
MOD.apps = () => modal({title: L('تحميل البرنامج على أجهزتك', 'Get the app on your devices'), body: `<div style="display:grid;gap:12px">${APPS.filter(a => a.url || !LOCAL).map(a => `<div class="soft row between" style="gap:12px"><div style="flex:1 1 240px"><b>${L(...a.t)}</b><p class="mut sm" style="margin:4px 0 0">${t(...a.d)}</p></div>${a.url ? `<a class="btn pri" href="${a.url}" target="_blank" rel="noopener">${I.down} ${L('تحميل', 'Download')}</a>` : `<button type="button" class="btn pri" data-act="getApp" data-k="${a.k}">${I.down} ${L('تحميل', 'Download')}</button>`}</div>`).join('')}
  <div class="soft row between" style="gap:12px"><div style="flex:1 1 240px"><b>${L('آيفون', 'iPhone')}</b><p class="mut sm" style="margin:4px 0 0">${t('افتح الرابط ده من Safari على الآيفون، واضغط «مشاركة» ثم «إضافة إلى الشاشة الرئيسية»، وافتحه بعد كده من الأيقونة دايمًا. يشتغل من غير إنترنت ويتحدّث لوحده.', 'Open this link in Safari on the iPhone, tap Share, then "Add to Home Screen", and always open it from that icon. It works offline and updates itself.')}</p><p class="sm" style="margin:6px 0 0"><bdi dir="ltr" style="word-break:break-all">${IPHONE_URL}</bdi></p></div><button type="button" class="btn pri" data-act="copyIphone">${I.copy} ${L('نسخ الرابط', 'Copy link')}</button></div>
  <p class="mut sm">${SYNC.on ? t('لتظهر البيانات نفسها على كل الأجهزة، سجّل الدخول بحساب الدار من صفحة البيانات على كل جهاز.', 'To see the same data on every device, sign in with the school account on the Data page of each one.') : t('كل نسخة تحفظ بياناتها على جهازها. لنقل البيانات بين الأجهزة استخدم «حفظ نسخة احتياطية» ثم «استعادة من ملف» من صفحة البيانات.', 'Each copy keeps its data on its own device. To move data between devices, save a backup and restore it from the Data page.')}</p></div>`});
async function getApp(k, btn) {
  const a = APPS.find(x => x.k === k); if (!a || !dl) return toast(t('التحميل غير متاح هنا', 'Downloading is not available here'));
  const html = btn.innerHTML; btn.disabled = true; btn.textContent = t('جارٍ التجهيز…', 'Preparing…');
  try {
    const r = await fetch(a.file); if (!r.ok) throw new Error('http ' + r.status);
    await dl.save({filename: a.name, data: await r.blob()});
    toast(t('تم التحميل: ', 'Downloaded: ') + a.name);
  } catch (e) {
    if (e?.code === 'declined') return;
    toast(e?.code === 'host_unavailable' ? t('التحميل غير متاح في تطبيق Claude على أندرويد؛ افتح الرابط من المتصفح', 'Downloads do not work in the Claude Android app; open the link in a browser') : t('تعذّر التحميل، حاول مرة أخرى', 'Download failed, please try again'));
  } finally { btn.disabled = false; btn.innerHTML = html; }
}
MOD.cls = (id, v) => {
  const c = cls(id) || {};
  modal({title: id ? L(Q ? 'تعديل الحلقة' : 'تعديل الفصل', 'Edit ' + E('cls')) : L(Q ? 'حلقة جديدة' : 'فصل جديد', 'New ' + E('cls')), v, body: `<div class="fg">
    ${lab(Q ? 'اسم الحلقة *' : 'اسم الفصل *', CE('cls') + ' name *', `<input name="name" value="${esc(c.name || '')}" placeholder="${t(Q ? 'مثال: حلقة جزء عمّ' : 'مثال: فصل البراعم', Q ? 'For example: Juz Amma circle' : 'For example: Buds class')}">`)}
    ${lab(Q ? 'المحفّظ' : 'المعلمة المسؤولة', 'Teacher', `<input name="teacher" value="${esc(c.teacher || '')}">`)}
    ${lab(Q ? 'هاتف المحفّظ' : 'هاتف المعلمة', 'Teacher phone', `<input name="teacherPhone" type="tel" dir="ltr" value="${esc(c.teacherPhone || '')}">`)}
    ${lab(Q ? 'المستوى أو الفئة' : 'الفئة العمرية', Q ? 'Level or ages' : 'Ages', `<input name="ages" value="${esc(c.ages || '')}" placeholder="${t(Q ? 'مثال: مبتدئ، 7 – 10 سنوات' : 'مثال: 3 – 4 سنوات', Q ? 'For example: beginners, 7–10' : 'For example: 3–4 years')}">`)}
    ${Q ? lab('مواعيد الحلقة', 'Schedule', `<input name="time" value="${esc(c.time || '')}" placeholder="${t('مثال: السبت والاثنين والأربعاء بعد العصر', 'For example: Sat, Mon, Wed after Asr')}">`) : ''}
    ${lab('المصروفات الشهرية', 'Monthly fee', `<input name="fee" type="number" min="0" step="any" inputmode="decimal" value="${esc(c.fee ?? '')}">`)}
    ${lab(Q ? 'السعة (عدد الطلاب)' : 'السعة (عدد الأطفال)', 'Capacity', `<input name="capacity" type="number" min="0" inputmode="numeric" value="${esc(c.capacity || '')}">`)}
    ${lab('ترتيب الظهور', 'Display order', `<input name="order" type="number" inputmode="numeric" value="${esc(c.order ?? '')}">`)}</div>`,
    save: x => { if (!req(x.name, t('الاسم', 'the name'))) return false; x.order = Number(x.order) || 0; return id ? put(cp('classes', id), x, 'update') : put(cp('classes', uid()), {...x, created: Date.now()}); }});
};
MOD.kidForm = (id, v) => {
  const c = kid(id) || {classId: MOD.kidForm.cls || (cls(UI.fClass) ? UI.fClass : S.classes.length === 1 ? S.classes[0].id : '')};
  modal({title: id ? L(Q ? 'تعديل بيانات الطالب' : 'تعديل بيانات الطفل', 'Edit ' + E('kid')) : L(Q ? 'طالب جديد' : 'طفل جديد', 'New ' + E('kid')), wide: true, v, body: `<div class="fg">
    ${lab(Q ? 'اسم الطالب رباعي *' : 'اسم الطفل رباعي *', 'Full name *', `<input name="name" value="${esc(c.name || '')}">`)}
    ${lab('النوع', 'Gender', `<select name="gender">${opt('m', tb(Q ? 'ذكر' : 'ولد', Q ? 'Male' : 'Boy'), c.gender)}${opt('f', tb(Q ? 'أنثى' : 'بنت', Q ? 'Female' : 'Girl'), c.gender)}</select>`)}
    ${lab('تاريخ الميلاد', 'Date of birth', `<input name="birth" type="date" value="${esc(c.birth || '')}">`)}
    ${lab(Q ? 'الحلقة' : 'الفصل', CE('cls'), `<select name="classId">${opt('', noCls(), c.classId)}${classes().map(x => opt(x.id, x.name, c.classId)).join('')}</select>`)}
    ${Q ? lab('اتجاه الحفظ', 'Memorization order', `<select name="dir">${opt('back', tb('من الناس صعودًا (جزء عمّ أولًا)', 'From An-Nas upwards (Juz Amma first)'), c.dir || 'back')}${opt('fwd', tb('من الفاتحة والبقرة نزولًا', 'From Al-Fatihah and Al-Baqarah onwards'), c.dir || 'back')}</select>`) + lab('الهدف', 'Target', `<input name="target" value="${esc(c.target || '')}" placeholder="${t('مثال: ختم جزء عمّ هذا العام', 'For example: finish Juz Amma this year')}">`)
      : lab('المستوى في المنهج', 'Curriculum level', `<select name="levelId">${opt('', t('غير محدد', 'Not set'), c.levelId)}${levels().map(x => opt(x.id, x.name, c.levelId)).join('')}</select>`)}
    ${lab('المصروفات الشهرية', 'Monthly fee', `<input name="fee" type="number" min="0" step="any" inputmode="decimal" value="${esc(c.fee ?? '')}" placeholder="${t(Q ? 'فارغ = مصروفات الحلقة' : 'فارغ = مصروفات الفصل', 'Empty = the ' + E('cls') + ' fee')}">`)}
    ${lab('تاريخ الالتحاق', 'Join date', `<input name="joined" type="date" value="${esc(c.joined || (id ? '' : today()))}">`)}
    ${lab('اسم ولي الأمر', 'Parent name', `<input name="parentName" value="${esc(c.parentName || '')}">`)}
    ${lab('صلة القرابة', 'Relation', `<select name="relation">${RELS.map(r => opt(r, tb(r, EN_WORDS[r] || 'Other'), c.relation || 'الأب')).join('')}</select>`)}
    ${lab('رقم الهاتف (واتساب) *', 'Phone (WhatsApp) *', `<input name="phone" type="tel" dir="ltr" inputmode="tel" value="${esc(c.phone || '')}" placeholder="01xxxxxxxxx">`)}
    ${lab('رقم آخر', 'Phone 2', `<input name="phone2" type="tel" dir="ltr" inputmode="tel" value="${esc(c.phone2 || '')}">`)}
    ${lab('العنوان', 'Address', `<input name="address" value="${esc(c.address || '')}">`, 1)}
    ${lab('ملاحظات صحية (حساسية، أدوية…)', 'Health notes (allergies, medicine…)', `<input name="health" value="${esc(c.health || '')}">`, 1)}
    ${lab('ملاحظات', 'Notes', `<textarea name="notes" rows="3">${esc(c.notes || '')}</textarea>`, 1)}
    ${lab('الحالة', 'Status', `<select name="status">${opt('active', tb(Q ? 'منتظم' : 'مقيد بالحضانة', 'Enrolled'), c.status)}${opt('left', tb(Q ? 'منقطع' : 'منسحب', 'Left'), c.status)}</select>`)}</div>`,
    save: x => { if (!req(x.name, t('الاسم', 'the name')) || !req(x.phone, t('رقم ولي الأمر', 'the parent’s number'))) return false; return id ? put(cp('children', id), x, 'update') : put(cp('children', uid()), {...x, ...(Q ? {juz: {}} : {books: {}}), created: Date.now()}); }});
  MOD.kidForm.cls = '';
};
MOD.child = (id, v) => {
  const c = kid(id); if (!c) return;
  const tab = v?.tab || MOD.child.tab || 'info'; MOD.child.tab = '';
  modal({title: esc(c.name), wide: true, refresh: () => profile(id), body: ''});
  M.tab = tab; $('#mb').innerHTML = profile(id);
};
function profile(id) {
  const c = kid(id); if (!c) return `<p class="mut">${t('تم حذف هذا الاسم.', 'This record was deleted.')}</p>`;
  const T = Q ? [['info', 'البيانات', 'Details'], ['att', 'الحضور', 'Attendance'], ['hifz', 'الحفظ والأجزاء', 'Memorization'], ['exams', 'الاختبارات', 'Exams'], ['fees', 'المصاريف', 'Fees'], ['contact', 'التواصل', 'Contact']]
    : [['info', 'البيانات', 'Details'], ['att', 'الحضور', 'Attendance'], ['exams', 'الاختبارات', 'Exams'], ['books', 'المستوى والكتب', 'Level and books'], ['fees', 'المصاريف', 'Fees'], ['contact', 'التواصل', 'Contact']];
  let tab = M?.tab || 'info'; if (!T.some(x => x[0] === tab)) tab = 'info';
  let b = '';
  if (tab === 'info') {
    const F = [[t(Q ? 'الحلقة' : 'الفصل', CE('cls')), cls(c.classId)?.name], [t('النوع', 'Gender'), c.gender === 'f' ? t(Q ? 'أنثى' : 'بنت', Q ? 'Female' : 'Girl') : t(Q ? 'ذكر' : 'ولد', Q ? 'Male' : 'Boy')], [t('تاريخ الميلاد', 'Date of birth'), c.birth ? fmtY(c.birth) : ''], [t('العمر', 'Age'), age(c.birth)], [t('تاريخ الالتحاق', 'Joined'), c.joined ? fmtY(c.joined) : ''], [t('ولي الأمر', 'Parent'), [c.parentName, c.relation ? '(' + wT(c.relation) + ')' : ''].filter(Boolean).join(' ')], [t('المصروفات الشهرية', 'Monthly fee'), feeOf(c) ? money(feeOf(c)) : ''], [t('الهاتف', 'Phone'), c.phone, 1], [t('رقم آخر', 'Phone 2'), c.phone2, 1], [t('العنوان', 'Address'), c.address],
      ...(Q ? [[t('اتجاه الحفظ', 'Order'), (c.dir || 'back') === 'back' ? t('من الناس صعودًا', 'From An-Nas upwards') : t('من الفاتحة نزولًا', 'From Al-Fatihah onwards')], [t('الهدف', 'Target'), c.target]] : []), [t('ملاحظات صحية', 'Health notes'), c.health], [t('ملاحظات', 'Notes'), c.notes], [t('الحالة', 'Status'), c.status === 'left' ? t(Q ? 'منقطع' : 'منسحب', 'Left') : t(Q ? 'منتظم' : 'مقيد', 'Enrolled')]];
    b = `<dl class="info">${F.filter(f => f[1]).map(f => `<div><dt>${f[0]}</dt><dd${f[2] ? ' class="ltr"' : ''}>${esc(f[1])}</dd></div>`).join('')}</dl>
      <div class="row" style="margin-top:16px"><button class="btn" data-act="editChild" data-id="${esc(id)}">${I.edit} ${L('تعديل البيانات', 'Edit details')}</button>${c.phone ? `<a class="btn wa" href="${esc(waLink(c.phone))}" target="_blank" rel="noopener">${I.wa} ${L('واتساب', 'WhatsApp')}</a><a class="btn" href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ''))}">${I.tel} ${L('اتصال', 'Call')} <span class="ltr">${esc(c.phone)}</span></a>` : ''}<button class="btn ghost" data-act="delChild" data-id="${esc(id)}">${I.del} ${L('حذف', 'Delete')}</button></div>`;
  } else if (tab === 'att') {
    const ms = months(); const m = ms.includes(M.pm) ? M.pm : ms[0]; const s = monthStats(id, m);
    const first = pd(m + '-01'), off = LANG === 'en' ? first.getDay() : (first.getDay() + 1) % 7, dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const wd = LANG === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];
    let cells = wd.map(d => `<div class="h">${d}</div>`).join('') + '<div></div>'.repeat(off);
    for (let i = 1; i <= dim; i++) { const d = m + '-' + pad(i), x = mk(id, d); cells += `<div class="d ${x}" title="${x ? t(...ST[x]) : ''}">${i}</div>`; }
    const tot = {p: 0, a: 0, l: 0, x: 0, n: 0}; Object.values(S.AX[id] || {}).forEach(x => { tot[x]++; if (x !== 'x') tot.n++; });
    b = `<div class="row between" style="margin-bottom:12px"><select id="pm" style="width:auto" aria-label="${t('الشهر', 'Month')}">${ms.map(x => opt(x, fmtM(x), m)).join('')}</select><div class="chips"><span class="chip p">${t(...ST.p)} ${s.p}</span><span class="chip a">${t(...ST.a)} ${s.a}</span><span class="chip l">${t(...ST.l)} ${s.l}</span><span class="chip">${t(...ST.x)} ${s.x}</span><span class="chip">${t('النسبة', 'Rate')} ${s.n ? s.rate + '%' : '—'}</span></div></div>
      <div class="mcal">${cells}</div><p class="mut sm" style="margin-top:12px">${t(`منذ بداية العام الدراسي: حضور ${tot.p + tot.l} · غياب ${tot.a} · بعذر ${tot.x} · النسبة ${tot.n ? pct(tot.p + tot.l, tot.n) + '%' : '—'}`, `Since the start of the school year: present ${tot.p + tot.l} · absent ${tot.a} · excused ${tot.x} · rate ${tot.n ? pct(tot.p + tot.l, tot.n) + '%' : '—'}`)}</p>`;
  } else if (tab === 'hifz') {
    b = profHifz(c);
  } else if (tab === 'exams') {
    const ex = S.exams.filter(e => e.scores?.[id] != null && e.scores[id] !== '').sort((a, b2) => a.date < b2.date ? 1 : -1);
    b = ex.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>${L('الاختبار', 'Exam')}</th><th>${L('التاريخ', 'Date')}</th><th>${L('الدرجة', 'Score')}</th><th>${L('التقدير', 'Grade')}</th></tr></thead><tbody>${ex.map(e => { const mx = Number(e.max) || 10, x = Number(e.scores[id]); return `<tr><td><b>${esc(e.title)}</b><br><span class="mut sm">${esc(e.subject || '')}${e.notes?.[id] ? ' · ' + esc(e.notes[id]) : ''}</span></td><td>${esc(fmtD(e.date))}</td><td><b>${esc(x)}</b>/${mx}</td><td>${grade(pct(x, mx))}</td></tr>`; }).join('')}</tbody></table></div>` : `<p class="mut">${t('لم تُرصد درجات بعد.', 'No scores yet.')}</p>`;
  } else if (tab === 'books') {
    const lv = levels();
    b = `<div class="fg"><label>${L('المستوى الحالي', 'Current level')}<select id="plevel" data-id="${esc(id)}">${opt('', t('غير محدد', 'Not set'), c.levelId)}${lv.map(x => opt(x.id, x.name, c.levelId)).join('')}</select></label>
      <div style="display:grid;gap:4px"><label for="preach">${L('وصل إلى (الدرس، الوحدة، الصفحة)', 'Reached (lesson, unit, page)')}</label><div class="row" style="flex-wrap:nowrap"><input id="preach" value="${esc(c.reach || '')}" placeholder="${t('مثال: الوحدة 3 – حرف الجيم', 'For example: Unit 3 – letter J')}"><button type="button" class="btn" data-act="saveReach" data-id="${esc(id)}">${L('حفظ', 'Save')}</button></div></div></div>
      <p style="margin:16px 0 8px;font-weight:700">${t(`استلم ${recv(c)} كتاب`, `${recv(c)} books received`)}</p>
      ${lv.map(l => { const bk = booksOf(l.id); return bk.length ? `<div style="margin-bottom:12px"><b>${esc(l.name)}</b><div class="list" style="margin-top:6px">${bk.map(x => `<label class="tick chk"><input type="checkbox" data-act="toggleBook" data-id="${esc(id)}" data-b="${esc(x.id)}" ${c.books?.[x.id] ? 'checked' : ''}><span>${esc(x.title)}${x.subject ? ' <span class="mut sm">· ' + esc(x.subject) + '</span>' : ''}</span><span class="mut sm">${c.books?.[x.id] ? t('استلمه ', 'received ') + esc(fmtD(c.books[x.id])) : t('لم يستلم', 'not received')}</span></label>`).join('')}</div></div>` : ''; }).join('') || `<p class="mut">${t('أضف المستويات والكتب من صفحة المنهج والكتب.', 'Add levels and books on the Curriculum page.')}</p>`}`;
  } else if (tab === 'fees') {
    const rows = feeMonths().filter(m => due(c, m) && m <= today().slice(0, 7)).map(m => feeRow(c, m));
    const remT = rows.reduce((s, x) => s + x.rem, 0), pays = S.payments.filter(p => p.childId === id).sort((a, b2) => (b2.date || '') < (a.date || '') ? -1 : 1);
    b = `<div class="row between" style="margin-bottom:12px"><div><b>${t('المصروفات الشهرية', 'Monthly fee')}: ${feeOf(c) ? esc(money(feeOf(c))) : t('لم تُحدد', 'not set')}</b>${ownFee(c) ? ` <span class="chip">${t('خاصة به', 'own fee')}</span>` : feeOf(c) ? ` <span class="chip">${t(Q ? 'مصروفات الحلقة' : 'مصروفات الفصل', CE('cls') + ' fee')}</span>` : ''}<div class="mut sm">${t('إجمالي المتأخرات منذ بداية العام', 'Total due since the start of the year')}: <b style="color:${remT ? 'var(--red)' : 'inherit'}">${esc(money(remT))}</b></div></div><button type="button" class="btn pri" data-act="addPay" data-id="${esc(id)}">${I.plus} ${L('تسجيل دفعة', 'Record payment')}</button></div>
      ${rows.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>${L('الشهر', 'Month')}</th><th>${L('المطلوب', 'Due')}</th><th>${L('المدفوع', 'Paid')}</th><th>${L('المتبقي', 'Remaining')}</th><th>${L('الحالة', 'Status')}</th></tr></thead><tbody>${rows.map(x => `<tr><td>${esc(fmtM(x.m))}</td><td>${x.fee ? esc(money(x.fee)) : '—'}</td><td>${esc(money(x.paid))}</td><td>${x.rem ? `<b style="color:var(--red)">${esc(money(x.rem))}</b>` : '—'}</td><td><span class="chip ${x.st}">${fstT(x.st)}</span></td></tr>`).join('')}</tbody></table></div>` : ''}
      <p style="margin:16px 0 8px;font-weight:700">${L('الدفعات', 'Payments')}</p><div class="list">${pays.map(payRow).join('') || `<p class="mut">${t('لا توجد دفعات مسجلة.', 'No payments recorded.')}</p>`}</div>`;
  } else {
    const lg = S.contacts.filter(x => x.childId === id);
    const third = Q ? `<a class="btn wa" href="${esc(waLink(c.phone, msgHifz(c)))}" target="_blank" rel="noopener">${I.wa} ${L('تقرير الحفظ', 'Memorization report')}</a>` : `<a class="btn wa" href="${esc(waLink(c.phone, fill(TPLS().praise.t, c) + sign()))}" target="_blank" rel="noopener">${I.wa} ${L('رسالة تشجيع', 'Praise message')}</a>`;
    b = `${c.phone ? `<div class="row" style="margin-bottom:14px"><a class="btn wa" href="${esc(waLink(c.phone, msgAbsent(c, today())))}" target="_blank" rel="noopener">${I.wa} ${L('رسالة غياب', 'Absence message')}</a><a class="btn wa" href="${esc(waLink(c.phone, msgLate(c, today())))}" target="_blank" rel="noopener">${I.wa} ${L('رسالة تأخير', 'Late message')}</a>${third}</div>` : `<p class="note">${t('لا يوجد رقم هاتف لولي الأمر.', 'There is no parent phone number.')}</p>`}
      <div class="soft" style="display:grid;gap:10px"><b>${L('تسجيل تواصل جديد', 'Log a new contact')}</b><div class="fg"><label>${L('النوع', 'Type')}<select id="lkind">${Object.entries(KINDS).map(([k, n]) => opt(k, tb(...n), 'call')).join('')}</select></label><label>${L('التاريخ', 'Date')}<input id="ldate" type="date" value="${today()}"></label><label class="full">${L('الموضوع', 'Topic')}<input id="ltopic" placeholder="${t(Q ? 'مثال: متابعة المراجعة في البيت' : 'مثال: متابعة مستوى القراءة', Q ? 'For example: review at home' : 'For example: reading progress')}"></label><label class="full">${L('التفاصيل', 'Details')}<textarea id="lnote" rows="2"></textarea></label></div><label class="chk"><input type="checkbox" id="lfollow"> ${L('تحتاج متابعة لاحقًا', 'Needs follow-up')}</label><div><button type="button" class="btn pri" data-act="saveLog" data-id="${esc(id)}">${L('حفظ في السجل', 'Save to log')}</button></div></div>
      <div class="list" style="margin-top:14px">${lg.map(logRow).join('') || `<p class="mut">${t('لا يوجد تواصل مسجّل مع هذه الأسرة.', 'No contact logged with this family.')}</p>`}</div>`;
  }
  const sub = Q ? [cls(c.classId)?.name || noCls(), t(`${juzN(c)} من 30 جزءًا`, `${juzN(c)} of 30 juz`), c.pos ? t('وصل إلى ', 'reached ') + posT(c.pos.s, c.pos.a) : ''] : [cls(c.classId)?.name || noCls(), lvl(c.levelId)?.name || t('المستوى غير محدد', 'No level'), c.reach ? t('وصل إلى ', 'reached ') + c.reach : ''];
  return `<div class="kh" style="margin-bottom:12px"><span class="av ${c.gender === 'f' ? 'f' : ''}">${esc((c.name || '؟').trim().charAt(0))}</span><div><span class="mut">${esc(sub.filter(Boolean).join(' · '))}</span></div></div>
    <div class="ptabs scroll">${T.map(([k, a, e]) => `<button type="button" class="pill" data-act="ptab" data-v="${k}" aria-pressed="${tab === k}">${L(a, e)}</button>`).join('')}</div>${b}`;
}
MOD.level = (id, v) => {
  const l = lvl(id) || {order: (levels().length + 1)};
  modal({title: id ? L('تعديل المستوى', 'Edit level') : L('مستوى جديد', 'New level'), v, body: `<div class="fg">${lab('اسم المستوى *', 'Level name *', `<input name="name" value="${esc(l.name || '')}" placeholder="${t('مثال: المستوى الأول', 'For example: Level 1')}">`)}${lab('الترتيب', 'Order', `<input name="order" type="number" inputmode="numeric" value="${esc(l.order ?? '')}">`)}${lab('أهداف المستوى ومحتواه', 'Goals and content', `<textarea name="goals" rows="4" placeholder="${t('مثال: التعرف على الحروف من أ إلى ي، العد حتى 20، الألوان والأشكال', 'For example: letters, counting to 20, colors and shapes')}">${esc(l.goals || '')}</textarea>`, 1)}</div>`,
    save: x => { if (!req(x.name, t('اسم المستوى', 'the level name'))) return false; x.order = Number(x.order) || 0; return id ? put('levels/' + id, x, 'update') : put('levels/' + uid(), x); }});
};
MOD.book = (id, v) => {
  const b = S.books.find(x => x.id === id) || {levelId: MOD.book.lvl || levels()[0]?.id}; MOD.book.lvl = '';
  modal({title: id ? L('تعديل الكتاب', 'Edit book') : L('كتاب جديد', 'New book'), v, body: `<div class="fg">${lab('اسم الكتاب *', 'Book title *', `<input name="title" value="${esc(b.title || '')}">`)}${lab('المادة', 'Subject', `<input name="subject" value="${esc(b.subject || '')}" placeholder="${t('عربي، إنجليزي، رياضيات، دين…', 'Arabic, English, math, religion…')}">`)}${lab('المستوى', 'Level', `<select name="levelId">${levels().map(x => opt(x.id, x.name, b.levelId)).join('')}</select>`)}${lab('الترتيب', 'Order', `<input name="order" type="number" inputmode="numeric" value="${esc(b.order ?? '')}">`)}</div>`,
    save: x => { if (!req(x.title, t('اسم الكتاب', 'the book title'))) return false; x.order = Number(x.order) || 0; return id ? put('books/' + id, x, 'update') : put('books/' + uid(), x); }});
};
MOD.topic = (id, v) => {
  const tp = S.topics.find(x => x.id === id) || {levelId: MOD.topic.lvl || levels()[0]?.id}; MOD.topic.lvl = '';
  modal({title: id ? L('تعديل الموضوع', 'Edit topic') : L('موضوع في الخطة', 'Plan topic'), v, body: `<div class="fg">${lab('الموضوع *', 'Topic *', `<input name="title" value="${esc(tp.title || '')}" placeholder="${t('مثال: حرف الباء وكلمات تبدأ به', 'For example: the letter B')}">`, 1)}${lab('المادة', 'Subject', `<input name="subject" value="${esc(tp.subject || '')}">`)}${lab('الأسبوع أو الشهر', 'Week or month', `<input name="week" value="${esc(tp.week || '')}" placeholder="${t('مثال: الأسبوع 3', 'For example: week 3')}">`)}${lab('المستوى', 'Level', `<select name="levelId">${levels().map(x => opt(x.id, x.name, tp.levelId)).join('')}</select>`)}</div>`,
    extra: id ? `<button type="button" class="btn ghost" data-act="delTopic" data-id="${esc(id)}">${I.del} ${L('حذف', 'Delete')}</button>` : '',
    save: x => { if (!req(x.title, t('الموضوع', 'the topic'))) return false; return id ? put('topics/' + id, x, 'update') : put('topics/' + uid(), {...x, done: false}); }});
};
MOD.deliver = (bid, v) => {
  const b = S.books.find(x => x.id === bid); if (!b) return;
  const fc = v?.dc ?? (classes()[0]?.id || '');
  const list = fc ? kidsOf(fc) : kids();
  modal({title: L('تسليم', 'Hand out') + ': ' + esc(b.title), wide: true, v, body: `<div class="fg">${lab('الفصل', 'Class', `<select name="dc" id="dc" data-b="${esc(bid)}">${opt('', allCls(), fc)}${classes().map(c => opt(c.id, c.name, fc)).join('')}</select>`)}${lab('تاريخ التسليم', 'Date', `<input name="dd" type="date" value="${today()}">`)}</div>
    <div class="row between" style="margin:14px 0 8px"><b>${L('الأطفال الذين استلموا الكتاب', 'Children who received the book')}</b><button type="button" class="btn ghost" data-act="checkAll">${L('تحديد الكل', 'Select all')}</button></div>
    <div class="checks">${list.map(c => `<label class="chk"><input type="checkbox" name="k_${esc(c.id)}" ${c.books?.[bid] ? 'checked' : ''}> ${esc(c.name)}</label>`).join('') || `<p class="mut">${t('لا يوجد أطفال في هذا الفصل.', 'No children in this class.')}</p>`}</div>`,
    saveLabel: t('حفظ التسليم', 'Save'),
    save: async x => {
      let n = 0;
      for (const c of list) {
        const on = !!x['k_' + c.id], had = !!c.books?.[bid];
        if (on !== had) { if (!await put('children/' + c.id, {books: {[bid]: on ? (x.dd || today()) : null}}, 'update')) return false; n++; }
      }
      toast(n ? t('تم تحديث ' + n + ' طفل', n + ' children updated') : t('لا توجد تغييرات', 'No changes'));
    }});
};
MOD.exam = (id, v) => {
  const e = S.exams.find(x => x.id === id) || {classId: UI.exClass || classes()[0]?.id, date: today(), max: 10};
  modal({title: id ? L('تعديل الاختبار', 'Edit exam') : L('اختبار جديد', 'New exam'), v, body: `<div class="fg">${lab('عنوان الاختبار *', 'Exam title *', `<input name="title" value="${esc(e.title || '')}" placeholder="${t(Q ? 'مثال: اختبار جزء عمّ' : 'مثال: اختبار الحروف – الشهر الأول', Q ? 'For example: Juz Amma test' : 'For example: letters test – month 1')}">`, 1)}${lab('المادة', 'Subject', `<input name="subject" value="${esc(e.subject || '')}" placeholder="${t(Q ? 'حفظ، تجويد، تلاوة' : 'عربي، رياضيات…', Q ? 'Memorization, tajweed, recitation' : 'Arabic, math…')}">`)}${lab(Q ? 'الحلقة' : 'الفصل', CE('cls'), `<select name="classId">${classes().map(c => opt(c.id, c.name, e.classId)).join('')}</select>`)}${lab('التاريخ', 'Date', `<input name="date" type="date" value="${esc(e.date || '')}">`)}${lab('الدرجة النهائية', 'Full mark', `<input name="max" type="number" min="1" inputmode="numeric" value="${esc(e.max || 10)}">`)}</div>`,
    save: x => { if (!req(x.title, t('عنوان الاختبار', 'the exam title'))) return false; x.max = Number(x.max) || 10; return id ? put(cp('exams', id), x, 'update') : put(cp('exams', uid()), {...x, scores: {}, notes: {}}); }});
};
MOD.scores = (id, v) => {
  const e = S.exams.find(x => x.id === id); if (!e) return;
  const list = kidsOf(e.classId), mx = Number(e.max) || 10;
  modal({title: L('رصد درجات', 'Scores') + ': ' + esc(e.title), wide: true, v, body: `<p class="mut sm" style="margin-bottom:10px">${esc(cls(e.classId)?.name || '')} · ${t(`الدرجة من ${mx}. اترك الخانة فارغة للغائب عن الاختبار.`, `Out of ${mx}. Leave it empty for anyone absent.`)}</p>
    ${list.length ? `<table class="tbl stack"><thead><tr><th>${L(Q ? 'الطالب' : 'الطفل', CE('kid'))}</th><th>${L('الدرجة', 'Score')}</th><th>${L('ملاحظة', 'Note')}</th></tr></thead><tbody>${list.map(c => `<tr><td><b>${esc(c.name)}</b></td><td><input name="s_${esc(c.id)}" type="number" min="0" max="${mx}" step="0.5" inputmode="decimal" value="${esc(e.scores?.[c.id] ?? '')}" style="max-width:120px" aria-label="${t('درجة ', 'Score of ') + esc(c.name)}"></td><td><input name="n_${esc(c.id)}" value="${esc(e.notes?.[c.id] || '')}" aria-label="${t('ملاحظة ', 'Note for ') + esc(c.name)}"></td></tr>`).join('')}</tbody></table>` : `<p class="mut">${t('لا يوجد أحد في هذا الاختيار.', 'Nobody here.')}</p>`}`,
    saveLabel: t('حفظ الدرجات', 'Save scores'),
    save: x => {
      const scores = {...(e.scores || {})}, notes = {...(e.notes || {})};
      for (const c of list) {
        const s = x['s_' + c.id];
        if (s !== '' && (isNaN(Number(s)) || Number(s) < 0 || Number(s) > mx)) { toast(t(`درجة ${c.name} يجب أن تكون بين 0 و ${mx}`, `${c.name}'s score must be between 0 and ${mx}`)); return false; }
        scores[c.id] = s === '' ? null : Number(s); notes[c.id] = x['n_' + c.id] || '';
      }
      return put(cp('exams', id), {scores, notes}, 'update');
    }});
};
MOD.sendRes = id => {
  const e = S.exams.find(x => x.id === id); if (!e) return; const mx = Number(e.max) || 10;
  const list = kidsOf(e.classId).filter(c => e.scores?.[c.id] != null && e.scores[c.id] !== '');
  modal({title: L('إرسال نتائج', 'Send results') + ': ' + esc(e.title), wide: true, body: `<p class="mut sm" style="margin-bottom:12px">${t('كل زر يفتح واتساب برسالة النتيجة الخاصة به.', 'Each button opens WhatsApp with that result.')}</p><div class="list">${list.map(c => { const s = Number(e.scores[c.id]); const msg = tm(`السلام عليكم ورحمة الله، ${nm(c)}\nنتيجة ${c.name} في ${e.title}${e.subject ? ' (' + e.subject + ')' : ''}: ${s} من ${mx} — ${gradeM(pct(s, mx))}.${e.notes?.[c.id] ? '\nملاحظة ' + (Q ? 'المحفّظ' : 'المعلمة') + ': ' + e.notes[c.id] : ''}`, `Dear ${nm(c)},\n${c.name}'s result in ${e.title}${e.subject ? ' (' + e.subject + ')' : ''}: ${s} out of ${mx} — ${gradeM(pct(s, mx))}.${e.notes?.[c.id] ? '\nTeacher’s note: ' + e.notes[c.id] : ''}`) + sign(); return `<div class="li"><div><b>${esc(c.name)}</b><span class="mut sm">${s}/${mx} · ${grade(pct(s, mx))}</span></div>${c.phone ? `<a class="btn wa" href="${esc(waLink(c.phone, msg))}" target="_blank" rel="noopener">${I.wa} ${L('إرسال', 'Send')}</a>` : `<span class="mut sm">${t('لا يوجد رقم', 'No number')}</span>`}</div>`; }).join('')}</div>`});
};
MOD.act = (id, v) => {
  const types = ATYPES[SIDE], a = S.activities.find(x => x.id === id) || {date: today(), classIds: ['all'], type: types[0]};
  const ci = a.classIds || ['all'];
  modal({title: id ? L('تعديل النشاط', 'Edit activity') : L(Q ? 'نشاط أو مسابقة' : 'نشاط جديد', Q ? 'New event' : 'New activity'), wide: true, v, body: `<div class="fg">${lab('اسم النشاط *', 'Title *', `<input name="title" value="${esc(a.title || '')}" placeholder="${t(Q ? 'مثال: مسابقة حفظ جزء عمّ' : 'مثال: رحلة إلى حديقة الحيوان', Q ? 'For example: Juz Amma competition' : 'For example: zoo trip')}">`, 1)}
    ${lab('النوع', 'Type', `<select name="type">${[...new Set([...types, ...(a.type ? [a.type] : [])])].map(x => opt(x, tb(x, EN_WORDS[x] || x), a.type)).join('')}</select>`)}${lab('التاريخ', 'Date', `<input name="date" type="date" value="${esc(a.date || '')}">`)}${lab('الوقت', 'Time', `<input name="time" value="${esc(a.time || '')}" placeholder="${t('مثال: 9 صباحًا', 'For example: 9 am')}">`)}${lab('المكان', 'Place', `<input name="place" value="${esc(a.place || '')}">`)}
    ${lab('الوصف', 'Description', `<textarea name="desc" rows="3">${esc(a.desc || '')}</textarea>`, 1)}${lab(Q ? 'المطلوب من الطالب أو ولي الأمر' : 'المطلوب من الطفل أو ولي الأمر', 'What to bring or do', `<input name="needs" value="${esc(a.needs || '')}" placeholder="${t('مثال: ملابس رياضية، وجبة، اشتراك الرحلة', 'For example: sports clothes, a meal, the trip fee')}">`, 1)}</div>
    <p style="margin:14px 0 6px;font-weight:700">${L(Q ? 'الحلقات المشاركة' : 'الفصول المشاركة', CE('clss') + ' taking part')}</p><div class="checks"><label class="chk"><input type="checkbox" name="classIds" data-multi="1" value="all" ${ci.includes('all') ? 'checked' : ''}> ${t(Q ? 'كل الحلقات' : 'كل الفصول', 'All')}</label>${classes().map(c => `<label class="chk"><input type="checkbox" name="classIds" data-multi="1" value="${esc(c.id)}" ${ci.includes(c.id) ? 'checked' : ''}> ${esc(c.name)}</label>`).join('')}</div>`,
    save: x => { if (!req(x.title, t('اسم النشاط', 'the title'))) return false; if (!x.classIds?.length || x.classIds.includes('all')) x.classIds = ['all']; return id ? put(cp('activities', id), x, 'update') : put(cp('activities', uid()), {...x, done: false}); }});
};
MOD.notifyAct = id => {
  const a = S.activities.find(x => x.id === id); if (!a) return;
  const text = c => tm(`السلام عليكم ورحمة الله، ${nm(c)}\nيسعدنا إبلاغكم بـ ${a.title} يوم ${mFull(a.date)}${a.time ? ' الساعة ' + a.time : ''}${a.place ? ' في ' + a.place : ''}.${a.desc ? '\n' + a.desc : ''}${a.needs ? '\nالمطلوب: ' + a.needs : ''}\nننتظر مشاركة ${c.name}.`, `Dear ${nm(c)},\nWe are pleased to invite you to ${a.title} on ${mFull(a.date)}${a.time ? ' at ' + a.time : ''}${a.place ? ', ' + a.place : ''}.${a.desc ? '\n' + a.desc : ''}${a.needs ? '\nPlease bring: ' + a.needs : ''}\nWe look forward to ${c.name}'s participation.`) + sign();
  const list = actKids(a);
  modal({title: L('إبلاغ', 'Notify') + ': ' + esc(a.title), wide: true, body: `<p class="mut sm" style="margin-bottom:12px">${t(`${list.length} أسرة. كل زر يفتح واتساب برسالة بالاسم.`, `${list.length} families. Each button opens WhatsApp with a personal message.`)}</p><div class="list">${list.map(c => `<div class="li"><div><b>${esc(c.name)}</b><span class="mut sm">${esc(c.parentName || '')} · ${phoneT(c)}</span></div>${c.phone ? `<a class="btn wa" href="${esc(waLink(c.phone, text(c)))}" target="_blank" rel="noopener">${I.wa} ${L('إرسال', 'Send')}</a>` : ''}</div>`).join('') || `<p class="mut">${t('لا يوجد أحد في المشاركين.', 'Nobody is taking part.')}</p>`}</div>`});
};
MOD.prep = () => {
  const list = kids().filter(c => (!UI.pClass || c.classId === UI.pClass) && c.phone);
  modal({title: L('رسائل جاهزة للإرسال', 'Messages ready to send'), wide: true, body: `<p class="mut sm" style="margin-bottom:12px">${t(`${list.length} رسالة. واتساب لا يسمح بالإرسال الجماعي التلقائي، لذلك يفتح كل زر محادثة الأسرة والرسالة جاهزة.`, `${list.length} messages. WhatsApp does not allow automatic bulk sending, so each button opens the family's chat with the message ready.`)}</p><div class="list">${list.map(c => `<div class="li"><div><b>${esc(c.name)}</b><span class="mut sm">${esc(c.parentName || '')} · <span class="ltr">${esc(c.phone)}</span></span></div><a class="btn wa" href="${esc(waLink(c.phone, fill(UI.msg, c) + sign()))}" target="_blank" rel="noopener">${I.wa} ${L('إرسال', 'Send')}</a></div>`).join('') || `<p class="mut">${t('لا توجد أرقام.', 'No numbers.')}</p>`}</div>`});
};
MOD.log = (cid, v) => {
  modal({title: L('تسجيل تواصل', 'Log contact'), v, body: `<div class="fg">${lab(Q ? 'الطالب *' : 'الطفل *', CE('kid') + ' *', `<select name="childId">${opt('', tb('اختر', 'Choose'), cid)}${kids().map(c => opt(c.id, c.name + (cls(c.classId) ? ' – ' + cls(c.classId).name : ''), cid)).join('')}</select>`, 1)}${lab('النوع', 'Type', `<select name="kind">${Object.entries(KINDS).map(([k, n]) => opt(k, tb(...n), 'call')).join('')}</select>`)}${lab('التاريخ', 'Date', `<input name="date" type="date" value="${today()}">`)}${lab('الموضوع', 'Topic', '<input name="topic">', 1)}${lab('التفاصيل', 'Details', '<textarea name="note" rows="3"></textarea>', 1)}</div><label class="chk"><input type="checkbox" name="follow"> ${L('تحتاج متابعة لاحقًا', 'Needs follow-up')}</label>`,
    save: x => { if (!req(x.childId, t(Q ? 'الطالب' : 'الطفل', 'a ' + E('kid')))) return false; return put(cp('contacts', uid()), {...x, at: Date.now()}); }});
};
MOD.pay = (a, v) => {
  const pre = MOD.pay.pre || {}; MOD.pay.pre = null;
  const cid = pre.id || '', m = pre.m || UI.fMonth || today().slice(0, 7), c = kid(cid);
  const amt = pre.amt !== undefined ? pre.amt : (c ? feeRow(c, m).rem || '' : '');
  modal({title: L('تسجيل دفعة', 'Record payment'), v, body: `<div class="fg">
    ${lab(Q ? 'الطالب *' : 'الطفل *', CE('kid') + ' *', `<select name="childId" id="payKid">${opt('', tb('اختر', 'Choose'), cid)}${kids().map(k => opt(k.id, k.name + (cls(k.classId) ? ' – ' + cls(k.classId).name : ''), cid)).join('')}</select>`, 1)}
    ${lab('البند', 'Item', `<select name="kind" id="payKind">${Object.entries(PK).map(([k, n]) => opt(k, tb(...n), 'monthly')).join('')}</select>`)}
    ${lab('عن شهر', 'For month', `<select name="month" id="payMonth">${feeMonths().map(x => opt(x, fmtM(x), m)).join('')}</select>`)}
    ${lab('المبلغ *', 'Amount *', `<input name="amount" type="number" min="0" step="any" inputmode="decimal" value="${esc(amt)}">`)}
    ${lab('تاريخ الدفع', 'Date paid', `<input name="date" type="date" value="${today()}">`)}
    ${lab('طريقة الدفع', 'Paid by', `<select name="method">${METHODS.map(x => opt(x, tb(x, EN_WORDS[x] || x), 'نقدي')).join('')}</select>`)}
    ${lab('ملاحظة', 'Note', `<input name="note" placeholder="${t('مثال: خصم الإخوة، القسط الأول', 'For example: sibling discount, first instalment')}">`, 1)}</div>
    <p class="mut sm" id="payHint" style="margin-top:10px">${c ? esc(payHint(c, m)) : ''}</p>`,
    saveLabel: t('حفظ الدفعة', 'Save payment'),
    save: async x => {
      if (!req(x.childId, t(Q ? 'الطالب' : 'الطفل', 'a ' + E('kid')))) return false;
      const amount = Number(x.amount); if (!(amount > 0)) { toast(t('يرجى إدخال المبلغ', 'Please enter the amount')); return false; }
      const id = uid(), data = {...x, amount, date: x.date || today(), at: Date.now()};
      if (await put(cp('payments', id), data)) { lastPay = {...data, id}; toast(t('تم تسجيل الدفعة', 'Payment recorded')); openM('receipt', id); }
      return false;
    }});
};
const payHint = (c, m) => { const x = feeRow(c, m); return x.fee ? t(`مصروفات ${fmtM(m)}: ${money(x.fee)} · المدفوع ${money(x.paid)} · المتبقي ${money(x.rem)}`, `Fee for ${fmtM(m)}: ${money(x.fee)} · paid ${money(x.paid)} · remaining ${money(x.rem)}`) : t('لم تُحدد مصروفات شهرية له أو لمجموعته.', 'No monthly fee is set for this ' + E('kid') + ' or their ' + E('cls') + '.'); };
function payPick() {
  const f = $('#mf'); if (!f) return; const c = kid(f.elements.childId.value), m = f.elements.month.value;
  $('#payHint').textContent = c ? payHint(c, m) : '';
  if (c && f.elements.kind.value === 'monthly') f.elements.amount.value = feeRow(c, m).rem || '';
}
MOD.receipt = id => {
  const p = S.payments.find(x => x.id === id) || (lastPay?.id === id ? lastPay : null); if (!p) return;
  const c = kid(p.childId), txt = receiptText(p);
  modal({title: L('إيصال', 'Receipt') + ' ' + esc(rno(p)), body: `<pre class="rcpt" dir="auto">${esc(txt)}</pre><div class="row" style="margin-top:14px">${c?.phone ? `<a class="btn wa" href="${esc(waLink(c.phone, txt))}" target="_blank" rel="noopener">${I.wa} ${L('إرسال لولي الأمر', 'Send to parent')}</a>` : ''}<button type="button" class="btn pri" data-act="printRcpt" data-id="${esc(id)}">${I.print} ${L('طباعة', 'Print')}</button>${dl ? `<button type="button" class="btn" data-act="saveRcpt" data-id="${esc(id)}">${I.down} ${L('حفظ كملف', 'Save as file')}</button>` : ''}<button type="button" class="btn" data-act="copyRcpt" data-id="${esc(id)}">${I.copy} ${L('نسخ', 'Copy')}</button><button type="button" class="btn ghost" data-act="close">${L('تم', 'Done')}</button></div>`});
};
MOD.remind = () => {
  const m = UI.fMonth, list = kids().filter(c => due(c, m) && (!UI.feeClass || c.classId === UI.feeClass)).map(c => feeRow(c, m)).filter(x => x.rem > 0 && x.c.phone);
  modal({title: L(`تذكير بمصروفات ${esc(fmtM(m))}`, `Fees reminder · ${esc(fmtM(m))}`), wide: true, body: `<p class="mut sm" style="margin-bottom:12px">${t(`${list.length} أسرة عليها مبالغ. كل زر يفتح واتساب برسالة فيها المبلغ المتبقي.`, `${list.length} families owe money. Each button opens WhatsApp with the remaining amount.`)}</p><div class="list">${list.map(x => `<div class="li"><div><b>${esc(x.c.name)}</b><span class="mut sm">${t('المتبقي', 'Remaining')} ${esc(money(x.rem))} · <span class="ltr">${esc(x.c.phone)}</span></span></div><a class="btn wa" href="${esc(waLink(x.c.phone, msgFee(x)))}" target="_blank" rel="noopener">${I.wa} ${L('إرسال', 'Send')}</a></div>`).join('')}</div>`});
};
const IMPL = {name: ['الاسم', 'Name'], gender: ['النوع', 'Gender'], class: ['الفصل / الحلقة', 'Class / circle'], birth: ['تاريخ الميلاد', 'Date of birth'], parentName: ['ولي الأمر', 'Parent'], relation: ['صلة القرابة', 'Relation'], phone: ['الهاتف', 'Phone'], phone2: ['هاتف آخر', 'Phone 2'], address: ['العنوان', 'Address'], health: ['ملاحظات صحية', 'Health'], notes: ['ملاحظات', 'Notes'], fee: ['المصروفات', 'Fee'], joined: ['تاريخ الالتحاق', 'Joined'], level: ['المستوى', 'Level'], juz: ['الأجزاء', 'Juz'], target: ['الهدف', 'Target']};
MOD.imp = () => {
  const X = IMP; if (!X) return;
  const nw = X.items.filter(x => !x.dup), dup = X.items.length - nw.length;
  const newCls = [...new Set(nw.map(x => x.cls).filter(n => n && !S.classes.some(c => normH(c.name) === normH(n))))];
  modal({title: L('معاينة الاستيراد', 'Import preview') + ' · ' + esc(Q ? QNAME() : t('الحضانة', 'Nursery')), wide: true, body: `<div class="chips" style="margin-bottom:10px"><span class="chip p">${t(`${nw.length} جديد`, `${nw.length} new`)}</span>${dup ? `<span class="chip l">${t(`${dup} موجود بالفعل ولن يُضاف`, `${dup} already listed, skipped`)}</span>` : ''}${newCls.length ? `<span class="chip">${t(Q ? 'حلقات جديدة: ' : 'فصول جديدة: ', 'New ' + E('clss') + ': ')}${esc(newCls.join('، '))}</span>` : ''}</div>
    <p class="mut sm" style="margin-bottom:10px">${t('الأعمدة التي تم التعرف عليها', 'Columns recognized')}: ${esc(X.cols.filter(k => IMPL[k]).map(k => t(...IMPL[k])).join('، '))}</p>
    <div class="scroll" style="max-height:52vh"><table class="tbl"><thead><tr><th>#</th><th>${L('الاسم', 'Name')}</th><th>${L(Q ? 'الحلقة' : 'الفصل', CE('cls'))}</th><th>${L('ولي الأمر', 'Parent')}</th><th>${L('الهاتف', 'Phone')}</th><th>${L('الميلاد', 'Birth')}</th><th>${L(Q ? 'الأجزاء' : 'المستوى', Q ? 'Juz' : 'Level')}</th></tr></thead><tbody>${X.items.slice(0, 200).map((x, i) => `<tr${x.dup ? ' style="opacity:.55"' : ''}><td>${i + 1}</td><td><b>${esc(x.d.name)}</b>${x.dup ? ` <span class="chip l">${t('مكرر', 'duplicate')}</span>` : ''}</td><td>${esc(x.cls)}</td><td>${esc(x.d.parentName)}</td><td><span class="ltr">${esc(x.d.phone)}</span></td><td>${esc(x.d.birth)}</td><td>${esc(Q ? x.juz.slice().sort((a, b) => b - a).join('، ') : x.level)}</td></tr>`).join('')}</tbody></table></div>${X.items.length > 200 ? `<p class="mut sm">${t('يظهر أول 200 صف فقط، وسيتم استيراد الكل.', 'Only the first 200 rows are shown; all will be imported.')}</p>` : ''}`,
    saveLabel: t(`استيراد ${nw.length}`, `Import ${nw.length}`),
    save: () => doImport()});
};
