import { escapeHTML } from '../components/escape.js';
import { markdownInline } from '../components/markdown.js';
import { t } from '../model/interfaccia.js';
import { passoDi, vicini, passiDaLeggerePrima, paginaDellaSezione } from '../model/percorso_guida.js';

/**
 * La cornice dei passi del percorso: la testata (dove sono, in una riga), la striscia "prima ti conviene…"
 * e il piede con passo precedente e successivo. Ogni pagina con `parte` in pagine.yaml la riceve uguale:
 * i testi sono i suoi campi (`titolo`, `in_una_riga`, `non_qui`) e quelli di interfaccia.yaml (`percorso.*`).
 */

/** "Passo 3 · Che arco ho io?", o solo il titolo per i passi senza numero. */
export function etichettaPasso(passo) {
  return passo.numero
    ? t('percorso.striscia.voce', { numero: passo.numero, titolo: passo.titolo })
    : t('percorso.striscia.voce_senza_numero', { titolo: passo.titolo });
}

export function renderTestata(pagina) {
  const passo = passoDi(pagina.id);
  if (!passo) return '';
  const parte = t(`percorso.parti.${passo.parte}`);
  const posizione = passo.numero ? t('percorso.testata.passo', { numero: passo.numero, totale: passo.totale, parte }) : parte;
  const nonQui = pagina.non_qui
    ? `<p class="testata-non-qui"><strong>${escapeHTML(t('percorso.testata.non_qui'))}</strong> ${markdownInline(pagina.non_qui)}</p>`
    : '';
  return `
    <header class="testata-passo">
      <p class="testata-posizione">${escapeHTML(posizione)}</p>
      <h1>${escapeHTML(pagina.titolo)}</h1>
      <p class="testata-una-riga"><strong>${escapeHTML(t('percorso.testata.in_una_riga'))}</strong> ${markdownInline(pagina.in_una_riga)}</p>
      ${nonQui}
    </header>`;
}

export function renderStriscia(pagina, lette) {
  const mancanti = passiDaLeggerePrima(pagina.id, lette);
  if (!mancanti.length) return '';
  const link = (p) => `<a href="#${escapeHTML(p.id)}">${escapeHTML(etichettaPasso(p))}</a>`;
  return `
    <aside class="striscia-prima" role="note">
      <p>${escapeHTML(t('percorso.striscia.testo'))}</p>
      <ul>${mancanti.map((p) => `<li>${link(p)}</li>`).join('')}</ul>
      <button type="button" class="btn btn-secondario btn-sm btn-ho-le-basi" data-pagina="${escapeHTML(pagina.id)}">${escapeHTML(t('percorso.striscia.ho_le_basi'))}</button>
    </aside>`;
}

export function renderPiede(pagina) {
  const { precedente, successivo } = vicini(pagina.id);
  if (!precedente && !successivo) return '';
  const voce = (passo, chiave, classe) =>
    passo
      ? `<a href="#${escapeHTML(passo.id)}" class="btn ${classe}">
           <span class="piede-passo-etichetta">${escapeHTML(t(`percorso.piede.etichetta_${chiave}`))}</span>
           <span>${escapeHTML(t(`percorso.piede.${chiave}`, { titolo: passo.titolo }))}</span>
         </a>`
      : '<span></span>';
  const alla = successivo ? '' : `<a href="#${escapeHTML(paginaDellaSezione('percorso'))}" class="piede-passo-mappa">${escapeHTML(t('percorso.piede.alla_mappa'))}</a>`;
  return `
    <nav class="piede-passo" aria-label="${escapeHTML(t('percorso.piede.etichetta_successivo'))}">
      ${voce(precedente, 'precedente', 'btn-secondario')}
      ${voce(successivo, 'successivo', 'btn-primario')}
      ${alla}
    </nav>`;
}
