/* ---------- the start screen: one tile and icon for each section ---------- */
V.start = () => {
  const act = B => B.children.filter(c => c.status !== 'left');
  const n = act(SN), q = act(SQ), avg = q.length ? Math.round(q.reduce((s, c) => s + juzN(c), 0) * 10 / q.length) / 10 : 0;
  const cnt = (n, one, two, few, en1, en) => LANG === 'en' ? n + ' ' + (n === 1 ? en1 : en) : n === 2 ? two : n >= 3 && n <= 10 ? n + ' ' + few : n + ' ' + (n === 0 ? few : one);
  const chips = list => loaded ? `<span class="chips">${list.map(x => `<span class="chip">${x}</span>`).join('')}</span>` : '';
  const goT = `<span class="go flip">${L('دخول', 'Enter')} ${I.next}</span>`;
  return `<section class="start">
    <div class="hello"><h2>${L('أهلًا بكم في ' + esc(NAME()), 'Welcome to ' + esc(NAME()))}</h2><p>${t('اختيار القسم', 'Choose a section')}</p></div>
    <div class="tiles">
      <button type="button" class="tile n" data-act="enter" data-v="n" aria-label="${esc(t('دخول الحضانة', 'Enter the nursery'))}">
        <span class="tic">${I.kid}</span><b>${L('الحضانة', 'Nursery')}</b>
        <span class="d">${t('الحضور والغياب، الفصول، المنهج والكتب، الاختبارات، الأنشطة، المصاريف وأولياء الأمور.', 'Attendance, classes, curriculum and books, exams, activities, fees and parents.')}</span>
        ${chips([cnt(n.length, 'طفل', 'طفلان', 'أطفال', 'child', 'children'), cnt(SN.classes.length, 'فصل', 'فصلان', 'فصول', 'class', 'classes')])}
        ${goT}<img class="art" src="brand/kids.webp" alt="">
      </button>
      <button type="button" class="tile q" data-act="enter" data-v="q" aria-label="${esc(t('دخول ' + QNAME(), 'Enter the Quran school'))}">
        <span class="tic">${I.mushaf}</span><b>${L(esc(QNAME()), 'Quran school')}</b>
        <span class="d">${t('الحضور والغياب، الحلقات، التسميع والحفظ والأجزاء، الاختبارات، المسابقات، المصاريف وأولياء الأمور.', 'Attendance, circles, recitation, memorization and juz, exams, competitions, fees and parents.')}</span>
        ${chips([cnt(q.length, 'طالب', 'طالبان', 'طلاب', 'student', 'students'), cnt(SQ.classes.length, 'حلقة', 'حلقتان', 'حلقات', 'circle', 'circles'), t(`متوسط الحفظ ${avg} جزء`, `average ${avg} juz`)])}
        ${goT}
      </button>
    </div>
    <p class="foot">${t('كل قسم له بياناته الخاصة. للتنقل بين القسمين استخدم الزر أعلى الصفحة، وللرجوع لهذه الشاشة اضغط على الشعار.', 'Each section keeps its own data. Switch with the buttons at the top, and tap the logo to come back here.')}</p>
  </section>`;
};

/* ---------- csv / copy ---------- */
const csv = rows => '\ufeff' + rows.map(r => r.map(v => { const s = String(v ?? ''); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');
const tsv = rows => rows.map(r => r.map(v => String(v ?? '').replace(/[\t\n]/g, ' ')).join('\t')).join('\n');
async function copyText(s, ok) { try { await navigator.clipboard.writeText(s); toast(ok); return true; } catch { toast(t('تعذّر النسخ في هذا المتصفح', 'Copying is not available in this browser')); return false; } }

/* ---------- printing a receipt: the phone app has its own print screen; elsewhere the page prints only the receipt ---------- */
async function printReceipt(p) {
  const C = window.Capacitor;
  if (C?.isNativePlatform?.()) {
    if (!C.Plugins?.DarPrint) return toast(t('الطباعة غير متاحة في هذه النسخة من التطبيق، استخدم «حفظ كملف»', 'Printing is not available in this version of the app; use "Save as file"'));
    try { await C.Plugins.DarPrint.print({html: receiptDoc(p), name: (Q ? 'quran-' : '') + 'receipt-' + rno(p)}); } catch { toast(t('تعذّرت الطباعة', 'Printing failed')); }
    return;
  }
  let box = $('#printArea'); if (!box) { box = document.createElement('div'); box.id = 'printArea'; document.body.append(box); }
  box.innerHTML = `<style>${RC_CSS}</style>` + receiptHTML(p);
  const r = document.documentElement, done = () => { r.classList.remove('printing'); box.innerHTML = ''; };
  r.classList.add('printing');
  addEventListener('afterprint', done, {once: true});
  setTimeout(() => { try { window.print(); } catch {} setTimeout(() => { if (!matchMedia('print').matches) done(); }, 1500); }, 60);
}

/* ---------- actions ---------- */
const go = v => { if (location.hash !== '#' + v) location.hash = v; else { UI.view = v; render(); } };
// after confirming a delete from inside a student's file, come back to the same file
function backToFile() { const b = M?.k === 'child' ? {a: M.a, tab: M.tab} : null; return () => { if (b && kid(b.a)) { MOD.child.tab = b.tab; openM('child', b.a); } }; }
const ACT = {
  close: closeM,
  askYes: async () => { const f = askCb; askCb = null; closeM(); if (f) await f(); },
  settings: () => openM('settings'),
  apps: () => openM('apps'),
  copyIphone: () => copyText(IPHONE_URL, t('تم نسخ الرابط، ابعته للآيفون وافتحه من Safari', 'Link copied; send it to the iPhone and open it in Safari')),
  getApp: (d, el) => getApp(d.k, el),
  // updates of the offline copy
  updNow: () => { if (M?.save && M.k !== 'settings') return toast(t('احفظ أو أغلق النافذة المفتوحة أولًا', 'Save or close the open window first')); location.reload(); },
  updCheck: async () => { const again = () => { if (M?.k === 'settings') openM('settings', null, vals($('#mf'))); }; const p = checkUpdate(true); again(); await p; again(); },
  updBack: () => ask(t('الرجوع للنسخة المثبتة على الجهاز؟ البيانات لن تتأثر، ولن تُنزَّل هذه النسخة مرة أخرى.', 'Go back to the version installed on this device? Your data is not affected, and this version will not be downloaded again.'), updBack, t('رجوع', 'Go back')),
  // sync between devices
  syncIn: () => SYNC.form(),
  syncNow: () => SYNC.run(),
  syncStop: () => SYNC.stop(),
  syncTake: () => SYNC.finish('take'),
  syncMerge: () => SYNC.finish('merge'),
  // the two sections, the language and the theme
  enter: d => { lsSet('side', d.v); setSide(d.v); go('home'); },
  side: d => { lsSet('side', d.v); setSide(d.v); if (UI.view === 'start') go('home'); },
  lang: () => setLang({ar: 'en', en: 'both', both: 'ar'}[LANG]),
  theme: () => setTheme({auto: 'light', light: 'dark', dark: 'auto'}[THEME]),
  // data: backup, restore, import, export
  backup: () => doBackup(),
  pickRestore: () => $('#restoreFile')?.click(),
  pickImport: () => $('#impFile')?.click(),
  impPaste: () => { const v = $('#impText')?.value ?? UI.impText; UI.impText = v; if (!v.trim()) return toast(t('الصق الصفوف أولًا مع صف العناوين', 'Paste the rows first, with the heading row')); prepImport(parseTable(v)); },
  impTpl: async () => {
    const rows = table('tpl');
    if (dl) { try { await dl.save({filename: NAMES.tpl() + '.csv', data: csv(rows)}); toast(t('تم تنزيل القالب، افتحه في Excel', 'Template downloaded; open it in Excel')); return; } catch (e) { if (e?.code === 'declined') return; } }
    copyText(tsv(rows), t('تم نسخ عناوين القالب، الصقها في أول صف في Excel', 'Template headings copied; paste them into the first row in Excel'));
  },
  exp: async d => { try { await dl.save({filename: NAMES[d.k]() + '.csv', data: csv(table(d.k))}); toast(t('تم التنزيل', 'Downloaded')); } catch (e) { if (e?.code !== 'declined') toast(t('تعذّر التنزيل، استخدم زر النسخ', 'Download failed; use the copy button')); } },
  copyT: d => copyText(tsv(table(d.k)), t('تم النسخ، الصقه في Excel أو Google Sheets', 'Copied; paste it into Excel or Google Sheets')),
  // classes / circles and children / students
  addClass: () => openM('cls'), editClass: d => openM('cls', d.id),
  delClass: d => { const c = cls(d.id), n = kidsOf(d.id).length; if (n) return toast(t(`انقل ${Q ? 'طلاب الحلقة' : 'أطفال الفصل'} (${n}) إلى ${Q ? 'حلقة أخرى' : 'فصل آخر'} قبل حذفه`, `Move the ${n} ${E('kids')} to another ${E('cls')} before deleting it`)); ask(t('حذف ', 'Delete ') + (c?.name || t(Q ? 'الحلقة' : 'الفصل', 'this ' + E('cls'))) + t('؟', '?'), () => del(cp('classes', d.id))); },
  addChild: d => { MOD.kidForm.cls = d.cls || (UI.view === 'attendance' ? UI.attClass : UI.view === 'hifz' ? UI.hClass : ''); openM('kidForm'); },
  editChild: d => openM('kidForm', d.id),
  delChild: d => { const c = kid(d.id); ask(t(`حذف ${c?.name || ''} نهائيًا؟ يمكنك بدلًا من ذلك تغيير حالته إلى «${Q ? 'منقطع' : 'منسحب'}» للاحتفاظ بسجله.`, `Delete ${c?.name || ''} for good? You can instead set the status to "Left" to keep the record.`), () => del(cp('children', d.id))); },
  child: d => { MOD.child.tab = d.tab || ''; openM('child', d.id); },
  ptab: d => { if (!M) return; M.tab = d.v; M.dirty = false; $('#mb').innerHTML = profile(M.a); },
  goAtt: d => { UI.attClass = d.id; UI.attDate = today(); go('attendance'); },
  goKids: d => { UI.fClass = d.id; UI.q = ''; go('children'); },
  // attendance
  attClass: d => { UI.attClass = d.id; render(); },
  day: d => { const n = Number(d.n); UI.attDate = n === 0 ? today() : addDays(UI.attDate, n); if (UI.attDate > today()) UI.attDate = today(); if (UI.attDate < YS) UI.attDate = YS; render(); },
  mark: d => { const v0 = mk(d.id, UI.attDate); mark(UI.attDate, UI.attClass, [d.id], v0 === d.v ? null : d.v); },
  markAll: d => { const list = kidsOf(UI.attClass); if (!list.length) return; if (d.v) { const u = list.filter(c => !mk(c.id, UI.attDate)).map(c => c.id); if (u.length) mark(UI.attDate, UI.attClass, u, 'p'); else toast(t(`كل ${Q ? 'الطلاب' : 'الأطفال'} مسجّلون بالفعل، غيّر حالة أي اسم من أزراره`, `Everyone is already marked; change anyone with their buttons`)); } else ask(t(`مسح تسجيل الحضور ${Q ? 'لهذه الحلقة' : 'لهذا الفصل'} في هذا اليوم؟`, `Clear attendance for this ${E('cls')} on this day?`), () => mark(UI.attDate, UI.attClass, list.map(c => c.id), null), t('مسح', 'Clear')); },
  logQuick: async d => { if (await put(cp('contacts', uid()), {childId: d.id, kind: 'wa', date: today(), topic: d.topic, note: '', follow: false, at: Date.now()})) toast(t('تم التسجيل في سجل التواصل', 'Saved to the contact log')); },
  // Quran: recitation, juz, circles
  sess: d => openM('sess', d.id || ''),
  goHifz: d => { UI.hClass = d.id || ''; go('hifz'); },
  hClass: d => { UI.hClass = d.id || ''; render(); },
  toggleJuz: d => { const c = kid(d.id); if (!c) return; const on = !!c.juz?.[d.j]; put(cp('children', d.id), {juz: {[d.j]: on ? null : today()}}, 'update').then(ok => { if (ok) toast(on ? t(`أُلغيت علامة الجزء ${d.j}`, `Juz ${d.j} unmarked`) : t(`تم تعليم الجزء ${d.j} محفوظًا`, `Juz ${d.j} marked as memorized`)); }); },
  delSess: d => { const back = backToFile(); ask(t('حذف هذا التسميع من السجل؟', 'Delete this recitation from the log?'), async () => { await del(cp('hifz', d.id)); back(); }); },
  // curriculum (nursery)
  addLevel: () => openM('level'), editLevel: d => openM('level', d.id),
  delLevel: d => { const l = lvl(d.id), nb = booksOf(d.id).length; ask(t(`حذف ${l?.name || 'المستوى'}${nb ? ` وكتبه (${nb})` : ''} وموضوعاته؟`, `Delete ${l?.name || 'this level'}${nb ? ` and its ${nb} books` : ''} and topics?`), async () => { for (const b of booksOf(d.id)) await del('books/' + b.id); for (const tp of S.topics.filter(x => x.levelId === d.id)) await del('topics/' + tp.id); await del('levels/' + d.id); }); },
  quickLevels: async () => { const base = levels().length, nm4 = LANG === 'en' ? ['Level 1', 'Level 2', 'Level 3', 'Level 4'] : ['المستوى الأول', 'المستوى الثاني', 'المستوى الثالث', 'المستوى الرابع']; for (let i = 0; i < 4; i++) if (!await put('levels/' + uid(), {name: nm4[i], order: base + i + 1, goals: ''})) return; toast(t('تم إنشاء 4 مستويات، يمكنك تعديل أسمائها', '4 levels created; you can rename them')); },
  addBook: d => { MOD.book.lvl = d.lvl || ''; openM('book'); }, editBook: d => openM('book', d.id),
  delBook: d => { const b = S.books.find(x => x.id === d.id); ask(t(`حذف كتاب ${b?.title || ''}؟ يبقى سجل الاستلام عند الأطفال لكن لن يظهر اسم الكتاب.`, `Delete the book ${b?.title || ''}? The children's records stay, but the book name will not show.`), () => del('books/' + d.id)); },
  deliver: d => openM('deliver', d.id),
  checkAll: () => { const bs = dlg.querySelectorAll('.checks input[type=checkbox]'); const all = [...bs].every(b => b.checked); bs.forEach(b => b.checked = !all); },
  addTopic: d => { MOD.topic.lvl = d.lvl || ''; openM('topic'); }, editTopic: d => openM('topic', d.id),
  delTopic: d => ask(t('حذف هذا الموضوع من الخطة؟', 'Delete this topic from the plan?'), () => del('topics/' + d.id)),
  topicDone: (d, el) => { put('topics/' + d.id, {done: el.checked}, 'update'); },
  toggleBook: (d, el) => { put('children/' + d.id, {books: {[d.b]: el.checked ? today() : null}}, 'update'); },
  saveReach: async d => { if (await put('children/' + d.id, {reach: $('#preach').value.trim()}, 'update')) { toast(t('تم الحفظ', 'Saved')); if (M) M.dirty = false; } },
  // exams and activities
  addExam: () => openM('exam'), editExam: d => openM('exam', d.id),
  delExam: d => { const e = S.exams.find(x => x.id === d.id); ask(t(`حذف ${e?.title || 'الاختبار'} ودرجاته؟`, `Delete ${e?.title || 'this exam'} and its scores?`), () => del(cp('exams', d.id))); },
  scores: d => openM('scores', d.id), sendRes: d => openM('sendRes', d.id),
  addAct: () => openM('act'), editAct: d => openM('act', d.id),
  delAct: d => { const a = S.activities.find(x => x.id === d.id); ask(t(`حذف ${a?.title || 'النشاط'}؟`, `Delete ${a?.title || 'this activity'}?`), () => del(cp('activities', d.id))); },
  actDone: d => { const a = S.activities.find(x => x.id === d.id); if (a) put(cp('activities', d.id), {done: !a.done}, 'update'); },
  actF: d => { UI.actF = d.v; render(); },
  notifyAct: d => openM('notifyAct', d.id),
  // parents and contact
  prepMsgs: () => openM('prep'),
  copyNums: () => copyText(kids().filter(c => (!UI.pClass || c.classId === UI.pClass) && c.phone).map(c => c.phone).join('\n'), t('تم نسخ الأرقام', 'Numbers copied')),
  addLog: () => openM('log'),
  logF: d => { UI.logF = d.v; render(); },
  followDone: d => put(cp('contacts', d.id), {follow: false}, 'update'),
  delLog: d => { const back = backToFile(); ask(t('حذف هذا التواصل من السجل؟', 'Delete this contact from the log?'), async () => { await del(cp('contacts', d.id)); back(); }); },
  saveLog: async d => {
    const v = {childId: d.id, kind: $('#lkind').value, date: $('#ldate').value || today(), topic: $('#ltopic').value.trim(), note: $('#lnote').value.trim(), follow: $('#lfollow').checked, at: Date.now()};
    if (!v.topic && !v.note) return toast(t('اكتب موضوع التواصل أو تفاصيله', 'Write the topic or the details'));
    if (await put(cp('contacts', uid()), v)) { toast(t('تم الحفظ في السجل', 'Saved to the log')); if (M) { M.dirty = false; $('#mb').innerHTML = profile(d.id); } }
  },
  // fees
  addPay: d => { MOD.pay.pre = {id: d.id || '', m: d.m, amt: d.amt !== undefined ? (Number(d.amt) || '') : undefined}; openM('pay'); },
  receipt: d => openM('receipt', d.id),
  delPay: d => { const p = S.payments.find(x => x.id === d.id), back = backToFile(); ask(t('حذف دفعة ', 'Delete the payment of ') + (p ? money(p.amount) + t(' لـ ', ' for ') + (kid(p.childId)?.name || '') : '') + t('؟', '?'), async () => { await del(cp('payments', d.id)); back(); }); },
  remindAll: () => openM('remind'),
  feeF: d => { UI.feeF = d.v; render(); },
  printRcpt: d => { const p = S.payments.find(x => x.id === d.id) || (lastPay?.id === d.id ? lastPay : null); if (p) printReceipt(p); },
  saveRcpt: async d => { const p = S.payments.find(x => x.id === d.id) || (lastPay?.id === d.id ? lastPay : null); if (!p || !dl) return; try { await dl.save({filename: (Q ? 'quran-' : '') + 'receipt-' + rno(p) + '.html', data: receiptDoc(p, true)}); toast(t('تم حفظ الإيصال، افتحه للطباعة', 'Receipt saved; open it to print')); } catch (e) { if (e?.code !== 'declined') toast(t('تعذّر حفظ الإيصال', 'Could not save the receipt')); } },
  copyRcpt: d => { const p = S.payments.find(x => x.id === d.id) || lastPay; if (p) copyText(receiptText(p), t('تم نسخ الإيصال', 'Receipt copied')); }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  if (el.type !== 'checkbox') e.preventDefault();
  f(el.dataset, el, e);
});
const CH = {
  attDate: v => { if (v) { UI.attDate = v > today() ? today() : v < YS ? YS : v; render(); } },
  fClass: v => { UI.fClass = v; $('#childList').innerHTML = childList(); },
  exClass: v => { UI.exClass = v; render(); },
  rMonth: v => { UI.rMonth = v; render(); },
  rClass: v => { UI.rClass = v; render(); },
  pClass: v => { UI.pClass = v; render(); },
  fMonth: v => { UI.fMonth = v; render(); },
  feeClass: v => { UI.feeClass = v; render(); },
  restoreFile: (v, el) => { const f = el.files?.[0]; el.value = ''; if (f) doRestore(f); },
  impFile: async (v, el) => {
    const f = el.files?.[0]; el.value = ''; if (!f) return;
    toast(t('جارٍ قراءة الملف…', 'Reading the file…'));
    try { prepImport(await readSheetFile(f)); }
    catch (e) { toast(e?.msg || t('تعذّر قراءة الملف. احفظه من Excel بصيغة xlsx أو CSV، أو انسخ الصفوف والصقها.', 'The file could not be read. Save it from Excel as .xlsx or CSV, or copy the rows and paste them.')); }
  },
  payKid: payPick, payMonth: payPick, payKind: payPick,
  tpl: v => { UI.tpl = v; UI.msg = TPLS()[v]?.t || ''; render(); },
  pm: v => { if (M) { M.pm = v; $('#mb').innerHTML = profile(M.a); } },
  plevel: (v, el) => put('children/' + el.dataset.id, {levelId: v}, 'update'),
  dc: (v, el) => { const vv = vals($('#mf')); openM('deliver', el.dataset.b, {dc: v, dd: vv.dd}); },
  prefLang: v => { const vv = vals($('#mf')); setLang(v); openM('settings', null, vv); },
  prefTheme: v => setTheme(v),
  sessKid: sessKidChanged,
  sessType: () => sessHint(), sFs: () => sessHint(), sTs: () => sessHint(),
  juzDone: (v, el) => { el.dataset.touched = '1'; }
};
document.addEventListener('change', e => { const f = CH[e.target.id]; if (f) f(e.target.value, e.target); });
document.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'q') { UI.q = e.target.value; $('#childList').innerHTML = childList(); }
  else if (id === 'msg') UI.msg = e.target.value;
  else if (id === 'impText') UI.impText = e.target.value;
  else if (id === 'sFa' || id === 'sTa') sessHint();
});

/* ---------- routing + start ---------- */
const VIEWS = ['start', 'home', 'attendance', 'children', 'classes', 'curriculum', 'hifz', 'exams', 'activities', 'fees', 'parents', 'reports', 'data'];
// each side has its own pages: the Quran school has memorization in place of the curriculum
const viewFor = h => { let v = VIEWS.includes(h) ? h : 'home'; if (v === 'curriculum' && Q) v = 'hifz'; if (v === 'hifz' && !Q) v = 'curriculum'; return v; };
function route() {
  const h = location.hash.slice(1), v = viewFor(h);
  UI.view = v; if (h && h !== v) history.replaceState(null, '', '#' + v);
  render(); window.scrollTo({top: 0});
  requestAnimationFrame(() => requestAnimationFrame(() => $('#tabs a[aria-current]')?.scrollIntoView({block: 'nearest', inline: 'nearest'})));
}
addEventListener('hashchange', route);
let restoreM = null;
function start(d) {
  if (d?.ui) Object.assign(UI, d.ui, {attDate: d.ui.attDate || today()});
  restoreM = d?.modal || null;
  // a fresh open starts at the two section tiles; a reload stays on its page
  const h = location.hash.slice(1);
  UI.view = h ? viewFor(h) : d?.ui?.view ? viewFor(d.ui.view) : 'start';
  applyPrefs();
  if (LOCAL) { $('#modeChip').hidden = false; document.title = t('دار بر الوالدين', 'Dar Birr Alwalidain'); }
  render(); boot();
  if (LOCAL) {
    // this copy started: it is safe to open it again (see tools/update-loader.js)
    try { localStorage.removeItem(LKEY + '-upd-boot'); } catch {}
    if (UPD.pwa) { navigator.serviceWorker.addEventListener('message', swMsg); navigator.serviceWorker.register('sw.js').catch(() => {}); }
    if (UPD.base || UPD.pwa) { setTimeout(() => checkUpdate(), 4000); setInterval(() => checkUpdate(), 6 * 36e5); addEventListener('online', () => setTimeout(() => checkUpdate(), 2000)); }
  }
  if (restoreM) { const tm2 = setInterval(() => { if (loaded) { clearInterval(tm2); const r = restoreM; restoreM = null; try { openM(r.k, r.a, r.v); if (M && r.tab && r.k === 'child') { M.tab = r.tab; $('#mb').innerHTML = profile(r.a); } } catch {} } }, 300); setTimeout(() => clearInterval(tm2), 15000); }
}
const H = window.claude?.hot;
H?.snapshot?.(() => ({ui: {...UI}, modal: M?.k ? {k: M.k, a: M.a ?? null, tab: M.tab, v: M.save && $('#mf') ? vals($('#mf')) : null} : null}));
H?.ready ? H.ready(start) : start(H?.data ?? {});
addEventListener('claude:export', e => {
  if (UI.view !== 'children') return;
  e.detail.setRows('#childList', kids().map(c => Q
    ? {[t('الاسم', 'Name')]: c.name, [t('الحلقة', 'Circle')]: cls(c.classId)?.name || '', [t('ولي الأمر', 'Parent')]: c.parentName || '', [t('الهاتف', 'Phone')]: c.phone || '', [t('الأجزاء', 'Juz')]: juzN(c), [t('وصل إلى', 'Reached')]: c.pos ? posT(c.pos.s, c.pos.a) : ''}
    : {[t('الاسم', 'Name')]: c.name, [t('الفصل', 'Class')]: cls(c.classId)?.name || '', [t('ولي الأمر', 'Parent')]: c.parentName || '', [t('الهاتف', 'Phone')]: c.phone || '', [t('المستوى', 'Level')]: lvl(c.levelId)?.name || '', [t('الكتب المستلمة', 'Books received')]: recv(c)}));
});
