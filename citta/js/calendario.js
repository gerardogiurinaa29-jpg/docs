// Il calendario della città: Natale, Carnevale e primavera arrivano da soli, secondo la data di Roma.
// Per provare un'altra festa: ?festa=natale, ?festa=carnevale, ?festa=primavera, ?festa=nessuna. Le scene in 3D sono in feste.js.
const CALENDARIO = { TESTI: { natale: ['Buon Natale!', 'La piazza è in festa e i viali sono accesi.'], carnevale: ['È Carnevale!', 'Maschere e coriandoli in tutta la città.'], primavera: ['È primavera!', 'I ciliegi sono in fiore e la piazza è un tappeto di petali.'] } };
{
const G = 864e5;
// il giorno di oggi a Roma, come numero di giorni: vale lo stesso da qualunque fuso orario
const oggi = d => { try { const [a, m, g] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d).split('-').map(Number); return Date.UTC(a, m - 1, g); } catch (e) { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); } };
CALENDARIO.pasqua = a => { const b = a % 19, c = a / 100 | 0, d = a % 100, e = c / 4 | 0, f = c % 4, g = (8 * c + 13) / 25 | 0, h = (19 * b + c - e - g + 15) % 30, i = d / 4 | 0, k = d % 4, l = (32 + 2 * f + 2 * i - h - k) % 7, m = (b + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return Date.UTC(a, (n / 31 | 0) - 1, n % 31 + 1); };
// Natale: dall'Immacolata all'Epifania. Carnevale: dalla domenica di Settuagesima, 63 giorni prima di Pasqua, al sabato grasso ambrosiano. Primavera: dal 20 marzo al 20 giugno.
CALENDARIO.festa = (d = new Date()) => { const o = oggi(d), D = new Date(o), a = D.getUTCFullYear(), md = (D.getUTCMonth() + 1) * 100 + D.getUTCDate(), p = CALENDARIO.pasqua(a); if (md >= 1208 || md <= 106) return 'natale'; if (o >= p - 63 * G && o <= p - 43 * G) return 'carnevale'; if (md >= 320 && md <= 620) return 'primavera'; return null; };
const prova = new URLSearchParams(location.search).get('festa'); CALENDARIO.ora = prova ? (CALENDARIO.TESTI[prova] ? prova : null) : CALENDARIO.festa();
CALENDARIO.TINTE = { carnevale: ['#e4572e', '#f3a712', '#2e86ab', '#1b998b', '#c2378c', '#6b4fa0', '#fff3d6'], primavera: ['#f7b6c8', '#fbd5df', '#ffffff', '#f293ae'] };

// ---------- la copertina: un saluto davanti al video, senza neve ----------
const F = CALENDARIO.ora, casa = document.getElementById('ingresso');
if (F && casa) {
  const p = document.createElement('p'), b = document.createElement('b'), [t, s] = CALENDARIO.TESTI[F]; p.id = 'festaT'; b.textContent = t; p.append(b, ' ' + s); p.style.cssText = 'color:#ffe9b8;text-shadow:0 1px 10px #1a1008,0 0 3px #1a1008'; const m = casa.querySelector('.motto'); m ? m.before(p) : casa.append(p);
}
}
