// Uccelli colorati in volo ovunque: are, pappagalli, gruccioni, martin pescatori, fenicotteri. Tutto il volo si calcola sulla scheda grafica.
const UCCELLI = {};
UCCELLI.crea = scene => {
  const HD = K.HD > 1, r = K.rng(9090), TAU = Math.PI * 2, N = HD ? 1300 : K.ALTO ? 720 : 300;
  // una sola sagoma: corpo tornito, testa, becco, coda e ali piegate in due; z avanti, x apertura d'ala, lunga un metro
  const P = [], C = [], W = [], I = [], punto = (x, y, z, c, w) => { P.push(x, y, z); C.push(c); W.push(w); return P.length / 3 - 1; };
  { const L = HD ? 8 : 6, S = [[.5, .0, .02], [.44, .055, .035], [.34, .075, .03], [.24, .07, .012], [.08, .1, 0], [-.1, .1, -.004], [-.28, .062, 0], [-.4, .03, .006]]; let prima = null;
    S.forEach(([z, R, y], i) => { const a = Array.from({ length: L }, (_, j) => { const q = j / L * TAU; return punto(Math.cos(q) * R * .92, y + Math.sin(q) * R, z, i < 2 ? 3 : i < 4 ? 2 : Math.sin(q) < -.2 ? 1 : 0, 0); }); if (prima) for (let j = 0; j < L; j++) { const k = (j + 1) % L; I.push(prima[j], prima[k], a[j], a[j], prima[k], a[k]); } prima = a; });
    // coda a ventaglio
    const n = 5, q = punto(0, .01, -.3, 0, 0), t = Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1; return punto(u * .13, .0, -.86 + Math.abs(u) * .22, i % 2 ? 2 : 4, 0); }); for (let i = 1; i < n; i++) I.push(q, t[i - 1], t[i]);
    // ali: la fila davanti, le copritrici, le remiganti sfrangiate
    for (const s of [-1, 1]) { const m = HD ? 9 : 6, A = [], B = [], D = []; for (let i = 0; i < m; i++) { const u = i / (m - 1), x = s * (.05 + u * .95), av = .2 + Math.sin(u * 2.6) * .1 - u * u * .22, co = .34 * (1 - u * u * .55); A.push(punto(x, .03, av, 0, u)); B.push(punto(x, .035, av - co * .45, 4, u)); D.push(punto(x + s * u * .06, .02, av - co - (i % 2 ? .05 : 0), i < 2 ? 1 : 2, u)); }
      for (let i = 1; i < m; i++) for (const [X, Y] of [[A, B], [B, D]]) I.push(X[i - 1], X[i], Y[i - 1], Y[i - 1], X[i], Y[i]); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('parte', new THREE.Float32BufferAttribute(C, 1)); g.setAttribute('ala', new THREE.Float32BufferAttribute(W, 1)); g.setIndex(I); g.computeVertexNormals();
  // specie: dorso, ventre, punte, becco, ali; apertura in metri, battiti
  const SP = [['#d9201f', '#e8332a', '#1f56c9', '#f3e6cf', '#f6b81a', .95, 7], ['#1669cf', '#f6b516', '#0c3f9c', '#22201e', '#1f8fe0', .95, 7], ['#23a13c', '#9bd83a', '#e23b2e', '#e8b04a', '#1fbd6a', .6, 10], ['#0fa7b8', '#f07a1f', '#0b5fae', '#1f1a18', '#19c9d2', .45, 13], ['#c8651b', '#17b3a6', '#f4c61d', '#1c1a1a', '#e0912a', .55, 11], ['#ff8f9c', '#ffb3b8', '#26191b', '#f4d3c8', '#ff5f78', 1.45, 4.5], ['#ffd21f', '#ffe35a', '#f0a010', '#f08a3c', '#fff08a', .42, 14], ['#7a3fd0', '#c05ae0', '#3a1f8f', '#2a2030', '#e06ad0', .6, 10], ['#f4f5f7', '#ffffff', '#56616e', '#f2a63a', '#dfe5ea', 1.15, 4.5]].map(s => [...s.slice(0, 5).map(c => new THREE.Color(c)), s[5], s[6]]);
  const a = new Float32Array(N * 4), b = new Float32Array(N * 4), o = new Float32Array(N * 4), T = [0, 1, 2, 3, 4].map(() => new Float32Array(N * 3)); let n = 0;
  const stormo = (cx, cz, R, h, quanti, sp) => { const s = SP[sp], ph = r() * TAU, v = (r() < .5 ? -1 : 1) * (5.5 + r() * 3.5) / R, se = r() * 100; for (let i = 0; i < quanti && n < N; i++, n++) { a.set([cx, cz, R + (r() - .5) * 5, h + (r() - .5) * 2.4], n * 4); b.set([v, ph + (i * 1.7 + r()) / R * (v > 0 ? -1 : 1), s[5] * (.85 + r() * .3) / 2, s[6] * (.9 + r() * .2)], n * 4); o.set([se, r() * TAU, .1 + r() * .22, r()], n * 4); for (let j = 0; j < 5; j++) s[j].toArray(T[j], n * 3); } };
  const giri = [
    () => stormo(0, 0, 24 + r() * 24, 7 + r() * 11, 3 + r() * 4 | 0, r() * 8 | 0),
    () => stormo(0, 0, 152 + r() * 42, 6 + r() * 10, 3 + r() * 5 | 0, r() * 9 | 0),
    () => stormo((r() - .5) * 160, (r() - .5) * 160, 40 + r() * 70, 34 + r() * 26, 5 + r() * 6 | 0, r() * 9 | 0),
    () => { const c = MONDO.citta[r() * MONDO.citta.length | 0].c; stormo(c.x, c.z, r() < .5 ? 24 + r() * 18 : 128 + r() * 22, 7 + r() * 13, 4 + r() * 5 | 0, r() * 9 | 0); },
    () => { const q = r() * TAU, R = 235 + r() * 130; stormo(Math.sin(q) * R, Math.cos(q) * R, 26 + r() * 40, 5 + r() * 14, 5 + r() * 6 | 0, r() < .4 ? 5 : r() < .4 ? 8 : r() * 8 | 0); },
    // questi seguono chi visita, alti sopra i tetti
    () => stormo(1e5, 1e5, 20 + r() * 34, 13 + r() * 18, 4 + r() * 6 | 0, r() * 9 | 0),
    () => stormo(ISOLA.c.x, ISOLA.c.z, 16 + r() * 30, 9 + r() * 9, 3 + r() * 4 | 0, r() * 8 | 0)]; for (let i = 0; n < N; i++) giri[i % giri.length]();
  const at = (k, v, d) => g.setAttribute(k, new THREE.InstancedBufferAttribute(v, d)); at('uA', a, 4); at('uB', b, 4); at('uO', o, 4); T.forEach((v, i) => at('t' + i, v, 3)); g.instanceCount = N;
  const qui = { value: new THREE.Vector3() }; let prima = 0; CITTA.anima.push(t => { const c = UCCELLI.cam && UCCELLI.cam.position; if (c) qui.value.lerp(c, qui.value.distanceToSquared(c) > 4e4 ? 1 : 1 - Math.exp(-Math.min(.1, Math.abs(t - prima)) * .25)); prima = t; });
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .7 }); m.onBeforeCompile = s => { s.uniforms.t = CITTA.U.t; s.uniforms.qui = qui;
    s.vertexShader = `uniform float t; uniform vec3 qui; attribute float parte,ala; attribute vec4 uA,uB,uO; attribute vec3 t0,t1,t2,t3,t4; varying vec3 vUc;
vec3 rotta(float s){ float a=uB.y+uB.x*s, k=1.+.22*sin(a*2.+uO.x)+.09*sin(a*5.+uO.x*2.); vec2 c0=uA.x>9e4?qui.xz:uA.xy; return vec3(c0.x+sin(a)*uA.z*k, uA.w+sin(a*3.+uO.x)*uA.w*.16+sin(s*.7+uO.y)*.5, c0.y+cos(a)*uA.z*(2.-k)); }
` + s.vertexShader.replace('#include <beginnormal_vertex>', `vUc=parte<.5?t0:parte<1.5?t1:parte<2.5?t2:parte<3.5?t3:t4;
 vec3 p0=rotta(t), d1=normalize(rotta(t+.2)-p0), d2=normalize(rotta(t+1.)-rotta(t+.8)), la=normalize(cross(vec3(0.,1.,0.),d1)); float gira=clamp(dot(d2-d1,la)*2.2,-.7,.7); vec3 su=normalize(cross(d1,la)); la=normalize(la*cos(gira)-su*sin(gira)); su=cross(d1,la); mat3 vo=mat3(la,su,d1);
 float plana=smoothstep(.35,.75,sin(t*.55+uO.y)), f=t*uB.w+uO.y, b1=mix(sin(f)*.75+.12,.12,plana), b2=mix(sin(f-.9)*.85,.04,plana); float ax=abs(position.x), sx=sign(position.x), g1=min(ax,.45), g2=max(ax-.45,0.); vec3 q=position; vec3 nq=normal;
 if(ala>.01){ float a2=b1+b2; q.x=sx*(g1*cos(b1)+g2*cos(a2)); q.y=position.y+g1*sin(b1)+g2*sin(a2); float an=(ax>.45?a2:b1)*sx, c=cos(an), se=sin(an); nq=vec3(nq.x*c-nq.y*se,nq.x*se+nq.y*c,nq.z); } q.y-=(1.-plana)*sin(f)*.05;
 vec3 objectNormal=vo*nq;`).replace('#include <begin_vertex>', 'vec3 transformed=p0+vo*q*uB.z*1.8;');
    s.fragmentShader = 'varying vec3 vUc;\n' + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb*=vUc;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vUc*.2;'); };
  const me = UCCELLI.m = new THREE.Mesh(g, m); me.frustumCulled = false; me.castShadow = false; scene.add(me); };
