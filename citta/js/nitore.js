// Definizione a gradini: il telefono parte da un livello sicuro, sale se scorre bene e torna indietro da solo se rallenta. L'ultimo livello riuscito resta per la visita dopo; se la pagina si chiude da sola mentre prova il livello più alto, la volta dopo non lo riprova.
// 0 essenziale, 1 normale, 2 materiali fini da vicino, 3 schermo pieno, rilievi che fanno ombra, persone e prati definiti più lontano
const NITORE = { grado: 1, u: { value: 0 }, dist: 1, gente: 1, rilievi: [] };
{
const CHI = 'ipiero-nitore', PRO = CHI + '-prova', leggi = (k = CHI) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, scrivi = (v, k = CHI) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
let tetto = 3, A = null;
// il massimo che lo schermo può mostrare, entro un numero di punti che la memoria regge
NITORE.punti = g => { const d = devicePixelRatio || 1, m = g > 2 ? [3, 4.4e6] : g > 1 ? [2.5, 3e6] : [2, 1.6e6], a = SCHERMO.w * SCHERMO.h; let p = Math.min(d, m[0]); if (a * p * p > m[1]) p = Math.max(1, Math.sqrt(m[1] / a)); return p; };
NITORE.metti = g => { NITORE.grado = g; NITORE.u.value = g > 1 ? 1 : 0; NITORE.dist = g > 2 ? 1.35 : 1; NITORE.gente = g > 2 ? 1.9 : g > 1 ? 1.35 : 1; for (const m of NITORE.rilievi) m.castShadow = g > 2; if (typeof PELLICOLA !== 'undefined') PELLICOLA.si = g > 1 && K.HD < 2; if (A) A.cambia(g); };
NITORE.avvia = a => { A = a; if (K.HD > 1) { NITORE.u.value = 1; return; } if (!K.ALTO) { NITORE.metti(0); return; } const v = leggi(); let g = v === null ? 2 : Math.min(3, Math.max(1, +v || 1)); tetto = Math.min(3, g + 1); if (!LEGGERA.ricca) { tetto = LEGGERA.livello ? 1 : 2; g = Math.min(g, tetto); } if (leggi(PRO)) { tetto = Math.min(tetto, 2); scrivi(2); scrivi(null, PRO); } NITORE.metti(Math.min(2, g)); };
NITORE.sale = () => { if (!K.ALTO || NITORE.grado >= tetto) return false; NITORE.metti(NITORE.grado + 1); const g = NITORE.grado; if (g > 2) { scrivi(1, PRO); addEventListener('pagehide', () => scrivi(null, PRO), { once: true }); } setTimeout(() => { scrivi(null, PRO); if (NITORE.grado === g) scrivi(g); }, 25000); return true; };
NITORE.scende = () => { if (!K.ALTO || NITORE.grado < 2) return false; const g = NITORE.grado - 1; tetto = g; NITORE.metti(g); scrivi(g); scrivi(null, PRO); return true; };
// ---------- la trama fine: la stessa foto del materiale, molto più fitta, che compare negli ultimi metri ----------
NITORE.glsl = 'uniform float dfK;\n';
NITORE.fine = (sc, forza) => `{ float dv=smoothstep(8.5,1.2,length(vGp-cameraPosition))*dfK*${forza.toFixed(2)}; if(dv>.01){ vec2 g5=mat2(.8,.6,-.6,.8)*gu*${(sc * 4.3).toFixed(4)}+.17, g9=mat2(.6,-.8,.8,.6)*gu*${(sc * 13.1).toFixed(4)}; vec3 a5=texture2D(uFn,g5).rgb,a9=texture2D(uFn,g9).rgb; float l5=dot(texture2D(uDf,g5).rgb,vec3(.33))*(1./.45),l9=dot(texture2D(uDf,g9).rgb,vec3(.33))*(1./.45); gG.xy+=((a5.rg*2.-1.)*.4+(a9.rg*2.-1.)*.25)*dv; diffuseColor.rgb*=mix(1.,clamp(pow(max(l5,.05),1.25)*pow(max(l9,.05),.9),.35,1.6),dv*.85); gR*=mix(1.,clamp(1.55-.55*l5,.7,1.3),dv); } }`;
// per i materiali con le loro coordinate: l'erba ripete se stessa più fitta, pietre e coppi prendono la grana dell'intonaco, senza ripetere le fughe
NITORE.fineUV = (media, prop) => { const T = prop ? 'map' : 'uDf', q = (prop ? media : .45).toFixed(3), [a, b] = prop ? [5.3, 14.7] : [2.7, 9.3]; return `{ float dv=smoothstep(7.5,1.,length(vViewPosition))*dfK; if(dv>.01){ float l5=dot(texture2D(${T},mat2(.8,.6,-.6,.8)*vMapUv*${a.toFixed(1)}+.17).rgb,vec3(.33))/${q},l9=dot(texture2D(${T},mat2(.6,-.8,.8,.6)*vMapUv*${b.toFixed(1)}).rgb,vec3(.33))/${q}; diffuseColor.rgb*=mix(1.,clamp(pow(max(l5,.05),${prop ? '.5' : '1.3'})*pow(max(l9,.05),${prop ? '.5' : '1.1'}),.5,1.5),dv*.85); } }`; };
// sotto cornici, davanzali e archi arriva meno luce dal cielo
NITORE.cavo = 'reflectedLight.indirectDiffuse*=mix(.50,1.,smoothstep(-.95,.25,normalize(vGn).y));\n';
}
