// La lingua della città: il tasto «Seleziona lingua» e la traduzione.
// Tutti gli altri file restano scritti in italiano: qui i testi si traducono mentre compaiono, nelle schermate e sulle insegne disegnate.
// Le traduzioni sono in js/lingue/xx.js, con la frase italiana come chiave. {0}, {1} sono le parti che cambiano. Una frase senza traduzione resta in italiano.
// L'elenco sono le dieci lingue più parlate al mondo (Ethnologue 2026, madrelingua e non), più l'italiano.
const LINGUE = (() => {
  const VER = '8', L = { elenco: [['it', 'Italiano'], ['en', 'English'], ['zh', '中文'], ['hi', 'हिन्दी'], ['es', 'Español'], ['ar', 'العربية'], ['fr', 'Français'], ['bn', 'বাংলা'], ['pt', 'Português'], ['id', 'Bahasa Indonesia'], ['ur', 'اردو']] };
  const TASTO = { it: 'Seleziona lingua', en: 'Select language', zh: '选择语言', hi: 'भाषा चुनें', es: 'Selecciona idioma', ar: 'اختر اللغة', fr: 'Choisir la langue', bn: 'ভাষা বেছে নিন', pt: 'Selecionar idioma', id: 'Pilih bahasa', ur: 'زبان منتخب کریں' };
  const LOCALE = { en: 'en-GB', zh: 'zh-CN', hi: 'hi-IN-u-nu-latn', es: 'es-ES', ar: 'ar-u-nu-latn', fr: 'fr-FR', bn: 'bn-BD-u-nu-latn', pt: 'pt-BR', id: 'id-ID', ur: 'ur-PK-u-nu-latn' };
  const CHI = 'ipiero-lingua', valida = c => L.elenco.some(l => l[0] === c), destra = c => c === 'ar' || c === 'ur';
  const leggi = () => { const q = (location.search.match(/[?&]lingua=(\w+)/) || [])[1]; if (valida(q)) { ricorda(q); return q; } try { const s = localStorage.getItem(CHI); return valida(s) ? s : 'it'; } catch (e) { return 'it'; } };
  const ricorda = c => { try { localStorage.setItem(CHI, c); } catch (e) { } };
  L.qui = leggi();

  // ---- il dizionario
  let esatte = new Map(), alte = new Map(), modelli = [], fatte = new Map();
  const pari = s => s.replace(/[\s\u00a0]+/g, ' ').replace(/'/g, '’').trim(), regola = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  L.metti = (c, voci) => {
    if (c !== L.qui) return; fatte.clear();
    for (const k in voci) {
      const v = voci[k]; if (!v) continue; let K = pari(k), V = v;
      if (/^[,:]/.test(K)) { K = '{9}' + K; V = '{9}' + V; } // una coda: «Divano, in prova»
      if (/\{\d\}/.test(K)) { const pezzi = K.split(/(\{\d\})/), nomi = pezzi.filter((_, i) => i % 2), fissi = pezzi.filter((_, i) => !(i % 2)).join(''); modelli.push({ re: new RegExp('^' + pezzi.map((p, i) => i % 2 ? '(.*?)' : regola(p)).join('') + '$'), nomi, V, peso: fissi.length, segno: pezzi.filter((_, i) => !(i % 2)).sort((a, b) => b.length - a.length)[0] }); }
      else { esatte.set(K, V); const A = K.toUpperCase(); if (!alte.has(A)) alte.set(A, V); }
    }
    modelli.sort((a, b) => b.peso - a.peso);
  };
  // 1.200 e 3,6 come si scrivono nella lingua scelta
  const numeri = s => { const q = L.qui; if (q === 'es' || q === 'pt' || q === 'id') return s; return s.replace(/(\d),(\d{1,2})(?!\d)/g, q === 'fr' ? '$1,$2' : '$1\u0001$2').replace(/\d{1,3}(?:\.\d{3})+(?!\d)/g, n => n.replace(/\./g, q === 'fr' ? '\u202f' : ',')).replace(/\u0001/g, '.'); };
  const cerca = (s, giro, larga) => {
    let v = esatte.get(s); if (v != null) return v;
    if (s.length > 2 && s === s.toUpperCase() && (v = alte.get(s)) != null) return v.toUpperCase();
    for (const m of modelli) {
      if (m.peso < 7 && s.length > 90 || !s.includes(m.segno)) continue; const r = m.re.exec(s); if (!r) continue;
      if (m.nomi.some((n, i) => !r[i + 1] && m.peso < 7)) continue;
      if (!larga && r.slice(1).some(p => /[\p{Ll}\d]{2}[.!?…] \p{Lu}/u.test(p))) continue; // si è mangiato un'altra frase: prima si prova a dividere
      return m.V.replace(/\{(\d)\}/g, (_, n) => { const i = m.nomi.indexOf('{' + n + '}'); return i < 0 ? '' : parte(r[i + 1], giro + 1); });
    }
    return null;
  };
  // una parte che cambia può contenere a sua volta parole da tradurre
  const parte = (s, giro) => { const k = s.trim(); if (!k || giro > 4 || !/\p{L}{2}/u.test(k)) return s; let v = traduci(k, giro); if (v === k && /^\p{Ll}/u.test(k) && (v = alte.get(k.toUpperCase()) || k) !== k) v = v[0].toLowerCase() + v.slice(1); return s.replace(k, () => v); };
  const traduci = (s, giro) => {
    const v = cerca(s, giro); if (v != null) return v; if (giro > 4) return s;
    for (const [taglio, unione] of [[' · ', ' · '], [' | ', ' | ']]) if (s.includes(taglio)) return s.split(taglio).map(p => traduci(p, giro + 1)).join(unione);
    const frasi = s.split(/(?<=[.!?…]) (?=[\p{Lu}«€\d])/u); if (frasi.length > 1) { const t = frasi.map(f => traduci(f, giro + 1)); if (t.some((x, i) => x !== frasi[i])) return t.join(L.qui === 'zh' ? '' : ' '); }
    if (s.length < 160 && s.includes(', ')) { const p = s.split(', '), t = p.map(x => cerca(x, giro + 1) ?? cerca(x[0].toUpperCase() + x.slice(1), giro + 1)); if (t.every(x => x != null)) return t.join(L.qui === 'zh' ? '、' : destra(L.qui) ? '، ' : ', '); }
    const n = /^([\d.]+) su ([\d.]+)$/.exec(s); if (n) return n[1] + ' / ' + n[2];
    if (/[^.]\.$/.test(s)) { const t = cerca(s.slice(0, -1), giro + 1); if (t != null) return t + (L.qui === 'zh' ? '。' : /^(hi|bn)$/.test(L.qui) ? '।' : L.qui === 'ur' ? '۔' : '.'); } // la stessa voce, con il punto in fondo
    return cerca(s, giro, true) ?? s;
  };
  L.mancanti = null; // new Set() per raccogliere, in prova, ciò che resta in italiano
  L.di = testo => {
    if (L.qui === 'it' || typeof testo !== 'string' || !/\p{L}{2}|\d[.,]\d/u.test(testo)) return testo;
    let v = fatte.get(testo); if (v !== undefined) return v;
    const k = pari(testo), t = traduci(k, 0); if (t === k && L.mancanti) L.mancanti.add(k);
    v = t === k ? numeri(testo) : testo.match(/^\s*/)[0] + numeri(t) + testo.match(/\s*$/)[0];
    if (fatte.size > 6000) fatte.clear(); fatte.set(testo, v); return v;
  };

  // ---- le schermate
  const ATTR = ['placeholder', 'aria-label', 'title', 'alt', 'label'], testi = new WeakMap(), attr = new WeakMap(), SALTA = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/;
  const nodo = n => {
    const p = n.parentNode; if (!p || SALTA.test(p.nodeName) || p.closest && p.closest('[translate="no"]')) return;
    const m = testi.get(n), src = m && m[1] === n.data ? m[0] : n.data; if (m && m[1] === n.data && m[2] === L.qui) return;
    if (p.nodeName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', p.value); // il valore scelto resta quello italiano: è ciò che legge la galleria
    const out = L.di(src); testi.set(n, [src, out, L.qui]); if (out !== n.data) n.data = out;
  };
  const attributi = e => { for (const a of ATTR) { const v = e.getAttribute(a); if (!v || e.closest('[translate="no"]')) continue; let m = attr.get(e); if (!m) attr.set(e, m = {}); const x = m[a], src = x && x[1] === v ? x[0] : v; if (x && x[1] === v && x[2] === L.qui) continue; const out = L.di(src); m[a] = [src, out, L.qui]; if (out !== v) e.setAttribute(a, out); } };
  const tutto = r => { if (r.nodeType === 3) return nodo(r); if (r.nodeType !== 1 && r.nodeType !== 9) return; if (r.nodeType === 1) { if (SALTA.test(r.nodeName) && r.nodeName !== 'TEXTAREA') return; attributi(r); } const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n; const F = []; while (n = w.nextNode()) F.push(n); F.forEach(n => n.nodeType === 3 ? nodo(n) : attributi(n)); };
  let occhio = null;
  const guarda = () => { if (occhio) return; occhio = new MutationObserver(M => { for (const m of M) if (m.type === 'childList') m.addedNodes.forEach(tutto); else if (m.type === 'characterData') nodo(m.target); else attributi(m.target); }); occhio.observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR }); };

  // ---- le scritte disegnate: insegne, muri, cartelli. La traduzione sta nello spazio che occupava l'italiano
  let tele = false;
  const insegne = () => {
    if (tele) return; tele = true;
    for (const C of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) if (C) for (const f of ['fillText', 'strokeText']) {
      const vero = C.prototype[f]; C.prototype[f] = function (s, x, y, max) {
        const giusto = (t, X, Y) => max === undefined ? vero.call(this, t, X, Y) : vero.call(this, t, X, Y, max);
        s = String(s); const t = L.qui !== 'it' && esatte.get('tela:' + s) || L.di(s); if (t === s) return giusto(s, x, y);
        const w0 = this.measureText(s).width, ls = this.letterSpacing; if (ls && !/^(en|zh|es|fr|pt|id)$/.test(L.qui)) this.letterSpacing = '0px';
        const w1 = this.measureText(t).width, k = w1 > w0 * 1.12 ? w0 * 1.12 / w1 : 1;
        if (k === 1) giusto(t, x, y); else { this.save(); this.translate(x, y); this.scale(k, k); vero.call(this, t, 0, 0); this.restore(); }
        if (ls) this.letterSpacing = ls;
      };
    }
    for (const f of ['toLocaleDateString', 'toLocaleString', 'toLocaleTimeString']) { const vero = Date.prototype[f]; Date.prototype[f] = function (l, o) { return vero.call(this, l === 'it-IT' && LOCALE[L.qui] || l, o); }; }
  };

  // ---- cambiare lingua
  const applica = () => { document.documentElement.lang = L.qui; document.documentElement.classList.toggle('destra', destra(L.qui)); if (L.qui !== 'it') { insegne(); guarda(); } tutto(document); document.querySelectorAll('.lingua select').forEach(s => { s.value = L.qui; s.setAttribute('aria-label', TASTO[L.qui]); s.previousElementSibling.textContent = L.qui === 'it' ? TASTO.it : L.elenco.find(l => l[0] === L.qui)[1]; }); };
  const file = c => `../citta/js/lingue/${c}.js?v=${VER}`;
  const carica = c => new Promise((ok, ko) => { if (c === 'it') return ok(); const s = document.createElement('script'); s.src = file(c); s.onload = ok; s.onerror = ko; document.head.append(s); });
  L.scegli = c => {
    if (!valida(c) || c === L.qui) return; const prima = L.qui; ricorda(c);
    // con la città 3D aperta le insegne sono già disegnate: si riparte nella lingua nuova
    if (typeof THREE !== 'undefined') { try { if (document.getElementById('ingresso').hidden) sessionStorage.setItem('ipiero-torna', '1'); } catch (e) { } if (typeof LEGGERA !== 'undefined') LEGGERA.torna(true); else location.reload(); return; }
    L.qui = c; esatte = new Map(); alte = new Map(); modelli = []; fatte.clear();
    carica(c).then(applica, () => { L.qui = prima; ricorda(prima); location.reload(); });
  };
  L.tasto = () => {
    const d = document.createElement('div'); d.className = 'lingua'; d.setAttribute('translate', 'no');
    d.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="7.6"/><path d="M2.4 10h15.2M10 2.4c5 4.6 5 10.6 0 15.2M10 2.4c-5 4.6-5 10.6 0 15.2"/></svg><span></span><select></select>';
    const s = d.querySelector('select'); L.elenco.forEach(([c, n]) => { const o = new Option(n, c); o.lang = c; s.append(o); }); s.value = L.qui; s.onchange = () => L.scegli(s.value); s.setAttribute('aria-label', TASTO[L.qui]);
    d.querySelector('span').textContent = L.qui === 'it' ? TASTO.it : L.elenco.find(l => l[0] === L.qui)[1]; return d;
  };
  const stile = document.createElement('style');
  stile.textContent = `.lingua{position:relative;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 34px 0 14px;border-radius:22px;background:#1d1712d9;border:1px solid #f0c06e88;color:#f7ecd8;font-size:15px;line-height:1.2;direction:ltr}.lingua::after{content:"";position:absolute;right:15px;top:50%;width:7px;height:7px;border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:translateY(-70%) rotate(45deg);pointer-events:none}.lingua svg{width:19px;height:19px;flex:none}.lingua span{white-space:nowrap}.lingua select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px;color:#1d1712;background:#fff;border:0}.lingua:focus-within{outline:2px solid #f0c06e;outline-offset:2px}#ingresso>.lingua{position:absolute;z-index:3;top:calc(14px + var(--st,0px));right:calc(14px + env(safe-area-inset-right,0px));margin:0}#lista>.lingua{margin:0 0 14px}
.destra :is(.foglio,#film #fSotto,#fermoP,#consiglio,#sugg,#avviso,#porte,#ingresso p,#ingresso h2){direction:rtl}.destra :is(.foglio,#fSotto .in){text-align:right}.destra .foglio .x{right:auto;left:10px}.destra .foglio>h2:first-of-type{margin-right:0;margin-left:44px;padding-right:0}.destra #libro{direction:ltr}.destra :is(.voce,.carta,.prezzi th,.scelte button,.brano,.gad .fig,#pGiorno,.mini,#porte .ruolo,.art .apre,.pezzo,.abiti button,.strato,.posto,#dida,#compra .modi button,.conneg .negozi p,#libro .negozi p,#ritrattoF .modo,#ritrattoF .stato){direction:rtl;text-align:right!important}:is(html:lang(ar),html:lang(ur),html:lang(hi),html:lang(bn)) body *{letter-spacing:0!important}`;
  document.head.append(stile);
  { const i = document.getElementById('ingresso'), l = document.querySelector('#lista h2'); if (i) i.append(L.tasto()); if (l) l.after(L.tasto()); }
  if (L.qui !== 'it') document.write(`<script src="${file(L.qui)}"><\/script><script>LINGUE.parti()<\/script>`);
  L.parti = applica;
  return L;
})();
