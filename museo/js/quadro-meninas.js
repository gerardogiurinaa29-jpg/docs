// Diego Velázquez, Las Meninas, 1656, Museo del Prado. Opera di pubblico dominio (l'autore è morto nel 1660).
// Le figure, il cane e la grande tela sono il dipinto vero, con la profondità ricavata dall'originale; parete di fondo, finestre e soffitto sono la sua pittura riportata sui piani della sala.
// Immaginato: ciò che le figure nascondono, il pavimento in fondo, la parete sinistra e la metà della sala da cui si arriva.
QUADRI.aggiungi({ id: 'meninas', nome: 'Las Meninas', titolo: 'Las Meninas', autore: 'Diego Velázquez', anno: '1656', w: 3.6, h: 4.15, img: 'meninas.webp', yaw: 0,
suoni: { strati: { uccelli: .10, vento: .04 }, eventi: [['cigolio', 18, 45, .06], ['campana', 60, 130, .04]], suolo: 'legno', eco: .4 },
file: () => [['citta.webp'], ['vero-meninas-fondo.webp'], ['vero-meninas-destra.webp'], ['vero-meninas-soffitto.webp'], ['vero-meninas-terra.webp'], ['vero-meninas-ombra.webp']],
fa(G, [citta, fondo, destra, soffitto, terra, ombra], s) {
  const CHIARO = ' o=pow(o,vec3(.86));'; // un filo di luce in più, uguale per tutto, per gli schermi dei telefoni
  const XA = -5.15, XB = 1.06, Z1 = -9.3, Z0 = 2.4, H = 3.99, U = 9.3 / 910, YE = 1.385; for (const t of [destra, soffitto, terra, ombra]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }
  const un = { a: { value: fondo }, b: { value: destra }, c: { value: soffitto }, d: { value: terra }, e: { value: ombra } }, parete = (w, h, p, r, f) => VERO.parete(G, w, h, p, r, un, f + CHIARO), xm = (XA + XB) / 2, zm = (Z0 + Z1) / 2;
  parete(XB - XA, H, [xm, H / 2, Z1], [0, 0, 0], `o=texture2D(a,vU).rgb;`);
  // la parete delle finestre continua a specchio nella metà di sala fuori dalla tela
  parete(Z0 - Z1, H, [XB, H / 2, zm], [0, -Math.PI / 2, 0], `o=texture2D(b,vec2((p.z+9.3)/6.38,p.y/${H})).rgb;`);
  parete(XB - XA, Z0 - Z1, [xm, H, zm], [Math.PI / 2, 0, 0], `o=texture2D(c,vec2((p.x-(${XA}))/${(XB - XA).toFixed(3)},1.-(p.z+9.3)/5.05)).rgb;`);
  parete(Z0 - Z1, H, [XA, H / 2, zm], [0, Math.PI / 2, 0], `o=texture2D(e,p.zy/2.9).rgb*mix(.75,1.5,smoothstep(-8.,-1.,p.z))*(.7+.3*smoothstep(0.,.8,p.y));`);
  parete(XB - XA, H, [xm, H / 2, Z0], [0, Math.PI, 0], `o=texture2D(e,p.xy/2.9).rgb*1.25*(.7+.3*smoothstep(0.,.8,p.y));`);
  // il pavimento: chiaro davanti, dove cade la luce della finestra, sempre più scuro verso il fondo; ombre raccolte sotto le figure
  const OMB = [[-.72, -3.66, .62, .30], [-1.18, -3.5, .55, .34], [.30, -3.75, .62, .34], [.92, -3.55, .5, .34], [.62, -3.15, .62, .22], [-1.75, -3.1, .85, .16], [-1.35, -4.45, .5, .4]];
  parete(XB - XA, Z0 - Z1, [xm, 0, zm], [-Math.PI / 2, 0, 0], `o=texture2D(d,p.xz/1.9).rgb*vec3(.86,.95,1.06); float l=mix(.16,1.,smoothstep(-5.6,-3.3,p.z)); l*=mix(1.,.55,smoothstep(-2.6,1.6,p.z)); l*=mix(.55,1.,smoothstep(-4.6,-1.2,p.x)); l+=.45*exp(-pow((p.x-.1)/.42,2.))*smoothstep(-7.2,-9.3,p.z); vec2 q; ${OMB.map(([x, z, a, b]) => `q=(p.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}))/vec2(${a.toFixed(2)},${b.toFixed(2)}); l*=mix(.30,1.,smoothstep(.6,1.55,length(q)));`).join(' ')} l*=.6+.4*smoothstep(0.,.6,min(min(p.x-(${XA}),${XB}-p.x),min(p.z+9.3,${Z0.toFixed(1)}-p.z))); o*=l;`);
  VERO.strati(G, s, 'meninas', { inf: [.003, .55, .95], men1: [.0035, .6, 1.05], men2: [.0035, .7, 1.2], mari: [.003, .6, 1.05], nic: [.003, .5, .9], vel: [.0035, .8, 1.4], cane: [.002, .1, .4], mon: [.003, .8, 1.4], gua: [.003, .8, 1.4] }, CHIARO).catch(e => console.warn('meninas', e));
  VERO.polvere(G, s, [-2.4, .9, .5, 3.4, -5, -.5], 110, '#fff0d6', .30);
  VERO.uscita(G, citta, -.9, Z0 - .1);
  VERO.arrivo(s, { occhio: [0, YE, 0], mira: [(434.5 - 508) * U, YE - (500 - 565) * U, Z1], occhi: 1.5, alto: 1000 * U, largo: 869 * U, tempo: 5 });
  return { entra: [-.35, -.35], porta: [-.9, 1.3], suolo: () => 0, blocca: (x, z, m = .4) => { const f = m * .4; return x < -3 + f || x > XB - .3 - f || z > Z0 - .5 || z < -2.05 + f + Math.max(0, Math.abs(x + .4) - .7) * .55; } };
} });
