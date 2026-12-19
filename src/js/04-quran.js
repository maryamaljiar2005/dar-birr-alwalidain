/* ---------- Quran school: memorization, recitation sessions, juz ---------- */
const suraOpts = sel => SURA.map((s, i) => opt(i + 1, (i + 1) + ' · ' + t(s.ar, s.en), sel)).join('');
const gradeChip = g => HG[g] ? `<span class="gr ${g}">${t(...HG[g])}</span>` : '';
const rangeT = h => `${esc(posT(h.fs, h.fa))} – ${esc(posT(h.ts, h.ta))}`;
const juzList = c => Object.keys(c.juz || {}).filter(j => c.juz[j]).map(Number).sort((a, b) => b - a);

V.hifz = () => {
  if (UI.hClass && !cls(UI.hClass)) UI.hClass = '';
  const list = UI.hClass ? kidsOf(UI.hClass) : kids(), ids = new Set(list.map(c => c.id));
  const td = today(), m = td.slice(0, 7), ms = S.hifz.filter(h => (h.date || '').startsWith(m) && ids.has(h.childId));
  const newA = ms.filter(h => h.type === 'new').reduce((s, h) => s + ayahs(h), 0);
  const tdN = S.hifz.filter(h => h.date === td && ids.has(h.childId)).length;
  const jz = list.reduce((s, c) => s + juzN(c), 0);
  const jm = list.reduce((s, c) => s + Object.values(c.juz || {}).filter(d => d && String(d).startsWith(m)).length, 0);
  const head = `<div class="vhead"><div><h2>${L('الحفظ والأجزاء', 'Memorization and juz')}</h2><p>${t('ما حفظه كل طالب، وأين وصل، وآخر تسميع له، والأجزاء التي أتمّها من 30 جزءًا.', 'What each student has memorized, where they reached, their last recitation and the juz completed out of 30.')}</p></div><button class="btn pri" data-act="sess" ${kids().length ? '' : 'disabled'}>${I.plus} ${L('تسميع جديد', 'New recitation')}</button></div>`;
  if (!kids().length) return head + emptyCard(t('لا يوجد طلاب بعد', 'No students yet'), t('أضف الطلاب أولًا، ثم سجّل التسميع لكل طالب.', 'Add students first, then record each recitation.'), addKidBtn());
  return head + `<div class="pills" style="margin-bottom:16px"><button class="pill" data-act="hClass" data-id="" aria-pressed="${!UI.hClass}">${L('الكل', 'All')}</button>${classes().map(c => `<button class="pill" data-act="hClass" data-id="${esc(c.id)}" aria-pressed="${UI.hClass === c.id}">${esc(c.name)} <span class="mut">${kidsOf(c.id).length}</span></button>`).join('')}</div>
  <div class="stats">
    <div class="stat"><b>${list.length ? Math.round(jz * 10 / list.length) / 10 : '—'}</b><span>${L('متوسط الأجزاء لكل طالب', 'average juz per student')}</span></div>
    <div class="stat"><b>${jz}</b><span>${L('مجموع الأجزاء المحفوظة', 'juz memorized in total')}</span></div>
    <div class="stat"><b>${newA}</b><span>${L(`آية حفظ جديد في ${esc(fmtM(m))}`, `new ayahs in ${esc(fmtM(m))}`)}</span></div>
    <div class="stat"><b>${jm}</b><span>${L('جزء اكتمل هذا الشهر', 'juz completed this month')}</span></div>
    <div class="stat"><b>${tdN}</b><span>${L('تسميع اليوم', 'recitations today')}</span></div>
  </div>
  <section class="card sec">${list.map(c => {
    const n = juzN(c), h = sessOf(c.id)[0], p = c.pos;
    return `<div class="hrow"><div><b>${esc(c.name)}</b><div class="mut sm">${esc(cls(c.classId)?.name || noCls())}${c.target ? ' · ' + t('الهدف', 'Target') + ': ' + esc(c.target) : ''}</div></div>
      <div style="display:grid;gap:4px"><div class="prog" role="img" aria-label="${t(`${n} من 30 جزءًا`, `${n} of 30 juz`)}"><span style="width:${n * 100 / 30}%"></span></div><span class="sm">${t(`${n} من 30 جزءًا`, `${n} of 30 juz`)}</span></div>
      <div class="p2 sm">${p ? `<span class="pos">${t('وصل إلى', 'Reached')}: ${esc(posT(p.s, p.a))}</span>` : `<span class="mut">${t('لم يُسجّل موضع الحفظ بعد', 'No position yet')}</span>`}<br><span class="mut">${h ? t('آخر تسميع', 'Last') + ': ' + esc(fmtD(h.date)) + ' · ' + esc(t(...HT[h.type] || HT.new)) + ' · ' : t('لا يوجد تسميع مسجّل', 'No recitation yet')}</span>${h ? gradeChip(h.grade) : ''}</div>
      <div class="row"><button class="btn pri" data-act="sess" data-id="${esc(c.id)}">${L('تسميع', 'Recite')}</button><button class="btn ghost" data-act="child" data-id="${esc(c.id)}" data-tab="hifz">${L('الملف', 'File')}</button></div></div>`;
  }).join('') || `<p class="mut">${t('لا يوجد طلاب في هذه الحلقة.', 'No students in this circle.')}</p>`}</section>`;
};

function hifzReport(m) {
  const list = UI.rClass ? kidsOf(UI.rClass) : kids();
  if (!list.length) return '';
  const rows = list.map(c => {
    const ss = S.hifz.filter(h => h.childId === c.id && (h.date || '').startsWith(m));
    const nw = ss.filter(h => h.type === 'new'), gs = ss.map(h => HGV[h.grade]).filter(Boolean);
    const avg = gs.length ? gs.reduce((a, b) => a + b, 0) / gs.length : 0;
    const g = avg ? Object.keys(HGV).find(k => HGV[k] === Math.round(avg)) : '';
    return {c, n: ss.length, a: nw.reduce((s, h) => s + ayahs(h), 0), r: ss.filter(h => h.type !== 'new').length, g};
  });
  return `<section class="card sec"><h3 style="margin-bottom:10px">${L(`الحفظ في ${esc(fmtM(m))}`, `Memorization in ${esc(fmtM(m))}`)}</h3>
    <div class="scroll"><table class="tbl stack"><thead><tr><th>${L('الطالب', 'Student')}</th><th>${L('مرات التسميع', 'Recitations')}</th><th>${L('آيات جديدة', 'New ayahs')}</th><th>${L('مراجعة وتثبيت', 'Review')}</th><th>${L('متوسط التقدير', 'Average grade')}</th><th>${L('الأجزاء', 'Juz')}</th><th>${L('وصل إلى', 'Reached')}</th></tr></thead>
    <tbody>${rows.map(r => `<tr><td><b>${esc(r.c.name)}</b></td><td>${r.n}</td><td>${r.a}</td><td>${r.r}</td><td>${gradeChip(r.g) || '—'}</td><td>${juzN(r.c)}/30</td><td>${r.c.pos ? esc(posT(r.c.pos.s, r.c.pos.a)) : '—'}</td></tr>`).join('')}</tbody></table></div>
    <div class="row" style="margin-top:12px">${dl ? `<button class="btn" data-act="exp" data-k="hifz">${I.down} ${L('سجل التسميع CSV', 'Recitation log CSV')}</button>` : ''}<button class="btn" data-act="copyT" data-k="hifz">${I.copy} ${L('نسخ سجل التسميع', 'Copy recitation log')}</button></div></section>`;
}

// where the next recitation most likely starts: right after the saved position, in the student's direction
function sessDefaults(c) {
  const back = (c?.dir || 'back') === 'back', p = c?.pos;
  if (!p || !okPos(p.s, p.a)) { const s = back ? 114 : 1; return {fs: s, fa: 1, ts: s, ta: SURA[s - 1].n}; }
  const n = SURA[p.s - 1].n;
  if (p.a < n) return {fs: p.s, fa: p.a + 1, ts: p.s, ta: Math.min(n, p.a + 5)};
  const s = Math.min(114, Math.max(1, back ? p.s - 1 : p.s + 1));
  return {fs: s, fa: 1, ts: s, ta: Math.min(SURA[s - 1].n, 5)};
}
// does this recitation finish a juz? forward: it ends on the juz's last ayah; from An-Nas upwards: it ends a surah that opens the juz
function juzFinished(c, ts, ta) {
  if (!okPos(ts, ta)) return 0;
  const j = juzOf(ts, ta), back = (c?.dir || 'back') === 'back';
  if (!back) return absA(ts, ta) === juzEnd(j) ? j : 0;
  return ta === SURA[ts - 1].n && JUZ[j - 1][0] === ts ? j : 0;
}
MOD.sess = (cid, v) => {
  const c = kid(cid), d = sessDefaults(c);
  modal({title: L('تسميع جديد', 'New recitation'), wide: true, v, body: `<div class="fg">
    <label class="full">${L('الطالب', 'Student')} *<select name="childId" id="sessKid">${opt('', tb('اختر الطالب', 'Choose a student'), cid)}${kids().map(k => opt(k.id, k.name + (cls(k.classId) ? ' – ' + cls(k.classId).name : ''), cid)).join('')}</select></label>
    <label>${L('التاريخ', 'Date')}<input name="date" type="date" value="${today()}" max="${today()}"></label>
    <label>${L('النوع', 'Type')}<select name="type" id="sessType">${Object.entries(HT).map(([k, n]) => opt(k, tb(...n), 'new')).join('')}</select></label>
    <label>${L('من سورة', 'From surah')}<select name="fs" id="sFs">${suraOpts(d.fs)}</select></label>
    <label>${L('من آية', 'From ayah')}<input name="fa" id="sFa" type="number" min="1" inputmode="numeric" value="${d.fa}"></label>
    <label>${L('إلى سورة', 'To surah')}<select name="ts" id="sTs">${suraOpts(d.ts)}</select></label>
    <label>${L('إلى آية', 'To ayah')}<input name="ta" id="sTa" type="number" min="1" inputmode="numeric" value="${d.ta}"></label>
    <label>${L('التقدير', 'Grade')}<select name="grade">${Object.entries(HG).map(([k, n]) => opt(k, tb(...n), 'vg')).join('')}</select></label>
    <label>${L('عدد الأخطاء', 'Mistakes')}<input name="err" type="number" min="0" inputmode="numeric"></label>
    <label>${L('عدد الأوجه (اختياري)', 'Pages (optional)')}<input name="pages" type="number" min="0" step="0.5" inputmode="decimal"></label>
    <label class="full">${L('ملاحظة المحفّظ', 'Teacher’s note')}<input name="note" placeholder="${t('مثال: يحتاج مراجعة أحكام النون الساكنة', 'For example: review the rules of noon sakinah')}"></label></div>
    <p class="mut sm" id="sessHint" style="margin-top:10px"></p>
    <label class="chk" style="margin-top:6px"><input type="checkbox" name="juzDone" id="juzDone"> <span id="juzLbl"></span></label>`,
    saveLabel: t('حفظ التسميع', 'Save recitation'),
    save: async x => {
      if (!req(x.childId, t('الطالب', 'the student'))) return false;
      const k = kid(x.childId), h = {childId: x.childId, classId: k?.classId || '', date: x.date || today(), type: x.type, fs: Number(x.fs), fa: Number(x.fa), ts: Number(x.ts), ta: Number(x.ta), grade: x.grade, note: x.note, at: Date.now()};
      for (const [s, a] of [[h.fs, h.fa], [h.ts, h.ta]]) if (!okPos(s, a)) { toast(t(`سورة ${SURA[s - 1]?.ar || ''} فيها ${SURA[s - 1]?.n || 0} آية فقط`, `${SURA[s - 1]?.en || ''} has only ${SURA[s - 1]?.n || 0} ayahs`)); return false; }
      if (x.err !== '') h.err = Number(x.err);
      if (x.pages !== '') h.pages = Number(x.pages);
      if (!await put(cp('hifz', uid()), h)) return false;
      const up = {};
      if (h.type === 'new' && h.date >= (k?.posDate || '')) { up.pos = {s: h.ts, a: h.ta}; up.posDate = h.date; }
      const j = x.juzDone ? (juzFinished(k, h.ts, h.ta) || juzOf(h.ts, h.ta)) : 0;
      if (j) up.juz = {[j]: h.date};
      if (Object.keys(up).length) await put(cp('children', h.childId), up, 'update');
      toast(j ? t(`تم الحفظ، ومبارك إتمام الجزء ${j}`, `Saved. Congratulations on completing juz ${j}`) : t('تم حفظ التسميع', 'Recitation saved'));
    }});
  sessHint(true);
};
function sessHint(first) {
  const f = $('#mf'); if (!f?.elements.fs) return;
  const c = kid(f.elements.childId.value), h = {fs: Number(f.elements.fs.value), fa: Number(f.elements.fa.value), ts: Number(f.elements.ts.value), ta: Number(f.elements.ta.value)};
  const bad = [[h.fs, h.fa], [h.ts, h.ta]].find(([s, a]) => a && !okPos(s, a));
  const n = ayahs(h), j = okPos(h.ts, h.ta) ? juzOf(h.ts, h.ta) : 0, fin = juzFinished(c, h.ts, h.ta);
  $('#sessHint').innerHTML = bad ? `<b style="color:var(--red)">${esc(t(`سورة ${SURA[bad[0] - 1].ar} فيها ${SURA[bad[0] - 1].n} آية`, `${SURA[bad[0] - 1].en} has ${SURA[bad[0] - 1].n} ayahs`))}</b>`
    : n ? esc(t(`${n} آية · الجزء ${j}`, `${n} ayahs · juz ${j}`)) + (c?.pos ? ' · ' + esc(t('آخر موضع', 'Last position')) + ': ' + esc(posT(c.pos.s, c.pos.a)) : '') : '';
  const box = $('#juzDone'); if (!box) return;
  box.closest('label').hidden = !j;
  $('#juzLbl').textContent = t(`تم حفظ الجزء ${fin || j} كاملًا (يُعلَّم في شبكة الأجزاء)`, `Juz ${fin || j} fully memorized (marks it in the juz grid)`);
  if (first || !box.dataset.touched) box.checked = !!fin && f.elements.type.value === 'new' && !c?.juz?.[fin];
}
function sessKidChanged() {
  const f = $('#mf'); if (!f) return;
  const d = sessDefaults(kid(f.elements.childId.value));
  f.elements.fs.value = d.fs; f.elements.fa.value = d.fa; f.elements.ts.value = d.ts; f.elements.ta.value = d.ta;
  const b = $('#juzDone'); if (b) delete b.dataset.touched;
  sessHint(true);
}

function profHifz(c) {
  const ss = sessOf(c.id), n = juzN(c), p = c.pos, cur = p && okPos(p.s, p.a) ? juzOf(p.s, p.a) : 0;
  const m = today().slice(0, 7), mN = ss.filter(h => (h.date || '').startsWith(m)).length;
  return `<div class="row between" style="margin-bottom:14px"><div style="display:grid;gap:6px;flex:1 1 260px"><b>${t(`حفظ ${n} من 30 جزءًا`, `${n} of 30 juz memorized`)}</b><div class="prog"><span style="width:${n * 100 / 30}%"></span></div>
      <span class="sm">${p ? t('وصل إلى', 'Reached') + ': <span class="pos">' + esc(posT(p.s, p.a)) + '</span> · ' : ''}${t('تسميع هذا الشهر', 'Recitations this month')}: ${mN}${c.target ? ' · ' + t('الهدف', 'Target') + ': ' + esc(c.target) : ''}</span></div>
    <div class="row"><button type="button" class="btn pri" data-act="sess" data-id="${esc(c.id)}">${I.plus} ${L('تسميع جديد', 'New recitation')}</button>${c.phone ? `<a class="btn wa" href="${esc(waLink(c.phone, msgHifz(c)))}" target="_blank" rel="noopener">${I.wa} ${L('تقرير الحفظ لولي الأمر', 'Report to parent')}</a>` : ''}</div></div>
    <p class="mut sm" style="margin-bottom:8px">${t('اضغط على رقم الجزء لتعليمه محفوظًا أو لإلغاء العلامة.', 'Tap a juz number to mark it memorized, or to clear it.')}</p>
    <div class="juz">${Array.from({length: 30}, (_, i) => { const j = i + 1, d = c.juz?.[j]; return `<button type="button" class="${d ? 'on' : ''}${cur === j ? ' cur' : ''}" data-act="toggleJuz" data-id="${esc(c.id)}" data-j="${j}" aria-pressed="${!!d}" aria-label="${t('الجزء ', 'Juz ') + j}">${j}<small>${d ? esc(fmtD(d, {day: 'numeric', month: 'short'})) : cur === j ? t('الحالي', 'now') : ''}</small></button>`; }).join('')}</div>
    <p style="margin:18px 0 8px;font-weight:700">${L('سجل التسميع', 'Recitation log')}</p>
    ${ss.length ? `<div class="scroll"><table class="tbl stack ftable"><thead><tr><th>${L('التاريخ', 'Date')}</th><th>${L('النوع', 'Type')}</th><th>${L('من – إلى', 'From – to')}</th><th>${L('الآيات', 'Ayahs')}</th><th>${L('التقدير', 'Grade')}</th><th>${L('ملاحظة', 'Note')}</th><th></th></tr></thead><tbody>${ss.slice(0, 80).map(h => `<tr><td>${esc(fmtD(h.date))}</td><td>${esc(t(...HT[h.type] || HT.new))}</td><td>${rangeT(h)}</td><td>${ayahs(h) || '—'}</td><td>${gradeChip(h.grade)}${h.err != null && h.err !== '' ? ` <span class="mut sm">(${t('أخطاء', 'mistakes')} ${esc(h.err)})</span>` : ''}</td><td style="white-space:normal">${esc(h.note || '')}</td><td><button type="button" class="btn icon ghost" data-act="delSess" data-id="${esc(h.id)}" aria-label="${t('حذف', 'Delete')}">${I.del}</button></td></tr>`).join('')}</tbody></table></div>` : `<p class="mut">${t('لم يُسجّل له تسميع بعد هذا العام.', 'No recitations recorded this year.')}</p>`}`;
}
function msgHifz(c) {
  const n = juzN(c), jl = juzList(c), h = sessOf(c.id)[0], m = today().slice(0, 7), mN = sessOf(c.id).filter(x => (x.date || '').startsWith(m)).length;
  return tm(`السلام عليكم ورحمة الله، ${nm(c)}\nتقرير حفظ ${c.name}:\n• الأجزاء المحفوظة: ${n} من 30${jl.length ? ' (' + jl.join('، ') + ')' : ''}${c.pos ? '\n• وصل في الحفظ إلى ' + posM(c.pos.s, c.pos.a) : ''}${h ? `\n• آخر تسميع ${mFull(h.date)}: ${HT[h.type]?.[0] || ''} من ${posM(h.fs, h.fa)} إلى ${posM(h.ts, h.ta)}، التقدير: ${HG[h.grade]?.[0] || ''}${h.note ? '\n• ملاحظة المحفّظ: ' + h.note : ''}` : ''}\n• مرات التسميع هذا الشهر: ${mN}\nنسأل الله أن ${G(c, 'يجعله', 'يجعلها')} من أهل القرآن.`,
    `Dear ${nm(c)},\nMemorization report for ${c.name}:\n• Juz memorized: ${n} of 30${jl.length ? ' (' + jl.join(', ') + ')' : ''}${c.pos ? '\n• Reached ' + posM(c.pos.s, c.pos.a) : ''}${h ? `\n• Last recitation on ${mFull(h.date)}: ${HT[h.type]?.[1] || ''} from ${posM(h.fs, h.fa)} to ${posM(h.ts, h.ta)}, grade: ${HG[h.grade]?.[1] || ''}${h.note ? '\n• Teacher’s note: ' + h.note : ''}` : ''}\n• Recitations this month: ${mN}\nMay Allah make ${G(c, 'him', 'her')} one of the people of the Quran.`) + sign();
}
