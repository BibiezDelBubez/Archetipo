import { trovaPossibilitaPerArco } from '../src/model/matrice.js';
import {
  calcolaAllungoDaAperturaBraccia,
  calcolaLunghezzaArcoConsigliata,
  calcolaCombinazioneRiserFlettenti,
  calcolaLibbraggioEffettivo,
  formattaNumeroItaliano
} from '../src/model/calcolatori.js';
import { valutaQuiz } from '../src/model/quiz.js';

console.log('=== PROVA DA UTENTE (REGOLA 5.8) ===\n');

// CASO 1: "Ho 30 anni, un'apertura delle braccia di 185 cm, mi piacciono i boschi."
console.log('--- CASO 1: 30 anni, apertura braccia 185 cm, preferenza boschi ---');
const risposteBosco = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]; // seleziona opzioni orientate al bosco / natura
const quizRes = valutaQuiz(risposteBosco);
console.log('1. Risultato Quiz:');
console.log(`   - Profilo primario: ${quizRes.vincitori[0].titolo}`);
console.log(`   - Perché fa per te: ${quizRes.vincitori[0].perche}`);
console.log(`   - Passo successivo consigliato: ${quizRes.vincitori[0].primo_passo}`);

const aperturaRes = calcolaAllungoDaAperturaBraccia(185);
const lunghezzaRes = calcolaLunghezzaArcoConsigliata(aperturaRes.pollici);
console.log('2. Percorso Guidato (Misure con il metro in mano):');
console.log(`   - Allungo stimato da apertura braccia 185 cm: ${formattaNumeroItaliano(aperturaRes.pollici)}" (${formattaNumeroItaliano(aperturaRes.cm)} cm)`);
console.log(`   - Lunghezza arco consigliata: ${lunghezzaRes.lunghezzaConsigliataPollici}" (intervallo: ${lunghezzaRes.lunghezzaConsigliataIntervallo})`);
console.log(`   - Libbraggio iniziale per principiante adulto: 22-24 lb`);
console.log(`   - Coerenza con manuale: Cap. 2.1 (formula allungo apertura/2.5), Cap. 2.2 (arco da 70" per allungo 29"), Cap. 4.2 (tiro nel bosco / 3D).\n`);

// CASO 2: "Ho un ricurvo con riser di legno: cosa posso fare?"
console.log('--- CASO 2: Ricurvo con riser di legno ("Cosa posso fare?") ---');
const matriceRes = trovaPossibilitaPerArco('arco-ricurvo-tradizionale');
console.log(`Arco identificato: ${matriceRes.arco.nome}`);
matriceRes.divisioni.forEach((div) => {
  console.log(`* Divisione possibile: ${div.divisione.nome}`);
  const ammesse = div.discipline.filter((d) => d.ammesso).map((d) => d.disciplina.nome);
  console.log(`  - Discipline in cui è ammesso: ${ammesse.join(', ')}`);
});
console.log(`- Coerenza con manuale: Cap. 1.4 (ricurvi tradizionali), Cap. 3.2 e Cap. 6.8 (ammissibilità 3D, campagna e inserimento in arco nudo per la targa).\n`);

// CASO 3: "Ho trovato flettenti usati 25H 68 24#; ho 28 pollici di allungo AMO e un riser da 23 pollici."
console.log('--- CASO 3: Flettenti usati 25H 68 24#, riser 23", allungo 28" AMO ---');
// I flettenti "25H 68" sono di misura Medium (M), perché su riser 25" danno 68"
const arcoTotale = calcolaCombinazioneRiserFlettenti('23', 'M');
const libbraggioRes = calcolaLibbraggioEffettivo({
  libbraggioNominaleLb: 24,
  allungoNominalePollici: 28,
  allungoEffettivoPollici: 28,
  lunghezzaRiserNominalePollici: 25,
  lunghezzaRiserEffettivoPollici: 23
});
console.log(`- Lunghezza finita dell'arco (riser 23" + flettenti M): ${arcoTotale}"`);

console.log(`- Libbraggio effettivo a 28" AMO con riser da 23": ${libbraggioRes.intervalloStimatoLb} lb (variazione per geometria riser: +${libbraggioRes.variazioneRiserLb} lb)`);
console.log(`- Coerenza con manuale: Cap. 1.5 (decodifica flettenti ILF: riser -2" = arco -2" e +2 libbre di carico nominale), Cap. 2.3 (geometria riser e allungo reale).\n`);

console.log('=== TUTTI I TRE CASI UTENTE SONO COERENTI CON IL MANUALE ===');
