/* ---------- sync between devices (computer, Android and iPhone copies) ----------
   The data stays in this device's own storage and the app keeps working without internet. When the device is connected to the
   school's account, changes are also exchanged with a Firebase (Firestore) database over its REST API.
   - base: for every record, the last version this device and the cloud agreed on. A record that differs from it is waiting to be sent.
   - A record changed on two devices is merged field by field against that base (so two people can take attendance of one class).
   - Every write names the cloud version it replaces; if another device was faster, the record is read again, merged and resent.
   The two values below only say which database to talk to; they are not secrets. Access is decided by firestore.rules. */
const CLOUD = {key: 'AIzaSyAgxU_tUhZqkRdpd4-OarTnmfnETiqUEWc', project: 'dar-birr-alwalidain'};
const SYNC = (() => {
  const on = LOCAL && !!CLOUD.key && !!CLOUD.project;
  const COL = 'dar', PAGE = 300, BATCH = 200, EVERY = 30000;
  const DOCS = `projects/${CLOUD.project}/databases/(default)/documents`, FS = 'https://firestore.googleapis.com/v1/' + DOCS;
  const base = new Map();        // path -> {v: canonical JSON or null when deleted, ut: cloud version}
  let meta = {}, sdb = null, tok = null, cand = null, active = false, busy = false, again = false, err = '', wait = 0, fails = 0, soon = 0;

  /* values */
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const canon = x => Array.isArray(x) ? '[' + x.map(y => canon(y === undefined ? null : y)).join(',') + ']'
    : isObj(x) ? '{' + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join(',') + '}' : JSON.stringify(x);
  const memo = new WeakMap();    // stored records are frozen, so their text never changes
  const text = o => { let s = memo.get(o); if (!s) memo.set(o, s = canon(o)); return s; };
  const same = (a, b) => a === b || (a !== undefined && b !== undefined && canon(a) === canon(b));
  // undefined means "not there". known: there is a common earlier version; without one the cloud wins
  function merge3(b, l, r, known) {
    if (same(l, r) || (known && same(l, b))) return r;
    if (known && same(r, b)) return l;
    if (isObj(l) && isObj(r)) {
      const o = {}, bo = isObj(b) ? b : {};
      for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) { const v = merge3(bo[k], l[k], r[k], known); if (v !== undefined) o[k] = v; }
      return o;
    }
    if (l === undefined) return r;
    if (r === undefined) return l;
    return known ? l : r;
  }
  // cloud times have up to nine decimals; make them comparable as text
  const tk = s => { const [a, f = ''] = String(s || '').replace('Z', '').split('.'); return a + '.' + f.padEnd(9, '0'); };
  const okPath = p => /^[\w.~:@+-]+(\/[\w.~:@+-]+)+$/.test(p) && p.split('/').length % 2 === 0;
  const docId = p => p.replace(/\//g, '|');

  /* this device's sync notes, in a database of their own so older copies of the app are not affected */
  const openS = () => new Promise((res, rej) => {
    const q = indexedDB.open(LKEY + '-sync', 1);
    q.onupgradeneeded = () => { q.result.createObjectStore('base'); q.result.createObjectStore('kv'); };
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
  const tx = (stores, f) => new Promise((res, rej) => { const x = sdb.transaction(stores, 'readwrite'); f(x); x.oncomplete = () => res(); x.onerror = x.onabort = () => rej(x.error); });
  const saveMeta = () => tx(['kv'], x => x.objectStore('kv').put({...meta}, 'meta'));
  const saveBase = paths => tx(['base'], x => { const s = x.objectStore('base'); paths.forEach(p => base.has(p) ? s.put(base.get(p), p) : s.delete(p)); });
  const clearBase = () => { base.clear(); delete meta.cursor; return tx(['base', 'kv'], x => { x.objectStore('base').clear(); x.objectStore('kv').put({...meta}, 'meta'); }); };

  /* requests */
  async function post(url, body, auth, form) {
    const c = new AbortController(), tm = setTimeout(() => c.abort(), 30000);
    try {
      let r;
      try { r = await fetch(url, {method: 'POST', cache: 'no-store', signal: c.signal, body: form ? new URLSearchParams(body) : JSON.stringify(body), headers: {...(form ? {} : {'Content-Type': 'application/json'}), ...(auth ? {Authorization: 'Bearer ' + auth} : {})}}); }
      catch { throw {net: true}; }
      let j = null; try { j = await r.json(); } catch {}
      if (!r.ok) { const e = (Array.isArray(j) ? j[0] : j)?.error; throw {http: r.status, status: e?.status || '', message: String(e?.message || e || '')}; }
      return j;
    } finally { clearTimeout(tm); }
  }
  const setTok = (id, secs) => { tok = {id, till: Date.now() + (Number(secs) || 3600) * 1000 - 120000}; };
  async function token() {
    if (tok && Date.now() < tok.till) return tok.id;
    if (!meta.refresh) throw {login: true};
    try {
      const j = await post('https://securetoken.googleapis.com/v1/token?key=' + encodeURIComponent(CLOUD.key), {grant_type: 'refresh_token', refresh_token: meta.refresh}, null, true);
      setTok(j.id_token, j.expires_in);
      if (j.refresh_token && j.refresh_token !== meta.refresh) { meta.refresh = j.refresh_token; await saveMeta(); }
      return tok.id;
    } catch (e) {
      if (/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|INVALID_GRANT/.test(e.message || '')) { delete meta.refresh; await saveMeta(); throw {login: true}; }
      throw e;
    }
  }
  async function cloud(path, body) {
    try { return await post(FS + path, body, await token()); }
    catch (e) { if (e.http !== 401) throw e; tok = null; return post(FS + path, body, await token()); }
  }
  const read = d => {
    const f = d.fields || {}, p = f.p?.stringValue || '';
    let v; if (!f.d?.booleanValue) { try { v = JSON.parse(f.v.stringValue); } catch { return null; } if (!isObj(v)) return null; }
    return okPath(p) ? {p, v, ut: d.updateTime, t: f.t?.timestampValue, name: d.name} : null;
  };
  const query = (start, limit = PAGE) => cloud(':runQuery', {structuredQuery: {from: [{collectionId: COL}], limit, ...(start ? {startAt: start} : {}),
    orderBy: [{field: {fieldPath: 't'}, direction: 'ASCENDING'}, {field: {fieldPath: '__name__'}, direction: 'ASCENDING'}]}}).then(a => a.filter(x => x.document).map(x => x.document));

  // is there any record in the account? Deleted ones do not count
  const holds = () => cloud(':runQuery', {structuredQuery: {from: [{collectionId: COL}], limit: 1, where: {fieldFilter: {field: {fieldPath: 'd'}, op: 'EQUAL', value: {booleanValue: false}}}}}).then(a => a.some(x => x.document));

  /* cloud -> device. The merge and the change in memory happen in one step, so nothing typed meanwhile is lost */
  async function take(docs) {
    const ch = [], seen = [];
    for (const d of docs) {
      const b = base.get(d.p);
      if (b && tk(d.ut) <= tk(b.ut)) continue;
      const l = db._peek(d.p), m = merge3(b && b.v !== null ? JSON.parse(b.v) : undefined, l, d.v, !!b);
      if (!same(m, l)) ch.push([d.p, m]);
      base.set(d.p, {v: d.v === undefined ? null : canon(d.v), ut: d.ut}); seen.push(d.p);
    }
    if (ch.length) await db._apply(ch);
    if (seen.length) await saveBase(seen);
    return seen.length;
  }
  const after = c => ({values: [{timestampValue: c.t}, {referenceValue: c.n}], before: false});
  async function pull() {
    const c0 = meta.cursor, back = !!c0 && !c0.settled;
    // while records are arriving, look back a little: a write from another device can appear slightly late
    let start = !c0 ? null : back ? {values: [{timestampValue: new Date(Date.parse(c0.t) - 15000).toISOString()}], before: true} : after(c0);
    let cur = c0, news = 0, total = 0;
    for (;;) {
      const raw = await query(start), last = raw[raw.length - 1];
      news += await take(raw.map(read).filter(Boolean)); total += raw.length;
      if (!last) break;
      const at = {t: last.fields.t.timestampValue, n: last.name};
      if (!cur || tk(at.t) >= tk(cur.t)) cur = at;
      if (raw.length < PAGE) break;
      start = after(at);
      if (!back) { meta.cursor = {...cur, settled: false}; await saveMeta(); }
    }
    if (cur) { meta.cursor = {t: cur.t, n: cur.n, settled: back ? !news && cur.t === c0.t : !!c0 && !total}; await saveMeta(); }
  }
  /* device -> cloud */
  function pending() {
    const a = [], all = db._all();
    for (const p in all) { const s = text(all[p]); if (s !== base.get(p)?.v && okPath(p)) a.push({p, s}); }
    for (const [p, b] of base) if (b.v !== null && !(p in all)) a.push({p, s: null});
    return a;
  }
  async function send(list) {
    const j = await cloud(':commit', {writes: list.map(({p, s}) => ({
      update: {name: `${DOCS}/${COL}/${docId(p)}`, fields: {p: {stringValue: p}, d: {booleanValue: s === null}, v: {stringValue: s === null ? '' : s}}},
      currentDocument: base.has(p) ? {updateTime: base.get(p).ut} : {exists: false},
      updateTransforms: [{fieldPath: 't', setToServerValue: 'REQUEST_TIME'}]}))});
    list.forEach(({p, s}, i) => base.set(p, {v: s, ut: j.writeResults[i].updateTime || j.commitTime}));
    await saveBase(list.map(x => x.p));
  }
  const clash = e => e.http === 409 || e.http === 404 || e.status === 'FAILED_PRECONDITION';
  // another device changed some of these first: read them again, merge, and leave them for the next round
  async function reread(list) {
    const j = await cloud(':batchGet', {documents: list.map(x => `${DOCS}/${COL}/${docId(x.p)}`)}), gone = [];
    await take(j.filter(x => x.found).map(x => read(x.found)).filter(Boolean));
    j.forEach(x => { if (x.missing) { const p = x.missing.slice(x.missing.lastIndexOf('/') + 1).replace(/\|/g, '/'); if (base.delete(p)) gone.push(p); } });
    if (gone.length) await saveBase(gone);
  }
  async function push() {
    for (let round = 0; round < 5; round++) {
      const all = pending(), list = all.filter(x => !x.s || x.s.length < 300000);
      if (all.length > list.length) err = t('سجل واحد أو أكثر كبير جدًا ولم يُزامَن', 'One or more records are too large to sync');
      if (!list.length) return;
      let hit = false;
      // a request may hold 10 MB: count both the number of records and their size
      for (let i = 0; i < list.length;) {
        const part = []; let size = 0;
        while (i < list.length && part.length < BATCH && (!part.length || size + (list[i].s || '').length < 1500000)) { size += (list[i].s || '').length; part.push(list[i++]); }
        try { await send(part); } catch (e) { if (!clash(e)) throw e; hit = true; await reread(part); }
      }
      if (!hit) return;
    }
    again = true;
  }

  const paint = () => { if (UI.view === 'data' && !M) render(); };
  const why = e => e?.login ? t('انتهى تسجيل الدخول، سجّل الدخول مرة أخرى', 'Signed out; please sign in again')
    : e?.net ? t('لا يوجد إنترنت، ستُرسل التغييرات عند عودته', 'No internet; changes will be sent when it is back')
    : e?.http === 403 ? t('الحساب ليس له صلاحية على بيانات الدار', 'This account has no access to the data')
    : e?.http === 429 ? t('انتهى الحد اليومي المجاني، ستُكمل المزامنة لاحقًا', 'The daily free limit is used up; sync will continue later')
    : t('تعذّرت المزامنة الآن، ستُعاد المحاولة', 'Could not sync now; it will try again');
  // asked while a sync is running: go round once more, and let the caller wait for the end of it
  let current = null;
  function run() {
    if (!active || !meta.uid || cand) return Promise.resolve();
    if (busy) { again = true; return current; }
    return current = round();
  }
  async function round() {
    busy = true; err = ''; paint();
    try { do { again = false; await pull(); await push(); } while (again && ++fails < 5); fails = 0; wait = 0; meta.last = Date.now(); await saveMeta(); }
    catch (e) { err = why(e); fails++; wait = Date.now() + (e?.http === 429 ? 30 * 60000 : Math.min(300000, 5000 * 2 ** Math.min(fails, 6))); }
    finally { busy = false; if (again) { again = false; if (!err) later(); } paint(); }
  }
  const later = () => { if (!active || !meta.uid) return; clearTimeout(soon); soon = setTimeout(run, 1500); };
  const tick = () => { if (document.visibilityState === 'visible' && Date.now() > wait) run(); };

  async function init() {
    if (!on || !db?._apply) return;
    const go = async () => {
      sdb = await openS();
      await new Promise((res, rej) => {
        const x = sdb.transaction(['base', 'kv']), b = x.objectStore('base'), k = b.getAllKeys(), v = b.getAll(), m = x.objectStore('kv').get('meta');
        x.oncomplete = () => { k.result.forEach((p, i) => base.set(p, v.result[i])); meta = m.result || {}; res(); }; x.onerror = () => rej(x.error);
      });
      // the records are gone but the notes are not (storage was cleaned): fetch everything again instead of deleting it everywhere
      if (meta.uid && !Object.keys(db._all()).length && [...base.values()].some(b => b.v !== null)) await clearBase();
      active = true; db._changed = later;
      setInterval(tick, EVERY);
      addEventListener('online', () => { wait = 0; run(); });
      document.addEventListener('visibilitychange', tick);
      paint(); run();
    };
    // two windows of the app on one device: only one of them syncs
    let started = false; const first = () => { started = true; return go(); };
    try { if (!navigator.locks) throw 0; navigator.locks.request(LKEY + '-sync', () => first().then(() => new Promise(() => {}))).catch(() => { if (!started) first().catch(() => {}); }); }
    catch { if (!started) first().catch(() => {}); }
  }

  /* connecting this device */
  async function signIn(email, pass) {
    if (!active) { toast(t('البرنامج مفتوح في نافذة أخرى، أغلقها أولًا', 'The app is open in another window; close it first')); return false; }
    let j;
    try { j = await post('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + encodeURIComponent(CLOUD.key), {email, password: pass, returnSecureToken: true}); }
    catch (e) {
      toast(e.net ? t('لا يوجد إنترنت', 'No internet') : /INVALID_LOGIN|EMAIL_NOT_FOUND|INVALID_PASSWORD|INVALID_EMAIL|MISSING/.test(e.message) ? t('البريد أو كلمة المرور غير صحيحة', 'Wrong email or password')
        : /TOO_MANY/.test(e.message) ? t('محاولات كثيرة، انتظر قليلًا', 'Too many tries; wait a little') : t('تعذّر تسجيل الدخول', 'Could not sign in'));
      return false;
    }
    setTok(j.idToken, j.expiresIn);
    cand = {uid: j.localId, email: j.email || email, refresh: j.refreshToken};
    // signing in again on a connected device: carry on from where it stopped
    if (meta.uid === cand.uid && base.size) { await finish('merge'); return true; }
    try {
      const has = await holds(), mine = Object.keys(db._all()).length;
      if (has && mine) { choose(mine); return false; }
      await finish('merge'); return true;
    } catch (e) { cand = null; tok = null; toast(why(e)); return false; }
  }
  const choose = n => modal({title: L('توصيل هذا الجهاز', 'Connect this device'), body: `<p>${t(`على هذا الجهاز ${n} سجل، وفي حساب الدار بيانات محفوظة بالفعل. ماذا نفعل؟`, `This device has ${n} records, and the school account already holds data. What should happen?`)}</p>
    <div style="display:grid;gap:12px;margin-top:14px">
      <div class="soft"><b>${L('استخدام بيانات الحساب', 'Use the account data')}</b><p class="mut sm" style="margin:4px 0 10px">${t('لو بيانات هذا الجهاز قديمة أو مكررة. تُحفظ نسخة احتياطية منها أولًا، ثم تحل بيانات الحساب محلها.', 'If the data here is old or a duplicate. A backup of it is saved first, then the account data replaces it.')}</p><button type="button" class="btn pri" data-act="syncTake">${L('استخدام بيانات الحساب', 'Use the account data')}</button></div>
      <div class="soft"><b>${L('جمع الاثنين', 'Combine both')}</b><p class="mut sm" style="margin:4px 0 10px">${t('لو على هذا الجهاز أسماء أو دفعات غير موجودة في الحساب. الطفل المسجل يدويًا على الجهازين سيظهر مرتين.', 'If this device has children or payments the account does not. A child typed in separately on both devices will appear twice.')}</p><button type="button" class="btn" data-act="syncMerge">${L('جمع الاثنين', 'Combine both')}</button></div></div>`});
  async function finish(how) {
    if (!cand) return;
    if (how === 'take') {
      const all = db._all();
      try { await dl.save({filename: 'dar-birr-alwalidain-before-sync-' + today() + '.json', data: JSON.stringify({app: 'dar-alwalidain', v: 2, at: today(), ts: Date.now(), docs: all})}); }
      catch { toast(t('لم تُحفظ النسخة الاحتياطية، فلم يتغير شيء', 'The backup was not saved, so nothing was changed')); return; }
      await db._apply(Object.keys(all).map(p => [p, undefined]));
    }
    const keep = how === 'merge' && meta.uid === cand.uid && base.size;
    if (!keep) { meta = {}; await clearBase(); }
    Object.assign(meta, cand); cand = null; await saveMeta();
    closeM(); wait = 0; fails = 0;
    toast(t('تم التوصيل، جارٍ المزامنة…', 'Connected; syncing…'));
    await run();
    if (!err) toast(t('تمت المزامنة', 'Synced'));
  }
  const stop = () => ask(t('إيقاف المزامنة على هذا الجهاز؟ البيانات تبقى عليه وفي حساب الدار، لكن التغييرات الجديدة لن تنتقل بين الأجهزة.', 'Stop syncing on this device? The data stays here and in the account, but new changes will not move between devices.'), async () => {
    meta = {}; tok = null; err = ''; await clearBase(); render(); toast(t('توقفت المزامنة على هذا الجهاز', 'Sync is off on this device'));
  }, t('إيقاف', 'Stop'));

  const status = () => busy ? t('جارٍ المزامنة…', 'Syncing…') : err ? err : meta.last ? t('آخر مزامنة: ', 'Last sync: ') + new Date(meta.last).toLocaleString(LOC, {dateStyle: 'medium', timeStyle: 'short'}) : t('لم تتم المزامنة بعد', 'Not synced yet');
  const card = () => !on ? '' : `<section class="card" style="display:grid;gap:12px;align-content:start"><h3>${L('المزامنة بين الأجهزة', 'Sync between devices')}</h3>${meta.uid
    ? `<p class="sm"><b style="display:inline">${t('الحساب', 'Account')}:</b> <bdi dir="ltr">${esc(meta.email || '')}</bdi></p><p class="${err ? 'sm' : 'mut sm'}" id="syncState">${esc(status())}</p>
      <div class="row">${meta.refresh ? `<button type="button" class="btn pri" data-act="syncNow" ${busy ? 'disabled' : ''}>${L('مزامنة الآن', 'Sync now')}</button>` : `<button type="button" class="btn pri" data-act="syncIn">${L('تسجيل الدخول', 'Sign in')}</button>`}<button type="button" class="btn ghost" data-act="syncStop">${L('إيقاف المزامنة', 'Stop syncing')}</button></div>`
    : `<p class="mut sm">${t('سجّل الدخول بحساب الدار على كل جهاز، فتظهر البيانات نفسها على الكمبيوتر والأندرويد والآيفون. البرنامج يظل يعمل بدون إنترنت، ويرسل التغييرات عند عودته. ابدأ بالجهاز الذي عليه البيانات الكاملة.', 'Sign in with the school account on every device to see the same data on computers, Android phones and iPhones. The app still works offline and sends the changes later. Start with the device that has the complete data.')}</p><div class="row"><button type="button" class="btn pri" data-act="syncIn">${L('تسجيل الدخول', 'Sign in')}</button></div>`}</section>`;
  const form = () => modal({title: L('الدخول بحساب الدار', 'Sign in with the school account'), saveLabel: t('دخول', 'Sign in'), body: `<div class="fg">
    ${lab('البريد الإلكتروني', 'Email', `<input name="email" type="email" dir="ltr" autocomplete="username" value="${esc(meta.email || '')}">`, 1)}
    ${lab('كلمة المرور', 'Password', `<input name="pass" type="password" dir="ltr" autocomplete="current-password">`, 1)}</div>`,
    save: async () => { const f = $('#mf').elements, e = f.email.value.trim(), p = f.pass.value; if (!req(e, t('البريد', 'the email')) || !req(p, t('كلمة المرور', 'the password'))) return false; cand = null; return signIn(e, p); }});
  dlg.addEventListener('close', () => { if (!dlg.open && cand) { cand = null; tok = null; } });
  return {on, linked: () => !!meta.uid, init, run: () => { wait = 0; fails = 0; return run(); }, card, form, finish, stop};
})();
