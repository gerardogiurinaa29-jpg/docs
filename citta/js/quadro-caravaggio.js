// Caravaggio, Vocazione di san Matteo, 1599-1600, chiesa di San Luigi dei Francesi, Roma. Opera di pubblico dominio (l'autore è morto nel 1610).
// Le sette figure, il tavolo, la finestra e il raggio sul muro sono il dipinto vero, con la profondità ricavata dall'originale; intonaco e pavimento sono fatti della sua materia.
// Immaginato: la stanza oltre i bordi della tela, il soffitto, le pareti alle spalle di chi guarda e ciò che le figure nascondono.
QUADRI.aggiungi({ id: 'caravaggio', nome: 'La vocazione di san Matteo', titolo: 'Vocazione di san Matteo', autore: 'Caravaggio', anno: '1600', w: 3.3, h: 3.12, img: 'caravaggio.webp', yaw: 0,
suoni: { strati: { vento: .04 }, eventi: [['giunto', 6, 15, .05]], suolo: 'pietra', eco: .38 },
file: () => [['citta.webp'], ['vero-matteo-muro.webp'], ['vero-matteo-intonaco.webp'], ['vero-matteo-terra.webp']],
fa(G, [citta, muro, into, terra], s) {
  const XA = -3.6, XB = 3.9, Z1 = -7.4, Z0 = 2.6, H = 4.7, F = 3100, YE = 1.39; for (const t of [into, terra]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }
  const un = { a: { value: muro }, b: { value: into }, c: { value: terra } }, parete = (w, h, p, r, f) => VERO.parete(G, w, h, p, r, un, f);
  parete(XB - XA, H, [(XA + XB) / 2, H / 2, Z1], [0, 0, 0], `o=texture2D(a,vU).rgb;`);
  // a sinistra il buio; a destra, in alto, la sorgente del raggio che attraversa la stanza
  parete(Z0 - Z1, H, [XA, H / 2, (Z0 + Z1) / 2], [0, Math.PI / 2, 0], `o=texture2D(b,p.zy/2.6).rgb*mix(.16,.42,smoothstep(-6.,1.,p.z))*(.6+.4*smoothstep(0.,1.2,p.y));`);
  parete(Z0 - Z1, H, [XB, H / 2, (Z0 + Z1) / 2], [0, -Math.PI / 2, 0], `o=texture2D(b,p.zy/2.6).rgb; float r=smoothstep(-.16,.12,p.y-(3.02+.20*(p.z+7.4)))*smoothstep(-3.6,-6.2,p.z)*smoothstep(4.7,4.0,p.y); o*=mix(.14,.40,smoothstep(-6.,1.,p.z))*(.6+.4*smoothstep(0.,1.2,p.y))+r*1.7*vec3(1.05,1.,.85);`);
  parete(XB - XA, H, [(XA + XB) / 2, H / 2, Z0], [0, Math.PI, 0], `o=texture2D(b,p.xy/2.6).rgb*.36*(.55+.45*smoothstep(0.,1.2,p.y))*(.6+.4*smoothstep(0.,.9,min(p.x-(${XA.toFixed(1)}),${XB.toFixed(1)}-p.x)));`);
  parete(XB - XA, Z0 - Z1, [(XA + XB) / 2, H, (Z0 + Z1) / 2], [Math.PI / 2, 0, 0], `o=texture2D(b,p.zx/vec2(5.,1.6)).rgb*vec3(.15,.125,.10)*(.35+.65*smoothstep(.0,.10,abs(fract(p.z*1.1)-.5)));`);
  // la luce bassa che nel dipinto lambisce il pavimento davanti alle figure
  parete(XB - XA, Z0 - Z1, [(XA + XB) / 2, 0, (Z0 + Z1) / 2], [-Math.PI / 2, 0, 0], `o=texture2D(c,p.xz/1.7).rgb; float n=.16*sin(p.x*2.7+.6)+.09*sin(p.x*6.1+1.7), l=mix(.08,.80,smoothstep(-5.05,-4.45,p.z+n)); l*=mix(1.,.42,smoothstep(-3.6,1.5,p.z)); l*=.55+.45*smoothstep(0.,.7,min(p.x-(${XA.toFixed(1)}),${XB.toFixed(1)}-p.x)); vec2 g=abs(fract(p.xz/vec2(.62,.62)+vec2(.2,.35))-.5); l*=.80+.20*smoothstep(.0,.018,.5-max(g.x,g.y)); o*=l;`);
  VERO.strati(G, s, 'matteo', { pietro: [.0035, .5, 1.4], cristo: [.004, .7, 1.5], spalle: [.003, .75, 1.2], conta: [.0025, .75, 1.2], matteo: [.004, .8, 1.3], ragazzo: [.0045, .8, 1.3], vecchio: [.0035, .8, 1.3] }).catch(e => console.warn('caravaggio', e));
  // la polvere si accende solo dentro il raggio
  VERO.polvere(G, s, [-1.2, 3.6, 1.7, 3.6, -7.1, -5.4], 150, '#ffd9a0', .5);
  VERO.polvere(G, s, [-2.6, 2.8, .3, 2.6, -4.6, .5], 70, '#e8c79a', .22);
  VERO.uscita(G, citta, 0, Z0 - .1);
  const k = 7.4 / F; VERO.arrivo(s, { occhio: [0, YE, 0], mira: [(951 - 952) * k, YE - (897.5 - 837) * k, Z1], occhi: 1.5, alto: 1795 * k, largo: 1902 * k, tempo: 5 });
  // ci si ferma a un passo dal tavolo, davanti alle figure
  return { entra: [.1, -.4], porta: [0, 1.6], suolo: () => 0, blocca: (x, z, m = .4) => { const f = m * .4; return x < XA + 1.1 + f || x > XB - 1.2 - f || z > Z0 - .5 || z < -3.3 + f + Math.max(0, Math.abs(x - .1) - 1) * .9; } };
} });
