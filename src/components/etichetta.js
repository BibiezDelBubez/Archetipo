import { escapeHTML } from './escape.js';
import { t } from '../model/interfaccia.js';

const CLASSI_BADGE = {
  ufficiale: 'badge-ufficiale',
  pratica: 'badge-pratica',
  calcolo: 'badge-calcolo',
  informazione: 'badge-pratica',
  'da-verificare': 'badge-da-verificare'
};

/**
 * Badge di attendibilità del dato (regola 6.3). Un tipo sconosciuto si mostra come "da verificare".
 * @param {string} tipo ufficiale | pratica | calcolo | informazione | da-verificare
 */
export function renderBadgeAttendibilita(tipo) {
  const chiave = CLASSI_BADGE[tipo] ? tipo : 'da-verificare';
  return `<span class="badge ${CLASSI_BADGE[chiave]}">${escapeHTML(t(`etichette.${chiave}`))}</span>`;
}

/** L'id della fonte principale di una voce (`fonti: [{id, dove?}]`), o '' se non ne ha. */
export function idFontePrincipale(voce) {
  return voce?.fonti?.[0]?.id ?? '';
}

/**
 * Pulsante "Fonte" che apre i dettagli della fonte.
 * @param {string} fonteId id in contenuti/fatti/fonti.yaml
 * @param {string} [capitolo]
 * @param {string} [etichetta] tipo di attendibilità del dato
 */
export function renderPulsanteFonte(fonteId, capitolo = '', etichetta = '') {
  if (!fonteId) return '';
  const etichettaAttr = etichetta ? ` data-etichetta="${escapeHTML(etichetta)}"` : '';
  const capitoloAttr = capitolo ? ` data-capitolo="${escapeHTML(capitolo)}"` : '';
  const capitoloTesto = capitolo ? t('fonte.capitolo_breve', { capitolo }) : '';
  return `<button type="button" class="btn-fonte" data-fonte-id="${escapeHTML(fonteId)}"${capitoloAttr}${etichettaAttr}>
    <span>${escapeHTML(t('fonte.pulsante') + capitoloTesto)}</span>
  </button>`;
}

/** Il pulsante "Fonte" di una voce: ne legge fonte, capitolo ed etichetta. */
export function renderPulsanteFonteDiVoce(voce) {
  return renderPulsanteFonte(idFontePrincipale(voce), voce?.capitolo, voce?.etichetta);
}

/** Finestra con i dettagli completi di una fonte. */
export function renderModalFonte(fonte, capitolo = '') {
  if (!fonte) return '';
  const capitoloHtml = capitolo
    ? `<p><strong>${escapeHTML(t('modal_fonte.capitolo'))}</strong> ${escapeHTML(capitolo)}</p>`
    : '';
  const urlHtml = fonte.url
    ? `<p><strong>${escapeHTML(t('modal_fonte.esterno'))}</strong> <a href="${escapeHTML(fonte.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(fonte.url)}</a></p>`
    : '';

  return `
    <div class="modal-backdrop" id="modal-fonte-backdrop">
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-fonte-titolo">
        <div class="modal-header">
          <h3 id="modal-fonte-titolo">${escapeHTML(t('modal_fonte.titolo'))}</h3>
          <button type="button" class="modal-close" id="btn-chiudi-modal" aria-label="${escapeHTML(t('modal_fonte.chiudi_aria'))}">✕</button>
        </div>
        <div class="modal-body">
          <h4>${escapeHTML(fonte.titolo)}</h4>
          <p><strong>${escapeHTML(t('modal_fonte.autore'))}</strong> ${escapeHTML(fonte.autore)} (${escapeHTML(fonte.anno || '')})</p>
          <p><strong>${escapeHTML(t('modal_fonte.tipo'))}</strong> ${escapeHTML(fonte.tipo)}</p>
          ${capitoloHtml}
          ${urlHtml}
          <p><strong>${escapeHTML(t('modal_fonte.verificato'))}</strong> ${escapeHTML(fonte.verificato)}</p>
          ${fonte.note ? `<p><em>${escapeHTML(fonte.note)}</em></p>` : ''}
        </div>
      </div>
    </div>
  `;
}
