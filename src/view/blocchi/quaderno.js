import { escapeHTML } from '../../components/escape.js';
import { renderCampoMisura } from '../../components/campo_misura.js';
import { fatti, testo } from '../../model/dati.js';
import { leggiValore } from '../../model/archivio.js';

const STILE_SELECT = 'border:var(--bordo-sottile) solid var(--colore-bordo); border-radius:var(--raggio-md); padding:var(--spazio-2); width:100%;';

function opzioniDelCampo(campo) {
  if (campo.opzioni_da) return fatti(campo.opzioni_da).map((v) => ({ valore: v.id, testo: v.nome }));
  return campo.opzioni;
}

function campo(c, profilo) {
  const valore = leggiValore(profilo, c.percorso);
  if (c.tipo === 'misura') {
    return renderCampoMisura({ id: c.id, etichetta: c.etichetta, unita: c.unita, valore, placeholder: c.segnaposto });
  }
  const vuota = c.segnaposto_scelta ? `<option value="">${escapeHTML(c.segnaposto_scelta)}</option>` : '';
  const opzioni = opzioniDelCampo(c)
    .map((o) => `<option value="${escapeHTML(o.valore)}"${valore === o.valore ? ' selected' : ''}>${escapeHTML(o.testo)}</option>`)
    .join('');
  return `
    <div style="margin-top:var(--spazio-2); margin-bottom:var(--spazio-3);">
      <label for="${escapeHTML(c.id)}" style="font-size:var(--testo-xs); font-weight:var(--peso-semigrassetto); display:block; margin-bottom:var(--spazio-1);">${escapeHTML(c.etichetta)}</label>
      <select id="${escapeHTML(c.id)}" class="campo-input" style="${STILE_SELECT}">${vuota}${opzioni}</select>
    </div>`;
}

function sezione(s, profilo) {
  const corpo = s.colonne
    ? `<div class="griglia-due-colonne">${s.colonne.map((col) => `<div>${col.map((c) => campo(c, profilo)).join('')}</div>`).join('')}</div>`
    : s.campi.map((c) => campo(c, profilo)).join('');
  return `
    <div class="scheda"${s.larga ? ' style="grid-column:1 / -1;"' : ''}>
      <h3 class="scheda-titolo">${escapeHTML(s.titolo)}</h3>
      ${corpo}
    </div>`;
}

function quaderno(b, ctx) {
  const x = testo(b.testi);
  const stato = ctx.messaggio ? `<div class="avviso avviso-info"><p>${escapeHTML(ctx.messaggio)}</p></div>` : '';
  return `
    ${stato}
    <form id="form-quaderno">
      <div class="griglia-due-colonne" style="margin-bottom: var(--spazio-6);">
        ${x.sezioni.map((s) => sezione(s, ctx.profilo)).join('')}
      </div>
      <div style="display:flex; gap:var(--spazio-3); flex-wrap:wrap; margin-bottom:var(--spazio-6);">
        <button type="submit" class="btn btn-primario" id="btn-salva-quaderno">${escapeHTML(x.azioni.salva)}</button>
        <button type="button" class="btn btn-secondario" id="btn-esporta-json">${escapeHTML(x.azioni.esporta)}</button>
        <label class="btn btn-secondario" style="cursor:pointer; margin-bottom:0;">
          ${escapeHTML(x.azioni.importa)}
          <input type="file" id="input-importa-json" accept=".json" style="display:none;" />
        </label>
        <button type="button" class="btn btn-secondario" id="btn-reset-quaderno" style="color:var(--colore-rosso); margin-left:auto;">${escapeHTML(x.azioni.cancella)}</button>
      </div>
    </form>`;
}

export const BLOCCHI_QUADERNO = { quaderno };
