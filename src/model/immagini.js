import { fatti } from './dati.js';

/**
 * Le immagini: il catalogo è contenuti/fatti/immagini.yaml, i file stanno in public/immagini/.
 * Una voce senza `file` è un segnaposto (l'app mostra un riquadro al suo posto).
 */

/** Dove il browser trova i file, relativo a index.html (le cartelle di public/ finiscono nella radice del sito). */
const CARTELLA_URL = 'immagini/';

/** La voce del catalogo con quell'id, o null. */
export const immagine = (id) => fatti('immagini').find((i) => i.id === id) ?? null;

/** L'indirizzo del file di un'immagine, o null se è ancora un segnaposto. */
export const urlImmagine = (voce) => (voce.file ? `${CARTELLA_URL}${voce.file}` : null);

/** L'id dell'immagine di una voce di un file di fatti (per esempio di un arco), o null se non ne ha. */
export const immagineDellaVoce = (nomeFatti, idVoce) => fatti(nomeFatti).find((v) => v.id === idVoce)?.immagine ?? null;

/** Altezza in pixel di un'immagine larga `larghezza`, con proporzioni "4:3". */
export function altezzaDa(larghezza, proporzioni) {
  const [l, a] = proporzioni.split(':').map(Number);
  return Math.round((larghezza * a) / l);
}
