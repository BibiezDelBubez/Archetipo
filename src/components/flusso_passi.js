import { escapeHTML } from './escape.js';
import { renderBadgeAttendibilita, renderPulsanteFonteDiVoce } from './etichetta.js';
import { renderImmagine } from './immagine.js';
import { immagineDellaVoce } from '../model/immagini.js';
import { t } from '../model/interfaccia.js';

/**
 * Un passo di un flusso decisionale (regola 3.4 di AGENTS.md): una domanda con le sue opzioni,
 * oppure, a fine percorso, l'esito scelto.
 * @param {string} nomeFlusso nome del file in contenuti/flussi/
 * @param {object} flusso il flusso (nodi, etichetta, fonti…)
 * @param {{nodoId: string, storico: string[], esito: object|null}} stato vedi model/flussi.js
 */
export function renderFlussoPasso(nomeFlusso, flusso, stato) {
  const nodo = flusso.nodi.find((n) => n.id === stato.nodoId);
  if (!nodo) return `<div class="avviso avviso-sicurezza"><p>${escapeHTML(t('flusso.non_trovato'))}</p></div>`;
  const nome = escapeHTML(nomeFlusso);

  const indietro = stato.storico.length
    ? `<button type="button" class="btn btn-secondario btn-sm btn-flusso-indietro" data-flusso="${nome}">${escapeHTML(t('flusso.indietro'))}</button>`
    : '';

  if (stato.esito) {
    const e = stato.esito;
    const fonte = renderPulsanteFonteDiVoce(flusso);
    const immagineId = e.arco_id ? immagineDellaVoce('archi', e.arco_id) : null;
    return `
      <div class="flusso-box flusso-risultato" data-nodo-id="${escapeHTML(nodo.id)}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="flusso-passo-numero">${escapeHTML(t('flusso.risultato'))}</span>
          ${flusso.etichetta ? renderBadgeAttendibilita(flusso.etichetta) : ''}
        </div>
        <h3 class="flusso-domanda">${escapeHTML(e.tipo || t('flusso.conclusione'))}</h3>
        ${immagineId ? renderImmagine(immagineId) : ''}
        ${e.consiglio ? `<div class="scheda-riga-rapida"><strong>${escapeHTML(t('flusso.consiglio'))}</strong> ${escapeHTML(e.consiglio)}</div>` : ''}
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:var(--spazio-4);">
          ${indietro}
          <div>${fonte}</div>
          <button type="button" class="btn btn-primario btn-sm btn-flusso-ricomincia" data-flusso="${nome}">${escapeHTML(t('flusso.ricomincia'))}</button>
        </div>
      </div>`;
  }

  const opzioni = nodo.opzioni
    .map(
      (opz, i) => `
        <button type="button" class="flusso-btn-opzione btn-scelta-flusso" data-flusso="${nome}" data-indice-opzione="${i}">
          <span class="flusso-btn-testo">${escapeHTML(opz.testo)}</span>
          ${opz.descrizione ? `<span class="flusso-btn-desc">${escapeHTML(opz.descrizione)}</span>` : ''}
        </button>`
    )
    .join('');

  return `
    <div class="flusso-box" data-nodo-id="${escapeHTML(nodo.id)}">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="flusso-passo-numero">${escapeHTML(t('flusso.passo', { numero: stato.storico.length + 1 }))}</span>
        ${indietro}
      </div>
      <h3 class="flusso-domanda">${escapeHTML(nodo.domanda)}</h3>
      ${nodo.dettagli ? `<p class="scheda-sottotitolo">${escapeHTML(nodo.dettagli)}</p>` : ''}
      <div class="flusso-opzioni">${opzioni}</div>
    </div>`;
}
