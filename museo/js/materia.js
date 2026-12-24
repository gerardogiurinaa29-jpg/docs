// Materiali fotografati: intonaco, travertino, marmo, sampietrini, lastre, coppi, erba e corteccia veri, in pubblico dominio (CC0: ambientCG e Poly Haven).
const MATERIA = { t: {} };
{
// Testure compresse per i telefoni (ASTC): restano compresse anche nella memoria grafica, quindi occupano da quattro a otto volte meno di una foto.
MATERIA.V = '?m=2';
MATERIA.sa = renderer => { K.ASTC = !!(renderer.capabilities.isWebGL2 && window.DecompressionStream && renderer.extensions.has('WEBGL_compressed_texture_astc')); return K.ASTC; };
MATERIA.astc = async (url, srgb) => { const r = await fetch(url + MATERIA.V); if (!r.ok) throw new Error(url); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), [w, h, q, n] = new Uint32Array(b, 0, 4), mm = []; let da = 16;
  for (let i = 0; i < n; i++) { const x = Math.max(1, w >> i), y = Math.max(1, h >> i), l = Math.ceil(x / q) * Math.ceil(y / q) * 16; mm.push({ data: new Uint8Array(b, da, l), width: x, height: y }); da += l; }
  const t = new THREE.CompressedTexture(mm, w, h, q === 6 ? THREE.RGBA_ASTC_6x6_Format : THREE.RGBA_ASTC_8x8_Format); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = K.AN || 4; t.needsUpdate = true;
  // caricata sulla scheda grafica, la copia in memoria non serve più
  t.onUpdate = () => { for (const m of t.mipmaps) m.data = null; t.onUpdate = null; }; return t; };
MATERIA.carica = async HD => { const su = HD ? '' : '-t', v = MATERIA.V, A = !HD && K.ALTO, nomi = ['intonaco', 'travertino', 'marmo', 'sampietrini', 'lastre', 'coppi', 'erba', 'corteccia'];
  const una = (n, col, B = A) => B ? MATERIA.astc('materia/' + n + '.astc', col).then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }).catch(() => una(n, col, false)) : new Promise((ok, no) => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); if (col) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = K.AN || 4; t.needsUpdate = true; ok(t); }; im.onerror = () => no(new Error(n)); im.src = 'materia/' + n + su + '.jpg' + v; });
  const L = await Promise.all(nomi.flatMap(n => [una(n, true), una(n + '-n')])); nomi.forEach((n, i) => { MATERIA.t[n] = [L[i * 2], L[i * 2 + 1]]; });
  const q = (f, B = A) => B ? MATERIA.astc('materia/' + f.split(/-t|\./)[0] + '.astc', true).catch(() => q(f, false)) : new Promise((ok, no) => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; ok(t); }; im.onerror = () => no(new Error(f)); im.src = 'materia/' + f + v; });
  const [al, fo, sc, pi] = await Promise.all([q('alberi' + su + '.webp'), q('fogliame' + su + '.webp'), q('scoglio' + su + '.jpg'), fetch('materia/piante.json' + v).then(r => r.json())]); Object.assign(MATERIA, { alberi: al, fogliame: fo, scoglio: sc, piante: pi }); MATERIA.pronta = true; };
const concatena = (m, nome, f) => { const g = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { g.call(m, s, r); f(s); }; m.customProgramCacheKey = () => k + '|' + nome; return m; };
const PUNTO = `vec4 gq=vec4(transformed,1.); vec3 gn=objectNormal;
#ifdef USE_INSTANCING
gq=instanceMatrix*gq; gn=mat3(instanceMatrix)*gn;
#endif
vGp=(modelMatrix*gq).xyz; vGn=mat3(modelMatrix)*gn;`;
// una foto stesa sul mondo, in metri: cambia tono, rilievo e lucentezza ma lascia il colore scelto per ogni palazzo
MATERIA.stendi = (m, nome, o) => { const [c, n] = MATERIA.t[nome], uc = { value: c }, un = { value: n }, sc = (1 / o.metri).toFixed(4), ma = (1 / o.metri * .137).toFixed(4); return concatena(m, 'foto' + nome + JSON.stringify(o), s => { s.uniforms.uFc = uc; s.uniforms.uFn = un; s.uniforms.dfK = NITORE.u; s.uniforms.uDf = { value: MATERIA.t.intonaco[0] };
  s.vertexShader = 'varying vec3 vGp,vGn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + PUNTO);
  s.fragmentShader = NITORE.glsl + 'uniform sampler2D uFc,uFn,uDf; varying vec3 vGp,vGn; vec3 gG=vec3(0.); float gK=0.,gR=1.;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{ gK=1.; ${o.vetro ? 'float gV=smoothstep(.01,.05,texture2D(emissiveMap,vMapUv).r); gK*=1.-gV; diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.53,.58),gV);' : ''} vec3 an=abs(vGn); vec2 gu=an.y>max(an.x,an.z)?vGp.xz:an.x>an.z?vGp.zy:vGp.xy; ${o.giro ? 'gu=gu.yx;' : ''} vec3 f1=texture2D(uFc,gu*${sc},-.6).rgb*(1./.45), f2=texture2D(uFc,gu*${ma}+.31).rgb*(1./.45); vec3 fn=texture2D(uFn,gu*${sc},-.5).rgb; gG=vec3(fn.rg*2.-1.,0.); gR=.62+fn.b*.6;
 vec3 fo=pow(f1,vec3(${(o.tinta || 1).toFixed(2)}))*pow(f2,vec3(${(o.macro || .6).toFixed(2)})); ${o.terra ? 'fo*=mix(vec3(.66,.61,.55),vec3(1.),smoothstep(-.1,1.1,vGp.y+(f1.r-1.)*2.5+(f2.g-1.)*3.));' : ''} diffuseColor.rgb*=mix(vec3(1.),fo,gK); if(gK>.5) ${NITORE.fine(1 / o.metri, o.fine ?? 1)} }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*mix(1.,gR,gK),.05,1.);' + (o.vetro ? 'if(gK<.5) roughnessFactor=.09;' : '')).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 an=abs(vGn),o=an.y>max(an.x,an.z)?vec3(gG.x,0.,gG.y):an.x>an.z?vec3(0.,gG.y,gG.x):vec3(gG.x,gG.y,0.); normal=normalize(normal+(viewMatrix*vec4(o,0.)).xyz*${o.rilievo.toFixed(3)}*gK); }`).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + NITORE.cavo); }); };
// una foto intera al posto del disegno, con le sue coordinate
MATERIA.riveste = (m, nome, rip, o = {}) => { const [c, n] = MATERIA.t[nome].map(t => { const q = t.clone(); q.needsUpdate = true; q.repeat.set(rip[0], rip[1]); return q; }); m.map = c; m.normalMap = n; m.bumpMap = null; m.normalScale = new THREE.Vector2(o.rilievo || 1, o.rilievo || 1); m.needsUpdate = true; if (o.colore) Array.isArray(o.colore) ? m.color.setRGB(...o.colore) : m.color.set(o.colore);
  return concatena(m, 'veste' + nome + JSON.stringify(o), s => { s.uniforms.dfK = NITORE.u; const prop = nome === 'erba' || nome === 'corteccia'; if (!prop) s.uniforms.uDf = { value: MATERIA.t.intonaco[0] }; s.fragmentShader = NITORE.glsl + (prop ? '' : 'uniform sampler2D uDf;\n') + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 a=texture2D(map,vMapUv*.113+.27).rgb,b=texture2D(map,vMapUv*.031+.61).rgb; float l=dot(a+b,vec3(.33,.33,.33)); diffuseColor.rgb*=clamp(1.+(l/${(o.media * 2).toFixed(3)}-1.)*${(o.macro || .8).toFixed(2)},.5,1.6); ${NITORE.fineUV(o.media, prop)} }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(.55+.75*texture2D(normalMap,vNormalMapUv).b),.05,1.);').replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('normal = normalize( tbn * mapN );', 'mapN.z=sqrt(max(.04,1.-dot(mapN.xy,mapN.xy))); normal = normalize( tbn * mapN );')); }); };
MATERIA.citta = mat => { if (!MATERIA.pronta) return K.dettaglia(mat); const M = MATERIA;
  M.stendi(mat.muro, 'intonaco', { metri: 2.6, tinta: 1.5, macro: 2.2, rilievo: .55, vetro: true }); M.stendi(mat.bottega, 'intonaco', { metri: 1.9, tinta: 1.4, macro: 1.6, rilievo: .5, vetro: true, terra: true });
  M.stendi(mat.pietra, 'travertino', { metri: 2.2, tinta: .8, macro: .7, rilievo: .8, terra: true }); M.stendi(mat.piazza, 'marmo', { metri: 2.4, tinta: .5, macro: .4, rilievo: .22, fine: .45 });
  if (mat.verde) K.grana(mat.verde, .8, .7, .6); };
}
