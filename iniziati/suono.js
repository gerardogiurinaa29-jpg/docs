// I suoni della chiave, fatti al momento: tacche metalliche mentre gira, la suspense, lo scatto della serratura, la meraviglia del portale che si apre.
'use strict';
window.SUONI = (() => {
  const S = {}; let x = null, out, eco, rumore, muto = null;
  // Un colpo di metallo: uno schiocco brevissimo, le risonanze dell'ottone e, se è grosso, il tonfo della serratura.
  const metallo = (q, v, base, corpo = 0) => {
    const s = x.createBufferSource(), h = x.createBiquadFilter(), g = x.createGain(); s.buffer = rumore; h.type = 'highpass'; h.frequency.value = 1400; g.gain.setValueAtTime(v * 1.5, q); g.gain.exponentialRampToValueAtTime(.0001, q + .014); s.connect(h); h.connect(g); g.connect(out); g.connect(eco); s.start(q, Math.random()); s.stop(q + .02);
    [[1, .5, .07], [1.61, .34, .05], [2.37, .24, .04], [3.42, .14, .025]].forEach(([k, a, d]) => nota(q, base * k, v * a, d * (corpo ? 2.2 : 1), 'sine', .0008));
    if (corpo) { const o = x.createOscillator(), c = x.createGain(); o.frequency.setValueAtTime(210, q); o.frequency.exponentialRampToValueAtTime(62, q + .09); c.gain.setValueAtTime(corpo, q); c.gain.exponentialRampToValueAtTime(.0001, q + .24); o.connect(c); c.connect(out); c.connect(eco); o.start(q); o.stop(q + .25); }
  };
  const nota = (q, f, v, dur, tipo = 'sine', su = .004) => { const o = x.createOscillator(), g = x.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(v, q + su); g.gain.exponentialRampToValueAtTime(.0001, q + dur); o.connect(g); g.connect(out); g.connect(eco); o.start(q); o.stop(q + dur); };
  const soffio = (q, f0, f1, v, dur, Q = 1) => { const s = x.createBufferSource(), l = x.createBiquadFilter(), g = x.createGain(); s.buffer = rumore; s.loop = true; l.type = 'bandpass'; l.Q.value = Q; l.frequency.setValueAtTime(f0, q); l.frequency.exponentialRampToValueAtTime(f1, q + dur); g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(v, q + dur * .25); g.gain.linearRampToValueAtTime(0, q + dur); s.connect(l); l.connect(g); g.connect(out); g.connect(eco); s.start(q); s.stop(q + dur); };
  const vibra = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  S.collega = ctx => {
    x = ctx; const forza = x.createDynamicsCompressor(), umido = x.createGain(); out = x.createGain(); eco = x.createConvolver(); out.gain.value = .9; forza.threshold.value = -14; forza.ratio.value = 5; forza.attack.value = .001; forza.release.value = .12; out.connect(forza); const esce = x.createGain(); esce.gain.value = .58; forza.connect(esce); esce.connect(x.destination);
    const n = x.sampleRate; rumore = x.createBuffer(1, n * 2, n); const r = rumore.getChannelData(0); for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
    const b = x.createBuffer(2, n * 2, n); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4); }
    eco.buffer = b; umido.gain.value = .22; eco.connect(umido); umido.connect(forza);
  };
  // Va chiamata durante un tocco. Su iPhone l'audio delle pagine tace con la levetta su silenzioso, a meno di dichiararlo come riproduzione.
  S.sveglia = () => {
    try {
      if (!x) {
        const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
        if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch (e) {} }
        else if (/iP(hone|ad|od)/.test(navigator.userAgent)) { // iPhone meno recenti: un file muto in riproduzione ha lo stesso effetto
          const n = 4000, w = new DataView(new ArrayBuffer(44 + n)), t = (o, s) => [...s].forEach((c, i) => w.setUint8(o + i, c.charCodeAt(0)));
          t(0, 'RIFF'); w.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 1, true); w.setUint32(24, 8000, true); w.setUint32(28, 8000, true); w.setUint16(32, 1, true); w.setUint16(34, 8, true); t(36, 'data'); w.setUint32(40, n, true); for (let i = 0; i < n; i++) w.setUint8(44 + i, 128);
          muto = new Audio(URL.createObjectURL(new Blob([w], { type: 'audio/wav' }))); muto.loop = true;
        }
        S.collega(new A());
      }
      if (muto && muto.paused) muto.play().catch(() => {});
      if (x.state !== 'running' && x.resume) x.resume().catch(() => {});
    } catch (e) {}
  };
  document.addEventListener('visibilitychange', () => { if (muto && document.hidden) muto.pause(); });

  // una tacca, mentre la chiave gira sotto il dito
  let ultima = -1; S.tacca = () => { if (!x || x.state !== 'running' || x.currentTime - ultima < .035) return; ultima = x.currentTime; metallo(ultima, .3, 2300 + Math.random() * 300); vibra(6); };
  // un battito di cuore
  const cuore = (q, v) => [[0, 1], [.2, .7]].forEach(([d, k]) => { const o = x.createOscillator(), g = x.createGain(), t = q + d; o.type = 'triangle'; o.frequency.setValueAtTime(105, t); o.frequency.exponentialRampToValueAtTime(46, t + .12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * k, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .26); o.connect(g); g.connect(out); o.start(t); o.stop(t + .27); });
  // suspense: archi gravi che tremano sempre più in fretta e salgono, poi si interrompono di colpo
  const tremolo = (q, dur) => {
    const l = x.createBiquadFilter(), g = x.createGain(), t = x.createGain(), m = x.createOscillator(), mg = x.createGain(); l.type = 'lowpass'; l.Q.value = 3; l.frequency.setValueAtTime(260, q); l.frequency.exponentialRampToValueAtTime(2600, q + dur);
    g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(.05, q + dur * .3); g.gain.linearRampToValueAtTime(.19, q + dur - .03); g.gain.linearRampToValueAtTime(0, q + dur);
    t.gain.value = .6; m.frequency.setValueAtTime(5, q); m.frequency.linearRampToValueAtTime(15, q + dur); mg.gain.value = .4; m.connect(mg); mg.connect(t.gain); m.start(q); m.stop(q + dur);
    [73.4, 77.8, 110, 146.8, 155.6, 220, 233.1].forEach((f, i) => { const o = x.createOscillator(); o.type = 'sawtooth'; o.detune.value = (i % 3 - 1) * 9; o.frequency.setValueAtTime(f, q); o.frequency.setValueAtTime(f, q + dur * .55); o.frequency.exponentialRampToValueAtTime(f * (i > 3 ? 1.5 : 1.12), q + dur); o.connect(l); o.start(q); o.stop(q + dur); });
    l.connect(t); t.connect(g); g.connect(out); g.connect(eco);
  };
  // meraviglia: un accordo maggiore che si spalanca, un'arpa che sale, scintille di campanelli
  const meraviglia = q => {
    const l = x.createBiquadFilter(), g = x.createGain(); l.type = 'lowpass'; l.frequency.setValueAtTime(300, q); l.frequency.exponentialRampToValueAtTime(5200, q + 1.5); g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(.075, q + .7); g.gain.setValueAtTime(.075, q + 2.9); g.gain.linearRampToValueAtTime(0, q + 4.9); l.connect(g); g.connect(out); g.connect(eco);
    [73.4, 110, 146.8, 185, 220, 293.7, 370, 440, 659.3].forEach((f, i) => [-7, 6].forEach(c => { const o = x.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c + i % 2 * 3; o.connect(l); o.start(q); o.stop(q + 5); }));
    [293.7, 370, 440, 493.9, 587.3, 740, 880, 987.8, 1174.7, 1480, 1760, 1975.5, 2349.3, 2960].forEach((f, i) => { const t = q + .06 + i * .085; nota(t, f, .2 - i * .006, 1.7, 'triangle', .003); nota(t, f * 2, .05, .9, 'sine', .002); });
    const alti = [2349.3, 2960, 3520, 3951, 4698.6, 5919.9]; for (let i = 0; i < 26; i++) nota(q + 1.2 + i * .12 + Math.random() * .08, alti[Math.random() * 6 | 0], .05 * (1 - i / 34), .9, 'sine', .002);
  };
  // l'apertura: [secondo dell'animazione, suono]. Suspense, un attimo di silenzio, il clic, la meraviglia.
  S.apertura = () => x ? [
    [.05, q => { tremolo(q, 4.0); soffio(q, 500, 1800, .06, 1.6); }],
    ...[.3, 1.15, 1.9, 2.5, 3.5, 3.85].map((t, i) => [t, q => { cuore(q, .5 + i * .07); vibra([18, 180, 12]); }]),
    ...[2.72, 2.84, 2.95, 3.05].map((t, i) => [t, q => metallo(q, .32, 2500 + i * 170)]),                       // i denti entrano nella serratura
    [3.2, q => { metallo(q, .7, 1250, .6); vibra(25); }],                                                        // a fondo
    ...[4.33, 4.47, 4.6, 4.72, 4.83].map((t, i) => [t, q => { metallo(q, .5 + i * .05, 1700 + i * 140, .15); vibra(8); }]), // gira
    [4.95, q => { metallo(q, .95, 980, .8); metallo(q + .075, 1.1, 720, 1.1); vibra([45, 30, 90]); }],           // CLA-CLAC
    [5.2, q => { soffio(q, 60, 150, .8, 2.8, .8); meraviglia(q); }],
  ].sort((a, b) => a[0] - b[0]).map(([t, f]) => [t, d => f(d == null ? x.currentTime + .005 : d)]) : [];
  return S;
})();
