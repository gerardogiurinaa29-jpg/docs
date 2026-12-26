// Una sola città: qui ci sono i posti vuoti di ciò che è stato tolto (metropolitana, animali, mezzi, quartieri a tema, quadri e sculture in cui si entrava).
// La versione completa resta in museo/. Ogni voce risponde «niente», così il resto della città non se ne accorge.
{
  const no = () => null, falso = () => false, zero = () => 0, vuoto = () => { }, via = { c: { x: 1e6, y: 0, z: 1e6, distanceTo: () => 1e6 }, raggio: 0, h: 0, a: 0, nome: '' };
  Object.assign(window, {
    INSTALLA: { lista: [], prepara: vuoto, sgombro: falso, crea: vuoto, avvia: vuoto },
    TORRE: { luogo: via, prepara: vuoto, crea: vuoto, sgombro: falso, mira: no, anima: vuoto, monta: vuoto },
    QUARTI: { lista: [], varco: falso, crea: vuoto, sentiero: falso, anima: vuoto, monta: vuoto },
    DELIZIE: { luogo: via, dentro: null, terra: falso, quota: zero, erba: falso, crea: vuoto, anima: vuoto },
    QUADRI: { lista: [], qui: null, sgombro: falso, crea: vuoto, vicino: no, anima: vuoto, aggiungi: vuoto, vai: vuoto, monta: vuoto },
    CAFFE: { luogo: via, sgombro: falso, crea: vuoto, terrazza: falso, vicino: no, anima: vuoto, monta: vuoto },
    ABISSI: { luogo: via, crea: vuoto, vicino: no, anima: vuoto, monta: vuoto },
    METRO: { fermate: [], qui: null, sgombro: falso, crea: vuoto, vicino: no, anima: vuoto, vai: vuoto, monta: vuoto },
    FESTE: { neve: false, arreda: vuoto, posa: vuoto, cappelli: vuoto, monta: vuoto },
    BALENA: { sopra: null, vista: vuoto, daVolo: no, anima: vuoto, crea: vuoto, scheda: vuoto, monta: vuoto, vicino: no, canto: vuoto },
    INAUGURA: { vicino: no, anima: vuoto, monta: vuoto, entra: vuoto },
    INCONTRI: { ospiti: [], vicino: no, anima: vuoto, monta: vuoto, apri: vuoto, acceso: false, quanti: zero },
    RITRATTO: { occupato: false, monta: vuoto, banco: { x: 1e6, z: 1e6, vicino: no, crea: vuoto, vai: vuoto, monta: vuoto } },
    UCCELLI: { crea: vuoto, anima: vuoto },
    NEON: { qui: null, piazza: vuoto },
    BABELE: { opere: [], monta: vuoto, apri: vuoto, arrivo: falso, scheda: vuoto }
  });
}
