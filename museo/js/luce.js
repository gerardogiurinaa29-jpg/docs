// Luce e aria della città: foschia che si accende verso il sole, colore da pellicola, pavimenti bagnati dopo la pioggia, mare più vivo.
// Tutto dentro i materiali: non aggiunge passaggi, quindi vale anche sui telefoni.
const LUCE_CITTA = {};
{
// ---------- foschia: più fitta in basso, calda dalla parte del sole, fredda dalle altre ----------
THREE.ShaderChunk.fog_fragment = `
#ifdef USE_FOG
 #if defined( FOG_EXP2 ) && defined( STANDARD )
 { vec3 fv=-vViewPosition; float fl=length(fv); vec3 fd=fv/max(fl,1e-4), fw=(vec4(fd,0.)*viewMatrix).xyz; float y0=max(cameraPosition.y,0.), y1=max(y0+fw.y*fl,0.), fh=.5*(exp(-y0/38.)+exp(-y1/38.));
  float fo=fl*fogDensity*(.62+.95*fh), fogFactor=1.-exp(-pow(fo,1.55)); vec3 fc=fogColor*vec3(.88,.95,1.06);
  #if NUM_DIR_LIGHTS > 0
  float fs=max(dot(fd,directionalLights[0].direction),0.); fc=mix(fc,fogColor*vec3(1.16,1.,.80)+directionalLights[0].color*.055,pow(fs,3.)*.9); fc+=directionalLights[0].color*pow(fs,14.)*.07;
  #endif
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,min(fogFactor,.985)); }
 #else
  #ifdef FOG_EXP2
  float fogFactor=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
  #else
  float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
  #endif
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
 #endif
#endif`;
// ---------- colore da pellicola: lo stesso per telefono (qui) e computer (resa.js) ----------
LUCE_CITTA.grado = `
vec3 lcF(vec3 v){ vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081; return a/b; }
vec3 lcACES(vec3 c){ const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777)),O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602)); return clamp(O*lcF(I*(c/.6)),0.,1.); }
vec3 lcGrado(vec3 c,float sat){ float l=dot(c,vec3(.2126,.7152,.0722)), mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)), viv=1.-smoothstep(.15,.9,(mx-mn)/max(mx,.001)); c=mix(vec3(l),c,sat+.10*viv*smoothstep(.02,.3,l)); c*=mix(vec3(.955,.99,1.035),vec3(1.06,1.01,.925),smoothstep(.04,.62,l)); c=clamp(c,0.,1.); vec3 g=sqrt(c); g=mix(g,g*g*(3.-2.*g),.42); return g*g; }
`;
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', LUCE_CITTA.grado + 'vec3 CustomToneMapping( vec3 color ) { return lcGrado(lcACES(color*toneMappingExposure),1.08); }');
// ---------- pavimenti dopo la pioggia ----------
const NO = `float luH(vec2 p){ p=fract(p*vec2(123.34,456.21)+.137); p+=dot(p,p+45.32); return fract(p.x*p.y); } float luN(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(luH(i),luH(i+vec2(1,0)),f.x),mix(luH(i+vec2(0,1)),luH(i+vec2(1,1)),f.x),f.y); }\n`;
// sui telefoni i riflessi usano il fotogramma appena mostrato: una copia sola, nessun disegno in più
const SP = LUCE_CITTA.specchio = { ft: { value: new THREE.DataTexture(new Uint8Array(4), 1, 1) }, fm: { value: new THREE.Matrix4() }, fo: { value: 0 } }; let ft = null; const dim = new THREE.Vector2();
LUCE_CITTA.copia = (r, cam, si) => { if (!si || K.HD > 1 || !K.ALTO) { SP.fo.value = 0; return; } r.getDrawingBufferSize(dim); if (!ft || ft.image.width !== dim.x || ft.image.height !== dim.y) { if (ft) ft.dispose(); ft = new THREE.FramebufferTexture(dim.x, dim.y); ft.minFilter = ft.magFilter = THREE.LinearFilter; ft.generateMipmaps = false; SP.ft.value = ft; } r.copyFramebufferToTexture(dim.set(0, 0), ft); SP.fm.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); SP.fo.value = 1; };
const RIF = `uniform sampler2D ft; uniform mat4 fm; uniform float fo;
vec3 luR(vec3 p,vec3 n,vec3 c,float m){ if(fo<.5||m<.02) return c; vec3 e=normalize(p-cameraPosition), r=reflect(e,n); r.y=abs(r.y); vec4 q=fm*vec4(p+r*45.,1.); if(q.w<.1) return c; vec2 g=q.xy/q.w*.5+.5, b=min(g,1.-g); float k=smoothstep(0.,.08,b.x)*smoothstep(0.,.10,b.y); if(k<=0.) return c; vec3 s=texture2D(ft,g).rgb*.4+texture2D(ft,g+vec2(.0012,.006)).rgb*.3+texture2D(ft,g-vec2(.0012,.006)).rgb*.3; s=pow(s,vec3(2.2)); s=s*.9/(1.12-.6*s); float f=.14+.86*pow(1.-clamp(-e.y,0.,1.),3.2); return mix(c,s*vec3(.78,.83,.88),clamp(f*k*m,0.,.92)); }\n`;
LUCE_CITTA.riflette = (s, punto, norma, quanto, lontano = 45) => { if (K.HD > 1 || !K.ALTO) return; Object.assign(s.uniforms, SP); s.fragmentShader = RIF.replace('r*45.', 'r*' + lontano.toFixed(1)) + s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>\ngl_FragColor.rgb=luR(${punto},${norma},gl_FragColor.rgb,${quanto});`); };
// pavimenti lucidati al chiuso: riflettono pareti e quadri vicini
LUCE_CITTA.lucida = (m, q) => { const g = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { g.call(m, s, r); s.vertexShader = 'varying vec3 vLu,vLn;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvLu=(modelMatrix*vec4(transformed,1.)).xyz; vLn=mat3(modelMatrix)*objectNormal;'); s.fragmentShader = 'varying vec3 vLu,vLn;\n' + s.fragmentShader; if (K.HD > 1) s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>\ngl_FragColor.a=1.-step(.95,abs(normalize(vLn).y))*step(vLu.y-floor(vLu.y/50.)*50.,.6)*${q.toFixed(2)};`); LUCE_CITTA.riflette(s, 'vLu', 'vec3(0.,1.,0.)', `step(.95,abs(normalize(vLn).y))*step(vLu.y,cameraPosition.y-.8)*${q.toFixed(2)}`, 3.6); }; m.customProgramCacheKey = () => k + '|lucido' + q + K.HD; m.needsUpdate = true; };
LUCE_CITTA.rumore = NO; LUCE_CITTA.bagna = (m, o = {}) => { if (!m) return; const g = m.onBeforeCompile, k = m.customProgramCacheKey(), q = o.quanto ?? 1; m.onBeforeCompile = (s, r) => { g.call(m, s, r); s.uniforms.luNotte = CITTA.U.notte;
  s.vertexShader = 'varying vec3 vLu,vLn;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvLu=(modelMatrix*vec4(transformed,1.)).xyz; vLn=mat3(modelMatrix)*objectNormal;');
  s.fragmentShader = 'uniform float luNotte; varying vec3 vLu,vLn; float luP=0.,luU=0.; vec3 luG;\n' + NO + s.fragmentShader
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
{ luU=smoothstep(.9,.99,normalize(vLn).y)*step(vLu.y,.6); ${o.fughe ? 'float luF=luU; ' + FUGHE : ''} float n=luN(vLu.xz*.085+3.)*.55+luN(vLu.xz*.27)*.3+luN(vLu.xz*1.3)*.15+.085*smoothstep(.5,1.,luNotte); luP=smoothstep(.60,.665,n)*luU*${q.toFixed(2)}; float um=smoothstep(.36,.6,n)*luU*${q.toFixed(2)}; roughnessFactor=mix(roughnessFactor*mix(1.,.8,um),.09,luP); diffuseColor.rgb*=mix(mix(1.,.76,um),.30,luP); }`)
    .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nluG=normal;').replace('#include <lights_physical_fragment>', 'normal=normalize(mix(normal,luG,luP*.94));\n#include <lights_physical_fragment>')
    .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\nradiance*=1.-.25*luP;\n#endif')
    // sul computer il canale alfa dice alla resa quanto riflette ogni punto
    .replace('#include <dithering_fragment>', '#include <dithering_fragment>' + (K.HD > 1 ? '\ngl_FragColor.a=1.-luU*(.05+.70*luP);' : '')); LUCE_CITTA.riflette(s, 'vLu', 'vec3(0.,1.,0.)', 'luU*(.02+.66*luP)'); }; m.customProgramCacheKey = () => k + '|bagnato' + q + K.HD; m.needsUpdate = true; };
// ---------- ombra di contatto: una mappa della città vista dall'alto, sfumata; il pavimento si scurisce accanto a muri, vasi, lampioni e sotto le chiome ----------
const CO = { cM: { value: null }, cK: { value: 0 } }, LATO = 270;
LUCE_CITTA.contatto = (r, scene) => { const N = K.HD > 1 || K.ALTO ? 2048 : 1024, T = THREE, a = new T.WebGLRenderTarget(N, N, { format: T.RedFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, depthBuffer: true }), b = new T.WebGLRenderTarget(N / 2, N / 2, { format: T.RGFormat, depthBuffer: false });
  const cam = new T.OrthographicCamera(-LATO, LATO, LATO, -LATO, 1, 100); cam.position.y = 70; cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.layers.set(9); const su = []; scene.traverse(o => { if (o.isMesh && o.frustumCulled && !o.userData.sempre && !(o.material.transparent)) { o.layers.enable(9); su.push(o); } });
  const m = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying float y; void main(){ vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p; y=p.y; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: 'varying float y; void main(){ if(y<.32||y>45.) discard; gl_FragColor=vec4(1.); }' });
  const v0 = scene.overrideMaterial, t0 = r.getRenderTarget(), c0 = r.getClearColor(new T.Color()), k0 = r.getClearAlpha(), s0 = r.shadowMap.autoUpdate, n0 = r.shadowMap.needsUpdate; r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false; scene.overrideMaterial = m; r.setClearColor(0, 1); r.setRenderTarget(a); r.clear(); r.render(scene, cam); scene.overrideMaterial = v0; su.forEach(o => o.layers.disable(9));
  // due sfumature: stretta attorno alla base, larga lungo i muri
  const g = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, uniforms: { m: { value: a.texture } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 u; uniform sampler2D m; float s(float R,float l){ float c=0.,w=0.; for(int i=0;i<24;i++){ float f=(float(i)+.5)/24.,q=sqrt(f)*R,a=float(i)*2.39996,k=exp(-f*2.2); c+=textureLod(m,u+vec2(cos(a),sin(a))*q/${(LATO * 2).toFixed(1)},l).r*k; w+=k; } return c/w; } void main(){ gl_FragColor=vec4(s(.75,0.),s(3.4,2.),0.,1.); }` })), S = new T.Scene(); g.frustumCulled = false; S.add(g); r.setRenderTarget(b); r.render(S, new T.Camera()); r.setRenderTarget(t0); r.setClearColor(c0, k0); r.shadowMap.autoUpdate = s0; r.shadowMap.needsUpdate = n0; a.dispose(); m.dispose(); g.material.dispose(); g.geometry.dispose(); CO.cM.value = b.texture; CO.cK.value = 1; };
LUCE_CITTA.contatta = m => { if (!m) return; const g = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { g.call(m, s, r); Object.assign(s.uniforms, CO); s.vertexShader = 'varying vec3 vCo;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvCo=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = 'varying vec3 vCo; uniform sampler2D cM; uniform float cK;\n' + s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
if(cK>.5&&vCo.y<.6&&max(abs(vCo.x),abs(vCo.z))<${LATO - 2}.){ vec2 o=texture2D(cM,vec2(vCo.x,-vCo.z)/${(LATO * 2).toFixed(1)}+.5).rg; float oc=1.-(1.-.62*smoothstep(.0,.75,o.r))*(1.-.75*smoothstep(.0,.7,o.g)); reflectedLight.indirectDiffuse*=1.-.92*oc; reflectedLight.indirectSpecular*=1.-.6*oc; reflectedLight.directDiffuse*=1.-.38*oc; }`); OMBRE.riceve(s, 'vCo'); }; m.customProgramCacheKey = () => k + '|contatto'; m.needsUpdate = true; };
// ---------- lastre di marmo: fughe sottili e un tono diverso per ogni lastra (la piazza grande è a raggi e anelli) ----------
const FUGHE = `{ float rr=length(vLu.xz); vec2 t,w; if(rr>11.5&&rr<64.){ float q=log(1.+6.2831853/64.); t=vec2(log(rr/11.5)/q,(atan(vLu.x,vLu.z)/6.2831853+1.)*64.)*2.; w=vec2(rr*q,rr*6.2831853/64.)*.5; } else { t=vLu.xz/1.25; w=vec2(1.25); } vec2 f=abs(fract(t)-.5),d=(.5-f)*w,e=max(fwidth(vLu.xz).x+fwidth(vLu.xz).y,.0005)*vec2(.7); float vic=smoothstep(34.,8.,length(vLu-cameraPosition)); vec2 l=1.-smoothstep(vec2(.004),vec2(.004)+e+.004,d); float fu=max(l.x,l.y)*vic/(1.+e.x*60.); vec2 id=floor(t); float h1=luH(id),h2=luH(id+17.3); diffuseColor.rgb*=mix(1.,.86+.24*h1,luF)*mix(vec3(1.),vec3(1.03,1.,.95),h2*luF); diffuseColor.rgb*=1.-.62*fu*luF; }`;
LUCE_CITTA.crea = mat => { LUCE_CITTA.bagna(mat.selciato); LUCE_CITTA.bagna(mat.lastre); LUCE_CITTA.bagna(mat.piazza, { quanto: .92, fughe: true }); for (const k of ['selciato', 'lastre', 'piazza', 'prato']) LUCE_CITTA.contatta(mat[k]); };
// ---------- mare: increspature vicine, luccichio, schiuma leggera ----------
LUCE_CITTA.mare = `vec2 q=vWp.xz; float dv=length(vViewPosition); vec2 w0=mat2(.96,.28,-.28,.96)*q/6.3-vec2(t*.05,t*.038), w1=mat2(.8,.6,-.6,.8)*q/19.+vec2(t*.02,t*.03),w2=mat2(.28,.96,-.96,.28)*q/47.-vec2(t*.016,t*.009),w3=mat2(-.6,.8,-.8,-.6)*q/173.+vec2(t*.004); vec3 nm=texture2D(normalMap,w1).xyz+texture2D(normalMap,w2).xyz+texture2D(normalMap,w3).xyz*.6-1.3; nm+=(texture2D(normalMap,w0).xyz-.5)*1.1*exp(-dv*.012); float fd=.9/(1.+dv*.0075); seaN=normalize(vec3(nm.x*.06,1.,nm.y*.06)); vec3 wn=normalize(vec3(nm.x*normalScale.x*fd,1.,nm.y*normalScale.y*fd)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz); { float cr=smoothstep(.34,.62,nm.x*.6+nm.y*.8)*exp(-dv*.006); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.66,.66),cr*.10); diffuseColor.rgb*=1.+.35*max(0.,nm.y); }`;
}
