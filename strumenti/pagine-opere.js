// Crea opera/<opera>/index.html e mostra/index.html: le pagine che danno a WhatsApp l'anteprima giusta e portano in città.
// Da rilanciare quando cambia museo/js/opere.js:  node strumenti/pagine-opere.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), DOCS = 'https://gerardogiurinaa29-jpg.github.io/docs/';
const ARTISTI = new Function(fs.readFileSync(path.join(R, 'museo/js/opere.js'), 'utf8') + ';return ARTISTI')();
const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const lato = f => { const b = fs.readFileSync(f); for (let i = 2; i < b.length;) { const m = b[i + 1], n = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + n; } };
const pagina = (titolo, testo, img, [w, h], url, vai, script) => `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>${e(titolo)}</title>
<meta name="description" content="${e(testo)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:type" content="website">
<meta property="og:site_name" content="I-Piero">
<meta property="og:title" content="${e(titolo)}">
<meta property="og:description" content="${e(testo)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="${w}">
<meta property="og:image:height" content="${h}">
<meta name="theme-color" content="#1d1712">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1d1712;color:#fff8ec;font:18px/1.5 system-ui,sans-serif}a{color:#f0c46c}</style>
</head>
<body>
<p><a id="vai" href="${vai}">Entra in I-Piero</a></p>
<script>${script}</script>
</body>
</html>
`;
const scrivi = (d, s) => { fs.mkdirSync(path.join(R, d), { recursive: true }); fs.writeFileSync(path.join(R, d, 'index.html'), s); };
let n = 0; for (const a of ARTISTI) a.o.forEach((o, i) => { const k = `${a.id}-${i}`, vai = `../../museo/?opera=${k}`; scrivi('opera/' + k, pagina(`${o[0]}, ${a.n}`, 'Un’opera da guardare a I-Piero, la città dell’arte.', `${DOCS}museo/opere/hd/${k}.jpg`, lato(path.join(R, `museo/opere/hd/${k}.jpg`)), `${DOCS}opera/${k}/`, vai, `location.replace('${vai}')`)); n++; });
scrivi('mostra', pagina('Una mostra per te a I-Piero', 'Opere scelte e appese per te nella città dell’arte. Tocca per visitarla.', DOCS + 'museo/og.jpg', [1200, 630], DOCS + 'mostra/', '../museo/', `document.getElementById('vai').href='../museo/'+location.search;location.replace('../museo/'+location.search)`));
console.log(n + ' pagine delle opere e la pagina della mostra');
