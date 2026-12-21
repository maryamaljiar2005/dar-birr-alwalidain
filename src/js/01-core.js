/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const ds = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const today = () => ds(new Date());
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const byName = (a, b) => String(a.name || a.title || '').localeCompare(String(b.name || b.title || ''), 'ar');
const pct = (a, b) => b ? Math.round(a * 100 / b) : 0;
const NOW = new Date();
const YS = ds(new Date(NOW.getMonth() >= 8 ? NOW.getFullYear() : NOW.getFullYear() - 1, 8, 1));
const LKEY = 'dar-alwalidain';
const lsGet = k => { try { return localStorage.getItem(LKEY + '-' + k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(LKEY + '-' + k, v); } catch {} };

/* ---------- preferences of this device: language, theme, side ---------- */
let LANG = ['ar', 'en', 'both'].includes(lsGet('lang')) ? lsGet('lang') : 'ar';
let THEME = ['auto', 'light', 'dark'].includes(lsGet('theme')) ? lsGet('theme') : 'auto';
let SIDE = lsGet('side') === 'q' ? 'q' : 'n';
let Q = SIDE === 'q';
let LOC = 'ar-EG-u-nu-latn';
// t: plain text (attributes, toasts). L: a visible label, both languages when LANG is 'both'. tb: text that cannot hold markup (options, titles)
const t = (a, e) => LANG === 'en' ? e : a;
const L = (a, e) => LANG === 'en' ? e : LANG === 'both' ? `<span class="bi"><span>${a}</span><small>${e}</small></span>` : a;
const tb = (a, e) => LANG === 'en' ? e : LANG === 'both' ? a + ' · ' + e : a;
// words that differ between the nursery and the Quran school
const WD = {
  n: {kid: ['طفل', 'child'], kids: ['أطفال', 'children'], cls: ['فصل', 'class'], clss: ['فصول', 'classes'], tch: ['المعلمة', 'teacher'], place: ['الحضانة', 'nursery']},
  q: {kid: ['طالب', 'student'], kids: ['طلاب', 'students'], cls: ['حلقة', 'circle'], clss: ['حلقات', 'circles'], tch: ['المحفّظ', 'teacher'], place: ['دار القرآن', 'Quran school']}
};
const A = k => WD[SIDE][k][0];
const E = k => WD[SIDE][k][1];
const CE = k => E(k).charAt(0).toUpperCase() + E(k).slice(1);
const fmtD = (s, o = {day: 'numeric', month: 'long'}) => s ? new Intl.DateTimeFormat(LOC, o).format(pd(s)) : '';
const fmtFull = s => fmtD(s, {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
const fmtM = m => new Intl.DateTimeFormat(LOC, {month: 'long', year: 'numeric'}).format(pd(m + '-01'));
const fmtY = s => fmtD(s, {day: 'numeric', month: 'long', year: 'numeric'});
// messages to parents have their own language (settings), independent of the screen language
const msgEn = () => SETTINGS.msgLang === 'en';
const tm = (a, e) => msgEn() ? e : a;
const MLOC = () => msgEn() ? 'en-GB' : 'ar-EG-u-nu-latn';
const mFull = s => new Intl.DateTimeFormat(MLOC(), {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}).format(pd(s));
const mM = m => new Intl.DateTimeFormat(MLOC(), {month: 'long', year: 'numeric'}).format(pd(m + '-01'));
const cur = en => { const c = SETTINGS.currency || 'جنيه'; return en && c === 'جنيه' ? 'EGP' : c; };
const money = n => new Intl.NumberFormat(LOC, {maximumFractionDigits: 2}).format(Number(n) || 0) + ' ' + cur(LANG === 'en');
const mMoney = n => new Intl.NumberFormat(MLOC(), {maximumFractionDigits: 2}).format(Number(n) || 0) + ' ' + cur(msgEn());

const I = {
  plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  edit: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  del: '<svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  wa: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20l1.4-4.1A8 8 0 1 1 8.3 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-2z"/></svg>',
  tel: '<svg class="i" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  x: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  copy: '<svg class="i" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  down: '<svg class="i" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  up: '<svg class="i" viewBox="0 0 24 24"><path d="M12 16V5M7 10l5-5 5 5M5 20h14"/></svg>',
  check: '<svg class="i" viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
  next: '<svg class="i" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  prev: '<svg class="i" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  sun: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  auto: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
  book: '<svg class="i" viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 2h13v-4"/></svg>',
  file: '<svg class="i" viewBox="0 0 24 24"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/></svg>',
  print: '<svg class="i" viewBox="0 0 24 24"><path d="M7 9V3h10v6M7 17H4v-7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v7h-3"/><path d="M7 14h10v7H7z"/></svg>',
  kid: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="5.6" r="2.9"/><path d="M10.4 3.2c.8.6 2.4.7 3.6 0"/><path d="M12 8.6v6.2M6.2 9.6l5.8 2.2 5.8-2.2M8.8 21l3.2-6.2 3.2 6.2"/></svg>',
  mushaf: '<svg class="i" viewBox="0 0 24 24"><path d="M12 6.6C10 5 7 4.4 3.6 4.9v9.6c3.4-.5 6.4.1 8.4 1.7 2-1.6 5-2.2 8.4-1.7V4.9C17 4.4 14 5 12 6.6z"/><path d="M12 6.6v9.6M7.6 17l8.8 4.4M16.4 17l-8.8 4.4"/></svg>'
};
function arN(n, one, two, few) { return n === 1 ? one : n === 2 ? two : n <= 10 ? n + ' ' + few : n + ' ' + one; }
const enN = (n, one, many) => n + ' ' + (n === 1 ? one : many);
function age(b) {
  if (!b) return '';
  const d = pd(b), n = new Date();
  let m = (n.getFullYear() - d.getFullYear()) * 12 + n.getMonth() - d.getMonth() - (n.getDate() < d.getDate() ? 1 : 0);
  if (m < 0) return '';
  const y = Math.floor(m / 12); m %= 12;
  if (LANG === 'en') return [y ? enN(y, 'year', 'years') : '', m ? enN(m, 'month', 'months') : ''].filter(Boolean).join(' ') || 'under a month';
  return [y ? arN(y, 'سنة', 'سنتان', 'سنوات') : '', m ? arN(m, 'شهر', 'شهران', 'شهور') : ''].filter(Boolean).join(' و ') || 'أقل من شهر';
}
function months() {
  const out = []; let d = pd(YS); const end = new Date(NOW.getFullYear(), NOW.getMonth(), 1);
  while (d <= end) { out.push(ds(d).slice(0, 7)); d = new Date(d.getFullYear(), d.getMonth() + 1, 1); }
  return out.reverse();
}
function feeMonths() { return [ds(new Date(NOW.getFullYear(), NOW.getMonth() + 1, 1)).slice(0, 7), ...months()]; }
const GR = [[90, 'ممتاز', 'Excellent'], [80, 'جيد جدًا', 'Very good'], [65, 'جيد', 'Good'], [50, 'مقبول', 'Pass'], [-1, 'يحتاج دعم', 'Needs support']];
const grade = p => { const g = GR.find(x => p >= x[0]); return t(g[1], g[2]); };
const gradeM = p => { const g = GR.find(x => p >= x[0]); return tm(g[1], g[2]); };
function waNum(p) {
  let n = String(p || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
  if (n.startsWith('00')) n = n.slice(2);
  if (n.length === 11 && n.startsWith('01')) n = '2' + n;
  else if (n.length === 10 && n.startsWith('1')) n = '20' + n;
  return n;
}
const waLink = (phone, text) => 'https://wa.me/' + waNum(phone) + (text ? '?text=' + encodeURIComponent(text) : '');
function toast(s) { const el = $('#toast'); el.textContent = s; el.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => el.style.display = 'none', 2800); }
const opt = (v, label, sel) => `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(label)}</option>`;

/* ---------- fixed lists (values stored in Arabic or as keys, shown in the screen language) ---------- */
const ST = {p: ['حاضر', 'Present'], a: ['غائب', 'Absent'], l: ['متأخر', 'Late'], x: ['بعذر', 'Excused']};
const STF = {p: 'حاضرة', a: 'غائبة', l: 'متأخرة', x: 'بعذر'};
const SL = {p: ['ح', 'P'], a: ['غ', 'A'], l: ['ت', 'L'], x: ['ع', 'E']};
const stT = (k, c) => t(c?.gender === 'f' ? STF[k] : ST[k][0], ST[k][1]);
const KINDS = {call: ['مكالمة', 'Call'], wa: ['واتساب', 'WhatsApp'], meet: ['مقابلة', 'Meeting'], note: ['ملاحظة', 'Note']};
const kindT = k => KINDS[k] ? t(...KINDS[k]) : '';
const ATYPES = {n: ['رحلة', 'حفلة', 'رياضة', 'فن وأشغال', 'مسابقة', 'يوم مفتوح', 'اجتماع أولياء أمور', 'مناسبة دينية', 'أخرى'], q: ['مسابقة قرآنية', 'حفل ختم وتكريم', 'رحلة', 'درس أو محاضرة', 'اجتماع أولياء أمور', 'مناسبة دينية', 'أخرى']};
const EN_WORDS = {'رحلة': 'Trip', 'حفلة': 'Party', 'رياضة': 'Sports', 'فن وأشغال': 'Arts & crafts', 'مسابقة': 'Competition', 'يوم مفتوح': 'Open day', 'اجتماع أولياء أمور': 'Parents meeting', 'مناسبة دينية': 'Religious occasion', 'أخرى': 'Other', 'مسابقة قرآنية': 'Quran competition', 'حفل ختم وتكريم': 'Graduation & awards', 'درس أو محاضرة': 'Lesson or talk',
  'الأب': 'Father', 'الأم': 'Mother', 'الجد': 'Grandfather', 'الجدة': 'Grandmother', 'نقدي': 'Cash', 'فودافون كاش': 'Vodafone Cash', 'إنستاباي': 'InstaPay', 'تحويل بنكي': 'Bank transfer', 'نشاط': 'Activity'};
const wT = s => t(s, EN_WORDS[s] || s);
const wM = s => tm(s, EN_WORDS[s] || s);
const RELS = ['الأب', 'الأم', 'الجد', 'الجدة', 'أخرى'];
const METHODS = ['نقدي', 'فودافون كاش', 'إنستاباي', 'تحويل بنكي', 'أخرى'];
const PK = {monthly: ['مصروفات شهرية', 'Monthly fee'], reg: ['رسوم تسجيل', 'Registration'], books: ['كتب', 'Books'], uniform: ['زي', 'Uniform'], trip: ['رحلة أو نشاط', 'Trip or activity'], other: ['أخرى', 'Other']};
const pkT = k => PK[k] ? t(...PK[k]) : '';
const pkM = k => PK[k] ? tm(...PK[k]) : '';
const FST = {p: ['مدفوع', 'Paid'], l: ['جزئي', 'Partial'], a: ['غير مدفوع', 'Unpaid'], n: ['لم تُحدد', 'Not set']};
const fstT = k => t(...FST[k]);

/* ---------- the Quran: 114 surahs (Arabic name, English name, number of ayahs) and the start of each of the 30 juz ---------- */
const SURA = `الفاتحة|Al-Fatihah|7;البقرة|Al-Baqarah|286;آل عمران|Al-Imran|200;النساء|An-Nisa|176;المائدة|Al-Ma'idah|120;الأنعام|Al-An'am|165;الأعراف|Al-A'raf|206;الأنفال|Al-Anfal|75;التوبة|At-Tawbah|129;يونس|Yunus|109;هود|Hud|123;يوسف|Yusuf|111;الرعد|Ar-Ra'd|43;إبراهيم|Ibrahim|52;الحجر|Al-Hijr|99;النحل|An-Nahl|128;الإسراء|Al-Isra|111;الكهف|Al-Kahf|110;مريم|Maryam|98;طه|Taha|135;الأنبياء|Al-Anbiya|112;الحج|Al-Hajj|78;المؤمنون|Al-Mu'minun|118;النور|An-Nur|64;الفرقان|Al-Furqan|77;الشعراء|Ash-Shu'ara|227;النمل|An-Naml|93;القصص|Al-Qasas|88;العنكبوت|Al-Ankabut|69;الروم|Ar-Rum|60;لقمان|Luqman|34;السجدة|As-Sajdah|30;الأحزاب|Al-Ahzab|73;سبأ|Saba|54;فاطر|Fatir|45;يس|Ya-Sin|83;الصافات|As-Saffat|182;ص|Sad|88;الزمر|Az-Zumar|75;غافر|Ghafir|85;فصلت|Fussilat|54;الشورى|Ash-Shura|53;الزخرف|Az-Zukhruf|89;الدخان|Ad-Dukhan|59;الجاثية|Al-Jathiyah|37;الأحقاف|Al-Ahqaf|35;محمد|Muhammad|38;الفتح|Al-Fath|29;الحجرات|Al-Hujurat|18;ق|Qaf|45;الذاريات|Adh-Dhariyat|60;الطور|At-Tur|49;النجم|An-Najm|62;القمر|Al-Qamar|55;الرحمن|Ar-Rahman|78;الواقعة|Al-Waqi'ah|96;الحديد|Al-Hadid|29;المجادلة|Al-Mujadilah|22;الحشر|Al-Hashr|24;الممتحنة|Al-Mumtahanah|13;الصف|As-Saff|14;الجمعة|Al-Jumu'ah|11;المنافقون|Al-Munafiqun|11;التغابن|At-Taghabun|18;الطلاق|At-Talaq|12;التحريم|At-Tahrim|12;الملك|Al-Mulk|30;القلم|Al-Qalam|52;الحاقة|Al-Haqqah|52;المعارج|Al-Ma'arij|44;نوح|Nuh|28;الجن|Al-Jinn|28;المزمل|Al-Muzzammil|20;المدثر|Al-Muddaththir|56;القيامة|Al-Qiyamah|40;الإنسان|Al-Insan|31;المرسلات|Al-Mursalat|50;النبأ|An-Naba|40;النازعات|An-Nazi'at|46;عبس|Abasa|42;التكوير|At-Takwir|29;الانفطار|Al-Infitar|19;المطففين|Al-Mutaffifin|36;الانشقاق|Al-Inshiqaq|25;البروج|Al-Buruj|22;الطارق|At-Tariq|17;الأعلى|Al-A'la|19;الغاشية|Al-Ghashiyah|26;الفجر|Al-Fajr|30;البلد|Al-Balad|20;الشمس|Ash-Shams|15;الليل|Al-Layl|21;الضحى|Ad-Duha|11;الشرح|Ash-Sharh|8;التين|At-Tin|8;العلق|Al-Alaq|19;القدر|Al-Qadr|5;البينة|Al-Bayyinah|8;الزلزلة|Az-Zalzalah|8;العاديات|Al-Adiyat|11;القارعة|Al-Qari'ah|11;التكاثر|At-Takathur|8;العصر|Al-Asr|3;الهمزة|Al-Humazah|9;الفيل|Al-Fil|5;قريش|Quraysh|4;الماعون|Al-Ma'un|7;الكوثر|Al-Kawthar|3;الكافرون|Al-Kafirun|6;النصر|An-Nasr|3;المسد|Al-Masad|5;الإخلاص|Al-Ikhlas|4;الفلق|Al-Falaq|5;الناس|An-Nas|6`.split(';').map(x => { const [ar, en, n] = x.split('|'); return {ar, en, n: Number(n)}; });
const SPRE = [0]; SURA.forEach((s, i) => SPRE.push(SPRE[i] + s.n));
const AYAT = SPRE[114];
const JUZ = [[1, 1], [2, 142], [2, 253], [3, 92], [4, 24], [4, 148], [5, 83], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];
const absA = (s, a) => SPRE[s - 1] + a;
const JABS = JUZ.map(([s, a]) => absA(s, a));
const juzOf = (s, a) => { const x = absA(s, a); let j = 1; JABS.forEach((v, i) => { if (x >= v) j = i + 1; }); return j; };
const juzStart = j => JABS[j - 1];
const juzEnd = j => j < 30 ? JABS[j] - 1 : AYAT;
const okPos = (s, a) => s >= 1 && s <= 114 && a >= 1 && a <= SURA[s - 1].n;
const sName = s => SURA[s - 1] ? t(SURA[s - 1].ar, SURA[s - 1].en) : '';
const sNameM = s => SURA[s - 1] ? tm(SURA[s - 1].ar, SURA[s - 1].en) : '';
const posT = (s, a) => okPos(s, a) ? t(`${SURA[s - 1].ar} ${a}`, `${SURA[s - 1].en} ${a}`) : '';
const posM = (s, a) => okPos(s, a) ? tm(`سورة ${SURA[s - 1].ar} آية ${a}`, `${SURA[s - 1].en}, ayah ${a}`) : '';
const ayahs = h => okPos(h.fs, h.fa) && okPos(h.ts, h.ta) ? Math.abs(absA(h.ts, h.ta) - absA(h.fs, h.fa)) + 1 : 0;
const HT = {new: ['حفظ جديد', 'New'], rev: ['مراجعة', 'Review'], fix: ['تثبيت', 'Consolidation']};
const HG = {ex: ['ممتاز', 'Excellent'], vg: ['جيد جدًا', 'Very good'], g: ['جيد', 'Good'], ok: ['مقبول', 'Pass'], re: ['يُعاد', 'Repeat']};
const HGV = {ex: 5, vg: 4, g: 3, ok: 2, re: 1};

/* ---------- state: one bag of data for each side ---------- */
const mkBag = () => ({classes: [], children: [], exams: [], activities: [], contacts: [], payments: [], levels: [], books: [], topics: [], hifz: [], att: {}, AX: {}, ov: {}, pend: {}});
const SN = mkBag(), SQ = mkBag();
let SETTINGS = {};
for (const B of [SN, SQ]) Object.defineProperty(B, 'settings', {get: () => SETTINGS});
let S = Q ? SQ : SN;
const UI = {view: 'home', attDate: today(), attClass: '', q: '', fClass: '', rMonth: today().slice(0, 7), rClass: '', pClass: '', tpl: 'general', msg: '', logF: 'all', exClass: '', actF: 'up', fMonth: today().slice(0, 7), feeClass: '', feeF: 'all', hClass: '', impText: ''};
let db = null, dl = null, loaded = false, nodb = false, stale = false, pendingR = false;
const got = {};
const col = c => (Q ? 'q_' : '') + c;
const cp = (c, id) => col(c) + '/' + id;

const OLD_NAME = 'دار الوالدين';
const NAME = () => !SETTINGS.name || SETTINGS.name === OLD_NAME ? 'دار بر الوالدين' : SETTINGS.name;
const QNAME = () => SETTINGS.qName || 'دار القرآن';
const classes = () => [...S.classes].sort((a, b) => (a.order || 0) - (b.order || 0) || byName(a, b));
const levels = () => [...S.levels].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || byName(a, b));
const kids = () => S.children.filter(c => c.status !== 'left').sort(byName);
const kidsOf = id => kids().filter(c => c.classId === id);
const cls = id => S.classes.find(c => c.id === id);
const kid = id => S.children.find(c => c.id === id);
const lvl = id => S.levels.find(l => l.id === id);
const booksOf = lid => S.books.filter(b => b.levelId === lid).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || byName(a, b));
const recv = c => Object.values(c.books || {}).filter(Boolean).length;
const juzN = c => Object.values(c.juz || {}).filter(Boolean).length;
const sessOf = cid => S.hifz.filter(h => h.childId === cid).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.at || 0) - (a.at || 0));
const nm = c => tm(c.parentName ? 'أ. ' + c.parentName : 'ولي الأمر الكريم', c.parentName || 'Parent');
const sign = () => '\n' + (Q ? QNAME() + ' · ' : '') + NAME();
const G = (c, m, f) => c.gender === 'f' ? f : m;
const ownFee = c => c.fee !== undefined && c.fee !== null && String(c.fee).trim() !== '';
const feeOf = c => { const f = ownFee(c) ? Number(c.fee) : Number(cls(c.classId)?.fee); return f > 0 ? f : 0; };
const paidFor = (cid, m) => S.payments.filter(p => p.childId === cid && p.month === m && (p.kind || 'monthly') === 'monthly').reduce((s, p) => s + (Number(p.amount) || 0), 0);
const due = (c, m) => !c.joined || String(c.joined).slice(0, 7) <= m;
function feeRow(c, m) { const fee = feeOf(c), paid = paidFor(c.id, m), rem = Math.max(0, fee - paid); return {c, m, fee, paid, rem, st: !fee ? 'n' : paid >= fee ? 'p' : paid > 0 ? 'l' : 'a'}; }
const rno = p => (Q ? 'Q-' : 'R-') + String(p.id || '').slice(-5).toUpperCase();
let lastPay = null;

function rebuildAX(B) {
  const ax = {};
  for (const [id, d] of Object.entries(B.att)) {
    const date = d.date || id.split('_')[0];
    for (const [cid, v] of Object.entries(d.marks || {})) if (v) (ax[cid] ||= {})[date] = v;
  }
  for (const [id, o] of Object.entries(B.ov)) {
    const date = id.split('_')[0];
    for (const [cid, v] of Object.entries(o)) { (ax[cid] ||= {}); if (v) ax[cid][date] = v; else delete ax[cid][date]; }
  }
  B.AX = ax;
}
const mk = (cid, date) => S.AX[cid]?.[date] || '';
function dayStats(list, date) {
  const r = {p: 0, a: 0, l: 0, x: 0, u: 0};
  list.forEach(c => r[mk(c.id, date) || 'u']++);
  return r;
}
function monthStats(cid, m) {
  const r = {p: 0, a: 0, l: 0, x: 0, n: 0};
  for (const [d, v] of Object.entries(S.AX[cid] || {})) if (d.startsWith(m)) { r[v]++; if (v !== 'x') r.n++; }
  r.rate = pct(r.p + r.l, r.n);
  return r;
}
function streak(cid) {
  const e = Object.entries(S.AX[cid] || {}).sort((a, b) => b[0] < a[0] ? -1 : 1);
  let n = 0; for (const [, v] of e) { if (v === 'a') n++; else break; }
  return {n, last: e[0]?.[0]};
}

/* ---------- db ---------- */
const chains = {};
function serial(key, fn) { const p = (chains[key] || Promise.resolve()).then(fn, fn); chains[key] = p.catch(() => {}); return p; }
async function retry(fn) { try { return await fn(); } catch (e) { if (e?.code === 'unavailable') { await new Promise(r => setTimeout(r, 400 + Math.random() * 600)); return fn(); } throw e; } }
function errMsg(e) {
  const c = e?.code;
  if (c === 'invalid_argument') toast(t('تعذّر الحفظ: قد لا تكون لديك صلاحية التعديل على هذه الصفحة', 'Could not save: you may not have permission to edit this page'));
  else if (c === 'quota_exceeded') toast(t('امتلأت مساحة التخزين، احذف سجلات قديمة ثم حاول', 'Storage is full. Delete old records and try again'));
  else toast(t('تعذّر الحفظ الآن، حاول مرة أخرى', 'Could not save right now, please try again'));
}
async function put(path, data, mode = 'set') {
  if (!db) { toast(t('التخزين غير متاح الآن', 'Storage is not available right now')); return false; }
  try { await serial(path, () => retry(() => mode === 'update' ? db.doc(path).update(data) : db.doc(path).set(data))); return true; }
  catch (e) { errMsg(e); return false; }
}
async function del(path) {
  if (!db) return false;
  try { await serial(path, () => retry(() => db.doc(path).delete())); return true; } catch (e) { errMsg(e); return false; }
}
function mark(date, classId, cids, v) {
  if (!db) { toast(t('التخزين غير متاح الآن', 'Storage is not available right now')); return; }
  const B = S, id = date + '_' + classId;
  B.ov[id] = {...B.ov[id]};
  const p = B.pend[id] ||= {date, classId, marks: {}};
  cids.forEach(c => { B.ov[id][c] = v; p.marks[c] = v; });
  rebuildAX(B); render();
  if (!p.running) flush(B, id);
}
async function flush(B, id) {
  const p = B.pend[id]; p.running = true;
  const path = (B === SQ ? 'q_' : '') + 'attendance/' + id;
  const undo = marks => { Object.keys(marks).forEach(c => delete B.ov[id]?.[c]); rebuildAX(B); render(); };
  while (Object.keys(p.marks).length) {
    const marks = p.marks; p.marks = {};
    const ref = db.doc(path);
    try { await retry(() => ref.update({marks, at: Date.now()})); }
    catch (e) {
      if (e?.code === 'invalid_argument') {
        try { await retry(() => ref.set({date: p.date, classId: p.classId, marks: {...(B.att[id]?.marks || {}), ...(B.ov[id] || {}), ...marks}, at: Date.now()})); }
        catch (e2) { errMsg(e2); undo(marks); }
      } else { errMsg(e); undo(marks); }
    }
  }
  delete B.pend[id];
  const o = B.ov[id];
  if (o) { for (const [c, v] of Object.entries(o)) if ((B.att[id]?.marks?.[c] ?? null) === (v ?? null)) delete o[c]; if (!Object.keys(o).length) delete B.ov[id]; }
}

/* ---------- computer (offline) mode: opened as a file, data kept on this device ---------- */
const LOCAL = window.DAR_LOCAL === true || (location.protocol === 'file:' && !window.claude?.use);
async function localDB() {
  const map = new Map(), Ls = new Set();
  let idb = null;
  try {
    idb = await new Promise((res, rej) => { const q = indexedDB.open(LKEY, 1); q.onupgradeneeded = () => q.result.createObjectStore('docs'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
    await new Promise((res, rej) => { const os = idb.transaction('docs').objectStore('docs'), k = os.getAllKeys(), v = os.getAll(); v.onsuccess = () => { k.result.forEach((key, i) => map.set(key, Object.freeze(v.result[i]))); res(); }; v.onerror = () => rej(v.error); });
  } catch {
    idb = null;
    try { Object.entries(JSON.parse(lsGet('db') || '{}')).forEach(([k, v]) => map.set(k, Object.freeze(v))); } catch {}
  }
  const save = paths => new Promise((res, rej) => {
    api._changed?.();
    if (idb) {
      const tx = idb.transaction('docs', 'readwrite'), os = tx.objectStore('docs');
      paths.forEach(p => map.has(p) ? os.put(map.get(p), p) : os.delete(p));
      tx.oncomplete = () => res(); tx.onerror = tx.onabort = () => rej({code: tx.error?.name === 'QuotaExceededError' ? 'quota_exceeded' : 'unavailable', message: String(tx.error)});
    } else { try { localStorage.setItem(LKEY + '-db', JSON.stringify(Object.fromEntries(map))); res(); } catch { rej({code: 'quota_exceeded', message: 'storage full'}); } }
  });
  const api = {};
  let nt = 0; const notify = () => { if (!nt) nt = setTimeout(() => { nt = 0; Ls.forEach(l => l()); }, 0); };
  const meta = {fromCache: false, hasPendingWrites: false};
  const snap = p => ({id: p.slice(p.lastIndexOf('/') + 1), exists: map.has(p), data: () => map.get(p), metadata: meta});
  const parent = p => p.slice(0, p.lastIndexOf('/'));
  const clone = o => JSON.parse(JSON.stringify(o));
  const merge = (a, b) => { const o = {...a}; for (const [k, v] of Object.entries(b)) o[k] = v && typeof v === 'object' && !Array.isArray(v) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? merge(o[k], v) : v; return o; };
  const cmp = {'==': (a, b) => a === b, '!=': (a, b) => a !== b, '<': (a, b) => a < b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '>=': (a, b) => a >= b, 'in': (a, b) => b.includes(a), 'not-in': (a, b) => !b.includes(a), 'array-contains': (a, b) => Array.isArray(a) && a.includes(b)};
  function query(c, f = [], ord = null, lim = 0) {
    const run = () => {
      let docs = [];
      for (const p of map.keys()) if (parent(p) === c) { const d = snap(p); if (f.every(([k, op, v]) => { const x = d.data()[k]; return x !== undefined && cmp[op]?.(x, v); })) docs.push(d); }
      docs.sort((a, b) => a.id < b.id ? -1 : 1);
      if (ord) { const [k, dir] = ord; docs.sort((a, b) => { const x = a.data()[k], y = b.data()[k]; if (x === y) return 0; if (x === undefined) return 1; if (y === undefined) return -1; return (x < y ? -1 : 1) * (dir === 'desc' ? -1 : 1); }); }
      if (lim) docs = docs.slice(0, lim);
      return {docs, size: docs.length, empty: !docs.length, metadata: meta, docChanges: () => []};
    };
    return {where: (k, op, v) => query(c, [...f, [k, op, v]], ord, lim), orderBy: (k, d = 'asc') => query(c, f, [k, d], lim), limit: n => query(c, f, ord, n), get: async () => run(),
      onSnapshot(next) { const l = () => next(run()); Ls.add(l); setTimeout(l, 0); return () => Ls.delete(l); }};
  }
  const ref = p => ({id: p.slice(p.lastIndexOf('/') + 1), path: p,
    get: async () => snap(p),
    async set(d) { map.set(p, Object.freeze(clone(d))); notify(); await save([p]); },
    async update(d) { if (!map.has(p)) throw {code: 'invalid_argument', message: 'document does not exist'}; map.set(p, Object.freeze(merge(map.get(p), clone(d)))); notify(); await save([p]); },
    async delete() { map.delete(p); notify(); await save([p]); },
    onSnapshot(next) { const l = () => next(snap(p)); Ls.add(l); setTimeout(l, 0); return () => Ls.delete(l); },
    collection: c => coll(p + '/' + c)});
  const coll = c => Object.assign(query(c), {path: c, doc: id => ref(c + '/' + (id || uid())), add: async d => { const x = ref(c + '/' + uid()); await x.set(d); return x; }});
  // _peek, _apply and _changed are for the sync between devices (04b-sync.js)
  return Object.assign(api, {doc: ref, collection: coll, _all: () => Object.fromEntries(map), _peek: p => map.get(p),
    async _apply(list) { for (const [p, v] of list) { if (v === undefined) map.delete(p); else map.set(p, Object.freeze(clone(v))); } notify(); await save(list.map(x => x[0])); },
    async _replace(docs) { const old = [...map.keys()]; map.clear(); for (const [k, v] of Object.entries(docs)) map.set(k, Object.freeze(clone(v))); notify(); await save([...new Set([...old, ...map.keys()])]); }});
}
const localDL = {save: async ({filename, data}) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], {type: /\.json$/.test(filename) ? 'application/json' : /\.html$/.test(filename) ? 'text/html;charset=utf-8' : 'text/csv;charset=utf-8'}));
  a.download = filename; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  return {status: 'saved'};
}};
function shareDL() {
  if (!window.DAR_PWA || !IOS || !navigator.canShare) return null;
  return {save: async ({filename, data}) => {
    const f = new File([data], filename, {type: /\.json$/.test(filename) ? 'application/json' : /\.html$/.test(filename) ? 'text/html' : 'text/csv'});
    if (!navigator.canShare({files: [f]})) return localDL.save({filename, data});
    try { await navigator.share({files: [f]}); }
    catch (e) { if (e?.name === 'AbortError') throw {code: 'declined'}; return localDL.save({filename, data}); }
    return {status: 'saved'};
  }};
}
function capDL() {
  const C = window.Capacitor, P = C?.Plugins;
  if (!C?.isNativePlatform?.() || !P?.Filesystem || !P?.Share) return null;
  return {save: async ({filename, data}) => {
    const text = typeof data === 'string' ? data : await data.text();
    const r = await P.Filesystem.writeFile({path: filename, data: text, directory: 'CACHE', encoding: 'utf8'});
    try { await P.Share.share({title: filename, files: [r.uri], dialogTitle: t('حفظ الملف أو مشاركته', 'Save or share the file')}); }
    catch (e) { throw /cancel/i.test(String(e?.message || e)) ? {code: 'declined'} : e; }
    return {status: 'saved'};
  }};
}

/* ---------- updates of the offline copy (computer and phone apps) ----------
   The app checks a public folder (version.json + the newest copy). A newer copy is downloaded, checked and kept on the device;
   tools/update-loader.js opens it in place of the built-in copy from the next launch, or at once with «تحديث الآن». */
const UPD = {base: LOCAL ? String(window.DAR_UPDATE_URL || '') : '', build: Number(window.DAR_BUILD) || 0, ready: null, busy: false,
  // the iPhone copy (added to the home screen from GitHub Pages): its service worker, docs/sw.js, keeps it for offline use and brings new versions
  pwa: LOCAL && !!window.DAR_PWA && 'serviceWorker' in navigator};
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const buildT = b => { const x = String(b); return x.length >= 8 ? fmtY(x.slice(0, 4) + '-' + x.slice(4, 6) + '-' + x.slice(6, 8)) + (x.length >= 12 ? ' · ' + x.slice(8, 10) + ':' + x.slice(10, 12) : '') : x; };
function updUrls(f) {
  const u = [UPD.base + f], m = UPD.base.match(/^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\/(.*)$/);
  if (m) u.push(`https://cdn.jsdelivr.net/gh/${m[1]}/${m[2]}@${m[3]}/${m[4]}${f}`);
  return u;
}
async function updGet(f, json) {
  let err;
  for (const u of updUrls(f)) {
    try { const r = await fetch(u + '?t=' + Date.now(), {cache: 'no-store'}); if (!r.ok) throw new Error('http ' + r.status); return json ? await r.json() : await r.text(); }
    catch (e) { err = e; }
  }
  throw err;
}
async function sha256(x) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join(''); }
const updNotes = n => !n ? '' : typeof n === 'string' ? n : t(n.ar || n.en || '', n.en || n.ar || '');
let swWait = null;
function swMsg(e) {
  const d = e.data || {};
  if (d.type === 'dar-update' && d.build > UPD.build) { UPD.ready = {build: d.build, notes: d.notes || (UPD.ready?.build === d.build ? UPD.ready.notes : null)}; render(); }
  if (swWait && /^dar-(update|latest|fail)$/.test(d.type)) swWait(d.type);
}
function swCheck(manual) {
  const c = navigator.serviceWorker.controller;
  if (!c || UPD.busy) { if (manual && !c) toast(t('تعذّر البحث عن تحديث، تأكد من الاتصال بالإنترنت', 'Could not check for updates; check the internet connection')); return Promise.resolve(); }
  UPD.busy = true; if (manual) render();
  return new Promise(res => {
    const done = k => {
      clearTimeout(tm); swWait = null; UPD.busy = false;
      if (manual) toast(k === 'dar-update' ? t('التحديث جاهز', 'The update is ready') : k === 'dar-latest' ? t('عندك أحدث نسخة من البرنامج', 'You have the latest version') : t('تعذّر البحث عن تحديث، تأكد من الاتصال بالإنترنت', 'Could not check for updates; check the internet connection'));
      render(); res();
    }, tm = setTimeout(() => done('dar-fail'), 30000);
    swWait = done;
    c.postMessage({type: 'check', build: UPD.build, manual: !!manual});
  });
}
async function checkUpdate(manual) {
  if (UPD.pwa && !UPD.base) return swCheck(manual);
  if (!UPD.base) { if (manual) toast(t('التحديث التلقائي غير مفعّل في هذه النسخة', 'Automatic updates are not set up in this copy')); return; }
  if (UPD.busy) return;
  UPD.busy = true; if (manual) render();
  try {
    const j = await updGet('version.json', true), b = Number(j.build) || 0;
    if (b <= UPD.build || String(b) === lsGet('upd-bad')) { if (manual) toast(t('عندك أحدث نسخة من البرنامج', 'You have the latest version')); return; }
    if (Number(lsGet('upd-v')) !== b || !lsGet('upd-html')) {
      const h = await updGet(j.file || 'dar-birr-alwalidain.html');
      if (!h.includes('window.DAR_BUILD = ' + b + ';') || !h.includes('window.DAR_LOCAL = true')) throw new Error('unexpected file');
      if (j.sha256 && window.crypto?.subtle && await sha256(h) !== j.sha256) throw new Error('checksum');
      try { localStorage.setItem(LKEY + '-upd-html', h); localStorage.setItem(LKEY + '-upd-v', String(b)); }
      catch { try { localStorage.removeItem(LKEY + '-upd-html'); localStorage.removeItem(LKEY + '-upd-v'); } catch {} throw {msg: t('لا توجد مساحة كافية على الجهاز لحفظ التحديث', 'There is not enough space on this device to keep the update')}; }
    }
    UPD.ready = {build: b, notes: j.notes};
    if (manual) toast(t('التحديث جاهز', 'The update is ready'));
  } catch (e) { if (manual) toast(e?.msg || t('تعذّر البحث عن تحديث، تأكد من الاتصال بالإنترنت', 'Could not check for updates; check the internet connection')); }
  finally { UPD.busy = false; render(); }
}
{ const v = Number(lsGet('upd-v')); if (UPD.base && v > UPD.build && String(v) !== lsGet('upd-bad') && lsGet('upd-html')) UPD.ready = {build: v}; }
// go back to the copy installed on the device, and do not take this version again
function updBack() { try { lsSet('upd-bad', String(UPD.build)); ['upd-html', 'upd-v', 'upd-boot'].forEach(k => localStorage.removeItem(LKEY + '-' + k)); } catch {} location.reload(); }

/* ---------- backup and restore: one file holds both sides ---------- */
const SIDECOLS = {n: ['classes', 'children', 'levels', 'books', 'topics', 'exams', 'activities'], q: ['classes', 'children', 'exams', 'activities']};
function backupData() {
  if (db?._all) return db._all();
  const o = {};
  for (const [side, B] of [['n', SN], ['q', SQ]]) {
    const pre = side === 'q' ? 'q_' : '';
    [...SIDECOLS[side], 'contacts', 'payments', ...(side === 'q' ? ['hifz'] : [])].forEach(c => B[c].forEach(({id, ...d}) => { o[pre + c + '/' + id] = d; }));
    Object.entries(B.att).forEach(([id, d]) => { o[pre + 'attendance/' + id] = d; });
  }
  if (Object.keys(SETTINGS).length) o['settings/main'] = {...SETTINGS};
  return o;
}
const backupName = () => 'dar-birr-alwalidain-backup-' + today() + '.json';
async function doBackup() {
  if (!dl) return toast(t('حفظ الملفات غير متاح هنا', 'Saving files is not available here'));
  const out = JSON.stringify({app: 'dar-alwalidain', v: 2, at: today(), ts: Date.now(), docs: backupData()});
  try { await dl.save({filename: backupName(), data: out}); lsSet('backup', String(Date.now())); toast(t('تم حفظ النسخة الاحتياطية', 'Backup saved')); render(); }
  catch (e) { if (e?.code !== 'declined') toast(t('تعذّر حفظ النسخة الاحتياطية', 'Could not save the backup')); }
}
async function doRestore(file) {
  let j; try { j = JSON.parse(await file.text()); } catch { return toast(t('الملف غير صالح', 'This file is not valid')); }
  if (j?.app !== 'dar-alwalidain' || !j.docs || typeof j.docs !== 'object') return toast(t('هذا الملف ليس نسخة احتياطية من نظام دار بر الوالدين', 'This file is not a backup from this system'));
  const docs = Object.fromEntries(Object.entries(j.docs).filter(([k, v]) => /^[\w.~:@+-]+(\/[\w.~:@+-]+)+$/.test(k) && k.split('/').length % 2 === 0 && v && typeof v === 'object' && !Array.isArray(v)));
  const n = Object.keys(docs).length, nq = Object.keys(docs).filter(k => k.startsWith('q_')).length;
  const when = j.at ? t(' بتاريخ ', ' dated ') + fmtFull(String(j.at).slice(0, 10)) : '';
  // on a connected device a restore adds and updates; replacing everything would delete newer records on the other devices
  const all = db?._replace && !SYNC.linked();
  ask(t(`استعادة ${n} سجل من النسخة الاحتياطية${when} (منها ${nq} لدار القرآن)؟ ${all ? 'ستحل محل كل البيانات الحالية على هذا الجهاز.' : 'السجلات الموجودة بنفس المعرّف ستُستبدل، والباقي يبقى كما هو.'}`,
    `Restore ${n} records from the backup${when} (${nq} of them for the Quran school)? ${all ? 'They will replace all current data on this device.' : 'Records with the same id will be replaced; everything else stays.'}`), async () => {
    if (all) { try { await db._replace(docs); toast(t('تمت الاستعادة', 'Restored')); } catch (e) { errMsg(e); } return; }
    let i = 0; for (const [k, v] of Object.entries(docs)) { if (!await put(k, v)) return; if (++i % 25 === 0) toast(t(`جارٍ الاستعادة ${i} من ${n}`, `Restoring ${i} of ${n}`)); }
    toast(t('تمت الاستعادة', 'Restored'));
  }, t('استعادة', 'Restore'));
}

/* ---------- import from Excel: .xlsx, .csv or rows pasted from Excel ---------- */
function parseTable(text) {
  text = String(text).replace(/^\ufeff/, '');
  const first = text.split(/\r?\n/, 1)[0];
  const d = first.includes('\t') ? '\t' : first.split(';').length > first.split(',').length ? ';' : ',';
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"' && f === '') q = true;
    else if (ch === d) { row.push(f); f = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += ch;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(c => String(c).trim()));
}
const colIdx = s => s ? [...s.toUpperCase()].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1 : -1;
async function readXLSX(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf), td = new TextDecoder();
  let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('zip');
  const files = {}; let p = v.getUint32(e + 16, true);
  for (let i = 0, n = v.getUint16(e + 10, true); i < n; i++) {
    const nl = v.getUint16(p + 28, true);
    files[td.decode(u8.subarray(p + 46, p + 46 + nl))] = {m: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), off: v.getUint32(p + 42, true)};
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  const get = async name => {
    const f = files[name]; if (!f) return null;
    const s = f.off + 30 + v.getUint16(f.off + 26, true) + v.getUint16(f.off + 28, true), data = u8.subarray(s, s + f.size);
    if (f.m === 0) return td.decode(data);
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
  const X = s => new DOMParser().parseFromString(s, 'application/xml');
  const tags = (el, n) => [...el.getElementsByTagNameNS('*', n)];
  const ss = [], sx = await get('xl/sharedStrings.xml');
  if (sx) tags(X(sx), 'si').forEach(si => ss.push(tags(si, 't').map(x => x.textContent).join('')));
  const sheet = files['xl/worksheets/sheet1.xml'] ? 'xl/worksheets/sheet1.xml' : Object.keys(files).filter(k => /^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort()[0];
  if (!sheet) throw new Error('sheet');
  const rows = [];
  for (const r of tags(X(await get(sheet)), 'row')) {
    const row = [];
    for (const c of tags(r, 'c')) {
      const i = colIdx((c.getAttribute('r') || '').replace(/\d+/g, '')), tp = c.getAttribute('t'), val = tags(c, 'v')[0]?.textContent ?? '';
      row[i >= 0 ? i : row.length] = tp === 's' ? ss[Number(val)] ?? '' : tp === 'inlineStr' ? tags(c, 't').map(x => x.textContent).join('') : val;
    }
    rows.push(Array.from(row, x => x ?? ''));
  }
  return rows.filter(r => r.some(c => String(c).trim()));
}
async function readSheetFile(file) {
  const buf = await file.arrayBuffer();
  if (/\.xlsx$/i.test(file.name) || new Uint8Array(buf, 0, 2).join() === '80,75') {
    if (typeof DecompressionStream === 'undefined') throw {msg: t('هذا المتصفح لا يقرأ ملفات xlsx. احفظ الملف من Excel بصيغة CSV أو انسخ الصفوف والصقها.', 'This browser cannot read .xlsx files. Save as CSV from Excel, or copy the rows and paste them.')};
    return readXLSX(buf);
  }
  if (/\.xls$/i.test(file.name)) throw {msg: t('صيغة xls القديمة غير مدعومة. افتح الملف في Excel واحفظه بصيغة xlsx أو CSV.', 'The old .xls format is not supported. Open it in Excel and save as .xlsx or CSV.')};
  let text; try { text = new TextDecoder('utf-8', {fatal: true}).decode(buf); } catch { text = new TextDecoder('windows-1256').decode(buf); }
  return parseTable(text);
}
const normH = s => String(s ?? '').trim().toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[_*:.()]/g, ' ').replace(/\s+/g, ' ').trim();
const IMPF = [
  ['name', ['الاسم', 'اسم الطفل', 'اسم الطالب', 'اسم الطالبة', 'الطفل', 'الطالب', 'الاسم رباعي', 'اسم الطفل رباعي', 'name', 'student', 'child', 'student name', 'child name', 'full name']],
  ['gender', ['النوع', 'الجنس', 'gender', 'sex']],
  ['class', ['الفصل', 'الحلقة', 'class', 'circle', 'group', 'halaqa']],
  ['birth', ['تاريخ الميلاد', 'الميلاد', 'birth', 'birthday', 'date of birth', 'dob', 'birth date']],
  ['parentName', ['ولي الأمر', 'اسم ولي الأمر', 'parent', 'guardian', 'parent name', 'guardian name']],
  ['relation', ['صلة القرابة', 'القرابة', 'relation', 'relationship']],
  ['phone', ['الهاتف', 'رقم الهاتف', 'الموبايل', 'رقم الموبايل', 'رقم ولي الأمر', 'هاتف ولي الأمر', 'واتساب', 'رقم الهاتف واتساب', 'phone', 'mobile', 'whatsapp', 'phone number']],
  ['phone2', ['هاتف آخر', 'رقم آخر', 'هاتف 2', 'phone 2', 'phone2', 'other phone']],
  ['address', ['العنوان', 'address']],
  ['health', ['ملاحظات صحية', 'health', 'health notes', 'medical']],
  ['notes', ['ملاحظات', 'notes', 'note']],
  ['fee', ['المصروفات', 'المصاريف', 'المصروفات الشهرية', 'fee', 'fees', 'monthly fee']],
  ['joined', ['تاريخ الالتحاق', 'الالتحاق', 'joined', 'join date', 'enrolled']],
  ['level', ['المستوى', 'level']],
  ['juz', ['الأجزاء المحفوظة', 'الأجزاء', 'الاجزاء المحفوظه', 'juz', 'memorized juz', 'ajza']],
  ['target', ['الهدف', 'target', 'goal']]
].map(([k, a]) => [k, a.map(normH)]);
function normDate(v) {
  v = String(v ?? '').trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  if (!v) return '';
  if (/^\d{4,5}(\.\d+)?$/.test(v)) { const n = Number(v); if (n > 3000 && n < 80000) return new Date(Math.round((n - 25569) * 864e5)).toISOString().slice(0, 10); }
  let m = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/); if (m) return m[1] + '-' + pad(m[2]) + '-' + pad(m[3]);
  m = v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
  if (m) { let y = Number(m[3]), d = Number(m[1]), mo = Number(m[2]); if (y < 100) y += y > 50 ? 1900 : 2000; if (mo > 12 && d <= 12) [d, mo] = [mo, d]; if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return y + '-' + pad(mo) + '-' + pad(d); }
  return '';
}
function normPhone(v) {
  let s = String(v ?? '').trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  if (/^\d+(\.0+)?$/.test(s)) s = s.replace(/\.0+$/, '');
  if (/^1\d{9}$/.test(s)) s = '0' + s;
  return s;
}
function parseJuz(v) {
  const s = normH(v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), out = new Set();
  if (/(^|\s)عم/.test(s)) out.add(30);
  if (/تبارك/.test(s)) out.add(29);
  for (const m of s.matchAll(/(\d{1,2})\s*[-–]\s*(\d{1,2})|(\d{1,2})/g)) {
    if (m[3]) { const n = Number(m[3]); if (n >= 1 && n <= 30) out.add(n); }
    else { let a = Number(m[1]), b = Number(m[2]); if (a > b) [a, b] = [b, a]; for (let i = Math.max(1, a); i <= Math.min(30, b); i++) out.add(i); }
  }
  return [...out];
}
let IMP = null;
function prepImport(rows) {
  if (!rows?.length) return toast(t('لم أجد صفوفًا في الملف', 'No rows were found'));
  let hi = -1, map = {};
  for (let r = 0; r < Math.min(rows.length, 8) && hi < 0; r++) {
    const m = {};
    rows[r].forEach((h, i) => { const n = normH(h); const f = IMPF.find(([, a]) => a.includes(n)); if (f && m[f[0]] === undefined) m[f[0]] = i; });
    if (m.name !== undefined) { hi = r; map = m; }
  }
  if (hi < 0) return toast(t('لم أجد عمود «الاسم» في أول الجدول. نزّل القالب واستخدم نفس العناوين.', 'No "Name" column was found. Download the template and use its headings.'));
  const names = new Set(S.children.map(c => normH(c.name))), seen = new Set(), items = [];
  for (const r of rows.slice(hi + 1)) {
    const g = k => map[k] === undefined ? '' : String(r[map[k]] ?? '').trim();
    const name = g('name').replace(/\s+/g, ' ');
    if (!name) continue;
    const key = normH(name), dup = names.has(key) || seen.has(key); seen.add(key);
    const gd = normH(g('gender')), rel = g('relation');
    const d = {name, gender: /^(انثي|بنت|f|female|girl|ب)$/.test(gd) ? 'f' : 'm', birth: normDate(g('birth')), parentName: g('parentName'), relation: RELS.includes(rel) ? rel : rel ? (Object.entries(EN_WORDS).find(([, e]) => e.toLowerCase() === rel.toLowerCase())?.[0] || 'أخرى') : 'الأب',
      phone: normPhone(g('phone')), phone2: normPhone(g('phone2')), address: g('address'), health: g('health'), notes: g('notes'), joined: normDate(g('joined')), status: 'active'};
    const fee = g('fee').replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[^\d.]/g, ''); if (fee) d.fee = fee;
    if (Q) { const target = g('target'); if (target) d.target = target; }
    items.push({d, cls: g('class'), level: g('level'), juz: Q ? parseJuz(g('juz')) : [], dup});
  }
  if (!items.length) return toast(t('لا توجد أسماء تحت عنوان «الاسم»', 'There are no names under the "Name" heading'));
  IMP = {items, side: SIDE, cols: Object.keys(map)};
  openM('imp');
}
async function doImport() {
  if (!IMP || IMP.side !== SIDE) return false;
  const todo = IMP.items.filter(x => !x.dup);
  if (!todo.length) { toast(t('كل الأسماء موجودة بالفعل', 'All names already exist')); return false; }
  const byCls = new Map(S.classes.map(c => [normH(c.name), c.id])), byLvl = new Map(S.levels.map(l => [normH(l.name), l.id]));
  for (const n of new Set(todo.map(x => x.cls).filter(Boolean))) {
    if (byCls.has(normH(n))) continue;
    const id = uid(); if (!await put(cp('classes', id), {name: n, order: S.classes.length + byCls.size + 1, created: Date.now()})) return false;
    byCls.set(normH(n), id);
  }
  let i = 0;
  for (const x of todo) {
    const d = {...x.d, classId: x.cls ? byCls.get(normH(x.cls)) || '' : '', created: Date.now()};
    if (Q) d.juz = Object.fromEntries(x.juz.map(j => [j, today()])); else { d.books = {}; d.levelId = x.level ? byLvl.get(normH(x.level)) || '' : ''; }
    if (!await put(cp('children', uid()), d)) return false;
    if (++i % 20 === 0) toast(t(`تم ${i} من ${todo.length}`, `${i} of ${todo.length} done`));
  }
  toast(t(`تم استيراد ${i} ${Q ? 'طالب' : 'طفل'}`, `Imported ${i} ${Q ? 'students' : 'children'}`));
  IMP = null; UI.impText = '';
}
function templateRows() {
  const h = LANG === 'en'
    ? ['Name', 'Gender', Q ? 'Circle' : 'Class', 'Date of birth', 'Parent name', 'Relation', 'Phone', 'Phone 2', 'Address', ...(Q ? ['Memorized juz', 'Target'] : ['Level']), 'Monthly fee', 'Join date', 'Health notes', 'Notes']
    : ['الاسم', 'النوع', Q ? 'الحلقة' : 'الفصل', 'تاريخ الميلاد', 'ولي الأمر', 'صلة القرابة', 'الهاتف', 'هاتف آخر', 'العنوان', ...(Q ? ['الأجزاء المحفوظة', 'الهدف'] : ['المستوى']), 'المصروفات الشهرية', 'تاريخ الالتحاق', 'ملاحظات صحية', 'ملاحظات'];
  return [h];
}

/* ---------- loading ---------- */
const NEED = [...['n', 'q'].flatMap(s => [...SIDECOLS[s], 'contacts', 'payments', 'att'].map(c => s + ':' + c)), 'q:hifz', 'settings'];
function ready(name, snap) {
  got[name] = got[name] || 1;
  if (snap && !snap.metadata?.fromCache) got[name] = 2;
  if (!loaded && NEED.every(n => got[n])) loaded = true;
  if (NEED.every(n => got[n] === 2)) { stale = false; clearTimeout(boot.t); }
  render();
}
function onErr(e) { if (e?.code === 'revoked' || e?.code === 'resource_exhausted' || e?.code === 'invalid_argument' || e?.code === 'unavailable') { stale = true; clearTimeout(boot.t); render(); } }
function subscribe(side) {
  const B = side === 'q' ? SQ : SN, pre = side === 'q' ? 'q_' : '', k = c => side + ':' + c, docs = s => s.docs.map(d => ({...d.data(), id: d.id}));
  SIDECOLS[side].forEach(c => db.collection(pre + c).onSnapshot(s => { B[c] = docs(s); ready(k(c), s); }, onErr));
  db.collection(pre + 'contacts').orderBy('date', 'desc').limit(800).onSnapshot(s => { B.contacts = docs(s); ready(k('contacts'), s); }, onErr);
  db.collection(pre + 'payments').where('month', '>=', YS.slice(0, 7)).onSnapshot(s => { B.payments = docs(s); ready(k('payments'), s); }, onErr);
  if (side === 'q') db.collection('q_hifz').where('date', '>=', YS).onSnapshot(s => { B.hifz = docs(s); ready('q:hifz', s); }, onErr);
  db.collection(pre + 'attendance').where('date', '>=', YS).onSnapshot(s => {
    B.att = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
    for (const [id, o] of Object.entries(B.ov)) {
      if (B.pend[id]) continue;
      for (const [c, v] of Object.entries(o)) if ((B.att[id]?.marks?.[c] ?? null) === (v ?? null)) delete o[c];
      if (!Object.keys(o).length) delete B.ov[id];
    }
    rebuildAX(B); ready(k('att'), s);
  }, onErr);
}
async function boot() {
  boot.t = setTimeout(() => { stale = true; render(); }, 10000);
  if (LOCAL) { try { db = await localDB(); dl = capDL() || shareDL() || localDL; navigator.storage?.persist?.().catch(() => {}); } catch { db = null; } }
  else { try { db = await window.claude?.use?.('db'); } catch { db = null; } }
  if (!db) { nodb = true; clearTimeout(boot.t); render(); return; }
  subscribe('n'); subscribe('q');
  db.doc('settings/main').onSnapshot(s => { SETTINGS = s.exists ? s.data() : {}; ready('settings', s); }, onErr);
  if (LOCAL) { SYNC.init(); if (!window.Capacitor?.isNativePlatform?.() && !UPD.pwa) $('#appsBtn').hidden = false; }
  if (!LOCAL) { try { dl = await window.claude?.use?.('downloads'); } catch { dl = null; } if (dl) { $('#appsBtn').hidden = false; render(); } }
}

/* ---------- applying preferences ---------- */
let navKey = '';
function applyPrefs() {
  const r = document.documentElement;
  r.lang = LANG === 'en' ? 'en' : 'ar'; r.dir = LANG === 'en' ? 'ltr' : 'rtl';
  if (THEME === 'auto') r.removeAttribute('data-theme'); else r.dataset.theme = THEME;
  r.dataset.side = UI.view === 'start' ? 'n' : SIDE;
  LOC = LANG === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn';
  navKey = '';
  $('#setBtn').innerHTML = L('الإعدادات', 'Settings');
  $('#appsBtn').innerHTML = I.down + ' ' + L('تحميل البرنامج', 'Get the app');
  $('#langBtn').innerHTML = LANG === 'ar' ? 'ع' : LANG === 'en' ? 'EN' : 'ع / EN';
  $('#langBtn').setAttribute('aria-label', t('اللغة: ', 'Language: ') + {ar: t('عربي', 'Arabic'), en: t('إنجليزي', 'English'), both: t('عربي مع إنجليزي', 'Arabic with English')}[LANG]);
  $('#langBtn').title = $('#langBtn').getAttribute('aria-label');
  $('#themeBtn').innerHTML = THEME === 'light' ? I.sun : THEME === 'dark' ? I.moon : I.auto;
  $('#themeBtn').setAttribute('aria-label', t('المظهر: ', 'Theme: ') + {auto: t('تلقائي حسب الجهاز', 'automatic'), light: t('فاتح', 'light'), dark: t('داكن', 'dark')}[THEME]);
  $('#themeBtn').title = $('#themeBtn').getAttribute('aria-label');
  $('#sideN').innerHTML = I.kid + L('الحضانة', 'Nursery'); $('#sideQ').innerHTML = I.mushaf + L('دار القرآن', 'Quran school');
  $('#brand').title = t('الرجوع لاختيار القسم', 'Back to choosing a section');
  $('#sideSw').setAttribute('aria-label', t('القسم', 'Section'));
  $('#tabs').setAttribute('aria-label', t('أقسام النظام', 'Sections'));
  $('#modeChip').textContent = t('تعمل بدون إنترنت', 'Works offline');
  $('.brand img').alt = t('شعار ', 'Logo of ') + NAME();
}
function setSide(s) {
  if (SIDE === s) return;
  SIDE = s; Q = s === 'q'; S = Q ? SQ : SN; lsSet('side', s);
  Object.assign(UI, {attClass: '', fClass: '', exClass: '', rClass: '', pClass: '', feeClass: '', hClass: '', q: '', msg: '', tpl: 'general', impText: ''});
  IMP = null;
  applyPrefs();
  const v = UI.view === 'curriculum' && Q ? 'hifz' : UI.view === 'hifz' && !Q ? 'curriculum' : UI.view;
  if (v !== UI.view) go(v); else render();
}
function setLang(v) { LANG = v; lsSet('lang', v); UI.msg = ''; applyPrefs(); render(); }
function setTheme(v) { THEME = v; lsSet('theme', v); applyPrefs(); }
