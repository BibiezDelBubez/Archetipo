/**
 * Compila i contenuti: legge contenuti/, risolve i segnaposto e scrive i file generati
 * (non si modificano a mano e non vanno su git):
 *   - src/model/dati_bundle.js   tutti i contenuti in un modulo solo
 *   - public/sw.js               il service worker, con il nome della cache legato all'impronta
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { leggiContenuti, CARTELLA_IMMAGINI } from './lib/contenuti.js';
import { risolviStruttura } from '../src/model/segnaposto.js';

const RADICE = process.cwd();
const BUNDLE = join(RADICE, 'src', 'model', 'dati_bundle.js');
const MODELLO_SW = join(RADICE, 'scripts', 'modelli', 'sw.js');
const SW = join(RADICE, 'public', 'sw.js');

/** File che entrano nell'impronta: tutto quello che cambia cosa vede l'utente. */
function fileDellImpronta() {
  const risultato = [];
  const visita = (dir) => {
    for (const voce of readdirSync(dir).sort()) {
      const intero = join(dir, voce);
      if (statSync(intero).isDirectory()) visita(intero);
      else if (intero !== BUNDLE) risultato.push(intero);
    }
  };
  for (const cartella of ['contenuti', 'src', CARTELLA_IMMAGINI]) visita(join(RADICE, cartella));
  risultato.push(join(RADICE, 'index.html'), join(RADICE, 'public', 'manifest.webmanifest'), MODELLO_SW);
  return risultato;
}

export function calcolaImpronta() {
  const hash = createHash('sha1');
  for (const file of fileDellImpronta()) {
    hash.update(relative(RADICE, file).replace(/\\/g, '/'));
    hash.update(readFileSync(file));
  }
  return hash.digest('hex').slice(0, 10);
}

const grezzi = leggiContenuti(RADICE);
const errori = [];
const contenuti = risolviStruttura(grezzi, grezzi, errori);
if (errori.length > 0) {
  for (const e of errori) console.error(`SEGNAPOSTO NON RISOLTO ${e.segnaposto} in ${e.dove}: ${e.motivo}`);
  process.exit(1);
}

const impronta = calcolaImpronta();
const bundle = { ...contenuti, impronta };

const js = `// GENERATO DA scripts/build-data.js - NON MODIFICARE A MANO, NON SALVARE SU GIT
// Fonte unica: cartella contenuti/

export const datiBundle = ${JSON.stringify(bundle, null, 2)};

export default datiBundle;
`;
writeFileSync(BUNDLE, js.normalize('NFC').replace(/\r\n/g, '\n'), 'utf-8');
const SEGNAPOSTO_IMPRONTA = '__IMPRONTA__';
const SEGNAPOSTO_IMMAGINI = '"__IMMAGINI__"';
// Le immagini che hanno già il file vanno nella cache, così si vedono anche senza rete
const immaginiDaTenere = contenuti.fatti.immagini.filter((i) => i.file).map((i) => `./immagini/${i.file}`);
const serviceWorker = readFileSync(MODELLO_SW, 'utf-8')
  .replaceAll(SEGNAPOSTO_IMPRONTA, impronta)
  .replace(SEGNAPOSTO_IMMAGINI, JSON.stringify(immaginiDaTenere));
if (serviceWorker.includes(SEGNAPOSTO_IMPRONTA)) throw new Error('Il service worker contiene ancora il segnaposto dell\'impronta');
writeFileSync(SW, serviceWorker, 'utf-8');
console.log(`Contenuti compilati (impronta ${impronta}): ${BUNDLE}`);
