// Édouard Manet, Il bar delle Folies-Bergère, 1882, Courtauld Gallery, Londra. Opera di pubblico dominio (l'autore è morto nel 1883).
// La barista, il banco con le bottiglie, i fiori e le arance, la donna e il signore riflessi sono il dipinto vero, con la profondità ricavata dall'originale.
// Lo specchio apre sulla sala, che continua oltre la tela ripetendo il pubblico dipinto e gira anche alle spalle di chi entra. Immaginato: ciò che le figure nascondono, il davanti del banco, i pilastri, pavimento e soffitto.
QUADRI.aggiungi({ id: 'manet', nome: 'Il bar', titolo: 'Il bar delle Folies-Bergère', autore: 'Édouard Manet', anno: '1882', w: 3.6, h: 2.69, img: 'manet.webp', yaw: 0,
suoni: { strati: { voci: .26, '../musica/can-can': .30 }, eventi: [], suolo: 'legno', eco: .25 },
file: () => [['citta.webp'], ['vero-manet-sala.webp'], ['vero-manet-marmo.webp'], ['vero-manet-legno.webp'], ['vero-manet-pilastro.webp']],
fa(G, [citta, sala, marmo, legno, pil], s) {
  const X = 5.2, ZS = -2.9, ZP = -9, Z0 = 4.6, H = 4.7, BZ = [-1.93, -1.36], YE = 1.55, BY = 1.0; for (const t of [sala, marmo, legno, pil]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }
  const un = { a: { value: sala }, b: { value: marmo }, c: { value: legno }, d: { value: pil } }, parete = (w, h, p, r, f) => VERO.parete(G, w, h, p, r, un, f), f2 = v => v.toFixed(3);
  // il panorama: x0, larghezza, basso, alto in metri, alla distanza della sala riflessa
  const PX = -6.541, PW = 13.327, PB = -1.738, PT = 5.007, pan = (u, y, l = '1.') => `o=texture2D(a,vec2((${u}-(${PX}))/${PW},(${y}-(${PB}))/${f2(PT - PB)})).rgb*${l};`;
  parete(34, PT - PB, [0, (PT + PB) / 2, ZP], [0, 0, 0], pan('p.x', 'p.y'));
  // la sala vera, dietro chi guarda: la stessa che si vede nello specchio
  parete(X * 2, H, [0, H / 2, Z0], [0, Math.PI, 0], pan('p.x', 'p.y+.25', '.86'));
  for (const d of [-1, 1]) parete(Z0 - ZS, H, [d * X, H / 2, (Z0 + ZS) / 2], [0, -d * Math.PI / 2, 0], pan(`p.z*${d}.+${d < 0 ? '3.4' : '1.7'}`, 'p.y+.25', '(.70+.16*smoothstep(-2.9,1.,p.z))'));
  // sotto lo specchio: la cornice d'oro e lo zoccolo rosso del dipinto; sopra, l'architrave
  const zoc = `float y=p.y; o=y>.777?texture2D(c,vec2(p.x/1.1,1.-.20*(.833-y)/.056)).rgb:texture2D(c,vec2(p.x/1.1,.76-.70*abs(fract(y*1.3)*2.-1.))).rgb;`;
  parete(X * 2, .833, [0, .4165, ZS], [0, 0, 0], zoc);
  parete(X * 2, .10, [0, 3.80, ZS + .01], [0, 0, 0], `o=texture2D(c,vec2(p.x/1.1,.99-.17*fract((p.y-3.75)*10.))).rgb*1.05;`);
  parete(X * 2, H - 3.85, [0, (H + 3.85) / 2, ZS], [0, 0, 0], `o=texture2D(d,p.xy/vec2(.6,1.6)).rgb*.62;`);
  for (const x of [-4.6, -2.75, -1.12, 1.12, 2.75, 4.6]) { parete(.26, 2.94, [x, 2.29, ZS + .05], [0, 0, 0], `float e=abs(vU.x-.5)*2.; o=e>.80?texture2D(c,vec2(p.y/1.1,.81+.17*(e-.8)/.2)).rgb:texture2D(d,p.xy/vec2(.34,1.5)).rgb*(1.04-.28*e*e);`); parete(.05, 2.94, [x - .13, 2.29, ZS + .025], [0, -Math.PI / 2, 0], `o=texture2D(c,vec2(p.y/1.1,.9)).rgb*.6;`); parete(.05, 2.94, [x + .13, 2.29, ZS + .025], [0, Math.PI / 2, 0], `o=texture2D(c,vec2(p.y/1.1,.9)).rgb*.6;`); }
  // il banco di marmo e il suo fronte di legno rosso e oro
  parete(X * 2, BZ[1] - BZ[0], [0, BY, (BZ[0] + BZ[1]) / 2], [-Math.PI / 2, 0, 0], `o=texture2D(b,vec2((p.x+.47)/.94,(-1.665-p.z)/.235)).rgb; o*=.90+.10*smoothstep(-1.36,-1.45,p.z);`);
  parete(X * 2, .05, [0, BY - .025, BZ[1]], [0, 0, 0], `o=texture2D(b,vec2((p.x+.47)/.94,.2+p.y*2.)).rgb*.82;`);
  parete(X * 2, BY - .05, [0, (BY - .05) / 2, BZ[1] - .03], [0, 0, 0], `float m=abs(fract(p.x/.9)-.5)*2., y=p.y/.95; float c1=step(.86,m)+step(.84,y)+step(y,.12); c1=min(c1,1.); o=mix(texture2D(c,vec2(p.x/1.3,.08+.6*y)).rgb*.72,(m>.86?texture2D(c,vec2(p.y/1.1,.81+.17*(m-.86)/.14)).rgb:texture2D(c,vec2(p.x/1.1,.81+.17*fract(p.y*6.2))).rgb)*.80,c1); o*=(.55+.45*smoothstep(0.,.5,p.y))*(.72+.28*smoothstep(.95,.86,y));`);
  parete(X * 2, Z0 - ZS, [0, 0, (Z0 + ZS) / 2], [-Math.PI / 2, 0, 0], `o=texture2D(c,vec2(p.x/1.4,.08+.62*abs(fract(p.z/1.9)*2.-1.))).rgb*.62; o*=mix(.35,1.,smoothstep(-1.4,-.7,p.z));`);
  for (const [w, z0, z1] of [[X * 2, ZS, Z0], [34, ZP, ZS]]) parete(w, z1 - z0, [0, H, (z0 + z1) / 2], [Math.PI / 2, 0, 0], `o=texture2D(a,vec2(p.x/${PW},.93)).rgb*(.75+.12*smoothstep(.0,.06,abs(fract(p.z*.8)-.5)));`);
  VERO.strati(G, s, 'manet', { donna: [.004, 1.1, 1.5], riflessa: [.005, .9, 1.4] }).catch(e => console.warn('manet', e));
  VERO.polvere(G, s, [-3, 3, .6, 3.4, -2.6, 2], 90, '#ffeccb', .22);
  VERO.uscita(G, citta, 0, Z0 - .1);
  const k = 2.05 / 2201.6; VERO.arrivo(s, { occhio: [0, YE, 0], mira: [0, YE - (478 - 217.6) * k, -2.05], occhi: 1.55, alto: 956 * k, largo: 1280 * k, tempo: 5 });
  return { entra: [0, .5], porta: [0, 2.3], suolo: () => 0, blocca: (x, z, m = .4) => { const f = m * .4; return Math.abs(x) > 3.2 - f || z > Z0 - .5 || z < -.82 + f; } };
} });
