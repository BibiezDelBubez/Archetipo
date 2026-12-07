import { escapeHTML } from '../components/escape.js';
import { pagine } from '../model/dati.js';
import { BLOCCHI_STATICI } from './blocchi/statici.js';
import { BLOCCHI_DA_FATTI } from './blocchi/da_fatti.js';
import { BLOCCHI_MATRICE } from './blocchi/matrice.js';
import { BLOCCHI_QUIZ } from './blocchi/quiz.js';
import { BLOCCHI_PERCORSO } from './blocchi/percorso.js';
import { BLOCCHI_QUADERNO } from './blocchi/quaderno.js';
import { BLOCCHI_CALCOLATORI } from './blocchi/calcolatori.js';
import { BLOCCHI_FLUSSO } from './blocchi/flusso.js';
import { BLOCCHI_NAVIGAZIONE } from './blocchi/navigazione.js';
import { BLOCCHI_IMMAGINE } from './blocchi/immagine.js';
import { renderTestata, renderStriscia, renderPiede } from './cornice.js';

/** Un blocco che ne contiene altri, chiuso finché non si tocca il titolo: serve per le parti avanzate di una pagina. */
function approfondisci(b, ctx) {
  return `
    <details class="approfondisci">
      <summary>${escapeHTML(b.titolo)}</summary>
      ${renderBlocchi(b.blocchi, ctx, 'approfondisci')}
    </details>`;
}

/** Tutti i tipi di blocco che una pagina può usare (contenuti/pagine.yaml). */
export const BLOCCHI = {
  ...BLOCCHI_STATICI,
  ...BLOCCHI_DA_FATTI,
  ...BLOCCHI_MATRICE,
  ...BLOCCHI_QUIZ,
  ...BLOCCHI_PERCORSO,
  ...BLOCCHI_QUADERNO,
  ...BLOCCHI_CALCOLATORI,
  ...BLOCCHI_FLUSSO,
  ...BLOCCHI_NAVIGAZIONE,
  ...BLOCCHI_IMMAGINE,
  approfondisci
};

export const idPagine = () => pagine().map((p) => p.id);

/** L'HTML di un elenco di blocchi, nell'ordine dato. `dove` serve solo al messaggio d'errore. */
function renderBlocchi(blocchi, ctx, dove) {
  return blocchi
    .map((blocco) => {
      const disegna = BLOCCHI[blocco.tipo];
      if (!disegna) throw new Error(`Tipo di blocco sconosciuto "${blocco.tipo}" nella pagina "${dove}"`);
      return disegna(blocco, ctx);
    })
    .join('\n');
}

/**
 * L'HTML di una pagina: i suoi blocchi, nell'ordine di pagine.yaml. I passi del percorso (pagine con `parte`)
 * ricevono in più la cornice: testata in alto, striscia "prima ti conviene…", passo precedente e successivo in fondo.
 * @param {string} id
 * @param {object} ctx stato (matrice, quiz, percorso, flussi, calcolatori), profilo, messaggio del quaderno, pagine lette
 */
export function renderPagina(id, ctx) {
  const pagina = pagine().find((p) => p.id === id) ?? pagine()[0];
  const passo = Boolean(pagina.parte);
  const corpo = renderBlocchi(pagina.blocchi, ctx, pagina.id);
  const html = passo
    ? [renderTestata(pagina), renderStriscia(pagina, ctx.lette ?? []), corpo, renderPiede(pagina)].join('\n')
    : corpo;
  return `<section class="pagina-${pagina.id}">${html}</section>`;
}
