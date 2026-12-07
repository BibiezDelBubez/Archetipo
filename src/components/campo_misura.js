import { escapeHTML } from './escape.js';

/**
 * Renderizza un campo input numerico con unità di misura e testo di aiuto (Regola 3.3 e 5.6)
 * @param {object} opzioni
 * @param {string} opzioni.id ID univoco del campo
 * @param {string} opzioni.etichetta Etichetta descrittiva
 * @param {string} opzioni.unita Simbolo dell'unità di misura (es. cm, ", lb, gr)
 * @param {string|number} [opzioni.valore=''] Valore iniziale
 * @param {string} [opzioni.aiuto=''] Testo di spiegazione o range consigliato
 * @param {string} [opzioni.errore=''] Eventuale messaggio di errore
 * @param {string} [opzioni.placeholder=''] Testo segnaposto
 * @returns {string} HTML del campo
 */
export function renderCampoMisura({
  id,
  etichetta,
  unita,
  valore = '',
  aiuto = '',
  errore = '',
  placeholder = ''
}) {
  const erroreHtml = errore ? `<span class="campo-errore" id="${escapeHTML(id)}-errore">${escapeHTML(errore)}</span>` : '';
  const aiutoHtml = aiuto ? `<span class="campo-aiuto">${escapeHTML(aiuto)}</span>` : '';

  return `
    <div class="campo-misura" id="wrap-${escapeHTML(id)}">
      <label class="campo-etichetta" for="${escapeHTML(id)}">${escapeHTML(etichetta)}</label>
      <div class="campo-gruppo-input">
        <input
          type="text"
          inputmode="decimal"
          id="${escapeHTML(id)}"
          name="${escapeHTML(id)}"
          class="campo-input"
          value="${escapeHTML(valore)}"
          placeholder="${escapeHTML(placeholder)}"
          aria-describedby="${escapeHTML(id)}-errore"
        />
        <span class="campo-unita">${escapeHTML(unita)}</span>
      </div>
      ${erroreHtml}
      ${aiutoHtml}
    </div>
  `;
}
