import { test } from 'node:test';
import assert from 'node:assert';
import { caricaProfilo, esportaProfiloJSON, importaProfiloJSON, resettaProfilo } from '../../src/model/archivio.js';

test('Archivio: carica profilo di default in ambiente senza localStorage', () => {
  const p = caricaProfilo();
  assert.ok(p);
  assert.strictEqual(p.versione, '1.0');
  assert.ok(p.datiFisici);
  assert.ok(p.attrezzatura);
  assert.ok(p.frecce);
});

test('Archivio: esportazione e importazione JSON corretta', () => {
  const jsonStr = esportaProfiloJSON();
  assert.ok(jsonStr.includes('"versione": "1.0"'));

  const esitoValido = importaProfiloJSON(jsonStr);
  assert.strictEqual(esitoValido.successo, true);
  assert.ok(esitoValido.profilo);

  const esitoInvalido = importaProfiloJSON('{ non e un json valido');
  assert.strictEqual(esitoInvalido.successo, false);
});
