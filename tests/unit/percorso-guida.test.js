import test from 'node:test';
import assert from 'node:assert/strict';
import { passiDelPercorso, passoDi, vicini, passiDaLeggerePrima, sezioneDi } from '../../src/model/percorso_guida.js';

const FINTE = [
  { id: 'home', sezione: 'home' },
  { id: 'mappa', sezione: 'percorso' },
  { id: 'sicurezza', sezione: 'percorso', parte: 'prima', senza_numero: true, titolo: 'Sicurezza' },
  { id: 'arco', sezione: 'percorso', parte: 'conoscere', titolo: 'Arco', in_una_riga: 'a' },
  { id: 'freccia', sezione: 'percorso', parte: 'conoscere', titolo: 'Freccia', in_una_riga: 'b', prima: ['arco'] },
  { id: 'misure', sezione: 'percorso', parte: 'misure', titolo: 'Misure', in_una_riga: 'c', prima: ['arco', 'freccia'] },
  { id: 'altro', sezione: 'altro' }
];

test('Percorso: solo le pagine con "parte" sono passi, numerati nell\'ordine del file', () => {
  const passi = passiDelPercorso(FINTE);
  assert.deepEqual(passi.map((p) => p.id), ['sicurezza', 'arco', 'freccia', 'misure']);
  assert.deepEqual(passi.map((p) => p.numero), [null, 1, 2, 3]);
  assert.ok(passi.every((p) => p.totale === 3), 'il totale non conta i passi senza numero');
});

test('Percorso: inserire una pagina rinumera da solo', () => {
  const con = [...FINTE.slice(0, 4), { id: 'nuovo', sezione: 'percorso', parte: 'conoscere', titolo: 'Nuovo', in_una_riga: 'x' }, ...FINTE.slice(4)];
  assert.equal(passoDi('misure', con).numero, 4);
  assert.equal(passoDi('misure', con).totale, 4);
});

test('Percorso: passo precedente e successivo, null agli estremi e per le pagine fuori dal percorso', () => {
  assert.equal(vicini('arco', FINTE).precedente.id, 'sicurezza');
  assert.equal(vicini('arco', FINTE).successivo.id, 'freccia');
  assert.equal(vicini('sicurezza', FINTE).precedente, null);
  assert.equal(vicini('misure', FINTE).successivo, null);
  assert.deepEqual(vicini('home', FINTE), { precedente: null, successivo: null });
});

test('Percorso: "prima ti conviene" elenca solo i passi non ancora letti', () => {
  assert.deepEqual(passiDaLeggerePrima('misure', [], FINTE).map((p) => p.id), ['arco', 'freccia']);
  assert.deepEqual(passiDaLeggerePrima('misure', ['arco'], FINTE).map((p) => p.id), ['freccia']);
  assert.deepEqual(passiDaLeggerePrima('misure', ['arco', 'freccia'], FINTE), []);
  assert.deepEqual(passiDaLeggerePrima('home', [], FINTE), []);
});

test('Percorso: la sezione di una pagina', () => {
  assert.equal(sezioneDi('freccia', FINTE), 'percorso');
  assert.equal(sezioneDi('altro', FINTE), 'altro');
  assert.equal(sezioneDi('non-esiste', FINTE), undefined);
});

test('Percorso vero: i passi seguono l\'ordine del manuale e hanno titolo e riga di presentazione', () => {
  const passi = passiDelPercorso();
  assert.ok(passi.length >= 10);
  assert.equal(passi[0].numero, null, 'il primo è "Prima di toccare l\'arco", senza numero');
  assert.ok(passi.every((p) => p.titolo && p.inUnaRiga));
  const ordine = ['archi', 'freccia', 'che-arco-ho', 'divisioni', 'discipline', 'matrice', 'quiz', 'controllo-arco', 'misure'];
  const posizioni = ordine.map((id) => passi.findIndex((p) => p.id === id));
  assert.deepEqual(posizioni, [...posizioni].sort((a, b) => a - b), 'prima si conosce, poi si sceglie, poi si misura');
});
