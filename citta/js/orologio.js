// L'ora della città è quella vera: il sole sorge, gira e tramonta secondo il giorno dell'anno, e di sera si accendono le luci una alla volta.
// s dice che luce c'è: 0 giorno, 1 tramonto, 2 notte, e tutti i valori in mezzo. f dice dove sta il sole nel suo giro: -1 alba, 0 mezzogiorno, 1 tramonto.
const OROLOGIO = { finta: null };
{
const G = Math.PI / 180, LAT = 42 * G, NOON = 12.2, lim = (v, a, b) => Math.min(b, Math.max(a, v)), dolce = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// l'ora di chi visita, tolta l'ora legale
OROLOGIO.stato = (d = OROLOGIO.finta || new Date()) => {
  const a = d.getFullYear(), leg = (Math.max(new Date(a, 0, 1).getTimezoneOffset(), new Date(a, 6, 1).getTimezoneOffset()) - d.getTimezoneOffset()) / 60, h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600, hs = h - leg, n = (d - new Date(a, 0, 0)) / 864e5;
  const de = 23.44 * G * Math.sin((n - 81) / 365.25 * 2 * Math.PI), H = (hs - NOON) * 15 * G, alt = Math.asin(Math.sin(LAT) * Math.sin(de) + Math.cos(LAT) * Math.cos(de) * Math.cos(H)) / G, meta = Math.acos(lim(-Math.tan(LAT) * Math.tan(de), -1, 1)) / G / 15;
  const s = alt > 3 ? 1 - dolce(3, 15, alt) : 1 + dolce(1, 12, -alt);
  return { s, f: lim((hs - NOON) / meta, -1, 1), alt, h, veglia: h >= 6 && h < 23 ? .62 : h >= 23 ? .62 - .22 * (h - 23) : lim(.40 - .12 * h, .16, .4) }; };
OROLOGIO.SCELTE = { giorno: { s: 0, f: 0 }, tramonto: { s: 1, f: 1 }, notte: { s: 2, f: 1 } };
// la luce di un momento qualsiasi, mescolando le tre luci disegnate a mano
const C = v => new THREE.Color(v), misto = (a, b, u) => typeof a === 'number' ? a + (b - a) * u : Array.isArray(a) ? a.map((v, i) => misto(v, b[i], u)) : C(a).lerp(C(b), u);
OROLOGIO.luce = (ORE, s, f) => { const [A, B] = s < 1 ? [ORE.giorno, ORE.tramonto] : [ORE.tramonto, ORE.notte], u = s < 1 ? s : s - 1, c = {}; for (const k in A) if (k !== 'sun' && k !== 'luf') c[k] = misto(A[k], B[k], u);
  const az = v => Math.atan2(v[0], v[2]), dir = (a, y, r) => [Math.sin(a) * r, y, Math.cos(a) * r], g = ORE.giorno.sun, t = ORE.tramonto.sun, w = Math.min(s, 1), a0 = az(g), giro = az(t) - a0;
  c.sun = dir(a0 + giro * f, misto(g[1], t[1], w), misto(Math.hypot(g[0], g[2]), Math.hypot(t[0], t[2]), w)); c.disco = 1;
  if (s < 1) { const b = 4 * s * (1 - s); c.hemi[2] *= 1 + .2 * b; c.env *= 1 + .25 * b; } // a sole basso le facciate in ombra ricevono la luce del cielo intero
  if (s > 1) { // il sole scende e si spegne, resta il blu, poi si alza la luna dalla sua parte
    if (u < .5) { const e = (1 - 2 * u) ** 1.6; c.sun[1] *= .35 + .65 * (1 - 2 * u); c.sunI = .08 + (ORE.tramonto.sunI - .08) * e; c.sunC = C(ORE.tramonto.sunC).lerp(C('#ff8a4a'), Math.min(1, u * 3)); c.disco = Math.max(.12, e); } else { const e = 2 * u - 1; c.sun = ORE.notte.sun; c.sunI = .08 + (ORE.notte.sunI - .08) * e; c.sunC = C(ORE.notte.sunC); c.disco = .12 + .88 * e; }
    c.stelle = dolce(.45, 1, u); }
  // le foto del cielo: giorno e tramonto si fondono, e di sera la foto lascia il posto al cielo blu
  c.km = dolce(.15, .85, s); c.kf = 1 - dolce(1.08, 1.46, s); c.nome = s < .5 ? 'giorno' : s < 1.5 ? 'tramonto' : 'notte'; c.s = s; return c; };
// un valore per giorno, tramonto e notte, sfumato
OROLOGIO.tra = (s, a, b, c) => s < 1 ? a + (b - a) * s : b + (c - b) * (s - 1);
}
