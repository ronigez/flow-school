/* FLOW אקדמי – נתוני טיסות מדומים (בהשראת נתוני ADS-B ציבוריים). כל הנתונים בדויים. */
(function () {
'use strict';
let seed = 20260301;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = a => a[Math.floor(rnd() * a.length)];

const AP = {
  TLV: ['נתב"ג', 32.011, 34.886], ETM: ['רמון', 29.723, 35.011], HFA: ['חיפה', 32.809, 35.043],
  LCA: ['לרנקה', 34.875, 33.625], PFO: ['פאפוס', 34.718, 32.486], ATH: ['אתונה', 37.936, 23.947], SKG: ['סלוניקי', 40.520, 22.971],
  RHO: ['רודוס', 36.405, 28.086], AMM: ['עמאן', 31.723, 35.993], IST: ['איסטנבול', 41.275, 28.752], FCO: ['רומא', 41.800, 12.239],
  MXP: ['מילאנו מלפנסה', 45.630, 8.723], BGY: ['ברגמו', 45.669, 9.704], CDG: ['פריז שארל דה גול', 49.010, 2.548], ORY: ['פריז אורלי', 48.723, 2.379],
  LHR: ['לונדון הית\'רו', 51.470, -0.454], STN: ['לונדון סטנסטד', 51.885, 0.235], FRA: ['פרנקפורט', 50.037, 8.562], MUC: ['מינכן', 48.353, 11.786],
  VIE: ['וינה', 48.110, 16.570], BUD: ['בודפשט', 47.439, 19.262], WAW: ['ורשה', 52.166, 20.967], BCN: ['ברצלונה', 41.297, 2.078],
  JFK: ['ניו יורק JFK', 40.641, -73.778], EWR: ['ניוארק', 40.689, -74.174], DXB: ['דובאי', 25.253, 55.366]
};
const apName = c => `${AP[c][0]} (${c})`;
const AIRLINES = { LY: 'אל על', '6H': 'ישראייר', IZ: 'ארקיע', TK: 'טורקיש איירליינס', LH: 'לופטהנזה', W6: 'ויז אייר', FR: 'ריינאייר', U2: 'איזיג\'ט', AF: 'אייר פראנס', BA: 'בריטיש איירווייז', UA: 'יונייטד', FZ: 'פליידובאי', A3: 'אגאן', AZ: 'ITA', OS: 'אוסטריאן', LO: 'לוט', VY: 'וואלינג' };
// [airline, destination, flight number (outbound), departure hour from TLV]
const T = [
  ['LY', 'JFK', 1, 0.5], ['LY', 'JFK', 3, 13], ['LY', 'EWR', 27, 17], ['LY', 'LHR', 315, 7], ['LY', 'LHR', 317, 16], ['LY', 'CDG', 323, 8], ['LY', 'FCO', 381, 9],
  ['LY', 'ATH', 541, 10], ['LY', 'LCA', 581, 11], ['LY', 'MUC', 351, 6], ['LY', 'FRA', 353, 14], ['LY', 'VIE', 361, 12], ['LY', 'BUD', 2367, 6.5], ['LY', 'BCN', 395, 15],
  ['LY', 'DXB', 971, 23], ['LY', 'IST', 601, 18],
  ['6H', 'ATH', 81, 7], ['6H', 'RHO', 793, 9], ['6H', 'LCA', 761, 13], ['6H', 'SKG', 785, 8], ['IZ', 'LCA', 651, 6], ['IZ', 'PFO', 663, 10], ['IZ', 'BUD', 521, 5],
  ['TK', 'IST', 785, 4], ['TK', 'IST', 787, 15], ['LH', 'FRA', 687, 5], ['LH', 'MUC', 689, 16], ['W6', 'BUD', 2328, 20], ['W6', 'WAW', 2486, 21], ['FR', 'BGY', 6731, 19],
  ['FR', 'STN', 6735, 22], ['U2', 'MXP', 2232, 18], ['AF', 'CDG', 1621, 4], ['AF', 'CDG', 1657, 14], ['BA', 'LHR', 164, 15], ['UA', 'EWR', 91, 23], ['FZ', 'DXB', 1164, 2],
  ['A3', 'ATH', 931, 3], ['AZ', 'FCO', 807, 17], ['OS', 'VIE', 857, 4], ['LO', 'WAW', 152, 3], ['VY', 'BCN', 7832, 19],
  ['IZ', 'ETM', 101, 7], ['IZ', 'ETM', 103, 17], ['W6', 'ETM_BUD', 2341, 11], ['FR', 'ETM_BGY', 6811, 13], ['6H', 'HFA_LCA', 701, 9], ['6H', 'HFA_ATH', 711, 12], ['IZ', 'ETM_ATH', 691, 16], ['LY', 'ETM', 1051, 20]
];
const dist = (a, b) => Math.hypot(AP[a][1] - AP[b][1], (AP[a][2] - AP[b][2]) * Math.cos(AP[a][1] * Math.PI / 180));
const ALT = { TLV: ['ETM', 'LCA', 'ATH', 'AMM'], ETM: ['TLV', 'AMM'], HFA: ['TLV'], LHR: ['STN'], STN: ['LHR'], CDG: ['ORY'], ORY: ['CDG'], JFK: ['EWR'], EWR: ['JFK'], MXP: ['BGY'], BGY: ['MXP'], LCA: ['PFO'], PFO: ['LCA'], ATH: ['SKG', 'RHO'], MUC: ['VIE', 'FRA'], FRA: ['MUC'], IST: ['SKG'] };
const nearest = c => ALT[c] ? pick(ALT[c]) : Object.keys(AP).filter(x => x !== c).sort((a, b) => dist(c, a) - dist(c, b))[0];
const REG = { LY: ['4X-EKA', '4X-EKB', '4X-EDF', '4X-EHA', '4X-ERA', '4X-EKU'], '6H': ['4X-ABG', '4X-ABH', '4X-ABK'], IZ: ['4X-AGM', '4X-AGN', '4X-EMA'], TK: ['TC-JRA', 'TC-LSB'], LH: ['D-AIZR', 'D-AINK'], W6: ['HA-LZE', 'HA-LVK'], FR: ['EI-FIA', 'EI-HGX'], U2: ['G-EZTA'], AF: ['F-HEPA', 'F-GKXN'], BA: ['G-EUYB'], UA: ['N76021'], FZ: ['A6-FMC'], A3: ['SX-DGQ'], AZ: ['EI-DTF'], OS: ['OE-LBP'], LO: ['SP-LWF'], VY: ['EC-NAZ'] };

const z = n => String(n).padStart(2, '0');
const planned = [], landed = [];
for (let day = 1; day <= 30; day++) {
  T.forEach(([al, route, num, h]) => {
    let from = 'TLV', to = route;
    if (route.includes('_')) [from, to] = route.split('_');
    const legs = [[from, to, num, h], [to, from, num + 1, (h + 2 + dist(from, to) * 0.11 + 1) % 24]];
    legs.forEach(([o, d, n, dep]) => {
      const flight = `${al}${n}`, dur = 0.6 + dist(o, d) * 0.11;
      const arrH = dep + dur, dayShift = Math.floor(arrH / 24), dd = day + dayShift;
      if (dd > 30) return;
      const sched = `${z(dd)}/03/2026 ${z(Math.floor(arrH % 24))}:${z(Math.floor((arrH % 1) * 60))}`;
      const fid = `${flight}-${z(dd)}03`;
      planned.push({ fid, flight, airline: AIRLINES[al], origin: apName(o), planned: apName(d), sched, _o: o, _d: d, _day: dd });
      // diversion model
      let p = 0.006, alt = null;
      if (d === 'TLV' && (dd === 14 || dd === 15)) { p = 0.32; alt = rnd() < .5 ? 'ETM' : rnd() < .6 ? 'LCA' : 'ATH'; }
      if (d === 'LHR' && dd === 22) { p = 0.6; alt = 'STN'; }
      if (d === 'MUC' && dd === 5) { p = 0.5; alt = 'VIE'; }
      if (d === 'ETM' && dd === 9) { p = 0.4; alt = 'TLV'; }
      const div = rnd() < p;
      const actual = div ? (alt || nearest(d)) : d;
      const delay = div ? 25 + Math.floor(rnd() * 90) : Math.floor(rnd() * 35) - 8;
      const t = arrH * 60 + delay, ld = day + Math.floor(t / 1440), tm = ((t % 1440) + 1440) % 1440;
      landed.push({ fid, flight, aircraft: pick(REG[al]), actual: apName(actual), landed: `${z(ld)}/03/2026 ${z(Math.floor(tm / 60))}:${z(Math.floor(tm % 60))}`, ldate: `${z(dd)}/03/2026`, _a: actual, _day: dd });
    });
  });
}
window.FA_FLIGHTS = { AP, apName, planned, landed, codeOf: s => (s.match(/\(([A-Z]{3})\)/) || [])[1] };
})();
