import { escapeHTML } from '../components/escape.js';
import { markdownInline } from '../components/markdown.js';
import { pagine } from '../model/dati.js';
import { t, datoInterfaccia } from '../model/interfaccia.js';

/** Barra di navigazione: logo e una voce di menu per ogni pagina che ha `menu` in pagine.yaml. */
export function renderTesta() {
  const voci = pagine()
    .filter((p) => p.menu)
    .map((p) => `<a href="#${escapeHTML(p.id)}" class="nav-link">${escapeHTML(p.menu)}</a>`)
    .join('\n          ');
  return `
    <div class="barra-nav-inner">
      <a href="#home" class="logo-brand" aria-label="${escapeHTML(t('guscio.logo_aria'))}">
        <span class="logo-simbolo">${escapeHTML(t('app.simbolo'))}</span>
        <span>${escapeHTML(t('app.nome'))}</span>
      </a>
      <nav class="menu-desktop" role="navigation" aria-label="${escapeHTML(t('guscio.menu_aria'))}">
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
