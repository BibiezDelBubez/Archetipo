import { execSync } from 'node:child_process';

console.log('=== AVVIO CONTROLLI COMPLETI DI ARCHETIPO ===\n');

function runStep(name, cmd) {
  console.log(`--> ${name}...`);
  try {
    const out = execSync(cmd, { stdio: 'inherit' });
    console.log(`[OK] ${name} superato.\n`);
  } catch (err) {
    console.error(`\n[FALLITO] ${name} ha riscontrato errori.`);
    process.exit(1);
  }
}

runStep('1. Controllo Codifica (UTF-8, LF, NFC, caratteri corrotti)', 'node scripts/check-encoding.js');
runStep('2. Controllo Sicurezza (assenza cartella _privato/ in git)', 'node scripts/check-privato.js');
runStep('3. Compilazione dei contenuti (segnaposto, bundle, service worker)', 'node scripts/build-data.js');
runStep('4. Controllo Dati (schemi JSON Schema, ID univoci, fonti, matrice)', 'node scripts/check-data.js');
runStep('5. Controllo Contenuti (pagine, testi dell\'interfaccia, codice senza frasi scritte a mano)', 'node scripts/check-contenuti.js');
runStep('6. Test Automatici (unitari del modello e coerenza dati)', 'node --test tests/unit/*.test.js tests/data/*.test.js');


console.log('=== TUTTI I CONTROLLI SONO STATI SUPERATI CON SUCCESSO! ===');
