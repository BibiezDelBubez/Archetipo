import { escapeHTML } from '../components/escape.js';
import { markdownInline } from '../components/markdown.js';
import { t, datoInterfaccia } from '../model/interfaccia.js';

/**
 * Intestazione: logo, scudo della sicurezza (sempre a un tocco) e barra di navigazione.
 * La barra ha una voce per sezione (contenuti/interfaccia.yaml, `guscio.barra`): sul telefono sta in basso.
 */
export function renderTesta() {
  const scudo = datoInterfaccia('guscio.sicurezza');
  const voci = datoInterfaccia('guscio.barra')
    .map(
      (v) => `<a href="#${escapeHTML(v.pagina)}" class="nav-link" data-sezione="${escapeHTML(v.sezione)}">
            <span class="nav-icona" aria-hidden="true">${escapeHTML(v.icona)}</span>
            <span class="nav-testo">${escapeHTML(v.testo)}</span>
          </a>`
    )
    .join('\n          ');
  return `
    <div class="barra-nav-inner">
      <a href="#home" class="logo-brand" aria-label="${escapeHTML(t('guscio.logo_aria'))}">
        <span class="logo-simbolo">${escapeHTML(t('app.simbolo'))}</span>
        <span>${escapeHTML(t('app.nome'))}</span>
      </a>
      <a href="#${escapeHTML(scudo.pagina)}" class="scudo-sicurezza" aria-label="${escapeHTML(scudo.aria)}">
        <span aria-hidden="true">${escapeHTML(scudo.icona)}</span>
        <span class="scudo-testo">${escapeHTML(scudo.testo)}</span>
      </a>
      <nav class="barra-navigazione" role="navigation" aria-label="${escapeHTML(t('guscio.menu_aria'))}">
          ${voci}
      </nav>
    </div>`;
}

/** Piè di pagina: copyright, nota e collegamenti rapidi. */
export function renderPiede() {
  const separatore = `<span>${escapeHTML(t('guscio.piede.separatore'))}</span>`;
  const link = (c) => `<a href="#${escapeHTML(c.pagina)}">${escapeHTML(c.testo)}</a>`;
  const collegamenti = datoInterfaccia('guscio.piede.collegamenti').map(link);
  return `
    <div class="pie-pagina-inner">
      <p>${markdownInline(t('guscio.piede.copyright'))}</p>
      <p style="font-size: var(--testo-xs);">${escapeHTML(t('guscio.piede.nota'))}</p>
      <div style="display: flex; gap: var(--spazio-3); font-size: var(--testo-xs);">
        ${collegamenti.join(separatore)}
      </div>
    </div>`;
}
