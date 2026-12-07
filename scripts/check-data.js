import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { leggiContenuti } from './lib/contenuti.js';
import { idDuplicati, fontiNonCoerenti, matriceIncompleta, riferimentiArchi, riferimentiImmagini, dateVecchie } from './lib/coerenza.js';

/**
 * Controllo dei contenuti strutturati: schemi e coerenza (scripts/lib/coerenza.js).
 * I testi e le pagine si controllano in scripts/check-contenuti.js.
 */
const SCHEMI = join(process.cwd(), 'schemas');
const ajv = new Ajv({ allErrors: true, allowUnionTypes: true });
addFormats(ajv);
ajv.addSchema(JSON.parse(readFileSync(join(SCHEMI, 'comune.schema.json'), 'utf-8')));

const contenuti = leggiContenuti();
let errori = 0;
const errore = (messaggio) => {
  console.error(messaggio);
  errori++;
};

/** Quale schema vale per un file; i file senza schema proprio usano quello generico delle voci. */
function schemaDi(sezione, nome) {
  const proprio = (n) => join(SCHEMI, `${n}.schema.json`);
  const candidati = { fatti: [nome, 'voce'], flussi: [nome === 'quiz' ? 'quiz' : 'flusso-decisionale'], }[sezione];
  for (const c of candidati) {
    try {
      return JSON.parse(readFileSync(proprio(c), 'utf-8'));
    } catch {
      // prova il successivo
    }
  }
  return null;
}

// 1. Ogni file contro il suo schema
function valida(sezione, nome, dati, schema) {
  const controllo = ajv.compile(schema);
  if (controllo(dati)) return console.log(`Schema OK: ${sezione}/${nome}`);
  errore(`FALLITA validazione schema per ${sezione}/${nome}:`);
  for (const e of controllo.errors) console.error(` - percorso ${e.instancePath || '/'}: ${e.message}`);
}
for (const sezione of ['fatti', 'flussi']) {
  for (const [nome, dati] of Object.entries(contenuti[sezione])) {
    const schema = schemaDi(sezione, nome);
    if (schema) valida(sezione, nome, dati, schema);
    else errore(`Nessuno schema per ${sezione}/${nome}`);
  }
}
valida('.', 'pagine', contenuti.pagine, JSON.parse(readFileSync(join(SCHEMI, 'pagine.schema.json'), 'utf-8')));

// 2. Coerenza tra i contenuti: id univoci, fonti, matrice completa, riferimenti tra file
for (const controllo of [idDuplicati, fontiNonCoerenti, matriceIncompleta, riferimentiArchi, riferimentiImmagini]) {
  for (const problema of controllo(contenuti)) errore(problema);
}

// 3. Dati non verificati da più di 12 mesi (solo avviso)
for (const avviso of dateVecchie(contenuti)) console.warn(avviso);

if (errori > 0) {
  console.error(`\nControllo dati FALLITO con ${errori} errore/i.`);
  process.exit(1);
}
console.log('Tutti i controlli sui dati (schemi, ID univoci, coerenza fonti, matrice) sono SUPERATI con successo.');
