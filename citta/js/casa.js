// Provala a casa: l'opera appesa in una stanza d'esempio, su una foto della propria casa o, con iPhone e iPad, alla parete vera.
// Si scelgono stanza, colore del muro, cornice e passepartout. Le cornici stanno in cornici.js.
// Il modello per la realtà aumentata nasce sul telefono dall'immagine già pubblicata: sul sito non pesa nulla.
// La grandezza reale viene solo dalle misure della scheda. Se mancano o non tornano con la foto, la misura la sceglie chi guarda ed è detta indicativa.
const CASA = (() => {
  const DOCS = 'https://gerardogiurinaa29-jpg.github.io/docs/', POSTA = 'info@reditaliaart.com', TEL = '+39089301397', SCARTO = .12, Q = new URLSearchParams(location.search), A = {};
  const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };
  const carica = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; }), cm = v => String(Math.round(v * 2) / 2).replace('.', ',');

  // ---------- le misure: { w, h } in centimetri, oppure null ----------
  const N = '(\\d+(?:[.,]\\d+)?)', numeri = testo => [...testo.matchAll(new RegExp(`${N}\\s*[x×]\\s*${N}(?:\\s*[x×]\\s*${N})?`, 'gi'))];
  const misura = (testo, prop) => {
    const m = numeri(testo); if (m.length !== 1 || m[0][3] || /riposizionabil/i.test(testo) || !(prop > 0)) return null;
    // nelle schede base e altezza non hanno un ordine fisso: decide la forma della foto
    const [a, b] = [m[0][1], m[0][2]].map(v => +v.replace(',', '.')), scarto = r => Math.abs(prop / r - 1); if (Math.min(scarto(a / b), scarto(b / a)) > SCARTO) return null;
    const w = Math.sqrt(a * b * prop); return { w, h: w / prop, testo: `${m[0][1]} x ${m[0][2]} cm` };
  };
  // una scultura non si appende: niente prova alla parete
  const scultura = testo => { const m = numeri(testo)[0]; return !!(m && m[3] && +m[3].replace(',', '.') > 5) || /^h \d|\bh \d+ x|bronzo con|^scultura|vetroresina|terracotta|terra cruda|cemento a getto/i.test(testo); };

  // ---------- il file USDZ: uno zip senza compressione, con ogni contenuto allineato a 64 byte ----------
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const zip = files => {
    const T = new TextEncoder(), pezzi = [], indice = []; let qui = 0;
    const testa = (firma, n, f) => { const v = new DataView(new ArrayBuffer(n)); v.setUint32(0, firma, true); f(v); return new Uint8Array(v.buffer); };
    const comuni = (v, i, c, dati, nome) => { v.setUint16(i, 20, true); v.setUint16(i + 8, 0x21, true); v.setUint32(i + 10, c, true); v.setUint32(i + 14, dati.length, true); v.setUint32(i + 18, dati.length, true); v.setUint16(i + 22, nome.length, true); };
    for (const [n, dati] of files) {
      const nome = T.encode(n), c = crc(dati), inizio = qui; let vuoto = (64 - (qui + 30 + nome.length) % 64) % 64; if (vuoto && vuoto < 4) vuoto += 64;
      const extra = new Uint8Array(vuoto); if (vuoto) { const v = new DataView(extra.buffer); v.setUint16(0, 0x1986, true); v.setUint16(2, vuoto - 4, true); }
      pezzi.push(testa(0x04034b50, 30, v => { comuni(v, 4, c, dati, nome); v.setUint16(28, vuoto, true); }), nome, extra, dati); qui += 30 + nome.length + vuoto + dati.length;
      indice.push(testa(0x02014b50, 46, v => { v.setUint16(4, 20, true); comuni(v, 6, c, dati, nome); v.setUint32(42, inizio, true); }), nome);
    }
    const lungo = indice.reduce((s, p) => s + p.length, 0);
    return new Blob([...pezzi, ...indice, testa(0x06054b50, 22, v => { v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, lungo, true); v.setUint32(16, qui, true); })], { type: 'model/vnd.usdz+zip' });
  };
  const modello = async (im, m, st) => {
    const c = CORNICI.fronte(im, m, st), jpg = await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('immagine')), 'image/jpeg', .9)); c.width = c.height = 0;
    return zip([['opera.usda', new TextEncoder().encode(CORNICI.usda(m, st))], ['opera.jpg', new Uint8Array(await jpg.arrayBuffer())]]);
  };

  // ---------- chi può appenderla dal vivo ----------
  const UA = navigator.userAgent, IOS = /iPad|iPhone|iPod/.test(UA) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const AR = IOS && (/CriOS\/|EdgiOS\/|FxiOS\/|GSA\/|DuckDuckGo\//.test(UA) || (() => { const r = el('a').relList; return !!(r && r.supports && r.supports('ar')); })());

  // ---------- le stanze: larghe 3,6 metri; "terra" è a che altezza della foto sta il pavimento, "sopra" fin dove arrivano i mobili ----------
  const LARGA = 360, CARTELLA = '../citta/img/stanze/', STANZE_ = [['salotto', 'Salotto', 98], ['camera', 'Camera', 106], ['studio', 'Studio', 112], ['galleria', 'Galleria', 62]], TERRA = (144 + 115) / 288;
  const MURI = [['#ffffff', 'Bianco'], ['#ecdcc0', 'Sabbia'], ['#c3cdb3', 'Salvia'], ['#b3c6d3', 'Carta da zucchero'], ['#d79a7c', 'Terracotta'], ['#5e7563', 'Verde bosco'], ['#46587a', 'Blu notte'], ['#6b6a6c', 'Grafite']];
  const PASSE = [[0, 'Senza'], [4, '4 cm'], [7, '7 cm'], [10, '10 cm']], CARTE = [['#f7f4ec', 'Bianco'], ['#e6dbc3', 'Avorio'], ['#8f8b84', 'Grigio'], ['#262422', 'Nero']];
  const st = { s: 'salotto', w: '#ffffff', c: 'no', l: 3, p: 0, pc: '#f7f4ec' };

  // ---------- il foglio ----------
  const stile = el('style'); stile.textContent = `
#casaF{padding:0;overflow:hidden}#casaF:not([hidden]){display:grid;grid-template-columns:minmax(0,1.5fr) minmax(300px,1fr);height:min(600px,calc(100% - 120px))}#casaF .palcoC{position:relative;background:#120e0b;display:grid;place-items:center;min-height:0;overflow:hidden}
#casaF canvas.vista{display:block;max-width:100%;max-height:100%;cursor:grab;touch-action:pan-y}#casaF .x{z-index:3;background:#241a12d9;border-radius:50%}#casaF .lato{overflow:auto;padding:18px 20px 22px;-webkit-overflow-scrolling:touch}
#casaF h2{font-size:28px;margin:0 44px 2px 0}#casaF .chi{margin-right:44px}#casaF .mis{font-size:15px;color:#e2d3bb;margin-top:4px}#casaF .linguette{display:flex;gap:4px;margin:14px 0 12px;border-bottom:1px solid var(--linea)}#casaF .linguette button{flex:1;border-radius:8px 8px 0 0;padding:0 4px;font-size:15px}#casaF .linguette [aria-selected=true]{color:var(--oro);box-shadow:inset 0 -3px var(--oro);font-weight:600}
#casaF .scorri{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}#casaF .tess{padding:0;border-radius:10px;overflow:hidden;background:#2c231b;font-size:13px;line-height:1.2;display:flex;flex-direction:column;align-items:stretch;text-align:center}#casaF .tess>:first-child{display:block;width:100%;height:66px;object-fit:cover;background:#cfc6b6}#casaF .tess span{padding:7px 4px 8px}#casaF .tess[aria-pressed=true]{background:var(--oro);color:#241a0d;outline:3px solid var(--oro)}
#casaF h3{font:600 15px/1.3 Figtree,system-ui,sans-serif;margin:14px 0 7px}#casaF .colori{display:flex;flex-wrap:wrap;gap:8px}#casaF .fila{display:flex;flex-wrap:wrap;gap:6px}#casaF .fine{border-top:1px solid var(--linea);margin-top:18px;padding-top:4px}#casaF .prove{display:flex;gap:8px;overflow-x:auto;margin-top:10px}#casaF .prove button{padding:0;flex:none;border-radius:8px;overflow:hidden;min-height:0}#casaF .prove img{display:block;width:104px;height:84px;object-fit:cover}#casaF .tara{background:#ffffff12;border-radius:12px;padding:10px 12px;margin-top:10px}#casaF .tara input[type=number]{width:110px}
#casaF .lato [role=tabpanel]{min-height:126px}#casaS .griglia{margin-top:14px}
@media(max-width:760px){#casaF#casaF.foglio{top:0;right:0;left:0;bottom:0;width:auto;max-height:none;border-radius:0;z-index:12}#casaF:not([hidden]){height:auto;grid-template-columns:none;grid-template-rows:auto minmax(0,1fr)}#casaF .palcoC{padding-top:var(--st)}#casaF canvas.vista{max-height:46vh}#casaF .x{top:calc(10px + var(--st))}#casaF .lato{padding:12px 16px calc(20px + var(--sb))}#casaF h2{font-size:23px;margin-right:0}#casaF .chi{margin-right:0}#casaF .scorri{display:flex;overflow-x:auto;margin:0 -16px;padding:3px 16px;scrollbar-width:none}#casaF .scorri .tess{flex:0 0 88px}#casaF .linguette{margin:10px 0 10px}}
@media(max-height:500px) and (min-aspect-ratio:1/1){#casaF#casaF.foglio{top:0!important;left:0;right:0;bottom:0;transform:none;width:auto;max-height:none!important;height:100%!important;border-radius:0;z-index:12}}`; document.head.append(stile);
  const F = el('section', 'foglio largo'); F.id = 'casaF'; F.hidden = true;
  F.innerHTML = `<button class="x" aria-label="Chiudi">×</button><div class="palcoC"><canvas class="vista" role="img"></canvas></div><div class="lato"><p class="chi"></p><h2></h2><p class="mis"></p>
    <div class="ind" hidden><label for="casaW">Larghezza dell’opera: <span></span></label><input type="range" id="casaW" min="20" max="200" step="5"></div>
    <div class="az vivoB"><button class="pr vivo">Appendila alla tua parete</button></div><p class="nota come" role="status"></p>
    <div class="linguette" role="tablist"><button role="tab" data-t="stanza">Stanza</button><button role="tab" data-t="muro">Parete</button><button role="tab" data-t="cornice">Cornice</button></div>
    <div role="tabpanel" data-p="stanza"><div class="scorri st"></div><div class="mia" hidden><div class="az"><button class="sec cambia">Cambia foto</button><button class="sec bTara">Misura con una porta o un foglio</button></div>
      <div class="larga"><label for="casaL">Quanto è larga la parete che si vede? <span></span></label><input type="range" id="casaL" min="100" max="800" step="10" value="300"></div>
      <div class="tara" hidden><p>Trascina i due cerchi agli estremi dell’oggetto.</p><div class="fila og"></div><label class="altro" hidden>Lunghezza in cm <input type="number" min="5" max="500" value="100" inputmode="decimal"></label><div class="az"><button class="pr ok">Fatto</button></div></div></div></div>
    <div role="tabpanel" data-p="muro" hidden><div class="colori mu"></div><p class="nota mu2"></p></div>
    <div role="tabpanel" data-p="cornice" hidden><div class="scorri co"></div><div class="opzC"><h3>Larghezza</h3><div class="fila la"></div><div class="pas"><h3>Passepartout</h3><div class="fila pa"></div><div class="colori pc" style="margin-top:9px"></div></div></div></div>
    <p class="nota sotto"></p><div class="az"><button class="sec tieni">Tieni per confrontare</button><button class="sec salva">Salva l’immagine</button><button class="sec link">Manda il link</button></div><div class="prove" hidden></div>
    <div class="fine"><h3>Ti piace?</h3><div class="az"><button class="pr compra">Compra quest’opera</button><a class="posta">Chiedi con questa cornice</a><a href="tel:${TEL}">Chiama 089 301397</a></div><p class="nota">Cornici e passepartout sono esempi: se li vuoi, la galleria ti dice se può fornirli e quanto costano. Anche quelli si pagano in Piero fino a metà.</p></div><input type="file" accept="image/*" hidden></div>`;
  document.body.append(F);
  const q = s => F.querySelector(s), tela = q('.vista'), ctx = tela.getContext('2d'), linea = q('#casaL'), larg = q('#casaW'), file = q('[type=file]');
  let ora = null, foto = null, posto = null, blob = null, turno = 0, base = null, davanti = null, muro = null, tara = null, da = null, scala = 0, prove = [];

  // ---------- il disegno ----------
  const punti = () => st.s === 'mia' ? (scala || tela.width / +linea.value) : tela.width / LARGA;
  let attesa = 0; const disegna = () => { if (!attesa) attesa = requestAnimationFrame(() => { attesa = 0; quadro(ctx, true); }); };
  const quadro = (x, vivo) => {
    if (!ora) return; const W = tela.width, H = tela.height, s = punti(), X = posto.x * W, Y = posto.y * H, mia = st.s === 'mia';
    x.setTransform(1, 0, 0, 1, 0, 0); if (mia) x.drawImage(foto, 0, 0, W, H); else if (muro) x.drawImage(muro, 0, 0); else { x.fillStyle = st.w; x.fillRect(0, 0, W, H); }
    x.save(); x.translate(X, Y); x.imageSmoothingQuality = 'high'; const d = CORNICI.disegna(x, ora.im, ora.m, st, s, true); x.restore();
    if (!mia && base) { // la luce della stanza cade anche sull'opera
      const w = d.W * s, h = d.H * s, a = Math.max(0, X - w / 2), b = Math.max(0, Y - h / 2), c = Math.min(W, X + w / 2), e = Math.min(H, Y + h / 2);
      if (c > a && e > b) { x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = .55; x.drawImage(base, a, b, c - a, e - b, a, b, c - a, e - b); x.restore(); } if (davanti) x.drawImage(davanti, 0, 0, W, H); }
    if (vivo && tara) { const r = raggio(); x.lineWidth = r * .22; x.strokeStyle = '#f0c46c'; x.shadowColor = '#000a'; x.shadowBlur = r * .3; x.beginPath(); x.moveTo(tara[0].x * W, tara[0].y * H); x.lineTo(tara[1].x * W, tara[1].y * H); x.stroke(); for (const p of tara) { x.beginPath(); x.arc(p.x * W, p.y * H, r * .62, 0, 7); x.fillStyle = '#f0c46c40'; x.fill(); x.stroke(); x.beginPath(); x.arc(p.x * W, p.y * H, r * .1, 0, 7); x.stroke(); } x.shadowBlur = 0; }
  };
  const raggio = () => 34 * tela.width / (tela.getBoundingClientRect().width || tela.width);
  const tinteggia = () => { if (!base) { muro = null; return; } muro = muro || el('canvas'); muro.width = tela.width; muro.height = tela.height; const x = muro.getContext('2d'); x.fillStyle = st.w; x.fillRect(0, 0, muro.width, muro.height); x.globalCompositeOperation = 'multiply'; x.drawImage(base, 0, 0, muro.width, muro.height); };
  const testi = () => {
    if (!ora) return; const d = CORNICI.misura(ora.m, st), mia = st.s === 'mia', no = st.c === 'no'; q('.mis').textContent = (ora.m.ind ? `Grandezza indicativa: ${cm(ora.m.w)} x ${cm(ora.m.h)} cm. ` + ora.m.ind : 'Misure: ' + ora.m.testo) + (no ? (ora.m.ind ? '' : '.') : `${ora.m.ind ? ' ' : '. '}Con la cornice circa ${(ora.m.ind ? [d.W, d.H] : ora.m.testo.split(' x ').map(v => parseFloat(v.replace(',', '.')) + d.W - ora.m.w)).map(Math.round).join(' x ')} cm.`);
    q('.larga span').textContent = (linea.value / 100).toLocaleString('it-IT', { minimumFractionDigits: 1 }) + ' metri'; q('.ind span').textContent = cm(ora.m.w) + ' cm'; q('.larga').hidden = !!tara || !!scala; q('.bTara').hidden = !!tara; q('.bTara').textContent = scala ? 'Misura di nuovo' : 'Misura con una porta o un foglio';
    q('.sotto').textContent = mia ? 'Trascina l’opera dove la vorresti. Scatta la foto di fronte alla parete. La foto resta sul tuo dispositivo.' : 'Trascina l’opera per spostarla. La parete è larga 3,6 metri.'; q('.mu2').textContent = mia ? 'Sulla tua foto resta il colore della tua parete.' : MURI.find(m => m[0] === st.w)[1]; q('.mu').hidden = mia; q('.opzC').hidden = no; q('.pas').hidden = !!CORNICI.tipo(st.c).cassetta; q('.pc').hidden = !st.p; q('.mia').hidden = !mia;
    q('.posta').href = posta(ora); q('.posta').textContent = no ? 'Scrivi alla galleria' : 'Chiedila con questa cornice'; tela.setAttribute('aria-label', `${ora.o.t}, di ${ora.o.a.n}, appesa a una parete`);
  };
  const centra = () => { const S = STANZE_.find(s => s[0] === st.s); if (!S) { posto = { x: .5, y: .42 }; return; } const h = CORNICI.misura(ora.m, st).H, giu = S[2] + 12, y = Math.min(Math.max(152, giu + h / 2), 253 - h / 2); posto = { x: .5, y: TERRA - Math.max(y, 100) / 288 }; };
  const stanza = async (s, fermo) => {
    st.s = s; const io = ++stanza.n; if (s === 'mia') { tela.width = foto.width; tela.height = foto.height; muro = base = davanti = null; } else {
      tela.width = 1500; tela.height = 1200; tara = null; try { const [b, d] = await Promise.all([carica(CARTELLA + s + '.jpg'), carica(CARTELLA + s + '.webp')]); if (io !== stanza.n) return; base = b; davanti = d; } catch (e) { if (io !== stanza.n) return; base = davanti = null; } tinteggia(); }
    if (!fermo) centra(); segna(); testi(); disegna(); }; stanza.n = 0;

  // ---------- le scelte ----------
  const premi = (d, f) => [...q(d).children].forEach(b => b.setAttribute('aria-pressed', f(b.dataset.v)));
  const segna = () => { premi('.st', v => v === st.s); premi('.mu', v => v === st.w); premi('.co', v => v === st.c); premi('.la', v => +v === st.l); premi('.pa', v => +v === st.p); premi('.pc', v => v === st.pc); };
  const cambia = f => () => { f(); segna(); testi(); disegna(); prepara(); };
  for (const [id, n] of STANZE_) { const b = el('button', 'tess'), i = el('img'); i.src = `${CARTELLA}${id}-s.jpg`; i.alt = ''; i.loading = 'lazy'; b.dataset.v = id; b.append(i, el('span', '', n)); b.onclick = () => stanza(id); q('.st').append(b); }
  { const b = el('button', 'tess'), i = el('b'); i.innerHTML = '<svg viewBox="0 0 48 34" fill="none" stroke="#241a0d" stroke-width="2.2" stroke-linejoin="round" style="width:100%;height:100%;background:#f0c46c"><path d="M14 13h5l2-3h6l2 3h5v12H14z"/><circle cx="24" cy="18.500" r="3.600"/></svg>'; b.dataset.v = 'mia'; b.append(i, el('span', '', 'Casa mia')); b.onclick = () => foto ? stanza('mia') : file.click(); q('.st').prepend(b); }
  const tinte = (d, L, f) => L.forEach(([c, n]) => { const b = el('button', 'tinta'); b.style.background = c; b.dataset.v = c; b.title = n; b.setAttribute('aria-label', n); b.onclick = cambia(() => f(c)); q(d).append(b); }); tinte('.mu', MURI, c => { st.w = c; tinteggia(); }); tinte('.pc', CARTE, c => st.pc = c);
  const pillole = (d, L, f) => L.forEach(([v, n]) => { const b = el('button', 'pil', n); b.dataset.v = v; b.onclick = cambia(() => f(v)); q(d).append(b); }); pillole('.la', CORNICI.LARGHE, v => st.l = v); pillole('.pa', PASSE, v => st.p = v);
  for (const t of CORNICI.TIPI) { const b = el('button', 'tess'), c = el('canvas'), x = c.getContext('2d'); c.width = 184; c.height = 132; b.dataset.v = t.id; x.fillStyle = '#d8cfbf'; x.fillRect(0, 0, 184, 132); const f = el('canvas'); f.width = 8; f.height = 8; const y = f.getContext('2d'), g = y.createLinearGradient(0, 0, 8, 8); g.addColorStop(0, '#dfa77b'); g.addColorStop(1, '#5f8291'); y.fillStyle = g; y.fillRect(0, 0, 8, 8); x.translate(150, 112); CORNICI.disegna(x, f, { w: 40, h: 30 }, { c: t.id, l: 5, p: 0, pc: '#fff' }, 6, true); b.append(c, el('span', '', t.n)); b.onclick = cambia(() => { const p = st.c; st.c = t.id; if (p === 'no') centra(); }); q('.co').append(b); }
  F.querySelectorAll('[role=tab]').forEach(b => b.onclick = () => { F.querySelectorAll('[role=tab]').forEach(c => c.setAttribute('aria-selected', c === b)); F.querySelectorAll('[role=tabpanel]').forEach(p => p.hidden = p.dataset.p !== b.dataset.t); });
  linea.oninput = () => { testi(); disegna(); }; larg.oninput = () => { const p = ora.m.w / ora.m.h; ora.m.w = +larg.value; ora.m.h = ora.m.w / p; testi(); disegna(); prepara(); };

  // ---------- la propria foto e la sua misura ----------
  q('.cambia').onclick = () => file.click();
  file.onchange = async () => { const f = file.files[0]; if (!f) return; const u = URL.createObjectURL(f); try { const i = await carica(u), k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)); foto = el('canvas'); foto.width = i.naturalWidth * k | 0; foto.height = i.naturalHeight * k | 0; foto.getContext('2d').drawImage(i, 0, 0, foto.width, foto.height); scala = 0; tara = null; q('.tara').hidden = true; await stanza('mia'); } catch (e) { q('.sotto').textContent = 'Questa foto non si apre. Prova con un JPG o un PNG.'; } URL.revokeObjectURL(u); file.value = ''; };
  const OGG = [[210, 'Porta, 210 cm'], [29.7, 'Foglio A4, lato lungo'], [0, 'Altro']]; let ogg = 210; OGG.forEach(([v, n]) => { const b = el('button', 'pil', n); b.dataset.v = v; b.onclick = () => { ogg = v; premi('.og', w => +w === v); q('.altro').hidden = !!v; tarato(); }; q('.og').append(b); });
  const tarato = () => { if (!tara) return; const l = Math.hypot((tara[0].x - tara[1].x) * tela.width, (tara[0].y - tara[1].y) * tela.height), c = ogg || +q('.altro input').value || 100; if (l > 8) scala = l / c; testi(); disegna(); }; q('.altro input').oninput = tarato;
  q('.bTara').onclick = () => { tara = [{ x: .3, y: .2 }, { x: .3, y: .8 }]; q('.tara').hidden = false; premi('.og', w => +w === ogg); tarato(); }; q('.tara .ok').onclick = () => { tara = null; q('.tara').hidden = true; testi(); disegna(); };

  // il dito sull'opera o sui cerchi li sposta, altrove fa scorrere la pagina
  const dove = e => { const r = tela.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  const preso = p => { if (!ora || !posto) return null; if (tara) { const r = raggio() * 1.3, v = tara.map(t => Math.hypot((t.x - p.x) * tela.width, (t.y - p.y) * tela.height)), i = v[0] < v[1] ? 0 : 1; if (v[i] < r) return tara[i]; } const d = CORNICI.misura(ora.m, st), s = punti(), a = 18 * tela.width / tela.getBoundingClientRect().width; return Math.abs(p.x - posto.x) * tela.width < d.W * s / 2 + a && Math.abs(p.y - posto.y) * tela.height < d.H * s / 2 + a ? posto : null; };
  tela.addEventListener('touchstart', e => { if (preso(dove(e.touches[0]))) e.preventDefault(); }, { passive: false });
  tela.onpointerdown = e => { const p = dove(e), o = preso(p); if (!o) return; try { tela.setPointerCapture(e.pointerId); } catch (x) { } const dx = o.x - p.x, dy = o.y - p.y; tela.onpointermove = v => { const n = dove(v); o.x = Math.max(0, Math.min(1, n.x + dx)); o.y = Math.max(0, Math.min(1, n.y + dy)); if (o === posto) disegna(); else tarato(); }; };
  tela.onpointerup = tela.onpointercancel = () => tela.onpointermove = null;

  // ---------- confrontare, salvare, mandare ----------
  const immagine = () => { const c = el('canvas'); c.width = tela.width; c.height = tela.height; quadro(c.getContext('2d')); return c; };
  const mostraProve = () => { const P = q('.prove'); P.hidden = !prove.length; P.replaceChildren(...prove.map((p, i) => { const b = el('button'), m = el('img'); m.src = p.img; m.alt = `Prova ${i + 1}`; b.append(m); b.onclick = async () => { const { s, ...r } = p.st; Object.assign(st, r); scala = p.scala; linea.value = p.linea; if (ora.m.ind) { const k = ora.m.w / ora.m.h; ora.m.w = p.w; ora.m.h = p.w / k; larg.value = p.w; } await stanza(s, true); posto = { ...p.posto }; testi(); disegna(); prepara(); }; return b; })); };
  q('.tieni').onclick = () => { const g = immagine(), c = el('canvas'), k = Math.max(208 / g.width, 168 / g.height); c.width = 208; c.height = 168; c.getContext('2d').drawImage(g, (208 - g.width * k) / 2, (168 - g.height * k) / 2, g.width * k, g.height * k); prove = [...prove, { k: ora.o.k, img: c.toDataURL('image/jpeg', .8), st: { ...st }, posto: { ...posto }, scala, linea: linea.value, w: ora.m.w }].slice(-6); mostraProve(); };
  q('.salva').onclick = () => immagine().toBlob(async b => {
    const f = new File([b], 'opera-a-casa-mia.jpg', { type: 'image/jpeg' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
    const a = el('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/jpeg', .9);
  const indirizzo = () => { const p = new URLSearchParams({ casa: ora.o.k, s: st.s === 'mia' ? 'salotto' : st.s, w: st.w.slice(1), c: st.c, l: st.l, p: st.p, pc: st.pc.slice(1) }); return `${DOCS}citta/?${p}`; };
  q('.link').onclick = () => IDEE.manda(`Guarda come sta a casa: ${ora.o.t}, di ${ora.o.a.n}\n${indirizzo()}`);
  const conCornice = () => { const t = CORNICI.tipo(st.c); return t.id === 'no' ? 'senza cornice' : `con cornice ${t.n.toLowerCase()}${t.cassetta ? '' : ' ' + CORNICI.LARGHE.find(l => l[0] === st.l)[1].toLowerCase()}${!t.cassetta && st.p ? ` e passepartout di ${st.p} cm (${CARTE.find(p => p[0] === st.pc)[1].toLowerCase()})` : ''}`; };
  const posta = ({ o, m }) => { const t = CORNICI.tipo(st.c), c = conCornice(); return `mailto:${POSTA}?subject=${encodeURIComponent(`Informazioni su «${o.t}», di ${o.a.n}`)}&body=${encodeURIComponent(`Buongiorno,\nho provato a casa mia «${o.t}», di ${o.a.n}${m.ind ? '' : ` (${m.testo})`}, ${c}.\n\nMi dite ${m.ind ? 'misure, ' : ''}prezzo, disponibilità e costo di spedizione${t.id === 'no' ? '' : ', e se potete fornirla con questa cornice'}?\n\n${indirizzo()}\n\nIl mio nome:\nIl mio telefono:\n`)}`; };

  q('.compra').onclick = () => { const o = ora.o; CAMMINO.compra({ a: o.a, i: +o.k.split('-').pop(), k: o.k, t: o.t, cornice: st.c === 'no' ? '' : conCornice() }); };

  // ---------- AR Quick Look: collegamento nascosto con un'immagine dentro, come vuole Safari ----------
  const ponte = el('a'); ponte.rel = 'ar'; ponte.style.display = 'none'; ponte.append(el('img')); document.body.append(ponte);
  // il tasto nel riquadro in basso, dentro la realtà aumentata, riporta qui e apre la posta
  ponte.addEventListener('message', e => { if (e.data !== '_apple_ar_quicklook_button_tapped' || !ora) return; q('.posta').scrollIntoView({ block: 'center' }); location.href = posta(ora); });
  q('.vivo').onclick = () => {
    if (!blob) return; const p = { allowsContentScaling: 0, canonicalWebPageURL: indirizzo(), custom: DOCS + 'museo/casa/banner.html', customHeight: 'small' };
    ponte.href = blob + '#' + Object.entries(p).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&'); ponte.download = 'opera.usdz'; ponte.click();
  };
  let tP = 0; const prepara = () => {
    if (!AR) return; const v = q('.vivo'), io = ++turno; v.disabled = true; clearTimeout(tP); tP = setTimeout(async () => { try { const b = await modello(ora.im, ora.m, st); if (io !== turno) return; if (blob) URL.revokeObjectURL(blob); blob = URL.createObjectURL(b); v.disabled = false; q('.come').textContent = `Inquadra la stanza e trascina l’opera sulla parete. ${ora.m.ind ? 'Ha la grandezza che hai scelto tu.' : 'È a grandezza reale.'}`; } catch (e) { if (io === turno) { q('.vivoB').hidden = true; q('.come').textContent = 'Qui la vista dal vivo non parte. Prova con una foto di casa tua.'; } } }, 350); };

  // ---------- aprire: CASA.apri('m03-0'), oppure CASA.apri() per scegliere l'opera ----------
  const trova = k => { const i = String(k).lastIndexOf('-'), a = ARTISTI.find(a => a.id === String(k).slice(0, i)), n = +String(k).slice(i + 1); return a && a.o[n] ? { k: `${a.id}-${n}`, a, t: a.o[n][0], d: a.o[n].slice(1).join(' ') } : null; };
  const siPuo = k => { const o = trova(k); return !!o && !scultura(o.d); };
  const zitto = () => { try { SUONO.zitto(); } catch (e) { } }, soloIo = f => { document.querySelectorAll('.foglio').forEach(g => g.hidden = true); f.hidden = false; };
  const aperto = () => { const f = [...document.querySelectorAll('.foglio')].find(f => !f.hidden && f !== F && f !== S); return f || null; };
  let chiave = 0; const apri = async k => {
    if (k == null) return scegli(); const o = trova(k); if (!o || scultura(o.d)) return false; const io = ++chiave, prima = aperto(); if (prima || S.hidden) da = prima; zitto();
    let im; try { im = await carica(OPERA_HD(o.k)); } catch (e) { return false; } if (io !== chiave) return false;
    const prop = im.naturalWidth / im.naturalHeight, n = numeri(o.d); let m = misura(o.d, prop);
    if (!m) { const v = n.length === 1 && !n[0][3] && !/riposizionabil/i.test(o.d) ? [n[0][1], n[0][2]].map(x => +x.replace(',', '.')) : null, w = v ? Math.sqrt(v[0] * v[1] * prop) : 70 * Math.min(1, prop); m = { w: Math.max(20, Math.min(200, Math.round(w / 5) * 5)), ind: v ? `La scheda dice ${n[0][1]} x ${n[0][2]} cm, ma la foto ha un’altra forma: chiedi conferma alla galleria.` : 'La misura vera non è nella scheda: chiedila alla galleria.' }; m.h = m.w / prop; larg.value = m.w; }
    ora = { o, m, im }; prove = prove.filter(p => p.k === o.k); mostraProve(); q('.chi').textContent = o.a.n; q('h2').textContent = o.t; q('.ind').hidden = !m.ind; q('.vivoB').hidden = !AR; q('.come').textContent = AR ? 'Preparo l’opera…' : IOS ? 'Per appenderla dal vivo alla parete, apri questa pagina in Safari.' : 'Con un iPhone o un iPad la appendi dal vivo alla tua parete.';
    soloIo(F); q('.lato').scrollTop = 0; F.querySelector('[role=tab]').click(); posto = { x: .5, y: .4 }; stanza(st.s === 'mia' && !foto ? 'salotto' : st.s); prepara(); return true;
  };
  q('.x').onclick = () => { F.hidden = true; if (da) da.hidden = false; da = null; };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !F.hidden) { e.stopImmediatePropagation(); q('.x').click(); } }, true);

  const S = el('section', 'foglio largo'); S.id = 'casaS'; S.hidden = true; S.innerHTML = '<button class="x" aria-label="Chiudi">×</button><h2>Provala a casa</h2><p>Scegli un’opera: la vedi appesa in una stanza, con la cornice che vuoi, o a casa tua.</p><label for="casaC">Cerca un artista o un titolo</label><input id="casaC" type="search" autocomplete="off"><div class="griglia"></div>'; document.body.append(S);
  const griglia = t => { const L = []; for (const a of [...ARTISTI].sort((a, b) => a.n.localeCompare(b.n, 'it'))) a.o.forEach((o, i) => { const k = `${a.id}-${i}`; if (!scultura(o.slice(1).join(' ')) && (a.n + ' ' + o[0]).toLowerCase().includes(t)) L.push([k, o[0], a.n]); }); S.querySelector('.griglia').replaceChildren(...L.map(([k, n, a]) => { const b = el('button', 'mini'), m = el('img'); m.src = `opere/${k}.jpg`; m.alt = ''; m.loading = 'lazy'; b.append(m, el('b', '', n), el('span', '', a)); b.onclick = () => { da = S; S.dataset.ok = 1; apri(k).then(() => da = S); }; return b; })); };
  let primaS = null; const scegli = () => { zitto(); primaS = aperto(); S.querySelector('input').value = ''; griglia(''); soloIo(S); S.scrollTop = 0; return true; }; S.querySelector('input').oninput = e => griglia(e.target.value.trim().toLowerCase()); S.querySelector('.x').onclick = () => { S.hidden = true; if (primaS) primaS.hidden = false; };

  // ---------- il pulsante nella scheda segue l'opera mostrata in grande ----------
  const b = el('button', 'sec', 'Provala a casa'), G = $('#oGrande'), Z = $('#artista .info > .az'); b.id = 'oCasa'; b.hidden = true; Z.prepend(b);
  const segui = () => { const m = /([^/]+-\d+)\.jpg$/.exec(G.getAttribute('src') || ''); b.hidden = !m || !siPuo(m[1]); if (m) b.onclick = () => apri(m[1]); };
  new MutationObserver(segui).observe(G, { attributes: true, attributeFilter: ['src'] }); segui();
  addEventListener('load', () => { const c = $('#oCompra'); if (c) c.after(b); }, { once: true });

  // ---------- chi arriva da un link ritrova la stessa prova ----------
  if (Q.has('casa') && siPuo(Q.get('casa'))) {
    const v = (k, L, f = x => x) => { const x = f(Q.get(k)); return L.includes(x) ? x : null; }, h = x => '#' + x; st.s = v('s', STANZE_.map(s => s[0])) || st.s; st.w = v('w', MURI.map(m => m[0]), h) || st.w; st.c = v('c', CORNICI.TIPI.map(t => t.id)) || st.c; st.l = v('l', CORNICI.LARGHE.map(l => l[0]), Number) || st.l; st.p = v('p', PASSE.map(p => p[0]), Number) || 0; st.pc = v('pc', CARTE.map(p => p[0]), h) || st.pc;
    const parti = () => setTimeout(() => apri(Q.get('casa')), 60); if (document.readyState === 'complete') parti(); else addEventListener('load', parti, { once: true });
  }
  return Object.assign(A, { misura, modello, apri, siPuo, stato: st });
})();
