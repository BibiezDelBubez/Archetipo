import test from 'node:test';
import assert from 'node:assert/strict';
import { immagine, urlImmagine, altezzaDa, immagineDellaVoce } from '../../src/model/immagini.js';
import { renderImmagine } from '../../src/components/immagine.js';
import { leggiContenuti } from '../../scripts/lib/contenuti.js';
import { riferimentiImmagini } from '../../scripts/lib/coerenza.js';

test('altezzaDa: le proporzioni 4:3 e 16:9 danno l\'altezza giusta', () => {
  assert.equal(altezzaDa(640, '4:3'), 480);
  assert.equal(altezzaDa(1200, '16:9'), 675);
});

test('immagine: trova una voce per id e null se non c\'è', () => {
  assert.equal(immagine('img-arco-anatomia').uso, 'grande');
  assert.equal(immagine('img-non-esiste'), null);
});

test('immagineDellaVoce: l\'arco rimanda alla sua miniatura', () => {
  assert.equal(immagineDellaVoce('archi', 'arco-compound'), 'img-arco-compound');
  assert.equal(immagineDellaVoce('archi', 'non-esiste'), null);
});

test('urlImmagine: senza file è un segnaposto, con il file è un indirizzo relativo', () => {
  assert.equal(urlImmagine({ id: 'x' }), null);
  assert.equal(urlImmagine({ id: 'x', file: 'a.svg' }), 'immagini/a.svg');
});

test('renderImmagine: senza file mostra il riquadro con cosa deve mostrare e le proporzioni', () => {
  const html = renderImmagine('img-arco-anatomia');
  assert.match(html, /immagine-segnaposto/);
  assert.match(html, /--rapporto: 1 \/ 1/);
  assert.match(html, /riser/);
  assert.doesNotMatch(html, /<img/);
});

test('renderImmagine: con un id sconosciuto si ferma con un errore chiaro', () => {
  assert.throws(() => renderImmagine('img-non-esiste'), /Immagine sconosciuta/);
});

test('riferimentiImmagini: il catalogo di oggi è coerente', () => {
  assert.deepEqual(riferimentiImmagini(leggiContenuti()), []);
});

test('riferimentiImmagini: scopre un id sconosciuto, un file mancante, un file senza voce e un file senza credito', () => {
  const c = leggiContenuti();
  c.fatti.archi[0].immagine = 'img-non-esiste';
  c.fatti.immagini[0] = { ...c.fatti.immagini[0], file: 'manca.svg' };
  c.fatti.immagini[1] = { ...c.fatti.immagini[1], file: 'senza-credito.svg' };
  const p = riferimentiImmagini(c, ['senza-credito.svg', 'orfano.svg']);
  assert.ok(p.some((m) => m.includes('IMMAGINE NON TROVATA') && m.includes('img-non-esiste')));
  assert.ok(p.some((m) => m.includes('manca.svg') && m.includes('non c\'è')));
  assert.ok(p.some((m) => m.includes('senza-credito.svg') && m.includes('credito')));
  assert.ok(p.some((m) => m.includes('IMMAGINE SENZA VOCE') && m.includes('orfano.svg')));
});

test('riferimentiImmagini: la voce con file e credito, o propria, passa', () => {
  const c = leggiContenuti();
  c.fatti.immagini[0] = { ...c.fatti.immagini[0], file: 'a.svg', propria: true };
  c.fatti.immagini[1] = { ...c.fatti.immagini[1], file: 'b.svg', credito: { autore: 'X', licenza: 'CC BY 4.0', url: 'https://example.org' } };
  assert.deepEqual(riferimentiImmagini(c, ['a.svg', 'b.svg']), []);
});
