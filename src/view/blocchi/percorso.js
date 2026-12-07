import { escapeHTML } from '../../components/escape.js';
import { renderCampoMisura } from '../../components/campo_misura.js';
import { testo } from '../../model/dati.js';
import { t } from '../../model/interfaccia.js';
import { riempi } from '../../model/segnaposto.js';
import { formattaNumero } from '../../model/formato.js';
import { calcolaAllungoDaAperturaBraccia, calcolaLunghezzaArcoConsigliata } from '../../model/calcolatori.js';

/** Allungo, lunghezza arco e lunghezza frecce per l'apertura braccia scritta; '—' dove manca un dato. */
function calcolaPercorso(aperturaCm, s) {
  const risultato = { allungo: t('vuoto'), arco: t('vuoto'), frecce: t('vuoto'), errore: '' };
  if (!aperturaCm) return risultato;
  try {
    const { allungoPollici } = calcolaAllungoDaAperturaBraccia(aperturaCm);
    risultato.allungo = riempi(s.allungo.valore, { valore: formattaNumero(allungoPollici) });
    const arco = calcolaLunghezzaArcoConsigliata(allungoPollici);
    risultato.arco = riempi(s.lunghezza_arco.valore, {
      pollici: arco.lunghezzaConsigliataPollici,
      intervallo: arco.lunghezzaConsigliataIntervallo
    });
    risultato.frecce = riempi(s.lunghezza_frecce.valore, { valore: formattaNumero(allungoPollici + 1) });
  } catch (err) {
    risultato.errore = err.message;
  }
  return risultato;
}

const riga = (etichetta, valore, stile = '') => `
  <div class="scheda-dettaglio-item">
    <span class="scheda-etichetta">${escapeHTML(etichetta)}</span>
    <span class="scheda-valore"${stile ? ` style="${stile}"` : ''}>${valore}</span>
  </div>`;
const GRASSETTO = 'font-size:var(--testo-md); font-weight:var(--peso-grassetto);';

function percorso(b, ctx) {
  const x = testo(b.testi);
  const { aperturaCm, occhioDominante, libbraggioScelto } = ctx.stato.percorso;
  const calcolato = calcolaPercorso(aperturaCm, x.scheda);
  const destro = occhioDominante === 'destro';

  const radio = (valore, etichetta) => `
    <div style="display:flex; gap:var(--spazio-3);${valore === 'sinistro' ? ' margin-top:var(--spazio-2);' : ''}">
      <label style="display:inline-flex; align-items:center; gap:var(--spazio-1); cursor:pointer;">
        <input type="radio" name="radio-occhio" value="${valore}" id="radio-occhio-${valore}" ${occhioDominante === valore ? 'checked' : ''} />
        <span>${escapeHTML(etichetta)}</span>
      </label>
    </div>`;

  const opzioniLibbre = x.corpo.libbraggio.opzioni
    .map((o) => `<option value="${escapeHTML(o.valore)}" ${libbraggioScelto === o.valore ? 'selected' : ''}>${escapeHTML(o.testo)}</option>`)
    .join('');

  const s = x.scheda;
  return `
    <div class="griglia-due-colonne" style="margin-bottom:var(--spazio-6);">
      <div class="scheda">
        <h2 style="margin-top:0;">${escapeHTML(x.corpo.titolo)}</h2>
        <div style="margin-bottom:var(--spazio-4);">
          <label style="display:block; font-size:var(--testo-sm); font-weight:var(--peso-semigrassetto); margin-bottom:var(--spazio-2);">${escapeHTML(x.corpo.occhio.etichetta)}</label>
          <p style="font-size:var(--testo-xs); color:var(--colore-testo-mutato); margin-bottom:var(--spazio-2);">${escapeHTML(x.corpo.occhio.aiuto)}</p>
          ${radio('destro', x.corpo.occhio.destro)}
          ${radio('sinistro', x.corpo.occhio.sinistro)}
        </div>
        ${renderCampoMisura({
          id: 'input-apertura-percorso',
          etichetta: x.corpo.apertura.etichetta,
          unita: x.corpo.apertura.unita,
          valore: aperturaCm,
          placeholder: x.corpo.apertura.segnaposto,
          aiuto: x.corpo.apertura.aiuto,
          errore: calcolato.errore
        })}
        <div style="margin-top:var(--spazio-4);">
          <label for="select-libbraggio-percorso" style="display:block; font-size:var(--testo-sm); font-weight:var(--peso-semigrassetto); margin-bottom:var(--spazio-1);">${escapeHTML(x.corpo.libbraggio.etichetta)}</label>
          <select id="select-libbraggio-percorso" class="campo-input" style="border:var(--bordo-sottile) solid var(--colore-bordo); border-radius:var(--raggio-md); padding:var(--spazio-2); background-color:var(--colore-sfondo-superficie); width:100%;">
            ${opzioniLibbre}
          </select>
          <span class="campo-aiuto">${escapeHTML(x.corpo.libbraggio.avviso)}</span>
        </div>
      </div>

      <div class="scheda" id="scheda-riassuntiva-stampa" style="background-color:var(--colore-sfondo-mutato); border:var(--bordo-medio) solid var(--colore-blu);">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h2 style="margin-top:0; color:var(--colore-blu);">${escapeHTML(s.titolo)}</h2>
          <span class="badge badge-calcolo">${escapeHTML(s.badge)}</span>
        </div>
        <div class="scheda-corpo" style="gap:var(--spazio-3); margin-top:var(--spazio-2);">
          ${riga(s.allineamento.etichetta, escapeHTML(destro ? s.allineamento.destro : s.allineamento.sinistro), GRASSETTO)}
          ${riga(s.allungo.etichetta, escapeHTML(calcolato.allungo), `${GRASSETTO} color:var(--colore-blu);`)}
          ${riga(s.lunghezza_arco.etichetta, escapeHTML(calcolato.arco), GRASSETTO)}
          ${riga(s.libbraggio.etichetta, escapeHTML(riempi(s.libbraggio.valore, { libbre: libbraggioScelto })), GRASSETTO)}
          ${riga(s.lunghezza_frecce.etichetta, escapeHTML(calcolato.frecce), GRASSETTO)}
          ${riga(s.protezioni.etichetta, s.protezioni.voci.map(escapeHTML).join('<br/>'))}
        </div>
        <div style="display:flex; gap:var(--spazio-2); margin-top:var(--spazio-4); flex-wrap:wrap;">
          <button type="button" class="btn btn-primario btn-sm" id="btn-salva-nel-quaderno">${escapeHTML(s.salva)}</button>
          <button type="button" class="btn btn-secondario btn-sm" id="btn-stampa-scheda">${escapeHTML(s.stampa)}</button>
          <button type="button" class="btn btn-secondario btn-sm" id="btn-copia-scheda">${escapeHTML(s.copia)}</button>
        </div>
      </div>
    </div>`;
}

export const BLOCCHI_PERCORSO = { percorso };
