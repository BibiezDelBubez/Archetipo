import { renderFlussoPasso } from '../../components/flusso_passi.js';
import { ottieniFlusso } from '../../model/flussi.js';

function flusso(b, ctx) {
  const dati = ottieniFlusso(b.flusso);
  const html = renderFlussoPasso(b.flusso, dati, ctx.stato.flussi[b.flusso]);
  return `<div style="max-width: var(--larghezza-massima-lettura); margin: 0 auto;">${html}</div>`;
}

export const BLOCCHI_FLUSSO = { flusso };
