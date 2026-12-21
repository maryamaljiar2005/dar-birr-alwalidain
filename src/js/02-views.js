/* ---------- render ---------- */
let rq = 0;
function render() { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; doRender(); }); }
function typing(a) { return a && a.matches?.('input[type=text],input[type=search],input[type=tel],input[type=number],input:not([type]),textarea'); }
const TABS = () => [
  ['home', 'الرئيسية', 'Home'],
  ['attendance', 'الحضور والغياب', 'Attendance'],
  ['children', Q ? 'الطلاب' : 'الأطفال', Q ? 'Students' : 'Children'],
  ['classes', Q ? 'الحلقات' : 'الفصول', Q ? 'Circles' : 'Classes'],
  Q ? ['hifz', 'الحفظ والأجزاء', 'Memorization'] : ['curriculum', 'المنهج والكتب', 'Curriculum'],
  ['exams', 'الاختبارات', 'Exams'],
  ['activities', Q ? 'الأنشطة والمسابقات' : 'الأنشطة', Q ? 'Events' : 'Activities'],
  ['fees', 'المصاريف', 'Fees'],
  ['parents', 'أولياء الأمور', 'Parents'],
  ['reports', 'التقارير', 'Reports'],
  ['data', 'البيانات', 'Data']
];
function renderNav() {
  const k = SIDE + LANG;
  if (navKey !== k) { navKey = k; $('#tabs').innerHTML = TABS().map(([h, a, e]) => `<a href="#${h}">${L(a, e)}</a>`).join(''); }
  document.querySelectorAll('#tabs a').forEach(x => x.getAttribute('href') === '#' + UI.view ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  $('#sideN').setAttribute('aria-pressed', !Q); $('#sideQ').setAttribute('aria-pressed', Q);
}
function doRender() {
  const a = document.activeElement, main = $('#main');
  if (main.contains(a) && typing(a)) { pendingR = true; return; }
  pendingR = false;
  const fid = main.contains(a) ? a.id : '';
  const r = document.documentElement, home = UI.view === 'start';
  r.dataset.view = home ? 'start' : ''; r.dataset.side = home ? 'n' : SIDE;
  $('#nName').textContent = NAME();
  $('#nDate').textContent = (home ? '' : (Q ? QNAME() : t('الحضانة', 'Nursery')) + ' · ') + fmtFull(today());
  $('#foot').innerHTML = `<b>${esc(NAME())}</b><span>${home ? L('الحضانة ودار القرآن في برنامج واحد', 'The nursery and the Quran school in one app') : Q ? L('دار القرآن: الحضور، الحفظ والأجزاء، التسميع، الاختبارات، المصاريف والتواصل مع أولياء الأمور', 'Quran school: attendance, memorization, recitation, exams, fees and parents') : L('الحضانة: الحضور، المنهج، الاختبارات، الأنشطة، المصاريف والتواصل مع أولياء الأمور', 'Nursery: attendance, curriculum, exams, activities, fees and parents')}</span>`;
  renderNav();
  let h = '';
  if (nodb) h = LOCAL ? `<div class="card empty"><b>${t('تعذّر فتح التخزين على هذا الجهاز', 'Storage could not be opened on this device')}</b>${t('افتح الملف بمتصفح Microsoft Edge أو Google Chrome (زر الفأرة الأيمن على الملف ← فتح باستخدام).', 'Open the file in Microsoft Edge or Google Chrome (right-click the file → Open with).')}</div>` : `<div class="card empty"><b>${t('تعذّر الوصول إلى قاعدة البيانات', 'The database could not be reached')}</b>${t('افتح هذه الصفحة من رابطها على claude.ai وأنت مسجّل الدخول حتى تُحفظ البيانات وتظهر.', 'Open this page from its claude.ai link while signed in so data can be saved and shown.')}</div>`;
  else if (home) h = V.start();
  else if (!loaded) h = `<div class="loading">${stale ? t('تعذّر الوصول إلى البيانات حتى الآن. تحقق من الاتصال، وستظهر البيانات فور وصولها.', 'The data could not be reached yet. Check the connection; it will appear as soon as it arrives.') : t('جارٍ تحميل البيانات…', 'Loading data…')}</div>`;
  else h = (stale ? `<div class="note">${t('قد لا تكون هذه أحدث البيانات، جارٍ محاولة الاتصال.', 'This may not be the latest data; trying to connect.')}</div>` : '') + (V[UI.view] || V.home)();
  if (UPD.ready && !nodb) h = `<div class="note row between upd"><span>${t(`نسخة جديدة من البرنامج جاهزة (${buildT(UPD.ready.build)})${updNotes(UPD.ready.notes) ? ': ' + updNotes(UPD.ready.notes) : ''}. تفتح تلقائيًا في المرة القادمة، أو اضغط «تحديث الآن».`, `A new version of the app is ready (${buildT(UPD.ready.build)})${updNotes(UPD.ready.notes) ? ': ' + updNotes(UPD.ready.notes) : ''}. It opens automatically next time, or press "Update now".`).replace(/[<>&]/g, c => ({'<': '&lt;', '>': '&gt;', '&': '&amp;'}[c]))}</span><button class="btn pri" data-act="updNow">${L('تحديث الآن', 'Update now')}</button></div>` + h;
  // the iPhone copy opened in Safari: it works offline and keeps its data only once it is added to the home screen and opened from there
  if (window.DAR_PWA && IOS && !navigator.standalone && UI.view === 'start') h = `<div class="note">${t('عشان البرنامج يشتغل من غير إنترنت ويحفظ بياناته على الآيفون: اضغط زر «مشاركة» في Safari، ثم «إضافة إلى الشاشة الرئيسية»، وافتحه بعد كده من الأيقونة دايمًا.', 'To use the app offline and keep its data on this iPhone: tap Share in Safari, then "Add to Home Screen", and always open it from that icon.')}</div>` + h;
  main.innerHTML = h;
  if (fid) { const el = document.getElementById(fid); if (el) el.focus({preventScroll: true}); }
  if (M?.refresh && !M.dirty) {
    const mb = $('#mb'), f = mb?.contains(document.activeElement) && typing(document.activeElement);
    if (mb && !f) { const st = mb.scrollTop; mb.innerHTML = M.refresh(); mb.scrollTop = st; }
  }
}
document.addEventListener('focusout', () => { if (pendingR) setTimeout(render, 0); });

/* ---------- views ---------- */
const V = {};
const segbar = (r, total) => `<div class="segbar" role="img" aria-label="${esc(['p', 'a', 'l', 'x'].map(k => t(ST[k][0], ST[k][1]) + ' ' + r[k]).join('، '))}">${['p', 'l', 'x', 'a'].map(k => r[k] ? `<span class="${k}" style="width:${r[k] * 100 / total}%"></span>` : '').join('')}</div>`;
const keys = r => `<div class="keys">${['p', 'a', 'l', 'x'].map(k => `<span><i class="dot ${k}"></i>${t(...ST[k])} ${r[k]}</span>`).join('')}<span><i class="dot u"></i>${t('لم يُسجَّل', 'Not taken')} ${r.u}</span></div>`;
const emptyCard = (b, txt, btn = '') => `<div class="card empty"><b>${b}</b>${txt}${btn ? `<div class="row" style="justify-content:center;margin-top:12px">${btn}</div>` : ''}</div>`;
const addKidBtn = (extra = '') => `<button class="btn pri" data-act="addChild"${extra}>${I.plus} ${L(Q ? 'إضافة طالب' : 'إضافة طفل', Q ? 'Add student' : 'Add child')}</button>`;
const addClsBtn = () => `<button class="btn pri" data-act="addClass">${I.plus} ${L(Q ? 'إضافة حلقة' : 'إضافة فصل', Q ? 'Add circle' : 'Add class')}</button>`;
const allCls = () => tb(Q ? 'كل الحلقات' : 'كل الفصول', Q ? 'All circles' : 'All classes');
const noCls = () => t(Q ? 'بدون حلقة' : 'بدون فصل', Q ? 'No circle' : 'No class');
const phoneT = c => `<span class="ltr">${esc(c.phone || t('لا يوجد رقم', 'No number'))}</span>`;

V.home = () => {
  if (!S.classes.length && !S.children.length) return startHere();
  const lb = Number(lsGet('backup')) || 0, lbT = lb ? esc(fmtFull(ds(new Date(lb)))) : '';
  const bnote = LOCAL && !SYNC.linked() && (SN.children.length || SQ.children.length) && Date.now() - lb > 7 * 864e5 ? `<div class="note row between"><span>${t(`البيانات محفوظة على هذا الجهاز فقط. ${lb ? 'آخر نسخة احتياطية: ' + lbT : 'لم تُحفظ نسخة احتياطية بعد'}. احفظ نسخة على فلاشة أو Google Drive كل أسبوع.`, `Data is saved on this device only. ${lb ? 'Last backup: ' + lbT : 'No backup yet'}. Save a copy to a USB stick or Google Drive every week.`)}</span><button class="btn" data-act="backup">${I.down} ${L('حفظ نسخة احتياطية', 'Save a backup')}</button></div>` : '';
  const td = today(), all = kids(), r = dayStats(all, td), m = td.slice(0, 7);
  const crs = classes().map(c => {
    const k = kidsOf(c.id), s = dayStats(k, td), n = k.length || 1;
    return `<a class="crow" href="#attendance" data-act="goAtt" data-id="${esc(c.id)}"><div><b>${esc(c.name)}</b><div class="mut sm">${esc(c.teacher || t(Q ? 'بدون محفّظ' : 'بدون معلمة', 'No teacher'))}</div></div><div class="bar">${['p', 'l', 'x', 'a'].map(x => s[x] ? `<span class="${x}" style="width:${s[x] * 100 / n}%"></span>` : '').join('')}</div><span class="sm">${s.u === k.length ? `<span class="chip">${t('لم يُسجَّل بعد', 'Not taken yet')}</span>` : t(`${s.p + s.l} من ${k.length}`, `${s.p + s.l} of ${k.length}`)}</span></a>`;
  }).join('');
  const absent = all.filter(c => mk(c.id, td) === 'a');
  const alerts = all.map(c => ({c, s: streak(c.id)})).filter(o => o.s.n >= 3);
  const follow = S.contacts.filter(c => c.follow);
  let mp = 0, mn = 0; all.forEach(c => { const s = monthStats(c.id, m); mp += s.p + s.l; mn += s.n; });
  const fr = all.filter(c => due(c, m)).map(c => feeRow(c, m)), fRem = fr.reduce((s, x) => s + x.rem, 0), fN = fr.filter(x => x.rem > 0).length;
  let extra1, extra2, quiet = [];
  if (Q) {
    const jz = all.reduce((s, c) => s + juzN(c), 0), ms = S.hifz.filter(h => (h.date || '').startsWith(m));
    const newA = ms.filter(h => h.type === 'new').reduce((s, h) => s + ayahs(h), 0);
    extra1 = `<a class="stat" href="#hifz"><b>${all.length ? Math.round(jz * 10 / all.length) / 10 : '—'}</b><span>${L('متوسط الأجزاء المحفوظة', 'Average juz memorized')}</span></a>`;
    extra2 = `<a class="stat" href="#hifz"><b>${newA}</b><span>${L(`آية حفظ جديد في ${esc(fmtM(m))}`, `new ayahs in ${esc(fmtM(m))}`)}</span></a>`;
    const wk = addDays(td, -7);
    quiet = all.map(c => ({c, h: sessOf(c.id)[0]})).filter(o => o.h && o.h.date < wk).slice(0, 8);
  } else {
    let bm = 0; S.children.forEach(c => Object.values(c.books || {}).forEach(d => { if (d && String(d).startsWith(m)) bm++; }));
    extra1 = `<div class="stat"><b>${S.classes.length}</b><span>${L('فصل', 'classes')}</span></div>`;
    extra2 = `<div class="stat"><b>${bm}</b><span>${L('كتاب سُلِّم هذا الشهر', 'books handed out this month')}</span></div>`;
  }
  const soon = [
    ...S.activities.filter(a => a.date >= td && a.date <= addDays(td, 21)).map(a => ({d: a.date, t: a.title, k: wT(a.type || 'نشاط'), h: '#activities'})),
    ...S.exams.filter(e => e.date >= td && e.date <= addDays(td, 21)).map(e => ({d: e.date, t: e.title, k: t('اختبار', 'Exam') + (cls(e.classId) ? ' · ' + cls(e.classId).name : ''), h: '#exams'}))
  ].sort((a, b) => a.d < b.d ? -1 : 1);
  return `${bnote}
  <section class="house">
    <div class="box"><p class="gable">${esc(fmtD(td, {weekday: 'long', day: 'numeric', month: 'long'}))}</p>
      <div class="row between">
        <div class="big"><span class="n">${r.p + r.l}</span><span class="of">${t(`حاضرون اليوم من ${all.length} ${Q ? 'طالب' : 'طفل'}`, `present today out of ${all.length}`)}</span></div>
        <a class="btn pri" href="#attendance">${I.check} ${L('تسجيل الحضور', 'Take attendance')}</a>
      </div>
      ${segbar(r, all.length || 1)}${keys(r)}
      <div class="crows">${crs || `<p class="mut">${t(Q ? 'لا توجد حلقات بعد.' : 'لا توجد فصول بعد.', Q ? 'No circles yet.' : 'No classes yet.')}</p>`}</div>
    </div>
  </section>
  <div class="stats">
    <div class="stat"><b>${all.length}</b><span>${L(Q ? 'طالب مسجّل' : 'طفل مسجّل', Q ? 'students enrolled' : 'children enrolled')}</span></div>
    ${Q ? `<div class="stat"><b>${S.classes.length}</b><span>${L('حلقة', 'circles')}</span></div>` : extra1}
    <div class="stat"><b>${mn ? pct(mp, mn) + '%' : '—'}</b><span>${L(`نسبة الحضور في ${esc(fmtM(m))}`, `attendance in ${esc(fmtM(m))}`)}</span></div>
    ${Q ? extra1 + extra2 : extra2}
    <div class="stat ${alerts.length ? 'hot' : ''}"><b>${alerts.length}</b><span>${L('غياب متكرر (3 أيام فأكثر)', 'absent 3+ days in a row')}</span></div>
    ${fr.some(x => x.fee) ? `<a class="stat m ${fRem ? 'hot' : ''}" href="#fees"><b>${esc(money(fRem))}</b><span>${L(`متبقي من مصاريف الشهر (${fN} أسرة)`, `fees still due this month (${fN} families)`)}</span></a>` : ''}
  </div>
  <div class="cols sec">
    <section class="card"><div class="row between"><h3>${L('غائبون اليوم', 'Absent today')}</h3><span class="chip a">${absent.length}</span></div>
      <div class="list" style="margin-top:12px">${absent.map(c => `<div class="li"><div><b>${esc(c.name)}</b><span class="mut sm">${esc(cls(c.classId)?.name || '')} · ${phoneT(c)}</span></div>${c.phone ? `<a class="btn wa" href="${esc(waLink(c.phone, msgAbsent(c, td)))}" target="_blank" rel="noopener">${I.wa} ${L('إبلاغ ولي الأمر', 'Tell the parent')}</a>` : ''}</div>`).join('') || `<p class="mut">${t('لا يوجد غياب مسجّل اليوم.', 'No absences recorded today.')}</p>`}</div>
    </section>
    <section class="card"><h3>${L('يحتاج متابعة', 'Needs follow-up')}</h3>
      <div class="list" style="margin-top:12px">
      ${alerts.map(o => `<div class="li"><div><b>${esc(o.c.name)}</b><span class="mut sm">${t(`غائب ${o.s.n} أيام متتالية · آخر تسجيل ${esc(fmtD(o.s.last))}`, `Absent ${o.s.n} days in a row · last record ${esc(fmtD(o.s.last))}`)}</span></div><button class="btn" data-act="child" data-id="${esc(o.c.id)}">${L('الملف', 'File')}</button></div>`).join('')}
      ${quiet.map(o => `<div class="li"><div><b>${esc(o.c.name)}</b><span class="mut sm">${t(`لم يُسمّع منذ ${esc(fmtD(o.h.date))}`, `No recitation since ${esc(fmtD(o.h.date))}`)}</span></div><button class="btn" data-act="sess" data-id="${esc(o.c.id)}">${L('تسميع', 'Recite')}</button></div>`).join('')}
      ${follow.slice(0, 8).map(x => `<div class="li"><div><b>${esc(kid(x.childId)?.name || t('اسم محذوف', 'Deleted'))}</b><span class="mut sm">${esc(kindT(x.kind))} · ${esc(x.topic || '')} · ${esc(fmtD(x.date))}</span></div><button class="btn" data-act="followDone" data-id="${esc(x.id)}">${I.check} ${L('تمت', 'Done')}</button></div>`).join('')}
      ${!alerts.length && !follow.length && !quiet.length ? `<p class="mut">${t('لا توجد متابعات مفتوحة.', 'Nothing to follow up.')}</p>` : ''}
      </div>
    </section>
  </div>
  <section class="sec"><h2>${L('القادم خلال 3 أسابيع', 'Coming up in the next 3 weeks')}</h2>
    <div class="list">${soon.map(s => `<a class="li" style="text-decoration:none" href="${s.h}"><div><b>${esc(s.t)}</b><span class="mut sm">${esc(s.k)}</span></div><span class="chip">${esc(fmtD(s.d, {weekday: 'long', day: 'numeric', month: 'long'}))}</span></a>`).join('') || `<p class="mut">${t('لا توجد أنشطة أو اختبارات قادمة. يمكن إضافتها من صفحتي الأنشطة والاختبارات.', 'No upcoming activities or exams. Add them from the Activities and Exams pages.')}</p>`}</div>
  </section>`;
};
function startHere() {
  const st = Q ? [
    [L('الحلقات', 'Circles'), t('اسم كل حلقة والمحفّظ المسؤول عنها.', 'Each circle and its teacher.'), addClsBtn()],
    [L('الطلاب وأولياء الأمور', 'Students and parents'), t('بيانات الطالب ورقم ولي الأمر، أو استيرادهم مرة واحدة من Excel.', 'Student details and a parent number, or import them all from Excel.'), addKidBtn() + `<a class="btn" href="#data">${I.up} ${L('استيراد من Excel', 'Import from Excel')}</a>`],
    [L('الحضور اليومي', 'Daily attendance'), t('حاضر، غائب، متأخر أو بعذر، وإبلاغ ولي الأمر برسالة جاهزة.', 'Present, absent, late or excused, with a ready message to the parent.'), `<a class="btn" href="#attendance">${L('صفحة الحضور', 'Attendance')}</a>`],
    [L('التسميع والأجزاء', 'Recitation and juz'), t('سجّل ما سمّعه كل طالب من سورة وآية إلى سورة وآية، والأجزاء التي أتمّها.', 'Record what each student recited, from surah and ayah to surah and ayah, and the juz completed.'), `<a class="btn" href="#hifz">${L('الحفظ والأجزاء', 'Memorization')}</a>`]
  ] : [
    [L('الفصول', 'Classes'), t('اسم كل فصل والمعلمة المسؤولة عنه.', 'Each class and its teacher.'), addClsBtn()],
    [L('المنهج والكتب', 'Curriculum and books'), t('المستويات، وكتب كل مستوى، وخطة الموضوعات.', 'Levels, the books of each level, and the topic plan.'), `<a class="btn" href="#curriculum">${L('فتح المنهج', 'Open curriculum')}</a>`],
    [L('الأطفال وأولياء الأمور', 'Children and parents'), t('بيانات الطفل ورقم ولي الأمر، أو استيرادهم مرة واحدة من Excel.', 'Child details and a parent number, or import them all from Excel.'), addKidBtn() + `<a class="btn" href="#data">${I.up} ${L('استيراد من Excel', 'Import from Excel')}</a>`],
    [L('الحضور اليومي', 'Daily attendance'), t('حاضر، غائب، متأخر أو بعذر، وإبلاغ ولي الأمر برسالة جاهزة.', 'Present, absent, late or excused, with a ready message to the parent.'), `<a class="btn" href="#attendance">${L('صفحة الحضور', 'Attendance')}</a>`]
  ];
  return `<section class="house">
  <div class="box"><p class="gable">${Q ? L(`أهلًا بكم في ${esc(QNAME())}`, 'Welcome to the Quran school') : L('أهلًا بكم في نظام الحضانة', 'Welcome to the nursery system')}</p><h2>${L('لنبدأ بتجهيز النظام', "Let's set things up")}</h2><p class="mut" style="margin-top:6px">${t(`أربع خطوات بالترتيب، وبعدها يصبح تسجيل الحضور اليومي ضغطة واحدة لكل ${Q ? 'طالب' : 'طفل'}.`, `Four steps in order. After that, daily attendance is one tap per ${E('kid')}.`)}</p>
  <ol class="steps">${st.map((s, i) => `<li><span class="num">${i + 1}</span><b>${s[0]}</b><span class="mut">${s[1]}</span><div class="row">${s[2]}</div></li>`).join('')}</ol></div></section>`;
}

V.attendance = () => {
  const cl = classes(), H = `<h2>${L('الحضور والغياب', 'Attendance')}</h2>`;
  if (!cl.length) return `<div class="vhead">${H}</div>` + emptyCard(t(Q ? 'لا توجد حلقات بعد' : 'لا توجد فصول بعد', Q ? 'No circles yet' : 'No classes yet'), t(Q ? 'أضف الحلقات أولًا، ثم سجّل الطلاب في كل حلقة.' : 'أضف الفصول أولًا، ثم سجّل الأطفال في كل فصل.', Q ? 'Add circles first, then add students to each circle.' : 'Add classes first, then add children to each class.'), addClsBtn());
  if (!cls(UI.attClass)) UI.attClass = cl[0].id;
  const d = UI.attDate, list = kidsOf(UI.attClass), r = dayStats(list, d), c = cls(UI.attClass);
  const absent = list.filter(k => mk(k.id, d) === 'a' || mk(k.id, d) === 'l');
  return `<div class="vhead"><div>${H}<p>${esc(fmtFull(d))}</p></div>
    <div class="datebar"><button class="btn icon flip" data-act="day" data-n="-1" aria-label="${t('اليوم السابق', 'Previous day')}">${I.prev}</button><input type="date" id="attDate" value="${esc(d)}" min="${YS}" max="${today()}" aria-label="${t('التاريخ', 'Date')}"><button class="btn icon flip" data-act="day" data-n="1" aria-label="${t('اليوم التالي', 'Next day')}" ${d >= today() ? 'disabled' : ''}>${I.next}</button>${d !== today() ? `<button class="btn" data-act="day" data-n="0">${L('اليوم', 'Today')}</button>` : ''}</div></div>
  <div class="pills" role="group" aria-label="${t(Q ? 'الحلقة' : 'الفصل', CE('cls'))}">${cl.map(x => `<button class="pill" data-act="attClass" data-id="${esc(x.id)}" aria-pressed="${x.id === UI.attClass}">${esc(x.name)} <span class="mut">${kidsOf(x.id).length}</span></button>`).join('')}</div>
  <section class="card sec">
    <div class="row between"><div><h3>${esc(c.name)}</h3><span class="mut sm">${esc(c.teacher || '')}</span></div>
      <div class="row"><button class="btn" data-act="markAll" data-v="p" ${list.length ? '' : 'disabled'}>${I.check} ${L('الكل حاضر', 'All present')}</button><button class="btn ghost" data-act="markAll" data-v="" ${list.length ? '' : 'disabled'}>${L('مسح التسجيل', 'Clear')}</button></div></div>
    ${segbar(r, list.length || 1)}${keys(r)}
    <div style="margin-top:10px">${list.map(k => {
      const v = mk(k.id, d);
      return `<div class="arow"><div><b>${esc(k.name)}</b><div class="mut sm">${v ? stT(v, k) : t('لم يُسجَّل', 'Not taken')}${streak(k.id).n >= 3 && v === 'a' ? ' · ' + t('غياب متكرر', 'repeated absence') : ''}</div></div><div class="seg">${['p', 'a', 'l', 'x'].map(s => `<button class="${s}${v === s ? ' on' : ''}" data-act="mark" data-id="${esc(k.id)}" data-v="${s}" aria-pressed="${v === s}">${L(...ST[s])}</button>`).join('')}</div></div>`;
    }).join('') || `<div class="empty"><b>${t(Q ? 'لا يوجد طلاب في هذه الحلقة' : 'لا يوجد أطفال في هذا الفصل', Q ? 'No students in this circle' : 'No children in this class')}</b><div style="margin-top:10px">${addKidBtn(` data-cls="${esc(UI.attClass)}"`)}</div></div>`}</div>
  </section>
  ${absent.length ? `<section class="card sec"><h3>${L('إبلاغ أولياء أمور الغائبين والمتأخرين', 'Tell the parents of absent and late ' + E('kids'))}</h3><p class="mut sm" style="margin-bottom:12px">${t(`كل زر يفتح واتساب برسالة جاهزة باسم ${Q ? 'الطالب' : 'الطفل'}، راجعها ثم اضغط إرسال من واتساب.`, `Each button opens WhatsApp with a ready message. Check it, then press send in WhatsApp.`)}</p>
    <div class="list">${absent.map(k => `<div class="li"><div><b>${esc(k.name)}</b><span class="mut sm">${esc(k.parentName || '')} · ${phoneT(k)}</span></div>${k.phone ? `<a class="btn wa" href="${esc(waLink(k.phone, mk(k.id, d) === 'a' ? msgAbsent(k, d) : msgLate(k, d)))}" target="_blank" rel="noopener">${I.wa} ${L('واتساب', 'WhatsApp')}</a><button class="btn ghost" data-act="logQuick" data-id="${esc(k.id)}" data-topic="${esc(mk(k.id, d) === 'a' ? t('إبلاغ بالغياب', 'Absence notice') : t('إبلاغ بالتأخير', 'Late notice'))}">${L('تسجيل أنه تم الإبلاغ', 'Mark as told')}</button>` : ''}</div>`).join('')}</div></section>` : ''}`;
};
function msgAbsent(c, d) {
  return tm(`السلام عليكم ورحمة الله، ${nm(c)}\nنحيطكم علمًا بأن ${c.name} ${G(c, 'غائب', 'غائبة')} اليوم ${mFull(d)}${Q ? ' عن حلقة التحفيظ' : ''}.\nنتمنى ${G(c, 'أن يكون', 'أن تكون')} بخير، ونرجو إبلاغنا بسبب الغياب.`,
    `Dear ${nm(c)},\nWe would like to let you know that ${c.name} is absent today, ${mFull(d)}${Q ? ', from the Quran circle' : ''}.\nWe hope ${G(c, 'he', 'she')} is well. Please let us know the reason for the absence.`) + sign();
}
function msgLate(c, d) {
  return tm(`السلام عليكم ورحمة الله، ${nm(c)}\nنود إبلاغكم بأن ${c.name} ${G(c, 'حضر متأخرًا', 'حضرت متأخرة')} اليوم ${mFull(d)}.\nنرجو الحرص على الحضور في الموعد حتى لا ${G(c, 'يفوته', 'يفوتها')} ${Q ? 'وقت التسميع' : 'نشاط الصباح'}.`,
    `Dear ${nm(c)},\n${c.name} arrived late today, ${mFull(d)}.\nPlease make sure ${G(c, 'he', 'she')} arrives on time so as not to miss ${Q ? 'the recitation time' : 'the morning activity'}.`) + sign();
}

V.children = () => {
  return `<div class="vhead"><div><h2>${L(Q ? 'الطلاب' : 'الأطفال', CE('kids'))}</h2><p>${Q ? t('اضغط على أي طالب لفتح ملفه: البيانات، الحضور، الحفظ والأجزاء، الاختبارات، المصاريف والتواصل.', 'Tap a student to open their file: details, attendance, memorization, exams, fees and contact.') : t('اضغط على أي طفل لفتح ملفه: البيانات، الحضور، الاختبارات، الكتب والمستوى، والتواصل.', 'Tap a child to open their file: details, attendance, exams, books and level, and contact.')}</p></div><div class="row">${addKidBtn()}<a class="btn" href="#data">${I.up} ${L('استيراد من Excel', 'Import from Excel')}</a></div></div>
  <div class="toolbar"><input type="search" id="q" value="${esc(UI.q)}" placeholder="${t('بحث بالاسم أو ولي الأمر أو الرقم', 'Search by name, parent or number')}" aria-label="${t('بحث', 'Search')}">
    <select id="fClass" aria-label="${t(Q ? 'الحلقة' : 'الفصل', CE('cls'))}">${opt('', allCls(), UI.fClass)}${classes().map(c => opt(c.id, c.name, UI.fClass)).join('')}${opt('none', noCls(), UI.fClass)}${opt('left', tb(Q ? 'المنقطعون' : 'المنسحبون', 'Left'), UI.fClass)}</select>
  </div>
  <div id="childList">${childList()}</div>`;
};
function childList() {
  const q = UI.q.trim().toLowerCase(), m = today().slice(0, 7);
  let list = UI.fClass === 'left' ? S.children.filter(c => c.status === 'left').sort(byName) : kids();
  if (UI.fClass && UI.fClass !== 'left') list = list.filter(c => UI.fClass === 'none' ? !cls(c.classId) : c.classId === UI.fClass);
  if (q) list = list.filter(c => [c.name, c.parentName, c.phone, c.phone2].some(v => String(v || '').toLowerCase().includes(q)));
  if (!S.children.length) return emptyCard(t(Q ? 'لم يُسجَّل أي طالب بعد' : 'لم يُسجَّل أي طفل بعد', Q ? 'No students yet' : 'No children yet'), Q ? t('أضف الطالب مع رقم ولي الأمر واختر حلقته، أو استورد القائمة كلها من Excel.', 'Add a student with a parent number and circle, or import the whole list from Excel.') : t('أضف الطفل مع رقم ولي الأمر، واختر فصله ومستواه في المنهج، أو استورد القائمة كلها من Excel.', 'Add a child with a parent number, class and level, or import the whole list from Excel.'), addKidBtn() + `<a class="btn" href="#data">${I.up} ${L('استيراد من Excel', 'Import from Excel')}</a>`);
  if (!list.length) return emptyCard(t('لا توجد نتائج', 'No results'), t('جرّب كلمة بحث أخرى أو اختيارًا آخر.', 'Try another search or filter.'));
  return `<p class="mut sm" style="margin-bottom:10px">${t('العدد', 'Count')}: ${list.length}</p><div class="grid">${list.map(c => {
    const s = monthStats(c.id, m), att = `<span class="chip ${s.n ? (s.rate >= 85 ? 'p' : s.rate >= 70 ? 'l' : 'a') : ''}">${t('الحضور', 'Attendance')} ${s.n ? s.rate + '%' : '—'}</span>`;
    let chips;
    if (Q) { const p = c.pos; chips = `<span class="chip g">${t('الأجزاء', 'Juz')} ${juzN(c)}/30</span>${p ? `<span class="chip">${esc(posT(p.s, p.a))}</span>` : ''}${att}`; }
    else { const l = lvl(c.levelId), tb2 = l ? booksOf(l.id).length : 0; chips = `<span class="chip">${esc(l?.name || t('المستوى غير محدد', 'No level'))}</span><span class="chip">${t('الكتب', 'Books')} ${recv(c)}${tb2 ? ' · ' + booksOf(l.id).filter(b => c.books?.[b.id]).length + '/' + tb2 : ''}</span>${att}`; }
    return `<button type="button" class="card kid" data-act="child" data-id="${esc(c.id)}">
      <div class="kh"><span class="av ${c.gender === 'f' ? 'f' : ''}">${esc((c.name || '؟').trim().charAt(0))}</span><div><b>${esc(c.name)}</b><span class="mut sm">${esc(cls(c.classId)?.name || noCls())}${c.birth ? ' · ' + esc(age(c.birth)) : ''}</span></div></div>
      <div class="chips">${chips}</div>
      <span class="mut sm">${esc(c.parentName || t('ولي الأمر', 'Parent'))} · ${phoneT(c)}</span>
    </button>`;
  }).join('')}</div>`;
}

V.classes = () => {
  const td = today();
  return `<div class="vhead"><div><h2>${L(Q ? 'الحلقات' : 'الفصول', CE('clss'))}</h2><p>${t(Q ? 'عدد الطلاب وحضور اليوم ومتوسط الحفظ في كل حلقة.' : 'عدد الأطفال وحضور اليوم في كل فصل.', Q ? 'Students, today’s attendance and memorization in each circle.' : 'Children and today’s attendance in each class.')}</p></div>${addClsBtn()}</div>
  ${S.classes.length ? `<div class="grid">${classes().map(c => {
    const k = kidsOf(c.id), s = dayStats(k, td), cap = Number(c.capacity) || 0;
    const F = [[t(Q ? 'المحفّظ' : 'المعلمة', 'Teacher'), c.teacher || '—'], [t(Q ? 'المستوى أو الفئة' : 'الفئة العمرية', Q ? 'Level or ages' : 'Ages'), c.ages || '—'], [t(Q ? 'عدد الطلاب' : 'عدد الأطفال', CE('kids')), k.length + (cap ? t(' من ', ' of ') + cap : '')],
      ...(Q ? [[t('مواعيد الحلقة', 'Schedule'), c.time || '—'], [t('متوسط الأجزاء', 'Average juz'), k.length ? String(Math.round(k.reduce((a, x) => a + juzN(x), 0) * 10 / k.length) / 10) : '—']] : []),
      [t('المصروفات الشهرية', 'Monthly fee'), Number(c.fee) ? money(c.fee) : '—'], [t('حضور اليوم', 'Today'), s.u === k.length ? t('لم يُسجَّل', 'Not taken') : t(`${s.p + s.l} حاضر · ${s.a} غائب`, `${s.p + s.l} present · ${s.a} absent`)]];
    return `<section class="card" style="display:grid;gap:10px"><div class="row between"><h3>${esc(c.name)}</h3><div class="row"><button class="btn icon" data-act="editClass" data-id="${esc(c.id)}" aria-label="${t('تعديل', 'Edit')}">${I.edit}</button><button class="btn icon" data-act="delClass" data-id="${esc(c.id)}" aria-label="${t('حذف', 'Delete')}">${I.del}</button></div></div>
      <dl class="info">${F.map(f => `<div><dt>${f[0]}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>
      ${c.teacherPhone ? `<span class="mut sm">${t(Q ? 'هاتف المحفّظ' : 'هاتف المعلمة', 'Teacher phone')}: <span class="ltr">${esc(c.teacherPhone)}</span></span>` : ''}
      <div class="row"><a class="btn" href="#attendance" data-act="goAtt" data-id="${esc(c.id)}">${L('الحضور', 'Attendance')}</a><a class="btn" href="#children" data-act="goKids" data-id="${esc(c.id)}">${L(Q ? 'الطلاب' : 'الأطفال', CE('kids'))}</a>${Q ? `<a class="btn" href="#hifz" data-act="goHifz" data-id="${esc(c.id)}">${L('الحفظ', 'Memorization')}</a>` : ''}</div></section>`;
  }).join('')}</div>` : emptyCard(t(Q ? 'لا توجد حلقات بعد' : 'لا توجد فصول بعد', Q ? 'No circles yet' : 'No classes yet'), t(Q ? 'مثال: حلقة الفجر، حلقة جزء عمّ، حلقة البنات.' : 'مثال: فصل البراعم، فصل الزهور، KG1، KG2.', Q ? 'For example: Morning circle, Juz Amma circle, Girls circle.' : 'For example: Buds, Flowers, KG1, KG2.'), addClsBtn())}`;
};

V.curriculum = () => {
  const lv = levels(), all = kids();
  const head = `<div class="vhead"><div><h2>${L('المنهج والكتب', 'Curriculum and books')}</h2><p>${t('المستويات، والكتب التي يستلمها الأطفال في كل مستوى، وخطة الموضوعات.', 'Levels, the books children receive at each level, and the topic plan.')}</p></div><div class="row"><button class="btn pri" data-act="addLevel">${I.plus} ${L('مستوى', 'Level')}</button>${lv.length ? `<button class="btn" data-act="addBook">${I.plus} ${L('كتاب', 'Book')}</button><button class="btn" data-act="addTopic">${I.plus} ${L('موضوع', 'Topic')}</button>` : ''}</div></div>`;
  if (!lv.length) return head + emptyCard(t('لم تُضف مستويات بعد', 'No levels yet'), t('المستوى هو مرحلة في المنهج (مثل: المستوى الأول، التمهيدي، KG1). داخل كل مستوى تضاف الكتب وموضوعات الخطة، ثم يُحدَّد لكل طفل مستواه.', 'A level is a stage of the curriculum (for example Level 1, Pre-K, KG1). Each level holds its books and plan topics, and each child is given a level.'), `<button class="btn pri" data-act="addLevel">${I.plus} ${L('إضافة مستوى', 'Add level')}</button><button class="btn" data-act="quickLevels">${L('إنشاء 4 مستويات مرقّمة', 'Create 4 numbered levels')}</button>`);
  const max = Math.max(1, ...lv.map(l => all.filter(c => c.levelId === l.id).length));
  const none = all.filter(c => !lvl(c.levelId)).length;
  return head + `<section class="card"><h3 style="margin-bottom:12px">${L('توزيع الأطفال على المستويات', 'Children per level')}</h3><div class="bars">${lv.map(l => { const n = all.filter(c => c.levelId === l.id).length; return `<div class="br"><span>${esc(l.name)}</span><div class="tr"><span style="width:${n * 100 / max}%"></span></div><b>${n}</b></div>`; }).join('')}${none ? `<div class="br"><span class="mut">${t('بدون مستوى', 'No level')}</span><div class="tr"><span style="width:${none * 100 / Math.max(max, none)}%;background:var(--gray)"></span></div><b>${none}</b></div>` : ''}</div></section>
  ${lv.map(l => {
    const bk = booksOf(l.id), tp = S.topics.filter(x => x.levelId === l.id).sort((a, b) => String(a.week || '').localeCompare(String(b.week || ''), 'ar', {numeric: true}) || byName(a, b));
    const atL = all.filter(c => c.levelId === l.id).length, dn = tp.filter(x => x.done).length;
    return `<section class="card lvl sec"><header><div><h3>${esc(l.name)}</h3><span class="mut sm">${t(`${atL} طفل في هذا المستوى · ${bk.length} كتاب · الخطة ${dn}/${tp.length}`, `${atL} children · ${bk.length} books · plan ${dn}/${tp.length}`)}</span></div><div class="row"><button class="btn icon" data-act="editLevel" data-id="${esc(l.id)}" aria-label="${t('تعديل المستوى', 'Edit level')}">${I.edit}</button><button class="btn icon" data-act="delLevel" data-id="${esc(l.id)}" aria-label="${t('حذف المستوى', 'Delete level')}">${I.del}</button></div></header>
    ${l.goals ? `<p style="white-space:pre-line">${esc(l.goals)}</p>` : ''}
    <div class="cols">
      <div><div class="row between" style="margin-bottom:8px"><b>${L('الكتب', 'Books')}</b><button class="btn ghost" data-act="addBook" data-lvl="${esc(l.id)}">${I.plus} ${L('كتاب', 'Book')}</button></div>
        <div class="list">${bk.map(b => { const n = S.children.filter(c => c.books?.[b.id]).length; return `<div class="li"><div><b>${esc(b.title)}</b><span class="mut sm">${esc(b.subject || '')}${b.subject ? ' · ' : ''}${t(`استلمه ${n} طفل`, `received by ${n}`)}</span></div><div class="row"><button class="btn" data-act="deliver" data-id="${esc(b.id)}">${L('تسليم', 'Hand out')}</button><button class="btn icon" data-act="editBook" data-id="${esc(b.id)}" aria-label="${t('تعديل', 'Edit')}">${I.edit}</button><button class="btn icon" data-act="delBook" data-id="${esc(b.id)}" aria-label="${t('حذف', 'Delete')}">${I.del}</button></div></div>`; }).join('') || `<p class="mut sm">${t('لا توجد كتب في هذا المستوى.', 'No books in this level.')}</p>`}</div></div>
      <div><div class="row between" style="margin-bottom:8px"><b>${L('خطة المنهج', 'Plan')}</b><button class="btn ghost" data-act="addTopic" data-lvl="${esc(l.id)}">${I.plus} ${L('موضوع', 'Topic')}</button></div>
        <div class="list">${tp.map(x => `<div class="tick ${x.done ? 'done' : ''}"><input type="checkbox" data-act="topicDone" data-id="${esc(x.id)}" ${x.done ? 'checked' : ''} aria-label="${t('تم الانتهاء', 'Done')}"><span><b style="display:inline">${esc(x.title)}</b> <span class="mut sm">${esc([x.subject, x.week].filter(Boolean).join(' · '))}</span></span><button class="btn icon ghost" data-act="editTopic" data-id="${esc(x.id)}" aria-label="${t('تعديل', 'Edit')}">${I.edit}</button></div>`).join('') || `<p class="mut sm">${t('أضف موضوعات الأسابيع: الحروف، الأرقام، الألوان…', 'Add weekly topics: letters, numbers, colors…')}</p>`}</div></div>
    </div></section>`;
  }).join('')}`;
};

V.exams = () => {
  const list = S.exams.filter(e => !UI.exClass || e.classId === UI.exClass).sort((a, b) => a.date < b.date ? 1 : -1);
  return `<div class="vhead"><div><h2>${L('الاختبارات', 'Exams')}</h2><p>${t(`إضافة اختبار ${Q ? 'لحلقة، ثم رصد درجة كل طالب' : 'لفصل، ثم رصد درجة كل طفل'} وإرسال النتيجة لولي الأمر.`, `Add an exam for a ${E('cls')}, enter each ${E('kid')}’s score and send the result to the parent.`)}</p></div><button class="btn pri" data-act="addExam" ${S.classes.length ? '' : 'disabled'}>${I.plus} ${L('اختبار جديد', 'New exam')}</button></div>
  <div class="row" style="margin-bottom:16px"><select id="exClass" style="width:auto" aria-label="${t(Q ? 'الحلقة' : 'الفصل', CE('cls'))}">${opt('', allCls(), UI.exClass)}${classes().map(c => opt(c.id, c.name, UI.exClass)).join('')}</select></div>
  ${list.length ? `<div class="grid">${list.map(e => {
    const k = kidsOf(e.classId), sc = Object.entries(e.scores || {}).filter(([, v]) => v !== '' && v != null), mx = Number(e.max) || 10;
    const avg = sc.length ? sc.reduce((s, [, v]) => s + Number(v), 0) / sc.length : 0;
    return `<section class="card" style="display:grid;gap:10px"><div class="row between"><div><h3>${esc(e.title)}</h3><span class="mut sm">${esc(e.subject || '')}${e.subject ? ' · ' : ''}${esc(cls(e.classId)?.name || '')} · ${esc(fmtD(e.date))}</span></div><div class="row"><button class="btn icon" data-act="editExam" data-id="${esc(e.id)}" aria-label="${t('تعديل', 'Edit')}">${I.edit}</button><button class="btn icon" data-act="delExam" data-id="${esc(e.id)}" aria-label="${t('حذف', 'Delete')}">${I.del}</button></div></div>
      <div class="bars"><div class="br"><span>${t('المتوسط', 'Average')}</span><div class="tr"><span style="width:${pct(avg, mx)}%"></span></div><b>${sc.length ? (Math.round(avg * 10) / 10) + '/' + mx : '—'}</b></div></div>
      <span class="mut sm">${t(`رُصدت ${sc.length} من ${k.length} درجة`, `${sc.length} of ${k.length} scores entered`)}${sc.length ? ' · ' + grade(pct(avg, mx)) : ''}</span>
      <div class="row"><button class="btn pri" data-act="scores" data-id="${esc(e.id)}">${L('رصد الدرجات', 'Enter scores')}</button>${sc.length ? `<button class="btn wa" data-act="sendRes" data-id="${esc(e.id)}">${I.wa} ${L('إرسال النتائج', 'Send results')}</button>` : ''}</div></section>`;
  }).join('')}</div>` : emptyCard(t('لا توجد اختبارات', 'No exams'), S.classes.length ? t(Q ? 'أضف اختبارًا (مثلًا: اختبار جزء عمّ، أو اختبار التجويد الشهري) ثم ارصد الدرجات.' : 'أضف اختبارًا (مثلًا: اختبار الحروف الشهري) ثم ارصد الدرجات.', Q ? 'Add an exam (for example a Juz Amma test or the monthly tajweed test), then enter the scores.' : 'Add an exam (for example the monthly letters test), then enter the scores.') : t(Q ? 'أضف الحلقات أولًا.' : 'أضف الفصول أولًا.', 'Add ' + E('clss') + ' first.'))}`;
};

V.activities = () => {
  const td = today();
  const list = S.activities.filter(a => UI.actF === 'up' ? (a.date || '') >= td : (a.date || '') < td).sort((a, b) => (a.date < b.date ? -1 : 1) * (UI.actF === 'up' ? 1 : -1));
  const groups = {}; list.forEach(a => (groups[(a.date || '').slice(0, 7)] ||= []).push(a));
  return `<div class="vhead"><div><h2>${L(Q ? 'الأنشطة والمسابقات' : 'الأنشطة', Q ? 'Events and competitions' : 'Activities')}</h2><p>${t(Q ? 'المسابقات القرآنية وحفلات الختم والتكريم والرحلات، مع إبلاغ أولياء الأمور.' : 'الرحلات والحفلات والأيام المفتوحة، مع إبلاغ أولياء الأمور.', Q ? 'Quran competitions, graduation and award ceremonies and trips, with parent notices.' : 'Trips, parties and open days, with parent notices.')}</p></div><button class="btn pri" data-act="addAct">${I.plus} ${L(Q ? 'نشاط أو مسابقة' : 'نشاط جديد', Q ? 'New event' : 'New activity')}</button></div>
  <div class="pills" style="margin-bottom:16px"><button class="pill" data-act="actF" data-v="up" aria-pressed="${UI.actF === 'up'}">${L('القادمة', 'Upcoming')}</button><button class="pill" data-act="actF" data-v="past" aria-pressed="${UI.actF === 'past'}">${L('السابقة', 'Past')}</button></div>
  ${list.length ? Object.entries(groups).map(([m, arr]) => `<section class="sec" style="margin-top:18px"><h3 style="margin-bottom:10px">${esc(m ? fmtM(m) : t('بدون تاريخ', 'No date'))}</h3><div class="grid">${arr.map(a => `<article class="card act ${a.done ? 'done-act' : ''}">
    <div class="cal"><i>${esc(fmtD(a.date, {weekday: 'long'}))}</i><b>${esc(fmtD(a.date, {day: 'numeric'}))}</b><small>${esc(fmtD(a.date, {month: 'short'}))}</small></div>
    <div style="display:grid;gap:8px"><div class="row between"><h3>${esc(a.title)}</h3><div class="row"><button class="btn icon" data-act="editAct" data-id="${esc(a.id)}" aria-label="${t('تعديل', 'Edit')}">${I.edit}</button><button class="btn icon" data-act="delAct" data-id="${esc(a.id)}" aria-label="${t('حذف', 'Delete')}">${I.del}</button></div></div>
      <div class="chips"><span class="chip">${esc(wT(a.type || 'نشاط'))}</span><span class="chip">${esc(actClasses(a))}</span>${a.time ? `<span class="chip">${esc(a.time)}</span>` : ''}${a.place ? `<span class="chip">${esc(a.place)}</span>` : ''}${a.done ? `<span class="chip p">${t('تم', 'Done')}</span>` : ''}</div>
      ${a.desc ? `<p class="sm" style="white-space:pre-line">${esc(a.desc)}</p>` : ''}${a.needs ? `<p class="sm"><b style="display:inline">${t('المطلوب', 'Needed')}:</b> ${esc(a.needs)}</p>` : ''}
      <div class="row"><button class="btn wa" data-act="notifyAct" data-id="${esc(a.id)}">${I.wa} ${L('إبلاغ أولياء الأمور', 'Tell the parents')}</button><button class="btn ghost" data-act="actDone" data-id="${esc(a.id)}">${a.done ? L('إلغاء «تم»', 'Undo done') : I.check + ' ' + L('تم تنفيذه', 'Mark done')}</button></div></div></article>`).join('')}</div></section>`).join('') : emptyCard(UI.actF === 'up' ? t('لا توجد أنشطة قادمة', 'No upcoming activities') : t('لا توجد أنشطة سابقة', 'No past activities'), t(Q ? 'أضف مسابقة أو حفل تكريم أو رحلة، وحدد الحلقات المشاركة.' : 'أضف رحلة أو حفلة أو يوم رياضي، وحدد الفصول المشاركة.', `Add an event and choose the ${E('clss')} taking part.`))}`;
};
const actClasses = a => !a.classIds?.length || a.classIds.includes('all') ? t(Q ? 'كل الحلقات' : 'كل الفصول', Q ? 'All circles' : 'All classes') : a.classIds.map(id => cls(id)?.name).filter(Boolean).join('، ');
const actKids = a => !a.classIds?.length || a.classIds.includes('all') ? kids() : kids().filter(c => a.classIds.includes(c.classId));

// message templates: the placeholder words follow the message language and the side
function TPLS() {
  const en = msgEn(), K = en ? (Q ? '{student}' : '{child}') : (Q ? '{الطالب}' : '{الطفل}'), C = en ? (Q ? '{circle}' : '{class}') : (Q ? '{الحلقة}' : '{الفصل}'), P = en ? '{parent}' : '{ولي_الأمر}';
  const hi = tm(`السلام عليكم ورحمة الله، ${P}\n`, `Dear ${P},\n`);
  return {
    general: {n: ['رسالة عامة', 'General message'], t: hi + '\n'},
    remind: {n: ['تذكير', 'Reminder'], t: hi + tm('نذكّركم بـ \n\nمع خالص الشكر.', 'A kind reminder about \n\nThank you.')},
    meeting: {n: ['دعوة لاجتماع أولياء الأمور', 'Parents meeting invitation'], t: hi + tm(`يسعدنا دعوتكم لاجتماع أولياء الأمور يوم  الساعة  لمتابعة مستوى ${K} في ${C}.\nحضوركم يهمنا.`, `You are invited to the parents meeting on  at  to follow up on ${K} in ${C}.\nWe look forward to seeing you.`)},
    fees: {n: ['تذكير بالمصروفات', 'Fees reminder'], t: hi + tm(`نذكّركم بموعد سداد مصروفات شهر  الخاصة بـ ${K}.\nمع خالص الشكر.`, `A reminder that the fees for  for ${K} are due.\nThank you.`)},
    ...(Q ? {review: {n: ['متابعة المراجعة في البيت', 'Review at home'], t: hi + tm(`نرجو متابعة ${K} في مراجعة المحفوظ في البيت يوميًا ولو صفحة واحدة، فالمراجعة سر التثبيت.\nجزاكم الله خيرًا.`, `Please help ${K} review the memorized part at home every day, even one page. Regular review is the key to keeping it.\nThank you.`)}}
      : {supplies: {n: ['طلب أدوات', 'Supplies request'], t: hi + tm(`برجاء إرسال الأدوات التالية مع ${K}:\n- \n- `, `Please send the following with ${K}:\n- \n- `)}}),
    praise: {n: ['تشجيع وشكر', 'Praise and thanks'], t: hi + tm(`يسعدنا إبلاغكم بتميّز ${K} هذا الأسبوع في ${C}، شكرًا لمتابعتكم واهتمامكم.`, `We are happy to tell you that ${K} did very well this week in ${C}. Thank you for your support.`)}
  };
}
const fill = (s, c) => s.replace(/\{(ولي_الأمر|parent)\}/g, nm(c)).replace(/\{(الطفل|الطالب|child|student)\}/g, c.name || '').replace(/\{(الفصل|الحلقة|class|circle)\}/g, cls(c.classId)?.name || tm(...WD[SIDE].place)).replace(/\{(اليوم|today)\}/g, mFull(today()));

V.parents = () => {
  const T = TPLS(); if (!T[UI.tpl]) UI.tpl = 'general';
  if (!UI.msg) UI.msg = T[UI.tpl].t;
  const rec = kids().filter(c => (!UI.pClass || c.classId === UI.pClass));
  const log = S.contacts.filter(x => UI.logF === 'all' || x.follow);
  const words = msgEn() ? (Q ? '{student}، {parent}، {circle}، {today}' : '{child}، {parent}، {class}، {today}') : (Q ? '{الطالب} و{ولي_الأمر} و{الحلقة} و{اليوم}' : '{الطفل} و{ولي_الأمر} و{الفصل} و{اليوم}');
  return `<div class="vhead"><div><h2>${L('أولياء الأمور والتواصل', 'Parents and contact')}</h2><p>${t('الأرقام، ورسائل واتساب جاهزة، وسجل كل تواصل مع الأسرة.', 'Numbers, ready WhatsApp messages and a log of every contact with the family.')}</p></div><button class="btn pri" data-act="addLog">${I.plus} ${L('تسجيل تواصل', 'Log contact')}</button></div>
  <div class="cols">
  <section class="card" style="display:grid;gap:12px"><h3>${L('رسالة جماعية', 'Group message')}</h3>
    <div class="fg"><label>${L('النموذج', 'Template')}<select id="tpl">${Object.entries(T).map(([k, v]) => opt(k, tb(...v.n), UI.tpl)).join('')}</select></label>
    <label>${L('المستلمون', 'Recipients')}<select id="pClass">${opt('', tb('كل أولياء الأمور', 'All parents'), UI.pClass)}${classes().map(c => opt(c.id, c.name, UI.pClass)).join('')}</select></label></div>
    <label>${L('نص الرسالة', 'Message')}<textarea id="msg" rows="6" dir="auto">${esc(UI.msg)}</textarea></label>
    <p class="mut sm">${t(`الكلمات ${words} تُستبدل تلقائيًا لكل أسرة. التوقيع يُضاف في آخر الرسالة.`, `The words ${words} are replaced for each family. The signature is added at the end.`)}</p>
    <div class="row"><button class="btn pri" data-act="prepMsgs" ${rec.length ? '' : 'disabled'}>${I.wa} ${L(`تجهيز ${rec.length} رسالة`, `Prepare ${rec.length} messages`)}</button><button class="btn" data-act="copyNums" ${rec.length ? '' : 'disabled'}>${I.copy} ${L('نسخ الأرقام', 'Copy numbers')}</button></div>
  </section>
  <section class="card"><div class="row between"><h3>${L('سجل التواصل', 'Contact log')}</h3><div class="pills"><button class="pill" data-act="logF" data-v="all" aria-pressed="${UI.logF === 'all'}">${L('الكل', 'All')}</button><button class="pill" data-act="logF" data-v="f" aria-pressed="${UI.logF === 'f'}">${L('تحتاج متابعة', 'Follow-up')}</button></div></div>
    <div class="list" style="margin-top:12px;max-height:440px;overflow:auto">${log.slice(0, 120).map(logRow).join('') || `<p class="mut">${t('لا يوجد تواصل مسجّل.', 'No contact logged.')}</p>`}</div></section>
  </div>
  <section class="sec"><h2>${L('دليل أرقام أولياء الأمور', 'Parent phone book')}</h2>
  ${rec.length ? `<div class="scroll"><table class="tbl stack"><thead><tr><th>${L(Q ? 'الطالب' : 'الطفل', CE('kid'))}</th><th>${L('ولي الأمر', 'Parent')}</th><th>${L('الهاتف', 'Phone')}</th><th>${L(Q ? 'الحلقة' : 'الفصل', CE('cls'))}</th><th>${L('تواصل', 'Contact')}</th></tr></thead><tbody>${rec.map(c => `<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.parentName || '—')}${c.relation ? ' <span class="mut sm">(' + esc(wT(c.relation)) + ')</span>' : ''}</td><td><span class="ltr">${esc(c.phone || '—')}</span>${c.phone2 ? '<br><span class="ltr mut sm">' + esc(c.phone2) + '</span>' : ''}</td><td>${esc(cls(c.classId)?.name || '—')}</td><td><div class="row">${c.phone ? `<a class="btn icon wa" href="${esc(waLink(c.phone))}" target="_blank" rel="noopener" aria-label="${t('واتساب', 'WhatsApp')}">${I.wa}</a><a class="btn icon" href="tel:${esc(String(c.phone).replace(/[^\d+]/g, ''))}" aria-label="${t('اتصال', 'Call')}">${I.tel}</a>` : ''}<button class="btn" data-act="child" data-id="${esc(c.id)}" data-tab="contact">${L('السجل', 'Log')}</button></div></td></tr>`).join('')}</tbody></table></div>` : emptyCard(t('لا توجد أرقام بعد', 'No numbers yet'), t('تظهر هنا أرقام أولياء الأمور عند إضافة ' + (Q ? 'الطلاب.' : 'الأطفال.'), 'Parent numbers appear here once ' + E('kids') + ' are added.'))}</section>`;
};
function logRow(x) {
  return `<div class="li"><div><b>${esc(kid(x.childId)?.name || t('اسم محذوف', 'Deleted'))} · <span class="mut sm">${esc(kindT(x.kind))} · ${esc(fmtD(x.date))}</span></b><span class="sm">${esc(x.topic || '')}${x.note ? ' — ' + esc(x.note) : ''}</span></div><div class="row">${x.follow ? `<button class="btn" data-act="followDone" data-id="${esc(x.id)}">${I.check} ${L('تمت المتابعة', 'Followed up')}</button>` : ''}<button class="btn icon ghost" data-act="delLog" data-id="${esc(x.id)}" aria-label="${t('حذف', 'Delete')}">${I.del}</button></div></div>`;
}

V.fees = () => {
  const ms = feeMonths(); if (!ms.includes(UI.fMonth)) UI.fMonth = today().slice(0, 7);
  const m = UI.fMonth, inC = c => !UI.feeClass || c?.classId === UI.feeClass;
  const rows = kids().filter(c => due(c, m) && inC(c)).map(c => feeRow(c, m));
  const T = rows.reduce((s, x) => { s.req += x.fee; s.paid += x.paid; s.rem += x.rem; s[x.st]++; return s; }, {req: 0, paid: 0, rem: 0, p: 0, l: 0, a: 0, n: 0});
  const shown = rows.filter(x => UI.feeF === 'all' || (UI.feeF === 'due' ? x.rem > 0 : x.st === 'p'));
  const pays = S.payments.filter(p => p.month === m && inC(kid(p.childId))).sort((a, b) => (b.date || '') < (a.date || '') ? -1 : 1);
  const oTot = pays.filter(p => (p.kind || 'monthly') !== 'monthly').reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const dueN = rows.filter(x => x.rem > 0 && x.c.phone).length;
  return `<div class="vhead"><div><h2>${L('المصاريف', 'Fees')}</h2><p>${t(`المصروفات الشهرية لكل ${Q ? 'طالب' : 'طفل'}، والدفعات والإيصالات، والمتأخرات وتذكير أولياء الأمور.`, `Monthly fees for each ${E('kid')}, payments and receipts, what is due, and parent reminders.`)}</p></div><button class="btn pri" data-act="addPay">${I.plus} ${L('تسجيل دفعة', 'Record payment')}</button></div>
  <div class="row" style="margin-bottom:16px"><select id="fMonth" style="width:auto" aria-label="${t('الشهر', 'Month')}">${ms.map(x => opt(x, t('مصروفات ', 'Fees for ') + fmtM(x), m)).join('')}</select><select id="feeClass" style="width:auto" aria-label="${t(Q ? 'الحلقة' : 'الفصل', CE('cls'))}">${opt('', allCls(), UI.feeClass)}${classes().map(c => opt(c.id, c.name, UI.feeClass)).join('')}</select></div>
  <section class="card"><div class="row between"><div><div class="money">${esc(money(T.paid))}</div><p style="font-weight:700;font-size:19px;margin-top:8px">${t(`محصّل من ${esc(money(T.req))} مطلوب عن ${esc(fmtM(m))}`, `collected of ${esc(money(T.req))} due for ${esc(fmtM(m))}`)}</p></div>${dueN ? `<button class="btn wa" data-act="remindAll">${I.wa} ${L(`تذكير ${dueN} أسرة`, `Remind ${dueN} families`)}</button>` : ''}</div>
    <div class="segbar" role="img" aria-label="${t('المحصل والمتبقي', 'Collected and remaining')}">${T.req ? `<span class="p" style="width:${(T.req - T.rem) * 100 / T.req}%"></span><span class="a" style="width:${T.rem * 100 / T.req}%"></span>` : ''}</div>
    <div class="keys"><span><i class="dot p"></i>${fstT('p')} ${T.p}</span><span><i class="dot l"></i>${fstT('l')} ${T.l}</span><span><i class="dot a"></i>${fstT('a')} ${T.a}</span>${T.n ? `<span><i class="dot u"></i>${fstT('n')} ${T.n}</span>` : ''}<span>${t('المتبقي', 'Remaining')}: <b style="color:var(--red)">${esc(money(T.rem))}</b></span></div>
    ${T.n ? `<p class="mut sm" style="margin-top:10px">${t(Q ? 'حدد المصروفات الشهرية لكل حلقة من صفحة الحلقات، أو لطالب بعينه (مثل خصم الإخوة) من تعديل بياناته.' : 'حدد المصروفات الشهرية لكل فصل من صفحة الفصول، أو لطفل بعينه (مثل خصم الإخوة) من تعديل بياناته.', `Set the monthly fee for each ${E('cls')} on the ${CE('clss')} page, or for one ${E('kid')} (for example a sibling discount) from their details.`)}</p>` : ''}
  </section>
  <section class="sec"><div class="row between" style="margin-bottom:12px"><h2>${L(Q ? 'مصروفات الطلاب' : 'مصروفات الأطفال', 'Fees by ' + E('kid'))}</h2><div class="pills">${[['all', 'الكل', 'All'], ['due', 'عليهم مبالغ', 'Owing'], ['p', 'مدفوع', 'Paid']].map(([k, a, e]) => `<button class="pill" data-act="feeF" data-v="${k}" aria-pressed="${UI.feeF === k}">${L(a, e)}</button>`).join('')}</div></div>
  ${shown.length ? `<div class="scroll"><table class="tbl stack"><thead><tr><th>${L(Q ? 'الطالب' : 'الطفل', CE('kid'))}</th><th>${L('المطلوب', 'Due')}</th><th>${L('المدفوع', 'Paid')}</th><th>${L('المتبقي', 'Remaining')}</th><th>${L('الحالة', 'Status')}</th><th>${L('إجراء', 'Action')}</th></tr></thead><tbody>${shown.map(x => `<tr><td><b>${esc(x.c.name)}</b><br><span class="mut sm">${esc(cls(x.c.classId)?.name || noCls())}</span></td><td>${x.fee ? esc(money(x.fee)) : '—'}</td><td>${esc(money(x.paid))}</td><td>${x.rem ? `<b style="color:var(--red)">${esc(money(x.rem))}</b>` : '—'}</td><td><span class="chip ${x.st}">${fstT(x.st)}</span></td><td><div class="row">${x.rem || !x.fee ? `<button class="btn" data-act="addPay" data-id="${esc(x.c.id)}" data-m="${m}" data-amt="${x.rem}">${I.plus} ${L('دفعة', 'Payment')}</button>` : ''}${x.rem && x.c.phone ? `<a class="btn icon wa" href="${esc(waLink(x.c.phone, msgFee(x)))}" target="_blank" rel="noopener" aria-label="${t('تذكير على واتساب', 'WhatsApp reminder')}">${I.wa}</a>` : ''}<button class="btn ghost" data-act="child" data-id="${esc(x.c.id)}" data-tab="fees">${L('الملف', 'File')}</button></div></td></tr>`).join('')}</tbody></table></div>` : emptyCard(rows.length ? t('لا يوجد أحد في هذا الاختيار', 'Nobody in this filter') : t(Q ? 'لا يوجد طلاب مسجلون' : 'لا يوجد أطفال مسجلون', 'No ' + E('kids') + ' yet'), rows.length ? t('جرّب «الكل».', 'Try "All".') : t(Q ? 'أضف الطلاب أولًا من صفحة الطلاب.' : 'أضف الأطفال أولًا من صفحة الأطفال.', 'Add ' + E('kids') + ' first.'))}
  </section>
  <section class="sec"><div class="row between" style="margin-bottom:12px"><h2>${L(`دفعات ${esc(fmtM(m))}`, `Payments in ${esc(fmtM(m))}`)}</h2><div class="row">${dl ? `<button class="btn" data-act="exp" data-k="fees">${I.down} CSV</button>` : ''}<button class="btn" data-act="copyT" data-k="fees">${I.copy} ${L('نسخ الكشف', 'Copy sheet')}</button></div></div>${oTot ? `<p class="mut" style="margin-bottom:10px">${t('منها مدفوعات أخرى (تسجيل، كتب، زي، رحلات)', 'Of which other payments (registration, books, uniform, trips)')}: ${esc(money(oTot))}</p>` : ''}
  <div class="list">${pays.map(payRow).join('') || `<p class="mut">${t('لم تُسجل دفعات لهذا الشهر.', 'No payments recorded for this month.')}</p>`}</div></section>`;
};
function payRow(p) {
  const c = kid(p.childId), k = p.kind || 'monthly';
  return `<div class="li"><div><b>${esc(c?.name || t('اسم محذوف', 'Deleted'))} · ${esc(money(p.amount))}</b><span class="mut sm">${esc(pkT(k))}${k === 'monthly' && p.month ? t(' عن ', ' for ') + esc(fmtM(p.month)) : ''} · ${esc(fmtD(p.date))}${p.method ? ' · ' + esc(wT(p.method)) : ''}${p.note ? ' · ' + esc(p.note) : ''}</span></div><div class="row"><button class="btn" data-act="receipt" data-id="${esc(p.id)}">${L('الإيصال', 'Receipt')}</button><button class="btn icon ghost" data-act="delPay" data-id="${esc(p.id)}" aria-label="${t('حذف الدفعة', 'Delete payment')}">${I.del}</button></div></div>`;
}
function msgFee(x) {
  const c = x.c;
  return tm(`السلام عليكم ورحمة الله، ${nm(c)}\nنذكّركم بمصروفات ${c.name} عن شهر ${mM(x.m)}.\nالمطلوب: ${mMoney(x.fee)}${x.paid ? '، المدفوع: ' + mMoney(x.paid) : ''}، المتبقي: ${mMoney(x.rem)}.\nمع خالص الشكر.`,
    `Dear ${nm(c)},\nA reminder about the fees for ${c.name} for ${mM(x.m)}.\nDue: ${mMoney(x.fee)}${x.paid ? ', paid: ' + mMoney(x.paid) : ''}, remaining: ${mMoney(x.rem)}.\nThank you.`) + sign();
}
function receiptText(p) {
  const c = kid(p.childId) || {}, k = p.kind || 'monthly', x = k === 'monthly' && c.id && p.month ? feeRow(c, p.month) : null;
  const rem = x ? (S.payments.some(q => q.id === p.id) ? x.rem : Math.max(0, x.rem - (Number(p.amount) || 0))) : 0;
  const org = (Q ? QNAME() + ' · ' : '') + NAME();
  return tm(`إيصال استلام — ${org}\nرقم الإيصال: ${rno(p)}\nالتاريخ: ${mFull(p.date || today())}\n${Q ? 'الطالب' : 'الطفل'}: ${c.name || ''}${cls(c.classId) ? ' — ' + cls(c.classId).name : ''}\nالبند: ${pkM(k)}${x ? ' عن ' + mM(p.month) : ''}\nالمبلغ: ${mMoney(p.amount)}${p.method ? '\nطريقة الدفع: ' + p.method : ''}${x && x.fee ? '\nالمتبقي عن الشهر: ' + mMoney(rem) : ''}${p.note ? '\nملاحظة: ' + p.note : ''}\nشكرًا لكم.`,
    `Receipt — ${org}\nReceipt no.: ${rno(p)}\nDate: ${mFull(p.date || today())}\n${Q ? 'Student' : 'Child'}: ${c.name || ''}${cls(c.classId) ? ' — ' + cls(c.classId).name : ''}\nItem: ${pkM(k)}${x ? ' for ' + mM(p.month) : ''}\nAmount: ${mMoney(p.amount)}${p.method ? '\nPaid by: ' + wM(p.method) : ''}${x && x.fee ? '\nStill due for the month: ' + mMoney(rem) : ''}${p.note ? '\nNote: ' + p.note : ''}\nThank you.`);
}

// a printable receipt: logo, name, receipt number, the payment, and lines for the signature and the stamp
const RC_CSS = `.rc{direction:rtl;font-family:"Tajawal","Almarai",Tahoma,Arial,sans-serif;color:#111;max-width:165mm;margin:0 auto;border:1.5px solid #222;border-radius:14px;padding:16px 20px;background:#fff;line-height:1.5;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.rc.ltr{direction:ltr}
.rc header{display:flex;align-items:center;gap:14px;border-bottom:3px solid #e00000;padding-bottom:10px;margin-bottom:12px}
.rc.q header{border-color:#00870a}
.rc header img{width:66px;height:66px;border-radius:12px;object-fit:cover;border:1px solid #ddd}
.rc .org{flex:1}.rc .org b{display:block;font-family:"Almarai","Tajawal",Tahoma,sans-serif;font-size:22px}.rc .org span{display:block;font-size:13px;color:#555}
.rc .ttl{text-align:center;border:1.5px solid #222;border-radius:10px;padding:6px 12px}.rc .ttl b{display:block;font-size:16px}.rc .ttl span{font-size:15px;font-weight:700;direction:ltr;unicode-bidi:isolate}
.rc table{width:100%;border-collapse:collapse;font-size:15px}
.rc th{width:34%;text-align:start;color:#333;font-weight:700;padding:7px 10px;border-bottom:1px dotted #aaa;background:#f3f3f3}
.rc td{padding:7px 10px;border-bottom:1px dotted #aaa}
.rc .amt{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:14px 0 6px;padding:10px 14px;border:2px solid #111;border-radius:10px;font-size:16px;font-weight:700}
.rc .amt b{font-size:24px;font-family:"Almarai","Tajawal",Tahoma,sans-serif}
.rc .sig{display:flex;justify-content:space-between;gap:30px;margin-top:34px;font-size:14px;color:#333}.rc .sig div{flex:1;text-align:center;border-top:1px solid #555;padding-top:6px}
.rc .thx{text-align:center;color:#555;font-size:13px;margin-top:14px}`;
function logoData() {
  const img = $('.brand img'); if (!img || img.src.startsWith('data:')) return img?.src || '';
  try { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); return c.toDataURL('image/jpeg', .92); } catch { return img.src; }
}
function receiptHTML(p) {
  const c = kid(p.childId) || {}, k = p.kind || 'monthly', x = k === 'monthly' && c.id && p.month ? feeRow(c, p.month) : null;
  const rem = x ? (S.payments.some(q => q.id === p.id) ? x.rem : Math.max(0, x.rem - (Number(p.amount) || 0))) : 0;
  const rows = [[tm('التاريخ', 'Date'), mFull(p.date || today())], [tm(Q ? 'الطالب' : 'الطفل', Q ? 'Student' : 'Child'), (c.name || '') + (cls(c.classId) ? ' — ' + cls(c.classId).name : '')], [tm('ولي الأمر', 'Parent'), c.parentName || ''],
    [tm('البند', 'Item'), pkM(k) + (x ? tm(' عن ', ' for ') + mM(p.month) : '')], [tm('طريقة الدفع', 'Paid by'), p.method ? wM(p.method) : ''], ...(x && x.fee ? [[tm('المتبقي عن الشهر', 'Still due for the month'), mMoney(rem)]] : []), [tm('ملاحظة', 'Note'), p.note || '']].filter(r => r[1]);
  const contact = [SETTINGS.phone, SETTINGS.address].filter(Boolean).join(' · '), logo = logoData();
  return `<div class="rc${Q ? ' q' : ''}${msgEn() ? ' ltr' : ''}"><header>${logo ? `<img src="${esc(logo)}" alt="">` : ''}<div class="org"><b>${esc(NAME())}</b><span>${esc(Q ? QNAME() : tm('الحضانة', 'Nursery'))}</span>${contact ? `<span>${esc(contact)}</span>` : ''}</div><div class="ttl"><b>${tm('إيصال استلام', 'Receipt')}</b><span>${esc(rno(p))}</span></div></header>
    <table>${rows.map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</table>
    <div class="amt"><span>${tm('المبلغ المدفوع', 'Amount paid')}</span><b>${esc(mMoney(p.amount))}</b></div>
    <div class="sig"><div>${tm('توقيع المستلم', 'Received by')}</div><div>${tm('ختم الدار', 'Stamp')}</div></div><p class="thx">${tm('شكرًا لكم.', 'Thank you.')}</p></div>`;
}
const receiptDoc = (p, autoPrint) => `<!DOCTYPE html><html lang="${msgEn() ? 'en' : 'ar'}" dir="${msgEn() ? 'ltr' : 'rtl'}"><head><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(tm('إيصال ', 'Receipt ') + rno(p))}</title><style>body{margin:0;padding:10mm;background:#fff}@page{margin:10mm}${RC_CSS}</style></head><body>${receiptHTML(p)}${autoPrint ? '<script>addEventListener("load",()=>setTimeout(()=>print(),300))<\/script>' : ''}</body></html>`;

V.reports = () => {
  const ms = months(); if (!ms.includes(UI.rMonth)) UI.rMonth = ms[0];
  const m = UI.rMonth, R = reportData();
  const cl = classes().map(c => { let a = 0, n = 0; kidsOf(c.id).forEach(k => { const s = monthStats(k.id, m); a += s.p + s.l; n += s.n; }); return {c, r: pct(a, n), n}; });
  return `<div class="vhead"><div><h2>${L('التقارير', 'Reports')}</h2><p>${t(Q ? 'تقرير الحضور والحفظ الشهري، ونسخه أو تنزيله لـ Excel. باقي الكشوف في صفحة البيانات.' : 'تقرير الحضور الشهري، ونسخه أو تنزيله لـ Excel. باقي الكشوف في صفحة البيانات.', 'Monthly attendance' + (Q ? ' and memorization' : '') + ' reports to copy or download for Excel. Other sheets are on the Data page.')}</p></div><div class="row"><select id="rMonth" style="width:auto" aria-label="${t('الشهر', 'Month')}">${ms.map(x => opt(x, fmtM(x), m)).join('')}</select><select id="rClass" style="width:auto" aria-label="${t(Q ? 'الحلقة' : 'الفصل', CE('cls'))}">${opt('', allCls(), UI.rClass)}${classes().map(c => opt(c.id, c.name, UI.rClass)).join('')}</select></div></div>
  <section class="card"><h3 style="margin-bottom:12px">${L(`نسبة الحضور حسب ${Q ? 'الحلقة' : 'الفصل'} · ${esc(fmtM(m))}`, `Attendance by ${E('cls')} · ${esc(fmtM(m))}`)}</h3><div class="bars">${cl.map(o => `<div class="br"><span>${esc(o.c.name)}</span><div class="tr"><span style="width:${o.r}%"></span></div><b>${o.n ? o.r + '%' : '—'}</b></div>`).join('') || `<p class="mut">${t('لا توجد بيانات.', 'No data.')}</p>`}</div></section>
  ${Q ? hifzReport(m) : ''}
  <section class="card sec"><h3>${L('كشف الحضور الشهري', 'Monthly attendance sheet')}</h3>
    <p class="mut sm" style="margin:8px 0">${t('ح حاضر · غ غائب · ت متأخر · ع بعذر. تظهر الأيام التي سُجّل فيها حضور فقط، وأيام العذر لا تُحسب في النسبة.', 'P present · A absent · L late · E excused. Only days with attendance are shown; excused days are not counted in the rate.')}</p>
    ${R.days.length && R.rows.length ? `<div class="scroll"><table class="mx"><thead><tr><th>${L(Q ? 'الطالب' : 'الطفل', CE('kid'))}</th>${R.days.map(d => `<th>${pd(d).getDate()}</th>`).join('')}<th>${L('حضور', 'Pres.')}</th><th>${L('غياب', 'Abs.')}</th><th>%</th></tr></thead><tbody>${R.rows.map(r => `<tr><td>${esc(r.c.name)}</td>${R.days.map(d => { const v = mk(r.c.id, d); return `<td class="${v}">${v ? t(...SL[v]) : ''}</td>`; }).join('')}<td class="tot">${r.s.p + r.s.l}</td><td class="tot">${r.s.a}</td><td class="tot">${r.s.n ? r.s.rate + '%' : '—'}</td></tr>`).join('')}</tbody></table></div>
    <div class="row" style="margin-top:12px">${dl ? `<button class="btn" data-act="exp" data-k="att">${I.down} ${L('تنزيل CSV', 'Download CSV')}</button>` : ''}<button class="btn" data-act="copyT" data-k="att">${I.copy} ${L('نسخ للصق في Excel', 'Copy for Excel')}</button></div>` : `<p class="mut">${t('لا يوجد حضور مسجّل في هذا الشهر.', 'No attendance recorded this month.')}</p>`}
  </section>`;
};
function reportData() {
  const m = UI.rMonth, list = UI.rClass ? kidsOf(UI.rClass) : kids();
  const set = new Set(); list.forEach(c => Object.keys(S.AX[c.id] || {}).forEach(d => { if (d.startsWith(m)) set.add(d); }));
  return {days: [...set].sort(), rows: list.map(c => ({c, s: monthStats(c.id, m)}))};
}

V.data = () => {
  const lb = Number(lsGet('backup')) || 0;
  const ex = Q ? [['kids', 'الطلاب وأولياء الأمور', 'Students and parents', 'الاسم، الحلقة، الميلاد، ولي الأمر، الأرقام، عدد الأجزاء، الموضع الحالي', 'Name, circle, birth date, parent, numbers, juz count, current position'], ['juz', 'الأجزاء المحفوظة', 'Juz memorized', 'كل طالب والأجزاء التي أتمّها', 'Each student and the juz completed'], ['hifz', 'سجل التسميع', 'Recitation log', 'كل تسميع: من وإلى، عدد الآيات، التقدير', 'Every recitation: from, to, ayahs, grade'], ['exams', 'نتائج الاختبارات', 'Exam results', 'كل اختبار ودرجة كل طالب', 'Each exam and every score'], ['log', 'سجل التواصل', 'Contact log', 'كل مكالمة أو رسالة مع ولي الأمر', 'Every call or message with a parent'], ['fees', 'كشف المصروفات', 'Fees sheet', 'المطلوب والمدفوع والمتبقي عن ' + fmtM(UI.fMonth), 'Due, paid and remaining for ' + fmtM(UI.fMonth)], ['pays', 'سجل الدفعات', 'Payments', 'كل دفعة برقم الإيصال', 'Every payment with its receipt number']]
    : [['kids', 'الأطفال وأولياء الأمور', 'Children and parents', 'الاسم، الفصل، الميلاد، ولي الأمر، الأرقام، المستوى، عدد الكتب', 'Name, class, birth date, parent, numbers, level, books'], ['exams', 'نتائج الاختبارات', 'Exam results', 'كل اختبار ودرجة كل طفل والتقدير', 'Each exam, every score and grade'], ['books', 'الكتب المستلمة', 'Books received', 'كل طفل والكتب التي استلمها وتاريخ الاستلام', 'Each child, the books received and when'], ['log', 'سجل التواصل', 'Contact log', 'كل مكالمة أو رسالة أو مقابلة مع ولي الأمر', 'Every call, message or meeting with a parent'], ['fees', 'كشف المصروفات', 'Fees sheet', 'المطلوب والمدفوع والمتبقي عن ' + fmtM(UI.fMonth), 'Due, paid and remaining for ' + fmtM(UI.fMonth)], ['pays', 'سجل الدفعات', 'Payments', 'كل دفعة برقم الإيصال والتاريخ والمبلغ والبند', 'Every payment with receipt number, date, amount and item']];
  const where = LOCAL && SYNC.linked() ? t('البيانات محفوظة على هذا الجهاز وفي حساب الدار أونلاين. النسخة الاحتياطية ما زالت مفيدة لو حُذف شيء بالخطأ، لأن الحذف ينتقل لكل الأجهزة.', 'The data is saved on this device and in the school account online. A backup is still useful if something is deleted by mistake, because a deletion reaches every device.')
    : LOCAL ? t('هذه النسخة تعمل بدون إنترنت: البيانات محفوظة على هذا الجهاز وفي هذا البرنامج فقط، للقسمين معًا. احفظ نسخة احتياطية كل أسبوع على فلاشة أو Google Drive، وبها تنقل البيانات لجهاز آخر.', 'This copy works offline: the data of both sections is saved on this device only. Save a backup every week to a USB stick or Google Drive; the same file moves the data to another device.')
    : t('البيانات محفوظة أونلاين مع هذه الصفحة على claude.ai، وتظهر لكل من تشاركين الصفحة معه. النسخة الاحتياطية تحفظ بيانات العام الدراسي الحالي للقسمين في ملف واحد، ويمكن فتحه في نسخة الكمبيوتر أو الموبايل.', 'The data is saved online with this page on claude.ai and is shown to everyone you share the page with. A backup saves this school year for both sections in one file, which the desktop or phone version can open.');
  return `<div class="vhead"><div><h2>${L('البيانات: حفظ واستيراد', 'Data: backup and import')}</h2><p>${t('النسخ الاحتياطي والاستعادة، واستيراد القوائم من Excel، وتصدير الكشوف.', 'Backup and restore, importing lists from Excel, and exporting sheets.')}</p></div></div>
  <div class="cols">
    ${SYNC.card()}
    <section class="card" style="display:grid;gap:12px;align-content:start"><h3>${L('النسخ الاحتياطي', 'Backup')}</h3>
      <p class="mut sm">${where}</p>
      <p class="sm"><b style="display:inline">${t('آخر نسخة من هذا الجهاز', 'Last backup from this device')}:</b> ${lb ? esc(fmtFull(ds(new Date(lb)))) : t('لم تُحفظ بعد', 'none yet')}</p>
      <div class="row">${dl ? `<button type="button" class="btn pri" data-act="backup">${I.down} ${L('حفظ نسخة احتياطية', 'Save a backup')}</button>` : ''}<button type="button" class="btn" data-act="pickRestore">${I.up} ${L('استعادة من ملف', 'Restore from file')}</button><input type="file" id="restoreFile" accept=".json,application/json" hidden></div>
    </section>
    <section class="card" style="display:grid;gap:12px;align-content:start"><h3>${L(Q ? 'استيراد الطلاب من Excel' : 'استيراد الأطفال من Excel', 'Import ' + E('kids') + ' from Excel')}</h3>
      <ol class="sm" style="margin:0;padding-inline-start:1.3em;display:grid;gap:4px">
        <li>${t('نزّل القالب وافتحه في Excel، أو استخدم ملفك بنفس عناوين الأعمدة.', 'Download the template and open it in Excel, or use your own file with the same column headings.')}</li>
        <li>${t(`صف لكل ${Q ? 'طالب' : 'طفل'}. «الاسم» هو العمود الوحيد المطلوب، والتاريخ يوم/شهر/سنة.`, `One row per ${E('kid')}. Only "Name" is required; dates are day/month/year.`)}${Q ? ' ' + t('الأجزاء المحفوظة تُكتب بالأرقام، مثل: 30، 29 أو 28-30.', 'Write memorized juz as numbers, for example 30, 29 or 28-30.') : ''}</li>
        <li>${t(`اختر الملف (xlsx أو csv) أو انسخ الصفوف من Excel والصقها. ${Q ? 'الحلقات' : 'الفصول'} غير الموجودة تُنشأ تلقائيًا، والأسماء المكررة لا تُضاف مرتين.`, `Choose the file (.xlsx or .csv) or paste the rows. Missing ${E('clss')} are created, and names already listed are skipped.`)}</li>
      </ol>
      <div class="row"><button type="button" class="btn" data-act="impTpl">${I.down} ${L('القالب', 'Template')}</button><button type="button" class="btn pri" data-act="pickImport">${I.file} ${L('اختيار ملف Excel', 'Choose Excel file')}</button><input type="file" id="impFile" accept=".xlsx,.csv,.txt,.tsv,text/csv" hidden></div>
      <label>${L('أو الصق الصفوف هنا مع صف العناوين', 'Or paste the rows here, with the heading row')}<textarea id="impText" rows="3" dir="auto">${esc(UI.impText)}</textarea></label>
      <div><button type="button" class="btn" data-act="impPaste">${L('معاينة', 'Preview')}</button></div>
    </section>
  </div>
  <section class="sec"><h2>${L('تصدير الكشوف إلى Excel', 'Export sheets to Excel')} · ${esc(Q ? QNAME() : t('الحضانة', 'Nursery'))}</h2><div class="grid">
    ${ex.map(([k, a, e, da, de]) => `<div class="card" style="display:grid;gap:8px"><h3>${L(a, e)}</h3><p class="mut sm">${esc(t(da, de))}</p><div class="row">${dl ? `<button class="btn" data-act="exp" data-k="${k}">${I.down} CSV</button>` : ''}<button class="btn" data-act="copyT" data-k="${k}">${I.copy} ${L('نسخ', 'Copy')}</button></div></div>`).join('')}
  </div></section>`;
};

function table(k) {
  const H = (...p) => p.map(([a, e]) => t(a, e));
  const kn = c => cls(c.classId)?.name || '';
  if (k === 'att') { const R = reportData(); return [[...H([Q ? 'الطالب' : 'الطفل', CE('kid')], [Q ? 'الحلقة' : 'الفصل', CE('cls')]), ...R.days, ...H(['حضور', 'Present'], ['غياب', 'Absent'], ['متأخر', 'Late'], ['بعذر', 'Excused'], ['النسبة', 'Rate'])], ...R.rows.map(r => [r.c.name, kn(r.c), ...R.days.map(d => { const v = mk(r.c.id, d); return v ? t(...ST[v]) : ''; }), r.s.p + r.s.l, r.s.a, r.s.l, r.s.x, r.s.n ? r.s.rate + '%' : ''])]; }
  const all = S.children.slice().sort(byName), gen = c => c.gender === 'f' ? t('أنثى', 'Female') : t('ذكر', 'Male'), st = c => c.status === 'left' ? t(Q ? 'منقطع' : 'منسحب', 'Left') : t('مقيد', 'Enrolled');
  if (k === 'kids' && Q) return [H(['الاسم', 'Name'], ['النوع', 'Gender'], ['الحلقة', 'Circle'], ['تاريخ الميلاد', 'Date of birth'], ['ولي الأمر', 'Parent name'], ['صلة القرابة', 'Relation'], ['الهاتف', 'Phone'], ['هاتف آخر', 'Phone 2'], ['العنوان', 'Address'], ['الأجزاء المحفوظة', 'Memorized juz'], ['عدد الأجزاء', 'Juz count'], ['وصل إلى', 'Reached'], ['الهدف', 'Target'], ['ملاحظات', 'Notes'], ['الحالة', 'Status']), ...all.map(c => [c.name, gen(c), kn(c), c.birth || '', c.parentName || '', wT(c.relation || ''), c.phone || '', c.phone2 || '', c.address || '', Object.keys(c.juz || {}).filter(j => c.juz[j]).map(Number).sort((a, b) => b - a).join('، '), juzN(c), c.pos ? posT(c.pos.s, c.pos.a) : '', c.target || '', c.notes || '', st(c)])];
  if (k === 'kids') return [H(['الاسم', 'Name'], ['النوع', 'Gender'], ['الفصل', 'Class'], ['تاريخ الميلاد', 'Date of birth'], ['ولي الأمر', 'Parent name'], ['صلة القرابة', 'Relation'], ['الهاتف', 'Phone'], ['هاتف آخر', 'Phone 2'], ['العنوان', 'Address'], ['المستوى', 'Level'], ['وصل إلى', 'Reached'], ['عدد الكتب', 'Books'], ['ملاحظات صحية', 'Health notes'], ['الحالة', 'Status']), ...all.map(c => [c.name, gen(c), kn(c), c.birth || '', c.parentName || '', wT(c.relation || ''), c.phone || '', c.phone2 || '', c.address || '', lvl(c.levelId)?.name || '', c.reach || '', recv(c), c.health || '', st(c)])];
  if (k === 'juz') { const r = [[...H(['الطالب', 'Student'], ['الحلقة', 'Circle'], ['عدد الأجزاء', 'Juz count']), ...Array.from({length: 30}, (_, i) => t('جزء ', 'Juz ') + (i + 1))]]; all.forEach(c => r.push([c.name, kn(c), juzN(c), ...Array.from({length: 30}, (_, i) => c.juz?.[i + 1] || '')])); return r; }
  if (k === 'hifz') return [H(['التاريخ', 'Date'], ['الطالب', 'Student'], ['الحلقة', 'Circle'], ['النوع', 'Type'], ['من', 'From'], ['إلى', 'To'], ['عدد الآيات', 'Ayahs'], ['الأوجه', 'Pages'], ['الأخطاء', 'Mistakes'], ['التقدير', 'Grade'], ['ملاحظة', 'Note']), ...S.hifz.slice().sort((a, b) => (a.date || '').localeCompare(b.date || '')).map(h => [h.date, kid(h.childId)?.name || '', cls(h.classId)?.name || '', HT[h.type] ? t(...HT[h.type]) : '', posT(h.fs, h.fa), posT(h.ts, h.ta), ayahs(h) || '', h.pages || '', h.err ?? '', HG[h.grade] ? t(...HG[h.grade]) : '', h.note || ''])];
  if (k === 'exams') { const r = [H(['الاختبار', 'Exam'], ['المادة', 'Subject'], [Q ? 'الحلقة' : 'الفصل', CE('cls')], ['التاريخ', 'Date'], [Q ? 'الطالب' : 'الطفل', CE('kid')], ['الدرجة', 'Score'], ['من', 'Out of'], ['التقدير', 'Grade'], ['ملاحظة', 'Note'])]; S.exams.slice().sort((a, b) => a.date < b.date ? -1 : 1).forEach(e => Object.entries(e.scores || {}).forEach(([cid, v]) => { if (v === '' || v == null) return; const mx = Number(e.max) || 10; r.push([e.title, e.subject || '', cls(e.classId)?.name || '', e.date, kid(cid)?.name || '', v, mx, grade(pct(Number(v), mx)), e.notes?.[cid] || '']); })); return r; }
  if (k === 'books') { const r = [H(['الطفل', 'Child'], ['الفصل', 'Class'], ['الكتاب', 'Book'], ['المستوى', 'Level'], ['تاريخ الاستلام', 'Received on'])]; all.forEach(c => Object.entries(c.books || {}).forEach(([bid, d]) => { if (!d) return; const b = S.books.find(x => x.id === bid); r.push([c.name, kn(c), b?.title || t('كتاب محذوف', 'Deleted book'), lvl(b?.levelId)?.name || '', d]); })); return r; }
  if (k === 'fees') { const m = UI.fMonth; return [H([Q ? 'الطالب' : 'الطفل', CE('kid')], [Q ? 'الحلقة' : 'الفصل', CE('cls')], ['الشهر', 'Month'], ['المطلوب', 'Due'], ['المدفوع', 'Paid'], ['المتبقي', 'Remaining'], ['الحالة', 'Status']), ...kids().filter(c => due(c, m) && (!UI.feeClass || c.classId === UI.feeClass)).map(c => { const x = feeRow(c, m); return [c.name, kn(c), m, x.fee, x.paid, x.rem, fstT(x.st)]; })]; }
  if (k === 'pays') return [H(['رقم الإيصال', 'Receipt no.'], ['تاريخ الدفع', 'Date'], [Q ? 'الطالب' : 'الطفل', CE('kid')], [Q ? 'الحلقة' : 'الفصل', CE('cls')], ['البند', 'Item'], ['عن شهر', 'For month'], ['المبلغ', 'Amount'], ['طريقة الدفع', 'Method'], ['ملاحظة', 'Note']), ...S.payments.slice().sort((a, b) => (a.date || '') < (b.date || '') ? -1 : 1).map(p => [rno(p), p.date || '', kid(p.childId)?.name || '', cls(kid(p.childId)?.classId)?.name || '', pkT(p.kind || 'monthly'), p.month || '', p.amount, wT(p.method || ''), p.note || ''])];
  if (k === 'log') return [H(['التاريخ', 'Date'], [Q ? 'الطالب' : 'الطفل', CE('kid')], ['النوع', 'Type'], ['الموضوع', 'Topic'], ['التفاصيل', 'Details'], ['تحتاج متابعة', 'Follow-up']), ...S.contacts.map(x => [x.date, kid(x.childId)?.name || '', kindT(x.kind), x.topic || '', x.note || '', x.follow ? t('نعم', 'Yes') : ''])];
  if (k === 'tpl') return templateRows();
  return [];
}
const NAMES = {att: () => (Q ? 'quran-' : '') + 'attendance-' + UI.rMonth, kids: () => Q ? 'quran-students' : 'children', exams: () => (Q ? 'quran-' : '') + 'exams', books: () => 'books-received', log: () => (Q ? 'quran-' : '') + 'contact-log', fees: () => (Q ? 'quran-' : '') + 'fees-' + UI.fMonth, pays: () => (Q ? 'quran-' : '') + 'payments', juz: () => 'quran-juz', hifz: () => 'quran-recitation-log', tpl: () => (Q ? 'quran-students' : 'children') + '-import-template'};
