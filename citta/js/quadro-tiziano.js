// Tiziano Vecellio, Bacco e Arianna, 1520-1523, National Gallery, Londra. Opera di pubblico dominio (l'autore è morto nel 1576).
// Bacco che balza dal carro, Arianna, i ghepardi, il corteo, gli alberi e il mare sono il dipinto vero, con la profondità ricavata dall'originale.
// Immaginato: ciò che le figure nascondono, il prato oltre il bordo della tela e il paesaggio ai lati e alle spalle, continuato con la stessa pittura.
QUADRI.aggiungi({ id: 'tiziano', nome: 'Bacco e Arianna', titolo: 'Bacco e Arianna', autore: 'Tiziano', anno: '1520-1523', w: 3.6, h: 3.26, img: 'tiziano.webp', yaw: 0,
suoni: { strati: { sciabordio: .22, uccelli: .20, vento: .10 }, eventi: [['gabbiano', 14, 34, .06]], suolo: 'erba' },
file: () => [['citta.webp'], ['vero-tiz-fondo.webp'], ['vero-tiz-suolo.webp'], ['vero-tiz-giro.webp'], ['vero-tiz-terra.webp'], ['vero-tiz-erba.webp']],
fa(G, [citta, fondo, suolo, giro, terra, erba], s) {
  const HD = K.HD > 1, F = 1000, CX = 500, CY = 478, HQ = 904.7, YE = 1.32, R0 = 15, un = { a: { value: fondo }, b: { value: giro }, c: { value: terra }, d: { value: suolo }, e: { value: erba } };
  giro.wrapS = THREE.RepeatWrapping; giro.wrapT = terra.wrapS = terra.wrapT = erba.wrapS = erba.wrapT = THREE.MirroredRepeatWrapping; for (const t of [giro, terra, erba]) t.needsUpdate = true;
  const VTX = 'varying vec3 vP,vN; varying vec2 u; void main(){ u=uv; vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  const VEDE = `uniform float t; uniform sampler2D a,b,c,d,e; varying vec3 vP,vN; varying vec2 u;
    vec3 intorno(vec3 v){ float az=atan(v.x,-v.z), el=v.y/max(length(v.xz),.001), r=${CY}.-${F}.*(abs(el)<1.?el:sign(el)*(1.+log(abs(el)))); float gi=smoothstep(120.,-150.,r); az+=gi*.03*sin(r*.02+az*5.); vec3 o=texture2D(b,vec2(az/6.28318+.41667,1.-(clamp(r,-240.,752.)+250.)/1154.7)).rgb; o=mix(o,vec3(.030,.070,.20),smoothstep(-150.,-330.,r)*.85);
      vec2 q=vec2(${CX}.+${F}.*v.x/max(-v.z,.001),${CY}.-${F}.*v.y/max(-v.z,.001)); float k=-v.z>.1?smoothstep(4.,90.,q.x)*smoothstep(996.,910.,q.x)*smoothstep(4.,110.,q.y):0.; return mix(o,texture2D(a,vec2(q.x/1000.,1.-min(q.y,898.)/${HQ})).rgb,k); }`;
  const metti = (g, f, o = {}) => { const m = new THREE.Mesh(g, QUADRI.materia(un, VTX, `${VEDE} void main(){ vec3 o; float al=1.; ${f} gl_FragColor=vec4(o,al);${QUADRI.FINE}}`, o)); m.frustumCulled = false; G.add(m); return m; };
  metti(new THREE.SphereGeometry(110, 64, 48).translate(0, YE, 0), `vec3 v=normalize(vP-vec3(0.,${YE},0.)); o=intorno(v);`, { side: THREE.BackSide });
  // il terreno: davanti è quello del dipinto, disteso; intorno lo stesso colore di terra e d'erba, con fili d'erba e sassi
  const OMB = [[-1.75, -4.05, .55, .2], [.85, -3.5, .9, .25], [.05, -3.85, .3, .14], [-.62, -3.5, .3, .1], [-1.05, -3.35, .5, .16], [-1.0, -4.75, .5, .2], [.5, -4.2, .4, .16], [1.8, -4.0, .5, .2]];
  metti(new THREE.CircleGeometry(R0, 96).rotateX(-Math.PI / 2), `vec2 p=vP.xz; vec2 q=vec2(${CX}.+${F}.*p.x/max(-p.y,.01),${CY}.+${F}.*${YE}/max(-p.y,.01)); float n=qn(p*1.1)*.5+qn(p*3.1)*.3+qn(p*9.)*.2; vec3 te=texture2D(c,p/2.3).rgb; float l=length(p); float er=smoothstep(.40,.62,qn(p*.55+3.)*.7+n*.4+.28*smoothstep(-1.,3.5,p.x)); vec3 ve=texture2D(e,p/2.1).rgb*(.8+.7*n); o=mix(te*(.7+.6*n),ve,er*.9);
    float k=-p.y>.5?smoothstep(10.,120.,q.x)*smoothstep(990.,880.,q.x)*smoothstep(${HQ - 6},${HQ - 60},q.y)*smoothstep(566.,620.,q.y):0.; o=mix(o,texture2D(d,vec2(q.x/1000.,1.-(q.y-560.)/${(HQ - 560).toFixed(1)})).rgb,k);
    float om=1.; vec2 w; ${OMB.map(([x, z, a, b]) => `w=(p-vec2(${x.toFixed(2)},${z.toFixed(2)}))/vec2(${a.toFixed(2)},${b.toFixed(2)}); om*=mix(.45,1.,smoothstep(.3,1.5,length(w)));`).join(' ')} o*=om; al=smoothstep(${R0}.,${R0 * .55},l+2.*(n-.5));`, { transparent: true });
  VERO.strati(G, s, 'tiz', { ari: [.005, .6, 1.5], bac: [.007, 1., 2.], ghe: [.003, .4, 1.], bim: [.004, .4, 1.1], men: [.005, .6, 1.6], lao: [.004, .6, 1.5], sat: [.004, .6, 1.6], can: [.003, .1, .4], bosco: [.010, 1.4, 3.2] }).catch(e => console.warn('tiziano', e));
  VERO.polvere(G, s, [-3.2, 3.2, .3, 3, -4.6, 1], 90, '#fff0c8', .26);
  VERO.uscita(G, citta, 0, 3.7);
  VERO.arrivo(s, { occhio: [0, YE, 0], mira: [0, YE - (HQ / 2 - CY) / F * 4.2, -4.2], occhi: 1.6, alto: HQ / F * 4.2, largo: 4.2, tempo: 5 });
  return { entra: [0, -.2], porta: [0, 1.7], suolo: () => 0, blocca: (x, z, m = .4) => { const f = m * .4; return Math.abs(x) > 4.2 - f || z > 3.0 || z < -2.55 + f - Math.max(0, .9 - Math.abs(x + .35)) * .25 || Math.hypot(x, z) > 5; } };
} });
