// Le opere da vicino. In città i quadri stanno tutti in poche immagini grandi, che sul telefono sono ridotte: da lontano bastano, da vicino sfocano.
// Qui, solo per le opere più vicine a chi guarda, si stende sopra il quadro la versione definita (opere/hd/), e la si butta appena ci si allontana.
const NITIDO = (() => {
  const N = { attive: new Map(), max: 3, raggio: 6 }, F = { d: null }; let geo = null;
  const via = o => { const v = N.attive.get(o); if (!v) return; N.attive.delete(o); v.via = true; if (v.m) { v.m.removeFromParent(); v.m.material.map.dispose(); v.m.material.dispose(); } };
  const metti = (o, scene) => {
    const v = {}; N.attive.set(o, v); const im = new Image(); im.src = OPERA_HD(o.a.id + '-' + o.num);
    im.decode().then(() => {
      if (v.via) return; if (!geo) { geo = new THREE.PlaneGeometry(1, 1); geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(12).fill(1), 3)); }
      const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = K.AN || 8; t.needsUpdate = true;
      const mat = GAL.interno({ map: t, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); mat.envMapIntensity = CITTA.mat.iOp.envMapIntensity;
      const m = v.m = new THREE.Mesh(geo, mat); m.scale.set(o.w, o.h, 1); m.position.copy(o.p).addScaledVector(o.n, .037); m.rotation.y = Math.atan2(o.n.x, o.n.z); m.receiveShadow = false; scene.add(m);
    }).catch(() => { v.ko = true; });
  };
  // chiamata più volte al secondo mentre si cammina; senza argomenti libera tutto
  N.guarda = (cam, scene) => {
    if (!cam) return [...N.attive.keys()].forEach(via); F.d = cam.getWorldDirection(F.d || new THREE.Vector3()); const L = [];
    for (const o of MONDO.opere) { if (!o.w || o.num == null) continue; const x = o.p.x - cam.position.x, y = o.p.y - cam.position.y, z = o.p.z - cam.position.z, d = Math.hypot(x, y, z); if (d > N.raggio || x * o.n.x + z * o.n.z > 0 || (x * F.d.x + y * F.d.y + z * F.d.z) < d * .35) continue; L.push([d, o]); }
    const scelte = L.sort((a, b) => a[0] - b[0]).slice(0, N.max).map(l => l[1]); for (const o of N.attive.keys()) if (!scelte.includes(o)) { const d = o.p.distanceTo(cam.position); if (d > N.raggio * 1.25 || N.attive.size >= N.max + (scelte.length ? 0 : 1)) via(o); }
    for (const o of scelte) if (!N.attive.has(o) && N.attive.size < N.max) metti(o, scene);
  };
  return N;
})();
