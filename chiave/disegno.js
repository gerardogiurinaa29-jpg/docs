// La chiave di I-Piero. La testa è la pianta della piazza (sedici portici, il pavimento a scacchi, l'opera al posto del Tempietto),
// il fusto è una colonna, i denti sono un profilo di palazzi: cinque altezze ricavate dal codice dell'artista, diverse per ognuno.
const DENTI = id => { let n = (parseInt(id.replace(/\D/g, ''), 10) * 1237 + 811) % 3125; const d = []; for (let i = 0; i < 5; i++) { d.push(n % 5); n = Math.floor(n / 5); } return d; };
const chiaveSVG = (id, opera, alt = '') => {
  const T = Math.PI * 2, C = 300, p = (r, a) => (C + Math.cos(a) * r).toFixed(1) + ' ' + (C + Math.sin(a) * r).toFixed(1);
  let portici = '', scacchi = '';
  for (let i = 0; i < 16; i++) {
    const a = T * (i + .5) / 16, m = T / 32 * .94, v = T / 32 * .5;
    portici += `<path fill-rule="evenodd" d="M${p(224, a - m)}L${p(262, a - m)}A262 262 0 0 1 ${p(262, a + m)}L${p(224, a + m)}ZM${p(224, a - v)}L${p(238, a - v)}A19 19 0 0 1 ${p(238, a + v)}L${p(224, a + v)}Z"/>`;
  }
  for (let g = 0; g < 2; g++) for (let i = 0; i < 32; i++) if ((i + g) % 2) { const a = T * i / 32, b = T * (i + 1) / 32, r = 178 + g * 18, s = r + 18; scacchi += `<path d="M${p(r, a)}L${p(s, a)}A${s} ${s} 0 0 1 ${p(s, b)}L${p(r, b)}A${r} ${r} 0 0 0 ${p(r, a)}Z"/>`; }
  let denti = ''; DENTI(id).forEach((h, i) => {
    const x = 836 + i * 50, w = 47, y = 322, H = 58 + h * 27; let f = '';
    for (let j = 0; j < 1 + h; j++) for (const k of [0, 1]) { const X = x + 10 + k * 16, Y = y + 24 + j * 27; f += `M${X} ${Y}h11v11a5.5 5.5 0 0 1-11 0Z`; }
    denti += `<path fill-rule="evenodd" d="M${x} ${y}h${w}v${H}h-${w}Z${f}"/><path d="M${x - 2} ${y + H}h${w + 4}l-${w / 2 + 2} 17Z" fill="#c8553a"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="20 20 1160 560" role="img" aria-label="${alt}">
<defs><linearGradient id="oro" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="560"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#f0c46c"/><stop offset="1" stop-color="#b97a2c"/></linearGradient>
<linearGradient id="fusto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98f3e"/><stop offset=".28" stop-color="#ffeab4"/><stop offset=".6" stop-color="#e5b257"/><stop offset="1" stop-color="#96601f"/></linearGradient>
<clipPath id="tondo"><circle cx="300" cy="300" r="160"/></clipPath></defs>
<g fill="url(#oro)">${denti}</g>
<g fill="url(#fusto)"><path d="M552 270h54v60h-54ZM606 281Q850 268 1086 281V319Q850 332 606 319ZM612 254h20v92h-20ZM640 262h13v76h-13ZM806 262h15v76h-15ZM1086 266h16v68h-16Z"/><path d="M1102 272a30 28 0 0 1 0 56ZM1130 295h20v10h-20Z"/></g>
<g stroke="#96601f" stroke-width="2.5" opacity=".55"><path d="M662 292H798M662 300H798M662 308H798"/></g>
<circle cx="300" cy="300" r="270" fill="url(#oro)"/><circle cx="300" cy="300" r="263" fill="#4a101d"/><circle cx="300" cy="300" r="224" fill="url(#oro)"/><circle cx="300" cy="300" r="215" fill="#f7ead0"/>
<g fill="url(#oro)">${portici}</g><g fill="#b9482f">${scacchi}</g>
<circle cx="300" cy="300" r="177" fill="url(#oro)"/><circle cx="300" cy="300" r="160" fill="#2a0a12"/>
<image href="${opera}" xlink:href="${opera}" x="140" y="140" width="320" height="320" preserveAspectRatio="xMidYMid slice" clip-path="url(#tondo)"/>
</svg>`;
};
if (typeof module !== 'undefined') module.exports = { chiaveSVG, DENTI };
