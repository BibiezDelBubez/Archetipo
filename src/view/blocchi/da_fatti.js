import { escapeHTML } from '../../components/escape.js';
import { renderScheda } from '../../components/scheda.js';
import { renderTabella } from '../../components/tabella.js';
import { renderBadgeAttendibilita, renderPulsanteFonteDiVoce } from '../../components/etichetta.js';
import { fatti } from '../../model/dati.js';
import { formattaNumeroLibero } from '../../model/formato.js';

/** Blocchi che mostrano un elenco di fatti (contenuti/fatti/<nome>.yaml): schede, tabella, regole, glossario, fonti. */

/** Un numero si scrive all'italiana, con l'unità se il dettaglio ne ha una; un testo resta com'è. */
const valoreDettaglio = (valore, unita) =>
  typeof valore === 'number' ? [formattaNumeroLibero(valore), unita].filter(Boolean).join(' ') : valore;

function schede(b) {
  const stile = b.margine ? ` style="margin-bottom: var(--spazio-${b.margine});"` : '';
  const html = fatti(b.fatti)
    .map((voce) =>
      renderScheda({
        titolo: b.titolo_fisso ?? voce[b.titolo],
        titoloEn: voce[b.titolo_en],
        inUnaRiga: voce[b.in_una_riga],
        dettagli: b.dettagli.map((d) => ({ etichetta: d.etichetta, valore: valoreDettaglio(voce[d.campo], d.unita) })),
        voce,
        immagineId: b.immagine ? voce[b.immagine] : null
      })
    )
    .join('');
  return `<div class="griglia-schede"${stile}>${html}</div>`;
}

function tabella(b) {
  return renderTabella({
    didascalia: b.didascalia,
    colonne: b.colonne.map((c) => ({ chiave: c.campo, titolo: c.titolo })),
    righe: fatti(b.fatti)
  });
}

function regoleSicurezza(b) {
  const html = fatti(b.fatti)
    .map(
      (reg) => `
        <article class="scheda" style="border-left: var(--bordo-spesso) solid var(--colore-rosso);">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <h3 style="margin:0; color:var(--colore-rosso-scuro); font-size:var(--testo-lg);">${escapeHTML(reg.titolo)}</h3>
            ${renderBadgeAttendibilita(reg.etichetta)}
          </div>
          <p style="margin:var(--spazio-2) 0; font-size:var(--testo-md);">${escapeHTML(reg.descrizione)}</p>
          <div class="scheda-riga-rapida" style="background-color:var(--colore-rosso-sfondo); border-color:var(--colore-rosso);">
            <strong>${escapeHTML(b.perche)}</strong> ${escapeHTML(reg.perche || reg.motivo || b.perche_predefinito)}
          </div>
          ${renderPulsanteFonteDiVoce(reg) ? `<div style="margin-top:var(--spazio-2);">${renderPulsanteFonteDiVoce(reg)}</div>` : ''}
        </article>`
    )
    .join('');
  return `<div class="griglia-schede">${html}</div>`;
}

function glossario(b) {
  const voci = fatti(b.fatti)
    .map(
      (g) => `
        <div style="border-bottom:var(--bordo-sottile) solid var(--colore-bordo-leggero); padding:var(--spazio-2) 0;">
          <dt style="font-weight:var(--peso-grassetto); color:var(--colore-testo);">
            ${escapeHTML(g.termine_it)} <span style="font-weight:var(--peso-normale); color:var(--colore-testo-mutato); font-style:italic;">(${escapeHTML(g.termine_en)})</span>
          </dt>
          <dd style="margin-left:0; font-size:var(--testo-sm); color:var(--colore-testo); margin-top:var(--spazio-1);">
            ${escapeHTML(g.definizione)}
          </dd>
        </div>`
    )
    .join('');
  return `
    <article class="scheda" style="margin-bottom: var(--spazio-6); border-left:var(--bordo-spesso) solid var(--colore-blu);">
      <h2 style="margin-top:0;">${escapeHTML(b.titolo)}</h2>
      <dl style="display:flex; flex-direction:column; gap:var(--spazio-2);">${voci}</dl>
    </article>`;
}

function elencoFonti(b) {
  const e = b.etichette;
  const html = fatti(b.fatti)
    .map(
      (f) => `
        <article class="scheda" id="fonte-${escapeHTML(f.id)}">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <h3 style="margin:0; font-size:var(--testo-md);">${escapeHTML(f.titolo)}</h3>
            <span class="badge badge-ufficiale">${escapeHTML(e.verificato)} ${escapeHTML(f.verificato)}</span>
          </div>
          <p style="font-size:var(--testo-sm); margin:var(--spazio-2) 0;">
            <strong>${escapeHTML(e.autore)}</strong> ${escapeHTML(f.autore)} (${escapeHTML(f.anno || e.anno_mancante)})<br/>
            <strong>${escapeHTML(e.tipo)}</strong> ${escapeHTML(f.tipo)}
          </p>
          ${f.url ? `<p style="font-size:var(--testo-xs);"><a href="${escapeHTML(f.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(f.url)}</a></p>` : ''}
          ${f.note ? `<p style="font-size:var(--testo-xs); color:var(--colore-testo-mutato); margin-bottom:0;"><em>${escapeHTML(f.note)}</em></p>` : ''}
        </article>`
    )
    .join('');
  return `
    <h2>${escapeHTML(b.titolo)}</h2>
    <div class="griglia-schede" style="margin-bottom: var(--spazio-8);">${html}</div>`;
}

export const BLOCCHI_DA_FATTI = {
  schede,
  tabella,
  'regole-sicurezza': regoleSicurezza,
  glossario,
  'elenco-fonti': elencoFonti
};
