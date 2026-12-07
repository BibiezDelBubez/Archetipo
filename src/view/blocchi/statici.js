import { escapeHTML } from '../../components/escape.js';
import { markdown, markdownInline } from '../../components/markdown.js';
import { renderAvvisoDaNome } from '../../components/avviso.js';
import { testo, versioneContenuti } from '../../model/dati.js';
import { riempi } from '../../model/segnaposto.js';
import { t } from '../../model/interfaccia.js';

/** Blocchi fatti solo di testi: intestazione, avviso, titolo, testo, riquadro, collegamenti. */

const colore = (nome) => `var(--colore-${nome})`;
const p = (classeStile, html) => `<p style="${classeStile}">${html}</p>`;

function azioni(voci = []) {
  if (!voci.length) return '';
  const link = (a) => `<a href="#${escapeHTML(a.pagina)}" class="btn btn-secondario btn-sm">${escapeHTML(a.testo)}</a>`;
  return `<div style="display:flex; gap:var(--spazio-2); margin-top:var(--spazio-3); flex-wrap:wrap;">${voci.map(link).join('')}</div>`;
}

function intestazione(b) {
  if (b.variante === 'app') {
    return `
      <div style="text-align: center; margin-bottom: var(--spazio-6);">
        <h1 style="font-size: var(--testo-3xl); color: var(--colore-testo);">
          <span style="color: var(--colore-rosso);">${escapeHTML(t('app.simbolo'))}</span> ${escapeHTML(t('app.nome'))}
        </h1>
        <p style="font-size: var(--testo-lg); color: var(--colore-testo-mutato); max-width: var(--larghezza-massima-lettura); margin: 0 auto;">
          ${escapeHTML(t('app.sottotitolo'))}
        </p>
      </div>`;
  }
  return `
    <header style="margin-bottom: var(--spazio-6);">
      <h1>${escapeHTML(b.titolo)}</h1>
      <p style="font-size: var(--testo-md); color: var(--colore-testo-mutato);">
        ${markdownInline(b.descrizione)}
      </p>
      ${azioni(b.azioni)}
    </header>`;
}

function titolo(b) {
  const descrizione = b.descrizione
    ? p('color:var(--colore-testo-mutato); margin-bottom:var(--spazio-3); font-size:var(--testo-sm);', markdownInline(b.descrizione))
    : '';
  return `<h2>${escapeHTML(b.testo)}</h2>${descrizione}`;
}

function testoPiccolo(b) {
  const valori = { versione: versioneContenuti() };
  return p('font-size:var(--testo-xs); color:var(--colore-testo-mutato); margin-top:var(--spazio-4);', markdownInline(riempi(b.inline, valori)));
}

const colonnaSemplice = (c) => `
  <div>
    <h4>${escapeHTML(c.titolo)}</h4>
    <p style="font-size:var(--testo-sm); color:var(--colore-testo-mutato);">${markdownInline(c.testo)}</p>
  </div>`;

const colonnaRiquadro = (c) => `
  <div style="background-color:var(--colore-sfondo-mutato); padding:var(--spazio-3); border-radius:var(--raggio-md);">
    <h4 style="margin-top:0; color:${colore(c.colore)};">${escapeHTML(c.titolo)}</h4>
    <p style="font-size:var(--testo-sm);">${markdownInline(c.testo)}</p>
  </div>`;

function riquadro(b) {
  const stile = ['margin-bottom: var(--spazio-6);'];
  if (b.bordo) stile.push(`border-left: var(--bordo-spesso) solid ${colore(b.bordo)};`);
  if (b.sfondo === 'mutato') stile.push('background-color: var(--colore-sfondo-mutato);');
  const livello = b.livello ?? 2;
  const coloreTitolo = b.titolo_colore ? ` color:${colore(b.titolo_colore)};` : '';
  const parti = [`<h${livello} style="margin-top:0;${coloreTitolo}">${escapeHTML(b.titolo)}</h${livello}>`];

  if (b.intro) parti.push(`<p>${markdownInline(b.intro)}</p>`);
  if (b.testo) {
    parti.push(`<div style="display:flex; flex-direction:column; gap:var(--spazio-2); font-size:var(--testo-sm);">${markdown(testo(b.testo))}</div>`);
  }
  if (b.colonne) {
    const resa = b.colonne_stile === 'riquadri' ? colonnaRiquadro : colonnaSemplice;
    parti.push(`<div class="griglia-due-colonne" style="margin-top: var(--spazio-3);">${b.colonne.map(resa).join('')}</div>`);
  }
  if (b.nota) {
    parti.push(p('font-size:var(--testo-sm); color:var(--colore-testo-mutato); margin-top:var(--spazio-3);', markdownInline(b.nota)));
  }
  if (b.griglia) {
    const voce = (g) => `<div><strong>${escapeHTML(g.titolo)}</strong>${p('font-size:var(--testo-sm); color:var(--colore-testo-mutato);', markdownInline(g.testo))}</div>`;
    parti.push(`<div class="griglia-schede" style="margin-top: var(--spazio-3);">${b.griglia.map(voce).join('')}</div>`);
  }
  if (b.elenco) {
    parti.push(`<ul style="margin-bottom:0; font-size:var(--testo-sm); color:var(--colore-testo);">${b.elenco.map((v) => `<li>${markdownInline(v)}</li>`).join('')}</ul>`);
  }
  if (b.paragrafi) {
    parti.push(
      b.paragrafi
        .map((v, i) => p(`font-size:var(--testo-sm);${i === b.paragrafi.length - 1 ? ' margin-bottom:0;' : ''}`, markdownInline(v)))
        .join('')
    );
  }
  return `<article class="scheda" style="${stile.join(' ')}">${parti.join('\n')}</article>`;
}

function collegamenti(b) {
  if (b.variante === 'porte') {
    const porta = (v) => `
      <a href="#${escapeHTML(v.pagina)}" class="porta" style="border-left-color: ${colore(v.colore)};">
        <span class="porta-icona" aria-hidden="true">${escapeHTML(v.icona)}</span>
        <span class="porta-testo">
          <strong>${escapeHTML(v.titolo)}</strong>
          <span>${markdownInline(v.testo)}</span>
        </span>
      </a>`;
    return `
      <div style="margin-top: var(--spazio-4); margin-bottom: var(--spazio-4);">
        <h2>${escapeHTML(b.titolo)}</h2>
        ${p('color: var(--colore-testo-mutato);', markdownInline(b.descrizione))}
        <div class="porte">${b.voci.map(porta).join('')}</div>
      </div>`;
  }
  if (b.variante === 'riquadri') {
    const voce = (v) => `
      <div class="scheda">
        <h3 class="scheda-titolo">${escapeHTML(v.titolo)}</h3>
        ${p('color: var(--colore-testo-mutato); font-size: var(--testo-sm);', markdownInline(v.testo))}
        <a href="#${escapeHTML(v.pagina)}" class="btn btn-${v.stile === 'primario' ? 'primario' : 'secondario'} btn-sm" style="margin-top: auto;">${escapeHTML(v.pulsante)}</a>
      </div>`;
    return `<div class="griglia-due-colonne" style="margin-top: var(--spazio-6);">${b.voci.map(voce).join('')}</div>`;
  }
  const voce = (v) => `
    <a href="#${escapeHTML(v.pagina)}" class="scheda" style="text-decoration: none; border-left: var(--bordo-spesso) solid ${colore(v.colore)};">
      <div style="font-size: var(--testo-2xl);">${escapeHTML(v.icona)}</div>
      <h3 class="scheda-titolo">${escapeHTML(v.titolo)}</h3>
      ${p('color: var(--colore-testo-mutato); font-size: var(--testo-sm);', markdownInline(v.testo))}
      <span class="btn btn-secondario btn-sm" style="margin-top: auto;">${escapeHTML(v.pulsante)}</span>
    </a>`;
  return `
    <div style="margin-top: var(--spazio-6); margin-bottom: var(--spazio-8);">
      <h2>${escapeHTML(b.titolo)}</h2>
      ${p('color: var(--colore-testo-mutato);', markdownInline(b.descrizione))}
      <div class="griglia-schede" style="margin-top: var(--spazio-4);">${b.voci.map(voce).join('')}</div>
    </div>`;
}

export const BLOCCHI_STATICI = {
  intestazione,
  avviso: (b) => renderAvvisoDaNome(b.avviso, b.variante),
  titolo,
  testo: testoPiccolo,
  riquadro,
  collegamenti
};
