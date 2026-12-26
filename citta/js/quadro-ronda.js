// Rembrandt van Rijn, La ronda di notte (La compagnia del capitano Frans Banninck Cocq), 1642, Rijksmuseum. Opera di pubblico dominio (l'autore è morto nel 1669).
// Il capitano, il luogotenente, la bambina in oro e tutta la compagnia sono il dipinto vero, con la profondità ricavata dall'originale; il muro con l'arco e lo scudo è la sua pittura.
// Immaginato: ciò che le figure nascondono, il selciato oltre la tela, i muri ai lati e alle spalle di chi guarda.
QUADRI.aggiungi({ id: 'ronda', nome: 'La ronda di notte', titolo: 'La ronda di notte', autore: 'Rembrandt', anno: '1642', w: 3.8, h: 3.16, img: 'ronda.webp', yaw: 0,
suoni: { strati: { vento: .07 }, eventi: [['zoccolo', 5, 12, .05], ['campana', 40, 90, .06]], suolo: 'pietra', eco: .30 },
file: () => [['citta.webp'], ['vero-ronda-muro.webp'], ['vero-ronda-terra.webp'], ['vero-ronda-parete.webp']],
fa(G, [citta, muro, terra, par], s) {
  const X = 5.2, Z1 = -7.6, Z0 = 3.6, H = 6.2, YE = 1.69, CALDO = ' float g_=dot(o,vec3(.3,.6,.1)); o=mix(vec3(g_),o,1.12); o=pow(max(o,0.)*vec3(1.06,1.,.90),vec3(.77))*1.03;'; for (const t of [terra, par]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }
  const un = { a: { value: muro }, b: { value: terra }, c: { value: par } }, parete = (w, h, p, r, f) => VERO.parete(G, w, h, p, r, un, f + CALDO), zm = (Z0 + Z1) / 2;
  parete(X * 2, H, [0, H / 2, Z1], [0, 0, 0], `o=texture2D(a,vU).rgb;`);
  for (const d of [-1, 1]) parete(Z0 - Z1, H, [d * X, H / 2, zm], [0, -d * Math.PI / 2, 0], `o=texture2D(c,p.zy/3.2).rgb*mix(.45,.85,smoothstep(-7.,-1.,p.z))*(.35+.65*smoothstep(5.8,2.,p.y))*(.6+.4*smoothstep(0.,.9,p.y));`);
  parete(X * 2, H, [0, H / 2, Z0], [0, Math.PI, 0], `o=texture2D(c,p.xy/3.2).rgb*.55*(.35+.65*smoothstep(5.8,2.,p.y));`);
  parete(X * 2, Z0 - Z1, [0, H, zm], [Math.PI / 2, 0, 0], `o=texture2D(c,p.xz/3.2).rgb*.16;`);
  // il selciato: la luce arriva da sinistra e si posa davanti al capitano; lastre larghe, ombre raccolte sotto le figure
  const OMB = [[.25, -3.95, .42, .16], [1.05, -3.95, .42, .16], [-1.35, -4.5, .5, .2], [-.95, -4.9, .6, .3], [1.75, -4.5, .5, .25], [2.45, -4.4, .5, .3], [-2.2, -4.6, .5, .25]];
  parete(X * 2, Z0 - Z1, [0, 0, zm], [-Math.PI / 2, 0, 0], `o=texture2D(b,p.xz/2.1).rgb; float n=.14*sin(p.x*2.3+.4)+.08*sin(p.x*5.9+2.); float l=mix(.22,1.,smoothstep(-5.6,-4.1,p.z+n)); l*=mix(1.,.55,smoothstep(-2.4,2.4,p.z)); l*=mix(1.,.62,smoothstep(1.2,4.2,abs(p.x-.2+.35*(p.z+3.)))); vec2 g=vec2(p.x+.25*p.z,p.z)/vec2(1.25,.95); g.x+=.5*mod(floor(g.y),2.); g=abs(fract(g)-.5); l*=.70+.30*smoothstep(0.,.022,.5-max(g.x,g.y)); vec2 q; ${OMB.map(([x, z, a, b]) => `q=(p.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}))/vec2(${a.toFixed(2)},${b.toFixed(2)}); l*=mix(.35,1.,smoothstep(.5,1.6,length(q)));`).join(' ')} o*=l;`);
  VERO.strati(G, s, 'ronda', { cap: [.005, .7, 1.4], ten: [.0045, .7, 1.4], mosch: [.004, .7, 1.4], bimba: [.004, .6, 1.2], bim2: [.003, .5, 1.], mira: [.004, .7, 1.4], tamb: [.004, .7, 1.4], uff: [.004, .8, 1.5], folla: [.004, 1., 1.9], ban: [.03, 1.9, 4.5] }, CALDO).catch(e => console.warn('ronda', e));
  VERO.polvere(G, s, [-3.5, 3, .4, 4, -5.4, .5], 130, '#ffdca0', .32);
  VERO.uscita(G, citta, 0, Z0 - .1);
  const k = 7.6 / 1707; VERO.arrivo(s, { occhio: [0, YE, 0], mira: [0, YE - (751 - 750) * k, Z1], occhi: 1.6, alto: 1502 * k, largo: 1808 * k, tempo: 5 });
  return { entra: [.3, -.5], porta: [.2, 1.5], suolo: () => 0, blocca: (x, z, m = .4) => { const f = m * .4; return Math.abs(x) > X - 1.6 - f || z > Z0 - .5 || z < -2.5 + f + Math.max(0, Math.abs(x - .4) - 1.2) * .4; } };
} });
