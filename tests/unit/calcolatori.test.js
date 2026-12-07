import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizzaNumero,
  formattaNumero,
  stimaAllungo,
  allungoFitartoAdAmo,
  allungoAmoAFitarco,
  lunghezzaArcoConsigliata,
  lunghezzaRiserEFlettenti,
  libbraggioVero,
  compoundHoldingWeight,
  compoundPesoCorrettoSpine,
  spineLegno,
  calcolaFOC,
  polliciACentimetri,
  centimetriAPollici,
  libbreAChilogrammi,
  chilogrammiALibbre,
  graniAGrammi,
  grammiAGrani
} from '../../src/model/calcolatori.js';

test('Normalizzazione input con virgola o punto', () => {
  assert.equal(normalizzaNumero('26,5'), 26.5);
  assert.equal(normalizzaNumero('26.5'), 26.5);
  assert.equal(normalizzaNumero(28), 28);
  assert.throws(() => normalizzaNumero(''), /Campo vuoto/);
  assert.throws(() => normalizzaNumero('testo'), /Valore non valido/);
});

test('Formattazione italiana numeri decimali con virgola', () => {
  assert.equal(formattaNumero(26.5), '26,5');
  assert.equal(formattaNumero(28.0), '28,0');
});

// TABELLA VALORI ATTESI REGOLA 5.2 DI AGENTS.MD
test('Regola 5.2 - Allungo AMO da FITArco (26,25" FITArco -> 28" AMO)', () => {
  const risultato = allungoFitartoAdAmo('26,25');
  assert.equal(risultato, 28);
});

test('Regola 5.2 - Stima allungo (apertura 178 cm -> circa 28")', () => {
  const stima = stimaAllungo(178);
  assert.equal(stima.polliciIntero, 28);
  assert.equal(stima.testo, 'circa 28"');
});

test('Regola 5.2 - Lunghezza arco (allungo AMO 28" -> 68")', () => {
  const res = lunghezzaArcoConsigliata(28);
  assert.equal(res.consigliata, '68"');
  assert.equal(res.formulaBasePollici, 68);
});

test('Regola 5.2 - Riser + flettenti (25" + M -> 68"; 23" + L -> 68"; 27" + M -> 70")', () => {
  assert.equal(lunghezzaRiserEFlettenti(25, 'M'), 68);
  assert.equal(lunghezzaRiserEFlettenti(23, 'L'), 68);
  assert.equal(lunghezzaRiserEFlettenti(27, 'M'), 70);
});

test('Regola 5.2 - Libbraggio vero arco 26# @28" ad allungo 27" -> 23-24 lb', () => {
  const res = libbraggioVero(26, 27, 25);
  assert.equal(res.min, 23);
  assert.equal(res.max, 24);
  assert.equal(res.intervallo, '23-24 lb');
});

test('Regola 5.2 - Libbraggio vero flettenti 24# @28" ad allungo 30" -> 28-30 lb', () => {
  const res = libbraggioVero(24, 30, 25);
  assert.equal(res.min, 28);
  assert.equal(res.max, 30);
  assert.equal(res.intervallo, '28-30 lb');
});

test('Regola 5.2 - Peso di tenuta compound (70 lb picco, let-off 80% -> 14 lb)', () => {
  const holding = compoundHoldingWeight(70, 80);
  assert.equal(holding, 14);
});

test('Regola 5.2 - Peso corretto compound (50 lb picco, punta 125 grani -> 53 lb)', () => {
  const corretto = compoundPesoCorrettoSpine(50, 125);
  assert.equal(corretto, 53);
});

test('Regola 5.2 - Spine del legno (longbow moderno, 40 lb, freccia 29", punta 125 grani -> 50-55#)', () => {
  const res = spineLegno(40, 29, 125, 'longbow_moderno');
  assert.equal(res.intervalloCommerciale, '50-55#');
});

test('Regola 5.2 - Spine del legno (ricurvo tradizionale, 35 lb, freccia 28", punta 125 grani -> 45-50#)', () => {
  const res = spineLegno(35, 28, 125, 'ricurvo_tradizionale');
  assert.equal(res.intervalloCommerciale, '45-50#');
});

test('Casi limite e input errati calcolatori', () => {
  // Apertura braccia fuori scala
  assert.throws(() => stimaAllungo(50), /Apertura braccia fuori scala/);
  assert.throws(() => stimaAllungo(300), /Apertura braccia fuori scala/);

  // Allungo fuori scala
  assert.throws(() => allungoFitartoAdAmo(10), /Allungo fuori intervallo/);
  assert.throws(() => allungoFitartoAdAmo(50), /Allungo fuori intervallo/);

  // Libbraggio fuori scala
  assert.throws(() => libbraggioVero(2, 28), /Libbraggio scritto non valido/);
  assert.throws(() => libbraggioVero(120, 28), /Libbraggio scritto non valido/);

  // Taglia flettente non valida
  assert.throws(() => lunghezzaRiserEFlettenti(25, 'XL'), /Taglia flettenti non valida/);
  assert.throws(() => lunghezzaRiserEFlettenti(19, 'M'), /Misura riser non supportata/);
});

test('Formula FOC e conversioni unità', () => {
  const foc = calcolaFOC(30, 18);
  assert.equal(foc, 10);

  assert.equal(polliciACentimetri(1), 2.54);
  assert.equal(centimetriAPollici(2.54), 1);
  assert.equal(libbreAChilogrammi(10), 4.54);
  assert.equal(graniAGrammi(100), 6.48);
});
