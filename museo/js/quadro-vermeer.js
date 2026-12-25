// Johannes Vermeer, La lattaia, 1658 circa, Rijksmuseum, Amsterdam. Opera di pubblico dominio (l'autore è morto nel 1675).
// La donna, il tavolo, il cesto e lo scaldino sono il dipinto vero, con la profondità ricavata dall'originale; anche muro, piastrelle, finestra e pavimento sono fatti della sua materia.
// Immaginato: la seconda finestra, il soffitto, le pareti alle spalle di chi guarda e ciò che le figure nascondono.
QUADRI.aggiungi({ id: 'vermeer', nome: 'La lattaia', titolo: 'La lattaia', autore: 'Johannes Vermeer', anno: '1658', w: 2.7, h: 3.0, img: 'vermeer.webp', yaw: .16,
suoni: { strati: { acqua: .05 }, eventi: [], suolo: 'scarpa', eco: .15 },
file: () => [['citta.webp'], ['vero-lattaia-muro.webp'], ['vero-lattaia-finestra.webp'], ['vero-lattaia-terra.webp']],
fa(G, [citta, muro, fin, terra], s) {
  const S = 1.12, XA = -.5 * S, XB = XA + 5.6 * S, Z1 = -3.6 * S, Z0 = 3.5, H = 2.95 * S, L = 5.6 * S; for (const t of [muro, fin, terra]) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; }
  const f1 = v => v.toFixed(4), un = { a: { value: muro }, b: { value: fin }, c: { value: terra } }, G0 = `float an(float d,float r){ return .62+.38*smoothstep(0.,r,d); }`;
  const parete = (w, h, p, r, f) => VERO.parete(G, w, h, p, r, un, f);
  // il muro di fondo: è quello del dipinto
  parete(XB - XA, H, [(XA + XB) / 2, H / 2, Z1], [0, 0, 0], `o=texture2D(a,vU).rgb;`);
  parete(Z0 - Z1, H, [XA, H / 2, (Z0 + Z1) / 2], [0, Math.PI / 2, 0], `o=texture2D(b,vec2((p.z-(${f1(Z1)}))/${f1(L)},p.y/${f1(H)})).rgb;`);
  parete(Z0 - Z1, H, [XB, H / 2, (Z0 + Z1) / 2], [0, -Math.PI / 2, 0], `o=texture2D(a,vec2(1.-(p.z-(${f1(Z1)}))/${f1(L)}*.62,p.y/${f1(H)})).rgb*mix(.92,.62,smoothstep(-1.,3.5,p.z))*(.70+.30*smoothstep(0.,.7,p.z-(${f1(Z1)})));`);
  parete(XB - XA, H, [(XA + XB) / 2, H / 2, Z0], [0, Math.PI, 0], `o=texture2D(a,vec2(.42+(p.x-(${f1(XA)}))/${f1(L)}*.57,p.y/${f1(H)})).rgb*vec3(.52,.49,.45)*(.7+.3*smoothstep(0.,.8,min(p.x-(${f1(XA)}),${f1(XB)}-p.x)));`);
  // terra rossa, più chiara dove arriva la finestra, scura sotto il tavolo e dietro la donna
  parete(XB - XA, Z0 - Z1, [(XA + XB) / 2, 0, (Z0 + Z1) / 2], [-Math.PI / 2, 0, 0], `o=texture2D(c,p.xz/2.4).rgb; float l=.78+.75*exp(-pow((p.x-1.7)/1.7,2.))*(.6+.4*exp(-pow((p.z+1.4)/2.,2.))); vec2 q=max(abs(p.xz-vec2(-.05,-2.25))-vec2(.42,.42),0.); l*=mix(.20,1.,smoothstep(0.,.75,length(q))); vec2 d=(p.xz-vec2(.72,-2.85))/vec2(.5,.34); l*=mix(.28,1.,smoothstep(.55,1.9,length(d))); l*=.55+.45*smoothstep(0.,.45,min(min(p.x-(${f1(XA)}),${f1(XB)}-p.x),min(p.z-(${f1(Z1)}),${f1(Z0)}-p.z))); o*=l;`);
  // soffitto e travi, dello stesso legno del telaio
  const legno = (u, v) => `o=texture2D(b,vec2(.142+.09*abs(fract(${u}*.5)*2.-1.),.374+.022*abs(fract(${v})*2.-1.))).rgb`;
  parete(XB - XA, Z0 - Z1, [(XA + XB) / 2, H, (Z0 + Z1) / 2], [Math.PI / 2, 0, 0], legno('p.x*1.3', 'p.z*3.') + `*(.62+.35*smoothstep(4.,-.5,p.x))*(.55+.45*smoothstep(.0,.05,abs(fract(p.z*3.)-.5)*.3));`);
  for (let z = Z1 + .5; z < Z0; z += 1.05) { for (const [h, w, y, dz, r] of [[.2, 0, H - .1, -.09, [0, Math.PI, 0]], [.2, 0, H - .1, .09, [0, 0, 0]], [.18, 1, H - .2, 0, [Math.PI / 2, 0, 0]]]) parete(XB - XA, h, [(XA + XB) / 2, y, z + dz], r, legno('p.x*1.1', w ? 'p.z*5.' : 'p.y*5.') + `*${w ? '.62' : '.85'}*(.55+.6*smoothstep(4.5,-.5,p.x));`); }
  VERO.strati(G, s, 'lattaia', { donna: [.0045, .7, 1.35] }).then(R => { const e = R.H && R.H.latte; if (!e || s.finito) return;
    // il latte scende davvero
    const [a, b] = e, h = a[1] - b[1], g = new THREE.CylinderGeometry(.0085, .0045, h, 10, 24, true); const m = QUADRI.materia({}, `uniform float t; varying vec3 q; varying vec3 n; void main(){ q=position; n=normalize(normalMatrix*normal); vec3 p=position; float k=.5-p.y/${f1(h)}; p.x+=sin(t*1.3)*.0012*k+.0016*sin(p.y*70.+t*14.)*k; p.xz*=1.+.22*sin(p.y*95.+t*17.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, `uniform float t; varying vec3 q; varying vec3 n; void main(){ float l=.62+.38*clamp(-n.x*.8+n.z*.4,0.,1.)+.08*sin(q.y*120.+t*19.); gl_FragColor=vec4(vec3(.80,.78,.70)*l,1.);${QUADRI.FINE}}`); const c = new THREE.Mesh(g, m); c.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); c.renderOrder = 3; G.add(c); }).catch(e => console.warn('vermeer', e));
  VERO.polvere(G, s, [-.4, 2.2, .3, 2.8, -3.6, 1], 170, '#fff4dc', .42);
  VERO.uscita(G, citta, 1.9, Z0 - .1);
  // il dipinto intero visto dal pittore: 3,87 m davanti all'occhio, sul piano del muro
  const D = 3.6 * S, k = D / 3100, cx = (960 - 743) * k, cy = .98 * S - (1076 - 1035) * k; VERO.arrivo(s, { occhio: [0, .98 * S, 0], mira: [cx, cy, -D], occhi: 1.24, alto: 2153 * k, largo: 1920 * k });
  return { entra: [.8, .7], porta: [1.9, 2.4], suolo: () => 0, blocca: (x, z, m = .4) => { const f = m * .4; if (x < XA + .3 + f || x > XB - .25 - f || z > Z0 - .45 || z < Z1 + .3 + f) return true; if (x < 1.05 + f && z < -.75 + f) return true; return z < -.75 + Math.abs(x - .5) * .28; } };
} });
