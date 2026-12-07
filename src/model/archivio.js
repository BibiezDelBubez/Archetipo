/**
 * Modulo unico per la gestione dei dati personali in localStorage
 * Rispetta le regole 2.2 e 7.5 di AGENTS.md
 */

import { t } from './interfaccia.js';

const STORAGE_KEY = 'archetipo_profilo_personale';
const CHIAVE_PAGINE_LETTE = 'archetipo_pagine_lette';

const PROFILO_DEFAULT = {
  versione: '1.0',
  dataAggiornamento: null,
  datiFisici: {
    altezzaCm: null,
    aperturaBracciaCm: null,
    allungoAmoPollici: null,
    occhioDominante: 'destro',
    manoTiro: 'destra'
  },
  attrezzatura: {
    tipoArco: '',
    lunghezzaArcoPollici: null,
    lunghezzaRiserPollici: null,
    misuraFlettenti: '',
    libbraggioNominaleLb: null,
    allungoTargaNominalePollici: 28,
    libbraggioEffettivoStimatoLb: null
  },
  frecce: {
    materiale: '',
    lunghezzaAstaPollici: null,
    spine: '',
    pesoPuntaGrani: null,
    tipoImpennaggio: ''
  },
  noteTiro: []
};

/**
 * Carica il profilo dell'arciere da localStorage
 * @returns {object} Profilo arciere
 */
export function caricaProfilo() {
  try {
    if (typeof localStorage === 'undefined') {
      return structuredClone(PROFILO_DEFAULT);
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return structuredClone(PROFILO_DEFAULT);
    }
    const parsed = JSON.parse(raw);
    return { ...structuredClone(PROFILO_DEFAULT), ...parsed };
  } catch (err) {
    console.warn('Errore lettura da localStorage:', err);
    return structuredClone(PROFILO_DEFAULT);
  }
}

/**
 * Salva il profilo dell'arciere in localStorage
 * @param {object} profilo
 */
export function salvaProfilo(profilo) {
  try {
    if (typeof localStorage === 'undefined') return;
    const toSave = {
      ...profilo,
      dataAggiornamento: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    return true;
  } catch (err) {
    console.error('Errore salvataggio in localStorage:', err);
    return false;
  }
}

/**
 * Esporta il profilo personale come stringa JSON formattata
 * @returns {string} JSON del profilo
 */
export function esportaProfiloJSON() {
  const profilo = caricaProfilo();
  return JSON.stringify(profilo, null, 2);
}

/**
 * Importa un profilo da stringa JSON validandone la struttura di base
 * @param {string} jsonString
 * @returns {{ successo: boolean, messaggio: string, profilo?: object }}
 */
export function importaProfiloJSON(jsonString) {
  try {
    const obj = JSON.parse(jsonString);
    if (!obj || typeof obj !== 'object') {
      return { successo: false, messaggio: t('messaggi.import_formato_non_valido') };
    }
    const merged = {
      ...structuredClone(PROFILO_DEFAULT),
      ...obj,
      dataAggiornamento: new Date().toISOString()
    };
    salvaProfilo(merged);
    return { successo: true, messaggio: t('messaggi.import_riuscita'), profilo: merged };
  } catch (err) {
    return { successo: false, messaggio: t('messaggi.import_errore', { dettaglio: err.message }) };
  }
}

/**
 * Cancella i dati personali da localStorage ripristinando il profilo vuoto
 */
export function resettaProfilo() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(CHIAVE_PAGINE_LETTE);
    }
    return structuredClone(PROFILO_DEFAULT);
  } catch (err) {
    console.error('Errore reset localStorage:', err);
    return structuredClone(PROFILO_DEFAULT);
  }
}

/**
 * Imposta un valore dentro il profilo dato il suo percorso ("datiFisici.altezzaCm").
 * Serve al Quaderno: i campi del modulo sono elencati in contenuti/testi/quaderno.yaml.
 */
export function impostaValore(profilo, percorso, valore) {
  const pezzi = percorso.split('.');
  const ultimo = pezzi.pop();
  let nodo = profilo;
  for (const pezzo of pezzi) nodo = nodo[pezzo];
  nodo[ultimo] = valore;
}

/** Legge un valore del profilo dal suo percorso; '' se manca. */
export function leggiValore(profilo, percorso) {
  return percorso.split('.').reduce((nodo, pezzo) => nodo?.[pezzo], profilo) ?? '';
}

/** Gli id delle pagine del percorso già lette (servono ai ✓ della mappa e alla striscia "prima ti conviene"). */
export function caricaPagineLette() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const lette = JSON.parse(localStorage.getItem(CHIAVE_PAGINE_LETTE) ?? '[]');
    return Array.isArray(lette) ? lette : [];
  } catch (err) {
    console.warn('Errore lettura delle pagine lette:', err);
    return [];
  }
}

/** Segna come lette una o più pagine. */
export function segnaPagineLette(ids) {
  try {
    if (typeof localStorage === 'undefined') return;
    const lette = new Set(caricaPagineLette());
    for (const id of ids) lette.add(id);
    localStorage.setItem(CHIAVE_PAGINE_LETTE, JSON.stringify([...lette]));
  } catch (err) {
    console.error('Errore salvataggio delle pagine lette:', err);
  }
}
