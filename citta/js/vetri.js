// Vetri veri: dietro ogni finestra e ogni vetrina c'è una stanza calcolata in prospettiva, con pareti, pavimento, luci e opere.
// Lungo i viali, al piano terra, le gallerie degli artisti sono costruite davvero e ci si entra a piedi dalla porta.
const VETRI = { U: { uArt: { value: null }, uMis: { value: null }, uL: null, notte: null, veglia: { value: .62 }, piove: { value: 0 }, tG: { value: 0 } }, posti: [], gallerie: [] };
VETRI.prepara = () => {
  VETRI.U.uL = GAL.uL; VETRI.U.notte = CITTA.U.notte; VETRI.U.tG = CITTA.U.t; VETRI.U.uArt.value = GAL.txAtlante;
  const n = ARTISTI.length, d = new Uint8Array(n * 4); ARTISTI.forEach((a, i) => d.set([a.w / 312 * 255, a.h / 312 * 255, 0, 255], i * 4)); const t = new THREE.DataTexture(d, n, 1); t.needsUpdate = true; VETRI.U.uMis.value = t;
};
// ciò che si specchia nei vetri: il palazzo di fronte con le sue finestre, il cielo sopra i tetti, il selciato
VETRI.specchio = `float vsH(vec2 n){ return fract(sin(dot(n,vec2(12.9898,78.233)))*43758.5453); }
vec3 vSpecchio(vec3 p,vec3 r,float nt){ float l=max(length(r.xz),.05); vec2 e=r.xz/l; float D=11.,h=p.y+r.y/l*D,s=dot(p.xz+e*D,vec2(.72,.69)); float b=floor(s/14.8),te=15.5+3.*vsH(vec2(b,3.)); vec3 cie=mix(mix(vec3(.80,.88,.95),vec3(.24,.45,.80),smoothstep(0.,.7,r.y)),vec3(.012,.02,.055),smoothstep(.3,1.,nt)); cie=mix(cie,mix(vec3(1.05,.52,.26),vec3(.26,.34,.56),smoothstep(0.,.55,r.y)),smoothstep(.12,.32,nt)*(1.-smoothstep(.36,.75,nt))*.85); vec3 tin=mix(${ABITO.forme && ABITO.forme.nuova ? 'vec3(.60,.61,.62),vec3(.74,.74,.72)' : 'vec3(.46,.33,.24),vec3(.55,.50,.42)'},vsH(vec2(b,7.)))*mix(.62,.035,smoothstep(.2,1.,nt));
 vec2 g=vec2(s/3.7,(h-4.6)/3.7),c=floor(g),q=abs(fract(g)-.5); float w=max(fwidth(g.x),fwidth(g.y))+.02, fi=(1.-smoothstep(.17-w,.17+w,q.x))*(1.-smoothstep(.30-w,.30+w,q.y))*step(0.,g.y); vec3 lu=mix(vec3(.10,.12,.14),step(.45,vsH(c+b))*vec3(1.5,.95,.42),smoothstep(.3,1.,nt)); vec3 o=mix(tin*(.9+.2*step(.94,fract(g.y))),lu,fi); if(h<4.6) o=mix(tin*.7,mix(vec3(.30,.27,.22),vec3(.36,.27,.17),smoothstep(.2,1.,nt)),(1.-smoothstep(.34,.36,abs(fract(s/3.7)-.5)))*step(.5,h)*step(h,3.8)); if(h<0.) o=mix(vec3(.42,.40,.37),vec3(.05,.05,.07),smoothstep(.2,1.,nt)); return mix(o,cie,smoothstep(te-.12,te+.12,h)); }
// gocce di pioggia sul vetro, in metri: quelle ferme, e quelle che colano lasciando la scia. xy = quanto piegano la luce, z = quanta acqua c'è
vec3 vGocce(vec2 p,float t,float f){ vec3 o=vec3(0.); for(int i=0;i<2;i++){ float S=i==0?26.:47.; vec2 q=p*S+float(i)*7.3,c=floor(q); float h=vsH(c+.5),h2=vsH(c+3.7),v=fract(h2+t*.02*(.4+h)); vec2 m=fract(q)-.5-(vec2(h,h2)-.5)*.5; float r=(.10+.22*h2)*smoothstep(0.,.12,v)*(1.-smoothstep(.9,1.,v))*step(h,.62*f); float l=length(m*vec2(1.,.86)); if(l<r){ o.xy+=m/max(r,.01)*.55; o.z=max(o.z,1.-smoothstep(.75,1.,l/r)*.4); } }
 float X=p.x*7.,k=floor(X),g=vsH(vec2(k,2.)); if(g<.7*f){ float y=p.y+t*(.10+.22*vsH(vec2(k,5.)))+g*9.,P=1.7+g,c=floor(y/P),z=y-c*P,w=.5+(vsH(vec2(k,c))-.5)*.5+.05*sin(p.y*19.+k)+.03*sin(p.y*43.+c); vec2 m=vec2((fract(X)-w)/7.,z-.05); float r=.0095,l=length(m*vec2(1.,.62)); if(l<r){ o.xy=m/r*vec2(.8,.5); o.z=1.; } else if(z>.05&&z<.6){ float a=abs(m.x)/(r*.55*(1.-z/.62)); if(a<1.){ o.x+=sign(m.x)*a*.35; o.z=max(o.z,.5*(1.-a)); } } }
 return o; }
float vFres(float c){ return .115+.885*pow(1.-clamp(c,0.,1.),4.2); }
`;
const _vetriGLSL = VETRI.specchio + `
uniform sampler2D uArt,uMis; uniform float uL,notte,veglia,piove,tG; vec3 vGo=vec3(0.); float vChi,vViva; varying vec3 vWp,vWn;
float vh(float n){ return fract(sin(n*12.9898+4.1)*43758.5453); }
float vo(float d){ return 1.-.5*exp(-max(d,0.)/.4); }
vec3 vTela(float s,float y,float L,float seme,vec3 muro,float lod,float grande,float quante){
  float n=floor((L-.4)/1.9); if(n<1.) return muro; float passo=L/n,k=clamp(floor(s/passo),0.,n-1.),id=floor(vh(seme+k*7.31)*${ARTISTI.length}.); if(vh(seme*1.7+k*3.1)>quante) return muro;
  vec2 m=texture2D(uMis,vec2((id+.5)/${ARTISTI.length}.,.5)).rg,z=m*grande*.5/max(m.x,m.y),p=vec2(s-(k+.5)*passo,y-1.62),a=abs(p)-z; float e=max(a.x,a.y);
  if(e<0.){ vec2 f=p/z*.5+.5,u=(vec2(mod(id,10.),floor(id/10.))*312.+vec2(f.x,1.-f.y)*(m*312.-3.)+1.5)/3120.; return texture2DLodEXT(uArt,vec2(u.x,1.-u.y),lod).rgb; }
  if(e<.055) return vh(seme+.7)>.45?vec3(.62,.42,.16)*(1.1-e*6.):vec3(.035,.03,.028); return muro*(1.+.22*smoothstep(1.5,.2,length(p-vec2(0.,.5))))*(1.-.32*smoothstep(.2,.05,e)*step(p.y,z.y)); }
// uno spazio con il suo artista: un'opera sola, al centro della parete di fondo. Senza artista la parete è vuota
vec3 vSola(float s,float y,float L,vec3 muro,float lod){
  if(vChi<0.) return muro; float id=vChi; vec2 m=texture2D(uMis,vec2((id+.5)/${ARTISTI.length}.,.5)).rg,z=m*1.5*.5/max(m.x,m.y),p=vec2(s-L*.5,y-1.7),a=abs(p)-z; float e=max(a.x,a.y);
  if(e<0.){ vec2 f=p/z*.5+.5,u=(vec2(mod(id,10.),floor(id/10.))*312.+vec2(f.x,1.-f.y)*(m*312.-3.)+1.5)/3120.; return texture2DLodEXT(uArt,vec2(u.x,1.-u.y),lod).rgb; }
  if(e<.04) return vec3(.035,.03,.028); return muro*(1.+.2*smoothstep(1.5,.2,length(p-vec2(0.,.5))))*(1.-.3*smoothstep(.2,.04,e)*step(p.y,z.y)); }
// q = punto sul vetro, d = direzione dello sguardo verso l'interno, B = misure della stanza
vec3 vStanza(vec3 q,vec3 d,vec3 B,float seme,float dist,float casa,float accesa){
  d+=vec3(1e-4); vec3 t=(step(vec3(0.),d)*B-q)/d; float k=min(t.x,min(t.y,t.z)); vec3 p=q+d*k,c; float h=vh(seme),lod=max(0.,log2((dist+k)*.24));
  vec3 M=h<.34?vec3(.86,.84,.8):h<.5?vec3(.42,.075,.09):h<.64?vec3(.12,.24,.2):h<.78?vec3(.74,.62,.44):h<.9?vec3(.1,.14,.24):vec3(.9,.88,.84); if(casa>.5) M=mix(M,vec3(.72,.6,.44),.35); else if(vViva<.5){ M=h<.4?vec3(.86,.85,.82):h<.7?vec3(.90,.88,.84):vec3(.84,.80,.73); h=h*.5; }
  if(k==t.y){ if(d.y>0.){ c=vec3(.84,.82,.78); vec2 g=abs(fract(vec2(p.x/1.8,p.z/1.5))-.5); c+=accesa*vec3(1.6,1.25,.8)*smoothstep(.07,.03,length(g))*(1.-casa); }
      else { vec2 g=p.xz; float w; if(h>.5&&h<.8&&casa<.5){ w=mod(floor(g.x/.6)+floor(g.y/.6),2.); c=mix(vec3(.07,.065,.07),vec3(.72,.68,.6),w); } else { float r=floor(g.x/.16),a=vh(r+floor((g.y+r*.37)/1.1)*3.7); c=mix(vec3(.24,.125,.06),vec3(.42,.25,.13),a)*(.8+.2*smoothstep(0.,.08,fract(g.x/.16))); } }
    c*=vo(p.x)*vo(B.x-p.x)*vo(B.z-p.z); }
  else if(k==t.z){ c=casa<.5&&vViva<.5?vSola(p.x,p.y,B.x,M,lod):vTela(p.x,p.y,B.x,seme*3.7,M,lod,casa>.5?.95:1.3,casa>.5?.75:.97); c*=vo(p.y)*vo(B.y-p.y)*vo(p.x)*vo(B.x-p.x); }
  else { c=casa<.5&&vViva<.5?M*.86:vTela(p.z,p.y,B.z,seme*5.3+(d.x>0.?11.:0.),M,lod,casa>.5?.8:1.15,casa>.5?.5:.95)*.86; c*=vo(p.y)*vo(B.y-p.y)*vo(B.z-p.z); }
  if(casa<.5&&k<t.y){ float u=k==t.z?p.x:p.z; c*=.50+.62*exp(-pow((p.y-2.1)*.55,2.))*(.62+.38*pow(abs(cos(u*1.35)),2.)); } // i faretti lasciano ventagli di luce sulle pareti
  if(casa<.5&&vViva>.5){ // piedistallo con scultura
    vec3 o=vec3(B.x*(.28+.44*vh(seme+2.3)),.5,1.5+vh(seme+5.)*1.1),r=vec3(.24,.5,.24),i1=(o-r-q)/d,i2=(o+r-q)/d,a=min(i1,i2),b=max(i1,i2); float e=max(a.x,max(a.y,a.z)),u=min(b.x,min(b.y,b.z)); if(e>0.&&e<u&&e<k){ k=e; c=vec3(.83,.81,.77)*(a.y>=max(a.x,a.z)?1.05:a.x>a.z?.62:.78); }
    vec3 s=q-vec3(o.x,1.27,o.z); float R=.25,bb=dot(s,d),dd=bb*bb-dot(s,s)+R*R; if(dd>0.){ float z=-bb-sqrt(dd); if(z>0.&&z<k+.05){ vec3 n=(s+d*z)/R; c=mix(vec3(.55,.33,.1),vec3(.8),step(.5,vh(seme+9.)))*(.28+.7*max(0.,n.y))+vec3(.9)*pow(max(0.,dot(n,normalize(vec3(.3,.8,-.5)))),24.); } } }
  else if(casa>.5){ vec3 s=q-vec3(B.x*.5,2.7,B.z*.5); float R=.2,bb=dot(s,d),dd=bb*bb-dot(s,s)+R*R; if(dd>0.&&-bb-sqrt(dd)<k&&-bb>0.) c=mix(vec3(.5,.46,.38),vec3(3.,2.2,1.3),accesa); }
  return c; }
`;
// quale = 'bottega' (piano terra), 'muro' (finestre dei palazzi), 'torre' (grattacieli)
VETRI.applica = (m, quale) => {
  const casa = quale !== 'bottega', [cx, cy, W, H] = { bottega: [4, 1, 3.7, 4.6], muro: [4, 4, 3.7, 3.7], torre: [8, 16, 3.3, 3.6] }[quale];
  m.onBeforeCompile = s => { Object.assign(s.uniforms, VETRI.U);
    s.vertexShader = 'varying vec3 vWp,vWn;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vec4 wq=vec4(transformed,1.); vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wq=instanceMatrix*wq; wn=mat3(instanceMatrix)*wn;
#endif
vWp=(modelMatrix*wq).xyz; vWn=mat3(modelMatrix)*wn;`);
    s.fragmentShader = s.fragmentShader.replace('void main() {', _vetriGLSL + 'void main() {').replace('#include <emissivemap_fragment>', `
{ float mk=texture2D(emissiveMap,vEmissiveMapUv).r, vetD=1., vetO=1.; vec3 N=normalize(vWn),vv=vWp-cameraPosition; float dist=length(vv); vec3 T=normalize(vec3(N.z,0.,-N.x)+vec3(1e-5)); T*=dFdx(vMapUv.x)*dot(dFdx(vWp),T)+dFdy(vMapUv.x)*dot(dFdy(vWp),T)<0.?-1.:1.;
  totalEmissiveRadiance=vec3(0.); if(mk>.02&&abs(N.y)<.5){ vec3 d=vv/dist; d=vec3(dot(d,T),d.y,max(.02,-dot(d,N))); if(piove>.02&&dist<16.){ vGo=vGocce(vec2(dot(vWp,T),vWp.y),tG,piove)*smoothstep(16.,7.,dist); d.xy-=vGo.xy*.55; } d/=length(d); vec2 g=vMapUv*vec2(${cx}.,${cy}.); vec3 c; float seme,lit;
  ${casa ? `seme=floor(g.x)+floor(g.y)*17.3; lit=step(vh(seme+.31),veglia)*smoothstep(0.,.10,notte-.22-.42*vh(seme+.77)); vec3 q=vec3(fract(g.x)*${W.toFixed(1)},fract(g.y)*${H.toFixed(1)},0.); float giorno=.21*(1.-notte*.92);
    if(dist<150.) c=vStanza(q,d,vec3(${W.toFixed(1)},${H.toFixed(1)},4.4),seme,dist,1.,lit); else c=vec3(.42,.36,.28); c=mix(c,vec3(.42,.36,.28),smoothstep(100.,150.,dist)); c*=giorno+lit*vec3(1.05,.8,.5);
    { float o=abs(fract(g.x)-.5)*${W.toFixed(1)}+d.x/d.z*.12*sign(fract(g.x)-.5),r=vh(seme+6.); if(r<.6){ float te=smoothstep(${quale === 'torre' ? '.72,.76' : '.3,.33'},o); vec3 tc=(r<.35?vec3(.8,.76,.68):r<.48?vec3(.5,.16,.14):vec3(.26,.34,.36))*(.72+.28*sin(o*95.)); c=mix(c,tc*(giorno*1.2+lit*vec3(.7,.5,.3)),te*.93); } }
    /* il vetro sta sedici centimetri dentro il muro: di lato si vede lo spessore, in alto scende l'ombra */
    vec2 sp=vec2(d.x,d.y)/d.z*.16/vec2(${(cx*W).toFixed(2)},${(cy*H).toFixed(2)}); vetD=texture2D(emissiveMap,vEmissiveMapUv+sp*smoothstep(70.,40.,dist)).r; vetO=.45+.55*texture2D(emissiveMap,vEmissiveMapUv+vec2(0.,${(.20/(cy*H)).toFixed(4)})).r;
    roughnessFactor=.05; metalnessFactor=0.; diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.42,vec3(.012,.016,.018),vetD),mk);`
    : `{ // spazi veri (u da 40 in su): la parte intera dice chi ci abita e quante campate ha; le altre botteghe sono stanze vuote
    float o=vMapUv.x,hb=clamp(vWp.y/max(vMapUv.y,.03),3.5,9.),L=7.4,sx=fract(g.x*.5)*7.4; vViva=o>19.5&&o<39.5?1.:0.; vChi=-1.; seme=floor(g.x*.5)*1.37+3.;
    if(o>39.5){ float k=floor(o)-40.,n=mod(k,3.)+1.; vChi=floor(k/3.+.01)-1.; L=n*3.7; sx=(g.x-4.*floor(o)-(n>2.5?0.:1.))*3.7; seme=k*1.37+3.; }
    vec3 q=vec3(sx,max(.02,vWp.y-.08),0.); if(dist<170.) c=vStanza(q,d,vec3(L,hb-.35,5.4),seme,dist,0.,1.); else c=vec3(.62,.5,.36); c=mix(c,vec3(.6,.49,.36),smoothstep(120.,170.,dist)); c*=vec3(1.04,.97,.86)*(.58+.36*notte); }
    roughnessFactor=.04; metalnessFactor=.06; diffuseColor.rgb*=1.-mk;`}
  totalEmissiveRadiance=c*uL*mk; { vec3 vd=vv/dist, oN=dot(N,vd)>0.?-N:N; oN=normalize(oN+vGo.x*T*.5+vec3(0.,vGo.y*.5,0.)+vec3(vh(floor(g.x)+floor(g.y)*7.)-.5,vh(floor(g.x)*3.+floor(g.y)*5.)-.5,vh(floor(g.x)*11.+floor(g.y))-.5)*.035); float fr=vFres(-dot(vd,oN)); totalEmissiveRadiance=mix(totalEmissiveRadiance,vSpecchio(vWp,reflect(vd,oN),notte),${casa ? (ABITO.forme && ABITO.forme.nuova ? '(.26+.74*fr)' : '(.10+.90*fr)') : 'fr*.85'}*mk*smoothstep(190.,120.,dist)); totalEmissiveRadiance*=1.+vGo.z*(vGo.y>0.?.55:-.28); totalEmissiveRadiance*=vetD*vetO; } } }`); };
  m.customProgramCacheKey = () => 'vetri-' + quale;
};

// ---------- le scritte sui vetri ----------
// niente insegne: il nome si legge sul vetro, a lettere sottili. Un foglio solo per tutta la città, una casella per ogni nome.
VETRI.scritte = ({ mat, B }) => {
  const C = 6, R = 30, W = 512, H = 156, q = K.leggero ? .7 : 1, [c, x] = K.canvas(W * C * q, H * R * q), t = K.tex(c, true, false), fatte = {}; let n = 0; x.scale(q, q); x.fillStyle = 'rgba(255,255,255,.004)'; x.fillRect(0, 0, W * C, H * R); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center';
  mat.scritta = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, vertexColors: true }); B.scritta = new K.Batch(mat.scritta, { cast: false });
  // la casella di un testo di una, due o tre righe
  const casella = righe => { const id = righe.join('|'); if (fatte[id]) return fatte[id]; if (n === C * R - 1) console.warn('scritte: foglio pieno'); const i = n++ % (C * R - 1), X = i % C * W, Y = (i / C | 0) * H, m = righe.length, a = [0, 74, 72, 50][m]; let s = [0, 92, 74, 48][m]; x.letterSpacing = '1px'; do { x.font = `500 ${s}px Figtree, "Helvetica Neue", Arial, sans-serif`; s -= 1; } while (s > 18 && Math.max(...righe.map(r => x.measureText(r).width)) > W - 10); righe.forEach((r, j) => x.fillText(r, X + W / 2, Y + H / 2 + (j - (m - 1) / 2) * a)); t.needsUpdate = true; return fatte[id] = [(X + 1) / (W * C), 1 - (Y + H - 1) / (H * R), (X + W - 1) / (W * C), 1 - (Y + 1) / (H * R)]; };
  // un nome lungo va su due righe, spezzato vicino alla metà
  VETRI.righe = s => { const p = s.split(' '); if (s.length < 13 || p.length < 2) return [s]; let b = 1; for (let i = 1; i < p.length; i++) if (Math.abs(p.slice(0, i).join(' ').length - s.length / 2) < Math.abs(p.slice(0, b).join(' ').length - s.length / 2)) b = i; return [p.slice(0, b).join(' '), p.slice(b).join(' ')]; };
  VETRI.scrivi = (k, righe, x, y, z, w, col = VETRI.SCURO, ry = Math.PI) => k.pan('scritta', x, y, z, w, w * H / W, casella(righe), ry, col);
  // dove il vetro non c'è, una lastra satinata sospesa nel varco: l'ultima casella del foglio è tutta satinata
  x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect((C - 1) * W, (R - 1) * H, W, H); x.fillStyle = '#fff'; const satin = [(C - .9) / C, .1 / R, (C - .1) / C, .9 / R];
  VETRI.lastra = (k, righe, x, y, z, w, col = VETRI.SCURO) => { k.pan('scritta', x, y, z, w, w * .34, satin, Math.PI, '#eef0ec'); VETRI.scrivi(k, righe, x, y, z - .03, w * .9, col); };
  // una stele di vetro satinato all'altezza degli occhi, per i nomi dei luoghi: si legge da tutte e due le parti
  VETRI.stele = (k, x, z, a, nome, w = 1.7) => { const h = .92, y = 1.32, X = Math.cos(a), Z = -Math.sin(a); for (const e of [-1, 1]) k.box('lucido', x + e * (w / 2 + .02) * X, .9, z + e * (w / 2 + .02) * Z, .03, 1.8, .03, '#26282b', a); k.box('lucido', x, .03, z, w + .1, .05, .3, '#26282b', a);
    for (const e of [-1, 1]) { const o = d => [x + e * d * Math.sin(a), y, z + e * d * Math.cos(a)], ry = a + (e < 0 ? Math.PI : 0); k.pan('scritta', ...o(.006), w, h, satin, ry, '#f4f5f2'); VETRI.scrivi(k, VETRI.righe(nome), ...o(.02), w * .88, VETRI.SCURO, ry); } k.ostacolo(x, z, .9); };
};
// ---------- le targhe degli studi ----------
// avvocati, notai, fiscalisti: come nel mondo vero, una piccola targa di ottone satinato accanto all'ingresso, all'altezza degli occhi, con il campanello sotto
VETRI.STUDI = { advisor: 'Art advisory', stime: 'Perizie e stime', tutela: 'Assicurazioni e trasporti', notai: 'Studio notarile', legale: 'Studio legale', fisco: 'Studio tributario', critici: 'Critica e curatela' };
VETRI.studio = i => ({ 6: 'advisor', 9: 'stime', 10: 'tutela', 12: 'notai', 13: 'legale', 14: 'fisco', 15: 'critici' })[i]; // quale palazzo della piazza (PALAZZI in dati.js)
VETRI.targa = (k, id, x, y, z, ry = Math.PI) => { const { mat, B, st } = GAL.c, ID = Object.keys(VETRI.STUDI), W = 768, H = 480, n = ID.length;
  if (!B.ottone) { const q = K.leggero ? .5 : 1, [c, x] = K.canvas(W * 2 * q, H * 4 * q), r = K.rng(41), F = 'Figtree, "Helvetica Neue", Arial, sans-serif'; x.scale(q, q); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#dccaa6'; x.fillRect(0, 0, W * 2, H * 4); for (let i = 0; i < 2600; i++) { x.fillStyle = r() < .5 ? 'rgba(255,240,205,.07)' : 'rgba(80,55,20,.06)'; x.fillRect(r() * W * 2 - 200, r() * H * 4, 200 + r() * 500, 1); } // satinatura
    const inciso = (t, X, Y, corpo, peso, sp, largo) => { x.letterSpacing = sp + 'px'; do { x.font = `${peso} ${corpo}px ${F}`; corpo -= 2; } while (corpo > 20 && x.measureText(t).width > largo); x.fillStyle = 'rgba(255,246,220,.75)'; x.fillText(t, X, Y + 2); x.fillStyle = '#2b2013'; x.fillText(t, X, Y); };
    ID.forEach((id, i) => { const X = i % 2 * W, Y = (i / 2 | 0) * H; x.strokeStyle = 'rgba(43,32,19,.55)'; x.lineWidth = 2; x.strokeRect(X + 30, Y + 30, W - 60, H - 60); inciso(VETRI.STUDI[id], X + W / 2, Y + 196, 104, 500, 3, W - 150); x.fillStyle = 'rgba(43,32,19,.7)'; x.fillRect(X + W / 2 - 40, Y + 268, 80, 2); inciso(PROFESSIONI[id].sotto, X + W / 2, Y + 334, 46, 400, 1, W - 150);
      for (const [a, b] of [[14, 14], [W - 14, 14], [14, H - 14], [W - 14, H - 14]]) { x.beginPath(); x.arc(X + a, Y + b, 7, 0, 7); x.fillStyle = '#6d5630'; x.fill(); } });
    mat.ottone = st({ map: K.tex(c, true, false), roughness: .42, metalness: .2 }); B.ottone = new K.Batch(mat.ottone, { cast: false }); }
  const i = ID.indexOf(id), u = i % 2 / 2, v = 1 - (i / 2 | 0) / 4, w = .5, h = w * H / W, s = Math.sin(ry), c = Math.cos(ry), o = (d, y) => [x + s * d, y, z + c * d];
  k.box('lucido', ...o(.011, y), w, h, .022, '#a48a5c', ry); k.pan('ottone', ...o(.03, y), w, h, [u + .001, v - .249, u + .499, v - .001], ry, '#ffffff');
  k.box('lucido', ...o(.01, y - h / 2 - .16), .1, .15, .02, '#a48a5c', ry); k.sph('lucido', ...o(.022, y - h / 2 - .16), .02, '#f3efe6'); };
VETRI.SCURO = '#15120f'; VETRI.CHIARO = '#ffffff';

// ---------- le gallerie sui viali ----------
// chi costruisce i palazzi prenota qui il lato sul viale: a, b = estremi, c = centro del palazzo
VETRI.prenota = (a, b, c, i, lato, tinta, pa, pb) => VETRI.posti.push({ pa: pa.clone(), pb: pb.clone(), a: a.clone(), b: b.clone(), c: c.clone(), i, lato, tinta });
// le altre facciate dei palazzi: a metà c'è una porta, e dietro uno spazio in cui si entra. Il muro si stende dopo, quando si sa chi ci abita
VETRI.porte = []; VETRI.lati = []; VETRI.lato = (a, b, out, n, via, stendi, ob, sciolto) => { VETRI.lati.push({ sciolto, a: a.clone(), b: b.clone(), out: out.clone().setY(0).normalize(), n, via, stendi, ob }); };
// sul vetro di ogni spazio vuoto, una vetrofania satinata: toccandola si apre la scheda di quello spazio
VETRI.cartelli = [];
VETRI.affitta = (k, x, y, z, w, M, via, s) => { k.pan('cartello', x, y, z, w, w * 1.18, [0, 0, 1, 1], Math.PI, '#ffffff'); VETRI.cartelli.push({ p: K.V(x, y, z).applyMatrix4(M), via, s }); };
VETRI.apriCartello = c => SPAZI_P.apri({ q: VIALI[c.via].q ?? null, via: VIALI[c.via].spazi ? c.via : null, spazio: SPAZI_P.civico(c.via, c.s.c) });
VETRI.vicino = (x, z) => { const c = VETRI.cartelli.reduce((b, c) => { const d = Math.hypot(c.p.x - x, c.p.z - z); return d < b[0] ? [d, c] : b; }, [3.6, null])[1]; return c && ['Affitta o compra questo spazio', () => VETRI.apriCartello(c)]; };
VETRI.mira = ray => { const c = VETRI.cartelli.filter(c => ray.origin.distanceTo(c.p) < 16 && ray.distanceToPoint(c.p) < .5).sort((a, b) => ray.origin.distanceTo(a.p) - ray.origin.distanceTo(b.p))[0]; if (c) VETRI.apriCartello(c); return !!c; };
VETRI.crea = ({ kit, TR, B, mat, st }) => {
  const CO = !!(ABITO.forme && ABITO.forme.nuova), TE = CO ? '#26282b' : '#2a2119', PC = CO ? '#f4f4f2' : '#efe3cc'; // telai e pilastri
  { const [c, x] = K.canvas(608, 718), t = K.tex(c, true, false), F = 'Figtree, "Helvetica Neue", Arial, sans-serif'; x.fillStyle = 'rgba(250,250,247,.86)'; x.fillRect(0, 0, 608, 718); x.fillStyle = '#1b1d1f'; x.fillRect(64, 358, 480, 2); x.textAlign = 'left'; x.textBaseline = 'middle';
    [['Affitta', 0], ['Compra', 352]].forEach(([a, y]) => { x.font = `500 112px ${F}`; x.fillText(a, 58, y + 148); x.font = `400 58px ${F}`; x.fillText('questo spazio', 62, y + 252); });
    CATA.prepara(mat, B, K);
    mat.cartello = st({ map: t, transparent: true, depthWrite: false, roughness: .6, emissive: '#fff', emissiveMap: t, emissiveIntensity: .22 }); B.cartello = new K.Batch(mat.cartello); }
  // chi sta dove lo dice la pianta (spazi.js): ogni palazzo sulla via ha uno o due spazi, ogni spazio ha un artista o resta vuoto
  const V = K.V, P = [], conto = {};
  for (const p of VETRI.posti) { const j = conto[p.i] = (conto[p.i] ?? -1) + 1, U = PIANTA.vie[p.i].strada[j], X = p.b.clone().sub(p.a).setY(0), L = X.length(); X.normalize();
    // i palazzi si allargano verso l'esterno: dove il fianco rientra, il pilastro d'angolo è più largo, così la stanza non esce dal muro
    const Z = p.c.clone().sub(p.a).setY(0); Z.addScaledVector(X, -Z.dot(X)).normalize(); const pende = (da, a, s) => { const q = a.clone().sub(da).setY(0); return s * q.dot(X) / q.dot(Z); }, sa = pende(p.a, p.pa, 1), sb = pende(p.b, p.pb, -1); let w = (L - 1.3) / U.length, ma = .65, mb = .65;
    for (let g = 0; g < 4; g++) { const d = Math.max(U[0].m2, U[U.length - 1].m2) / w; ma = Math.max(.65, d * sa + .2); mb = Math.max(.65, d * sb + .2); w = (L - ma - mb - .66 * (U.length - 1)) / U.length; }
    U.forEach((s, e) => P.push({ ...p, s, w, m: p.a.clone().addScaledVector(X, ma + e * (w + .66) + w / 2).setY(0), X, primo: !e, pil: [e ? .66 : ma + .01, e < U.length - 1 ? .66 : mb + .01] })); }
  // i cartellini con il nome dell'artista sotto le opere del museo: piccoli, basta mezza grandezza
  { const [tc, x] = K.canvas(1024, 24 * 64), tt = K.tex(tc, true, false); x.scale(.5, .5); x.fillStyle = '#fbfbf9'; x.fillRect(0, 0, 2048, 24 * 128); x.textBaseline = 'middle'; x.fillStyle = '#1b1d1f'; ARTISTI.forEach((a, q) => { let z = 62; do { x.font = `600 ${z}px Figtree, "Helvetica Neue", Arial, sans-serif`; z -= 2; } while (x.measureText(a.n).width > 466); x.fillText(a.n, q % 4 * 512 + 22, (q >> 2) * 128 + 68); });
    mat.targa = st({ map: tt, roughness: .4, emissive: '#fff', emissiveMap: tt, emissiveIntensity: .35, side: THREE.DoubleSide }); B.targa = new K.Batch(mat.targa); }
  const STILE = [ // pareti, pavimento, soffitto, cornice, luce
    ['#fbfaf6', 'iRes', 4, '#d9d6d0', 'nero', '#ffffff'], ['#7d2430', 'iSpina', 1.8, '#ffffff', 'oro', '#ffe6c0'], ['#f0e6d2', 'iSpina', 1.8, '#ffffff', 'oro', '#ffeccc'], ['#2f5247', 'iAssi', 2.2, '#ffffff', 'oro', '#ffe6c0'], ['#f7f5f0', 'iAssi', 2.2, '#ffffff', 'legno', '#fff6e6'], ['#dfe4e6', 'iCem', 3, '#efece6', 'nero', '#ffffff'], ['#26324a', 'iMarmo', 4.4, '#ffffff', 'oro', '#ffe9c8'], ['#ffffff', 'iCem', 3, '#efece6', 'nero', '#ffe9c8', 'iMat']];
  P.forEach((p, j) => {
    const m = p.m, X = p.X, Z = p.c.clone().sub(m).setY(0); Z.addScaledVector(X, -Z.dot(X)).normalize(); const M = new THREE.Matrix4().makeRotationY(Math.atan2(Z.x, Z.z)).setPosition(m.setY(0)), i = p.i;
    const chi = p.s.chi.map(a => ARTISTI.indexOf(a)), libera = !chi.length, civico = p.s.c, verso = Math.sign(X.dot(V(1, 0, 0).transformDirection(M))), gia = p.primo ? 0 : -verso, pil = s => p.pil[s * verso < 0 ? 0 : 1]; // gia = il pilastro in comune l'ha già fatto il vicino
    const { w } = p, { m2 } = p.s, d = m2 / w, // la superficie è quella scritta nella scheda
       S = { w, d, h: 4.12, amb: [.33, .33, .33], luci: [], passo: .8 }, Q = GAL.cantiere(M, S), k = Q.k, z = Q.zona, [col, pav, ps, pc, cor, luc, mur] = STILE[libera ? 0 : 4]; { const c = V(0, 0, 1.9).applyMatrix4(M); Object.assign(z, { x: c.x, z: c.z, r: Math.hypot(w / 2, 2.9) + .2, via: i, scava: true, chi, civico }); }
    // opere: la principale di fronte alla porta, le altre ai lati
    const op = chi.flatMap(q => [~q, ...INTERNI.map((o, e) => o[0] === q ? e : -1).filter(e => e >= 0)]), n = op.length, posti = [], nf = w < 8 ? 1 : 3, sp = (w - 1.6) / nf; const ord = [...op].sort((a, b) => (a < 0 ? 0 : 1) - (b < 0 ? 0 : 1)); for (let e = 0; e < nf; e++) posti.push(['fondo', (e - (nf - 1) / 2) * sp, 1.7]); posti.push(['sx', 2.7, 1.7], ['dx', 2.7, 1.7]); if (nf === 3) [posti[0], posti[1]] = [posti[1], posti[0]]; if (nf === 4) posti.splice(0, 4, posti[1], posti[2], posti[0], posti[3]);
    GAL.fari(S, posti, 1.5, luc); for (const e of [-1, 0, 1]) S.luci.push({ p: [e * w * .33, 3.7, 1.3], c: luc, i: 1.8 });
    Q.pav(pav, ps, pc); Q.soff('iP', 1, '#fbf9f4'); Q.sx(mur || 'iP', mur ? 2 : 1, col); Q.dx(mur || 'iP', mur ? 2 : 1, col); Q.fondo(mur || 'iP', mur ? 2 : 1, col); for (const s of [-1, 1]) Q.box('iP', s * (w / 2 - .015), .15, d / 2, .03, .16, d, '#f4f0e8'); Q.box('iP', 0, .15, d - .015, w, .16, .03, '#f4f0e8');
    for (const zz of [1.2, d - 1.1]) { Q.box('iLuc', 0, 3.86, zz, w - 1, .04, .05, '#1a1a1a'); for (let e = 0; e < nf + 1; e++) { const X2 = (e - nf / 2) * (w - 2) / nf; Q.cil('iLuc', X2, 3.74, zz, .05, .06, .17, '#1a1a1a', 10, .5); k.sph('iLed', X2, 3.67, zz + .04, .04, '#fff3dc', 1, 8); } }
    posti.forEach((l, e) => { if (ord[e] != null) Q.quadro(...l, cor, ord[e], e < chi.length ? 1.6 : 1.35); }); chi.forEach((q, e) => { const o = MONDO.opere.find(o => o.gal === z && o.q === q && !o.num); if (o) o.via = i; });
    // facciata: vetrina da terra al soffitto, porta aperta, il nome sui vetri
    GAL.vetrina(Q, 3, 1.9, TE); for (const s of [-1, 1]) { const g = w / 2 - .95, nn = Math.max(1, Math.round(g / 2)); if (!libera) VETRI.scrivi(k, VETRI.righe(ARTISTI[chi[0]].n), s * (.95 + g / nn / 2), 2.45, -.05, Math.min(1.9, g / nn - .16)); for (let e = 1; e < nn; e++) k.box('lucido', s * (.95 + g * e / nn), 2.06, 0, .05, 4.12, .08, TE); k.box('lucido', s * (.95 + g / 2), .14, 0, g, .28, .16, TE); if (s !== gia) { const l = pil(s); k.box('pietra', s * (w / 2 + l / 2), 2.3, -.08, l, 4.6, .14, PC); k.box('pietra', s * (w / 2 + l / 2), .3, -.12, l + .06, .6, .2, CO ? '#d8d8d5' : '#d9caad'); } // pilastri e architrave si fermano al filo del vetro: dentro, pareti e soffitto non hanno un altro muro alla stessa quota, che faceva tremare gli angoli
      k.pan('trasp', s * .95, 1.55, -.44, .9, 2.85, [0, 0, 1, 1], Math.PI / 2, '#dff1f5'); for (const [y, h, a] of [[.12, .1, .9], [2.95, .1, .9]]) k.box('lucido', s * .95, y, -.44, .05, h, a, TE); k.box('lucido', s * .95, 1.53, -.88, .05, 2.9, .06, TE); k.cyl(CO ? 'acciaio' : 'oro', s * .99 - s * .1, 1.15, -.76, .018, .018, .6, CO ? '#ffffff' : '#ffe0a0', 8); if (s !== gia) { k.cyl('lucido', s * (w / 2 + .33), 3.2, -.3, .09, .12, .34, '#1c1a18', 12); k.sph('luce', s * (w / 2 + .33), 3, -.3, .07, '#ffdca0', 1, 8); } }
    k.box('pietra', 0, 4.36, -.06, w, .48, .1, PC); k.box('pietra', 0, .04, -.5, 2.6, .06, 1, CO ? '#dcdcd9' : '#e6dac4');
    { const v = VIALI[i], t = [v.q == null ? '#7d2430' : QUARTIERI[v.q].col, '#f4ead6']; /* la tenda ha il colore del quartiere */ if (B.stoffa2 && !CO) for (const s of [-1, 1]) { const g = w / 2 - 1.2; for (let e = 0; e < 7; e++) k.box('stoffa2', s * (1.2 + g * (e + .5) / 7), 3.55, -.62, g / 7, .03, 1.3, t[e % 2], 0, -.38); } }
    // arredo: una panca o una pianta. Niente sculture inventate; gli spazi liberi restano vuoti
    if (!libera) { if (j % 2) GAL.panca(Q, w > 8 ? w * .2 : 0, 2.6, 1.5, '#2a2119', 0, '#c9b592'); else GAL.pianta(Q, w / 2 - .5, .7, 2, '#ffffff', j % 4); }
    if (!libera) CATA.espone(Q, ARTISTI[chi[0]], -w / 2 + .42, 1.2, Math.PI / 2); // i cataloghi in cui c'è l'artista
    if (libera) { const g = w / 2 - .95, nn = Math.max(1, Math.round(g / 2)); VETRI.affitta(k, .95 + g / nn / 2, 1.62, -.055, Math.min(.92, g / nn - .2), M, i, p.s); }
    // muri e soglia
    for (const s of [-1, 1]) { const l = Math.max(.8, pil(s)); Q.muro(s < 0 ? -w / 2 - l : w / 2, s < 0 ? -w / 2 : w / 2 + l, -.15, d); } Q.muro(-w / 2, w / 2, d, d + .4); for (const s of [-1, 1]) Q.muro(s * .95 - .03, s * .95 + .03, -.9, 0, 0, 3); const g = V(0, 0, -.6).applyMatrix4(M); VETRI.gallerie.push({ x: g.x, z: g.z, chi, zona: z, i, M, w, m2, civico });
  });
  // le altre facciate: quelle davanti e dietro, dalle più vicine alla piazza, poi i fianchi liberi. Ognuna ha due o tre spazi con la loro porta, come nella pianta
  const DI = {}; VETRI.lati.forEach(l => { const m = l.a.clone().add(l.b).multiplyScalar(.5), r = Math.hypot(m.x, m.z); l.r = r; l.fronte = Math.abs(l.out.x * m.x + l.out.z * m.z) / r > .5; (DI[l.via] = DI[l.via] || []).push(l); });
  const CAMPATE = { 2: { 2: [1, 1], 3: [2, 1], 4: [2, 2], 5: [3, 2] }, 3: { 3: [1, 1, 1], 4: [1, 2, 1], 5: [2, 1, 2] } };
  for (const i in DI) { const T = PIANTA.vie[i].lati, L = DI[i].filter(l => l.fronte).sort((a, b) => a.r - b.r); if (L.length < T.length) L.push(...DI[i].filter(l => !l.fronte && l.r > 130 && l.sciolto)); if (L.length < T.length) console.warn('facciate', i, L.length);
    DI[i].forEach(l => { const U = T[L.indexOf(l)]; if (!U) return l.stendi(l.ob % 16, 0, 1, l.n);
      const cam = CAMPATE[U.length][l.n], bw = l.a.distanceTo(l.b) / l.n, X = l.b.clone().sub(l.a).setY(0).normalize(), N = V(-X.z, 0, X.x); if (N.dot(l.out) < 0) N.negate(); let da = 0; // N = la vera perpendicolare al muro: con quella le scritte restano a filo del vetro anche sui palazzi sghembi
      U.forEach((s, e) => { const nc = cam[e], q = s.chi.length ? ARTISTI.indexOf(s.chi[0]) : -1; l.stendi(40 + (q + 1) * 3 + nc - 1 + (nc > 2 ? 0 : .25), da / l.n, (da + nc) / l.n, nc);
        const pb = da + (nc > 2 ? 1 : 0), o = l.a.clone().setY(0).addScaledVector(X, (pb + .5) * bw), M = new THREE.Matrix4().makeRotationY(Math.atan2(-N.x, -N.z)).setPosition(o), k = kit(M), v = Math.sign(X.dot(V(1, 0, 0).transformDirection(M))); // la porta è nella prima campata, o al centro se sono tre
        if (q >= 0) { if (nc > 1) VETRI.scrivi(k, VETRI.righe(ARTISTI[q].n), v * bw, 2.35, -.09, bw * .62); else VETRI.lastra(k, VETRI.righe(ARTISTI[q].n), 0, 2.95, -.12, 1.5); }
        else VETRI.affitta(k, nc > 1 ? v * bw : -v * bw * .43, 1.62, -.09, nc > 1 ? .92 : .4, M, +i, s);
        VETRI.porte.push({ x: o.x + l.out.x * .9, z: o.z + l.out.z * .9, out: l.out, via: +i, s, q }); da += nc; }); }); }
  VETRI.portali(kit);
};
// true/false se il punto è dentro una galleria del viale, altrimenti undefined
VETRI.blocca = (x, z, m, y) => { if (MONDO.interno || y > 1) return; const q = GAL.zona(x, z, y); if (!q || !q.scava) return; const p = _gv.set(x, 0, z).applyMatrix4(q.inv); if (Math.abs(p.x) < q.S.w / 2 + .1 && p.z > -.75 && p.z < q.S.d + .1) return GAL.bloccaIn(q, x, z, m, y); };

// ---------- vetrate moderne a tutta altezza, per torri e architetture contemporanee ----------
VETRI.cristallo = ({ mat, st, B }) => {
  const W = 1024, H = 320, f = q => K.canvasHD(W, H, q), [c, x] = f(K.HD * 2), [e, z] = f(K.HD * 2); x.fillStyle = '#23211f'; x.fillRect(0, 0, W, H); z.fillStyle = '#000'; z.fillRect(0, 0, W, H); z.fillStyle = '#fff';
  for (let i = 0; i < 4; i++) { const X = i * 256; if (i === 1) { z.fillRect(X + 4, 4, 248, 82); z.fillRect(X + 4, 94, 52, 218); z.fillRect(X + 200, 94, 52, 218); z.fillRect(X + 66, 96, 58, 218); z.fillRect(X + 132, 96, 58, 218); x.fillStyle = '#d9d3c6'; for (const s of [-1, 1]) x.fillRect(X + 128 + s * 3 - 1, 170, 2, 90); } else { z.fillRect(X + 4, 4, 122, 304); z.fillRect(X + 130, 4, 122, 304); } }
  mat.cristallo = st({ map: K.tex(c), emissive: '#fff', emissiveMap: K.tex(e), roughness: .4, metalness: .3 }); VETRI.applica(mat.cristallo, 'bottega'); B.cristallo = new K.Batch(mat.cristallo);
};
// fascia di vetrine sui quattro lati di un volume w x d con centro in (x, z)
VETRI.fascia = (k, x, z, w, d, h, ry = 0) => { const s0 = Math.abs(k.L.elements[12] * 3 + k.L.elements[14] * 5 | 0) % 43; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + ry, L = i % 2 ? d : w, D = (i % 2 ? w : d) / 2 + .04, n = Math.max(1, Math.round(L / 3.7)), g = new THREE.PlaneGeometry(L, h), uv = g.attributes.uv; for (let j = 0; j < 4; j++) uv.setX(j, uv.getX(j) * n / 4 + ((1 - (n >> 1)) % 4 + 4) % 4 / 4 + s0 + i * 13); k.add('cristallo', g, CITTA.TR0(x + Math.sin(a) * D, h / 2, z + Math.cos(a) * D, 0, a)); } };
// ---------- ingressi delle torri e delle cupole: [luogo, x, z, raggio, stanza, seme, nome, z della porta] ----------
VETRI.ingressi = [];
VETRI.portali = kit => { const L = [
  [CITTA.quartieri[1], 0, 5, 7, 'sala60', 61, 'Torre degli Architetti', .15], [CITTA.quartieri[13], -14, 9, 5.2, 'sala40', 63, 'La Fornace', null], [CITTA.quartieri[12], 0, 4, 7.4, 'sala60', 64, 'Torre dei Pixel', -1.05],
  ...MONDO.citta.flatMap(o => ({ legno: [[o, 0, 0, 8, 'riuso', 65, 'Torre di legno', -6]], collezionisti: [[o, 0, 0, 11.6, 'wunder', 66, 'Torre delle Collezioni', -5.6]], giovani: [[o, 0, 0, 8.4, 'atelier', 67, 'Torre dei Giovani', -7.75]], vetro: [[o, 0, 0, 17, 'cinema', 68, 'L’Occhio, sala video', -9.9]] })[o.id] || [])];
  for (const [l, x, z, r, tipo, seme, nome, zp] of L) { const M = new THREE.Matrix4().makeRotationY(l.a).setPosition(l.c), p = new THREE.Vector3(x, 0, z).applyMatrix4(M); VETRI.ingressi.push({ x: p.x, z: p.z, r, d: { tipo, seme, nome, mest: l.mest, ...(/^sala/.test(tipo) ? { pt: 'Vuoi uno spazio qui?', pf: () => SPAZI_P.apri({ q: l.q, via: l.i }) } : {}) } }); if (zp == null) continue; const k = kit(M); k.box('lucido', x, 1.6, zp, 3, 3.2, .3, '#2a2119'); for (const s of [-1, 1]) { k.box('luce', x + s * .68, 1.45, zp - .16, 1.2, 2.6, .02, '#ffe0b0'); k.box('trasp', x + s * .68, 1.45, zp - .2, 1.24, 2.7, .03, '#dff1f5'); k.cyl('oro', x + s * .1, 1.3, zp - .24, .02, .02, .7, '#fff', 8); } k.box('lucido', x, 3.3, zp - .7, 3.6, .14, 1.7, '#2a2119'); for (const s of [-1, 1]) VETRI.scrivi(k, VETRI.righe(nome), x + s * .68, 2.35, zp - .23, 1.1); }
};
