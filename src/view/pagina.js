import { pagine } from '../model/dati.js';
import { BLOCCHI_STATICI } from './blocchi/statici.js';
import { BLOCCHI_DA_FATTI } from './blocchi/da_fatti.js';
import { BLOCCHI_MATRICE } from './blocchi/matrice.js';
import { BLOCCHI_QUIZ } from './blocchi/quiz.js';
import { BLOCCHI_PERCORSO } from './blocchi/percorso.js';
import { BLOCCHI_QUADERNO } from './blocchi/quaderno.js';
import { BLOCCHI_CALCOLATORI } from './blocchi/calcolatori.js';
import { BLOCCHI_FLUSSO } from './blocchi/flusso.js';

/** Tutti i tipi di blocco che una pagina può usare (contenuti/pagine.yaml). */
export const BLOCCHI = {
  ...BLOCCHI_STATICI,
  ...BLOCCHI_DA_FATTI,
  ...BLOCCHI_MATRICE,
  ...BLOCCHI_QUIZ,
  ...BLOCCHI_PERCORSO,
  ...BLOCCHI_QUADERNO,
  ...BLOCCHI_CALCOLATORI,
  ...BLOCCHI_FLUSSO
};

export const idPagine = () => pagine().map((p) => p.id);

/**
 * L'HTML di una pagina: i suoi blocchi, nell'ordine di pagine.yaml.
 * @param {string} id
 * @param {object} ctx stato (matrice, quiz, percorso, flussi, calcolatori), profilo e messaggio del quaderno
 */
export function renderPagina(id, ctx) {
  const pagina = pagine().find((p) => p.id === id) ?? pagine()[0];
  const html = pagina.blocchi
    .map((blocco) => {
      const disegna = BLOCCHI[blocco.tipo];
      if (!disegna) throw new Error(`Tipo di blocco sconosciuto "${blocco.tipo}" nella pagina "${pagina.id}"`);
      return disegna(blocco, ctx);
    })
    .join('\n');
  return `<section class="pagina-${pagina.id}">${html}</section>`;
}
