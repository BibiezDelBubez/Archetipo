import { flusso } from './dati.js';

const quizData = flusso('quiz');


export function ottieniQuiz() {
  return quizData;
}

/**
 * Calcola il punteggio del quiz dato un array di indici di risposta selezionati
 * @param {Array<number>} indiciRisposte - Indice selezionato per ciascuna domanda (0-indexed)
 */
export function valutaQuiz(indiciRisposte) {
  const domande = quizData.domande;
  const punteggi = {};

  for (const k of Object.keys(quizData.profili_risultato)) {
    punteggi[k] = 0;
  }

  for (let i = 0; i < domande.length; i++) {
    const d = domande[i];
    const indiceScelto = indiciRisposte[i];
    if (typeof indiceScelto !== 'number' || indiceScelto < 0 || indiceScelto >= d.opzioni.length) {
      continue;
    }
    const opz = d.opzioni[indiceScelto];
    if (opz.punti) {
      for (const [prof, pti] of Object.entries(opz.punti)) {
        punteggi[prof] = (punteggi[prof] || 0) + pti;
      }
    }
  }

  // Ordina per punteggio decrescente
  const ordinati = Object.entries(punteggi).sort((a, b) => b[1] - a[1]);
  if (ordinati.length === 0) {
    return null;
  }

  const maxPunti = ordinati[0][1];
  const vincitori = ordinati.filter((item) => item[1] === maxPunti);

  const risultatiProfili = vincitori.map(([id, pti]) => ({
    id,
    punteggio: pti,
    ...quizData.profili_risultato[id]
  }));

  const ePareggio = vincitori.length > 1;

  return {
    vincitori: risultatiProfili,
    ePareggio,
    regolaPareggio: ePareggio ? quizData.regola_pareggio : null,
    classificaCompleta: ordinati.map(([id, pti]) => ({
      id,
      punti: pti,
      titolo: quizData.profili_risultato[id]?.titolo || id
    })),
    fraseConclusiva: quizData.frase_conclusiva
  };
}
