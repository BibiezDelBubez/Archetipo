import { escapeHTML } from './escape.js';
import { t } from '../model/interfaccia.js';

/**
 * Genera dinamicamente una tabella HTML accessibile dai dati (Regola 3.2 e 3.3)
 * @param {object} opzioni
 * @param {Array<{chiave: string, titolo: string, render?: (val: any, riga: any) => string}>} opzioni.colonne Configurazione colonne
 * @param {Array<object>} opzioni.righe Array di dati da visualizzare
 * @param {string} [opzioni.didascalia] Didascalia (caption) per accessibilità
 * @returns {string} HTML della tabella
 */
export function renderTabella({ colonne, righe, didascalia = '' }) {
  if (!righe || righe.length === 0) {
    return `<div class="avviso avviso-info"><p>${escapeHTML(t('tabella.vuota'))}</p></div>`;
  }

  const captionHtml = didascalia ? `<caption>${escapeHTML(didascalia)}</caption>` : '';

  const thHtml = colonne
    .map((col) => `<th scope="col">${escapeHTML(col.titolo)}</th>`)
    .join('');

  const trHtml = righe
    .map((riga) => {
      const tdList = colonne
        .map((col) => {
          const val = riga[col.chiave];
          const cellContent = col.render ? col.render(val, riga) : escapeHTML(val ?? t('vuoto'));
          return `<td>${cellContent}</td>`;
        })
        .join('');
      return `<tr>${tdList}</tr>`;
    })
    .join('');

  return `
    <div class="tabella-wrapper">
      <table class="tabella">
        ${captionHtml}
        <thead>
          <tr>${thHtml}</tr>
        </thead>
        <tbody>
          ${trHtml}
        </tbody>
      </table>
    </div>
  `;
}
