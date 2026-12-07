import test from 'node:test';
import assert from 'node:assert/strict';
import { ottieniTuttiIFlussi, validaFlusso, ottieniNodo, statoIniziale, scegli, indietro } from '../../src/model/flussi.js';

test('Flussi decisionali: Tutti i diagrammi sono validi, senza vicoli ciechi né nodi orfani', () => {
  const flussi = ottieniTuttiIFlussi();
  const chiavi = Object.keys(flussi);
  assert.ok(chiavi.length >= 2, 'Ci devono essere almeno 2 flussi (controllo arco e riconosci arco)');

  for (const k of chiavi) {
    const res = validaFlusso(flussi[k]);
    assert.equal(res.valido, true, `Flusso ${k} non valido: ${res.errore}`);
    assert.ok(res.nodiRaggiunti > 0, `Nodi raggiunti per ${k} deve essere > 0`);
  }
});

test('Flussi decisionali: Ricerca di nodi specifici', () => {
  const nodo = ottieniNodo('controllo-arco', 'step-sicurezza');
  assert.ok(nodo, 'Il nodo iniziale step-sicurezza deve esistere');
  assert.ok(nodo.opzioni.length >= 2, 'Deve avere almeno 2 opzioni (Sì/No)');
});

test('Flussi decisionali: si percorre un flusso fino all\'esito e si torna indietro', () => {
  let stato = statoIniziale('controllo-arco');
  assert.equal(stato.nodoId, 'step-sicurezza');
  assert.deepEqual(stato.storico, []);

  // Prima opzione: si passa al nodo successivo
  stato = scegli('controllo-arco', stato, 0);
  assert.equal(stato.nodoId, 'step-mano');
  assert.deepEqual(stato.storico, ['step-sicurezza']);
  assert.equal(stato.esito, null);

  // Seconda opzione di "step-mano": porta a un esito
  stato = scegli('controllo-arco', stato, 1);
  assert.ok(stato.esito, "A fine percorso c'è un esito");
  assert.ok(stato.esito.tipo);

  // Indietro dall'esito torna alla domanda, poi al nodo precedente
  stato = indietro(stato);
  assert.equal(stato.nodoId, 'step-mano');
  assert.equal(stato.esito, null);
  stato = indietro(stato);
  assert.equal(stato.nodoId, 'step-sicurezza');
  assert.equal(indietro(stato), stato, "All'inizio indietro non cambia nulla");
});
