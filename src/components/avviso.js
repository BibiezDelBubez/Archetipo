import { escapeHTML } from './escape.js';
import { t } from '../model/interfaccia.js';

const TIPI = {
  sicurezza: { classe: 'avviso-sicurezza', icona: '⚠️' },
  avviso: { classe: '', icona: '🧭' },
  info: { classe: 'avviso-info', icona: 'ℹ️' }
};

/**
 * Blocco avviso (regola 3.3).
 * @param {string} titolo
 * @param {string} testo
 * @param {'info'|'avviso'|'sicurezza'} [tipo='info']
 */
export function renderAvviso(titolo, testo, tipo = 'info') {
  const { classe, icona } = TIPI[tipo] ?? TIPI.info;
  return `
    <div class="avviso ${classe}" role="alert">
      <span class="avviso-icona" aria-hidden="true">${icona}</span>
      <div class="avviso-contenuto">
        <strong>${escapeHTML(titolo)}</strong>
        <p>${escapeHTML(testo)}</p>
      </div>
    </div>
  `;
}

/** Un avviso di contenuti/interfaccia.yaml (sezione `avvisi`), per nome: istruttore, tiro_a_vuoto. */
export function renderAvvisoDaNome(nome) {
  return renderAvviso(t(`avvisi.${nome}.titolo`), t(`avvisi.${nome}.testo`), t(`avvisi.${nome}.tipo`));
}
