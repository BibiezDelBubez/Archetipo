/**
 * Segnaposto nei testi dei contenuti. Tre tipi:
 *
 *   {{misure.compound.massimo_regolamentare_libbre}}   un valore preso dai fatti
 *   {{archi.arco-compound.nome}}                       un campo di una voce, cercata per id
 *   {{conta:archi}}                                    quante voci ha un elenco
 *   {{$allungo}}                                       un valore calcolato quando si mostra la pagina
 *
 * I primi tre si sostituiscono alla compilazione (`npm run build:data`): se un
 * segnaposto non corrisponde a nessun dato, `npm run check` fallisce.
 * Il quarto resta nel testo e lo riempie `riempi()` quando la pagina viene disegnata.
 *
 * Il primo pezzo del percorso è il nome del file di fatti (contenuti/fatti/<nome>.yaml).
 * Se il file ha un ramo `parametri` (come misure.yaml) si parte da lì.
 */
import { formattaNumeroLibero } from './formato.js';

const SEGNAPOSTO = /\{\{\s*([^{}]+?)\s*\}\}/g;

function conta(nome, contenuti) {
  const fatti = contenuti.fatti?.[nome];
  if (Array.isArray(fatti)) return fatti.length;
  const flusso = contenuti.flussi?.[nome];
  const elenco = flusso?.domande ?? flusso?.nodi;
  if (Array.isArray(elenco)) return elenco.length;
  throw new Error(`nessun elenco chiamato "${nome}"`);
}

function leggiValore(percorso, contenuti) {
  const [nome, ...resto] = percorso.split('.');
  let nodo = contenuti.fatti?.[nome];
  if (nodo === undefined) throw new Error(`nessun file di fatti chiamato "${nome}"`);
  if (!Array.isArray(nodo) && nodo.parametri) nodo = nodo.parametri;
  for (const pezzo of resto) {
    nodo = Array.isArray(nodo) ? nodo.find((v) => v.id === pezzo) : nodo?.[pezzo];
    if (nodo === undefined) throw new Error(`"${percorso}": manca "${pezzo}"`);
  }
  if (typeof nodo === 'number') return formattaNumeroLibero(nodo);
  if (typeof nodo === 'string') return nodo;
  throw new Error(`"${percorso}" non è un testo né un numero`);
}

/** Sostituisce i segnaposto dei dati in un testo. `errori` raccoglie quelli che non si risolvono. */
export function risolviTesto(testo, contenuti, errori = []) {
  return testo.replace(SEGNAPOSTO, (intero, corpo) => {
    if (corpo.startsWith('$')) return intero;
    try {
      return corpo.startsWith('conta:') ? String(conta(corpo.slice(6), contenuti)) : leggiValore(corpo, contenuti);
    } catch (e) {
      errori.push({ segnaposto: intero, motivo: e.message });
      return intero;
    }
  });
}

/** Sostituisce i segnaposto in tutte le stringhe di una struttura (copia nuova). */
export function risolviStruttura(nodo, contenuti, errori = [], dove = '') {
  if (typeof nodo === 'string') {
    const locali = [];
    const risolto = risolviTesto(nodo, contenuti, locali);
    for (const e of locali) errori.push({ ...e, dove });
    return risolto;
  }
  if (Array.isArray(nodo)) return nodo.map((v, i) => risolviStruttura(v, contenuti, errori, `${dove}[${i}]`));
  if (nodo && typeof nodo === 'object') {
    return Object.fromEntries(
      Object.entries(nodo).map(([k, v]) => [k, risolviStruttura(v, contenuti, errori, dove ? `${dove}.${k}` : k)])
    );
  }
  return nodo;
}

/** Riempie i segnaposto {{$nome}} con i valori calcolati. Se un valore manca lascia il segnaposto, così si vede. */
export function riempi(testo, valori = {}) {
  return String(testo).replace(/\{\{\s*\$([\w]+)\s*\}\}/g, (intero, nome) => (nome in valori ? String(valori[nome]) : intero));
}

/** I nomi dei segnaposto {{$nome}} presenti in un testo (per i controlli). */
export function nomiRuntime(testo) {
  return [...String(testo).matchAll(/\{\{\s*\$([\w]+)\s*\}\}/g)].map((m) => m[1]);
}
