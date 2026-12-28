// Il disegno contemporaneo della città: il museo con il nome sul vetro e la facciata luminosa, le scritte dentro il museo, i pezzi della piazza.
const CONTEMPO = { ROSSO: '#ff3b1d', NERO: '#1b1d1f', BIANCO: '#f5f5f3' };
{
  // ---------- la facciata luminosa: tre opere vere alla volta, in alta definizione, che cambiano a turno ----------
  // si caricano solo quando il museo è vicino, e la precedente si libera subito
  CONTEMPO.schermo = (scene, M, w, h) => {
    const N = 3, buio = new THREE.DataTexture(new Uint8Array([16, 17, 19, 255]), 1, 1); buio.needsUpdate = true; const pezzi = [], c = new THREE.Vector3().setFromMatrixPosition(M), ordine = ARTISTI.map((_, i) => i * 37 % ARTISTI.length); let prossima = 0;
    for (let i = 0; i < N; i++) {
      const U = { a: { value: buio }, b: { value: buio }, ra: { value: 1 }, rb: { value: 1 }, k: { value: 0 }, r: { value: w / N / h }, n: CITTA.U.notte };
      const m = new THREE.ShaderMaterial({ uniforms: U, fog: false, vertexShader: 'varying vec2 u; varying float d; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(position,1.); d=-p.z; gl_Position=projectionMatrix*p; }',
        fragmentShader: `uniform sampler2D a,b; uniform float ra,rb,k,r,n; varying vec2 u; varying float d;
vec3 opera(sampler2D t,float q,vec2 p){ vec2 s=q>r?vec2(r/q,1.):vec2(1.,q/r); return texture2D(t,(p-.5)*s+.5).rgb; }
void main(){ vec2 g=vec2(floor(150.*r),150.),f=fract(u*g)-.5; float vic=smoothstep(20.,6.,d),riga=floor(u.x*12.)/12.; float pas=smoothstep(0.,.18,k*1.5-riga*.32-u.y*.12); vec3 c=pas<=0.?opera(a,ra,u):mix(opera(a,ra,u),opera(b,rb,u),pas);
 c*=mix(1.,.5+.75*smoothstep(.52,.28,length(f)),vic); gl_FragColor=vec4(c*mix(1.25,.95,n),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
      const s = new THREE.Mesh(new THREE.PlaneGeometry(w / N - .12, h), m); s.applyMatrix4(M.clone().multiply(CITTA.TR0((i - 1) * w / N, 0, 0))); scene.add(s); pezzi.push({ U, t: -1, attesa: i * 3.5, carica: false });
    }
    const metti = (p, ora) => { p.carica = true; const a = ARTISTI[ordine[prossima++ % ordine.length]], im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = K.AN || 4; t.needsUpdate = true; p.U.b.value = t; p.U.rb.value = im.naturalWidth / im.naturalHeight; p.t = 0; p.carica = false; }; im.onerror = () => { p.carica = false; p.attesa = 6; }; im.src = OPERA_HD(a.id + '-0'); };
    let prima = 0; CITTA.anima.push(t => { const dt = Math.min(.1, Math.max(0, t - prima)); prima = t; const cam = UCCELLI.cam; if (!cam || MONDO.interno || cam.position.distanceTo(c) > 190) return;
      for (const p of pezzi) { if (p.t >= 0) { p.t += dt / 1.6; p.U.k.value = Math.min(1, p.t); if (p.t >= 1) { const v = p.U.a.value; p.U.a.value = p.U.b.value; p.U.ra.value = p.U.rb.value; p.U.k.value = 0; p.t = -1; p.attesa = 10.5; if (v !== buio) v.dispose(); } } else if (!p.carica && (p.U.a.value === buio || (p.attesa -= dt) <= 0)) metti(p); } });
  };

  // ---------- il museo, da fuori ----------
  const RAGGIO = 7.5; // angoli tondi della pianta
  const giro = (a, b, r, s) => { const L = [[2 * (a - r)], [Math.PI / 2 * r], [2 * (b - r)], [Math.PI / 2 * r]].map(q => q[0]), T = 2 * (L[0] + L[1] + L[2] + L[3]); s = (s % T + T) % T; const mezzo = s > T / 2; if (mezzo) s -= T / 2; let x, z, nx, nz;
    if (s < L[0]) { x = a - r - s; z = -b; nx = 0; nz = -1; } else if ((s -= L[0]) < L[1]) { const t = s / r; nx = -Math.sin(t); nz = -Math.cos(t); x = -(a - r) + nx * r; z = -(b - r) + nz * r; } else { s -= L[1]; if (s < L[2]) { x = -a; z = -(b - r) + s; nx = -1; nz = 0; } else { const t = (s - L[2]) / r; nx = -Math.cos(t); nz = Math.sin(t); x = -(a - r) + nx * r; z = b - r + nz * r; } }
    return mezzo ? [-x, -z, -nx, -nz, T] : [x, z, nx, nz, T]; };
  const tondo = (a, b, r) => { const s = new THREE.Shape(); s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0, false); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2, false); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5, false); return s; };
  const solaio = (k, b, a, d, r, y, h, z0, c) => { const g = new THREE.ExtrudeGeometry(tondo(a, d, r), { depth: h, bevelEnabled: false, curveSegments: K.leggero ? 6 : 14 }); g.rotateX(Math.PI / 2); k.add(b, g, CITTA.TR(0, y + h, z0), c); };
  CONTEMPO.museo = ({ k, TR, lathe, up, B, V }) => {
    const { BIANCO: BI, NERO } = CONTEMPO, TAU = Math.PI * 2, tel = K.leggero, A = 22.5, D = 12.5, Z = 4, y0 = 8, zF = Z - D;
    // il piazzale: grandi lastre chiare e fughe scure che portano alla porta
    for (let j = 0; j < 40; j++) { const f = (r, t) => V(Math.sin(t) * r, .09, Math.cos(t) * r).applyMatrix4(k.L); B.piazza.tri(f(0, 0), f(33, j / 40 * TAU), f(33, (j + 1) / 40 * TAU), [0, 0], [0, 5], [5, 5], K.col('#d2d3d1'), up); }
    for (let x = -30; x <= 30; x += 6) { const l = Math.sqrt(32.6 ** 2 - x * x); k.box('lucido', x, .093, 0, .035, .012, 2 * l, '#8d8f90'); k.box('lucido', 0, .093, x, 2 * l, .012, .035, '#8d8f90'); }
    // piano terra di vetro, arretrato, aperto sulla piazza
    solaio(k, 'pietra', A - 1.5, D - 1, RAGGIO - 1, .1, .22, Z, '#e6e6e3'); VETRI.fascia(k, 0, Z, 37, 18.5, 7.6); for (const [x, z] of [[-18.5, -9.25], [18.5, -9.25], [-18.5, 9.25], [18.5, 9.25]]) k.box('lucido', x, 4, Z + z, .16, 7.8, .16, NERO); for (let i = -4; i <= 4; i++) if (Math.abs(i) > 1) k.cyl('pietra', i * 4.6, 4, zF + .9, .2, .2, 8, BI, 20);
    solaio(k, 'pietra', A, D, RAGGIO, y0 - .4, .42, Z, BI); solaio(k, 'luce', A - 1.6, D - 1.6, RAGGIO - 1.6, y0 - .425, .02, Z, '#fff2dc'); solaio(k, 'pietra', A - .6, D - .6, RAGGIO - .6, y0 - .432, .008, Z, '#eceae6');
    // il volume sospeso e il velo di lame: si alza come un sipario verso un angolo
    solaio(k, 'vetro', A - 1.5, D - 1.5, RAGGIO - 1.5, y0, 9.4, Z, '#566570'); for (let j = 1; j < 3; j++) solaio(k, 'lucido', A - 1.42, D - 1.42, RAGGIO - 1.42, y0 + j * 3.15, .14, Z, NERO); solaio(k, 'pietra', A - 1, D - 1, RAGGIO - 1, y0 + 9.4, .4, Z, BI);
    const SW = 20, SH = 8, SX = -4.4, T = giro(A, D, RAGGIO, 0)[4], n = tel ? 170 : 290, onda = s => .5 + .5 * Math.sin(s / T * TAU * 3 + .9);
    for (let i = 0; i < n; i++) { const s = i / n * T, [x, z, nx, nz] = giro(A, D, RAGGIO, s); if (nz < -.99 && x > SX - SW / 2 - .25 && x < SX + SW / 2 + .25) continue; const o = onda(s), q = .35 + .95 * o, su = y0 + 9.9 + 3.6 * Math.pow(.5 + .5 * Math.sin(s / T * TAU - 2.2), 1.6), giu = y0 - .5 + 2.6 * Math.pow(.5 + .5 * Math.sin(s / T * TAU + 1.9), 5), ry = Math.atan2(nx, nz) + (o - .5) * 1.1; k.add('pietra', new THREE.BoxGeometry(.13, su - giu, q), TR(x - nx * .15, (su + giu) / 2, Z + z - nz * .15, 0, ry), BI); }
    // cornice nera della facciata luminosa (lo schermo si accende dopo, quando ci sono le opere)
    k.box('lucido', SX, y0 + .75 + SH / 2, zF + .1, SW + .5, SH + .5, .5, NERO); CONTEMPO.led = { M: k.L.clone().multiply(TR(SX, y0 + .75 + SH / 2, zF - .17, 0, Math.PI)), w: SW, h: SH };
    // la rotonda che si vede dentro esce dal tetto: un tamburo di metallo satinato con l'occhio di vetro
    { const yb = y0 + 9.6, ns = tel ? 72 : 120, X = 5, Zt = Z + 1, R = y => 8.2 + 1.4 * y / 9.5, pend = Math.atan2(1.4, 9.5);
      // sotto, una fascia di vetro accesa stacca la torre dal tetto; sopra, lamiere a doghe con i giunti, e il bordo sottile
      k.add('luce', lathe([[7.7, .1], [7.7, 1.25]], ns), TR(X, yb, Zt), '#ffe9c8'); k.add('vetro', lathe([[8.25, .1], [8.4, 1.3]], ns), TR(X, yb, Zt), '#9db4be'); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; k.box('lucido', X + Math.sin(a) * 8.36, yb + .68, Zt + Math.cos(a) * 8.36, .05, 1.24, .09, NERO, a); }
      k.add('titanio', lathe([[8.1, 1.3], [R(1.3) + .06, 1.3], [R(9.5) + .06, 9.5], [9.72, 9.62], [9.72, 9.9], [9.3, 9.9], [8.95, 8.6]], ns), TR(X, yb, Zt), '#dfe2e4');
      const nd = tel ? 60 : 96, L = 8.2 / Math.cos(pend); for (let i = 0; i < nd; i++) { const a = (i + .5) / nd * TAU, m = 5.4; k.add('titanio', new THREE.BoxGeometry(.05, L, .13), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pend, a, 0, 'YXZ')).setPosition(X + Math.sin(a) * (R(m) + .1), yb + m, Zt + Math.cos(a) * (R(m) + .1)), '#f1f3f4'); } } k.add('vetro', new THREE.SphereGeometry(8.9, 40, 8, 0, TAU, 0, .55), TR(5, y0 + 9.6 + 1.1, Z + 1), '#8fa6b1'); k.add('luce', new THREE.TorusGeometry(9.3, .05, 5, tel ? 48 : 96), TR(5, y0 + 19.45, Z + 1, Math.PI / 2), '#fff0d8');
    // una pensilina sottile segna l'ingresso. Niente insegna: il nome si legge sul vetro, accanto alla porta
    const l = 12.4, zP = zF - 3.6, yP = 4.35; k.box('pietra', 0, yP + .13, zF - .6, l + 1.4, .26, 6.4, BI); k.box('luce', 0, yP - .012, zF - .6, l + .4, .02, 5.4, '#fff2dc'); k.box('pietra', 0, yP - .03, zF - .6, l + .1, .02, 5.1, '#efefec'); for (const s of [-1, 1]) k.box('pietra', s * (l / 2 + .55), yP / 2, zP + .5, .22, yP, 1.4, BI);
    VETRI.scrivi(k, ['Re d’ItalIA', 'Art Museum'], 5.55, 2.35, Z - 9.25 - .1, 3);
    // panche lunghe di cemento chiaro, ai lati dell'ingresso
    for (const s of [-1, 1]) { k.box('pietra', s * 17, .52, -17, 8, .16, .9, '#f0f0ee'); k.box('lucido', s * 17, .26, -17, 7.4, .36, .5, NERO); for (const x of [-2.5, 0, 2.5]) k.ostacolo(s * 17 + x, -17, .9); k.ostacolo(s * (l / 2 + .55), zP + .5, .6); }
    CITTA.ostacoli.push([[-19, Z - 9.7], [19, Z - 9.7], [19, Z + 9.7], [-19, Z + 9.7]].map(([x, z]) => { const p = V(x, 0, z).applyMatrix4(k.L); return [p.x, p.z]; }));
  };

  // ---------- il Tempietto, disegnato oggi: colonne lisce, un anello sottile e una cupola di metallo lucido ----------
  CONTEMPO.tempio = ({ W, TR, lathe, ang }) => { const BI = CONTEMPO.BIANCO, n = K.leggero ? 48 : 96;
    for (let j = 0; j < 16; j++) { const a = ang(j + .5); W.cyl('pietra', Math.sin(a) * 7.8, 5.2, Math.cos(a) * 7.8, .27, .27, 7.4, BI, 24); }
    W.add('pietra', lathe([[4.9, 0], [9.5, 0], [9.62, .12], [9.62, .5], [9.5, .62], [4.9, .62]], n), TR(0, 8.85, 0), BI); W.add('luce', new THREE.TorusGeometry(8.9, .045, 5, n), TR(0, 8.84, 0, Math.PI / 2), '#fff0d4'); W.add('pietra', lathe([[5, 0], [5.25, .0], [5.25, .9], [5, .9]], n), TR(0, 9.4, 0), BI);
    W.add('acciaio', lathe(Array.from({ length: 33 }, (_, i) => { const t = i / 32 * Math.PI / 2; return [6.1 * Math.cos(t) + .01, 6.1 * Math.sin(t)]; }), n), TR(0, 10.1, 0), '#ffffff'); W.add('pietra', lathe([[5.2, 0], [6.3, 0], [6.3, .16], [5.2, .16]], n), TR(0, 10, 0), BI);
  };
  // vasche a sfioro, a filo di pietra scura
  CONTEMPO.fontana = (k, TR, lathe) => { k.add('pietra', lathe([[5.7, 0], [5.8, .42], [5.75, .5], [5.2, .5], [5.15, .2], [0, .2]], 72), TR(), '#eeeeec'); k.add('lucido', lathe([[5.15, .22], [0, .22]], 60), TR(), '#22262a'); };

  // ---------- scritte grandi dentro il museo ----------
  // un foglio solo; ogni scritta ha il suo spazio, senza fondo: le lettere stanno sul muro
  CONTEMPO.pagina = () => {
    const q = K.leggero ? .5 : 1, W = 2048, H = 2048, [c, x] = K.canvas(W * q, H * q), t = K.tex(c, true, false); x.scale(q, q); x.fillStyle = 'rgba(255,255,255,.004)'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), fatte = {}; let X = 6, Y = 6, R = 0;
    // px = altezza del carattere nel foglio; restituisce la casella e quanto è larga rispetto all'altezza
    const testo = (s, px = 150, peso = 600) => { const id = s + px + peso; if (fatte[id]) return fatte[id]; x.font = `${peso} ${px}px Figtree, "Helvetica Neue", Arial, sans-serif`; x.letterSpacing = -px * .018 + 'px'; const w = Math.ceil(x.measureText(s).width + px * .08), h = Math.ceil(px * 1.12); if (X + w > W - 6) { X = 6; Y += R + 8; R = 0; } if (Y + h > H) { console.warn('foglio pieno', s); return fatte[id] = { uv: [0, 0, .001, .001], r: 1 }; } x.fillText(s, X + px * .03, Y + px * .86); R = Math.max(R, h); const o = fatte[id] = { uv: [X / W, 1 - (Y + h) / H, (X + w) / W, 1 - Y / H], r: w / h }; X += w + 8; t.needsUpdate = true; return o; };
    return { mat, testo };
  };
}
