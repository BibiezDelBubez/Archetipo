import { escapeHTML } from '../../components/escape.js';
import { markdownInline } from '../../components/markdown.js';
import { renderCampoMisura } from '../../components/campo_misura.js';
import { testo } from '../../model/dati.js';
import { t } from '../../model/interfaccia.js';
import { riempi } from '../../model/segnaposto.js';
import { calcolaScheda } from '../../model/schede_calcolo.js';

const STILE_SELECT = 'border:var(--bordo-sottile) solid var(--colore-bordo); border-radius:var(--raggio-md); padding:var(--spazio-2); width:100%;';

function scelta(c, valore, intorno) {
  const opzioni = c.opzioni
    .map((o) => `<option value="${escapeHTML(o.valore)}" ${valore === o.valore ? 'selected' : ''}>${escapeHTML(o.testo)}</option>`)
    .join('');
  const campo = `
    <label for="${escapeHTML(c.id)}" style="font-size:var(--testo-xs); font-weight:var(--peso-semigrassetto); display:block; margin-bottom:var(--spazio-1);">${escapeHTML(c.etichetta)}</label>
    <select id="${escapeHTML(c.id)}" class="campo-input" style="${STILE_SELECT}">${opzioni}</select>`;
  return intorno ? `<div style="flex:1;">${campo}</div>` : `<div style="margin-bottom:var(--spazio-3);">${campo}</div>`;
}

function campo(c, stato, errore) {
  if (c.tipo === 'scelta') return scelta(c, stato[c.stato]);
  return renderCampoMisura({
    id: c.id,
    etichetta: c.etichetta,
    unita: c.unita,
    valore: stato[c.stato],
    placeholder: c.segnaposto,
    errore: c.errore ? errore : ''
  });
}

function risultato(r, esito) {
  let valore = t('vuoto');
  if (esito.valori) valore = riempi(r.formato, esito.valori);
  else if (r.errore_nel_risultato) valore = esito.errore;
  const stile = `font-size:var(--testo-lg); color:var(--colore-${r.colore}); font-weight:var(--peso-grassetto);`;
  const separatore = r.a_capo ? '<br/>' : ' ';
  const margine = r.a_capo ? `margin-top:var(--spazio-${r.distanza});` : 'margin-top:auto;';
  return `
    <div class="scheda-riga-rapida" style="${margine}">
      <strong>${escapeHTML(r.etichetta)}</strong>${separatore}<span style="${stile}">${escapeHTML(valore)}</span>
    </div>`;
}

function scheda(s, stato) {
  const esito = calcolaScheda(s.calcolo, stato);
  const errore = esito.errore ?? '';
  const stile = [];
  if (s.larga) stile.push('grid-column: 1 / -1;');
  if (s.bordo) stile.push(`border-left: var(--bordo-spesso) solid var(--colore-${s.bordo});`);

  let corpo = '';
  if (s.campi) corpo += s.campi.map((c) => campo(c, stato, errore)).join('');
  if (s.campi_affiancati) {
    corpo += `<div style="display:flex; gap:var(--spazio-3); margin-bottom:var(--spazio-3);">${s.campi_affiancati.map((c) => scelta(c, stato[c.stato], true)).join('')}</div>`;
  }
  if (s.colonne) {
    const ultima = s.colonne.length - 1;
    const colonne = s.colonne
      .map((col, i) => `<div>${col.map((c) => campo(c, stato, errore)).join('')}${i === ultima ? risultato(s.risultato, esito) : ''}</div>`)
      .join('');
    corpo += `<div class="griglia-due-colonne" style="margin-top:var(--spazio-3);">${colonne}</div>`;
  } else {
    corpo += risultato(s.risultato, esito);
  }

  return `
    <div class="scheda"${stile.length ? ` style="${stile.join(' ')}"` : ''}>
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3 class="scheda-titolo">${escapeHTML(s.titolo)}</h3>
        <span class="badge badge-${escapeHTML(s.badge.tipo)}">${escapeHTML(s.badge.testo)}</span>
      </div>
      <p style="font-size:var(--testo-${s.larga ? 'sm' : 'xs'}); color:var(--colore-testo-mutato);">${markdownInline(s.descrizione)}</p>
      ${corpo}
    </div>`;
}

function calcolatori(b, ctx) {
  const schede = testo(b.testi).schede;
  return `<div class="griglia-schede">${schede.map((s) => scheda(s, ctx.stato.calcolatori)).join('')}</div>`;
}

export const BLOCCHI_CALCOLATORI = { calcolatori };
