// Quanto si guadagna in città. Si cambiano solo questi numeri: testi, contatori e livelli li seguono da soli.
// La regola: guadagna chi abita la città, non chi la attraversa. Passare di corsa vale 0 e lo stesso gesto non paga due volte nello stesso giorno.
const PREMI = {
  galleria: 5,        // entrare in una galleria e fermarsi davanti alle opere
  sosta: 12,          // per quanti secondi bisogna guardare le opere
  gioco: 10,          // finire un gioco sulle opere
  ritorno: 10,        // tornare il giorno dopo
  parla: 25,          // parlare con un artista nella sua galleria (serve il servizio degli incontri)
  invito: 50,         // invitare una persona che entra davvero (serve il servizio degli incontri)
  invitoGallerie: 3,  // quante gallerie deve visitare chi è stato invitato
  benvenuto: 100,     // registrare il proprio avatar: il passo del cammino però si raggiunge solo abitando
  recensione: 5,      // scrivere che cosa si è sentito davanti a un'opera, una volta per artista
  vernissage: 30,     // il regalo a chi è presente a un vernissage, una volta sola; ogni vernissage può averne uno suo (idee.js)
  vernissageMinuti: 2 // per quanti minuti bisogna restare in sala
};
// [come ci si arriva, nome, che cosa apre, sconto sugli arredi]. A che passo si è lo dice cammino.js.
const LIVELLI = [
  ['Entra in città', 'Visitatore', 'Entri in tutte le gallerie, nel museo e nel bookshop.', 0],
  ['Visita tre gallerie', 'Curioso', 'Vedi in anteprima l’opera del giorno di domani.', 0],
  ['Salva cinque opere', 'Appassionato', 'Arredi per la galleria al 10% in meno.', .10],
  ['Compra la prima opera', 'Collezionista', 'Arredi al 20% in meno e l’invito ai vernissage.', .20],
  ['Apri il tuo spazio', 'Proprietario', 'La tua galleria, con la tua chiave.', .20]
];
// Chi ha fatto che cosa, giorno per giorno. Resta su questo dispositivo.
const ABITA = (() => {
  const K = 'ipiero-abita', A = {}, giorno = (d = 0) => { const t = new Date(); t.setDate(t.getDate() + d); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); };
  const leggi = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, S = Object.assign({ giorno: '', fatti: {}, serie: 0, gallerie: [] }, leggi(K)), salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { } };
  const oggi = () => { const g = giorno(); if (S.giorno === g) return; S.serie = S.giorno === giorno(-1) ? S.serie + 1 : 1; S.giorno = g; S.fatti = {}; salva(); };
  A.punti = () => { const g = leggi('ipiero-gioco-v1'); return g && +g.xp || 0; }; A.livello = () => typeof CAMMINO !== 'undefined' && CAMMINO.livello ? CAMMINO.livello() : 0; A.sconto = () => LIVELLI[A.livello()][3];
  A.fatto = k => { oggi(); return !!S.fatti[k]; }; A.serie = () => { oggi(); return S.serie; }; A.gallerie = () => S.gallerie.length; A.oggi = pre => { oggi(); return Object.keys(S.fatti).filter(k => k.startsWith(pre)).length; };
  // paga un gesto una volta al giorno. Restituisce quanto, oppure 0
  A.paga = (tipo, chi = '') => { oggi(); const k = tipo + ':' + chi; if (S.fatti[k] || !PREMI[tipo]) return 0; S.fatti[k] = 1; if (tipo === 'galleria' && !S.gallerie.includes(chi)) S.gallerie.push(chi); salva(); return PREMI[tipo]; };
  // fermarsi davanti alle opere: il tempo corre solo da fermi o quasi, e solo guardando
  let chi = '', tempo = 0; A.guarda = (id, fermo, dt) => { if (!id) { tempo = max0(tempo - dt); return 0; } if (id !== chi) { chi = id; tempo = 0; } if (fermo && !A.fatto('galleria:' + id)) tempo += dt; if (tempo < PREMI.sosta) return 0; tempo = 0; return A.paga('galleria', id); }; const max0 = v => v > 0 ? v : 0;
  A.quanto = id => id && id === chi && !A.fatto('galleria:' + id) ? tempo / PREMI.sosta : 0;
  return A;
})();
