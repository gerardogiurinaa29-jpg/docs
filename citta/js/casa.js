// L'opera a casa tua: su iPhone e iPad si appende alla parete vera con AR Quick Look, ovunque si prova su una foto della stanza.
// Il modello per la realtà aumentata nasce sul telefono dall'immagine già pubblicata: sul sito non pesa nulla.
// La grandezza viene solo dalle misure della scheda. Se mancano, non tornano con la foto o l'opera è una scultura, si può solo scrivere alla galleria.
const CASA = (() => {
  const DOCS = 'https://gerardogiurinaa29-jpg.github.io/docs/', POSTA = 'info@reditaliaart.com', TEL = '+39089301397', SPESSORE = .03, SCARTO = .12;
  const el = (tag, cls, testo) => { const e = document.createElement(tag); if (cls) e.className = cls; if (testo != null) e.textContent = testo; return e; };

  // ---------- le misure: { w, h } in centimetri, oppure null ----------
  const misura = (testo, prop) => {
    const N = '(\\d+(?:[.,]\\d+)?)', m = [...testo.matchAll(new RegExp(`${N}\\s*[x×]\\s*${N}(?:\\s*[x×]\\s*${N})?`, 'gi'))];
    if (m.length !== 1 || m[0][3] || /riposizionabil/i.test(testo) || !(prop > 0)) return null;
    // nelle schede base e altezza non hanno un ordine fisso: decide la forma della foto
    const [a, b] = [m[0][1], m[0][2]].map(v => +v.replace(',', '.')), scarto = r => Math.abs(prop / r - 1); if (Math.min(scarto(a / b), scarto(b / a)) > SCARTO) return null;
    const w = Math.sqrt(a * b * prop); return { w, h: w / prop, testo: `${m[0][1]} x ${m[0][2]} cm` };
  };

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
  const usda = ({ w, h }) => {
    const X = (w / 200).toFixed(5), Y = (h / 200).toFixed(5), Z = (SPESSORE / 2).toFixed(5), p = s => '[' + s.split(' ').map(q => `(${q[0]}${X}, ${q[1]}${Y}, ${q[2]}${Z})`).join(', ').replace(/\+/g, '') + ']';
    const maglia = (nome, facce, punti, normali, mat, uv = '') => `
        def Mesh "${nome}" (
            prepend apiSchemas = ["MaterialBindingAPI"]
        )
        {
            float3[] extent = [(-${X}, -${Y}, -${Z}), (${X}, ${Y}, ${Z})]
            int[] faceVertexCounts = [${facce.map(() => 4).join(', ')}]
            int[] faceVertexIndices = [${facce.flat().join(', ')}]
            point3f[] points = ${p(punti)}
            normal3f[] normals = [${normali.flatMap(n => [n, n, n, n]).join(', ')}] (
                interpolation = "faceVarying"
            )${uv}
            uniform token subdivisionScheme = "none"
            rel material:binding = </Opera/Materiali/${mat}>
        }`;
    return `#usda 1.0
(
    defaultPrim = "Opera"
    metersPerUnit = 1
    upAxis = "Y"
)

def Xform "Opera" (
    kind = "component"
)
{
    def Xform "Quadro"
    {${maglia('Tela', [[0, 1, 2, 3]], '--+ +-+ +++ -++', ['(0, 0, 1)'], 'Dipinto', `
            texCoord2f[] primvars:st = [(0, 0), (1, 0), (1, 1), (0, 1)] (
                interpolation = "vertex"
            )`)}
${maglia('Telaio', [[1, 0, 3, 2], [0, 4, 7, 3], [5, 1, 2, 6], [7, 6, 2, 3], [0, 1, 5, 4]], '--- +-- ++- -+- --+ +-+ +++ -++', ['(0, 0, -1)', '(-1, 0, 0)', '(1, 0, 0)', '(0, 1, 0)', '(0, -1, 0)'], 'Bordo')}
    }

    def Scope "Materiali"
    {
        def Material "Dipinto"
        {
            token outputs:surface.connect = </Opera/Materiali/Dipinto/Superficie.outputs:surface>

            def Shader "Superficie"
            {
                uniform token info:id = "UsdPreviewSurface"
                color3f inputs:diffuseColor.connect = </Opera/Materiali/Dipinto/Immagine.outputs:rgb>
                float inputs:metallic = 0
                float inputs:roughness = 0.85
                token outputs:surface
            }

            def Shader "Coordinate"
            {
                uniform token info:id = "UsdPrimvarReader_float2"
                string inputs:varname = "st"
                float2 outputs:result
            }

            def Shader "Immagine"
            {
                uniform token info:id = "UsdUVTexture"
                asset inputs:file = @opera.jpg@
                token inputs:sourceColorSpace = "sRGB"
                float2 inputs:st.connect = </Opera/Materiali/Dipinto/Coordinate.outputs:result>
                token inputs:wrapS = "clamp"
                token inputs:wrapT = "clamp"
                float3 outputs:rgb
            }
        }

        def Material "Bordo"
        {
            token outputs:surface.connect = </Opera/Materiali/Bordo/Superficie.outputs:surface>

            def Shader "Superficie"
            {
                uniform token info:id = "UsdPreviewSurface"
                color3f inputs:diffuseColor = (0.8, 0.77, 0.7)
                float inputs:metallic = 0
                float inputs:roughness = 0.95
                token outputs:surface
            }
        }
    }
}
`;
  };
  const modello = async (im, m) => {
    const c = el('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0);
    const jpg = await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('immagine')), 'image/jpeg', .92));
    return zip([['opera.usda', new TextEncoder().encode(usda(m))], ['opera.jpg', new Uint8Array(await jpg.arrayBuffer())]]);
  };

  // ---------- chi può appenderla dal vivo ----------
  const UA = navigator.userAgent, IOS = /iPad|iPhone|iPod/.test(UA) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const AR = IOS && (/CriOS\/|EdgiOS\/|FxiOS\/|GSA\/|DuckDuckGo\//.test(UA) || (() => { const r = el('a').relList; return !!(r && r.supports && r.supports('ar')); })());

  // ---------- il foglio ----------
  const F = el('section', 'foglio largo'); F.id = 'casaF'; F.hidden = true;
  F.innerHTML = `<style>#casaF canvas{display:block;width:100%;height:auto;max-height:56vh;object-fit:contain;margin:14px auto 0;border-radius:12px;background:#120e0b;touch-action:pan-y;cursor:grab}#casaF .di{font-weight:600}@media(max-width:620px){#casaF.largo{top:calc(12px + var(--st));bottom:calc(12px + var(--sb));max-height:none;z-index:11}#casaF canvas{max-height:46vh}}</style>
    <button class="x" aria-label="Torna all’opera">×</button><p class="chi"></p><h2></h2><p class="di"></p>
    <div class="az"><button class="pr vivo">Appendila alla tua parete</button><button class="sec foto">Usa una foto della stanza</button></div><p class="nota come" role="status"></p>
    <canvas role="img"></canvas><div class="scala" hidden><label for="casaL">Quanto è larga la parete che si vede nella foto? <span></span></label><input type="range" id="casaL" min="100" max="800" step="10" value="300"></div><p class="nota sotto"></p>
    <div class="az"><button class="sec salva">Salva o manda l’immagine</button></div>
    <h3>Ti piace?</h3><p>Chiedi alla galleria prezzo e disponibilità.</p><div class="az"><a class="pr posta">Scrivi alla galleria</a><a href="tel:${TEL}">Chiama 089 301397</a></div><input type="file" accept="image/*" hidden>`;
  document.body.append(F);
  const q = s => F.querySelector(s), tela = q('canvas'), ctx = tela.getContext('2d'), linea = q('#casaL'), file = q('[type=file]');
  let ora = null, foto = null, posto = null, blob = null, turno = 0;

  const posta = o => `mailto:${POSTA}?subject=${encodeURIComponent(`Informazioni su «${o.t}», di ${o.a.n}`)}&body=${encodeURIComponent(`Buongiorno,\nho visto a I-Piero «${o.t}», di ${o.a.n}, e vorrei informazioni su misure, prezzo e disponibilità.\n\n${DOCS}opera/${o.k}/\n\nGrazie`)}`;

  // una parete di 3,6 metri con un divano di 2: serve a capire la grandezza prima di scegliere la propria foto
  const esempio = () => {
    const W = tela.width, H = tela.height, c = W / 360, r = (x, y, w, h, col, g = 0) => { ctx.fillStyle = col; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x * c, y * c, w * c, h * c, g * c); else ctx.rect(x * c, y * c, w * c, h * c); ctx.fill(); };
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#e9e1d2'); g.addColorStop(1, '#cfc4b0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); r(0, 246, 360, 24, '#8a6a4c'); r(0, 240, 360, 6, '#f3ede2');
  };
  const divano = () => { const c = tela.width / 360, r = (x, y, w, h, col, g) => { ctx.fillStyle = col; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x * c, y * c, w * c, h * c, g * c); else ctx.rect(x * c, y * c, w * c, h * c); ctx.fill(); }; r(92, 252, 6, 8, '#3b2a1c', 1); r(262, 252, 6, 8, '#3b2a1c', 1); r(88, 184, 184, 60, '#53685f', 9); r(98, 214, 82, 22, '#6b8278', 6); r(181, 214, 82, 22, '#6b8278', 6); r(80, 204, 20, 50, '#5d746a', 8); r(260, 204, 20, 50, '#5d746a', 8); r(96, 234, 168, 20, '#53685f', 5); };
  const disegna = () => {
    if (!ora) return; const W = tela.width, H = tela.height, s = W / (foto ? +linea.value : 360), w = ora.m.w * s, h = ora.m.h * s;
    if (foto) ctx.drawImage(foto, 0, 0, W, H); else esempio();
    ctx.save(); ctx.shadowColor = '#0009'; ctx.shadowBlur = Math.max(4, 5 * s); ctx.shadowOffsetX = 1.2 * s; ctx.shadowOffsetY = 2.5 * s; ctx.fillStyle = '#cfc6b4'; ctx.fillRect(posto.x * W - w / 2, posto.y * H - h / 2, w, h); ctx.restore();
    ctx.drawImage(ora.im, posto.x * W - w / 2, posto.y * H - h / 2, w, h); if (!foto) divano();
    q('.scala span').textContent = (linea.value / 100).toLocaleString('it-IT', { minimumFractionDigits: 1 }) + ' metri';
  };
  const prepara = () => {
    tela.width = foto ? foto.width : 1080; tela.height = foto ? foto.height : 810; posto = { x: .5, y: foto ? .42 : .36 }; q('.scala').hidden = !foto;
    q('.sotto').textContent = foto ? 'Trascina l’opera dove la vorresti. La grandezza è fedele se indichi bene la larghezza della parete e la foto è scattata di fronte. La foto resta sul tuo dispositivo.' : 'Parete di esempio larga 3,6 metri, con un divano di 2 metri. Trascina l’opera per spostarla.';
    q('.foto').textContent = foto ? 'Cambia foto' : 'Usa una foto della stanza'; disegna();
  };
  linea.oninput = disegna;
  tela.onpointerdown = e => { if (!ora) return; try { tela.setPointerCapture(e.pointerId); } catch (x) { } const r = tela.getBoundingClientRect(), k = Math.min(r.width / tela.width, r.height / tela.height), da = { x: e.clientX, y: e.clientY, ...{ px: posto.x, py: posto.y } }; tela.onpointermove = v => { posto = { x: Math.max(0, Math.min(1, da.px + (v.clientX - da.x) / k / tela.width)), y: Math.max(0, Math.min(1, da.py + (v.clientY - da.y) / k / tela.height)) }; disegna(); }; };
  tela.onpointerup = tela.onpointercancel = () => tela.onpointermove = null;
  q('.foto').onclick = () => file.click();
  file.onchange = () => { const f = file.files[0]; if (!f) return; const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)); foto = el('canvas'); foto.width = i.naturalWidth * k | 0; foto.height = i.naturalHeight * k | 0; foto.getContext('2d').drawImage(i, 0, 0, foto.width, foto.height); URL.revokeObjectURL(u); prepara(); tela.scrollIntoView({ block: 'center' }); }; i.onerror = () => { URL.revokeObjectURL(u); q('.sotto').textContent = 'Questa foto non si apre. Prova con un JPG o un PNG.'; }; i.src = u; file.value = ''; };
  q('.salva').onclick = () => tela.toBlob(async b => {
    const f = new File([b], 'opera-a-casa-mia.jpg', { type: 'image/jpeg' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
    const a = el('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/jpeg', .9);

  // ---------- AR Quick Look: collegamento nascosto con un'immagine dentro, come vuole Safari ----------
  const ponte = el('a'); ponte.rel = 'ar'; ponte.style.display = 'none'; ponte.append(el('img')); document.body.append(ponte);
  // il tasto nel riquadro in basso, dentro la realtà aumentata, riporta qui e apre la posta
  ponte.addEventListener('message', e => { if (e.data !== '_apple_ar_quicklook_button_tapped' || !ora) return; q('.posta').scrollIntoView({ block: 'center' }); location.href = posta(ora.o); });
  q('.vivo').onclick = () => {
    if (!blob) return; const p = { allowsContentScaling: 0, canonicalWebPageURL: `${DOCS}opera/${ora.o.k}/`, custom: DOCS + 'museo/casa/banner.html', customHeight: 'small' };
    ponte.href = blob + '#' + Object.entries(p).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&'); ponte.download = 'opera.usdz'; ponte.click();
  };

  const apri = async o => {
    const io = ++turno, im = $('#oGrande'), m = o.m; const copia = new Image(); copia.src = im.currentSrc || im.src; await copia.decode().catch(() => { }); if (io !== turno || !copia.naturalWidth) return;
    ora = { o, m, im: copia }; F.querySelector('.chi').textContent = o.a.n; q('h2').textContent = o.t; q('.di').textContent = 'Misure: ' + m.testo; tela.setAttribute('aria-label', `${o.t}, di ${o.a.n}, appesa a una parete`); q('.posta').href = posta(o);
    const v = q('.vivo'); v.hidden = !AR; v.disabled = true; q('.foto').className = (AR ? 'sec' : 'pr') + ' foto';
    q('.come').textContent = AR ? 'Preparo l’opera…' : IOS ? 'Per appenderla dal vivo alla parete, apri questa pagina in Safari.' : 'Con un iPhone o un iPad la appendi dal vivo alla tua parete, a grandezza reale.';
    SUONO.zitto(); document.querySelectorAll('.foglio').forEach(f => f.hidden = true); F.hidden = false; F.scrollTop = 0; prepara();
    if (blob) { URL.revokeObjectURL(blob); blob = null; }
    if (AR) try { const b = await modello(copia, m); if (io !== turno) return; blob = URL.createObjectURL(b); v.disabled = false; q('.come').textContent = 'Inquadra la stanza e muovi piano il telefono, poi trascina l’opera sulla parete. È a grandezza reale, secondo le misure della scheda.'; } catch (e) { if (io === turno) { v.hidden = true; q('.come').textContent = 'Qui non riesco a preparare la vista dal vivo. Prova con una foto della stanza.'; } }
  };
  q('.x').onclick = () => { F.hidden = true; $('#artista').hidden = false; };

  // ---------- il pulsante nella scheda segue l'opera mostrata in grande ----------
  const b = el('button', 'sec', 'Vedila a casa tua'), s = el('a', 'sec', 'Scrivi alla galleria'), G = $('#oGrande'); b.id = 'oCasa'; b.hidden = s.hidden = true; $('#artista .info > .az').append(b); // alla galleria si scrive da «Compra quest’opera»
  const segui = () => {
    const m = /([^/]+)-(\d+)\.jpg$/.exec(G.getAttribute('src') || ''), a = m && ARTISTI.find(a => a.id === m[1]), v = a && a.o[+m[2]]; b.hidden = s.hidden = true; if (!v || !G.complete || !G.naturalWidth) return;
    const o = { k: `${a.id}-${+m[2]}`, a, t: v[0], m: misura(v.slice(1).join(' '), G.naturalWidth / G.naturalHeight) }; b.hidden = !o.m; s.hidden = !!o.m; s.href = posta(o); b.onclick = () => apri(o);
  };
  G.addEventListener('load', segui); new MutationObserver(segui).observe(G, { attributes: true, attributeFilter: ['src'] });
  return { misura, modello };
})();
