import { escapeHTML } from '../../components/escape.js';
import { markdownInline } from '../../components/markdown.js';
import { flusso, testo } from '../../model/dati.js';
import { valutaQuiz } from '../../model/quiz.js';
import { riempi } from '../../model/segnaposto.js';

function esito(domande, stato, q) {
  const e = q.esito;
  const risultato = valutaQuiz(stato.risposte);
  const vincitori = risultato.vincitori
    .map(
      (v) => `
        <div style="background-color:var(--colore-sfondo-mutato); border-radius:var(--raggio-lg); padding:var(--spazio-4); margin-bottom:var(--spazio-4); border-left:var(--bordo-spesso) solid var(--colore-bosco);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3 style="margin:0; color:var(--colore-bosco-scuro);">${escapeHTML(v.titolo)}</h3>
            <span class="badge badge-calcolo">${escapeHTML(riempi(e.punteggio, { punti: v.punteggio }))}</span>
          </div>
          <div class="scheda-riga-rapida" style="margin-top:var(--spazio-2); margin-bottom:var(--spazio-2);">
            <strong>${escapeHTML(e.perche)}</strong> ${escapeHTML(v.perche)}
          </div>
          <p style="font-size:var(--testo-sm); margin-bottom:0;">
            <strong>${escapeHTML(e.primo_passo)}</strong> ${escapeHTML(v.primo_passo)}
          </p>
        </div>`
    )
    .join('');

  const pareggio = risultato.ePareggio
    ? `
      <div class="avviso avviso-info" style="margin-bottom:var(--spazio-4);">
        <span class="avviso-icona">⚖️</span>
        <div class="avviso-contenuto">
          <strong>${escapeHTML(e.pareggio_titolo)}</strong>
          <p>${escapeHTML(risultato.regolaPareggio || e.pareggio_predefinito)}</p>
        </div>
      </div>`
    : '';

  return `
    <header style="margin-bottom: var(--spazio-6); text-align:center;">
      <h1>${escapeHTML(e.titolo)}</h1>
      <p style="font-size:var(--testo-md); color:var(--colore-testo-mutato);">${escapeHTML(e.descrizione)}</p>
    </header>
    ${pareggio}
    <div style="margin-bottom: var(--spazio-6);">${vincitori}</div>
    <div class="scheda" style="background-color:var(--colore-oro-sfondo); border-color:var(--colore-oro-scuro); margin-bottom:var(--spazio-6);">
      <h4 style="margin-top:0;">💡 ${escapeHTML(risultato.fraseConclusiva || '')}</h4>
      <p style="font-size:var(--testo-sm); margin-bottom:0;">${escapeHTML(e.nota)}</p>
    </div>
    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:var(--spazio-3);">
      <button type="button" class="btn btn-secondario" id="btn-ricomincia-quiz">${escapeHTML(e.ricomincia)}</button>
      <a href="#percorso" class="btn btn-primario">${escapeHTML(e.vai_al_percorso)}</a>
    </div>`;
}

function domanda(domande, stato, q) {
  const corrente = domande[stato.indiceDomanda];
  if (!corrente) return `<div class="avviso avviso-sicurezza"><p>${escapeHTML(q.domanda_non_trovata)}</p></div>`;
  const percentuale = Math.round((stato.indiceDomanda / domande.length) * 100);
  const opzioni = corrente.opzioni
    .map(
      (opz, i) => `
        <button type="button" class="flusso-btn-opzione btn-scelta-quiz" data-indice-opzione="${i}">
          <span class="flusso-btn-testo">${escapeHTML(opz.testo)}</span>
          ${opz.descrizione ? `<span class="flusso-btn-desc">${escapeHTML(opz.descrizione)}</span>` : ''}
        </button>`
    )
    .join('');
  return `
    <header style="margin-bottom: var(--spazio-6);">
      <h1>${escapeHTML(q.titolo)}</h1>
      <p style="color: var(--colore-testo-mutato); font-size:var(--testo-sm);">${markdownInline(q.descrizione)}</p>
      <div style="margin-top: var(--spazio-4); background-color: var(--colore-sfondo-mutato); height: 8px; border-radius: var(--raggio-pieno); overflow: hidden;">
        <div style="background-color: var(--colore-blu); width: ${percentuale}%; height: 100%; transition: width var(--transizione-normale);"></div>
      </div>
      <div style="display:flex; justify-content:space-between; font-size:var(--testo-xs); color:var(--colore-testo-mutato); margin-top:var(--spazio-1);">
        <span>${escapeHTML(riempi(q.avanzamento, { numero: stato.indiceDomanda + 1, totale: domande.length }))}</span>
        <span>${escapeHTML(riempi(q.completato, { percentuale }))}</span>
      </div>
    </header>
    <div class="flusso-box" style="margin-bottom:var(--spazio-6);">
      <h2 style="margin-top:0; font-size:var(--testo-xl);">${escapeHTML(corrente.titolo)}</h2>
      <div class="flusso-opzioni">${opzioni}</div>
    </div>
    ${stato.indiceDomanda > 0 ? `<button type="button" class="btn btn-secondario btn-sm" id="btn-quiz-indietro">${escapeHTML(q.precedente)}</button>` : ''}`;
}

function quiz(b, ctx) {
  const q = testo(b.testi);
  const domande = flusso('quiz').domande;
  const stato = ctx.stato.quiz;
  const finito = stato.completato || stato.risposte.length === domande.length;
  return finito ? esito(domande, stato, q) : domanda(domande, stato, q);
}

export const BLOCCHI_QUIZ = { quiz };
