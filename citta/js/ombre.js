// Ombre vere di chi si muove: persone, mezzi e animali disegnati dal punto di vista del sole in una mappa piccola che segue chi guarda. Pavimenti e muri la leggono.
const OMBRE = { base: 0 }; // base: quota del terreno sotto chi guarda, quando cammina in collina
{
const T = THREE, LATO = 25, u = { oM: { value: null }, oV: { value: new T.Matrix4() }, oK: { value: 0 } }; let rt = null, cam, S, S2, mat, grado = 0; const c = new T.Vector3(), av = new T.Vector3(), dx = new T.Vector3(), su = new T.Vector3();
OMBRE.u = u; OMBRE.attive = () => K.HD > 1 || K.ALTO;
const tela = OMBRE.tela = n => { const d = new T.DepthTexture(n, n, T.UnsignedIntType); d.format = T.DepthFormat; d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; if (rt) { rt.depthTexture.dispose(); rt.dispose(); } rt = new T.WebGLRenderTarget(n, n, { depthTexture: d, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); u.oM.value = d; grado = n; };
// gli stessi corpi della folla, con lo stesso movimento e una rete più leggera
const copie = () => GENTE.reti().map(m => { const g = new T.BufferGeometry(), da = m.im.geometry; for (const k in da.attributes) g.setAttribute(k, da.attributes[k]); g.setIndex(m.ombra || da.index); const o = new T.InstancedMesh(g, UMANI.sagoma(m.T, 2), 1); o.instanceMatrix = m.im.instanceMatrix; o.frustumCulled = false; o.userData.m = m; return o; });
OMBRE.crea = () => { if (!OMBRE.attive() || !UMANI.pronti) return; cam = new T.OrthographicCamera(-LATO, LATO, LATO, -LATO, 1, 140); S = new T.Scene(); S2 = new T.Scene(); S.matrixWorldAutoUpdate = false; S.children = copie(); mat = S2.overrideMaterial = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false }); OMBRE.pronta = true; };
let vuota = true; OMBRE.prepara = r => { if (!OMBRE.attive()) return; if (!rt) tela(1024); if (vuota) { const t0 = r.getRenderTarget(); r.setRenderTarget(rt); r.clear(true, true, false); r.setRenderTarget(t0); vuota = false; } };
OMBRE.disegna = (r, scene, vista, sole, forza) => {
  // la mappa va preparata anche quando non serve: di notte i muri la leggono lo stesso e, se non c'è, non si disegnano
  OMBRE.prepara(r);
  if (!OMBRE.pronta) return; if (forza < .4 || sole.y < .08 || vista.position.y > 14 + (OMBRE.base || 0)) { u.oK.value = 0; return; }
  const n = K.HD > 1 ? 2048 : NITORE.grado > 1 ? 2048 : 1024; if (n !== grado) tela(n);
  vista.getWorldDirection(av); av.y = 0; av.normalize(); c.copy(vista.position).addScaledVector(av, LATO * .72); c.y = .9 + (OMBRE.base || 0); cam.position.copy(c).addScaledVector(sole, 70); cam.lookAt(c); cam.updateMatrixWorld();
  // il centro si sposta di punto in punto, così il bordo delle ombre non trema
  const q = LATO * 2 / n; dx.setFromMatrixColumn(cam.matrixWorld, 0); su.setFromMatrixColumn(cam.matrixWorld, 1); const a = c.dot(dx), b = c.dot(su); cam.position.addScaledVector(dx, Math.round(a / q) * q - a).addScaledVector(su, Math.round(b / q) * q - b); cam.updateMatrixWorld();
  for (const o of S.children) { o.count = o.userData.m.im.visible ? o.userData.m.im.count : 0; o.visible = o.count > 0; }
  S2.children = scene.children.filter(o => o.userData.vivo && o.visible); for (const o of S2.children) o.traverse(m => { if (m.castShadow) m.castShadow = false; });
  const t0 = r.getRenderTarget(), s0 = r.shadowMap.enabled, a0 = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; r.setRenderTarget(rt); r.clear(true, true, false); const z = r.autoClear; r.autoClear = false; r.render(S, cam); if (S2.children.length) r.render(S2, cam); r.autoClear = z; r.shadowMap.needsUpdate = a0; r.setRenderTarget(t0);
  u.oV.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse); u.oK.value = 1; };
// p: il punto nel mondo; più lontano da chi la fa, più l'ombra è morbida
OMBRE.riceve = (s, p, r = '.00055') => { if (!OMBRE.attive() || s.fragmentShader.includes('float omV(')) return; if (!rt) tela(1024); Object.assign(s.uniforms, u); s.fragmentShader = `uniform highp sampler2DShadow oM; uniform mat4 oV; uniform float oK;
float omV(vec3 p){ if(oK<.5) return 1.; vec3 q=(oV*vec4(p,1.)).xyz; vec2 b=min(q.xy,1.-q.xy); float k=smoothstep(0.,.05,min(b.x,b.y)); if(k<=0.||q.z>1.) return 1.; q.z-=.0006; float r=${r}; float s=texture(oM,q)*.28+(texture(oM,q+vec3(r,r*.4,0.))+texture(oM,q+vec3(-r*.4,r,0.))+texture(oM,q+vec3(-r,-r*.4,0.))+texture(oM,q+vec3(r*.4,-r,0.)))*.18; return mix(1.,s,k); }\n` + s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n{ float om=omV(${p}); reflectedLight.directDiffuse*=om; reflectedLight.directSpecular*=om; }`); };
}
