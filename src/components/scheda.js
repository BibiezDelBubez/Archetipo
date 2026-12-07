import { escapeHTML } from './escape.js';
import { renderBadgeAttendibilita, renderPulsanteFonteDiVoce } from './etichetta.js';
import { renderImmagine } from './immagine.js';
import { t } from '../model/interfaccia.js';

/**
 * Scheda standard riusabile (regole 3.3 e 6.6).
 * @param {object} opzioni
 * @param {string} opzioni.titolo
 * @param {string} [opzioni.titoloEn] nome in inglese, tra parentesi
 * @param {string} [opzioni.inUnaRiga] sintesi essenziale
 * @param {Array<{etichetta: string, valore: string}>} [opzioni.dettagli] righe etichetta/valore (quelle senza valore si saltano)
 * @param {object} [opzioni.voce] la voce dei dati: ne legge etichetta di attendibilità, fonte e capitolo
 * @param {string|null} [opzioni.immagineId] id di un'immagine del catalogo, mostrata in alto come miniatura
 */
export function renderScheda({ titolo, titoloEn = '', inUnaRiga = '', dettagli = [], voce = null, immagineId = null }) {
  const sottotitoloHtml = titoloEn ? `<div class="scheda-sottotitolo">(${escapeHTML(titoloEn)})</div>` : '';
  const badgeHtml = voce?.etichetta ? renderBadgeAttendibilita(voce.etichetta) : '';
  const fonteHtml = voce ? renderPulsanteFonteDiVoce(voce) : '';

  const rigaRapidaHtml = inUnaRiga
    ? `<div class="scheda-riga-rapida"><strong>${escapeHTML(t('scheda.in_una_riga'))}</strong> ${escapeHTML(inUnaRiga)}</div>`
    : '';

  const dettagliHtml = dettagli
    .filter((d) => d && d.valore)
    .map(
      (d) => `
        <div class="scheda-dettaglio-item">
          <span class="scheda-etichetta">${escapeHTML(d.etichetta)}</span>
          <span class="scheda-valore">${escapeHTML(d.valore)}</span>
        </div>
      `
    )
    .join('');

  // Chiusa mostra nome, "In una riga" ed etichetta; toccandola si apre con i dettagli e la fonte.
  const corpoAperto = dettagliHtml || fonteHtml;
  const testata = `
      ${immagineId ? renderImmagine(immagineId) : ''}
      <header class="scheda-intestazione">
        <div>
          <h3 class="scheda-titolo">${escapeHTML(titolo)}</h3>
          ${sottotitoloHtml}
        </div>
        <div>
          ${badgeHtml}
        </div>
      </header>

      ${rigaRapidaHtml}`;
  const corpo = `
      <div class="scheda-corpo">
        ${dettagliHtml}
      </div>

      <footer style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; padding-top:var(--spazio-2);">
        <div>${fonteHtml}</div>
        <div></div>
      </footer>`;
  if (!corpoAperto) return `<article class="scheda">${testata}</article>`;
  return `
    <details class="scheda scheda-apribile">
      <summary class="scheda-sommario">${testata}</summary>
      ${corpo}
    </details>
  `;
}
