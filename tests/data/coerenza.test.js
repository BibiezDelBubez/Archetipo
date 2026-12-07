import test from 'node:test';
import assert from 'node:assert/strict';
import { leggiContenuti } from '../../scripts/lib/contenuti.js';
import { idDuplicati, fontiNonCoerenti, matriceIncompleta, riferimentiArchi } from '../../scripts/lib/coerenza.js';

const contenuti = leggiContenuti();

test("Coerenza: nessun ID duplicato in tutti i contenuti", () => {
  assert.deepEqual(idDuplicati(contenuti), []);
});

test('Coerenza: tutte le fonti usate esistono in fonti.yaml e tutte le fonti sono utilizzate', () => {
  assert.deepEqual(fontiNonCoerenti(contenuti), []);
});

test('Coerenza: matrice Disciplina x Divisione completa al 100%', () => {
  assert.deepEqual(matriceIncompleta(contenuti), []);
});

test('Coerenza: riferimenti incrociati archi e divisioni validi', () => {
  assert.deepEqual(riferimentiArchi(contenuti), []);
});
