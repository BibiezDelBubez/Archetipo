import { escapeHTML } from './escape.js';
import { t, datoInterfaccia } from '../model/interfaccia.js';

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

/** L'avviso in una sola riga: il titolo (e il testo, se l'avviso ha `riga: con-testo`) e un collegamento al testo intero. */
function renderAvvisoInRiga(nome) {
  const { classe, icona } = TIPI[t(`avvisi.${nome}.tipo`)] ?? TIPI.info;
  const conTesto = datoInterfaccia(`avvisi.${nome}.riga`) === 'con-testo';
  const link = datoInterfaccia(`avvisi.${nome}.link`);
  return `
    <div class="avviso avviso-riga ${classe}" role="note">
      <span class="avviso-icona" aria-hidden="true">${icona}</span>
      <p><strong>${escapeHTML(t(`avvisi.${nome}.titolo`))}</strong>${conTesto ? ` ${escapeHTML(t(`avvisi.${nome}.testo`))}` : ''}
        ${link ? `<a href="#${escapeHTML(link.pagina)}">${escapeHTML(link.testo)}</a>` : ''}</p>
    </div>
  `;
}

/**
 * Un avviso di contenuti/interfaccia.yaml (sezione `avvisi`), per nome: istruttore, tiro_a_vuoto, regole_urgenti.
 * Con `variante: riga` diventa una riga sola, con il collegamento al testo intero.
 */
export function renderAvvisoDaNome(nome, variante = '') {
  if (variante === 'riga') return renderAvvisoInRiga(nome);
  return renderAvviso(t(`avvisi.${nome}.titolo`), t(`avvisi.${nome}.testo`), t(`avvisi.${nome}.tipo`));
}
