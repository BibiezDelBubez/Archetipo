import { escapeHTML } from '../../components/escape.js';
import { markdownSenzaLink } from '../../components/markdown.js';
import { t } from '../../model/interfaccia.js';
import { passiDelPercorso } from '../../model/percorso_guida.js';

/** Blocchi di navigazione: la mappa del percorso, con i passi raggruppati per parte. */

function mappaPercorso(_b, ctx) {
  const lette = ctx.lette ?? [];
  const passi = passiDelPercorso();
  const parti = [...new Set(passi.map((p) => p.parte))];
  const voce = (p) => `
    <li>
      <a href="#${escapeHTML(p.id)}" class="mappa-voce">
        <span class="mappa-numero">${p.numero ? escapeHTML(t('percorso.mappa.numero', { numero: p.numero })) : ''}</span>
        <span class="mappa-testo">
          <strong>${escapeHTML(p.titolo)}</strong>
          <span>${markdownSenzaLink(p.inUnaRiga)}</span>
        </span>
        ${lette.includes(p.id) ? `<span class="mappa-letto" title="${escapeHTML(t('percorso.mappa.letto_aria'))}">${escapeHTML(t('percorso.mappa.letto'))}</span>` : ''}
      </a>
    </li>`;
  return parti
    .map(
      (parte) => `
        <section class="mappa-parte">
          <h2>${escapeHTML(t(`percorso.parti.${parte}`))}</h2>
          <ol class="mappa-lista">${passi.filter((p) => p.parte === parte).map(voce).join('')}</ol>
        </section>`
    )
    .join('');
}

export const BLOCCHI_NAVIGAZIONE = { 'mappa-percorso': mappaPercorso };
