import { datiBundle } from './dati_bundle.js';

/**
 * Accesso unico ai contenuti compilati (K2: una funzione sola, non una per ogni file).
 * I contenuti stanno in contenuti/ e arrivano qui già con i segnaposto sostituiti.
 */
function prendi(sezione, nome) {
  const valore = datiBundle[sezione]?.[nome];
  if (valore === undefined) throw new Error(`Contenuto mancante: ${sezione}/${nome}`);
  return valore;
}

/** Un file di contenuti/fatti/: elenco di voci (o albero di parametri, come misure). */
export const fatti = (nome) => prendi('fatti', nome);
/** Un file di contenuti/flussi/: diagramma a nodi o quiz. */
export const flusso = (nome) => prendi('flussi', nome);
/** Un file di contenuti/testi/: testo Markdown (stringa) o testi strutturati (oggetto). */
export const testo = (nome) => prendi('testi', nome);

export const pagine = () => datiBundle.pagine;
export const interfaccia = () => datiBundle.interfaccia;
export const versioneContenuti = () => datiBundle.versione.versione;
export const improntaContenuti = () => datiBundle.impronta;
export const tuttiIFlussi = () => datiBundle.flussi;
