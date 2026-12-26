// Edvard Munch, L'urlo, 1893, Nasjonalmuseet, Oslo. Opera di pubblico dominio (l'autore è morto nel 1944).
// La figura, i due passanti, il parapetto, le assi, il fiordo e il cielo sono il dipinto vero, con la profondità ricavata dalla sua prospettiva.
// Immaginato: ciò che la figura nasconde, il parapetto di sinistra, il ponte alle spalle di chi guarda e il paesaggio intorno, continuati con la stessa pittura.
QUADRI.aggiungi({ id: 'urlo', nome: 'L’urlo', titolo: 'L’urlo', autore: 'Edvard Munch', anno: '1893', w: 2.7, h: 3.63, img: 'urlo.webp', yaw: .3747,
suoni: { strati: { vento: .34, sciabordio: .12, voci: .03 }, eventi: [], suolo: 'legno', eco: .16 },
file: () => [['citta.webp'], ['vero-urlo-fondo.webp'], ['vero-urlo-parapetto.webp'], ['vero-urlo-assito.webp']],
fa(G, [citta, fondo, par, ass], s) {
  const F = 900, CX = 370, CY = 350, WQ = 744, YE = 1.72, S_ = Math.sin(.3747), C_ = Math.cos(.3747), WR = 1.18, HR = .80, un = { a: { value: fondo }, b: { value: par }, c: { value: ass } };
  for (const t of [fondo, par, ass]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }
  // il ponte va verso i due passanti: t lungo il cammino, w verso il parapetto dipinto
  const sul = (t, w) => [w * C_ - t * S_, -(w * S_ + t * C_)], tw = (x, z) => [-x * S_ - z * C_, x * C_ - z * S_];
  const VTX = 'varying vec3 vP; varying vec2 u; void main(){ u=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  const VEDE = `uniform float t; uniform sampler2D a,b,c; varying vec3 vP; varying vec2 u;
    // davanti c'è il dipinto; intorno lo stesso cielo e lo stesso fiordo, specchiati e mossi piano come le sue linee
    vec3 intorno(vec3 v){ float az=atan(v.x,-v.z), el=v.y/max(length(v.xz),.001), r=${CY}.-${F}.*(abs(el)<1.?el:sign(el)*(1.+log(abs(el)))); float al=smoothstep(330.,60.,r); float on=al*(9.*sin(az*3.1+t*.16+r*.012)+6.*sin(az*7.3-t*.11+r*.02)); r+=on; float lat=smoothstep(.36,.62,abs(az)); r+=lat*(26.*sin(az*2.3+1.)+14.*sin(az*5.1))*smoothstep(1000.,420.,r);
      float xx=abs(az)<.40?${CX}.+${F}.*tan(az)*mix(1.,.98,smoothstep(.2,.4,abs(az))):${CX}.+sign(az)*(${(F * Math.tan(.40) * .98).toFixed(2)}+(abs(az)-.40)*${((WQ * 4 - F * Math.tan(.40) * .98) / (Math.PI - .40)).toFixed(3)});
      float rr=${CY}.-(${CY}.-r)*(abs(az)<.40?1./cos(az):1.0857); rr=rr<4.?4.+(4.-rr)*.62:rr; rr=rr>980.?980.-(rr-980.)*.5:rr; float m=mod(xx,${WQ * 2}.), d0=min(m,${WQ * 2}.-m); d0=sqrt(d0*d0+900.); d0=${WQ}.-sqrt((${WQ}.-d0)*(${WQ}.-d0)+900.); return texture2D(a,vec2(d0/${WQ}.,1.-rr/1000.)).rgb; }`;
  const metti = (g, f, o = {}, d = {}) => { const m = new THREE.Mesh(g, QUADRI.materia(un, VTX, `${VEDE} void main(){ vec3 o; float al=1.; ${f} gl_FragColor=vec4(o,al);${QUADRI.FINE}}`, o)); m.frustumCulled = false; Object.assign(m, d); G.add(m); return m; };
  metti(new THREE.SphereGeometry(110, 64, 48).translate(0, YE, 0), `o=intorno(normalize(vP-vec3(0.,${YE},0.)));`, { side: THREE.BackSide });
  // strisce lungo il ponte
  const TA = -5, TB = 34, nastro = (w0, y0, w1, y1, f) => { const n = 80, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const t = TA + (TB - TA) * i / n; for (const [w, y, k] of [[w0, y0, 0], [w1, y1, 1]]) { const [x, z] = sul(t, w); P.push(x, y, z); U.push(t, k); } if (i < n) { const k = i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return metti(g, f, { side: THREE.DoubleSide }); };
  nastro(-WR + .04, 0, WR, 0, `float w=mix(${(-WR + .04).toFixed(2)},${WR},u.y); o=texture2D(c,vec2((u.x-2.75)/6.75,1.-abs(w-.02)/1.16)).rgb; o*=mix(.62,1.,smoothstep(0.,.35,min(${WR}-w,w+${WR}))); vec2 q=(vP.xz-vec2(.13,-2.36))/vec2(.42,.30); o*=mix(.55,1.,smoothstep(.3,1.5,length(q)));`);
  // i parapetti: quello dipinto, e il suo gemello a sinistra
  nastro(WR, 0, WR, HR, `o=texture2D(b,vec2((u.x-2.2)/6.,u.y*.86)).rgb;`); nastro(WR + .10, -.5, WR + .10, HR, `o=texture2D(b,vec2((u.x-2.2)/6.,u.y*.86)).rgb*.7;`); nastro(WR, HR, WR + .10, HR, `o=texture2D(b,vec2((u.x-2.2)/6.,.80)).rgb*1.12;`);
  nastro(-WR + .04, 0, -WR + .04, HR, `o=texture2D(b,vec2((u.x+1.3)/6.,u.y*.86)).rgb*.92;`); nastro(-WR + .04, HR, -WR - .06, HR, `o=texture2D(b,vec2((u.x+1.3)/6.,.80)).rgb*1.12;`);
  VERO.strati(G, s, 'urlo', { u: [.010, .3, 1.2], a: [.004, .5, 1.6] }).catch(e => console.warn('urlo', e));
  { const [x, z] = sul(-3.6, 0), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = .3747; G.add(g); VERO.uscita(g, citta, 0, 0); }
  const k = 3 / F; VERO.arrivo(s, { occhio: [0, YE, 0], mira: [0, YE - (500 - CY) * k, -3], occhi: 1.6, alto: 1000 * k, largo: WQ * k, tempo: 5 });
  return { entra: sul(.1, -.35), porta: sul(-1.75, 0), suolo: () => 0, blocca: (x, z, m = .4) => { const f = m * .4, [t, w] = tw(x, z); return w > WR - .3 - f || w < -WR + .34 + f || t < -3 || t > 7 || Math.hypot(x - .13, z + 2.4) < .42 + f; } };
} });
