// Invitare qualcuno: qualche Piero per l'invito mandato, di più quando chi lo riceve entra in città per la prima volta.
// Ogni invito porta nel link un codice a caso. Chi arriva lascia nel servizio online soltanto «questo codice è entrato», con un numero anonimo: né nome, né telefono, né altro.
// ARRIVI va messo a true quando le regole di strumenti/firebase-regole.json (la parte «inviti») sono state pubblicate nel progetto Firebase. Finché è false nessuno viene collegato e la città dice che gli arrivi non si contano ancora.
const INVITI = { ARRIVI: false, MAX_PER_LINK: 10, GIORNI: 60 };
{
  const K = 'ipiero-inviti', KA = 'ipiero-arrivo', KC = 'ipiero-inviti-conto', RE = /^[a-z0-9]{16}$/, LINK = 'https://gerardogiurinaa29-jpg.github.io/docs/benvenuto/?invito=', KEY = 'AIzaSyCEf4whx3ug4Bj_AqtP2TMss4wWIjnr6NE', DB = 'https://i-piero-incontri-default-rtdb.europe-west1.firebasedatabase.app/inviti/';
  const leggi = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, scrivi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  // S: { mandati: { codice: [quando, arrivi già pagati] }, giorno, oggi }
  const stato = () => Object.assign({ mandati: {}, giorno: '', oggi: 0 }, leggi(K)), oggi = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const codice = () => [...crypto.getRandomValues(new Uint8Array(16))].map(n => (n % 36).toString(36)).join('');
  const pagati = s => s.giorno === oggi() ? s.oggi : 0;
  INVITI.arrivati = () => Object.values(stato().mandati).reduce((n, m) => n + m[1], 0);
  INVITI.regola = () => `${PREMI.invitoMandato} Piero quando mandi un invito, fino a ${PREMI.invitiAlGiorno} al giorno. ` + (INVITI.ARRIVI ? `${PREMI.invito} Piero quando chi lo riceve entra in città per la prima volta.` : `I ${PREMI.invito} Piero per chi entra arriveranno presto: per ora la città non può ancora vedere gli arrivi.`);

  // ---------- la pagina ----------
  const F = document.createElement('section'); F.id = 'invitaF'; F.className = 'foglio'; F.hidden = true; F.innerHTML = '<button class="x" data-chiudi aria-label="Chiudi">×</button><h2>Invita una persona</h2><p class="re"></p><p class="nota st" role="status"></p><div class="az"><button class="pr">Manda un invito</button></div><p class="nota">Scegli tu a chi mandarlo. La città non vede il nome né il numero di chi inviti.</p>'; document.body.append(F);
  const q = s => F.querySelector(s); let A = null, corso = false;
  const mostra = t => { const n = INVITI.arrivati(); q('.re').textContent = INVITI.regola(); q('.st').textContent = t || (n ? n === 1 ? 'È già entrata una persona invitata da te.' : `Sono già entrate ${n} persone invitate da te.` : ''); };
  INVITI.apri = apri => { A = apri || A; mostra(''); A('#invitaF'); };
  // vero se il messaggio è partito, o se si è aperto WhatsApp: di più da qui non si può sapere
  const manda = async t => { const wa = 'https://wa.me/?text=' + encodeURIComponent(t); if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text: t }); return true; } catch (e) { if (e.name === 'AbortError') return false; } } return !!open(wa, '_blank'); };
  q('.pr').onclick = async () => {
    if (corso) return; corso = true; const c = codice(); let ok = false; try { ok = await manda(`Ti invito a I-Piero, la città dell’arte in 3D. Entra da qui: ${LINK}${c}`); } finally { corso = false; }
    if (!ok) return mostra('Invito non mandato.'); const s = stato(), n = pagati(s); s.mandati[c] = [Date.now(), 0]; const paga = n < PREMI.invitiAlGiorno; if (paga) { s.giorno = oggi(); s.oggi = n + 1; } scrivi(K, s); if (paga) PIERO.muovi(PREMI.invitoMandato);
    mostra(paga ? `Grazie dell’invito: ${PREMI.invitoMandato} Piero per te.` : 'Invito mandato. Per oggi hai già preso tutti i Piero degli inviti.');
  };

  // ---------- il servizio online: un conto anonimo e un sì per ogni arrivo ----------
  const chiedi = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw new Error(r.status); return r.json(); }, post = (u, d) => chiedi(u + '?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
  const conto = async () => { const c = leggi(KC); if (c && c.fino > Date.now() + 60000) return c; let n; if (c && c.rinnova) { const r = await post('https://securetoken.googleapis.com/v1/token', { grant_type: 'refresh_token', refresh_token: c.rinnova }); n = { id: r.user_id, tok: r.id_token, rinnova: r.refresh_token, fino: Date.now() + r.expires_in * 1000 }; } else { const r = await post('https://identitytoolkit.googleapis.com/v1/accounts:signUp', { returnSecureToken: true }); n = { id: r.localId, tok: r.idToken, rinnova: r.refreshToken, fino: Date.now() + r.expiresIn * 1000 }; } scrivi(KC, n); return n; };

  // chi arriva con un invito, alla sua prima visita: conta quando fa il primo gesto, non quando si apre il link
  { const c = new URLSearchParams(location.search).get('invito') || ''; if (RE.test(c)) { if (!leggi(KA) && !stato().mandati[c] && !leggi('ipiero-presenza')?.gesto && !PIERO.saldo() && !ABITA.gallerie()) scrivi(KA, { c, ok: false }); const u = new URL(location.href); u.searchParams.delete('invito'); history.replaceState(null, '', u); } }
  const arrivo = async () => { const a = leggi(KA); if (!INVITI.ARRIVI || !a || a.ok || !RE.test(a.c)) return; try { const k = await conto(); await chiedi(`${DB}${a.c}/${k.id}.json?auth=${k.tok}`, { method: 'PUT', body: 'true' }); scrivi(KA, { c: a.c, ok: true }); } catch (e) { } };
  { let fatto = false; const g = e => { if (fatto || !e.isTrusted) return; fatto = true; ['pointerdown', 'keydown'].forEach(t => removeEventListener(t, g, true)); arrivo(); }; ['pointerdown', 'keydown'].forEach(t => addEventListener(t, g, true)); }
  // chi ha invitato: si guarda se qualcuno è entrato, e ogni arrivo paga una volta sola
  let guardo = false; INVITI.controlla = async () => {
    const vivi = Object.entries(stato().mandati).filter(([, m]) => Date.now() - m[0] < INVITI.GIORNI * 864e5 && m[1] < INVITI.MAX_PER_LINK).map(m => m[0]).slice(-30); if (!INVITI.ARRIVI || !vivi.length || guardo || document.hidden) return; guardo = true;
    try { const k = await conto(); for (const c of vivi) { const r = await chiedi(`${DB}${c}.json?auth=${k.tok}`), n = Math.min(INVITI.MAX_PER_LINK, Object.keys(r || {}).filter(u => u !== k.id).length), s = stato(), nuovi = n - s.mandati[c][1]; if (nuovi > 0) { s.mandati[c][1] = n; scrivi(K, s); PIERO.muovi(nuovi * PREMI.invito, `${nuovi === 1 ? 'È entrata una persona invitata' : `Sono entrate ${nuovi} persone invitate`} da te: ${nuovi * PREMI.invito} Piero`); } } } catch (e) { } guardo = false; };
  setTimeout(INVITI.controlla, 8000); setInterval(INVITI.controlla, 300000);
}
