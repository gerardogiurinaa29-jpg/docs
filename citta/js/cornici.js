// Le cornici di «Provala a casa»: come sono fatte, come si disegnano e come diventano un modello 3D.
// Tutte le misure sono in centimetri. Sono cornici d'esempio: quella vera, con il suo prezzo, la conferma la galleria.
const CORNICI = (() => {
  // tinta di base, luce e ombra del profilo; "vena" è il segno del legno, "cassetta" lascia un filo d'aria intorno alla tela
  const TIPI = [
    { id: 'no', n: 'Solo tela' },
    { id: 'nera', n: 'Nera', c: '#24211f', su: '#4b4642', giu: '#0e0d0c', f: 'filo' },
    { id: 'bianca', n: 'Bianca', c: '#f1ede4', su: '#ffffff', giu: '#c9c2b4', f: 'filo' },
    { id: 'rovere', n: 'Rovere', c: '#c79b66', su: '#e2bd8c', giu: '#93693d', vena: '#7d5430', f: 'filo' },
    { id: 'noce', n: 'Noce', c: '#6a4329', su: '#94674a', giu: '#3a2212', vena: '#2a170b', f: 'filo' },
    { id: 'oro', n: 'Oro', c: '#c39a4b', su: '#f6dfa0', giu: '#77541c', f: 'gola' },
    { id: 'argento', n: 'Argento', c: '#b9b7b1', su: '#f4f3ef', giu: '#74726d', f: 'gola' },
    { id: 'cassa-nera', n: 'Cassetta nera', c: '#24211f', su: '#46413d', giu: '#0e0d0c', f: 'filo', cassetta: 1 },
    { id: 'cassa-rovere', n: 'Cassetta rovere', c: '#c79b66', su: '#e2bd8c', giu: '#93693d', vena: '#7d5430', f: 'filo', cassetta: 1 }
  ];
  const LARGHE = [[1.5, 'Sottile'], [3, 'Media'], [6, 'Larga']], ARIA = .8;
  const tipo = id => TIPI.find(t => t.id === id) || TIPI[0];
  // ingombro: tela, passepartout, aria e cornice
  const misura = ({ w, h }, s) => { const t = tipo(s.c), no = t.id === 'no', f = no ? 0 : t.cassetta ? Math.min(s.l, 3) : s.l, p = no || t.cassetta ? 0 : s.p, a = t.cassetta ? ARIA : 0; return { t, f, p, a, iw: w + 2 * (p + a), ih: h + 2 * (p + a), W: w + 2 * (p + a + f), H: h + 2 * (p + a + f) }; };

  const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
  // il profilo dal bordo esterno (0) a quello interno (1), per un lato in luce o in ombra
  const profilo = (g, t, luce) => {
    const c = k => k > 0 ? mix(t.c, t.su, k) : mix(t.c, t.giu, -k), P = t.f === 'gola' ? [[0, -.5], [.05, .5], [.13, .9], [.2, .1], [.27, -.6], [.36, -.35], [.62, .35], [.74, .8], [.8, -.55], [.86, .55], [.94, .95], [1, -.4]] : [[0, -.35], [.06, .55], [.14, .08], [.84, 0], [.93, .35], [1, -.55]];
    P.forEach(([q, k]) => g.addColorStop(q, c(Math.max(-1, Math.min(1, k + luce)))));
  };
  // disegna l'opera incorniciata con il centro in (0, 0); s = punti per centimetro
  const disegna = (x, im, m, st, s, ombra) => {
    const d = misura(m, st), t = d.t, W = d.W * s, H = d.H * s, f = d.f * s, w = m.w * s, h = m.h * s;
    if (ombra) { x.save(); x.fillStyle = '#4a4036'; x.shadowColor = 'rgba(30,20,10,.42)'; x.shadowBlur = 7 * s; x.shadowOffsetX = 1.8 * s; x.shadowOffsetY = 4 * s; x.fillRect(-W / 2, -H / 2, W, H); x.shadowColor = 'rgba(20,12,6,.5)'; x.shadowBlur = 1.6 * s; x.shadowOffsetX = .4 * s; x.shadowOffsetY = .8 * s; x.fillRect(-W / 2, -H / 2, W, H); x.restore(); }
    const iw = d.iw * s, ih = d.ih * s;
    if (d.a) { x.fillStyle = mix(t.giu, '#000000', .45); x.fillRect(-iw / 2, -ih / 2, iw, ih); }
    if (d.p) { x.fillStyle = st.pc; x.fillRect(-iw / 2, -ih / 2, iw, ih); const b = Math.max(1, .22 * s); x.fillStyle = '#fffdf8'; x.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b); x.fillStyle = 'rgba(60,45,30,.28)'; x.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, b * .6); x.fillRect(-w / 2 - b, -h / 2 - b, b * .6, h + 2 * b); }
    x.drawImage(im, -w / 2, -h / 2, w, h);
    if (!f) { const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(.012, 'rgba(255,255,255,0)'); g.addColorStop(.985, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h); return d; }
    // l'ombra che la cornice getta verso l'interno
    { const o = Math.min(2.2 * s, iw * .1), L = [[0, -ih / 2, 0, -ih / 2 + o, .34], [-iw / 2, 0, -iw / 2 + o * .8, 0, .26]]; for (const [a, b, c, e, k] of L) { const g = x.createLinearGradient(a, b, c, e); g.addColorStop(0, `rgba(20,12,6,${k})`); g.addColorStop(1, 'rgba(20,12,6,0)'); x.fillStyle = g; x.fillRect(-iw / 2, -ih / 2, iw, ih); } }
    // quattro aste tagliate a quarantacinque gradi: in alto, a destra, in basso, a sinistra
    [[0, W, H, .16], [1, H, W, -.12], [2, W, H, -.3], [3, H, W, .06]].forEach(([giro, l, alt, luce]) => {
      x.save(); x.rotate(giro * Math.PI / 2); x.beginPath(); x.moveTo(-l / 2, -alt / 2); x.lineTo(l / 2, -alt / 2); x.lineTo(l / 2 - f, -alt / 2 + f); x.lineTo(-l / 2 + f, -alt / 2 + f); x.closePath(); x.clip();
      const g = x.createLinearGradient(0, -alt / 2, 0, -alt / 2 + f); profilo(g, t, luce); x.fillStyle = g; x.fillRect(-l / 2, -alt / 2, l, f + 1);
      if (t.vena) { let r = 11 + giro * 7; const caso = () => (r = r * 16807 % 2147483647) / 2147483647; x.strokeStyle = t.vena; for (let i = 0; i < 26; i++) { const y = -alt / 2 + caso() * f, a = -l / 2 + caso() * l * .9, b = a + l * (.12 + caso() * .4); x.globalAlpha = .08 + caso() * .2; x.lineWidth = Math.max(.5, s * (.03 + caso() * .09)); x.beginPath(); x.moveTo(a, y); x.bezierCurveTo(a + (b - a) / 3, y + f * .05 * (caso() - .5), a + (b - a) * .66, y + f * .09 * (caso() - .5), b, y); x.stroke(); } x.globalAlpha = 1; }
      x.restore(); });
    x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = Math.max(.6, .06 * s); x.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.moveTo(a * W / 2, b * H / 2); x.lineTo(a * (W / 2 - f), b * (H / 2 - f)); } x.stroke();
    return d;
  };

  // ---------- il modello per la realtà aumentata: il fronte è il disegno qui sopra, i rilievi sono veri ----------
  const usda = (m, st) => {
    const d = misura(m, st), t = d.t, n = v => v.toFixed(5), X = d.W / 200, Y = d.H / 200, x = d.iw / 200, y = d.ih / 200, P = d.f ? .035 : .028, z0 = -P / 2, z2 = P / 2, z1 = d.f ? z2 - (d.a ? .006 : .011) : z2, F = [], L = [];
    const ang = (a, b, z) => [[-a, -b, z], [a, -b, z], [a, b, z], [-a, b, z]], E = ang(X, Y, z2), I = ang(x, y, z2), J = ang(x, y, z1), B = ang(X, Y, z0), N = [[0, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 0, 0]];
    F.push([J, [0, 0, 1]]); for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; if (d.f) { F.push([[E[i], E[k], I[k], I[i]], [0, 0, 1]]); L.push([[I[i], I[k], J[k], J[i]], N[i].map(v => -v)]); } L.push([[B[i], B[k], E[k], E[i]], N[i]]); } L.push([[B[1], B[0], B[3], B[2]], [0, 0, -1]]);
    const v3 = p => `(${p.map(n).join(', ')})`, maglia = (nome, Q, mat, uv) => `
        def Mesh "${nome}" (
            prepend apiSchemas = ["MaterialBindingAPI"]
        )
        {
            float3[] extent = [(-${n(X)}, -${n(Y)}, -${n(P / 2)}), (${n(X)}, ${n(Y)}, ${n(P / 2)})]
            int[] faceVertexCounts = [${Q.map(() => 4).join(', ')}]
            int[] faceVertexIndices = [${Q.flatMap((_, i) => [0, 1, 2, 3].map(j => i * 4 + j)).join(', ')}]
            point3f[] points = [${Q.flatMap(q => q[0].map(v3)).join(', ')}]
            normal3f[] normals = [${Q.flatMap(q => q[0].map(() => v3(q[1]))).join(', ')}] (
                interpolation = "vertex"
            )${uv ? `
            texCoord2f[] primvars:st = [${Q.flatMap(q => q[0].map(p => `(${n(p[0] / X / 2 + .5)}, ${n(p[1] / Y / 2 + .5)})`)).join(', ')}] (
                interpolation = "vertex"
            )` : ''}
            uniform token subdivisionScheme = "none"
            rel material:binding = </Opera/Materiali/${mat}>
        }`, lato = [1, 3, 5].map(i => n((parseInt((t.c || '#e6dfd0').slice(i, i + 2), 16) / 255) ** 2.2)).join(', ');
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
    {${maglia('Fronte', F, 'Dipinto', true)}
${maglia('Lati', L, 'Bordo', false)}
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
                float inputs:roughness = 0.8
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
                color3f inputs:diffuseColor = (${lato})
                float inputs:metallic = ${t.f === 'gola' ? '0.6' : '0'}
                float inputs:roughness = ${t.f === 'gola' ? '0.4' : '0.7'}
                token outputs:surface
            }
        }
    }
}
`;
  };
  // il fronte del modello: la stessa opera incorniciata, senza ombre sul muro
  const fronte = (im, m, st) => { const d = misura(m, st), s = Math.min(1800 / Math.max(d.W, d.H), im.naturalWidth * 1.5 / m.w), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.round(d.W * s); c.height = Math.round(d.H * s); x.translate(c.width / 2, c.height / 2); x.imageSmoothingQuality = 'high'; disegna(x, im, m, st, s); return c; };
  return { TIPI, LARGHE, tipo, misura, disegna, usda, fronte };
})();
