import { test } from 'node:test';
import assert from 'node:assert';
import { ottieniQuiz, valutaQuiz } from '../../src/model/quiz.js';

test('Quiz: tutti i profili di risultato sono raggiungibili', () => {
  const quiz = ottieniQuiz();
  const profili = Object.keys(quiz.profili_risultato);
  assert.ok(profili.length >= 6, 'Ci devono essere almeno 6 profili nel quiz');

  for (const profiloId of profili) {
    // Troviamo una combinazione di risposte che massimizza il profilo
    const risposte = [];
    for (const domanda of quiz.domande) {
      let migliorIndice = 0;
      let maxPunti = -Infinity;
      for (let i = 0; i < domanda.opzioni.length; i++) {
        const punti = domanda.opzioni[i].punti?.[profiloId] || 0;
        if (punti > maxPunti) {
          maxPunti = punti;
          migliorIndice = i;
        }
      }
      risposte.push(migliorIndice);
    }

    const risultato = valutaQuiz(risposte);
    assert.ok(risultato, `Il quiz deve restituire un risultato per ${profiloId}`);
    const vincitoriIds = risultato.vincitori.map((v) => v.id);
    assert.ok(
      vincitoriIds.includes(profiloId),
      `Il profilo "${profiloId}" deve essere raggiungibile tra i vincitori (ottenuto: ${vincitoriIds.join(', ')})`
    );
  }
});

test('Quiz: ogni opzione assegna punti', () => {
  const quiz = ottieniQuiz();
  for (const domanda of quiz.domande) {
    for (const opzione of domanda.opzioni) {
      assert.ok(opzione.punti, `L'opzione "${opzione.testo}" deve avere dei punti assegnati`);
      const chiaviPunti = Object.keys(opzione.punti);
      assert.ok(chiaviPunti.length > 0, `L'opzione "${opzione.testo}" deve assegnare punti ad almeno un profilo`);
    }
  }
});

test('Quiz: gestione dei pareggi con regola scritta', () => {
  const quiz = ottieniQuiz();
  // Costruiamo una risposta bilanciata o simmetrica per forzare un pareggio se possibile, oppure verifichiamo la logica
  const fintoQuiz = valutaQuiz([0, 0, 0, 0]);
  if (fintoQuiz.ePareggio) {
    assert.ok(fintoQuiz.regolaPareggio, 'In caso di pareggio la regola deve essere presente');
    assert.ok(fintoQuiz.vincitori.length > 1, 'In caso di pareggio ci devono essere più vincitori');
  } else {
    assert.strictEqual(fintoQuiz.vincitori.length, 1);
  }
});
