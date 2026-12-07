import { renderImmagine } from '../../components/immagine.js';

/** Blocco `immagine`: una figura del catalogo (contenuti/fatti/immagini.yaml), per id. */
export const BLOCCHI_IMMAGINE = { immagine: (b) => renderImmagine(b.id) };
