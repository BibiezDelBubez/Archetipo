import { escapeHTML } from '../../components/escape.js';
import { renderTabella } from '../../components/tabella.js';
import { renderBadgeAttendibilita, renderPulsanteFonteDiVoce } from '../../components/etichetta.js';
import { fatti, testo } from '../../model/dati.js';
import { ottieniMatriceRisolta, trovaPossibilitaPerArco } from '../../model/matrice.js';
import { markdownInline } from '../../components/markdown.js';

function ammessa(d, f) {
  const fonte = renderPulsanteFonteDiVoce(d);
  return `
    <div style="background-color:var(--colore-bosco-sfondo); border:var(--bordo-sottile) solid var(--colore-bosco-chiaro); border-radius:var(--raggio-md); padding:var(--spazio-3); margin-bottom:var(--spazio-2);">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong>${escapeHTML(f.ammesso_in)} ${escapeHTML(d.disciplina.nome)}</strong>
        ${renderBadgeAttendibilita(d.etichetta)}
      </div>
      <p style="font-size:var(--testo-sm); margin:var(--spazio-1) 0;">${escapeHTML(d.note)}</p>
      <p style="font-size:var(--testo-xs); color:var(--colore-testo-mutato); margin:0;">
        ${escapeHTML(f.distanza)} ${escapeHTML(d.distanza)} | ${escapeHTML(f.bersaglio)} ${escapeHTML(d.visuale)} | ${escapeHTML(f.picchetto)} ${escapeHTML(d.picchetto)}
      </p>
      ${fonte ? `<div style="margin-top:var(--spazio-1);">${fonte}</div>` : ''}
    </div>`;
}

function divisione(divItem, f) {
  const ammesse = divItem.discipline.filter((d) => d.ammesso);
  const vietate = divItem.discipline.filter((d) => !d.ammesso);
  const vietateHtml = vietate.length
    ? `<p style="font-size:var(--testo-xs); color:var(--colore-rosso); margin-top:var(--spazio-2);">
        ${escapeHTML(f.non_ammesso_in)} ${vietate.map((d) => escapeHTML(d.disciplina.nome)).join(', ')} (${vietate.map((d) => escapeHTML(d.note)).join('; ')})
      </p>`
    : '';
  return `
    <div class="scheda" style="margin-bottom:var(--spazio-4);">
      <h4 style="margin-top:0; color:var(--colore-blu);">${escapeHTML(f.divisione)} ${escapeHTML(divItem.divisione.nome)}</h4>
      <p style="font-size:var(--testo-sm); color:var(--colore-testo-mutato);">${escapeHTML(divItem.divisione.in_una_riga || '')}</p>
      <div style="margin-top:var(--spazio-2);">${ammesse.map((d) => ammessa(d, f)).join('')}${vietateHtml}</div>
    </div>`;
}

function risultatoFiltro(arcoId, f) {
  const res = arcoId ? trovaPossibilitaPerArco(arcoId) : null;
  if (!res) return '';
  return `
    <div style="margin-top: var(--spazio-4); background-color: var(--colore-sfondo-mutato); padding: var(--spazio-4); border-radius: var(--raggio-lg); border: var(--bordo-medio) solid var(--colore-blu);">
      <h3 style="margin-top:0;">${escapeHTML(f.risultato)} <em>${escapeHTML(res.arco.nome)}</em></h3>
      <p style="font-size:var(--testo-sm); margin-bottom:var(--spazio-3);">${escapeHTML(res.arco.in_una_riga)}</p>
      ${res.divisioni.map((d) => divisione(d, f)).join('')}
    </div>`;
}

function matriceFiltro(b, ctx) {
  const f = testo(b.testi).filtro;
  const arcoId = ctx.stato.matrice.arcoSelezionatoId;
  const opzioni = fatti('archi')
    .map((a) => `<option value="${escapeHTML(a.id)}"${arcoId === a.id ? ' selected' : ''}>${escapeHTML(a.nome)}</option>`)
    .join('');
  return `
    <article class="scheda" style="margin-bottom: var(--spazio-6); border-left: var(--bordo-spesso) solid var(--colore-oro);">
      <h2 style="margin-top:0;">${escapeHTML(f.titolo)}</h2>
      <p style="font-size:var(--testo-sm); color:var(--colore-testo-mutato);">${markdownInline(f.descrizione)}</p>
      <div style="display:flex; gap:var(--spazio-3); align-items:center; margin-top:var(--spazio-3); flex-wrap:wrap;">
        <label for="select-filtro-arco" style="font-weight:var(--peso-semigrassetto); font-size:var(--testo-sm);">${escapeHTML(f.etichetta)}</label>
        <select id="select-filtro-arco" class="campo-input" style="border:var(--bordo-sottile) solid var(--colore-bordo); border-radius:var(--raggio-md); padding:var(--spazio-2) var(--spazio-4); background-color:var(--colore-sfondo-superficie); font-size:var(--testo-base); min-width:250px;">
          <option value="">${escapeHTML(f.segnaposto)}</option>
          ${opzioni}
        </select>
      </div>
      ${risultatoFiltro(arcoId, f)}
    </article>`;
}

function matriceTabella(b) {
  const tt = testo(b.testi).tabella;
  return renderTabella({
    didascalia: tt.didascalia,
    colonne: [
      { chiave: 'divisione', titolo: tt.colonne.divisione, render: (v) => `<strong>${escapeHTML(v.nome)}</strong>` },
      { chiave: 'disciplina', titolo: tt.colonne.disciplina, render: (v) => escapeHTML(v.nome) },
      {
        chiave: 'ammesso',
        titolo: tt.colonne.ammissibilita,
        render: (v) =>
          v
            ? `<span style="color:var(--colore-bosco); font-weight:var(--peso-grassetto);">${escapeHTML(tt.ammesso)}</span>`
            : `<span style="color:var(--colore-rosso); font-weight:var(--peso-grassetto);">${escapeHTML(tt.non_ammesso)}</span>`
      },
      { chiave: 'distanza', titolo: tt.colonne.distanza, render: (v, r) => `${escapeHTML(v)} (${escapeHTML(r.visuale)})` },
      {
        chiave: 'note',
        titolo: tt.colonne.note,
        render: (v, r) => `
          <div>${escapeHTML(v)}</div>
          <div style="margin-top:var(--spazio-1); display:flex; gap:var(--spazio-2); align-items:center;">
            ${renderBadgeAttendibilita(r.etichetta)}
            ${renderPulsanteFonteDiVoce(r)}
          </div>`
      }
    ],
    righe: ottieniMatriceRisolta()
  });
}

export const BLOCCHI_MATRICE = {
  'matrice-filtro': matriceFiltro,
  'matrice-tabella': matriceTabella
};
