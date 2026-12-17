/* FLOW אקדמי – מנוע האפליקציה */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const UNITS = window.FA_UNITS, { MASCOT, SAY, esc } = window.FA_UI;
const ALL = UNITS.flatMap(u => u.lessons.map(l => ({ ...l, unit: u })));

/* ================= storage ================= */
const KEY = 'flowAcademy.v1';
const localDay = d => { const dt = d instanceof Date ? d : new Date(d); return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`; };
const today = () => localDay(new Date());
let P = { done: {}, xp: 0, xpDay: {}, streak: 0, lastDay: null, hearts: 5, unlockAll: true, sound: true, name: '', perfect: 0, welcomeSeen: false };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) P = { ...P, ...s }; } catch (e) { }
if (!P.unlockChosen) P.unlockAll = true;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } };
if (P.hearts < 5 && P.lastHeart && Date.now() - P.lastHeart > 30 * 60e3) { P.hearts = 5; save(); }

/* ================= effects ================= */
let actx;
function sound(kind) {
  if (!P.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const seq = { ok: [[660, .08], [880, .14]], bad: [[220, .12], [180, .18]], pop: [[520, .06]], tick: [[740, .05]], step: [[523, .07], [659, .07], [784, .12]], win: [[523, .1], [659, .1], [784, .1], [1046, .3]] }[kind] || [[440, .1]];
    let t = actx.currentTime;
    seq.forEach(([f, d]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = kind === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d); t += d * .9; });
  } catch (e) { }
}
function confetti() {
  const c = $('#confetti'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#3fb8c0', '#ffc800', '#58cc02', '#ff4b4b', '#9b6bd8', '#1cb0f6'];
  const ps = Array.from({ length: 160 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 300, y: innerHeight / 3, vx: (Math.random() - .5) * 16, vy: -Math.random() * 14 - 4, s: 6 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)], r: Math.random() * 6, vr: (Math.random() - .5) * .3 }));
  let f = 0;
  (function loop() {
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
    if (++f < 170) requestAnimationFrame(loop); else x.clearRect(0, 0, c.width, c.height);
  })();
}
window.FA_FX = { sound, confetti };
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

/* ================= progress helpers ================= */
const isDone = id => !!P.done[id];
function unlocked(id) {
  if (P.unlockAll) return true;
  const i = ALL.findIndex(l => l.id === id);
  return i === 0 || isDone(ALL[i - 1].id);
}
const current = () => ALL.find(l => !isDone(l.id)) || null;
function addXp(n) {
  const day = today();
  P.xp += n; P.xpDay[day] = (P.xpDay[day] || 0) + n;
  if (P.lastDay !== day) {
    const previousDay = new Date();
    previousDay.setDate(previousDay.getDate() - 1);
    P.streak = P.lastDay === localDay(previousDay) ? P.streak + 1 : 1; P.lastDay = day;
  }
  save();
  renderRail();
}
const ACH = [
  { id: 'first', em: '🌱', t: 'צעד ראשון', d: 'סיימו שיעור ראשון', ok: () => Object.keys(P.done).length >= 1 },
  { id: 'u1', em: '📊', t: 'קורא טבלאות', d: 'סיימו את יחידה 1', ok: () => UNITS[0].lessons.every(l => isDone(l.id)) },
  { id: 'cube', em: '🧊', t: 'בונה קוביות', d: 'השלימו את התרגול "הקובייה הראשונה"', ok: () => isDone('u2l4') },
  { id: 'perfect', em: '💎', t: 'מושלם!', d: 'סיימו שיעור בלי אף טעות', ok: () => P.perfect >= 1 },
  { id: 'join', em: '🔗', t: 'אמן ה-JOIN', d: 'סיימו את יחידה 3', ok: () => UNITS.find(u => u.id === 'u4').lessons.every(l => isDone(l.id)) },
  { id: 'xp100', em: '⚡', t: '100 XP', d: 'צברו 100 נקודות ניסיון', ok: () => P.xp >= 100 },
  { id: 'streak', em: '🔥', t: 'על הגל', d: 'רצף של 3 ימים', ok: () => P.streak >= 3 },
  { id: 'final', em: '🏆', t: 'בונה מארזים מוסמך', d: 'השלימו את פרויקט הגמר', ok: () => isDone('u6l1') }
];

/* ================= shell ================= */
let page = 'learn', welcomeStep = 0, welcomePositionHandler = null;
const SANDBOX_SCENARIOS = [
  { id: 'welfare-district', domain: 'רווחה וחברה', title: 'הצלבה רב-שלבית', question: 'באיזה מחוז גרים האנשים המוכרים לרווחה עם חסמים תפקודיים?', hint: 'בדקו אילו שדות קיימים במאגר הרווחה: האם מופיע בו מחוז, או רק עיר מגורים? איזה מידע נוסף יעזור להשלים את החסר?', components: 'מצב אישי - משרד הרווחה (סינון סטטוס) → JOIN עם ערים בישראל לפי עיר מגורים → סינון וקיבוץ לפי מחוז → גרף עמודות.', success: 'אחרי הסינון וה-JOIN אמורות להישאר 4 רשומות; בקיבוץ יופיעו 2 במחוז חיפה, 1 במרכז ו-1 בדרום.', guide: ['בקטלוג ← מאגרים ← משרד הרווחה, הוסיפו את "מצב אישי - משרד הרווחה".', 'לחצו פעמיים על הקובייה. בשדה "סטטוס אישי" בחרו "חסמים תפקודיים".', 'הוסיפו את "ערים בישראל" ואת JOIN. חברו את "כל תוצאות הקובייה" של שתי הקוביות לשני קלטי ה-JOIN.', 'בפרמטרי JOIN בחרו "עיר מגורים" בצד רווחה ו"שם היישוב" בצד הערים. השדות לא חייבים להיות באותו שם.', 'הוסיפו "סינון וקיבוץ נתונים", חברו את תוצאות ה-JOIN ובחרו "מחוז". הריצו ובדקו: 4 רשומות לפני הקיבוץ, ואחריו 2 בחיפה, 1 במרכז ו-1 בדרום.'] },
  { id: 'join-key-trap', domain: 'אוכלוסייה ומשרדי ממשלה', title: 'מלכודת מפתח החיבור', question: 'מה ההבדל בתוצאה כשמחברים רווחה ועלייה לפי תעודת זהות לעומת עיר מגורים?', components: 'מצב אישי - משרד הרווחה + נתונים אישיים - משרד העלייה; בנו שני JOIN-ים, אחד לפי תעודת זהות ואחד לפי עיר מגורים.', success: 'JOIN לפי תעודת זהות מחזיר 5 התאמות; לפי עיר מגורים יתקבלו 22 שורות בגלל התאמות רבות באותה עיר. בדקו את התגים ואת הטבלאות.', guide: ['הוסיפו את "מצב אישי - משרד הרווחה" ואת "נתונים אישיים - משרד העלייה".', 'הוסיפו JOIN ראשון וחברו אליו את שתי הקוביות דרך "כל תוצאות הקובייה". בחרו "תעודת זהות" בשני הצדדים.', 'הוסיפו JOIN שני וחברו אליו שוב את אותן קוביות. הפעם בחרו "עיר מגורים" בשני הצדדים.', 'הריצו את המארז והשוו את התג הירוק ואת הטבלה: לפי תעודת זהות צפויות 5 התאמות, ולפי עיר מגורים 22.', 'המספר גדל לפי עיר כי אנשים רבים מאותה עיר מצטלבים זה עם זה; זו דוגמה למפתח חיבור שאינו ייחודי.'] },
  { id: 'geo-filter', domain: 'גיאוגרפיה', title: 'סינון גיאוגרפי', question: 'אילו יישובים נמצאים בצפון, ומה משתנה כשמצמצמים לרמת הגולן?', components: 'ישות אזור גיאוגרפי (פוליגון) → קלט פוליגון / אזור בקוביית ערים בישראל. רמת הגולן היא תת־אזור בצפון.', success: 'צפון כולל את חיפה, קצרין ומבוא חמה; בחירה ברמת הגולן תחזיר רק את קצרין ומבוא חמה.', guide: ['הוסיפו את "ערים בישראל" מתוך מאגרים ואת "אזור גיאוגרפי (פוליגון)" מתוך ישויות.', 'לחצו פעמיים על ישות האזור ובחרו "צפון" או "רמת הגולן".', 'חברו את נקודת הפלט של הישות לקלט "פוליגון / אזור" בקוביית הערים.', 'הריצו. צפון מחזיר את חיפה, קצרין ומבוא חמה; רמת הגולן מחזירה רק את קצרין ומבוא חמה.', 'אם רק בחרתם אזור ולא חיברתם אותו לקלט הפוליגון, הקובייה עדיין לא מסוננת.'] },
  { id: 'flight-diversions', domain: 'תעופה אזרחית', title: 'חקירת טיסות מתקדמת', question: 'אילו חברות תעופה חוו הכי הרבה הסטות טיסה?', components: 'נחיתות בפועל + נתיבי טיסות → JOIN לפי מזהה טיסה → השוואת שדות: יעד מתוכנן שונה משדה נחיתה בפועל → קיבוץ וגרף לפי חברת תעופה.', success: 'בטבלה יישארו רק טיסות שבהן היעד המתוכנן שונה מהנחיתה בפועל; סכום הספירות בקבוצות שווה למספר ההסטות בתג הירוק.', guide: ['הוסיפו "נחיתות בפועל" ו"נתיבי טיסות" מתיקיית רשות שדות התעופה.', 'הוסיפו JOIN, חברו אליו את שתי הקוביות ובחרו "מזהה טיסה" בשני הצדדים.', 'הוסיפו "השוואת שדות" וחברו אליה את תוצאות ה-JOIN. בחרו "יעד מתוכנן", תנאי "שונה מ", ו"שדה נחיתה בפועל".', 'הוסיפו "סינון וקיבוץ נתונים", חברו את תוצאות ההשוואה ובחרו "חברת תעופה".', 'הריצו ובדקו בטבלה ובגרף. מספר הרשומות אחרי ההשוואה הוא מספר ההסטות; סכום הקבוצות אמור להיות זהה.'] },
  { id: 'hospital-districts', domain: 'בריאות', title: 'בתי חולים לפי מחוז', question: 'באיזה מחוז נמצאים הכי הרבה בתי חולים במאגר?', components: 'בתי חולים בישראל + ערים בישראל → JOIN לפי עיר → סינון וקיבוץ לפי מחוז → גרף עמודות.', success: 'התג של ה-JOIN יציג 7 מוסדות; הספירות לפי מחוז יהיו 2 בחיפה, 2 בדרום, 2 במרכז ו-1 בצפון, וביחד 7.', guide: ['הוסיפו "בתי חולים בישראל" ואת "ערים בישראל".', 'הוסיפו JOIN וחברו את "כל תוצאות הקובייה" של שתי הקוביות.', 'בפרמטרי JOIN בחרו "עיר" מבתי החולים ו"שם היישוב" מהערים.', 'הריצו וודאו שה-JOIN מחזיר 7 מוסדות.', 'הוסיפו קיבוץ, חברו את ה-JOIN ובחרו "מחוז". בדקו שהסכום של הקבוצות הוא 7.'] }
];
function renderSide() {
  const nav = [['learn', '🏠', 'המסלול'], ['glossary', '📖', 'מילון מושגים'], ['sandbox', '🧪', 'ארגז חול'], ['league', '🏅', 'ליגה'], ['ach', '🎖️', 'הישגים'], ['profile', '👤', 'פרופיל']];
  $('#side').innerHTML = `<div class="brand">${MASCOT('happy', 44)}<div>FLOW<small>אקדמי · לומדים לבנות מארזים</small></div></div>` +
    nav.map(([k, em, l]) => `<div class="nav ${page === k ? 'on' : ''}" data-nav="${k}"><span class="em">${em}</span>${l}</div>`).join('') +
    (isDone('u6l1') ? '<div class="nav" data-act="cert"><span class="em">🎓</span>התעודה שלי</div>' : '');
}
function renderRail() {
  const dayXp = P.xpDay[today()] || 0, goal = 30;
  const doneN = ALL.filter(l => isDone(l.id)).length;
  $('#rail').innerHTML = `<div class="stats"><span class="stat" title="רצף ימים">🔥 ${P.streak}</span><span class="stat" title="נקודות ניסיון" style="color:#ff9600">⚡ ${P.xp}</span><span class="stat" title="לבבות" style="color:#ff4b4b">❤️ ${P.hearts}</span></div>
  <div class="card"><h3>🎯 יעד יומי</h3><div style="display:flex;align-items:center;gap:10px"><div class="bar" style="flex:1"><i style="width:${Math.min(100, dayXp / goal * 100)}%"></i></div><b style="font-size:13px;color:#777">${dayXp}/${goal} XP</b></div></div>
  <div class="card"><h3>📈 ההתקדמות שלכם</h3><div style="display:flex;align-items:center;gap:10px"><div class="bar" style="flex:1"><i style="width:${doneN / ALL.length * 100}%;background:var(--green)"></i></div><b style="font-size:13px;color:#777">${doneN}/${ALL.length}</b></div>
    <p style="font-size:13px;color:#777;margin:10px 0 0">${doneN === ALL.length ? 'סיימתם את כל הקורס! 🎓' : `השיעור הבא: <b>${current()?.title}</b>`}</p></div>
  <div class="card"><h3>🏅 ליגת הקוביות</h3>${leagueHtml()}</div>
  <div class="card" style="display:flex;gap:12px;align-items:center">${MASCOT('think', 60)}<div style="font-size:14px;line-height:1.5"><b>טיפ של קובי:</b><br>${['INNER JOIN מחזיר רק התאמות; LEFT JOIN שומר גם את כל קובייה 1.', 'סננו לפני ה-JOIN – פחות רעש, תשובה מדויקת יותר.', 'התג הירוק בקובייה = כמה רשומות חזרו.', 'מתחילים תמיד משאלה עסקית ברורה.'][new Date().getMinutes() % 4]}</div></div>`;
}
function leagueHtml() {
  const league = [['נועה', 245, '#ff9600'], ['איתי', 190, '#9b6bd8'], ['דנה', 150, '#1cb0f6'], ['עומר', 95, '#ff4b4b'], ['יעל', 60, '#58cc02']];
  const rows = [...league, [P.name || 'אתם', P.xp, '#3fb8c0', true]].sort((a, b) => b[1] - a[1]);
  return rows.map((r, i) => `<div class="lb-row ${r[3] ? 'me' : ''}"><span class="rk">${i + 1}</span><span class="av" style="background:${r[2]}">${esc(r[0][0])}</span><span>${esc(r[0])}</span><span class="xp">${r[1]} XP</span></div>`).join('');
}
function go(p) { page = p; render(); $('#main').scrollTop = 0; }
function render() {
  renderSide(); renderRail();
  const m = $('#main');
  if (page === 'learn') m.innerHTML = pathHtml();
  else if (page === 'glossary') m.innerHTML = `<div class="page"><h1>📖 מילון מושגים</h1><p class="sub">כל המושגים של FLOW במקום אחד. חזרו לכאן מתי שתרצו.</p>${window.FA_GLOSSARY.map(([em, t, d]) => `<div class="gl"><span class="em">${em}</span><div><h4>${t}</h4><p>${d}</p></div></div>`).join('')}</div>`;
  else if (page === 'ach') m.innerHTML = `<div class="page"><h1>🎖️ הישגים</h1><p class="sub">${ACH.filter(a => a.ok()).length} מתוך ${ACH.length} הושגו</p>${ACH.map(a => `<div class="ach ${a.ok() ? 'got' : ''}"><div class="b">${a.em}</div><div><h4>${a.t}</h4><div style="color:#777">${a.d}</div></div>${a.ok() ? '<span style="margin-right:auto;color:var(--green-d);font-weight:800">✓ הושג</span>' : ''}</div>`).join('')}</div>`;
  else if (page === 'league') m.innerHTML = `<div class="page" style="text-align:center"><div style="font-size:70px">🏅</div><h1>ליגת הקוביות</h1><p class="sub">צברו XP בשיעורים כדי לעלות בטבלה. 3 הראשונים עולים לליגת היהלום 💎</p><div class="card" style="max-width:440px;margin:0 auto;text-align:right">${leagueHtml()}</div></div>`;
  else if (page === 'sandbox') m.innerHTML = `<div class="page" style="text-align:center">${MASCOT('happy', 120)}<h1>🧪 ארגז חול</h1><p class="sub">תרגלו שאלות מעולמות הרווחה, השירותים החברתיים, הבריאות, הגיאוגרפיה והתעופה האזרחית. בחרו תרחיש או פתחו קנבס ריק; אין ציונים ואין לבבות. כל נתוני התרגול זמינים מקומית גם ללא אינטרנט.</p><button class="btn" data-act="sandbox">פתיחת קנבס ריק</button>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;text-align:right;margin-top:28px">${SANDBOX_SCENARIOS.map(s => `<article class="card" style="margin:0;height:100%;display:flex;flex-direction:column;align-items:flex-start"><h3 style="margin-top:0">🧪 ${esc(s.title)}</h3><span style="display:inline-block;background:#e3f4f5;color:#2a8f97;border-radius:20px;padding:4px 10px;font-size:12px;font-weight:700">${esc(s.domain)}</span><p><b>השאלה העסקית:</b> ${esc(s.question)}</p>${s.hint ? `<p><b>רמז:</b> ${esc(s.hint)}</p>` : ''}<p><b>קוביות וכלים:</b> ${esc(s.components)}</p><p><b>איך תדעו שהצליח?</b> הריצו את המארז, בדקו את התג הירוק ואת הטבלה או הגרף, והשוו למסקנה שלכם. קובי יבדוק את התשובה בלי לחשוף את הפתרון; בקשו ממנו דרך לפתרון רק אם תרצו.</p><button class="btn" style="margin-top:auto" data-act="sandbox" data-scenario="${s.id}">תרגול התרחיש</button></article>`).join('')}</div></div>`;
  else if (page === 'profile') m.innerHTML = `<div class="page"><h1>👤 פרופיל</h1><p class="sub">ההתקדמות נשמרת בדפדפן הזה בלבד.</p>
    <div class="card"><h3>השם שלכם</h3><input id="pName" value="${esc(P.name)}" placeholder="השם שיופיע בתעודה ובליגה" style="width:100%;height:44px;border:2px solid #e5e5e5;border-radius:12px;padding:0 12px;font-family:inherit;font-size:16px"></div>
    <div class="card"><h3>הגדרות</h3><label style="display:flex;gap:10px;align-items:center;margin-bottom:12px;font-size:15px"><input type="checkbox" id="pSound" ${P.sound ? 'checked' : ''}> צלילים</label>
      <label style="display:flex;gap:10px;align-items:center;font-size:15px"><input type="checkbox" id="pUnlock" ${P.unlockAll ? 'checked' : ''}> מצב מדריך – פתיחת כל השיעורים</label></div>
    <div class="card"><h3>סטטיסטיקה</h3><p>⚡ ${P.xp} XP · 🔥 רצף ${P.streak} ימים · 📚 ${Object.keys(P.done).length}/${ALL.length} שיעורים · 💎 ${P.perfect} שיעורים מושלמים</p>${isDone('u6l1') ? '<button class="btn gold" data-act="cert">🎓 הצגת התעודה</button>' : ''}</div>
    <button class="btn red" data-act="reset">איפוס כל ההתקדמות</button></div>`;
}
function pathHtml() {
  const cur = current();
  const offs = [0, 55, 85, 55, 0, -55, -85, -55];
  let k = 0;
  return `<div class="path"><div class="card" style="max-width:760px;margin:18px auto 28px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;text-align:right"><div><h3 style="margin:0 0 6px">🧪 רוצים להתנסות בלי ציון?</h3><div style="color:#666;line-height:1.5">בארגז החול תמצאו תרחישים מודרכים וקנבס פתוח. הוא זמין גם בלי אינטרנט.</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" data-act="welcome-open">סיור היכרות</button><button class="btn" data-nav="sandbox">לארגז החול</button></div></div>${UNITS.map((u, ui) => {
    const nodes = u.lessons.map((l, li) => {
      const done = isDone(l.id), open = unlocked(l.id), isCur = cur && cur.id === l.id;
      const off = offs[k++ % offs.length];
      const style = done ? '' : isCur || (open && !done) ? `background:${u.color};box-shadow:0 7px 0 ${u.dark};color:${u.color}` : '';
      return `<div style="transform:translateX(${off}px);display:flex;flex-direction:column;align-items:center;gap:12px;margin-top:${isCur ? 36 : 0}px">
        <button class="node ${done ? 'done' : open ? '' : 'locked'} ${isCur ? 'cur' : ''}" style="${style}" data-lesson="${l.id}">${isCur ? '<span class="ring"></span><span class="start">התחילו</span>' : ''}<span style="filter:${open || done ? 'none' : 'grayscale(1)'}">${done ? '✔️' : open ? l.icon : '🔒'}</span></button>
        <div class="node-label">${l.title}</div></div>`;
    }).join('');
    const side = ui % 2 ? 'left:-150px' : 'right:-150px';
    return `<div class="unit" style="background:${u.color}"><span style="font-size:34px">${u.emoji}</span><div class="t"><small>${u.sub}</small><b>${u.title}</b></div><button class="guide" data-guide="${u.id}">📘 מדריך</button></div>
      <div class="nodes"><div class="mascot-side" style="${side};top:40px">${MASCOT(ui === UNITS.length - 1 ? 'party' : ['happy', 'think'][ui % 2], 110)}</div>${nodes}</div>`;
  }).join('')}
  <div class="certificate-banner"><div class="certificate-banner-icon">🎓</div><div class="certificate-banner-content"><h2>מגיעים לקו הסיום – ומקבלים תעודה!</h2><p>השלימו את פרויקט הגמר כדי לקבל תעודת סיום לימודית אישית, שאפשר לפתוח ולהדפיס גם בהמשך.</p>${isDone('u6l1') ? '<button class="btn gold" data-act="cert">לצפייה ולהדפסת התעודה</button>' : '<strong class="certificate-banner-note">התעודה מחכה לכם בסיום פרויקט הגמר</strong>'}</div></div></div>`;
}

/* ================= global clicks ================= */
document.addEventListener('click', e => {
  const welcome = $('#modal');
  if (welcome?.dataset.onboarding && welcome.dataset.welcomeTarget && e.target.closest(welcome.dataset.welcomeTarget)) finishWelcomeTour();
  const n = e.target.closest('[data-nav]'); if (n) return go(n.dataset.nav);
  const pop = $('.pop'); if (pop && !e.target.closest('.pop') && !e.target.closest('[data-lesson]')) pop.remove();
  const l = e.target.closest('[data-lesson]'); if (l) return lessonPop(l);
  const g = e.target.closest('[data-guide]'); if (g) return guide(UNITS.find(u => u.id === g.dataset.guide));
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act;
  if (act === 'start') { $('.pop')?.remove(); startLesson(ALL.find(x => x.id === a.dataset.id)); }
  if (act === 'welcome-open') { welcomeStep = 0; return showWelcomeTour(); }
  if (act === 'welcome-next') { welcomeStep = Math.min(welcomeStep + 1, 2); return showWelcomeTour(); }
  if (act === 'welcome-back') { welcomeStep = Math.max(welcomeStep - 1, 0); return showWelcomeTour(); }
  if (act === 'welcome-course') { return finishWelcomeTour(); }
  if (act === 'welcome-sandbox') { finishWelcomeTour(); return go('sandbox'); }
  if (act === 'sandbox') {
    const scenario = SANDBOX_SCENARIOS.find(s => s.id === a.dataset.scenario);
    window.FA_BUILDER.open('sandbox', () => { }, scenario);
  }
  if (act === 'reset') confirmBox('לאפס את כל ההתקדמות?', 'כל השיעורים, ה-XP וההישגים יימחקו.', 'כן, לאפס', () => { try { localStorage.removeItem(KEY); } catch (er) { } location.reload(); });
  if (act === 'cert') certificate();
  if (act === 'closeModal') {
    if ($('#modal')?.dataset.onboarding) return finishWelcomeTour();
    $('#modal')?.remove();
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'pSound') { P.sound = e.target.checked; save(); }
  if (e.target.id === 'pUnlock') { P.unlockAll = e.target.checked; P.unlockChosen = true; save(); toast(P.unlockAll ? 'כל השיעורים פתוחים' : 'השיעורים נפתחים לפי הסדר'); }
});
document.addEventListener('input', e => { if (e.target.id === 'pName') { P.name = e.target.value; save(); renderRail(); } });
function lessonPop(btn) {
  $('.pop')?.remove();
  const l = ALL.find(x => x.id === btn.dataset.lesson), u = l.unit, i = u.lessons.findIndex(x => x.id === l.id);
  const r = btn.getBoundingClientRect();
  const d = document.createElement('div'); d.className = 'pop';
  const open = unlocked(l.id);
  d.style.borderColor = open ? u.color : '#e5e5e5';
  d.innerHTML = open ? `<h4 style="color:${u.dark}">${l.title}</h4><p>שיעור ${i + 1} מתוך ${u.lessons.length} · ${l.items.length} פריטים${l.mission ? ' · כולל עבודה בקנבס' : ''}</p><button class="btn wide" style="background:${u.color};box-shadow:0 4px 0 ${u.dark}" data-act="start" data-id="${l.id}">${isDone(l.id) ? 'חזרה על השיעור +5 XP' : `התחילו +${l.mission ? 20 : 10} XP`}</button>`
    : `<h4>${l.title}</h4><p>סיימו את השיעורים הקודמים כדי לפתוח את השיעור הזה.</p><button class="btn wide" disabled>🔒 נעול</button>`;
  document.body.appendChild(d);
  d.style.top = (r.bottom + 14) + 'px'; d.style.left = Math.min(innerWidth - 300, Math.max(10, r.left + r.width / 2 - 145)) + 'px';
}
function modal(html, w = 560) {
  $('#modal')?.remove();
  const m = document.createElement('div'); m.id = 'modal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:70;display:grid;place-items:center;padding:20px';
  m.innerHTML = `<div style="background:#fff;border-radius:20px;max-width:${w}px;width:100%;max-height:88vh;overflow:auto;padding:26px;position:relative"><button data-act="closeModal" style="position:absolute;left:14px;top:12px;border:0;background:none;font-size:22px;color:#aaa">✕</button>${html}</div>`;
  m.addEventListener('click', e => {
    if (e.target !== m) return;
    if (m.dataset.onboarding) finishWelcomeTour();
    else m.remove();
  });
  document.body.appendChild(m);
}
function showWelcomeTour() {
  clearWelcomeSpotlight();
  const steps = [
    { title: 'מסלול הלמידה', body: 'כאן חוזרים למסלול השיעורים. אפשר ללמוד לפי הסדר, לפתוח מדריכים ולחזור לתרגולים בכל זמן.', target: '#side [data-nav="learn"]' },
    { title: 'ארגז החול', body: 'הכפתור הזה פותח תרגול חופשי עם תרחישים מודרכים. אפשר לגרור קוביות, לחבר ביניהן ולהריץ בלי ציון או לבבות.', target: '#main [data-nav="sandbox"]' },
    { title: 'מתרגלים בקנבס', body: 'כאן מתחיל תרגול הקובייה הראשונה: פותחים את השיעור, גוררים קוביות לקנבס, מחברים קלטים ומריצים. התג הירוק וטבלת התוצאות עוזרים לבדוק שהצלחתם.', target: '#main [data-lesson="u2l4"]' }
  ];
  const step = steps[welcomeStep];
  modal(`<div style="text-align:right"><div style="color:var(--teal-d);font-weight:800;margin-bottom:8px">היכרות עם FLOW · ${welcomeStep + 1} מתוך ${steps.length}</div><h2 style="margin:0 0 12px">${step.title}</h2><p style="font-size:16px;line-height:1.7;color:#555;margin:0 0 22px">${step.body}</p><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">${welcomeStep ? '<button class="btn ghost" data-act="welcome-back">חזרה</button>' : '<span></span>'}${welcomeStep < steps.length - 1 ? '<button class="btn ghost" data-act="welcome-course">דלגו למסלול</button><button class="btn" data-act="welcome-next">הבא</button>' : '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" data-act="welcome-course">התחילו במסלול</button><button class="btn" data-act="welcome-sandbox">פתחו את ארגז החול 🧪</button></div>'}</div></div>`, 600);
  const overlay = $('#modal'), panel = overlay.firstElementChild;
  overlay.dataset.onboarding = 'true';
  overlay.dataset.welcomeTarget = step.target;
  overlay.style.cssText = 'position:fixed;inset:0;background:transparent;z-index:70;padding:0;display:block;pointer-events:none';
  panel.style.cssText += ';position:fixed;left:50%;transform:translateX(-50%);width:min(600px,calc(100vw - 32px));z-index:2;pointer-events:auto';
  const spotlight = document.createElement('div');
  spotlight.id = 'welcomeSpotlight';
  spotlight.style.cssText = 'position:fixed;z-index:1;pointer-events:none;border:3px solid #fff;border-radius:14px;box-shadow:0 0 0 9999px rgba(0,0,0,.72),0 0 0 5px rgba(255,255,255,.28),0 0 22px rgba(255,255,255,.75);transition:top .18s,left .18s,width .18s,height .18s';
  overlay.appendChild(spotlight);
  const target = $(step.target);
  if (!target) throw new Error(`Welcome tour target not found: ${step.target}`);
  target.scrollIntoView({ block: 'center', inline: 'nearest' });
  welcomePositionHandler = () => {
    const r = target.getBoundingClientRect(), pad = 8;
    spotlight.style.top = `${Math.max(4, r.top - pad)}px`;
    spotlight.style.left = `${Math.max(4, r.left - pad)}px`;
    spotlight.style.width = `${Math.max(0, Math.min(innerWidth - 8, r.width + pad * 2))}px`;
    spotlight.style.height = `${Math.max(0, Math.min(innerHeight - 8, r.height + pad * 2))}px`;
    const h = panel.getBoundingClientRect().height;
    const enoughBelow = innerHeight - r.bottom >= h + 24;
    const enoughAbove = r.top >= h + 24;
    const top = enoughBelow ? r.bottom + 16 : enoughAbove ? r.top - h - 16 : r.top > innerHeight / 2 ? 12 : innerHeight - h - 12;
    panel.style.top = `${Math.max(12, Math.min(innerHeight - h - 12, top))}px`;
  };
  welcomePositionHandler();
  window.addEventListener('resize', welcomePositionHandler);
  document.addEventListener('scroll', welcomePositionHandler, true);
}
function clearWelcomeSpotlight() {
  if (!welcomePositionHandler) return;
  window.removeEventListener('resize', welcomePositionHandler);
  document.removeEventListener('scroll', welcomePositionHandler, true);
  welcomePositionHandler = null;
}
function finishWelcomeTour() {
  clearWelcomeSpotlight(); P.welcomeSeen = true; save(); $('#modal')?.remove();
}
function guide(u) {
  modal(`<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px"><span style="font-size:44px">${u.emoji}</span><div><div style="color:${u.dark};font-weight:800">${u.sub} · מדריך</div><h2 style="margin:2px 0">${u.title}</h2></div></div>
    <p style="font-size:16px;line-height:1.7">${u.guide}</p><h4 style="margin:18px 0 8px">מה בפנים</h4>
    ${u.lessons.map((l, i) => `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #eee"><span style="font-size:22px">${l.icon}</span><b style="flex:1">${i + 1}. ${l.title}</b><span>${isDone(l.id) ? '✅' : unlocked(l.id) ? '' : '🔒'}</span></div>`).join('')}
    <h4 style="margin:18px 0 8px">מושגי מפתח</h4><div style="display:flex;flex-wrap:wrap;gap:8px">${u.lessons.flatMap(l => l.items.filter(x => x.t === 'learn').map(x => `<span class="chip" style="font-size:13px;padding:6px 10px">${x.title}</span>`)).join('')}</div>`);
}

/* ================= lesson engine ================= */
let L = null;
function startLesson(lesson) {
  if (P.hearts <= 0) return outOfHearts();
  const items = lesson.items.map(x => ({ ...x }));
  L = { lesson, queue: items.slice(), total: items.length, done: 0, mistakes: 0, combo: 0, t0: Date.now(), xp: 0, answered: 0, right: 0, hist: [] };
  const el = document.createElement('div'); el.id = 'lesson'; document.body.appendChild(el);
  item = null; next();
}
function lessonFrame(inner, foot) {
  const el = $('#lesson'), u = L.lesson.unit, li = u.lessons.findIndex(x => x.id === L.lesson.id) + 1;
  el.innerHTML = `<div class="l-top"><div class="l-unit"><span style="background:${u.color}">${u.emoji} ${u.sub}</span><div><b>${u.title}</b><small>שיעור ${li}: ${L.lesson.title}</small></div></div><button class="l-x" data-l="quit" title="יציאה לדף הבית">✕</button><div class="l-prog"><i style="width:${L.done / L.total * 100}%"></i></div><span class="hearts">❤️ ${P.hearts}</span></div>
    <div class="combo ${L.combo >= 3 ? 'show' : ''}">🔥 ${L.combo} ברצף!</div>
    <div class="l-body"><div class="l-in">${inner}</div></div><div class="l-foot" id="lFoot"><div class="in">${foot}</div></div>`;
}
let item, answer, checked;
const countDone = it => { if (!it._counted) { it._counted = true; L.done++; } };
function next() {
  if (item) L.hist.push(item);
  if (!L.queue.length) return finish();
  item = L.queue.shift(); show();
}
function show() {
  answer = null; checked = false;
  const R = RENDER[item.t === 'tf' ? 'mc' : item.t];
  if (item.t === 'tf' && !item.opts) { item.opts = ['נכון ✓', 'לא נכון ✗']; item.a = item.a ? 0 : 1; }
  const kindLabel = { learn: '📘 לומדים', mc: '❓ בחרו את התשובה', tf: '⚖️ נכון או לא?', match: '🧩 התאמה', order: '🧱 סידור', hot: '👆 לחצו על המקום הנכון', sort: '🗂️ מיון', link: '🔗 חיבור', mission: '🛠️ עבודה בקנבס' }[item.t];
  const isLearn = item.t === 'learn' || item.t === 'mission';
  const back = `<button class="btn ghost" data-l="back" ${L.hist.length ? '' : 'disabled'}>→ חזור</button>`;
  lessonFrame(`${item.retry ? '<div class="q-kind" style="color:var(--orange)">🔁 טעות קודמת – נסו שוב</div>' : `<div class="q-kind">${kindLabel}</div>`}${R.html(item)}`,
    isLearn ? `${back}<span style="flex:1"></span><button class="btn green" id="lBtn" data-l="${item.t === 'mission' ? 'mission' : 'continue'}" style="min-width:170px">${item.t === 'mission' ? 'פתיחת הקנבס 🛠️' : 'המשך'}</button>`
      : `${back}<button class="btn ghost" data-l="skip">דילוג ←</button><span style="flex:1"></span><button class="btn green" id="lBtn" data-l="check" disabled style="min-width:170px">בדיקה</button>`);
  $('#lesson').onclick = null;
  R.setup && R.setup($('#lesson'), item);
}
function goBack() {
  if (!L.hist.length) return;
  if (!item._counted) L.queue.unshift(item);
  const prev = L.hist.pop();
  if (prev._counted) { prev._counted = false; L.done--; }
  if (prev._copy) { L.queue = L.queue.filter(x => x !== prev._copy); prev._copy = null; }
  item = prev; show();
}
function skip() {
  if (!item.skipped) { const copy = { ...item, skipped: true, _counted: false, _copy: null }; item._copy = copy; L.queue.push(copy); }
  else countDone(item);
  next();
}
function confirmBox(title, text, okLabel, onOk) {
  $('#modal')?.remove();
  const m = document.createElement('div'); m.id = 'modal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:200;display:grid;place-items:center;padding:20px';
  m.innerHTML = `<div style="background:#fff;border-radius:20px;max-width:400px;width:100%;padding:26px;text-align:center">${MASCOT('sad', 90)}<h2 style="margin:10px 0 6px">${title}</h2><p style="color:#666;margin:0 0 20px;line-height:1.6">${text}</p>
    <button class="btn wide" id="cbStay" style="margin-bottom:10px">להישאר</button><button class="btn ghost wide" id="cbOk" style="color:var(--red)">${okLabel}</button></div>`;
  document.body.appendChild(m);
  $('#cbStay').onclick = () => m.remove();
  $('#cbOk').onclick = () => { m.remove(); onOk(); };
  m.onclick = e => { if (e.target === m) m.remove(); };
}
window.FA_CONFIRM = confirmBox;
const ready = v => { const b = $('#lBtn'); if (b && !checked) b.disabled = !v; };
function feedback(ok, extra) {
  checked = true; L.answered++;
  const f = $('#lFoot');
  if (ok) { L.right++; L.combo++; countDone(item); sound('ok'); }
  else { L.combo = 0; L.mistakes++; P.hearts = Math.max(0, P.hearts - 1); P.lastHeart = Date.now(); save(); sound('bad'); const copy = { ...item, retry: true, _counted: false, _copy: null }; item._copy = copy; L.queue.push(copy); }
  $('.l-prog i').style.width = (L.done / L.total * 100) + '%'; $('.hearts').textContent = '❤️ ' + P.hearts;
  $('.combo').className = 'combo' + (L.combo >= 3 ? ' show' : ''); $('.combo').textContent = `🔥 ${L.combo} ברצף!`;
  const praise = ['מעולה!', 'כל הכבוד!', 'בדיוק!', 'מדויק!', 'אלופים!'][Math.floor(Math.random() * 5)];
  f.className = 'l-foot ' + (ok ? 'ok' : 'bad');
  f.innerHTML = `<div class="in"><div class="fb"><div class="ic">${ok ? '✅' : '❌'}</div><div><h4>${ok ? praise : 'לא בדיוק...'}</h4><p>${!ok && extra ? `<b>התשובה הנכונה:</b> ${extra}<br>` : ''}${item.why || ''}</p></div></div><button class="btn ${ok ? 'green' : 'red'}" id="lBtn" data-l="continue" style="min-width:170px">המשך</button></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-l]'); if (!b || !$('#lesson')) return;
  const k = b.dataset.l;
  const exit = () => { $('#lesson')?.remove(); L = null; render(); };
  if (k === 'quit') { if (L.done === 0) return exit(); return confirmBox('בטוחים שתרצו לצאת?', 'ההתקדמות בשיעור הזה תאבד, ותחזרו לדף הבית.', 'כן, לצאת', exit); }
  if (k === 'continue') { if (!checked && item.t === 'learn') countDone(item); if (P.hearts <= 0) { $('#lesson').remove(); return outOfHearts(); } return next(); }
  if (k === 'skip') return skip();
  if (k === 'back') return goBack();
  if (k === 'check') { const R = RENDER[item.t === 'tf' ? 'mc' : item.t]; const ok = R.check(item); R.mark && R.mark(item, ok); feedback(ok, ok ? '' : R.correct?.(item)); return; }
  if (k === 'mission') {
    window.FA_BUILDER.open(item.id, ok => { if (ok) { countDone(item); checked = true; sound('win'); next(); } });
  }
});
document.addEventListener('keydown', e => {
  if (!$('#lesson') || $('#builder')) return;
  if (e.key === 'Enter') { const b = $('#lBtn'); if (b && !b.disabled) b.click(); }
  if (/^[1-9]$/.test(e.key) && !checked) { const o = $$('.opts .opt')[+e.key - 1]; o?.click(); }
});
function finish() {
  const perfect = L.mistakes === 0, base = L.lesson.mission ? 20 : 10, again = isDone(L.lesson.id);
  const xp = again ? 5 : base + (perfect ? 5 : 0);
  const prevAch = ACH.filter(a => a.ok()).map(a => a.id);
  P.done[L.lesson.id] = Math.max(P.done[L.lesson.id] || 0, perfect ? 3 : 2); if (perfect) P.perfect++;
  addXp(xp); save();
  const newAch = ACH.filter(a => a.ok() && !prevAch.includes(a.id));
  const secs = Math.round((Date.now() - L.t0) / 1000), acc = L.answered ? Math.round(L.right / L.answered * 100) : 100;
  const isFinal = L.lesson.id === 'u6l1';
  $('#lesson').innerHTML = `<div class="end">${MASCOT('party', 150)}<h1>${isFinal ? 'סיימתם את הקורס! 🎓' : perfect ? 'שיעור מושלם! 💎' : 'השיעור הושלם!'}</h1>
    <div class="end-stats"><div class="es"><b>סה"כ XP</b><span>⚡ ${xp}</span></div><div class="es g"><b>${perfect ? 'מושלם' : 'דיוק'}</b><span>🎯 ${acc}%</span></div><div class="es t"><b>זמן</b><span>⏱️ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</span></div></div>
    ${newAch.map(a => `<div style="display:flex;gap:10px;align-items:center;background:#fff3c4;border-radius:14px;padding:10px 16px;margin-bottom:10px;font-weight:700"><span style="font-size:28px">${a.em}</span>הישג חדש: ${a.t}</div>`).join('')}
    <button class="btn green" style="min-width:260px;margin-top:10px" data-end="${isFinal ? 'cert' : 'home'}">${isFinal ? 'לתעודה שלי 🎓' : 'המשך'}</button></div>`;
  confetti();
  if (isFinal) setTimeout(confetti, 500);
  sound('win');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-end]'); if (!b) return;
  $('#lesson')?.remove(); L = null; render();
  if (b.dataset.end === 'cert') certificate();
});
function outOfHearts() {
  modal(`<div style="text-align:center">${MASCOT('sad', 120)}<h2>נגמרו הלבבות 💔</h2><p style="font-size:16px;color:#555">טעויות הן חלק מהלמידה! אפשר לחזור על מילון המושגים, לתרגל בארגז החול, או למלא לבבות עכשיו.</p>
    <button class="btn wide" id="refill" style="margin-bottom:10px">❤️ מילוי לבבות (מצב תרגול)</button><button class="btn ghost wide" data-act="closeModal">לא עכשיו</button></div>`, 420);
  $('#refill').onclick = () => { P.hearts = 5; save(); $('#modal').remove(); render(); toast('❤️ הלבבות מולאו'); };
}
function certificate() {
  const d = new Date().toLocaleDateString('he-IL');
  modal(`<div class="cert">${MASCOT('party', 90)}<div class="cert-kicker">FLOW אקדמי · תעודת סיום לימודית</div><h2>בונה ובונת מארזים ב-FLOW</h2><div class="cert-seal">🏆</div><p style="font-size:16px">מוענקת בזאת ל</p>
    <input id="certName" value="${esc(P.name)}" placeholder="הקלידו את שמכם"><span id="certNamePrint" class="cert-name-print">${esc(P.name || 'שם הלומד/ת')}</span>
    <p style="font-size:15px;line-height:1.7;margin-top:22px">על השלמת מסלול הלמידה והיכרות מעשית עם טבלאות ומזהים, קוביות ופרמטרים, ישויות, <b>JOIN</b>, בניית מארז והפקת תובנה. פרויקט הגמר מתרגל תעופה אזרחית, ובארגז החול אפשר להמשיך להתנסות בנתוני רווחה, אוכלוסייה, בריאות וגיאוגרפיה.</p>
    <p style="font-size:12px;color:#888">תעודת הוקרה לימודית · אינה הסמכה מקצועית</p><div class="cert-foot"><span>${d}</span><span>⚡ ${P.xp} XP</span></div>
    <div class="cert-actions"><button class="btn gold" onclick="window.print()">🖨️ הדפסת התעודה</button></div></div>`, 700);
  $('#certName').oninput = e => { P.name = e.target.value; $('#certNamePrint').textContent = e.target.value || 'שם הלומד/ת'; save(); };
  confetti();
}

/* ================= exercise renderers ================= */
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
let dragSuppress = false;
document.addEventListener('click', e => { if (dragSuppress) { e.stopPropagation(); e.preventDefault(); } }, true);
// generic pointer drag: drag a source onto a target; falls back to the existing click logic on drop
function dnd(root, srcSel, tgtSel, onDrop, onMove) {
  root.addEventListener('pointerdown', e => {
    const src = e.target.closest(srcSel);
    if (!src || !root.contains(src) || checked || src.matches('.gone,.used,.ok')) return;
    const sx = e.clientX, sy = e.clientY; let ghost = null;
    const hot = t => { $$('.drop-hot').forEach(x => x.classList.remove('drop-hot')); t && t.classList.add('drop-hot'); };
    const tgtAt = ev => { const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(tgtSel); return t && t !== src && root.contains(t) ? t : null; };
    const mv = ev => {
      if (!ghost) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 7) return;
        const r = src.getBoundingClientRect(); ghost = src.cloneNode(true);
        Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', margin: 0, pointerEvents: 'none', zIndex: 300, opacity: .95, transform: 'rotate(-2deg)', boxShadow: '0 12px 26px rgba(0,0,0,.22)' });
        ghost._dx = sx - r.left; ghost._dy = sy - r.top; document.body.appendChild(ghost); src.style.opacity = .35;
      }
      ghost.style.left = (ev.clientX - ghost._dx) + 'px'; ghost.style.top = (ev.clientY - ghost._dy) + 'px';
      hot(tgtAt(ev)); onMove && onMove(src, ev);
    };
    const up = ev => {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
      if (!ghost) return;
      ghost.remove(); src.style.opacity = ''; hot(null); onMove && onMove(null);
      const t = tgtAt(ev); if (t) onDrop(src, t);
      dragSuppress = true; setTimeout(() => dragSuppress = false, 0);
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
}
const RENDER = {
  learn: { html: it => `<div class="learn"><h2>${it.title}</h2>${it.html}${it.vis ? `<div class="vis" style="margin-top:16px">${it.vis}</div>` : ''}</div>` },
  mission: { html: it => `<div class="learn" style="text-align:center">${MASCOT('happy', 110)}<h2>${it.id === 'final' ? 'פרויקט הגמר מחכה לכם' : 'זמן לתרגל בקנבס'}</h2><p>נפתח קנבס זהה ל-FLOW. <b>קובי, העוזר האישי</b>, מחכה לכם בפינה השמאלית התחתונה: הוא מראה את הצעד הבא, נותן רמזים – ואפשר לכתוב לו כל שאלה.</p><div class="tip" style="text-align:right">💡 תקועים? לחצו על "👀 הראה לי" והאלמנט הבא יהבהב.</div></div>` },
  mc: {
    html: it => `<div class="q-title">${it.q}</div>${it.vis ? `<div class="vis">${it.vis}</div>` : ''}<div class="opts ${it.opts.length === 2 ? 'two' : ''}">${it.opts.map((o, i) => `<button class="opt" data-o="${i}"><span class="k">${i + 1}</span><span>${o}</span></button>`).join('')}</div>`,
    setup: el => $$('.opt', el).forEach(o => o.onclick = () => { if (checked) return; $$('.opt', el).forEach(x => x.classList.remove('sel')); o.classList.add('sel'); answer = +o.dataset.o; ready(true); sound('pop'); }),
    check: it => answer === it.a,
    mark: (it, ok) => { $$('.opt').forEach((o, i) => { if (i === it.a) o.classList.add('right'); else if (i === answer && !ok) o.classList.add('wrong'); }); },
    correct: it => it.opts[it.a]
  },
  hot: {
    html: it => `<div class="q-title">${it.q}</div><div class="vis">${it.vis}</div>`,
    setup: el => $$('[data-h]', el).forEach(h => h.onclick = ev => { ev.stopPropagation(); if (checked) return; $$('.hsel', el).forEach(x => x.classList.remove('hsel')); answer = h.dataset.h; $$(`[data-h="${answer}"]`, el).forEach(x => x.classList.add('hsel')); ready(true); sound('pop'); }),
    check: it => answer === it.a,
    mark: (it, ok) => { $$('.hsel').forEach(x => x.classList.remove('hsel')); $$(`[data-h="${it.a}"]`).forEach(x => x.classList.add('hok')); if (!ok) $$(`[data-h="${answer}"]`).forEach(x => x.classList.add('hbad')); },
    correct: () => 'סימנו לכם בירוק'
  },
  match: {
    html: it => { const L = shuffle(it.pairs.map((p, i) => [p[0], i])), R = shuffle(it.pairs.map((p, i) => [p[1], i])); return `<div class="q-title">${it.q}</div>${it.vis ? `<div class="vis">${it.vis}</div>` : ''}<p class="dhint">✋ גררו פריט מימין אל ההתאמה שלו משמאל – או לחצו על שניהם</p><div class="match"><div class="col">${L.map(([t, i]) => `<button class="opt" data-m="a" data-i="${i}">${t}</button>`).join('')}</div><div class="col">${R.map(([t, i]) => `<button class="opt" data-m="b" data-i="${i}">${t}</button>`).join('')}</div></div>`; },
    setup: (el, it) => {
      let sel = null, left = it.pairs.length;
      $$('[data-m]', el).forEach(o => o.onclick = () => {
        if (checked || o.classList.contains('gone')) return;
        if (!sel || sel.dataset.m === o.dataset.m) { $$('[data-m].sel', el).forEach(x => x.classList.remove('sel')); sel = o; o.classList.add('sel'); sound('pop'); return; }
        if (sel.dataset.i === o.dataset.i) { [sel, o].forEach(x => { x.classList.remove('sel'); x.classList.add('right'); setTimeout(() => x.classList.add('gone'), 350); }); sound('tick'); left--; sel = null; if (!left) setTimeout(() => feedback(true), 400); }
        else { [sel, o].forEach(x => { x.classList.remove('sel'); x.classList.add('wrong', 'shake'); setTimeout(() => x.classList.remove('wrong', 'shake'), 450); }); sound('bad'); sel = null; }
      });
      dnd($('.l-in', el), '[data-m]', '[data-m]', (a, b) => { if (a.dataset.m === b.dataset.m) return; $$('[data-m].sel', el).forEach(x => x.classList.remove('sel')); sel = null; a.click(); b.click(); });
    },
    check: () => true
  },
  order: {
    html: it => `<div class="q-title">${it.q}</div>${it.vis ? `<div class="vis">${it.vis}</div>` : ''}<p class="dhint">${it.extra?.length ? '💡 <b>שימו לב: לא חייבים להשתמש בכל המילים</b> – חלק מהן מיותרות. ' : ''}✋ גררו או לחצו על המילים לפי הסדר הנכון (מימין לשמאל).</p><div class="answer-line chips" id="oLine"></div><div class="chips" id="oBank">${shuffle([...it.words, ...(it.extra || [])]).map((w, i) => `<button class="chip" data-w="${esc(w)}" data-k="${i}">${w}</button>`).join('')}</div>`,
    setup: (el, it) => {
      const line = $('#oLine', el), bank = $('#oBank', el);
      bank.onclick = e => { const c = e.target.closest('.chip'); if (!c || checked || c.classList.contains('used')) return; c.classList.add('used'); const n = document.createElement('button'); n.className = 'chip'; n.textContent = c.dataset.w; n.dataset.k = c.dataset.k; line.appendChild(n); sound('pop'); upd(); };
      line.onclick = e => { const c = e.target.closest('.chip'); if (!c || checked) return; $(`#oBank [data-k="${c.dataset.k}"]`).classList.remove('used'); c.remove(); upd(); };
      const upd = () => { answer = $$('.chip', line).map(c => c.textContent); ready(answer.length > 0); };
      dnd($('.l-in', el), '#oBank .chip', '#oLine', c => c.click());
      dnd($('.l-in', el), '#oLine .chip', '#oBank', c => c.click());
    },
    check: it => JSON.stringify(answer) === JSON.stringify(it.words),
    correct: it => it.words.join(' ← ')
  },
  sort: {
    html: it => `<div class="q-title">${it.q}</div>${it.vis ? `<div class="vis">${it.vis}</div>` : ''}<div class="chips" id="sBank">${shuffle(it.items.map((x, i) => [x[0], i])).map(([t, i]) => `<button class="chip" data-s="${i}">${t}</button>`).join('')}</div>
      <div class="buckets" style="grid-template-columns:repeat(${it.buckets.length},1fr)">${it.buckets.map((b, i) => `<div class="bucket" data-b="${i}"><h5>${b.icon} ${b.name}</h5><div class="chips"></div></div>`).join('')}</div>
      <p class="dhint" style="margin-top:10px">✋ גררו כל פריט אל הקבוצה שלו – או לחצו על פריט ואז על הקבוצה. לחיצה על פריט בתוך קבוצה מחזירה אותו.</p>`,
    setup: (el, it) => {
      let sel = null; answer = {};
      el.onclick = e => {
        if (checked) return;
        const c = e.target.closest('[data-s]');
        if (c && c.closest('.bucket')) { delete answer[c.dataset.s]; $('#sBank').appendChild(c); c.classList.remove('sel'); upd(); return; }
        if (c) { $$('[data-s]', el).forEach(x => x.style.borderColor = ''); sel = c; c.style.borderColor = '#1cb0f6'; sound('pop'); return; }
        const b = e.target.closest('[data-b]');
        if (b && sel) { $('.chips', b).appendChild(sel); sel.style.borderColor = ''; answer[sel.dataset.s] = +b.dataset.b; sel = null; sound('tick'); upd(); }
      };
      const upd = () => ready(Object.keys(answer).length === it.items.length);
      dnd($('.l-in', el), '[data-s]', '[data-b], #sBank', (c, t) => {
        if (c.closest('.bucket')) c.click();
        if (t.id === 'sBank') return;
        sel = null; c.click(); t.click();
      });
    },
    check: it => it.items.every((x, i) => answer[i] === x[1]),
    mark: (it) => $$('[data-s]').forEach(c => { const ok = it.items[c.dataset.s][1] === answer[c.dataset.s]; c.style.borderColor = ok ? 'var(--green)' : 'var(--red)'; c.style.background = ok ? 'var(--green-l)' : 'var(--red-l)'; }),
    correct: it => it.buckets.map((b, bi) => `${b.name}: ${it.items.filter(x => x[1] === bi).map(x => x[0]).join(', ')}`).join(' | ')
  },
  link: {
    html: it => `<div class="q-title">${it.q}</div><div class="link-wrap" id="lkWrap"><svg class="lines" id="lkSvg"></svg>
      <div class="link-col a"><h5>${it.aTitle}</h5>${it.a.map((x, i) => `<button class="li" data-la="${i}">${x.html}<span class="dot"></span></button>`).join('')}</div>
      <div class="link-col b"><h5>${it.bTitle}</h5>${it.b.map((x, i) => `<button class="li" data-lb="${i}">${x.html}<span class="dot"></span></button>`).join('')}</div></div>
      <p class="dhint" style="margin-top:14px">✋ גררו קו מפריט מימין אל הפריט המתאים לו משמאל – או לחצו על שניהם.</p>`,
    setup: (el, it) => {
      let sel = null, links = [], need = it.a.filter(a => it.b.some(b => b.id === a.id)).length;
      const draw = () => { const w = $('#lkWrap').getBoundingClientRect(); $('#lkSvg').innerHTML = links.map(([ai, bi]) => { const a = $(`[data-la="${ai}"] .dot`).getBoundingClientRect(), b = $(`[data-lb="${bi}"] .dot`).getBoundingClientRect(); return `<line x1="${a.left + 6 - w.left}" y1="${a.top + 6 - w.top}" x2="${b.left + 6 - w.left}" y2="${b.top + 6 - w.top}" stroke="#58cc02" stroke-width="3" stroke-linecap="round"/>`; }).join(''); };
      el.onclick = e => {
        if (checked) return;
        const a = e.target.closest('[data-la]'), b = e.target.closest('[data-lb]');
        if (a && !a.classList.contains('ok')) { $$('[data-la]', el).forEach(x => x.classList.remove('sel')); sel = a; a.classList.add('sel'); sound('pop'); }
        if (b && sel && !b.classList.contains('ok')) {
          const ai = +sel.dataset.la, bi = +b.dataset.lb;
          if (it.a[ai].id === it.b[bi].id) { sel.classList.remove('sel'); sel.classList.add('ok'); b.classList.add('ok'); links.push([ai, bi]); draw(); sound('tick'); sel = null; if (links.length === need) setTimeout(() => feedback(true), 450); }
          else { b.classList.add('bad'); sound('bad'); setTimeout(() => b.classList.remove('bad'), 450); }
        }
      };
      addEventListener('resize', draw);
      dnd($('.l-in', el), '[data-la]', '[data-lb]', (a, b) => { $$('[data-la]', el).forEach(x => x.classList.remove('sel')); sel = null; a.click(); b.click(); },
        (a, ev) => { draw(); if (!a) return; const w = $('#lkWrap').getBoundingClientRect(), d = $('.dot', a).getBoundingClientRect(); $('#lkSvg').insertAdjacentHTML('beforeend', `<line x1="${d.left + 6 - w.left}" y1="${d.top + 6 - w.top}" x2="${ev.clientX - w.left}" y2="${ev.clientY - w.top}" stroke="#1cb0f6" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>`); });
    },
    check: () => true
  }
};

render();
if (!P.welcomeSeen) showWelcomeTour();
})();
