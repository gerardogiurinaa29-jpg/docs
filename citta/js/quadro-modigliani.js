// Amedeo Modigliani, Jeanne Hébuterne, 1919, The Metropolitan Museum of Art, New York. Opera di pubblico dominio (l'autore è morto nel 1920); fotografia CC0 del museo.
// Jeanne e la sedia sono il dipinto vero, con la profondità ricavata dall'originale; le due pareti continuano oltre la tela con la stessa pittura.
// Immaginato: la gonna sotto il bordo della tela, il pavimento, il soffitto e le pareti alle spalle di chi guarda.
QUADRI.aggiungi({ id: 'modigliani', nome: 'Jeanne', titolo: 'Jeanne Hébuterne', autore: 'Amedeo Modigliani', anno: '1919', w: 2.55, h: 3.2, img: 'modigliani.webp', yaw: 0,
suoni: { strati: { voci: .02 }, eventi: [], suolo: 'legno', eco: .2 },
file: () => [['citta.webp'], ['vero-jeanne-muro.webp'], ['vero-jeanne-oliva.webp'], ['vero-jeanne-azzurro.webp'], ['vero-jeanne-terra.webp']],
fa(G, [citta, muro, oliva, azzurro, terra], s) {
  const X = 2.3, Z1 = -2.7, Z0 = 2.7, H = 2.9; for (const t of [oliva, azzurro, terra]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }
  const un = { a: { value: muro }, b: { value: oliva }, c: { value: azzurro }, d: { value: terra } }, parete = (w, h, p, r, f) => VERO.parete(G, w, h, p, r, un, f), ang = `(.80+.20*smoothstep(0.,.5,min(p.z-(${Z1.toFixed(1)}),${Z0.toFixed(1)}-p.z)))*(.86+.14*smoothstep(0.,.5,p.y))`;
  parete(X * 2, H, [0, H / 2, Z1], [0, 0, 0], `o=texture2D(a,vU).rgb;`);
  parete(Z0 - Z1, H, [-X, H / 2, (Z0 + Z1) / 2], [0, Math.PI / 2, 0], `o=texture2D(b,p.zy/1.6).rgb*.86*${ang};`);
  parete(Z0 - Z1, H, [X, H / 2, (Z0 + Z1) / 2], [0, -Math.PI / 2, 0], `o=texture2D(c,p.zy/1.6).rgb*.90*${ang};`);
  parete(X * 2, H, [0, H / 2, Z0], [0, Math.PI, 0], `o=texture2D(b,p.xy/1.6).rgb*.62*(.8+.2*smoothstep(0.,.5,${X.toFixed(1)}-abs(p.x)));`);
  parete(X * 2, Z0 - Z1, [0, H, (Z0 + Z1) / 2], [Math.PI / 2, 0, 0], `o=mix(texture2D(c,p.xz/2.).rgb,vec3(.62,.60,.52),.55)*.80;`);
  // tavole del pavimento, con l'ombra raccolta sotto Jeanne e la sedia
  parete(X * 2, Z0 - Z1, [0, 0, (Z0 + Z1) / 2], [-Math.PI / 2, 0, 0], `float n=floor(p.x/.21), h=fract(sin(n*12.9898)*43758.5); o=texture2D(d,vec2(p.x/1.5+h*3.,p.z/3.2+h*5.)).rgb*(.80+.34*h); float g=abs(fract(p.x/.21)-.5); o*=mix(.45,1.,smoothstep(.5,.478,g)); vec2 q=(p.xz-vec2(.05,-1.8))/vec2(.78,.55); o*=mix(.26,1.,smoothstep(.55,1.75,length(q))); o*=.62+.38*smoothstep(0.,.5,min(${X.toFixed(1)}-abs(p.x),min(p.z-(${Z1.toFixed(1)}),${Z0.toFixed(1)}-p.z)));`);
  parete(X * 2, .13, [0, .065, Z1 + .012], [0, 0, 0], `o=texture2D(d,p.xy/1.2).rgb*.62;`);
  VERO.strati(G, s, 'jeanne', { jeanne: [.0045, .75, 1.3] }).catch(e => console.warn('modigliani', e));
  VERO.polvere(G, s, [-1.8, 1.8, .4, 2.4, -2.4, .6], 70, '#fff6e2', .22);
  VERO.uscita(G, citta, 0, Z0 - .1);
  const k = 1.75 / 2970; VERO.arrivo(s, { occhio: [0, 1.22, 0], mira: [0, 1.22 - (776 - 460) * k, -1.75], occhi: 1.36, alto: 1552 * k, largo: 1233 * k, tempo: 4.6 });
  return { entra: [0, .35], porta: [0, 1.6], suolo: () => 0, blocca: (x, z, m = .4) => { const f = m * .4; return Math.abs(x) > X - .3 - f || z > Z0 - .5 || z < -.62 + f + Math.max(0, Math.abs(x) - .5) * .8; } };
} });
