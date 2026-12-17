/* FLOW אקדמי – קנבס זהה ל-FLOW + העוזר האישי קובי + פרויקט הגמר */
(function () {
'use strict';
const WALL_URL = 'http://localhost:5173/';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const { OLIM, WELFARE, CITIES, HOSPITALS, CIVIL_INCIDENTS, CIVIL_STATIONS } = window.FA_DATA;
const FL = window.FA_FLIGHTS;
const { MASCOT } = window.FA_UI;
const fx = k => window.FA_FX?.sound(k);

/* ================= icons ================= */
const IC = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="#3a8fd9" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  clockO: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 5v14l10-7z"/><rect x="16" y="5" width="3" height="14" rx="1"/></svg>',
  restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4h4"/><path d="M10.5 9v6l4.5-3z" fill="currentColor" stroke="none"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z" fill="#f04e23"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg>',
  person: '<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4" fill="#7a4523"/><path d="M4 21c0-5 3.6-8 8-8s8 3 8 8z" fill="#7a4523"/></svg>',
  personBig: '<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.2" fill="#f2a33a"/><path d="M3.5 22c0-5.5 3.8-8.5 8.5-8.5s8.5 3 8.5 8.5z" fill="#9aa3b2"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M6 2h9l4 4v16H6z" fill="#5b9be6"/><path d="M15 2v4h4" fill="#a9cbf5"/><path d="M8.5 11h7M8.5 14h7M8.5 17h5" stroke="#d9e8fb" stroke-width="1.3"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="8" cy="12" r="4.5" fill="none" stroke="#e5a400" stroke-width="2.4"/><path d="M12.5 12H21M18 12v3M21 12v2.5" stroke="#e5a400" stroke-width="2.4" stroke-linecap="round"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7" fill="none" stroke="#7a4523" stroke-width="2"/><path d="M5 10h14v11H5z" fill="#c9d3c1"/><path d="M9 21v-6h6v6" fill="#7a4523"/></svg>',
  plane: '<svg viewBox="0 0 24 24"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z" fill="#5fd0d6"/></svg>',
  planeW: '<svg viewBox="0 0 24 24"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z" fill="#fff"/></svg>',
  route: '<svg viewBox="0 0 24 24" fill="none"><circle cx="5" cy="18" r="2.6" fill="#ffc800"/><circle cx="19" cy="6" r="2.6" fill="#58cc02"/><path d="M7 17c6-1 2-9 10-10" stroke="#fff" stroke-width="2" stroke-dasharray="3 2.5"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v12H9l-5 4z"/><path d="M8 9h8M8 13h5"/></svg>',
  flag: '<svg viewBox="0 0 30 22"><rect x=".5" y=".5" width="29" height="21" fill="#fff" stroke="#ccd"/><rect x="1" y="3" width="28" height="2.6" fill="#1f5fd6"/><rect x="1" y="16.4" width="28" height="2.6" fill="#1f5fd6"/><path d="m15 7 3.3 5.8h-6.6zM15 14.8l-3.3-5.8h6.6z" fill="none" stroke="#1f5fd6" stroke-width="1"/></svg>',
  merge: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="8" fill="#5fd0d6"/><rect x="13" y="12" width="8" height="8" fill="#c59bff"/><path d="M11 8h4v4" fill="none" stroke="#fff" stroke-width="2"/></svg>',
  compare: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><rect x="3" y="5" width="7" height="14" rx="1.5" fill="#5fd0d6" stroke="none"/><rect x="14" y="5" width="7" height="14" rx="1.5" fill="#c59bff" stroke="none"/><path d="M10.5 9.5h3M10.5 14.5h3M13 8l-4 8"/></svg>',
  docGen: '<svg viewBox="0 0 24 24"><path d="M6 2h9l4 4v16H6z" fill="#fff"/><path d="M15 2v4h4" fill="#ffc800"/><path d="M8.5 10h7M8.5 13h7M8.5 16h4" stroke="#7a4a00" stroke-width="1.5"/><circle cx="17" cy="18" r="4" fill="#58cc02"/><path d="m15.3 18 1.2 1.2 2.3-2.4" stroke="#fff" stroke-width="1.4" fill="none"/></svg>',
  textE: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3" fill="#5b9be6"/><path d="M8 9h8M12 9v8" stroke="#fff" stroke-width="2"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  folder: '<svg viewBox="0 0 24 24"><path d="M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="#3fb8c0"/><path d="M2 9h20v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="#5fd0d6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><rect x="4" y="12" width="3.5" height="8" fill="currentColor"/><rect x="10" y="7" width="3.5" height="13" fill="currentColor"/><rect x="16" y="10" width="3.5" height="10" fill="currentColor"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>',
  cubePlus: '<svg viewBox="0 0 32 28"><path d="m8 9 6-3 6 3-6 3z" fill="#7fe0e6"/><path d="M8 9v7l6 3v-7z" fill="#3fb8c0"/><path d="M20 9v7l-6 3v-7z" fill="#2a8f97"/><path d="m2 17 5-2.5 5 2.5-5 2.5z" fill="#7fe0e6"/><path d="M2 17v6l5 2.5v-6z" fill="#3fb8c0"/><path d="M12 17v6l-5 2.5v-6z" fill="#2a8f97"/><path d="M25 9v10M20 14h10" stroke="#fff" stroke-width="2.6"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="10" height="10" rx="1"/></svg>',
  code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.5"/><path d="m9.5 9-3 3 3 3M14.5 9l3 3-3 3"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  chevD: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg>',
  chevU: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 15 6-6 6 6"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2s0-2.5 1.5-2.5H18a3 3 0 0 0 3-3C21 7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/></svg>'
};
const ic = (n, s = 16) => `<svg class="i" style="width:${s}px;height:${s}px" ${(IC[n] || IC.doc).slice(5)}`;

/* ================= data definitions ================= */
const LABEL = { fid: 'מזהה טיסה', flight: 'מספר טיסה', airline: 'חברת תעופה', origin: 'שדה מוצא', planned: 'יעד מתוכנן', sched: 'זמן נחיתה מתוכנן', aircraft: 'מטוס (רישום)', actual: 'שדה נחיתה בפועל', landed: 'זמן נחיתה בפועל', ldate: 'תאריך', id: 'תעודת זהות', name: 'שם', country: 'ארץ מוצא', status: 'סטטוס הגירה', wstatus: 'סטטוס אישי', city: 'עיר מגורים', district: 'מחוז', type: 'סוג יישוב', polygon: 'פוליגון / אזור', hospitalId: 'מזהה מוסד', hospital: 'שם בית חולים', careType: 'סוג שירות', beds: 'מספר מיטות', incidentId: 'מזהה אירוע', incidentType: 'סוג אירוע', area: 'אזור', severity: 'רמת טיפול', reportedAt: 'מועד דיווח', stationId: 'מזהה תחנה', station: 'תחנת כיבוי והצלה', availableTeams: 'צוותים זמינים', count: 'מספר רשומות', value: 'ערך' };
const FICON = { fid: 'key', flight: 'plane', airline: 'doc', origin: 'pin', planned: 'pin', actual: 'pin', sched: 'clock', landed: 'clock', ldate: 'clock', aircraft: 'doc', id: 'person', name: 'doc', country: 'doc', status: 'doc', wstatus: 'doc', city: 'home', district: 'pin', type: 'doc', polygon: 'pin', hospitalId: 'key', hospital: 'doc', careType: 'doc', beds: 'chart', incidentId: 'key', incidentType: 'home', area: 'pin', severity: 'doc', reportedAt: 'clock', stationId: 'key', station: 'home', availableTeams: 'chart', count: 'chart', value: 'doc' };
const fieldLabel = key => typeof key !== 'string' ? '' : key.endsWith('__c2') ? `${LABEL[key.slice(0, -4)] || key.slice(0, -4)} (קובייה 2)` : LABEL[key] || key;
const fld = k => ({ key: k, label: fieldLabel(k), icon: FICON[k] || 'doc' });
const strip = rows => rows.map(r => { const o = {}; for (const k in r) if (k[0] !== '_') o[k] = r[k]; return o; });
const uniq = (rows, k) => [...new Set(rows.map(r => r[k]))].sort((a, b) => String(a).localeCompare(String(b), 'he'));
const LAND = strip(FL.landed), ROUTE = strip(FL.planned);
const CITY_POLYGONS = ['צפון', 'מרכז', 'דרום', 'רמת הגולן'];
const cityPolygonLabel = value => value === 'צפון' ? 'צפון (כולל רמת הגולן)' : value === 'רמת הגולן' ? 'רמת הגולן (תת־אזור בצפון)' : value;

const DEFS = {
  landings: { kind: 'cube', name: 'נחיתות בפועל - מכ"מ אזרחי', icon: 'plane', folder: 'רשות שדות התעופה', rows: () => LAND,
    desc: 'כל הנחיתות שנקלטו במכ"ם האזרחי (ADS-B) במרץ 2026: איזו טיסה, איזה מטוס, איפה ומתי נחתה בפועל.',
    ownerName: 'צוות נתוני תעופה', ownerPhone: '050-000-0001', guide: 'סננו לפי תאריך או שדה נחיתה בפועל. חברו למאגר נתיבי טיסות לפי מזהה טיסה כדי להשוות בין היעד המתוכנן ליעד בפועל.',
    inputs: ['fid', 'flight', 'ldate', 'actual'], outputs: ['fid', 'flight', 'aircraft', 'actual', 'landed', 'ldate'],
    opts: { ldate: uniq(LAND, 'ldate'), actual: uniq(LAND, 'actual') }, sections: [['פרטי טיסה', ['fid', 'flight']], ['פרמטרים נוספים', ['ldate', 'actual']]] },
  routes: { kind: 'cube', name: 'נתיבי טיסות', icon: 'route', folder: 'רשות שדות התעופה', rows: () => ROUTE, gated: true,
    desc: 'קוביית דוגמה מקומית לתרגול: מספר טיסה, חברה, שדה מוצא, יעד מתוכנן וזמן נחיתה מתוכנן.',
    ownerName: 'צוות נתוני תעופה', ownerPhone: '050-000-0001', guide: 'סננו לפי חברת תעופה, שדה מוצא או יעד מתוכנן. חברו לנחיתות בפועל לפי מזהה טיסה כדי לבדוק אם היעד שהוזן תואם ליעד הנחיתה.',
    inputs: ['fid', 'flight', 'airline', 'origin', 'planned'], outputs: ['fid', 'flight', 'airline', 'origin', 'planned', 'sched'],
    opts: { airline: uniq(ROUTE, 'airline'), origin: uniq(ROUTE, 'origin'), planned: uniq(ROUTE, 'planned') }, sections: [['פרטי טיסה', ['fid', 'flight', 'airline']], ['מסלול', ['origin', 'planned']]] },
  welfare: { kind: 'cube', name: 'מצב אישי - משרד הרווחה', icon: 'personBig', folder: 'משרד הרווחה', rows: () => WELFARE.rows,
    desc: 'מצב אישי וסטטוס של אזרחים המוכרים במשרד הרווחה.', inputs: ['id', 'wstatus', 'city'], outputs: ['id', 'wstatus', 'city'],
    ownerName: 'צוות תרגול רווחה', ownerPhone: '050-000-0002', guide: 'סננו לפי סטטוס אישי או עיר מגורים. בחיבור למאגר אחר, העדיפו מזהה ייחודי כמו תעודת זהות על פני עיר, שעלולה להתאים לרשומות רבות.',
    opts: { wstatus: uniq(WELFARE.rows, 'wstatus'), city: uniq(WELFARE.rows, 'city') }, sections: [['פרטים אישיים', ['id', 'city']], ['פרטים נוספים', ['wstatus']]] },
  olim: { kind: 'cube', name: 'נתונים אישיים - משרד העלייה', icon: 'flag', folder: 'משרד העלייה והקליטה', rows: () => OLIM.rows,
    desc: 'פרטים אישיים של עולים מתוך מאגרי משרד העלייה והקליטה.', inputs: ['id', 'status', 'country'], outputs: ['id', 'name', 'country', 'status', 'city'],
    ownerName: 'צוות תרגול עלייה וקליטה', ownerPhone: '050-000-0003', guide: 'סננו לפי ארץ מוצא או סטטוס. הפלט כולל גם עיר מגורים, וניתן לחבר אותו למאגר ערים לפי עיר כדי להוסיף מחוז וסוג יישוב.',
    opts: { status: uniq(OLIM.rows, 'status'), country: uniq(OLIM.rows, 'country') }, sections: [['פרטים אישיים', ['id', 'country']], ['פרטי מערכת', ['status']]] },
  cities: { kind: 'cube', name: 'ערים בישראל', icon: 'pin', folder: 'שכבות מידע', rows: () => CITIES.rows,
    desc: 'שכבת יישובים מקומית לתרגול חיבורים וסינון לפי מחוז, סוג יישוב ופוליגון גיאוגרפי.',
    ownerName: 'צוות שכבות מידע', ownerPhone: '050-000-0004', guide: 'בחרו יישוב, מחוז או סוג יישוב לסינון. אפשר לחבר ישות "אזור גיאוגרפי (פוליגון)" לקלט הפוליגון, או לחבר למאגר אחר לפי עיר.',
    inputs: ['city', 'district', 'type', 'polygon'], outputs: ['city', 'district', 'type'],
    opts: { city: uniq(CITIES.rows, 'city'), district: uniq(CITIES.rows, 'district'), type: uniq(CITIES.rows, 'type'), polygon: CITY_POLYGONS },
    sections: [['פרטי יישוב', ['city', 'district', 'type']], ['אזור גיאוגרפי', ['polygon']]] },
  hospitals: { kind: 'cube', name: 'בתי חולים בישראל', icon: 'home', folder: 'בתי חולים', rows: () => HOSPITALS.rows,
    desc: 'מאגר תרגול מקומי עם נתונים מדומים על בתי חולים. אין בו מידע על מטופלים.',
    ownerName: 'צוות תרגול בריאות', ownerPhone: '050-000-0005', guide: 'סננו לפי עיר או סוג שירות והשוו בין מוסדות באמצעות מזהה מוסד. מספר המיטות זמין בפלט ואפשר להשתמש בו להצגה בטבלה או בגרף.',
    inputs: ['hospitalId', 'city', 'careType', 'beds'], outputs: ['hospitalId', 'hospital', 'city', 'careType', 'beds'],
    opts: { hospitalId: uniq(HOSPITALS.rows, 'hospitalId'), city: uniq(HOSPITALS.rows, 'city'), careType: uniq(HOSPITALS.rows, 'careType') },
    sections: [['פרטי מוסד', ['hospitalId', 'city']], ['פרטים נוספים', ['careType', 'beds']]] },
  civilIncidents: { kind: 'cube', name: 'אירועי חירום אזרחיים - דוגמה', icon: 'home', folder: 'חירום אזרחי (דוגמה)', rows: () => CIVIL_INCIDENTS.rows,
    desc: 'אירועי חירום אזרחיים מומצאים לתרגול. אין כאן מיקומים מדויקים או נתונים מבצעיים אמיתיים.',
    ownerName: 'צוות תרגול אזרחי', ownerPhone: '050-000-0006', guide: 'סננו אירועים לפי הפוליגון הגיאוגרפי. רמת הגולן היא תת־אזור בצפון; שדה "אזור" מציג את האזור הרחב, ושדה "פוליגון / אזור" מציג את תת־האזור. הנתונים מומצאים ומיועדים לתרגול בלבד.',
    inputs: ['incidentType', 'area', 'polygon', 'severity'], outputs: ['incidentId', 'incidentType', 'area', 'polygon', 'severity', 'reportedAt'],
    opts: { incidentType: uniq(CIVIL_INCIDENTS.rows, 'incidentType'), area: uniq(CIVIL_INCIDENTS.rows, 'area'), polygon: CITY_POLYGONS, severity: uniq(CIVIL_INCIDENTS.rows, 'severity') },
    sections: [['פרטי אירוע', ['incidentId', 'incidentType', 'severity']], ['אזור', ['area', 'polygon']]] },
  civilStations: { kind: 'cube', name: 'תחנות כיבוי והצלה - דוגמה', icon: 'home', folder: 'חירום אזרחי (דוגמה)', rows: () => CIVIL_STATIONS.rows,
    desc: 'סיכום אזורי מומצא של תחנות וצוותים זמינים לצורכי תרגול בלבד; אין בו מיקומי צוותים אמיתיים.',
    ownerName: 'צוות תרגול אזרחי', ownerPhone: '050-000-0006', guide: 'הנתונים מסוכמים לפי אזור בלבד. חברו למאגר האירועים לפי שדה "אזור".',
    inputs: ['stationId', 'area'], outputs: ['stationId', 'station', 'area', 'availableTeams'],
    opts: { stationId: uniq(CIVIL_STATIONS.rows, 'stationId'), area: uniq(CIVIL_STATIONS.rows, 'area') },
    sections: [['תחנה ואזור', ['stationId', 'area']], ['משאבים לדוגמה', ['availableTeams']]] },
  join: { kind: 'tool', name: 'מיזוג תוצאות - JOIN', icon: 'merge', desc: 'משווה בין שדה שנבחר בקובייה 1 לשדה שנבחר בקובייה 2. אפשר לבחור INNER, LEFT, RIGHT או FULL OUTER JOIN; ברירת המחדל היא INNER.', ins: [['c1', 'קובייה 1'], ['c2', 'קובייה 2']] },
  union: { kind: 'tool', name: 'איחוד תוצאות - UNION', icon: 'merge', desc: 'מאחד שתי רשימות בעלות מבנה דומה ומסיר רשומות זהות.', ins: [['c1', 'קובייה 1'], ['c2', 'קובייה 2']] },
  group: { kind: 'tool', name: 'סינון וקיבוץ נתונים', icon: 'chart', desc: 'מקבץ רשומות לפי שדה נבחר ומציג את מספר הרשומות בכל קבוצה.', ins: [['src', 'מקור נתונים']] },
  compare: { kind: 'tool', name: 'השוואת שדות', icon: 'compare', desc: 'משווה בין שני שדות באותה שורה ומשאיר רק את השורות שעומדות בתנאי (שווה / שונה).', ins: [['src', 'מקור נתונים']] },
  mail: { kind: 'follow', name: 'הפצה למייל', icon: 'mail', desc: 'הדמיית הפצת תוצאות למייל.', successMessage: 'התוצאות נשלחו למייל בהצלחה', recipientPlaceholder: 'למשל צוות.תעופה@local', ins: [['src', 'מקור נתונים']] },
  chat: { kind: 'follow', name: 'הפצה לצ׳אט המבצעי', icon: 'chat', desc: 'הדמיית הפצת תוצאות לצ׳אט המבצעי.', successMessage: 'ההודעה נשלחה לצ׳אט המבצעי בהצלחה', recipientPlaceholder: 'למשל צוות תפעול', ins: [['src', 'מקור נתונים']] },
  cargo: { kind: 'follow', name: 'הפצה לקארגו', icon: 'cube', desc: 'הדמיית הפצת תוצאות לקובץ ולגיליון שנבחרו בקארגו.', successMessage: 'התוצאות נשלחו לקארגו בהצלחה', sheets: [['Sheet1', 'Sheet1'], ['נתונים', 'נתונים'], ['סיכום', 'סיכום']], ins: [['src', 'מקור נתונים']] },
  zan: { kind: 'follow', name: 'הפצה לזן', icon: 'docGen', desc: 'הדמיית בחירת קובץ יעד במערכת זן והפצת התוצאות אליו.', successMessage: 'התוצאות נשלחו לזן בהצלחה', zenFiles: [['daily-report.xlsx', 'דוח יומי (דוגמה)'], ['flight-ops.xlsx', 'נתוני טיסות (דוגמה)'], ['ops-summary.xlsx', 'סיכום תפעולי (דוגמה)']], ins: [['src', 'מקור נתונים']] },
  doc: { kind: 'follow', name: 'הפקת מסמך', icon: 'docGen', desc: 'טיפול המשך: לוקחת את התוצאות ומפיקה מהן מסמך מסודר – רקע, ממצאים, גרף, פירוט והמלצות.', ins: [['src', 'מקור נתונים']] },
  text: { kind: 'ent', name: 'טקסט', icon: 'textE', desc: 'ישות: ערך טקסט שמזינים ומחברים לשדה קלט.' },
  time: { kind: 'ent', name: 'טווח זמנים', icon: 'clockO', desc: 'ישות: תאריך או טווח תאריכים.' },
  geo: { kind: 'ent', name: 'אזור גיאוגרפי (פוליגון)', icon: 'pin', desc: 'ישות: אזור לבחירה שמתחבר לשדה הפוליגון בקוביית ערים בישראל.', values: CITY_POLYGONS }
};

/* ================= missions ================= */
const MISSIONS = {
  first: {
    title: 'תרגול: הקובייה הראשונה', pkg: 'תרגול - רווחה חיפה', question: 'כמה אנשים <b>המוכרים לרווחה</b> גרים <b>בחיפה</b>?',
    intro: 'היי! 👋 אני קובי, העוזר האישי שלכם בקנבס. זה בדיוק אותו קנבס כמו ב-FLOW. אני אלווה אתכם צעד אחרי צעד – ותמיד אפשר לשאול אותי שאלות כאן למטה.',
    steps: [
      { t: 'הוסיפו את "מצב אישי - משרד הרווחה" מהקטלוג לקנבס', hint: 'פתחו <b>קטלוג הקוביות</b> ← מאגרים ← משרד הרווחה. לחצו על הקובייה כדי להוסיף אותה, או גררו אותה לאזור פנוי בקנבס.', target: () => catTarget('welfare'), ok: s => !!has(s, 'welfare') },
      { t: 'הוסיפו ישות "טקסט" מהקטלוג לקנבס', hint: 'עברו בקטלוג ל"ישויות". לחצו על "טקסט" כדי להוסיף אותה, או גררו אותה לאזור פנוי בקנבס. נשתמש בערך שלה כמסנן לעיר.', target: () => catTarget('text'), ok: s => !!has(s, 'text') },
      { t: 'פתחו את פרמטרי ישות הטקסט והזינו "חיפה"', hint: 'לחצו פעמיים על ישות הטקסט, הזינו <b>חיפה</b> בשדה הערך ולחצו מחוץ לשדה.', target: () => $('[data-pf=value]'), auto: () => { const n = has(S, 'text'); if (n) select(n.id, true); }, ok: s => has(s, 'text')?.params.value === 'חיפה' },
      { t: 'חברו את ישות הטקסט לקלט "עיר מגורים"', hint: 'גררו קו מפלט ישות הטקסט אל קלט "עיר מגורים" בקוביית הרווחה. כך הערך עובר לקובייה ומסנן את התוצאות. כאן חיפה נבחרה מראש, ולכן ארבע הרשומות הן ארבעה אנשים מחיפה – לא ארבע ערים שונות.', target: () => $('.fn[data-k=welfare] .fport[data-p=city][data-d=in]'), ok: () => S.edges.some(e => e.fp === 'value' && e.tp === 'city' && node(e.f)?.def === 'text' && node(e.t)?.def === 'welfare') },
      { t: 'הריצו את המארז ▶', hint: 'לחצו על כפתור ה-▶ הגדול באמצע הסרגל העליון. התג הירוק על הקובייה יראה כמה רשומות חזרו.', target: () => $('[data-u=play]'), ok: s => ranOk(has(s, 'welfare')) },
      { t: 'פתחו את מסך התוצאות של הקובייה', hint: 'לחצו על הקובייה בקנבס כדי לבחור אותה, ואז על <b>מסך התוצאות</b> בצד שמאל – או על הלשונית <b>"כלל תוצאות הקובייה"</b> בתחתית המסך.', target: () => { const n = has(S, 'welfare'); if (n && S.sel !== n.id) select(n.id); return $('[data-u=results]'); }, auto: () => { const n = has(S, 'welfare'); if (n) { S.sel = n.id; openResults(n.id); } }, ok: s => s.results && node(s.results)?.def === 'welfare' }
    ],
    quiz: [{ q: 'אז כמה אנשים המוכרים לרווחה גרים בחיפה?', opts: ['2', '4', '8'], a: 1 }],
    value: 'יפה מאוד! 🎉 בניתם קובייה, סיננתם והרצתם – בלי שורת קוד אחת. מצאתם ש-<b>4 אנשים</b> המוכרים לרווחה גרים בחיפה.'
  },
  final: {
    title: 'חובה: פרויקט גמר – הסטות טיסה', pkg: 'זיהוי הסטות טיסה - מרץ 2026',
    question: '✈️ <b>זהו את כל הטיסות שנחתו ביעד שונה מהיעד שאליו הן תוכננו להגיע</b> (מרץ 2026) – והפיקו דוח למנהלת התפעול.',
    intro: 'ברוכים הבאים לפרויקט הגמר! 🏆 ננתח נתוני תעופה אזרחית של חודש שלם. אותם כלים מתאימים גם לנתוני בריאות, רווחה ושירותים ציבוריים. אני כאן לכל שאלה – פשוט כתבו לי.',
    steps: [
      { t: 'הוסיפו את הקובייה "נחיתות בפועל - מכ"מ אזרחי" (מאגרים ← רשות שדות התעופה)', hint: 'פתחו את <b>קטלוג הקוביות</b> ← מאגרים ← תיקיית "רשות שדות התעופה".', target: () => catTarget('landings'), ok: s => has(s, 'landings') },
      { t: 'הקובייה יודעת איפה כל טיסה <b>נחתה</b>. אבל לאן היא <b>תוכננה</b> לנחות? חפשו בקטלוג קובייה עם היעד המתוכנן', hint: 'הציצו בשדות של הקובייה: יש "שדה נחיתה בפועל" – אבל אין "יעד מתוכנן". חפשו בקטלוג קובייה של <b>נתיבי טיסות</b> / תוכניות טיסה.', target: () => { openCat('repos'); return $('#fCatQ'); }, ok: s => s.flags.searched || s.flags.asked },
      { t: 'לא מצאתם? שאלו את קובי איפה הקובייה', hint: 'כתבו לי כאן למטה – למשל: <i>"איפה הקובייה של נתיבי הטיסות?"</i>', target: () => $('#kIn'), ok: s => s.flags.asked },
      { t: 'פתחו את הכותל כדי ללמוד היכן מגישים דרישה', hint: 'פתחו את הקישור למערכת הכותל בלשונית חדשה. הלומדה לא שולחת דרישה ולא יכולה לבדוק את סטטוס הטיפול.', target: () => $('[data-ka=req]'), ok: s => s.flags.wallOpened },
      { t: 'חזרו ללומדה והמשיכו עם קוביית הדוגמה המקומית', hint: 'לחצו על "המשך עם קוביית הדוגמה". זו קובייה מקומית לתרגול, לא תוצאה של הגשה או פיתוח בכותל.', target: () => $('#continueSample'), ok: s => s.flags.sampleRoutesUnlocked },
      { t: 'הוסיפו את קוביית הדוגמה "נתיבי טיסות"', hint: 'היא זמינה בקטלוג ← מאגרים ← רשות שדות התעופה ומסומנת "דוגמה".', target: () => catTarget('routes'), ok: s => has(s, 'routes') },
      { t: 'הוסיפו "מיזוג תוצאות - JOIN" (כלי עזר) וחברו אליו את "כל תוצאות הקובייה" של שתי הקוביות', hint: 'גררו קו מהעיגול שליד <b>"כל תוצאות הקובייה"</b> (בתחתית כל קובייה) אל "קובייה 1" ו"קובייה 2" של ה-JOIN.', target: () => has(S, 'join') ? $('.fn[data-k=join] .fport[data-d=in]') : catTarget('join'), ok: s => { const j = has(s, 'join'); return j && srcDefs(j).includes('landings') && srcDefs(j).includes('routes'); } },
      { t: 'בחרו INNER JOIN, שדות פלט ומפתח מתאים בכל צד', hint: 'בפרויקט הזה השאירו את סוג החיבור על INNER JOIN. בכל רשימה סמנו אילו שדות להציג, ואז בחרו "מזהה טיסה" בשני הצדדים; "מספר טיסה" חוזר כל יום.', target: () => $('[data-pf=joinType]'), ok: s => { const j = has(s, 'join'); return j && (j.params.joinType || 'inner') === 'inner' && j.params.key1 === 'fid' && j.params.key2 === 'fid'; } },
      { t: 'הוסיפו "השוואת שדות" (כלי עזר) וחברו אליו את תוצאות ה-JOIN', hint: 'עכשיו בכל שורה יש גם יעד מתוכנן וגם שדה נחיתה בפועל. כלי ההשוואה ישאיר רק את השורות שבהן הם שונים.', target: () => has(S, 'compare') ? $('.fn[data-k=compare] .fport[data-d=in]') : catTarget('compare'), ok: s => { const c = has(s, 'compare'); return c && srcDefs(c).includes('join'); } },
      { t: 'הגדירו בהשוואה: "יעד מתוכנן" <b>שונה מ</b> "שדה נחיתה בפועל"', hint: 'לחצו על "השוואת שדות" ובחרו: שדה א\' = יעד מתוכנן, תנאי = שונה מ, שדה ב\' = שדה נחיתה בפועל.', target: () => $('[data-pf=a]'), ok: s => { const p = has(s, 'compare')?.params || {}; return p.op === 'ne' && [p.a, p.b].sort().join() === 'actual,planned'; } },
      { t: 'הריצו את המארז ▶', hint: 'ה-JOIN מחבר כמעט 3,000 טיסות – זה ייקח שנייה. 😉', target: () => $('[data-u=play]'), ok: s => ranOk(has(s, 'compare')) },
      { t: 'פתחו את התוצאות של "השוואת שדות" והוסיפו ויזואליזציה (כפתור +)', hint: 'בחרו את קוביית ההשוואה ← מסך התוצאות ← <b>+</b> למעלה משמאל. נסו "מפת טיסות" או גרף עמודות לפי "שדה נחיתה בפועל".', target: () => $('#fViz .fplus') || $('[data-u=results]'), ok: s => s.flags.viz },
      { t: 'הוסיפו מ"טיפולי המשך" את "הפקת מסמך", חברו אליה את תוצאות ההשוואה והריצו', hint: 'קוביית מסמכים לוקחת את התוצאות והופכת אותן לדוח. אפשר לשנות כותרת ונמען בפרמטרים שלה.', target: () => has(S, 'doc') ? $('.fn[data-k=doc] .fport[data-d=in]') : catTarget('doc'), ok: s => { const d = has(s, 'doc'); return d && srcDefs(d).includes('compare') && ranOk(d); } },
      { t: 'פתחו את המסמך שהופק 📄', hint: 'לחצו על <b>📄 פתיחת המסמך</b> בתחתית קוביית "הפקת מסמך".', target: () => $('.fn[data-k=doc] [data-opendoc]'), auto: () => openDoc(has(S, 'doc')), ok: s => s.flags.docOpened }
    ],
    quiz: null, // built dynamically from data
    value: null
  },
  'civil-response': {
    title: 'תרגול רשות: אירועי חירום אזרחיים', pkg: 'תרגול חירום אזרחי - נתוני דוגמה',
    question: 'סננו אירועים באזור רמת הגולן וחברו אליהם את תחנת הכיבוי האזורית.',
    intro: 'תרגול רשות בסביבה אזרחית בלבד. כל האירועים והמשאבים מומצאים, מסוכמים לפי אזור, ואינם מייצגים מיקומים או נתונים מבצעיים אמיתיים.',
    steps: [
      { t: 'הוסיפו את קוביית "אירועי חירום אזרחיים - דוגמה"', hint: 'בקטלוג ← מאגרים ← תיקיית "חירום אזרחי (דוגמה)". כל הרשומות בקובייה מומצאות.', target: () => catTarget('civilIncidents'), ok: s => has(s, 'civilIncidents') },
      { t: 'הוסיפו ערך גיאוגרפי ובחרו "רמת הגולן"', hint: 'בקטלוג ← ישויות ← אזור גיאוגרפי (פוליגון). רמת הגולן היא תת־אזור בצפון. בחירת הערך לבדה עדיין לא מסננת את האירועים.', target: () => has(S, 'geo') ? $('[data-pf=value]') : catTarget('geo'), auto: () => { const n = has(S, 'geo'); if (n) select(n.id, true); }, ok: s => has(s, 'geo')?.params.value === 'רמת הגולן' },
      { t: 'חברו את האזור הגיאוגרפי לקלט "פוליגון / אזור"', hint: 'גררו קו מפלט ישות האזור אל קלט "פוליגון / אזור" בקוביית האירועים. אחרי החיבור יישארו שני אירועים; בשדה "אזור" הם מסומנים כצפון, ובשדה הפוליגון תראו שהם ברמת הגולן.', target: () => $('.fn[data-k=civilIncidents] .fport[data-p=polygon][data-d=in]'), ok: s => S.edges.some(e => e.tp === 'polygon' && node(e.f)?.def === 'geo' && node(e.t)?.def === 'civilIncidents') },
      { t: 'הוסיפו את קוביית "תחנות כיבוי והצלה - דוגמה"', hint: 'היא באותה תיקייה בקטלוג. הנתונים מסוכמים לפי אזור ומומצאים לצורך התרגול.', target: () => catTarget('civilStations'), ok: s => has(s, 'civilStations') },
      { t: 'הוסיפו JOIN וחברו אליו את שתי הקוביות', hint: 'חברו את "כל תוצאות הקובייה" של האירועים ושל התחנות לשני קלטי ה-JOIN.', target: () => has(S, 'join') ? $('.fn[data-k=join] .fport[data-d=in]') : catTarget('join'), ok: s => { const j = has(s, 'join'); return j && srcDefs(j).includes('civilIncidents') && srcDefs(j).includes('civilStations'); } },
      { t: 'בחרו "אזור" בשתי הקוביות כמפתח החיבור', hint: 'בחרו "אזור" בקובייה 1 וגם בקובייה 2. אפשר לחבר גם שדות בעלי שמות שונים, כל עוד הערכים שלהם מתאימים.', target: () => $('[data-pf=key1]'), ok: s => has(s, 'join')?.params.key1 === 'area' && has(s, 'join')?.params.key2 === 'area' },
      { t: 'הריצו את המארז ▶', hint: 'הנתונים המקומיים יסננו שני אירועים ברמת הגולן ויצרפו אותם לתחנת צפון. זה תקין: הגולן הוא תת־אזור בצפון, ולכן שדה האזור הרחב הוא "צפון".', target: () => $('[data-u=play]'), ok: s => ranOk(has(s, 'join')) && has(s, 'join').count === 2 },
      { t: 'פתחו את תוצאות ה-JOIN ובדקו את הטבלה', hint: 'בדקו שמופיעים שני אירועים ותחנת הדוגמה האזורית.', target: () => { const j = has(S, 'join'); if (j && S.sel !== j.id) select(j.id); return $('[data-u=results]'); }, ok: s => s.results === has(s, 'join')?.id }
    ],
    quiz: [{ q: 'כמה אירועים נשארו אחרי בחירת רמת הגולן?', opts: ['אירוע אחד', 'שני אירועים', 'שלושה אירועים'], a: 1 }],
    value: '🧪 התרגול הושלם! כל הנתונים כאן מומצאים ונועדו ללמידה בלבד; אין להשתמש בהם לקבלת החלטות או כמידע אמיתי.'
  },
  sandbox: { title: 'ארגז חול', pkg: 'ארגז חול', question: 'קנבס חופשי עם כל הקוביות – כולל טיסות. נסו שאלות משלכם.', intro: 'זה ארגז החול 🧪 כל הקוביות פתוחות. שאלו אותי כל דבר.', guide: ['פתחו את "קטלוג הקוביות" והוסיפו קוביות למארז בלחיצה או בגרירה.', 'לחצו פעמיים על הקובייה עצמה כדי להזין פרמטרים. ⓘ פרטי הקובייה מציגים מידע בלבד.', 'חברו פלט לקלט: גררו מהעיגול ליד "כל תוצאות הקובייה" אל עיגול הקלט בכלי הבא.', 'לחצו ▶ להרצה. התג הירוק מראה כמה רשומות חזרו; לחצו על "כל תוצאות הקובייה" כדי לפתוח את הטבלה.'], steps: [], quiz: [], value: '' }
};

/* ================= state ================= */
let S, M, onDone, uid = 0, ver = 0, suppressHoverTip = false;
let winMove, winUp, winWheel;
const cache = new Map();
const node = id => S.nodes.find(n => n.id === id);
const has = (s, d) => s.nodes.find(n => n.def === d);
const D = n => DEFS[n.def];
const srcDefs = n => S.edges.filter(e => e.t === n.id).map(e => node(e.f)?.def);
const signatureCache = new Map();
const incomingEdges = () => {
  const byTarget = new Map();
  S.edges.forEach(e => {
    if (!byTarget.has(e.t)) byTarget.set(e.t, []);
    byTarget.get(e.t).push(e);
  });
  return byTarget;
};
const sig = n => {
  if (!n) return '';
  if (signatureCache.has(n.id)) return signatureCache.get(n.id);
  const seen = new Set(), edgesByTarget = incomingEdges();
  const walk = x => {
    if (!x || seen.has(x.id)) return '';
    seen.add(x.id);
    return (x.def === 'doc' ? '' : JSON.stringify(x.params)) + (edgesByTarget.get(x.id) || []).map(e => e.f + e.fp + e.tp + walk(node(e.f))).join('|');
  };
  const value = walk(n);
  signatureCache.set(n.id, value);
  return value;
};
const ranOk = n => !!(n && n.count != null && n.ranSig === sig(n));
const titleOf = n => n.title || (D(n).kind === 'ent' ? (n.params.value || D(n).name) : D(n).name);

/* ================= engine ================= */
function rowsOf(n) {
  if (!n) return null;
  const k = n.id + ':' + ver;
  if (cache.has(k)) return cache.get(k);
  const r = compute(n); cache.set(k, r); return r;
}
function inEdge(n, tp) { return S.edges.find(e => e.t === n.id && e.tp === tp); }
function compute(n) {
  const d = D(n);
  if (d.kind === 'follow' && n.def !== 'doc' && (n.def === 'cargo' ? !n.params.fileUrl?.trim() || !n.params.sheet : n.def === 'zan' ? !n.params.zenFile : !n.params.recipient?.trim())) return null;
  if (d.kind === 'ent') return [{ value: n.params.value || '' }];
  if (d.kind === 'cube') {
    let rows = d.rows();
    for (const [p, v] of Object.entries(n.params)) {
      if (!v) continue;
      rows = d.opts[p] ? rows.filter(r => Array.isArray(r[p]) ? r[p].includes(v) : r[p] === v) : rows.filter(r => String(r[p]).includes(v));
    }
    for (const e of S.edges.filter(x => x.t === n.id)) {
      const src = node(e.f), sr = rowsOf(src); if (!sr) return null;
      const vals = new Set(sr.map(r => D(src).kind === 'ent' ? r.value : r[e.fp === 'all' ? e.tp : e.fp]));
      rows = rows.filter(r => Array.isArray(r[e.tp]) ? r[e.tp].some(v => vals.has(v)) : vals.has(r[e.tp]));
    }
    return rows;
  }
  if (n.def === 'join') {
    const a = inEdge(n, 'c1'), b = inEdge(n, 'c2');
    const key1 = n.params.key1 || n.params.key, key2 = n.params.key2 || n.params.key;
    if (!a || !b || !key1 || !key2) return null;
    const A = rowsOf(node(a.f)), B = rowsOf(node(b.f)); if (!A || !B) return null;
    if (!colsOf(node(a.f)).includes(key1) || !colsOf(node(b.f)).includes(key2)) return null;
    const projection = joinProjection(n), fields1 = projection.left, fields2 = projection.right;
    const joinType = n.params.joinType || 'inner';
    const keepLeft = joinType === 'left' || joinType === 'full';
    const keepRight = joinType === 'right' || joinType === 'full';
    const idx = new Map(); B.forEach((r, i) => { const v = r[key2]; if (v == null) return; (idx.get(v) || idx.set(v, []).get(v)).push({ row: r, index: i }); });
    const out = [];
    const append = (left, right) => {
      const row = {};
      fields1.forEach(k => { row[k] = left ? left[k] ?? null : null; });
      fields2.forEach((k, i) => { row[projection.rightKeys[i]] = right ? right[k] ?? null : null; });
      out.push(row);
    };
    const matchedRight = new Set();
    for (const r of A) {
      const m = r[key1] == null ? null : idx.get(r[key1]);
      if (m) {
        for (const match of m) {
          append(r, match.row);
          matchedRight.add(match.index);
          if (out.length > 120000) return out;
        }
      } else if (keepLeft) {
        append(r, null);
        if (out.length > 120000) return out;
      }
    }
    if (keepRight) {
      for (let i = 0; i < B.length; i++) {
        if (matchedRight.has(i)) continue;
        append(null, B[i]);
        if (out.length > 120000) return out;
      }
    }
    return out;
  }
  if (n.def === 'union') {
    const a = inEdge(n, 'c1'), b = inEdge(n, 'c2');
    if (!a || !b) return null;
    const A = rowsOf(node(a.f)), B = rowsOf(node(b.f)); if (!A || !B) return null;
    const cols = [...new Set([...colsOf(node(a.f)), ...colsOf(node(b.f))])], seen = new Set(), out = [];
    for (const r of [...A, ...B]) {
      const item = {}; cols.forEach(k => item[k] = r[k] ?? null);
      const key = JSON.stringify(cols.map(k => item[k]));
      if (!seen.has(key)) { seen.add(key); out.push(item); }
    }
    return out;
  }
  if (n.def === 'group') {
    const s = inEdge(n, 'src'), field = n.params.field; if (!s || !field) return null;
    const src = node(s.f), R = rowsOf(src); if (!R || !colsOf(src).includes(field)) return null;
    const counts = new Map();
    R.forEach(r => { const value = r[field] ?? ''; counts.set(value, (counts.get(value) || 0) + 1); });
    return [...counts].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), 'he')).map(([value, count]) => ({ [field]: value, count }));
  }
  const s = inEdge(n, 'src'); if (!s) return null;
  const R = rowsOf(node(s.f)); if (!R) return null;
  if (n.def === 'compare') {
    const { a, b, op } = n.params; if (!a || !b || !op) return null;
    return R.filter(r => op === 'ne' ? r[a] !== r[b] : r[a] === r[b]);
  }
  return R; // doc
}
function colsOf(n) {
  const d = D(n);
  if (d.kind === 'cube') return d.outputs;
  if (d.kind === 'ent') return ['value'];
  if (n.def === 'join') return joinProjection(n).cols;
  if (n.def === 'union') { const a = inEdge(n, 'c1'), b = inEdge(n, 'c2'); return [...new Set([...(a ? colsOf(node(a.f)) : []), ...(b ? colsOf(node(b.f)) : [])])]; }
  if (n.def === 'group') return n.params.field ? [n.params.field, 'count'] : [];
  const s = inEdge(n, 'src'); return s ? colsOf(node(s.f)) : [];
}
function joinFields(n, side, edge) {
  if (!edge) return [];
  const fields = colsOf(node(edge.f)), selected = n.params[side];
  return Array.isArray(selected) ? fields.filter(k => selected.includes(k)) : fields;
}
function joinProjection(n) {
  const a = inEdge(n, 'c1'), b = inEdge(n, 'c2');
  const left = joinFields(n, 'fields1', a), right = joinFields(n, 'fields2', b);
  const rightKeys = right.map(k => left.includes(k) ? `${k}__c2` : k);
  return { left, right, rightKeys, cols: [...left, ...rightKeys] };
}
const inFields = n => { const d = D(n); return d.kind === 'cube' ? d.inputs.map(fld) : d.kind === 'ent' ? [] : d.ins.map(([k, l]) => ({ key: k, label: l, icon: 'merge' })); };
const outFields = n => colsOf(n).map(fld);
function changed() { ver++; cache.clear(); signatureCache.clear(); }

/* ================= open / close ================= */
function open(mid, cb, scenario) {
  const base = MISSIONS[mid];
  M = scenario && mid === 'sandbox' ? {
    ...base,
    guide: scenario.guide || base.guide,
    intro: `${base.intro}<br><br><b>תרחיש: ${esc(scenario.title)}</b><br>שלבו: ${esc(scenario.components)}.<br>בתרחישים עם ספירות צפויות, השאירו INNER JOIN אלא אם צוין אחרת.<br>להזנת פרמטרים, לחצו פעמיים על הקובייה עצמה; ⓘ פרטי הקובייה מציגים מידע בלבד.<br>נסו לפתור בעצמכם; מדריך הפתרון ייפתח רק כשתבקשו.`,
    question: esc(scenario.question)
  } : base;
  onDone = cb; uid = 0; ver = 0; cache.clear(); signatureCache.clear();
  S = { mission: mid, nodes: [], edges: [], view: { x: 0, y: 0, k: 1 }, sel: null, panel: null, cubeInfoNode: null, cubeInfoView: 'details', catTab: 'repos', catQ: '', catOpen: {}, results: null, resTab: 'table', resH: null, resShown: 100, resFilters: {}, resSel: -1,
    mode: 'query', run: { state: 'idle', total: 0, done: 0, elapsed: 0 }, answer: [], viz: {}, flags: {}, scenario: scenario?.id || null, unlocked: { routes: mid !== 'final' }, fav: false, cubeFavs: [], tbMin: false, runOpen: false, quizI: 0, finished: false };
  K = { open: true, msgs: [], unread: false, lastStep: -1, guideOpen: !scenario && !!M.guide?.length };
  const el = h(`<div id="builder"><div id="fHdr"></div><div id="fMain"><div id="fStage"><div id="fWorld"><svg id="fEdges"></svg></div></div><div id="fOv"></div><div id="fSideC"></div><div id="fResC"></div><div id="kobi"></div></div></div>`);
  document.body.appendChild(el);
  const st = $('#fStage').getBoundingClientRect(); S.view = { x: st.width / 2 - 157, y: 140, k: 1 };
  applyView();
  renderHdr(); renderNodes(); renderUI();
  bindStage(); bindGlobal();
  say(M.intro); say(`<b>המשימה:</b> ${M.question}`);
  tick();
}
function close(done) {
  if (winMove) window.removeEventListener('mousemove', winMove); if (winUp) window.removeEventListener('mouseup', winUp); if (winWheel) window.removeEventListener('wheel', winWheel);
  window.removeEventListener('keydown', onKey);
  $('#builder')?.remove(); $('#freq')?.remove(); $('.fmodal-bg')?.remove();
  onDone && onDone(!!done);
}

/* ================= header ================= */
function renderHdr() {
  $('#fHdr').innerHTML = `<button class="burger" data-u="exit" data-tip="יציאה מהקנבס">${ic('x', 16)}</button>
    <span class="flogo">FL<span class="o"></span>W<span class="rb">אקדמי</span></span>
    <span id="fPkg"><span class="chk">✔</span><span>${esc(M.pkg)}</span></span>
    <div id="fFind"><input id="fFindIn" placeholder="חפשו קוביות בקנבס..."><span>${ic('search', 15)}</span><div id="fFindRes" class="hidden"></div></div>
    <button class="hbtn" data-u="kobi" data-tip="פתיחת העוזר האישי">${MASCOT('happy', 22)} קובי</button>`;
}

/* ================= nodes ================= */
function portRow(n, f, dir) {
  const on = S.edges.some(e => dir === 'in' ? (e.t === n.id && e.tp === f.key) : (e.f === n.id && e.fp === f.key));
  let lbl = esc(f.label);
  if (dir === 'in' && D(n).kind !== 'cube') { const e = inEdge(n, f.key); if (e) lbl = `${esc(f.label)}: <b>${esc(titleOf(node(e.f)))}</b>`; }
  return `<div class="prow"><span>${ic(f.icon, 15)}</span><span class="lbl">${lbl}</span><span class="fport ${on ? 'on' : ''}" data-n="${n.id}" data-p="${f.key}" data-d="${dir}"></span></div>`;
}
function summary(n) {
  const p = n.params;
  if (n.def === 'join') { const k1 = p.key1 || p.key, k2 = p.key2 || p.key, type = { inner: 'INNER', left: 'LEFT', right: 'RIGHT', full: 'FULL OUTER' }[p.joinType || 'inner']; return k1 && k2 ? `<span class="chipf">🔗 ${type} · 🔑 ${fieldLabel(k1)} = ${fieldLabel(k2)}</span>` : `<span class="chipf" style="background:#fff3c4;color:#8a6d00">🔗 ${type} · 🔑 בחרו שדה בכל צד של ה-JOIN</span>`; }
  if (n.def === 'union') return '<span class="chipf">➕ איחוד ללא כפילויות</span>';
  if (n.def === 'group') return p.field ? `<span class="chipf">📊 קיבוץ לפי: ${fieldLabel(p.field)}</span>` : '<span class="chipf" style="background:#fff3c4;color:#8a6d00">📊 בחרו שדה לקיבוץ</span>';
  if (n.def === 'compare') return p.a && p.b && p.op ? `<span class="chipf">${fieldLabel(p.a)} ${p.op === 'ne' ? '≠' : '='} ${fieldLabel(p.b)}</span>` : '<span class="chipf" style="background:#fff3c4;color:#8a6d00">⚖️ הגדירו השוואה</span>';
  if (n.def === 'doc') return `<span class="chipf">📄 ${esc(p.title || 'מסמך')}</span>`;
  if (D(n).kind === 'follow') {
    if (n.def === 'cargo') return p.fileUrl?.trim() && p.sheet ? `<span class="chipf">📨 קארגו · גיליון ${esc(p.sheet)}</span>` : '<span class="chipf" style="background:#fff3c4;color:#8a6d00">📨 הגדירו קישור וגיליון</span>';
    if (n.def === 'zan') return p.zenFile ? `<span class="chipf">📨 זן · ${esc(p.zenFile)}</span>` : '<span class="chipf" style="background:#fff3c4;color:#8a6d00">📨 בחרו קובץ זן</span>';
    return p.recipient ? `<span class="chipf">📨 נמען: ${esc(p.recipient)}</span>` : '<span class="chipf" style="background:#fff3c4;color:#8a6d00">📨 הגדירו נמען</span>';
  }
  if (n.def === 'geo') return p.value ? `<span class="chipf">🗺️ ${esc(p.value)}</span>` : '';
  const f = Object.entries(p).filter(([, v]) => v);
  return f.length ? f.map(([k, v]) => `<span class="chipf">🔎 ${fieldLabel(k)} = ${esc(v)}</span>`).join(' ') : '';
}
function docDefaults() {
  return S.mission === 'final'
    ? { title: 'דוח הסטות טיסה – מרץ 2026', to: 'מנהלת התפעול – רשות שדות התעופה', cls: 'בלמ"ס' }
    : { title: 'דוח תוצאות המארז', to: 'מקבל/ת הדוח', cls: 'לשימוש פנימי' };
}
function nodeHtml(n) {
  const d = D(n), sel = S.sel === n.id;
  const tools = sel ? `<div class="ntools"><button data-nt="shot" data-tip="צילום הקובייה">${ic('camera', 16)}</button><button data-nt="code" data-tip="הצגת השאילתה">${ic('code', 16)}</button><button data-nt="info" data-tip="ⓘ פרטי הקובייה – מידע בלבד">${ic('info', 16)}</button></div>` : '';
  if (d.kind === 'ent') return `<div class="fent ${sel ? 'sel' : ''}" data-id="${n.id}" data-k="${n.def}" style="left:${n.x}px;top:${n.y}px">${tools}${ic(d.icon, 40)}<span class="el">${esc(titleOf(n))}</span><span class="fport" data-n="${n.id}" data-p="value" data-d="out"></span></div>`;
  const run = n.status === 'run', wait = n.status === 'wait';
  const outs = outFields(n), shown = outs.slice(0, 6);
  const sum = summary(n);
  return `<div class="fn ${d.kind} ${sel ? 'sel' : ''}" data-id="${n.id}" data-k="${n.def}" style="left:${n.x}px;top:${n.y}px">${tools}
    <div class="nh">${n.count != null && !run && !wait ? `<span class="badge">${n.count.toLocaleString('he-IL')}</span>` : ''}${wait ? '<span class="badge wait">ממתין</span>' : ''}${run ? '<span class="spin"></span>' : ''}
      <span style="margin-top:2px">${ic(d.icon === 'plane' ? 'planeW' : d.icon, 28)}</span><span class="ttl" data-ren="${n.id}">${esc(titleOf(n))}</span></div>
    ${n.title ? `<div class="orig"><span>${esc(d.name)}</span></div>` : ''}<span class="pen" data-ren="${n.id}" style="${n.title ? 'top:80px' : ''}">${ic('pencil', 15)}</span>
    <div class="cols"><div class="col in"><div class="ch">נתונים שהוזנו <i>(קלט)</i></div>${inFields(n).map(f => portRow(n, f, 'in')).join('')}</div>
    <div class="col out"><div class="ch">תוצאות הקובייה <i>(פלט)</i></div>${shown.length ? shown.map(f => portRow(n, f, 'out')).join('') : '<div style="color:#aaa;text-align:center;font-size:11px;padding:8px 0">יופיע אחרי חיבור</div>'}${outs.length > 6 ? `<div style="font-size:10.5px;color:#888;text-align:center">+ עוד ${outs.length - 6} שדות</div>` : ''}</div></div>
    ${sum ? `<div style="padding:2px 10px 0;display:flex;flex-wrap:wrap;gap:4px">${sum}</div>` : ''}
    <div class="nf">${n.def === 'doc' && ranOk(n) ? `<button class="nbtn" data-opendoc="${n.id}">📄 פתיחת המסמך</button>` : ''}<span>${ic('cube', 14)}</span><span>כל תוצאות הקובייה</span><span class="fport ${S.edges.some(e => e.f === n.id && e.fp === 'all') ? 'on' : ''}" data-n="${n.id}" data-p="all" data-d="out"></span></div></div>`;
}
function renderNodes() {
  const w = $('#fWorld');
  $$('.fn,.fent,.fEmpty', w).forEach(x => x.remove());
  w.insertAdjacentHTML('beforeend', S.nodes.map(nodeHtml).join(''));
  $('#fStage .fEmpty')?.remove();
  if (!S.nodes.length) $('#fStage').insertAdjacentHTML('beforeend', `<div class="fEmpty">הקנבס ריק 🧊<br><small>פתחו את "קטלוג הקוביות" כדי להוסיף קוביות</small></div>`);
  requestAnimationFrame(() => drawEdges());
}
function portPos(nid, p, d) {
  const el = $(`#fWorld .fport[data-n="${nid}"][data-p="${p}"][data-d="${d}"]`) || (d === 'out' ? $(`#fWorld .fport[data-n="${nid}"][data-p="all"][data-d="out"]`) : null);
  if (!el) return null;
  const r = el.getBoundingClientRect(), wr = $('#fWorld').getBoundingClientRect(), k = S.view.k;
  return { x: (r.left + r.width / 2 - wr.left) / k, y: (r.top + r.height / 2 - wr.top) / k };
}
function drawEdges(tmp) {
  if (!$('#fEdges')) return;
  let out = '';
  S.edges.forEach(e => { const a = portPos(e.f, e.fp, 'out'), b = portPos(e.t, e.tp, 'in'); if (!a || !b) return; out += `<path class="${S.sel && (e.f === S.sel || e.t === S.sel) ? 'hl' : ''}" d="M${a.x} ${a.y} L${b.x} ${b.y}"/>`; });
  if (tmp) out += `<path class="tmp" d="M${tmp.a.x} ${tmp.a.y} L${tmp.b.x} ${tmp.b.y}"/>`;
  $('#fEdges').innerHTML = out;
}
function applyView() { const v = S.view; $('#fWorld').style.transform = `translate(${v.x}px,${v.y}px) scale(${v.k})`; }

/* ================= overlays ================= */
function renderUI() {
  $('.ftip')?.remove();
  const ov = $('#fOv'), running = S.run.state === 'running';
  const sel = S.sel && node(S.sel);
  let html = `<div id="fMode"><div class="frun" id="fRunBox">${runboxHtml()}</div><div class="mtog"><button class="${S.mode === 'query' ? 'on' : ''}" data-u="query"><span class="q">?</span>שאילתה</button><button class="${S.mode === 'answer' ? 'on' : ''}" data-u="answer">${ic('chart', 15)}תשובה</button></div></div>
  <div id="fTb" class="${S.tbMin ? 'min' : ''}"><div class="half r"><button class="tbb" data-u="find">${ic('search', 19)}חפש</button><button class="tbb" data-u="details">${ic('info', 19)}פרטי המארז</button><button class="tbb" data-u="pkgcube">${ic('cube', 19)}קוביית מארז</button></div>
    <div class="mid"><button class="sm" data-u="step" data-tip="הרץ את הקובייה הבאה">${ic('next', 16)}</button><button class="big" data-u="play" data-tip="${running ? 'השהיית הריצה' : 'הרצת המארז'}">${ic(running ? 'pause' : 'play', 26)}</button><button class="sm ring" data-u="restart" data-tip="הרץ את המארז מההתחלה">${ic('restart', 18)}</button></div>
    <div class="half l"><button class="tbb" data-u="sched">${ic('clockO', 19)}תזמון</button><button class="tbb ${S.fav ? 'on' : ''}" data-u="fav">${ic('star', 19)}הוסף מועדף</button><button class="tbb" data-u="save">${ic('save', 19)}שמור</button></div>
    <button class="collapse" data-u="tbmin">${S.tbMin ? '‹' : '›'}</button></div>`;
  if (S.mode === 'answer') html += `<div class="fbtns right"><button class="fbtn" data-u="createGraph" style="background:#58cc02"><span class="bi" style="color:#fff">${ic('chart', 22)}</span>צור<br>גרף</button></div>`;
  else if (!S.panel) html += `<div class="fbtns right"><button class="fbtn" data-u="catalog" data-tip="CTRL + K"><span class="bi">${ic('cubePlus', 30)}</span>קטלוג<br>הקוביות</button><button class="fbtn" data-u="quick"><span class="bi">${ic('bolt', 22)}</span>הרצה<br>מהירה</button></div>`;
  else if (S.panel === 'catalog') html += `<div class="fbtns right" style="right:380px"><button class="fbtn icononly" data-u="catalog"><span class="bi">${ic('cubePlus', 30)}</span></button></div>`;
  if (sel && D(sel).kind !== 'ent' && S.mode === 'query' && !S.results) {
    html += `<div class="fbtns left"><button class="fbtn" data-u="cubeInfo"><span class="bi">${ic('info', 20)}</span>פרטי<br>הקובייה</button><button class="fbtn" data-u="results"><span class="bi">${ic('chart', 20)}</span>מסך<br>התוצאות</button></div>
    <button id="fAllRes" data-u="results">כלל תוצאות הקובייה ${ic('chevU', 13)}</button>`;
  }
  ov.innerHTML = html;
  if (S.mode === 'answer') renderAnswer();
  else {
    const answer = $('#fAns');
    answer?._maps?.forEach(m => m.remove());
    answer?.remove();
  }
  $('#fStage').style.visibility = S.mode === 'answer' ? 'hidden' : 'visible';
}
function runboxHtml() {
  const r = S.run, open = S.runOpen;
  const car = `<span style="margin-right:auto;color:#3fb8c0">${ic(open ? 'chevU' : 'chevD', 12)}</span>`;
  if (r.state === 'idle') return `<div class="hd">המארז טרם הורץ${car}</div>`;
  if (r.state === 'done') {
    const followups = S.nodes.filter(n => D(n).kind === 'follow').map(titleOf).join(' · ') || 'ללא';
    return `<div class="hd">המארז סיים לרוץ בהצלחה${car}</div>${open ? `<div class="bd"><u>טיפולי המשך במארז:</u>${esc(followups)}<u>זמן הריצה של המארז:</u>${(r.elapsed / 1000).toFixed(3)} שניות</div>` : ''}`;
  }
  return `<div class="hd">${r.total - r.done}/${r.total} קוביות נותרו לריצה${r.state === 'paused' ? ' (מושהה)' : ''}${car}</div>${open ? `<div class="bd"><u>כעת בריצה:</u>${esc(r.cur || '—')}</div>` : ''}`;
}

/* ---------- side panels ---------- */
function renderSide() {
  const c = $('#fSideC');
  if (S.mode === 'answer') { c.innerHTML = ''; return; }
  const infoNode = node(S.cubeInfoNode);
  if (infoNode && D(infoNode).kind === 'cube') {
    c.innerHTML = `<div id="fCubeInfoC"></div>${S.panel === 'params' ? '<div id="fCubeParamsC"></div>' : ''}`;
    if (S.panel === 'params') renderParams($('#fCubeParamsC'));
    renderCubeInfo($('#fCubeInfoC'), infoNode);
    return;
  }
  if (S.cubeInfoNode) S.cubeInfoNode = null;
  if (!S.panel) { c.innerHTML = ''; return; }
  if (S.panel === 'catalog') return renderCatalog(c);
  if (S.panel === 'params') return renderParams(c);
  if (S.panel === 'details') {
    c.innerHTML = `<div class="fside"><button class="close" data-u="closePanel">${ic('x', 16)}</button><h3>פרטי המארז</h3><div class="scroll" style="padding:0 16px;line-height:2">
      <div><b>שם:</b> ${esc(M.pkg)}</div><div><b>שאלה:</b> ${M.question}</div><div><b>קוביות:</b> ${S.nodes.length}</div><div><b>חיבורים:</b> ${S.edges.length}</div><div><b>סטטוס:</b> ${S.run.state === 'done' ? 'הסתיים בהצלחה' : S.run.state === 'idle' ? 'טרם הורץ' : 'בריצה'}</div></div></div>`;
    return;
  }
}
function renderCubeInfo(c, n) {
  const d = D(n), documentation = S.cubeInfoView === 'documentation';
  const content = documentation
    ? `<h4>${esc(titleOf(n))}</h4><p>${esc(d.desc || '')}</p>
      <h4>איך משתמשים בקובייה?</h4><p>${esc(d.guide || 'בחרו ערכי קלט לפי הצורך, הריצו את המארז ובדקו את מספר הרשומות ואת מסך התוצאות.')}</p>
      <h4>שדות קלט</h4><p>${d.inputs.map(k => esc(LABEL[k])).join(' · ')}</p>
      <h4>שדות פלט</h4><p>${d.outputs.map(k => esc(LABEL[k])).join(' · ')}</p>
      <div class="cube-contact"><b>בעל הקובייה:</b> ${esc(d.ownerName)}<br><b>טלפון:</b> ${esc(d.ownerPhone)}<br><small>פרטי קשר פיקטיביים לצורכי הדגמה</small></div>`
    : `<h4>${esc(titleOf(n))}</h4><p>${esc(d.desc || '')}</p>
      <div class="hint" style="margin:8px 0">ⓘ פרטי הקובייה הם מידע בלבד. להזנת פרמטרים, לחצו פעמיים על הקובייה או פתחו את הפרמטרים בפאנל הנפרד.</div>
      <button class="cube-doc-launch" data-u="editCubeParams">✏️ פתיחת פרמטרים להרצת הקובייה</button>
      <button class="cube-doc-launch" data-u="openCubeDoc">📘 תיעוד — איך משתמשים בקובייה</button>
      <div class="cube-contact"><b>בעל הקובייה:</b> ${esc(d.ownerName)}<br><b>טלפון:</b> ${esc(d.ownerPhone)}<br><small>פרטי קשר פיקטיביים לצורכי הדגמה</small></div>
      <div class="cube-info-meta"><b>תיקייה:</b> ${esc(d.folder)}<br><b>קלט:</b> ${d.inputs.map(k => esc(LABEL[k])).join(' · ')}<br><b>פלט:</b> ${d.outputs.map(k => esc(LABEL[k])).join(' · ')}<br><b>רשומות במאגר:</b> ${d.rows().length.toLocaleString('he-IL')}</div>`;
  c.innerHTML = `<div class="fside cube-info-panel"><button class="close" data-u="${documentation ? 'closeCubeDoc' : 'closeCubeInfo'}">${ic('x', 16)}</button>
    <h3>${documentation ? 'תיעוד הקובייה' : 'פרטי הקובייה'}</h3><div class="scroll cube-doc-side">${content}</div></div>`;
}
function catItems() {
  const it = (def, extra = {}) => ({ def, name: DEFS[def].name, icon: DEFS[def].icon, ...extra });
  const sandbox = S.mission === 'sandbox', civilResponse = S.mission === 'civil-response';
  return {
    folders: [['משרד העלייה והקליטה', [it('olim')]], ['משרד הרווחה', [it('welfare')]], ['רשות שדות התעופה', [it('landings'), ...(S.unlocked.routes ? [it('routes', { badge: S.mission === 'final' ? 'דוגמה' : '' })] : [])]], ...(sandbox ? [['שכבות מידע', [it('cities')]], ['בתי חולים', [it('hospitals')]]] : []), ...(civilResponse ? [['חירום אזרחי (דוגמה)', [it('civilIncidents'), it('civilStations')]]] : [])],
    ents: [it('text'), it('time'), ...(sandbox || civilResponse ? [it('geo')] : [])], tools: [it('join'), it('compare'), ...(sandbox ? [it('union'), it('group')] : [])], fu: [it('mail'), it('chat'), it('cargo'), it('zan'), it('doc')]
  };
}
function itemHtml(x) {
  const favorite = S.cubeFavs.includes(x.def);
  return `<div class="citem" draggable="true" data-item="${x.def}"><span>${ic(x.icon === 'plane' ? 'plane' : x.icon, 22)}</span><span class="nm">${esc(x.name)}</span>${x.badge ? `<span class="new">${esc(x.badge)}</span>` : x.isNew ? '<span class="new">חדש!</span>' : ''}<button type="button" class="cstar ${favorite ? 'on' : ''}" data-fav="${x.def}" aria-label="${favorite ? 'הסרה' : 'הוספה'} של ${esc(x.name)} ${favorite ? 'מהמועדפים' : 'למועדפים'}" title="${favorite ? 'הסרה מהמועדפים' : 'הוספה למועדפים'}">${ic('star', 15)}</button></div>`;
}
function renderCatalog(c) {
  const C = catItems(), q = S.catQ.trim(), tab = S.catTab;
  let body = '';
  if (q) {
    const all = [...C.folders.flatMap(f => f[1]), ...C.ents, ...C.tools, ...C.fu].filter(x => x.name.includes(q) || (DEFS[x.def].desc || '').includes(q));
    body = `<div class="cat-h">תוצאות חיפוש</div>${all.map(itemHtml).join('') || `<div class="cnone">😕 לא נמצאו קוביות עבור "<b>${esc(q)}</b>"<br><button class="fbtn-o" style="margin-top:10px" data-u="askKobi">💬 שאלו את קובי</button></div>`}`;
  } else if (tab === 'repos') body = `<div class="cat-h">מאגרים</div><div class="cat-sh">תיקיות</div>${C.folders.map(([f, items]) => `<div class="citem" style="cursor:pointer" data-folder="${f}"><span>${ic('folder', 22)}</span><span class="nm">${f}</span>${items.some(i => i.isNew) ? '<span class="new">חדש!</span>' : ''}<span style="color:#999">${ic(S.catOpen[f] ? 'chevU' : 'chevD', 12)}</span></div>${S.catOpen[f] ? `<div class="csub">${items.map(itemHtml).join('')}</div>` : ''}`).join('')}`;
  else if (tab === 'ents') body = `<div class="cat-h">ישויות</div><div class="cat-sh">קוביות</div>${C.ents.map(itemHtml).join('')}`;
  else if (tab === 'tools') body = `<div class="cat-h">כלי עזר</div><div class="cat-sh">קוביות</div>${C.tools.map(itemHtml).join('')}`;
  else if (tab === 'fu') body = `<div class="cat-h">טיפולי המשך</div><div class="cat-sh">קוביות</div>${C.fu.map(itemHtml).join('')}`;
  else {
    const all = [...C.folders.flatMap(f => f[1]), ...C.ents, ...C.tools, ...C.fu];
    const favorites = all.filter(x => S.cubeFavs.includes(x.def));
    body = `<div class="cat-h">מועדפות</div>${favorites.length ? favorites.map(itemHtml).join('') : '<div class="cnone">סמנו קוביות בכוכב כדי שיופיעו כאן</div>'}`;
  }
  const tabs = [['fav', 'מועדפות'], ['repos', 'מאגרים'], ['ents', 'ישויות'], ['tools', 'כלי עזר'], ['fu', 'טיפולי המשך']];
  c.innerHTML = `<div class="fside"><h3>הוספת קוביות</h3><div style="padding:0 14px"><div class="fsearch" style="border-color:#5fd0d6;height:34px"><input id="fCatQ" value="${esc(S.catQ)}" placeholder="חפש קוביות, ישויות, תיקיות...">${ic('search', 14)}</div></div>
    <div class="ctabs">${tabs.map(([k, l]) => `<span class="ct ${tab === k && !q ? 'on' : ''}" data-ct="${k}">${l}</span>`).join('')}</div><div class="scroll">${body}</div></div>`;
  const inp = $('#fCatQ');
  inp.oninput = () => {
    S.catQ = inp.value; const pos = inp.selectionStart; renderCatalog(c); const i2 = $('#fCatQ'); i2.focus(); i2.setSelectionRange(pos, pos);
    if (S.mission === 'final' && !S.unlocked.routes && /נתיב|מתוכנ|יעד|תוכני|מסלול|טיסות|תכנון/.test(S.catQ)) { S.flags.searched = true; tick(); }
  };
}
function renderParams(c) {
  const n = node(S.sel); if (!n) { S.panel = null; c.innerHTML = ''; return; }
  const d = D(n);
  let body = '';
  const sel = (key, label, opts, val, hint) => `<div class="ffld"><div class="lb">${label}</div>${hint ? `<div class="hint">${hint}</div>` : ''}<select class="finp" data-pf="${key}"><option value="">בחירה...</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${val === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`;
  if (d.kind === 'cube') {
    body = d.sections.map(([title, keys]) => `<div class="fsect">${ic('chevD', 12)}${title}</div>${keys.map(k => {
      const e = inEdge(n, k);
      if (e) { const src = node(e.f); return `<div class="ffld"><div class="lb">${LABEL[k]}</div><div class="fsrc">מקור הנתונים משדה <b>${esc(e.fp === 'all' ? LABEL[k] : fieldLabel(e.fp))}</b> (<b>${esc(titleOf(src))}</b>) <span class="flnk" data-disc="${k}">נתק</span></div></div>`; }
      if (d.opts[k]) return sel(k, LABEL[k], d.opts[k].map(v => [v, k === 'polygon' ? cityPolygonLabel(v) : v]), n.params[k]);
      return `<div class="ffld"><div class="lb">${LABEL[k]}</div><div class="hint">סינון לפי ערך שמכיל את הטקסט</div><input class="finp" data-pf="${k}" value="${esc(n.params[k] || '')}" placeholder="הקלידו ערך..."></div>`;
    }).join('')}`).join('');
  } else if (n.def === 'join') {
    const a = inEdge(n, 'c1'), b = inEdge(n, 'c2');
    const fieldsHtml = (side, edge, label) => {
      if (!edge) return `<div class="ffld"><div class="lb">${label}</div><div class="fsrc">חברו קובייה כדי לבחור שדות לפלט</div></div>`;
      const source = node(edge.f), fields = colsOf(source), selected = joinFields(n, side, edge);
      return `<div class="ffld"><div class="lb">${label} · ${esc(titleOf(source))}</div><div style="display:grid;gap:4px;margin-top:6px">${fields.map(k => `<label style="display:flex;align-items:center;gap:7px;font-size:12px"><input type="checkbox" data-jf="${side}" value="${esc(k)}" ${selected.includes(k) ? 'checked' : ''}>${esc(fieldLabel(k))}</label>`).join('')}</div></div>`;
    };
    const fields1 = a ? colsOf(node(a.f)) : [], fields2 = b ? colsOf(node(b.f)) : [];
    const key1 = n.params.key1 || n.params.key, key2 = n.params.key2 || n.params.key;
    body = `<div class="fsect">${ic('chevD', 12)}שדות הפלט</div>
      ${fieldsHtml('fields1', a, 'שדות מקובייה 1')}${fieldsHtml('fields2', b, 'שדות מקובייה 2')}
      <div class="fsect">${ic('chevD', 12)}תנאי המיזוג</div>
      ${sel('key1', 'שדה מקובייה 1', fields1.map(k => [k, fieldLabel(k)]), key1, a ? 'בחרו את השדה שעל פיו מחברים' : 'חברו את הקובייה הראשונה')}
      ${sel('key2', 'שדה מקובייה 2', fields2.map(k => [k, fieldLabel(k)]), key2, b ? 'בחרו את השדה המקביל; השמות יכולים להיות שונים' : 'חברו את הקובייה השנייה')}
      ${sel('joinType', 'סוג החיבור', [['inner', 'INNER JOIN – התאמות בשני הצדדים'], ['left', 'LEFT JOIN – כל קובייה 1 + התאמות'], ['right', 'RIGHT JOIN – כל קובייה 2 + התאמות'], ['full', 'FULL OUTER JOIN – כל הרשומות משני הצדדים']], n.params.joinType || 'inner', 'LEFT שומר רשומות מקובייה 1 גם ללא התאמה; RIGHT שומר מקובייה 2; FULL OUTER שומר את שתיהן.')}
      <div class="ffld"><div class="fsrc">${key1 && key2 ? `<b>${esc(fieldLabel(key1))} = ${esc(fieldLabel(key2))}</b>` : 'בחרו שדה מכל צד כדי להגדיר תנאי שווה ל'}</div><div class="hint" style="line-height:1.6">החיבור משווה בין השדות שנבחרו; סוג החיבור קובע אילו רשומות ללא התאמה יישארו בתוצאה.</div></div>`;
  } else if (n.def === 'union') {
    const a = inEdge(n, 'c1'), b = inEdge(n, 'c2');
    body = `<div class="fsect">${ic('chevD', 12)}הגדרות איחוד</div><div class="ffld"><div class="lb">קובייה 1</div><div class="fsrc">${a ? esc(titleOf(node(a.f))) : 'לא מחובר – גררו קו מ"כל תוצאות הקובייה"'}</div></div><div class="ffld"><div class="lb">קובייה 2</div><div class="fsrc">${b ? esc(titleOf(node(b.f))) : 'לא מחובר'}</div></div>
      <div class="ffld"><div class="hint" style="line-height:1.6">UNION מצרף את הרשומות משתי הקוביות ומסיר רשומות זהות. שמות השדות נשמרים, ושדה חסר מקבל ערך ריק.</div></div>`;
  } else if (n.def === 'group') {
    const s = inEdge(n, 'src'), cols = s ? colsOf(node(s.f)).map(k => [k, fieldLabel(k)]) : [];
    body = `<div class="fsect">${ic('chevD', 12)}קיבוץ וספירה</div>${cols.length ? sel('field', 'קבץ לפי שדה', cols, n.params.field) : '<div class="ffld"><div class="fsrc">חברו קודם מקור נתונים</div></div>'}
      <div class="ffld"><div class="hint" style="line-height:1.6">התוצאה תכלול שורה לכל ערך ייחודי ועמודה עם מספר הרשומות באותה קבוצה.</div></div>`;
  } else if (n.def === 'compare') {
    const cols = colsOf(n).map(k => [k, fieldLabel(k)]);
    body = `<div class="fsect">${ic('chevD', 12)}תנאי ההשוואה</div>${cols.length ? '' : '<div class="ffld"><div class="fsrc">חברו קודם מקור נתונים</div></div>'}
      ${sel('a', "שדה א'", cols, n.params.a)}${sel('op', 'תנאי', [['ne', 'שונה מ (≠)'], ['eq', 'שווה ל (=)']], n.params.op)}${sel('b', "שדה ב'", cols, n.params.b)}
      <div class="ffld"><div class="hint" style="line-height:1.6">ההשוואה נעשית בכל שורה בנפרד, ומשאירה רק שורות שעומדות בתנאי.</div></div>`;
  } else if (n.def === 'doc') {
    const cols = colsOf(n).map(k => [k, fieldLabel(k)]);
    const defaults = docDefaults();
    n.params.title ??= defaults.title; n.params.to ??= defaults.to; n.params.cls ??= defaults.cls; n.params.chart ??= cols.find(c => c[0] === 'actual') ? 'actual' : (cols[0]?.[0] || '');
    body = `<div class="fsect">${ic('chevD', 12)}הגדרות המסמך</div>
      <div class="ffld"><div class="lb">כותרת (הנדון)</div><input class="finp" data-pf="title" value="${esc(n.params.title)}"></div>
      <div class="ffld"><div class="lb">אל</div><input class="finp" data-pf="to" value="${esc(n.params.to)}"></div>
      ${sel('cls', 'סיווג', [['בלמ"ס', 'בלמ"ס'], ['לשימוש פנימי', 'לשימוש פנימי']], n.params.cls)}
      ${sel('chart', 'גרף במסמך – קיבוץ לפי', cols, n.params.chart)}
      ${ranOk(n) ? '<div class="ffld"><button class="fbtn-p" data-opendoc="' + n.id + '">📄 פתיחת המסמך</button></div>' : '<div class="ffld"><div class="hint">חברו מקור נתונים והריצו כדי להפיק את המסמך</div></div>'}`;
  } else if (d.kind === 'follow') {
    const source = inEdge(n, 'src');
    const targetSettings = n.def === 'cargo'
      ? `<div class="ffld"><div class="lb">קישור לקובץ</div><div class="hint">הדביקו קישור לקובץ היעד</div><input class="finp" data-pf="fileUrl" value="${esc(n.params.fileUrl || '')}" placeholder="https://..."></div>
        ${sel('sheet', 'גיליון בקובץ', d.sheets, n.params.sheet, 'בחרו גיליון. הבחירה היא הדמיה מקומית ואינה נבדקת מול הקובץ.')}`
      : n.def === 'zan'
        ? `${sel('zenFile', 'קובץ זן', d.zenFiles, n.params.zenFile, 'בחרו את קובץ היעד בזן. הקבצים ברשימה הם דוגמאות מקומיות.')}`
        : `<div class="ffld"><div class="lb">למי לשלוח?</div><input class="finp" data-pf="recipient" value="${esc(n.params.recipient || '')}" placeholder="${esc(d.recipientPlaceholder)}"></div>`;
    body = `<div class="fsect">${ic('chevD', 12)}הגדרות הפצה</div>
      ${targetSettings}
      <div class="ffld"><div class="lb">מקור הנתונים</div><div class="fsrc">${source ? esc(titleOf(node(source.f))) : 'לא מחובר – חברו מקור נתונים ל״כל תוצאות הקובייה״'}</div></div>
      <div class="ffld"><div class="hint" style="line-height:1.6">ההפצה היא הדמיה מקומית בלבד. לא נשלח מידע למייל או למערכת חיצונית.</div></div>`;
  } else if (d.kind === 'ent') {
    body = `<div class="fsect">${ic('chevD', 12)}ערך</div><div class="ffld"><div class="lb">${d.name}</div>${d.values ? sel('value', d.name, d.values.map(v => [v, cityPolygonLabel(v)]), n.params.value) : `<input class="finp" data-pf="value" value="${esc(n.params.value || '')}" placeholder="הזינו ערך...">`}</div>`;
  }
  c.innerHTML = `<div class="fside"><button class="close" data-u="closePanel">${ic('x', 16)}</button><h3>פרמטרים להרצת הקובייה</h3>
    <div style="display:flex;gap:6px;align-items:center;padding:0 16px;color:#999;font-size:12px">${ic(d.icon, 18)}<span>${esc(titleOf(n))}</span><span title="ⓘ מידע על הקובייה בלבד" style="color:#3fb8c0;cursor:pointer" data-nt="info">${ic('info', 13)}</span></div>
    <div class="scroll" style="margin-top:8px">${body}</div></div>`;
}

/* ================= interactions ================= */
let K;
function addNode(def, x, y) {
  if (DEFS[def].gated && !S.unlocked.routes) return;
  const st = $('#fStage').getBoundingClientRect(), v = S.view;
  if (x == null) {
    x = ((st.width - (S.panel ? 380 : 0)) / 2 - v.x) / v.k - 157; y = (st.height * 0.4 - v.y) / v.k - 80;
    const busy = (cx, cy) => S.nodes.some(n => cx < n.x + 344 && cx + 344 > n.x && cy < n.y + 300 && cy + 300 > n.y);
    outer: for (let r = 0; r < 10; r++) for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1], [0, -1]]) { const cx = x + dx * r * 360, cy = y + dy * r * 330; if (!busy(cx, cy)) { x = cx; y = cy; break outer; } }
  }
  const n = { id: 'n' + (++uid), def, x, y, params: def === 'doc' ? docDefaults() : {}, count: null };
  if (S.mission === 'sandbox' && K.open) { K.open = false; K.unread = false; renderKobi(); }
  S.nodes.push(n); S.sel = n.id; changed(); fx('pop');
  renderNodes(); renderUI(); if (S.panel === 'params') renderSide();
  if (D(n).kind === 'cube' || D(n).kind === 'tool') ensureVisible(n);
  tick();
}
function ensureVisible(n) {
  const st = $('#fStage').getBoundingClientRect(), v = S.view;
  const sx = n.x * v.k + v.x, sy = n.y * v.k + v.y, w = (st.width - (S.panel ? 380 : 0));
  if (sx < 20 || sx + 314 * v.k > w - 20 || sy < 70 || sy + 260 * v.k > st.height - 20) {
    const k = Math.min(v.k, 1); v.k = k; v.x = w / 2 - (n.x + 157) * k; v.y = st.height * 0.42 - (n.y + 120) * k; applyView(); requestAnimationFrame(() => drawEdges());
  }
}
function connect(from, to) {
  const tn = node(to.n); if (!tn) return;
  S.edges = S.edges.filter(e => !(e.t === to.n && e.tp === to.p));
  S.edges.push({ f: from.n, fp: from.p, t: to.n, tp: to.p }); changed(); fx('pop');
  renderNodes(); if (S.panel === 'params') renderSide(); tick();
}
function select(id, openParams = false) {
  const previous = S.sel;
  if (S.cubeInfoNode && S.cubeInfoNode !== id) S.cubeInfoNode = null;
  S.cubeInfoView = 'details';
  S.sel = id;
  if (S.mission === 'sandbox' && K.open) { K.open = false; K.unread = false; renderKobi(); }
  if (openParams) S.panel = 'params';
  else if (!id || (previous !== id && S.panel === 'params')) S.panel = null;
  renderNodes(); renderUI(); renderSide(); tick();
}
function deleteSel() {
  const id = S.sel; if (!id) return;
  S.nodes = S.nodes.filter(n => n.id !== id); S.edges = S.edges.filter(e => e.f !== id && e.t !== id);
  if (S.results === id) closeResults();
  S.sel = null; S.panel = null; changed(); renderNodes(); renderUI(); renderSide(); tick();
}
function openCat(tab, folder) { S.panel = 'catalog'; if (tab) S.catTab = tab; S.catQ = ''; if (folder) S.catOpen[folder] = true; renderUI(); renderSide(); }
function catTarget(def) {
  const d = DEFS[def];
  if (d.kind === 'cube') openCat('repos', d.folder); else openCat(d.kind === 'tool' ? 'tools' : d.kind === 'follow' ? 'fu' : 'ents');
  return $(`.citem[data-item="${def}"]`);
}
function startRename(id) {
  const n = node(id); if (!n || D(n).kind === 'ent') return;
  const el = $(`#fWorld [data-id="${id}"] .ttl`); el.innerHTML = `<input value="${esc(titleOf(n))}">`;
  const inp = $('input', el); inp.focus(); inp.select();
  const done = ok => { if (ok) { const v = inp.value.trim(); n.title = v && v !== D(n).name ? v : undefined; } renderNodes(); };
  inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); };
  inp.onblur = () => done(true); inp.onmousedown = e => e.stopPropagation();
}
function bindStage() {
  const stage = $('#fStage'); let drag = null, lastNodeClick = null;
  const toWorld = (cx, cy) => { const r = stage.getBoundingClientRect(), v = S.view; return { x: (cx - r.left - v.x) / v.k, y: (cy - r.top - v.y) / v.k }; };
  stage.addEventListener('mousedown', e => {
    if (e.button !== 0 || e.target.closest('.ntools,input')) return;
    const port = e.target.closest('.fport');
    if (port) { e.preventDefault(); drag = { kind: 'link', n: port.dataset.n, p: port.dataset.p, d: port.dataset.d, a: portPos(port.dataset.n, port.dataset.p, port.dataset.d) }; return; }
    const pen = e.target.closest('.pen'); if (pen) { e.preventDefault(); if (S.sel !== pen.dataset.ren) select(pen.dataset.ren); startRename(pen.dataset.ren); return; }
    const ttl = e.target.closest('.ttl'); if (ttl && S.sel === ttl.dataset.ren && !(lastNodeClick && lastNodeClick.id === ttl.dataset.ren && Date.now() - lastNodeClick.time <= 500)) { e.preventDefault(); startRename(ttl.dataset.ren); return; }
    if (e.target.closest('button')) return;
    const nd = e.target.closest('.fn,.fent');
    if (nd) { const n = node(nd.dataset.id); drag = { kind: 'node', n, sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y, moved: false }; return; }
    drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, ox: S.view.x, oy: S.view.y, moved: false }; stage.classList.add('panning');
  });
  winMove = e => {
    if (!drag || !$('#builder')) return;
    if (drag.kind === 'pan') { S.view.x = drag.ox + e.clientX - drag.sx; S.view.y = drag.oy + e.clientY - drag.sy; if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 3) drag.moved = true; applyView(); }
    if (drag.kind === 'node') {
      const dx = (e.clientX - drag.sx) / S.view.k, dy = (e.clientY - drag.sy) / S.view.k; if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; if (!drag.moved) return;
      drag.n.x = drag.ox + dx; drag.n.y = drag.oy + dy; const el = $(`#fWorld [data-id="${drag.n.id}"]`); el.style.left = drag.n.x + 'px'; el.style.top = drag.n.y + 'px'; drawEdges();
    }
    if (drag.kind === 'link') { $$('.fport.hot').forEach(x => x.classList.remove('hot')); const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.fport'); if (t && t.dataset.d !== drag.d) t.classList.add('hot'); drawEdges({ a: drag.a, b: toWorld(e.clientX, e.clientY) }); }
  };
  window.addEventListener('mousemove', winMove);
  winUp = e => {
    if (!drag || !$('#builder')) { drag = null; return; }
    const d = drag; drag = null; stage.classList.remove('panning');
    if (d.kind === 'pan') { lastNodeClick = null; if (!d.moved && S.sel) { S.sel = null; if (S.panel === 'params') S.panel = null; renderNodes(); renderUI(); renderSide(); } }
    if (d.kind === 'node') {
      if (d.moved) { lastNodeClick = null; renderNodes(); }
      else {
        const now = Date.now(), doubleClick = lastNodeClick && lastNodeClick.id === d.n.id && now - lastNodeClick.time <= 500;
        lastNodeClick = doubleClick ? null : { id: d.n.id, time: now };
        select(d.n.id, doubleClick);
      }
    }
    if (d.kind === 'link') {
      $$('.fport.hot').forEach(x => x.classList.remove('hot'));
      const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.fport');
      if (t && t.dataset.d !== d.d && t.dataset.n !== d.n) {
        const from = d.d === 'out' ? { n: d.n, p: d.p } : { n: t.dataset.n, p: t.dataset.p }, to = d.d === 'out' ? { n: t.dataset.n, p: t.dataset.p } : { n: d.n, p: d.p };
        connect(from, to);
      } else { drawEdges(); if (!t) toast('גררו את הקו עד לעיגול של שדה קלט בקובייה אחרת'); }
    }
  };
  window.addEventListener('mouseup', winUp);
  winWheel = e => {
    if (!stage.contains(e.target)) return;
    e.preventDefault(); const v = S.view, r = stage.getBoundingClientRect(), k2 = Math.min(2, Math.max(.25, v.k * (e.deltaY < 0 ? 1.1 : .9)));
    const mx = e.clientX - r.left, my = e.clientY - r.top; v.x = mx - (mx - v.x) * k2 / v.k; v.y = my - (my - v.y) * k2 / v.k; v.k = k2; applyView(); requestAnimationFrame(() => drawEdges());
  };
  window.addEventListener('wheel', winWheel, { passive: false });
  stage.addEventListener('dragover', e => e.preventDefault());
  stage.addEventListener('drop', e => { e.preventDefault(); const def = e.dataTransfer.getData('text/plain'); if (!DEFS[def]) return; if (S.mission === 'first') { S.flags.dropped = S.flags.dropped || {}; S.flags.dropped[def] = true; } const w = toWorld(e.clientX, e.clientY); addNode(def, w.x - 157, w.y - 40); });
}
function onKey(e) {
  if (!$('#builder') || $('#freq') || $('.fmodal-bg')) return;
  if (e.target.closest?.('input,textarea,select')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); suppressHoverTip = true; $('.ftip')?.remove(); openCat(); }
  if (e.key === 'Escape') { S.panel = null; renderUI(); renderSide(); }
  if ((e.key === 'Delete' || e.key === 'Backspace') && S.sel) deleteSel();
}
function bindGlobal() {
  window.addEventListener('keydown', onKey);
  const root = $('#builder');
  root.addEventListener('mouseover', e => { if (suppressHoverTip) return; const t = e.target.closest('[data-tip]'); if (!t) return; $('.ftip')?.remove(); const d = h(`<div class="ftip">${esc(t.dataset.tip)}</div>`); document.body.appendChild(d); const r = t.getBoundingClientRect(); d.style.top = (r.bottom + 6) + 'px'; d.style.left = Math.max(4, r.left + r.width / 2 - d.offsetWidth / 2) + 'px'; });
  root.addEventListener('mousemove', () => { suppressHoverTip = false; });
  root.addEventListener('mouseenter', () => { suppressHoverTip = false; });
  root.addEventListener('mouseout', e => { if (e.target.closest('[data-tip]')) $('.ftip')?.remove(); });
  root.addEventListener('dragstart', e => { const it = e.target.closest('[data-item]'); if (it) e.dataTransfer.setData('text/plain', it.dataset.item); });
  root.addEventListener('click', e => {
    const fr = e.target.closest('[data-findn]'); if (fr) { $('#fFindRes').classList.add('hidden'); const n = node(fr.dataset.findn); ensureVisible(n); select(n.id); return; }
    if (e.target.closest('#fRunBox .hd')) { S.runOpen = !S.runOpen; $('#fRunBox').innerHTML = runboxHtml(); return; }
    const od = e.target.closest('[data-opendoc]'); if (od) return openDoc(node(od.dataset.opendoc));
    const nt = e.target.closest('[data-nt]'); if (nt) return nodeTool(nt.dataset.nt, node(S.sel));
    const favorite = e.target.closest('[data-fav]'); if (favorite) {
      const def = favorite.dataset.fav;
      S.cubeFavs = S.cubeFavs.includes(def) ? S.cubeFavs.filter(x => x !== def) : [...S.cubeFavs, def];
      renderSide(); return;
    }
    const ct = e.target.closest('[data-ct]'); if (ct) { S.catTab = ct.dataset.ct; S.catQ = ''; renderSide(); return; }
    const fo = e.target.closest('[data-folder]'); if (fo) { S.catOpen[fo.dataset.folder] = !S.catOpen[fo.dataset.folder]; renderSide(); return; }
    const it = e.target.closest('[data-item]'); if (it) return addNode(it.dataset.item);
    const disc = e.target.closest('[data-disc]'); if (disc) { S.edges = S.edges.filter(x => !(x.t === S.sel && x.tp === disc.dataset.disc)); changed(); renderNodes(); renderSide(); tick(); return; }
    const ka = e.target.closest('[data-ka]'); if (ka) return kobiAction(ka.dataset.ka, ka);
    const u = e.target.closest('[data-u]'); if (!u) return;
    const k = u.dataset.u;
    switch (k) {
      case 'exit': if (S.finished || !S.nodes.length) close(S.finished); else (window.FA_CONFIRM || ((t, x, o, f) => f()))('לצאת מהקנבס?', 'תחזרו לשיעור באקדמיה. מה שבניתם בקנבס לא יישמר.', 'כן, לצאת', () => close(false)); break;
      case 'kobi': K.open = true; K.unread = false; renderKobi(); break;
      case 'query': S.mode = 'query'; renderUI(); renderSide(); requestAnimationFrame(() => drawEdges()); break;
      case 'answer': S.mode = 'answer'; S.panel = null; S.cubeInfoNode = null; S.cubeInfoView = 'details'; renderUI(); renderSide(); break;
      case 'createGraph': openAnswerChartWizard(); break;
      case 'play': S.run.state === 'running' ? (S.run.state = 'pausing') : run(false); break;
      case 'restart': run(true); break;
      case 'step': run(false, true); break;
      case 'tbmin': S.tbMin = !S.tbMin; renderUI(); break;
      case 'find': $('#fFindIn').focus(); break;
      case 'details': S.panel = S.panel === 'details' ? null : 'details'; renderUI(); renderSide(); break;
      case 'pkgcube': toast('קוביית מארז: אפשר לשמור את כל המארז כקובייה אחת ולהשתמש בה במארזים אחרים 🧊'); break;
      case 'sched': schedule(); break;
      case 'fav': S.fav = !S.fav; renderUI(); toast(S.fav ? 'המארז נוסף למועדפים ⭐' : 'הוסר מהמועדפים'); break;
      case 'save': toast('המארז נשמר בהצלחה ✔'); break;
      case 'catalog': S.panel = S.panel === 'catalog' ? null : 'catalog'; renderUI(); renderSide(); break;
      case 'quick': say('⚡ <b>הרצה מהירה</b> זמינה לכל מארז ששמרתם בתיקייה, ולא רק למוצר מידע ציבורי. אחרי השמירה אפשר להריץ את המארז שוב עם פרמטרים שונים בלי לערוך את הקנבס. כאן, במארז שאתם בונים, מריצים עם ה-▶ באמצע הסרגל.'); K.open = true; renderKobi(); break;
      case 'closePanel': S.panel = null; renderUI(); renderSide(); break;
      case 'closeCubeInfo': S.cubeInfoNode = null; S.cubeInfoView = 'details'; renderUI(); renderSide(); break;
      case 'closeCubeDoc': S.cubeInfoView = 'details'; renderSide(); break;
      case 'cubeInfo': { const n = node(S.sel); if (n && D(n).kind === 'cube') openCubeInformation(n); else { S.panel = 'params'; renderUI(); renderSide(); } break; }
      case 'editCubeParams': S.panel = 'params'; renderUI(); renderSide(); break;
      case 'params': S.panel = 'params'; renderUI(); renderSide(); break;
      case 'openCubeDoc': { const n = node(S.cubeInfoNode) || node(S.sel); if (n) openCubeDocumentation(n); break; }
      case 'results': openResults(S.sel); break;
      case 'delNode': deleteSel(); break;
      case 'askKobi': K.open = true; renderKobi(); const i = $('#kIn'); if (i) { i.value = `איפה הקובייה של ${S.catQ || 'נתיבי הטיסות'}?`; i.focus(); } break;
    }
  });
  root.addEventListener('change', e => {
    const jf = e.target.dataset.jf;
    if (jf) {
      const n = node(S.sel); if (!n || n.def !== 'join') return;
      const edge = inEdge(n, jf === 'fields1' ? 'c1' : 'c2');
      const allowed = new Set(edge ? colsOf(node(edge.f)) : []);
      n.params[jf] = $$(`[data-jf="${jf}"]:checked`, root).map(input => input.value).filter(k => allowed.has(k));
      changed(); renderNodes(); renderSide(); tick(); return;
    }
    const pf = e.target.dataset.pf; if (!pf) return;
    const n = node(S.sel); if (!n) return;
    n.params[pf] = e.target.value;
    if (n.def === 'join' && (pf === 'key1' || pf === 'key2')) {
      if (n.params.key1 && n.params.key1 === n.params.key2) n.params.key = n.params.key1;
      else delete n.params.key;
    }
    changed(); renderNodes();
    if (e.target.tagName === 'SELECT') renderSide();
    tick();
  });
  $('#fFindIn').addEventListener('input', e => {
    const q = e.target.value.trim(), box = $('#fFindRes');
    if (!q) { box.classList.add('hidden'); return; }
    const res = S.nodes.filter(n => titleOf(n).includes(q));
    box.innerHTML = res.length ? res.map(n => `<div data-findn="${n.id}">${esc(titleOf(n))}</div>`).join('') : '<div style="color:#999">לא נמצאו קוביות בקנבס</div>';
    box.classList.remove('hidden');
  });
}
function nodeTool(k, n) {
  if (!n) return;
  if (k === 'shot') return toast('צילום הקובייה הועתק ללוח 📸');
  if (k === 'info') {
    const d = D(n);
    if (d.kind === 'cube') return openCubeInformation(n);
    return modal(`<div style="padding:22px;max-width:480px"><h3 style="margin:0 0 8px">${esc(titleOf(n))}</h3><p style="line-height:1.7;margin:0 0 10px">${esc(d.desc || '')}</p></div>`);
  }
  if (k === 'code') {
    const q = { cube: D(n).name, alias: n.title, params: n.params, inputs: S.edges.filter(e => e.t === n.id).map(e => ({ field: e.tp, from: titleOf(node(e.f)), sourceField: e.fp })) };
    return modal(`<div style="padding:16px;width:min(560px,90vw)"><h3 style="margin:0 0 10px">השאילתה של הקובייה</h3><div class="fcode">${esc(JSON.stringify(q, null, 2))}</div></div>`);
  }
}
function openCubeInformation(n) {
  if (D(n).kind !== 'cube') return;
  S.cubeInfoNode = n.id;
  S.cubeInfoView = 'details';
  S.panel = null;
  renderUI();
  renderSide();
}
function openCubeDocumentation(n) {
  const d = D(n);
  if (d.kind !== 'cube') return;
  S.cubeInfoNode = n.id;
  S.cubeInfoView = 'documentation';
  S.panel = null;
  renderUI();
  renderSide();
}
function toast(t) { $('.ftoast')?.remove(); const d = h(`<div class="ftoast">${t}</div>`); document.body.appendChild(d); setTimeout(() => d.remove(), 2800); }
function modal(html, onClose) {
  const bg = h(`<div class="fmodal-bg"><div class="fmodal"><button class="mx">${ic('x', 16)}</button>${html}</div></div>`);
  document.body.appendChild(bg);
  const cl = () => { bg.remove(); onClose && onClose(); };
  bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('.mx')) cl(); });
  return bg;
}
function schedule() {
  const m = modal(`<div style="padding:20px;width:340px"><h3 style="margin:0 0 12px">תזמון הרצת המארז</h3><label style="font-weight:600">תדירות</label><select class="finp" id="sF"><option>יומית</option><option>שבועית</option><option>חודשית</option></select>
    <label style="font-weight:600;display:block;margin-top:10px">שעה</label><input class="finp" type="time" value="07:00" id="sH"><button class="fbtn-p" style="margin-top:14px;width:100%" id="sOk">שמירת תזמון</button></div>`);
  $('#sOk', m).onclick = () => { const f = $('#sF', m).value, hr = $('#sH', m).value; m.remove(); toast(`⏰ המארז יורץ בכל ${f === 'יומית' ? 'יום' : f === 'שבועית' ? 'שבוע' : 'חודש'} ב-${hr}`); S.flags.sched = true;   if (has(S, 'doc')) say(`מעולה! ⏰ המסמך יופק אוטומטית בתדירות ${f} עם תוצאות עדכניות.`); };
}

/* ================= run ================= */
function order() {
  const out = [], seen = new Set(), edgesByTarget = incomingEdges();
  const visit = n => {
    if (seen.has(n.id)) return;
    seen.add(n.id);
    (edgesByTarget.get(n.id) || []).forEach(e => visit(node(e.f)));
    if (D(n).kind !== 'ent') out.push(n);
  };
  S.nodes.forEach(visit);
  return out;
}
async function run(fromStart, stepOnly) {
  const r = S.run;
  if (r.state === 'running') return;
  const list = order();
  if (!list.length) { toast('הוסיפו קוביות לקנבס לפני ההרצה'); return; }
  if (fromStart || r.state !== 'paused') { S.run = { state: 'running', total: list.length, done: 0, t0: performance.now(), queue: list.map(n => n.id) }; list.forEach(n => n.status = 'wait'); }
  else { r.state = 'running'; r.t0 = performance.now() - r.elapsed; }
  const R = S.run; renderNodes(); renderUI();
  while (R.queue.length) {
    if (R.state === 'pausing') { R.state = 'paused'; R.elapsed = performance.now() - R.t0; renderUI(); return; }
    const n = node(R.queue.shift()); if (!n) { R.done++; continue; }
    n.status = 'run'; R.cur = titleOf(n); renderNodes(); $('#fRunBox').innerHTML = runboxHtml();
    await new Promise(res => setTimeout(res, 650));
    if (!$('#builder')) return;
    const rows = rowsOf(n);
    n.status = 'done'; n.count = rows ? rows.length : null; n.ranSig = sig(n); R.done++;
    if (rows != null && DEFS[n.def].successMessage) {
      const target = n.def === 'cargo' ? `לקובץ ${n.params.fileUrl.trim()} · גיליון ${n.params.sheet}` : n.def === 'zan' ? `לקובץ זן ${n.params.zenFile}` : `לנמען ${n.params.recipient.trim()}`;
      toast(`✅ הדמיה מקומית: ${esc(DEFS[n.def].successMessage)} ${esc(target)}. לא נשלח מידע בפועל.`);
    }
    if (rows == null) warnMissing(n);
    fx('tick'); renderNodes(); $('#fRunBox').innerHTML = runboxHtml();
    if (stepOnly) { R.state = 'paused'; R.elapsed = performance.now() - R.t0; renderUI(); tick(); return; }
  }
  R.state = 'done'; R.elapsed = performance.now() - R.t0; renderUI(); renderNodes();
  if (S.results) renderResults();
  if (S.panel === 'params') renderSide();
  tick();
}
function warnMissing(n) {
  if (n.def === 'join') say(!inEdge(n, 'c1') || !inEdge(n, 'c2') ? '🔗 ה-JOIN צריך <b>שתי</b> קוביות מחוברות – אחת לכל קלט.' : '🔑 בחרו שדה בקובייה 1 ושדה תואם בקובייה 2; שמות השדות יכולים להיות שונים.', [], 'warn');
  if (n.def === 'union' && (!inEdge(n, 'c1') || !inEdge(n, 'c2'))) say('➕ UNION צריך שתי קוביות מחוברות – אחת לכל קלט.', [], 'warn');
  if (n.def === 'group') say(inEdge(n, 'src') ? '📊 בחרו שדה לקיבוץ בחלון הפרמטרים.' : '📊 חברו מקור נתונים לכלי הקיבוץ, ואז בחרו שדה לספירה.', [], 'warn');
  if (n.def === 'compare') say(inEdge(n, 'src') ? '⚖️ "השוואת שדות" צריכה שני שדות ותנאי. לחצו עליה והגדירו.' : '⚖️ חברו ל"השוואת שדות" מקור נתונים (למשל את "כל תוצאות הקובייה" של ה-JOIN).', [], 'warn');
  if (n.def === 'doc') say('📄 קוביית המסמכים צריכה מקור נתונים – חברו אליה את תוצאות ההשוואה.', [], 'warn');
  if (D(n).kind === 'follow' && n.def !== 'doc') {
    const missing = [];
    if (!inEdge(n, 'src')) missing.push('חברו מקור נתונים');
    if (n.def === 'cargo') {
      if (!n.params.fileUrl?.trim()) missing.push('הזינו קישור לקובץ');
      if (!n.params.sheet) missing.push('בחרו גיליון בקובץ');
    } else if (n.def === 'zan') {
      if (!n.params.zenFile) missing.push('בחרו קובץ זן');
    } else if (!n.params.recipient?.trim()) missing.push('הגדירו נמען בפרמטרים');
    say(`📨 לפני ההפצה: ${missing.join(' וגם ')}.`, [], 'warn');
  }
}

/* ================= results ================= */
function openResults(id) {
  const n = node(id);
  if (!n || n.count == null) { toast('אין עדיין תוצאות – הריצו את המארז ▶'); return; }
  S.results = id; S.resShown = 100; S.resFilters = {}; S.resSel = -1; S.resTab = 'table'; S.panel = null;
  if (!S.viz[id]) S.viz[id] = [];
  const st = $('#fStage').getBoundingClientRect(), v = S.view; v.x = 460 + (st.width - 460) / 2 - (n.x + 157) * v.k; v.y = 70 - n.y * v.k; applyView();
  renderUI(); renderSide(); renderResults(); requestAnimationFrame(() => drawEdges()); tick();
}
function closeResults() { S.results = null; $('#fResC').innerHTML = ''; renderUI(); tick(); }
function filtered(n) { const rows = rowsOf(n) || []; const f = Object.entries(S.resFilters).filter(([, v]) => v); return f.length ? rows.filter(r => f.every(([k, v]) => String(r[k] ?? '').includes(v))) : rows; }
function renderResults() {
  const c = $('#fResC'), n = node(S.results);
  if (!n) { c.innerHTML = ''; return; }
  const cols = colsOf(n), all = rowsOf(n) || [], fr = filtered(n), shown = fr.slice(0, S.resShown);
  const H = S.resH || Math.round($('#fMain').clientHeight * 0.55);
  let body;
  if (S.resTab === 'table') body = `<div class="rmain"><div class="tbl-wrap" id="fTbl"><table class="fdt"><thead><tr><th>#</th>${cols.map(k => `<th>${ic(FICON[k] || 'doc', 12)} ${fieldLabel(k)}</th>`).join('')}</tr><tr class="flt"><td></td>${cols.map(k => `<td><input data-rf="${k}" value="${esc(S.resFilters[k] || '')}" placeholder="מכיל..."></td>`).join('')}</tr></thead>
      <tbody>${shown.map((r, i) => `<tr data-ri="${i}" class="${S.resSel === i ? 'sel' : ''}"><td class="num">${i + 1}</td>${cols.map(k => `<td>${esc(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
      <div class="rleft">ⓘ מוצגות ${shown.length.toLocaleString('he-IL')}/${fr.length.toLocaleString('he-IL')} רשומות${fr.length !== all.length ? ` (מסונן מתוך ${all.length.toLocaleString('he-IL')})` : ''}</div>`;
  else if (S.resTab === 'general') body = `<div style="padding:10px 16px;line-height:2"><b>קובייה:</b> ${esc(titleOf(n))}<br><b>רשומות:</b> ${all.length.toLocaleString('he-IL')}<br><b>עמודות:</b> ${cols.map(k => fieldLabel(k)).join(' · ')}<br><b>זמן ריצת המארז:</b> ${((S.run.elapsed || 0) / 1000).toFixed(2)} שניות</div>`;
  else if (S.resTab === 'data') body = `<div style="padding:10px 16px;flex:1;overflow:auto"><div class="fcode" style="max-height:none">${esc(JSON.stringify(all.slice(0, 15).map(r => Object.fromEntries(cols.map(k => [fieldLabel(k), r[k]]))), null, 2))}</div></div>`;
  else body = `<div style="padding:12px 16px;display:flex;flex-direction:column;gap:10px;align-items:flex-start"><button class="fbtn-o" data-ra="csv">${ic('download', 14)} ייצוא התוצאות לקובץ CSV (אקסל)</button><button class="fbtn-o" data-ra="doc">📄 הוספת קוביית "הפקת מסמך" מחוברת לתוצאות</button><button class="fbtn-o" data-ra="ans">📊 הוספת הוויזואליזציות לתשובת המארז</button></div>`;
  c.innerHTML = `<div id="fRes" style="height:${H}px"><div class="rsplit"></div><button class="rtab" data-ra="close">כלל תוצאות הקובייה ${ic('chevD', 13)}</button>
    <div class="rh">כלל תוצאות הקובייה "${esc(titleOf(n))}"<button class="res-close" data-ra="close" aria-label="סגירת מסך התוצאות" title="סגירת מסך התוצאות">${ic('x', 15)}</button></div><div class="rtabs2">${[['general', 'כללי'], ['table', 'טבלה'], ['data', 'דאטא'], ['fu', 'פעולות המשך']].map(([k, l]) => `<span class="t ${S.resTab === k ? 'on' : ''}" data-rt="${k}">${l}</span>`).join('')}</div><div class="rbody">${body}</div></div>
    <div id="fViz" style="bottom:${H + 6}px"><div class="vh"><span style="font-weight:600">תוצאות הקובייה</span><span class="ftag">${esc(titleOf(n))}</span></div><div class="vh" style="padding-top:0"><button class="fplus" data-ra="addviz" data-tip="הוספת ויזואליזציה">+</button><button class="fbtn-o" data-ra="img">יצא כתמונה ${ic('download', 13)}</button><span style="color:#3fb8c0">${ic('palette', 16)}</span></div><div id="fVizCards"></div></div>`;
  renderVizCards();
  const res = $('#fRes');
  res.onclick = e => {
    const rt = e.target.closest('[data-rt]'); if (rt) { S.resTab = rt.dataset.rt; renderResults(); return; }
    const ra = e.target.closest('[data-ra]'); if (ra) return resAction(ra.dataset.ra, n);
    const tr = e.target.closest('tr[data-ri]'); if (tr) { S.resSel = +tr.dataset.ri; $$('tr[data-ri]', res).forEach(x => x.classList.toggle('sel', x === tr)); focusMap(shown[S.resSel]); }
  };
  res.oninput = e => { const k = e.target.dataset.rf; if (!k) return; S.resFilters[k] = e.target.value; S.resShown = 100; const pos = e.target.selectionStart; renderResults(); const i = $(`[data-rf="${k}"]`); i.focus(); i.setSelectionRange(pos, pos); };
  $('#fTbl')?.addEventListener('scroll', e => { const w = e.target; if (w.scrollTop + w.clientHeight > w.scrollHeight - 30 && S.resShown < fr.length) { const t = w.scrollTop; S.resShown += 100; renderResults(); $('#fTbl').scrollTop = t; } });
  $('#fViz').onclick = e => { const ra = e.target.closest('[data-ra]'); if (ra) resAction(ra.dataset.ra, n, ra); const x = e.target.closest('[data-vx]'); if (x) { S.viz[n.id].splice(+x.dataset.vx, 1); renderVizCards(); } const an = e.target.closest('[data-van]'); if (an) { S.answer.push({ node: n.id, ...S.viz[n.id][+an.dataset.van] }); toast('נוסף לתשובת המארז 📊'); } };
  $('.rsplit', res).onmousedown = e => {
    e.preventDefault(); const top = $('#fMain').getBoundingClientRect().top, mh = $('#fMain').clientHeight;
    const mv = ev => { S.resH = Math.max(120, Math.min(mh - 140, mh - (ev.clientY - top))); res.style.height = S.resH + 'px'; $('#fViz').style.bottom = (S.resH + 6) + 'px'; };
    const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); vizMaps.forEach(m => m.invalidateSize()); };
    window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
  };
}
function resAction(a, n, el) {
  if (a === 'close') return closeResults();
  if (a === 'img') return toast('התמונה יוצאה 🖼️');
  if (a === 'csv') {
    const cols = colsOf(n), rows = rowsOf(n) || [];
    const csv = '﻿' + [cols.map(k => fieldLabel(k)).join(','), ...rows.map(r => cols.map(k => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const a2 = document.createElement('a'); a2.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a2.download = `${titleOf(n)}.csv`; a2.click(); return toast('הקובץ ירד ✔');
  }
  if (a === 'doc') { const before = S.nodes.length; addNode('doc', n.x - 420, n.y); if (S.nodes.length > before) connect({ n: n.id, p: 'all' }, { n: S.nodes.at(-1).id, p: 'src' }); return; }
  if (a === 'ans') { (S.viz[n.id] || []).forEach(v => S.answer.push({ node: n.id, ...v })); return toast(S.viz[n.id]?.length ? 'הוויזואליזציות נוספו לתשובה 📊' : 'הוסיפו קודם ויזואליזציה עם +'); }
  if (a === 'addviz') return vizMenu(n, el);
}
function vizMenu(n, anchor) {
  $('.vmenu')?.remove();
  const cols = colsOf(n), hasAir = cols.includes('actual') || cols.includes('planned');
  let type = hasAir ? 'map' : 'bar';
  const def = cols.includes('actual') ? 'actual' : cols.includes('city') ? 'city' : cols[0];
  const m = h(`<div class="vmenu"><h5>הוספת ויזואליזציה</h5><div class="vt">${[['bar', '📊 עמודות'], ['pie', '🥧 עוגה'], ...(hasAir ? [['map', '🗺️ מפת טיסות']] : [])].map(([k, l]) => `<button data-vt="${k}" class="${k === type ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div id="vField" class="${type === 'map' ? 'hidden' : ''}"><label style="font-size:12px;font-weight:600">קבץ לפי</label><select class="finp" id="vF">${cols.map(k => `<option value="${k}" ${k === def ? 'selected' : ''}>${fieldLabel(k)}</option>`).join('')}</select></div>
    <button class="fbtn-p" style="width:100%;margin-top:10px" id="vOk">הוספה</button></div>`);
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect(); m.style.top = (r.bottom + 6) + 'px'; m.style.left = r.left + 'px';
  m.onclick = e => { const b = e.target.closest('[data-vt]'); if (b) { type = b.dataset.vt; $$('[data-vt]', m).forEach(x => x.classList.toggle('on', x === b)); $('#vField', m).classList.toggle('hidden', type === 'map'); } };
  $('#vOk', m).onclick = () => { S.viz[n.id].unshift({ type, field: $('#vF', m).value }); m.remove(); renderVizCards(); if (S.mission === 'final' && n.def === 'compare') { S.flags.viz = true; tick(); } fx('pop'); };
  setTimeout(() => document.addEventListener('mousedown', function off(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('mousedown', off); } }), 0);
}
let vizMaps = [];
function renderVizCards() {
  const n = node(S.results), box = $('#fVizCards'); if (!box || !n) return;
  vizMaps.forEach(m => m.remove()); vizMaps = [];
  const list = S.viz[n.id] || [];
  box.innerHTML = list.length ? list.map((v, i) => `<div class="wcard"><div class="wh"><span>${v.type === 'map' ? '🗺️ מפת טיסות' : `${v.type === 'pie' ? '🥧' : '📊'} לפי ${fieldLabel(v.field)}`}</span><span style="display:flex;gap:8px"><span class="flnk" data-van="${i}">+ לתשובה</span><span style="cursor:pointer" data-vx="${i}">${ic('x', 13)}</span></span></div><div class="wb" data-vi="${i}"></div></div>`).join('')
    : `<div style="padding:24px;text-align:center;color:#999;line-height:1.7">אין ויזואליזציות עדיין<br>לחצו <b>+</b> כדי להוסיף גרף או מפה</div>`;
  list.forEach((v, i) => drawViz($(`[data-vi="${i}"]`, box), rowsOf(n) || [], v));
}
function groupCount(rows, f) { const c = {}; rows.forEach(r => c[r[f]] = (c[r[f]] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1]); }
function chartGroups(rows, field) { return rows.length && rows.every(r => Number.isFinite(r.count)) ? rows.map(r => [r[field], r.count]) : groupCount(rows, field); }
const PAL = ['#3fc1c9', '#7986cb', '#ffb74d', '#ef5350', '#81c784', '#ba68c8', '#4db6ac', '#ffd54f', '#90a4ae', '#f06292'];
function barsSvg(ent, max = 12) { const e = ent.slice(0, max), mx = Math.max(1, ...e.map(x => x[1])); return `<div class="vbars">${e.map(([k, v]) => `<div class="br"><span title="${esc(k)}">${esc(k)}</span><i style="width:${Math.max(4, v / mx * 200)}px"></i><b>${v}</b></div>`).join('')}${ent.length > max ? `<div style="font-size:10.5px;color:#999">+ עוד ${ent.length - max} ערכים</div>` : ''}</div>`; }
function pieSvg(ent) {
  const e = ent.slice(0, 8), tot = e.reduce((a, b) => a + b[1], 0) || 1; let a0 = -Math.PI / 2;
  const sl = e.map(([k, v], i) => { const a1 = a0 + v / tot * Math.PI * 2, L = a1 - a0 > Math.PI ? 1 : 0; const p = `M60 60 L${60 + 55 * Math.cos(a0)} ${60 + 55 * Math.sin(a0)} A55 55 0 ${L} 1 ${60 + 55 * Math.cos(a1)} ${60 + 55 * Math.sin(a1)}Z`; a0 = a1; return `<path d="${p}" fill="${PAL[i % 10]}" stroke="#fff"/>`; }).join('');
  return `<div style="display:flex;align-items:center;gap:12px;padding:8px 12px"><svg width="120" height="120" viewBox="0 0 120 120">${e.length === 1 ? `<circle cx="60" cy="60" r="55" fill="${PAL[0]}"/>` : sl}</svg><div style="font-size:11px;line-height:1.7">${e.map(([k, v], i) => `<div><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${PAL[i % 10]}"></span> ${esc(k)} – <b>${v}</b> (${Math.round(v / tot * 100)}%)</div>`).join('')}</div></div>`;
}
function drawViz(el, rows, v, mapList = vizMaps) {
  if (v.type === 'bar') { el.style.overflow = 'auto'; el.innerHTML = barsSvg(chartGroups(rows, v.field)); return; }
  if (v.type === 'pie') { el.innerHTML = pieSvg(chartGroups(rows, v.field)); return; }
  if (!window.L) { drawLocalFlightMap(el, rows); return; }
  const L = window.L;
  const map = L.map(el, { zoomControl: false, attributionControl: false });
  mapList.push(map); drawFlightMap(map, rows, L);
  setTimeout(() => map.invalidateSize(), 60);
  el._map = map;
}
function drawLocalFlightMap(el, rows) {
  const codes = Object.keys(FL.AP), lats = codes.map(c => FL.AP[c][1]), lons = codes.map(c => FL.AP[c][2]);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats), minLon = Math.min(...lons), maxLon = Math.max(...lons);
  const point = c => {
    const ap = FL.AP[c]; if (!ap) return null;
    return { x: 40 + (ap[2] - minLon) / (maxLon - minLon) * 720, y: 30 + (maxLat - ap[1]) / (maxLat - minLat) * 360 };
  };
  const pairs = {}, counts = {}, airports = {};
  rows.forEach(r => {
    const o = FL.codeOf(r.origin || ''), p = FL.codeOf(r.planned || ''), a = FL.codeOf(r.actual || '');
    if (FL.AP[o]) airports[o] = true;
    if (FL.AP[p]) airports[p] = true;
    if (FL.AP[a]) { counts[a] = (counts[a] || 0) + 1; airports[a] = true; }
    if (FL.AP[o] && FL.AP[a]) { const k = `${o}>${a}>${FL.AP[p] ? p : ''}`; pairs[k] = (pairs[k] || 0) + 1; }
  });
  const line = (from, to, color, dash, width) => {
    const a = point(from), b = point(to); if (!a || !b) return '';
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${color}" stroke-width="${width}"${dash ? ' stroke-dasharray="5 5"' : ''} opacity=".8"/>`;
  };
  const routeLines = Object.entries(pairs).map(([k, count]) => {
    const [o, a, p] = k.split('>');
    return `${p && p !== a ? line(o, p, '#90a4ae', true, 1.5) : ''}${line(o, a, p && p !== a ? '#ef5350' : '#3fb8c0', false, 1.5 + Math.min(5, count))}`;
  }).join('');
  const grid = Array.from({ length: 5 }, (_, i) => {
    const x = 40 + i * 180, y = 30 + i * 90;
    return `<path d="M${x} 30V390M40 ${y}H760" stroke="#dce6e8" stroke-width="1"/>`;
  }).join('');
  const markers = Object.keys(airports).map(c => {
    const p = point(c), count = counts[c] || 0;
    return `<g><title>${esc(FL.AP[c][0])} (${c})${count ? ` – ${count} נחיתות` : ''}</title><circle cx="${p.x}" cy="${p.y}" r="${4 + Math.min(8, Math.sqrt(count) * 2)}" fill="#ffc800" stroke="#1f2340" stroke-width="1"/><text x="${p.x + 7}" y="${p.y - 6}" font-size="10" fill="#1f2340">${esc(c)}</text></g>`;
  }).join('');
  el._map = null;
  el.innerHTML = `<svg viewBox="0 0 800 420" role="img" aria-label="מפת טיסות לפי קואורדינטות" style="width:100%;height:100%;min-height:220px;background:#f6fafb"><rect x="0" y="0" width="800" height="420" fill="#f6fafb"/>${grid}${routeLines}${markers}</svg>`;
}
function drawFlightMap(map, rows, L) {
  const g = L.featureGroup().addTo(map), pairs = {}, cnt = {};
  rows.forEach(r => {
    const o = FL.codeOf(r.origin || ''), p = FL.codeOf(r.planned || ''), a = FL.codeOf(r.actual || '');
    if (a) cnt[a] = (cnt[a] || 0) + 1;
    if (o && a) { const k = o + '>' + a + '>' + (p || ''); pairs[k] = (pairs[k] || 0) + 1; }
  });
  const ll = c => [FL.AP[c][1], FL.AP[c][2]];
  Object.entries(pairs).forEach(([k, v]) => {
    const [o, a, p] = k.split('>');
    if (p && p !== a) L.polyline([ll(o), ll(p)], { color: '#90a4ae', weight: 1.5, dashArray: '5 5' }).addTo(g);
    L.polyline([ll(o), ll(a)], { color: p && p !== a ? '#ef5350' : '#3fb8c0', weight: 1.5 + Math.min(5, v), opacity: .8 }).bindTooltip(`${FL.AP[o][0]} ← ${FL.AP[a][0]}${p && p !== a ? `<br>תוכנן: ${FL.AP[p][0]}` : ''}<br><b>${v} טיסות</b>`).addTo(g);
  });
  Object.entries(cnt).forEach(([c, v]) => L.circleMarker(ll(c), { radius: 4 + Math.min(10, Math.sqrt(v) * 2), color: '#1f2340', weight: 1, fillColor: '#ffc800', fillOpacity: .9 }).bindTooltip(`${FL.AP[c][0]} – ${v} נחיתות`).addTo(g));
  if (g.getLayers().length) map.fitBounds(g.getBounds(), { padding: [12, 12] }); else map.setView([33, 30], 4);
  map._g = g;
}
function focusMap(r) {
  if (!r) return;
  const el = $('#fVizCards .wb'); const map = el?._map; if (!map) return;
  const o = FL.codeOf(r.origin || ''), a = FL.codeOf(r.actual || ''); if (!o || !a) return;
  map.flyToBounds(window.L.latLngBounds([[FL.AP[o][1], FL.AP[o][2]], [FL.AP[a][1], FL.AP[a][2]]]), { padding: [30, 30], duration: .8 });
}
function renderAnswer() {
  let a = $('#fAns'); if (!a) { a = h('<div id="fAns"></div>'); $('#fMain').appendChild(a); }
  a._maps?.forEach(m => m.remove());
  a._maps = [];
  a.innerHTML = S.answer.length ? `<div class="adash">${S.answer.map((v, i) => `<div class="acard"><div style="padding:8px 12px;font-weight:600;display:flex;align-items:center;gap:8px"><span style="flex:1">${esc(titleOf(node(v.node) || { def: 'doc', params: {} }))} | ${v.type === 'map' ? 'מפת טיסות' : 'לפי ' + fieldLabel(v.field)}</span><button class="fbtn-o" data-answer-remove="${i}" aria-label="הסרת גרף" title="הסרת גרף">✕</button></div><div class="wb" style="flex:1;position:relative" data-ai="${i}"></div></div>`).join('')}</div>`
    : `<div style="text-align:center;color:#888;padding-top:80px;line-height:1.8">${MASCOT('think', 90)}<br>עדיין אין גרפים בתשובה.<br>לחצו על הכפתור הירוק <b>„צור גרף”</b> כדי לבחור קובייה וסוג גרף.</div>`;
  S.answer.forEach((v, i) => {
    const n = node(v.node), el = $(`[data-ai="${i}"]`, a);
    if (n && el) drawViz(el, rowsOf(n) || [], v, a._maps);
  });
  a.onclick = e => {
    const remove = e.target.closest('[data-answer-remove]');
    if (!remove) return;
    S.answer.splice(+remove.dataset.answerRemove, 1);
    renderAnswer();
  };
}
function openAnswerChartWizard() {
  const cubes = S.nodes.filter(n => D(n).kind !== 'ent' && colsOf(n).length && rowsOf(n) !== null);
  if (!cubes.length) { toast('הוסיפו קובייה והריצו את המארז כדי ליצור גרף'); return; }
  const m = modal(`<div style="padding:22px;width:min(420px,85vw)"><h3 style="margin:0 0 8px">יצירת גרף</h3><p style="color:#666;line-height:1.6;margin:0 0 14px">בחרו את הקובייה שממנה תרצו להציג נתונים.</p>
    <label style="font-weight:600">קובייה</label><select class="finp" id="answerCube">${cubes.map(n => `<option value="${esc(n.id)}">${esc(titleOf(n))}</option>`).join('')}</select>
    <button class="fbtn-p" id="answerNext" style="width:100%;margin-top:16px">המשך ליצירת דשבורד</button></div>`);
  $('#answerNext', m).onclick = () => {
    const n = node($('#answerCube', m).value);
    if (!n) { toast('לא נמצאה הקובייה שנבחרה'); return; }
    m.remove();
    openDashboardWizard(n);
  };
}
function openDashboardWizard(n) {
  const cols = colsOf(n), hasAir = cols.includes('actual') || cols.includes('planned');
  if (!cols.length) { toast('לקובייה שנבחרה אין שדות להצגה בגרף'); return; }
  const m = modal(`<div style="padding:22px;width:min(440px,85vw)"><h3 style="margin:0 0 8px">יצירת דשבורד</h3><p style="color:#666;line-height:1.6;margin:0 0 14px">${esc(titleOf(n))} · בחרו סוג גרף ושדה לקיבוץ.</p>
    <label style="font-weight:600">סוג גרף</label><select class="finp" id="answerType"><option value="bar">עמודות</option><option value="pie">פאי</option>${hasAir ? '<option value="map">מפת טיסות</option>' : ''}</select>
    <div id="answerFieldWrap"><label style="font-weight:600">הצגת נתונים לפי</label><select class="finp" id="answerField">${cols.map(k => `<option value="${esc(k)}">${esc(fieldLabel(k))}</option>`).join('')}</select></div>
    <button class="fbtn-p" id="answerSave" style="width:100%;margin-top:16px;background:#58cc02">שמירה והוספה לתשובה</button></div>`);
  const type = $('#answerType', m), fieldWrap = $('#answerFieldWrap', m);
  type.onchange = () => fieldWrap.classList.toggle('hidden', type.value === 'map');
  $('#answerSave', m).onclick = () => {
    const chartType = type.value, field = $('#answerField', m).value;
    if (chartType !== 'map' && !cols.includes(field)) { toast('בחרו שדה להצגה בגרף'); return; }
    S.answer.push({ node: n.id, type: chartType, field });
    m.remove();
    renderAnswer();
    toast('הגרף נוסף לתשובה 📊');
  };
}

/* ================= document ================= */
function docModel(n) {
  const rows = rowsOf(n) || [], cols = colsOf(n), p = n.params;
  const total = LAND.length, isFl = cols.includes('actual') && cols.includes('planned');
  const byActual = isFl ? groupCount(rows, 'actual') : [], byPlanned = isFl ? groupCount(rows, 'planned') : [];
  const byDay = isFl ? groupCount(rows, cols.includes('ldate') ? 'ldate' : 'sched') : [];
  const chartBy = p.chart || (cols.includes('actual') ? 'actual' : cols[0]);
  return { rows, cols, p, total, isFl, byActual, byPlanned, byDay, chartBy, chart: chartGroups(rows, chartBy) };
}
function docHtml(n) {
  const m = docModel(n), p = m.p, d = new Date().toLocaleDateString('he-IL');
  const tcols = m.isFl ? ['flight', 'airline', 'origin', 'planned', 'actual', 'landed'].filter(k => m.cols.includes(k)) : m.cols.slice(0, 6);
  const top = m.byActual.slice(0, 3).map(([k, v]) => `${k} (${v})`).join(', ');
  const peak = m.byDay.slice(0, 2);
  const background = m.isFl
    ? `במסגרת המעקב אחר תעבורה אווירית אזרחית נבחנו <b>${m.total.toLocaleString('he-IL')}</b> טיסות שתוכננו במהלך חודש מרץ 2026. מטרת הבדיקה: לזהות טיסות שנחתו ביעד שונה מהיעד שאליו תוכננו להגיע (הסטות).`
    : `המסמך מסכם את תוצאות המארז "${esc(M.pkg)}" וכולל ${m.rows.length.toLocaleString('he-IL')} רשומות.`;
  return `<div class="docpage"><div class="cls">${esc(p.cls)}</div>
    <div class="meta"><div>אל: <b>${esc(p.to)}</b><br>מאת: FLOW – הופק אוטומטית מהמארז "${esc(M.pkg)}"</div><div style="text-align:left">${d}</div></div>
    <h1>הנדון: ${esc(p.title)}</h1>
    <h2>1. רקע</h2><p>${background}</p>
    <h2>2. ממצאים עיקריים</h2><ul>
      <li>זוהו <b>${m.rows.length.toLocaleString('he-IL')}</b> ${m.isFl ? `טיסות שהוסטו – <b>${(m.rows.length / m.total * 100).toFixed(1)}%</b> מכלל הטיסות` : 'רשומות'}.</li>
      ${m.isFl && top ? `<li>השדות שקלטו הכי הרבה טיסות מוסטות: ${esc(top)}.</li>` : ''}
      ${m.isFl && m.byPlanned[0] ? `<li>היעד המתוכנן שהושפע הכי הרבה: <b>${esc(m.byPlanned[0][0])}</b> (${m.byPlanned[0][1]} טיסות).</li>` : ''}
      ${m.isFl && peak.length ? `<li>שיא ההסטות: ${peak.map(([k, v]) => `<b>${esc(String(k).slice(0, 10))}</b> (${v})`).join(' ו-')} – ריכוז חריג המעיד ככל הנראה על אירוע מזג אוויר או אירוע מבצעי.</li>` : ''}
    </ul>
    <div style="border:1px solid #ccc;padding:8px;margin:10px 0"><div style="font-weight:700;font-family:Rubik,Arial;font-size:13px;margin-bottom:4px">התפלגות לפי ${fieldLabel(m.chartBy)}</div>${barsSvg(m.chart, 10)}</div>
    <h2>3. פירוט ${m.isFl ? 'הטיסות' : 'הרשומות'}</h2>
    <table><tr><th>#</th>${tcols.map(k => `<th>${fieldLabel(k)}</th>`).join('')}</tr>${m.rows.slice(0, 30).map((r, i) => `<tr><td>${i + 1}</td>${tcols.map(k => `<td>${esc(r[k])}</td>`).join('')}</tr>`).join('')}</table>
    ${m.rows.length > 30 ? `<p style="font-size:13px">ועוד ${m.rows.length - 30} רשומות – מצורפות בקובץ הנתונים.</p>` : ''}
    <h2>4. המלצות</h2><ol>${m.isFl ? `<li>לבחון היערכות קרקעית (צוותים, חניה, הסעות) בשדות החלופיים ${esc(m.byActual.slice(0, 2).map(x => x[0]).join(' ו-'))} בימי מזג אוויר סוער.</li><li>לתחקר את ימי השיא ולבחון התרעה מוקדמת לחברות התעופה.</li>` : ''}<li>לתזמן את המארז לריצה קבועה כדי שהתוצאות יהיו מעודכנות.</li></ol>
    <div class="sig">בברכה,<br><b>FLOW</b> · מסמך שהופק אוטומטית בקוביית "הפקת מסמך"</div><div class="cls" style="margin-top:30px">${esc(p.cls)}</div></div>`;
}
function openDoc(n) {
  if (!n || !ranOk(n)) { toast('הריצו את המארז כדי להפיק את המסמך'); return; }
  const m = modal(`<div style="display:flex;gap:8px;padding:12px 16px;border-bottom:1px solid #eee;align-items:center"><b style="flex:1">📄 ${esc(n.params.title)}</b><button class="fbtn-o" id="dPrint">🖨️ הדפסה</button><button class="fbtn-o" id="dDl">${ic('download', 13)} הורדה</button></div><div class="docwrap">${docHtml(n)}</div>`);
  $('#dPrint', m).onclick = () => window.print();
  $('#dDl', m).onclick = () => { const html = `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><title>${esc(n.params.title)}</title><style>${[...document.styleSheets].map(s => { try { return [...s.cssRules].map(r => r.cssText).filter(t => t.includes('docpage') || t.includes('vbars')).join('\n'); } catch (e) { return ''; } }).join('\n')}</style><body style="background:#e9ebef">${docHtml(n)}</body></html>`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = `${n.params.title}.html`; a.click(); };
  if (!S.flags.docOpened) { S.flags.docOpened = true; setTimeout(tick, 400); }
}

/* ================= Kobi – the personal assistant ================= */
function say(html, actions = [], cls = '') { K.msgs.push({ who: 'bot', html, actions, cls }); if (!K.open) K.unread = true; renderKobi(); }
function normalizedAnswer(value) { return String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/[\s\u200e\u200f־,.:;!?'"׳״]/g, ''); }
function answerContainsAll(input, values) {
  const text = normalizedAnswer(input);
  return values.length > 0 && values.every(value => {
    const full = String(value), aliases = [...new Set([full, full.replace(/^ה/, '')])];
    return aliases.some(alias => text.includes(normalizedAnswer(alias)));
  });
}
function checkScenarioAnswer(raw) {
  if (!raw) return say('כתבו את התשובה שהגעתם אליה, ואז לחצו "בדקו".');
  K.scenarioAnswer = raw;
  K.msgs.push({ who: 'me', html: esc(raw) });
  const notReady = () => say('עדיין אי אפשר לבדוק את התשובה: בקנבס אין עדיין תוצאה מוכנה של התרחיש להשוואה. זו לא הודעה שהתשובה שגויה. השלימו את החיבורים וההרצה, ואז נסו שוב.');
  const respond = correct => say(correct
    ? '✅ התשובה נכונה ותואמת לתוצאות שהרצתם.'
    : '❌ התשובה לא נכונה. בדקו שוב את התוצאות ונסו תשובה אחרת. אם תרצו, בקשו מקובי להציג את דרך הפתרון.');
  const edgeSource = n => { const e = inEdge(n, 'src'); return e ? node(e.f) : null; };
  const joins = S.nodes.filter(n => n.def === 'join');
  if (S.scenario === 'welfare-district') {
    const welfare = has(S, 'welfare'), cities = has(S, 'cities'), join = joins.find(n => srcDefs(n).includes('welfare') && srcDefs(n).includes('cities'));
    const group = S.nodes.find(n => n.def === 'group' && n.params.field === 'district' && edgeSource(n)?.id === join?.id);
    if (!welfare || welfare.params.wstatus !== 'חסמים תפקודיים' || !join || join.params.key1 !== 'city' || join.params.key2 !== 'city' || !cities || !group || [welfare, cities, join, group].some(n => n.count == null)) return notReady();
    const rows = rowsOf(group) || [], complete = rows.length === 3 && rows.some(r => r.district === 'חיפה' && r.count === 2) && rows.some(r => r.district === 'המרכז' && r.count === 1) && rows.some(r => r.district === 'הדרום' && r.count === 1);
    if (!complete) return notReady();
    return respond(answerContainsAll(raw, ['חיפה', 'המרכז', 'הדרום']));
  }
  if (S.scenario === 'join-key-trap') {
    const idJoin = joins.find(n => n.params.key1 === 'id' && n.params.key2 === 'id');
    const cityJoin = joins.find(n => n.params.key1 === 'city' && n.params.key2 === 'city');
    if (!idJoin || !cityJoin || [idJoin, cityJoin].some(n => n.count == null) || idJoin.count !== 5 || cityJoin.count !== 22) return notReady();
    return respond(answerContainsAll(raw, ['5', '22']));
  }
  if (S.scenario === 'geo-filter') {
    const cities = has(S, 'cities'), geoEdge = cities && inEdge(cities, 'polygon'), geo = geoEdge && node(geoEdge.f);
    if (!cities || !geo || geo.def !== 'geo' || !geo.params.value || cities.count == null) return notReady();
    const cityNames = (rowsOf(cities) || []).map(r => r.city);
    if (!cityNames.length) return notReady();
    return respond(answerContainsAll(raw, cityNames));
  }
  if (S.scenario === 'flight-diversions') {
    const join = joins.find(n => n.params.key1 === 'fid' && n.params.key2 === 'fid' && srcDefs(n).includes('landings') && srcDefs(n).includes('routes'));
    const compare = S.nodes.find(n => n.def === 'compare' && n.params.op === 'ne' && [n.params.a, n.params.b].includes('planned') && [n.params.a, n.params.b].includes('actual') && edgeSource(n)?.id === join?.id);
    const group = S.nodes.find(n => n.def === 'group' && n.params.field === 'airline' && edgeSource(n)?.id === compare?.id);
    if (!join || !compare || !group || [join, compare, group].some(n => n.count == null)) return notReady();
    const rows = rowsOf(group) || [], top = Math.max(...rows.map(r => Number(r.count) || 0)), airlines = rows.filter(r => r.count === top).map(r => r.airline);
    if (!airlines.length) return notReady();
    return respond(answerContainsAll(raw, airlines));
  }
  if (S.scenario === 'hospital-districts') {
    const hospitals = has(S, 'hospitals'), cities = has(S, 'cities');
    const join = joins.find(n => n.params.key1 === 'city' && n.params.key2 === 'city' && srcDefs(n).includes('hospitals') && srcDefs(n).includes('cities'));
    const group = S.nodes.find(n => n.def === 'group' && n.params.field === 'district' && edgeSource(n)?.id === join?.id);
    if (!hospitals || !cities || !join || !group || [hospitals, cities, join, group].some(n => n.count == null)) return notReady();
    const rows = rowsOf(group) || [], top = Math.max(...rows.map(r => Number(r.count) || 0)), districts = rows.filter(r => r.count === top).map(r => r.district);
    if (!districts.length) return notReady();
    return respond(answerContainsAll(raw, districts));
  }
  return say('בחרו תרחיש בכרטיסי ארגז החול כדי שאוכל לבדוק את התשובה.');
}
function renderKobi() {
  const box = $('#kobi'); if (!box) return;
  if (!K.open) { box.innerHTML = `<button class="kbtn ${K.unread ? 'pulse' : ''}" data-ka="open" data-tip="קובי – מדריך ובדיקת תשובה">${MASCOT('happy', 54)}${K.unread ? '<span class="dot"></span>' : ''}</button>`; return; }
  const ci = curStep(), steps = M.steps, guide = M.guide || [], val = $('#kIn')?.value || '', answerVal = K.scenarioAnswer || '';
  box.innerHTML = `<div class="kcard"><div class="khead">${MASCOT(ci >= steps.length && steps.length ? 'party' : 'happy', 40)}<div><b>קובי</b><small>העוזר האישי שלכם ב-FLOW</small></div><button class="kx" data-ka="min" title="מזעור">—</button></div>
    <div class="kq">${M.question}</div>
    ${guide.length ? `<div class="ksteps kguide"><div class="kh" data-ka="guide">🧭 מדריך לתרגול${ic(K.guideOpen ? 'chevU' : 'chevD', 12)}</div>${K.guideOpen ? `<div class="kl">${guide.map((step, i) => `<div class="kst"><span class="n">${i + 1}</span><span>${esc(step)}</span></div>`).join('')}</div>` : ''}</div>` : ''}
    ${S.scenario ? `<div class="kanswer"><label for="scenarioAnswer">יש לכם תשובה? כתבו כאן לבדיקה</label><div class="kanswer-row"><input id="scenarioAnswer" value="${esc(answerVal)}" placeholder="כתבו תשובה..."><button data-ka="checkAnswer">בדקו</button></div><small>כדאי להריץ קודם ולבדוק את התוצאות בקנבס. הבדיקה לא תחשוף את הפתרון.</small>${!K.guideOpen ? '<button class="kanswer-guide" data-ka="showScenarioGuide">🧭 הציגו לי את דרך הפתרון</button>' : ''}</div>` : ''}
    ${steps.length ? `<div class="ksteps"><div class="kh" data-ka="steps">📋 המשימה<span class="bar"><i style="width:${Math.min(ci, steps.length) / steps.length * 100}%"></i></span><span style="font-size:11px;color:#777">${Math.min(ci, steps.length)}/${steps.length}</span>${ic(K.stepsOpen ? 'chevU' : 'chevD', 12)}</div>
      ${K.stepsOpen ? `<div class="kl">${steps.map((s, i) => `<div class="kst ${i < ci ? 'done' : i === ci ? 'cur' : ''}"><span class="n">${i < ci ? '✓' : i + 1}</span><span>${s.t}</span></div>`).join('')}</div>` : `<div class="kl" style="max-height:none">${steps[ci] ? `<div class="kst cur"><span class="n">${ci + 1}</span><span>${steps[ci].t}</span></div>` : ''}</div>`}</div>` : ''}
    <div class="kchat" id="kChat">${K.msgs.map(m => `<div class="km ${m.who} ${m.cls || ''}">${m.html}${m.actions?.length ? `<div class="kact">${m.actions.map(([l, a], ai) => `<button data-ka="${a}" ${m.answered != null ? 'disabled' : ''} style="${m.answered === ai ? 'background:#58cc02;color:#fff;border-color:#58cc02' : m.answered != null ? 'opacity:.45' : ''}">${l}</button>`).join('')}</div>` : ''}</div>`).join('')}${K.typing ? '<div class="km bot"><span class="ktyping"><i></i><i></i><i></i></span></div>' : ''}</div>
    <div class="ksug">${suggestions().map(s => `<button data-ka="ask" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <div class="kin"><input id="kIn" placeholder="שאלו את קובי כל דבר..." value="${esc(val)}"><button data-ka="send">➤</button></div></div>`;
  const ch = $('#kChat'); ch.scrollTop = ch.scrollHeight;
  $('#kIn').onkeydown = e => { if (e.key === 'Enter') kobiAction('send'); e.stopPropagation(); };
  const answerInput = $('#scenarioAnswer');
  if (answerInput) {
    answerInput.oninput = e => { K.scenarioAnswer = e.target.value; };
    answerInput.onkeydown = e => { if (e.key === 'Enter') kobiAction('checkAnswer'); e.stopPropagation(); };
  }
}
function suggestions() {
  const s = [];
  if (S.mission === 'sandbox') {
    const scenarioQuestions = {
      'welfare-district': ['איך מסננים לחסמים תפקודיים?', 'איך מחברים רווחה לערים?', 'מה לבדוק בתוצאה?'],
      'join-key-trap': ['איך מחברים לפי תעודת זהות?', 'איך מחברים לפי עיר?', 'למה מספר השורות גדל?'],
      'geo-filter': ['איך בוחרים אזור?', 'איך מחברים את האזור לערים?', 'מה אמור לחזור ברמת הגולן?'],
      'flight-diversions': ['לפי מה מחברים את הטיסות?', 'איך מסננים הסטות?', 'איך מקבצים לפי חברת תעופה?'],
      'hospital-districts': ['איך מחברים בתי חולים לערים?', 'איך מקבצים בתי חולים לפי מחוז?', 'איך בודקים שמספר הרשומות הגיוני?']
    };
    if (scenarioQuestions[S.scenario]) return scenarioQuestions[S.scenario];
    return ['איך מתחילים בקנבס?', 'איך מחברים קוביות?', 'איך בודקים את התוצאות?'];
  }
  if (S.mission === 'final' && has(S, 'landings') && !S.flags.asked) s.push('איפה הקובייה של נתיבי הטיסות?');
  if (curStep() < M.steps.length) s.push('מה עושים עכשיו?');
  if (has(S, 'join') && S.mission === 'final' && has(S, 'join').params.key !== 'fid') s.push('לפי מה לחבר את ה-JOIN?');
  if (S.mission === 'final' && S.flags.sampleRoutesUnlocked && !has(S, 'compare')) s.push('איך משווים בין שני שדות?');
  if (!s.length) s.push('מה זה JOIN?');
  return s.slice(0, 3);
}
function kobiAction(a, el) {
  if (a === 'open') { K.open = true; K.unread = false; return renderKobi(); }
  if (a === 'min') { K.open = false; return renderKobi(); }
  if (a === 'steps') { K.stepsOpen = !K.stepsOpen; return renderKobi(); }
  if (a === 'guide') { K.guideOpen = !K.guideOpen; return renderKobi(); }
  if (a === 'showScenarioGuide') { K.guideOpen = true; return renderKobi(); }
  if (a === 'checkAnswer') return checkScenarioAnswer(($('#scenarioAnswer')?.value || K.scenarioAnswer || '').trim());
  if (a === 'show') return showMe();
  if (a === 'auto') { const st = M.steps[curStep()]; if (st?.auto) { st.auto(); setTimeout(tick, 300); } return; }
  if (a.startsWith('hint')) { const st = M.steps[+a.slice(4)]; return st && say('💡 ' + st.hint, [['👀 הראה לי', 'show']]); }
  if (a === 'req') return openRequirement();
  if (a.startsWith('quiz')) { const [qi, i] = a.slice(4).split('_').map(Number); return quizAnswer(qi, i, el); }
  if (a === 'finish') { S.finished = true; window.FA_FX?.confetti(); return close(true); }
  if (a === 'sched') return schedule();
  if (a === 'ask' || a === 'send') {
    const q = a === 'ask' ? el.dataset.q : ($('#kIn')?.value || '').trim(); if (!q) return;
    K.msgs.push({ who: 'me', html: esc(q) }); if ($('#kIn')) $('#kIn').value = ''; K.typing = true; renderKobi();
    setTimeout(() => { K.typing = false; answer(q); }, 650);
  }
}
function answer(q) {
  const t = q.replace(/[?!.,]/g, '');
  if (S.mission === 'first' && /רק חיפה|4 רשומות|ארבע רשומות|ערים/.test(t)) return say('🏙️ בתרגול הקובייה הראשונה מסננים את משרד הרווחה לחיפה. ארבע הרשומות הן ארבעה אנשים שגרים בחיפה, לא ארבע ערים שונות; לכן חיבור שדה "עיר מגורים" לקוביית הערים יחזיר רק את חיפה. כדי לראות ערים אחרות, הסירו את סינון חיפה.');
  if (S.mission === 'sandbox') {
    if (/דרך.*פתרון|איך פותרים|(?:הראו|הציגו|תראו|תראה|תראי|הראה|הראי) לי.*דרך/.test(t)) {
      K.guideOpen = true;
      renderKobi();
      return say('🧭 פתחתי את מדריך הפתרון. עברו על השלבים ובנו את המארז בקצב שלכם.');
    }
    if (/מה עושים|עכשיו|תקוע|עזרה|רמז|מתחיל|מתחילים/.test(t)) return say('🧭 פתחו את "מדריך לתרגול" שמעל השיחה עם קובי. הוא מפרט את הצעדים לתרחיש הזה; התחילו בשלב הראשון, ואפשר לפתוח את המדריך שוב בכל רגע.');
    if (S.scenario === 'welfare-district') {
      if (/רק חיפה|רק את חיפה|כל הערים|לא את הכל|לא הכל/.test(t)) return say('🔗 זה צפוי ש-INNER JOIN לא יחזיר את כל יישובי המאגר — הוא משאיר רק ערים שיש להן התאמה ברווחה. אם מופיעה רק חיפה, בדקו שבקוביית הרווחה לא נשאר סינון "עיר מגורים = חיפה", ושחיברתם את "כל תוצאות הקובייה" של הרווחה ושל הערים בנפרד לשני קלטי ה-JOIN. חיבור הרווחה ישירות לקלט העיר בקוביית הערים מסנן את מאגר הערים.');
      if (/סטטוס|חסמים|סינון/.test(t)) return say('🔎 לחצו פעמיים על "מצב אישי - משרד הרווחה", ואז בפרמטרים בחרו בשדה "סטטוס אישי" את "חסמים תפקודיים".');
      if (/חבר|ערים|join|מחוז/i.test(t)) return say('🔗 חברו את "כל תוצאות הקובייה" של הרווחה ושל "ערים בישראל" ל-JOIN. בחרו "עיר מגורים" מול "שם היישוב"; אחר כך קבצו את התוצאה לפי "מחוז".');
      if (/תוצאה|רשומות|מספר|מחוז/.test(t)) return say('✅ בדקו את התג הירוק אחרי ה-JOIN, ואז פתחו את טבלת הקיבוץ כדי לראות אילו מחוזות מופיעים ומה הספירה בכל אחד.');
    }
    if (S.scenario === 'join-key-trap') {
      if (/תעודת|מזהה/.test(t)) return say('🔑 ב-JOIN הראשון בחרו "תעודת זהות" בשני הצדדים, הריצו ובדקו את התג הירוק ואת הטבלה.');
      if (/עיר|גדל|שורות|למה/.test(t)) return say('🪤 ב-JOIN השני בחרו "עיר מגורים" בשני הצדדים. השוו לתוצאה לפי תעודת זהות; עיר אינה מפתח ייחודי, כי כמה אנשים מאותה עיר יכולים להתאים זה לזה.');
      if (/תוצאה|השוו|שני/.test(t)) return say('➕ צרו שני JOIN-ים שמחוברים לאותן קוביות: הראשון לפי תעודת זהות והשני לפי עיר מגורים. השוו את התגים הירוקים ואת הטבלאות.');
    }
    if (S.scenario === 'geo-filter') {
      if (/רמת הגולן|אמור לחזור|תוצאה/.test(t)) return say('🗺️ הריצו פעם אחת עם "צפון" ופעם נוספת עם "רמת הגולן", ואז השוו בין רשימות היישובים בטבלה. בדקו שהישות מחוברת לקלט "פוליגון / אזור".');
      if (/בחר|בוחר|אזור|פוליגון/.test(t)) return say('📍 הוסיפו "אזור גיאוגרפי (פוליגון)", לחצו עליו פעמיים ובחרו אזור. חשוב לחבר את הישות לקלט "פוליגון / אזור" של "ערים בישראל" — בחירה לבדה לא מסננת.');
      if (/חבר|ערים/.test(t)) return say('🔌 גררו קו מפלט ישות האזור אל הקלט "פוליגון / אזור" בקוביית "ערים בישראל", ואז הריצו.');
    }
    if (S.scenario === 'flight-diversions') {
      if (/לפי מה|מזהה|join|מחבר/i.test(t)) return say('✈️ חברו את "נחיתות בפועל" ואת "נתיבי טיסות" ל-JOIN ובחרו "מזהה טיסה" בשני הצדדים.');
      if (/מסננ|הסט|שונה/.test(t)) return say('⚖️ חברו "השוואת שדות" ל-JOIN והגדירו: "יעד מתוכנן" שונה מ"שדה נחיתה בפועל". כך נשארות רק ההסטות.');
      if (/קבצ|חברת תעופה|גרף/.test(t)) return say('📊 חברו "סינון וקיבוץ נתונים" לתוצאת ההשוואה ובחרו "חברת תעופה". הריצו כדי לראות ספירה לכל חברה.');
    }
  }
  if (/בית חולים|בתי חולים|בריאות/.test(t)) return say('🏥 בארגז החול יש מאגר בתי חולים עם נתוני דוגמה מקומיים בלבד. חברו אותו ל"ערים בישראל" לפי עיר, ואז קבצו לפי מחוז כדי להשוות את פיזור המוסדות.');
  if (/union|יוניאון|יוניון|איחוד/i.test(t) || (/הבדל/i.test(t) && /join|גויין|ג'וין|ג׳וין/i.test(t))) return say('🔗 <b>JOIN</b> משווה שדה מכל צד. INNER מחזיר רק התאמות; LEFT או RIGHT שומרים את כל הרשומות מהצד המתאים, ו-FULL OUTER שומר את כל הרשומות משני הצדדים. ➕ <b>UNION</b> מצרף רשומות של שתי קוביות בעלות מבנה דומה ומסיר רשומות זהות. JOIN מוסיף עמודות לרשומה; UNION מוסיף רשומות לרשימה.');
  if (/הפצ|מייל|צ.?אט|קארגו|מערכת זן/.test(t)) return say('📤 בחרו ב"טיפולי המשך" וחברו אליו את תוצאות הקובייה. בקארגו מזינים קישור לקובץ ובוחרים גיליון; בזן בוחרים קובץ יעד; במייל ובצ׳אט מגדירים נמען. ההפצה היא הדמיה מקומית בלבד – לא נשלח מידע בפועל.');
  if (/אזור|גיאוגר|פוליגון|רמת הגולן/.test(t)) return say('🗺️ ישות <b>אזור גיאוגרפי (פוליגון)</b> היא ערך נבחר, למשל "צפון" או "רמת הגולן". חברו את הפלט שלה לקלט "פוליגון / אזור" בקוביית "ערים בישראל"; הקובייה תחזיר רק יישובים ששייכים לאזור שנבחר.');
  if (/תג ירוק|מספר רשומות|מספר הרשומות|ספירה|הגיוני/.test(t)) return say('🔢 התג הירוק מציג את סך הרשומות. השוו אותו למספר הכולל שמופיע בתחתית מסך התוצאות, ולא רק לשורות שמוצגות כרגע; אם סיננתם את הטבלה, בדקו גם את הכיתוב "מסונן מתוך". סינון אמור להקטין או להשאיר את הכמות; JOIN לפי שדה לא ייחודי עלול להכפיל שורות; UNION מסיר כפילויות; וקיבוץ מציג שורה לכל קבוצה, עם מספר הרשומות בעמודת הספירה.');
  if (S.mission === 'sandbox' && /איך מתחילים|איך מחברים|איך בודקים|קנבס|תוצאות/.test(t)) return say('🧪 הוסיפו קוביות מהקטלוג. לחצו פעמיים על הקובייה עצמה כדי להזין פרמטרים; ⓘ פרטי הקובייה מציגים מידע בלבד. חברו פלט לקלט בגרירת הקו בין הנקודות, לחצו ▶ להרצה ובחרו "כל תוצאות הקובייה" כדי לבדוק את הטבלה.');
  const missing = /נתיב|תוכנ|מתוכנ|יעד|מסלול|תכנון/.test(t) || (/איפה|אין|חסר|לא מוצא|לא מצא/.test(t) && /קובי|קוביי|טיס/.test(t));
  if (S.mission === 'final' && missing && !S.unlocked.routes) {
    S.flags.asked = true;
    say('שאלה מצוינת! 🕵️ אין כרגע במארז קובייה עם נתיבי הטיסה. במערכת האמיתית אפשר להגיש דרישה דרך פורום "הכותל". בתרגיל נמשיך עם קוביית דוגמה מקומית, בלי להציג אותה כתוצאה של הגשה.', [['פתיחת הכותל / הכנת דרישה', 'req']]);
    return tick();
  }
  if (S.mission === 'final' && missing && S.unlocked.routes) return say('קוביית הדוגמה "נתיבי טיסות" זמינה בקטלוג ← מאגרים ← רשות שדות התעופה. היא מקומית לתרגול, ולא נוספה בעקבות הגשה לכותל.', [['👀 הראה לי', 'show']]);
  if (/מה עושים|עכשיו|תקוע|עזרה|רמז|הבא/.test(t)) {
    const st = M.steps[curStep()];
    if (!st) { if (M.quiz?.length && S.quizI < M.quiz.length) { say('כל הצעדים הושלמו ✅ נשארה רק השאלה:'); return askQuiz(); } return say('סיימתם הכל! 🎉 לחצו על "🎓 סיום המשימה" כדי לחזור לשיעור.', [['🎓 סיום המשימה', 'finish']]); }
    K.asks = (K.asks || 0) + 1;
    return say(`הצעד הבא: <b>${st.t}</b><br>${st.hint}`, [['👀 הראה לי', 'show'], ...(st.auto ? [['🪄 עשו את זה בשבילי', 'auto']] : [])]);
  }
  if (/מפתח|לפי מה|מזהה|join|ג'וין|ג׳וין|חיבור|לחבר/i.test(t) && S.mission === 'final') return say('🔑 ב-JOIN בוחרים שדה מקובייה 1 ושדה תואם מקובייה 2. בפרויקט הזה בחרו "מזהה טיסה" בשני הצדדים: הוא מזהה טיסה ביום מסוים, בניגוד ל"מספר טיסה" שחוזר בכל יום.');
  if (/join|ג'וין|ג׳וין|מיזוג/i.test(t)) return say('🔗 ב-JOIN בוחרים אילו שדות מכל קובייה יופיעו בפלט, ואז בוחרים שדה מקובייה 1 ושדה תואם מקובייה 2 לתנאי "שווה ל". שמות השדות לא חייבים להיות זהים; הערכים שלהם צריכים להתאים. נמצא ב"כלי עזר".');
  if (/השווא|שונה|שווה|להשוות/.test(t)) return say('⚖️ <b>השוואת שדות</b> (בכלי עזר) בודקת שני שדות באותה שורה ומשאירה רק שורות שעומדות בתנאי (שונה או שווה). למשל, אפשר להשוות יעד מתוכנן לנחיתה בפועל או להשוות מאפיינים של כל מאגר אחר.');
  if (/מסמך|דוח|דו"ח/.test(t)) return say('📄 <b>הפקת מסמך</b> נמצאת ב"טיפולי המשך". מחברים אליה תוצאות, מריצים – ומקבלים מסמך עם רקע, ממצאים, גרף, פירוט והמלצות. ואם תתזמנו את המארז – המסמך יופק לבד כל יום ⏰', [['⏰ לתזמון המארז', 'sched']]);
  if (/גרף|מפה|ויזואל|תרשים/.test(t)) return say('📊 בחרו קובייה ← <b>מסך התוצאות</b> ← כפתור <b>+</b> למעלה משמאל. אפשר ליצור גרף עמודות או עוגה מכל מאגר; מפת טיסות זמינה כשיש נתוני טיסות.');
  if (/הרצ|להריץ|ריצה/.test(t)) return say('▶ הכפתור הגדול באמצע הסרגל העליון מריץ את כל המארז לפי הסדר. ⏭ מריץ קובייה אחת, ↻ מתחיל מההתחלה.');
  if (/דריש|הכותל|בית תוכנה|בתי תוכנה/.test(t)) return say('🚀 בפורום משתמשי FLOW "הכותל" אפשר לפרסם צורך ולהגיש דרישה לקובייה. הלומדה יכולה לפתוח את הפורום, אבל אינה שולחת את הבקשה או מקבלת עדכוני סטטוס.', [['למעבר לכותל', 'req']]);
  if (/תודה|אחלה|מגניב|יפה/.test(t)) return say('בכיף! 😄 אני כאן.');
  say('הממ, לא בטוח שהבנתי 🤔 נסו לשאול על: JOIN, UNION, קיבוץ, אזורים גיאוגרפיים, בתי חולים, גרפים ומסמכים – או "מה עושים עכשיו?"');
}
function showMe() {
  const st = M.steps[curStep()]; if (!st) return;
  $$('.fhl').forEach(x => x.classList.remove('fhl'));
  const el = st.target(); if (!el) { toast(st.hint.replace(/<[^>]+>/g, '')); return; }
  el.classList.add('fhl'); el.scrollIntoView?.({ block: 'nearest' }); setTimeout(() => el.classList.remove('fhl'), 4500);
}
function curStep() { let i = 0; while (i < M.steps.length && M.steps[i].ok(S)) i++; return i; }
function tick() {
  if (!S) return;
  const ci = curStep();
  if (ci !== K.lastStep) {
    if (K.lastStep >= 0 && ci > K.lastStep) fx('step');
    K.lastStep = ci;
    const st = M.steps[ci];
    if (st && ci > 0) say(`✅ יפה! הצעד הבא: <b>${st.t}</b>`, [['💡 רמז', 'hint' + ci], ['👀 הראה לי', 'show'], ...(st.auto ? [['🪄 עשו את זה בשבילי', 'auto']] : [])]);
    else if (st) say(`נתחיל: <b>${st.t}</b>`, [['💡 רמז', 'hint0'], ['👀 הראה לי', 'show']]);
    else if (M.steps.length && !S.quizStarted) startQuiz();
  }
  // contextual warnings
  const j = has(S, 'join');
  if (j && j.params.key === 'flight' && ranOk(j) && !S.flags.warnFlight) { S.flags.warnFlight = true; say(`😱 שימו לב: ה-JOIN החזיר <b>${j.count.toLocaleString('he-IL')}</b> שורות – הרבה יותר מ-${LAND.length.toLocaleString('he-IL')} טיסות! זה כי "מספר טיסה" חוזר כל יום, וכל טיסה התחברה לטיסות של ימים אחרים. נסו מפתח ייחודי יותר…`, [], 'warn'); }
  const c = has(S, 'compare');
  if (S.mission === 'final' && c && c.params.op === 'eq' && ranOk(c) && !S.flags.warnEq) { S.flags.warnEq = true; say('🤔 "שווה ל" מחזיר את הטיסות שנחתו <b>בדיוק</b> איפה שתוכננו – ההפך ממה שאנחנו מחפשים.', [], 'warn'); }
  if (c && c.params.a && c.params.a === c.params.b && !S.flags.warnSame) { S.flags.warnSame = true; say('🙃 השוויתם שדה לעצמו – זה תמיד יהיה שווה. בחרו שני שדות שונים.', [], 'warn'); }
  if (S.mission === 'first' && has(S, 'welfare')?.params.city && has(S, 'welfare').params.city !== 'חיפה' && !S.flags.wc) { S.flags.wc = true; say('השאלה היא על <b>חיפה</b> 🙂', [], 'warn'); }
  renderKobi();
}
function buildFinalQuiz() {
  const c = has(S, 'compare'); const rows = rowsOf(c) || []; const n = rows.length;
  const top = groupCount(rows, 'actual'), day = groupCount(rows, 'ldate');
  const opts = (right, wrong) => { const o = [right, ...wrong.filter(w => w !== right)].slice(0, 4); return o.sort(() => Math.random() - .5); };
  const q1o = opts(String(n), [String(LAND.length), String(Math.round(n * 1.7)), String(Math.round(n / 2))]);
  const q2o = opts(top[0][0], top.slice(1, 4).map(x => x[0]));
  const q3o = opts(day[0][0], ['01/03/2026', '22/03/2026', '30/03/2026', day[2]?.[0]].filter(Boolean));
  return [{ q: 'כמה טיסות נחתו ביעד שונה מהמתוכנן?', opts: q1o, a: q1o.indexOf(String(n)) }, { q: 'איזה שדה קלט הכי הרבה טיסות מוסטות?', opts: q2o, a: q2o.indexOf(top[0][0]) }, { q: 'באיזה יום היו הכי הרבה הסטות?', opts: q3o, a: q3o.indexOf(day[0][0]) }];
}
function startQuiz() {
  S.quizStarted = true;
  if (S.mission === 'final') {
    M.quiz = buildFinalQuiz();
    const c = has(S, 'compare'), rows = rowsOf(c) || [], top = groupCount(rows, 'actual'), day = groupCount(rows, 'ldate');
    M.value = `🏆 <b>יצרתם ערך אמיתי!</b><br>מתוך ${LAND.length.toLocaleString('he-IL')} טיסות זיהיתם <b>${rows.length}</b> הסטות. ${esc(top[0][0])} קלט הכי הרבה, והשיא היה ב-${esc(day[0][0])} וב-${esc(day[1][0])} – כנראה סערה.<br><br>כשהמידע חסר, אפשר להגיש דרישה דרך פורום "הכותל". הקובייה שבה השתמשתם כאן היא דוגמה מקומית בלבד ואינה תוצאה של הגשה או פיתוח.`;
  }
  S.quizI = 0;
  say('🎉 כל הצעדים הושלמו! עכשיו בואו נוודא שהבנתם את התשובה:');
  askQuiz();
}
function askQuiz() { const q = M.quiz[S.quizI]; say(`🎯 <b>${q.q}</b>`, q.opts.map((o, i) => [o, `quiz${S.quizI}_${i}`])); K.msgs.at(-1).quiz = S.quizI; renderKobi(); }
function quizAnswer(qi, i, el) {
  const q = M.quiz[S.quizI]; if (!q || qi !== S.quizI || el.disabled) return;
  if (i === q.a) {
    fx('ok'); const msg = K.msgs.find(m => m.quiz === qi); if (msg) msg.answered = i;
    S.quizI++; renderKobi();
    setTimeout(() => { if (S.quizI < M.quiz.length) askQuiz(); else { window.FA_FX?.confetti(); fx('win'); say(M.value, [['🎓 סיום המשימה', 'finish'], ...(S.mission === 'final' && !S.flags.sched ? [['⏰ בונוס: תזמון יומי', 'sched']] : [])]); } }, 500);
  } else { el.style.background = '#ffdfe0'; el.style.borderColor = '#ff4b4b'; fx('bad'); say('לא בדיוק 🤔 הציצו במסך התוצאות או במסמך – התשובה שם.', [], 'warn'); }
}

/* ================= requirement screen ================= */
function openRequirement() {
  if ($('#freq')) return;
  const el = h(`<div id="freq"><div class="rq-in">
    <button class="fbtn-o" style="float:left" data-rq="back">✕ חזרה לקנבס</button>
    <div class="rq-hero" style="clear:both;margin-top:10px">${MASCOT('think', 120)}<div><h1>מגישים דרישה בכותל</h1><p>הכותל הוא פורום משתמשי FLOW. שם אפשר לפרסם צורך בקובייה, לשתף את השאלה ולבדוק אם משתמשים נוספים זקוקים לאותו מידע.</p></div></div>

    <div class="rq-sec"><div class="rq-vip"><span style="font-size:54px">🧱</span><div><h2 style="margin:0 0 6px">לפני שפותחים בקשה</h2><ul style="margin:0;line-height:1.8"><li>נסחו מה השאלה או ההחלטה שתרצו לקדם.</li><li>ציינו איזה מידע חסר ואילו שדות נחוצים.</li><li>הוסיפו תדירות עדכון ומי ישתמש בתוצאה.</li><li>בדקו אם כבר קיימת בקטלוג קובייה שעונה על הצורך.</li></ul></div></div></div>

    <div class="rq-sec"><h2>✍️ דוגמה לניסוח ממוקד</h2><div class="cmp"><div class="bad"><b>❌ כללי מדי:</b><br>"צריך מידע על טיסות"<br><small>לא ברור מה השאלה, אילו שדות נחוצים ולמה.</small></div>
      <div class="good"><b>✅ ממוקד:</b><br>"אני צריך לזהות טיסות שנחתו ביעד שונה מהמתוכנן. חסרים לי מזהה טיסה, יעד מתוכנן ושדה מוצא; המידע נדרש מדי יום כדי להפיק דוח הסטות."</div></div></div>

    <div class="rq-sec" style="text-align:center"><a class="fbtn-p" href="${esc(WALL_URL)}" target="_blank" rel="noopener noreferrer" data-rq="wall" style="display:inline-flex;align-items:center;gap:8px;padding:12px 20px;font-size:15px;text-decoration:none">מעבר למערכת הכותל ↗</a>
      <p class="hint" style="margin-top:12px">הקישור נפתח בלשונית חדשה. הלומדה אינה שולחת את הדרישה או מקבלת עדכוני סטטוס מהכותל.</p></div>

    ${S.mission === 'final' ? `<div class="rq-sec" style="text-align:center"><div class="tip">להמשך פרויקט הגמר אפשר להשתמש בקוביית הדוגמה המקומית "נתיבי טיסות". היא אינה נוצרת או נשלחת למערכת הכותל.</div>
      <button class="fbtn-p" id="continueSample" data-rq="sample" style="margin-top:10px;padding:11px 20px">המשך עם קוביית הדוגמה</button></div>` : ''}
  </div></div>`);
  document.body.appendChild(el);
  const continueSample = () => {
    if (S.mission !== 'final' || !S.flags.wallOpened) return false;
    S.unlocked.routes = true;
    S.flags.sampleRoutesUnlocked = true;
    S.catOpen['רשות שדות התעופה'] = true;
    S.panel = 'catalog';
    S.catTab = 'repos';
    el.remove();
    renderUI();
    renderSide();
    tick();
    return true;
  };
  el.addEventListener('click', e => {
    const r = e.target.closest('[data-rq]');
    if (!r) return;
    if (r.dataset.rq === 'back') { if (continueSample()) return; el.remove(); return; }
    if (r.dataset.rq === 'wall') {
      S.flags.wallOpened = true;
      tick();
      return;
    }
    if (r.dataset.rq === 'sample' && !continueSample()) toast('פתחו קודם את מערכת הכותל; אחר כך תוכלו להמשיך עם קוביית הדוגמה.');
  });
}

window.FA_BUILDER = { open };
})();
