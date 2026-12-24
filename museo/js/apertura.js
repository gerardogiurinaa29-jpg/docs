// L'apertura: chi entra vede tre inquadrature della città vera, non un filmato. Un tocco in qualunque punto la salta. Chi è già stato qui vede solo l'ultima.
const APERTURA = { viva: false };
{
  const V3 = THREE.Vector3, GIA = 'ipiero-apertura', FINE = 'finita', lis = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, dolce = k => { k = Math.max(0, Math.min(1, k)); return k * k * k * (k * (k * 6 - 15) + 10); };
  const a = new V3(), b = new V3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), SU = new V3(0, 1, 0); let L = [], n = 0, t = 0, fine = null, casa = null, el = null, volto = null, cambio = 0;
  const css = `#apertura{position:fixed;inset:0;z-index:9;display:flex;flex-direction:column;justify-content:space-between;background:none;touch-action:manipulation;cursor:pointer;border:0;border-radius:0;padding:0;width:100%;height:100%;color:#fff8ec}#apertura i{display:block;height:0;background:#000;transition:height 1.1s cubic-bezier(.2,.7,.2,1)}#apertura.su i{height:9vh}#apertura.via{pointer-events:none}#apertura.via i{height:0}#apertura b{position:absolute;left:0;right:0;top:30%;text-align:center;font:300 clamp(54px,15vw,120px)/1 Oswald,sans-serif;letter-spacing:.02em;text-shadow:0 2px 40px #1a100899;opacity:0;transition:opacity 1.4s,letter-spacing 5s ease-out}#apertura.titolo b{opacity:1;letter-spacing:.12em}#apertura span{position:absolute;right:16px;bottom:calc(9vh + 14px);min-height:44px;display:flex;align-items:center;padding:0 16px;border-radius:12px;background:#1d1712b3;font:600 15px/1 Figtree,sans-serif;transition:opacity .4s}#apertura.via span,#apertura.via b{opacity:0}#apertura u{position:absolute;inset:0;background:#140d08;opacity:0;transition:opacity .35s}#apertura.nero u{opacity:1}
body.apre>*:not(#c):not(#apertura):not(#velo){opacity:0!important;pointer-events:none!important;visibility:hidden}`;
  const guarda = (cam, p, o) => { cam.position.copy(p); m.lookAt(p, o, SU); cam.quaternion.setFromRotationMatrix(m); };
  const lente = (cam, f) => { if (Math.abs(cam.fov - f) > .01) { cam.fov = f; cam.updateProjectionMatrix(); } };
  // un passante vicino, da seguire camminando all'indietro davanti a lui
  const scegli = () => { const io = GENTE.io, d = p => Math.hypot(p.x - io.x, p.z - io.z); return (GENTE.tutti || []).filter(p => p.t === 'f' && !p.ombra && !p.via && d(p) < 45 && Math.hypot(p.x, p.z) > 17 && Math.hypot(p.x, p.z) < 52).sort((p, r) => (p.duo ? 6 : 0) + d(p) - (r.duo ? 6 : 0) - d(r))[0] || null; };
  const alto = () => innerWidth < innerHeight;
  // dal mare verso la porta della città
  const MARE = { s: 6.2, titolo: true, f: (k, cam) => { const e = lis(k); a.set(27 + 24 * e, 2.4 + 25 * Math.pow(e, 1.35), 352 - 52 * e); b.set(0, 27 - 9 * e, 40); guarda(cam, a, b); lente(cam, alto() ? 60 : 42); } };
  const VOLTO = { s: 4.6, f: (k, cam) => { const p = volto; if (!p) return false; const g = p.giro + .62 - .5 * lis(k), r = 1.55 - .45 * lis(k); a.set(p.x + Math.sin(g) * r, 1.62, p.z + Math.cos(g) * r); b.set(p.x, 1.6 - .05 * k, p.z); guarda(cam, a, b); lente(cam, alto() ? 46 : 32); return true; } };
  // si scende dalla cupola fin dietro le spalle di chi gioca: l'ultimo punto è la vista vera del gioco, senza stacchi
  const DISCESA = { s: 6.4, f: (k, cam) => { const e = dolce(k); a.copy(cam.position); q.copy(cam.quaternion); const ang = 1.35 * (1 - e), r = 62 * (1 - e), cx = a.x * e, cz = a.z * e; const p = new V3(cx + Math.sin(ang) * r * .8, a.y + 40 * Math.pow(1 - e, 1.35), cz + Math.cos(ang) * r); b.set(0, 9 * (1 - e) + 4, 0); m.lookAt(p, b, SU); const z = new THREE.Quaternion().setFromRotationMatrix(m); z.slerp(q, lis((e - .45) / .55)); cam.position.copy(p); cam.quaternion.copy(z); lente(cam, casa + (alto() ? -8 : -10) * (1 - e)); return true; } };
  APERTURA.via = cam => { if (!APERTURA.viva) return; APERTURA.viva = false; if (cam) lente(cam, casa); document.body.classList.remove('apre'); el.className = 'via'; const e = el; setTimeout(() => e.remove(), 1200); try { localStorage.setItem(GIA, FINE); } catch (x) { } const f = fine; fine = null; f && f(); };
  APERTURA.parti = (cam, dopo, tutta) => {
    if (APERTURA.viva) return; if (matchMedia('(prefers-reduced-motion:reduce)').matches) return dopo && dopo(); let gia = null; try { gia = localStorage.getItem(GIA); } catch (x) { }
    if (!document.getElementById('apStile')) { const s = document.createElement('style'); s.id = 'apStile'; s.textContent = css; document.head.appendChild(s); }
    volto = null; casa = cam.fov; fine = dopo; L = gia && !tutta ? [DISCESA] : [MARE, VOLTO, DISCESA]; n = t = cambio = 0; el = document.createElement('button'); el.id = 'apertura'; el.setAttribute('aria-label', 'Salta l’apertura'); el.innerHTML = '<i></i><b>I-Piero</b><u></u><span>Tocca per saltare</span><i></i>'; document.body.appendChild(el); document.body.classList.add('apre'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('su')));
    el.onclick = () => { if (!APERTURA.viva) return; if (L[n] === DISCESA) return APERTURA.via(cam); el.classList.add('nero'); setTimeout(() => { APERTURA.via(cam); }, 260); }; APERTURA.viva = true;
  };
  // chiamata a ogni fotogramma, dopo che il gioco ha messo la camera al suo posto
  APERTURA.regia = (cam, dt) => {
    const s = L[n]; t += Math.min(dt || .016, .1); const k = Math.min(1, t / s.s); if (s === VOLTO && !volto) volto = scegli(); el.classList.toggle('titolo', !!s.titolo && t > .9 && t < s.s - 1.3);
    if (s.f(k, cam) === false) { n++; t = 0; return s === L[L.length - 1] ? APERTURA.via(cam) : APERTURA.regia(cam, 0); } if (s !== DISCESA && t > s.s - .38) el.classList.add('nero');
    if (k >= 1) { t = 0; n++; if (n >= L.length) return APERTURA.via(cam); setTimeout(() => el && el.classList.remove('nero'), 60); }
  };
}
