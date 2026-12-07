import { fatti } from './dati.js';
import { formattaNumero } from './formato.js';
import { t } from './interfaccia.js';

// Parametri di calcolo: contenuti/fatti/misure.yaml
const parametri = fatti('misure').parametri;


/**
 * Normalizza un valore numerico in ingresso, supportando stringhe con virgola o punto
 */
export function normalizzaNumero(val) {
  if (typeof val === 'number') {
    if (isNaN(val)) throw new Error(t('errori.valore_non_numerico'));
    return val;
  }
  if (typeof val !== 'string') {
    throw new Error(t('errori.tipo_non_valido'));
  }
  const clean = val.trim().replace(',', '.');
  if (clean === '') throw new Error(t('errori.campo_vuoto'));
  const num = parseFloat(clean);
  if (isNaN(num)) throw new Error(t('errori.valore_non_valido', { valore: val }));
  return num;
}

/**
 * 1. Stima dell'allungo: apertura braccia (cm) / 2.5 / 2.54 (pollici)
 */
export function stimaAllungo(aperturaBracciaCm) {
  const cm = normalizzaNumero(aperturaBracciaCm);
  const limiti = parametri.allungo.limiti_input_apertura_cm;
  if (cm < limiti.min || cm > limiti.max) {
    throw new Error(t('errori.apertura_fuori_scala', { min: limiti.min, max: limiti.max }));
  }
  const pollici = (cm / parametri.allungo.divisore_apertura_braccia) / parametri.conversione.cm_per_pollice;
  const arrotondato = Math.round(pollici * 10) / 10;
  return {
    pollici: arrotondato,
    allungoPollici: arrotondato,
    polliciIntero: Math.round(pollici),
    cm: Math.round((cm / parametri.allungo.divisore_apertura_braccia) * 10) / 10,
    allungoCm: Math.round((cm / parametri.allungo.divisore_apertura_braccia) * 10) / 10,
    testo: `circa ${Math.round(pollici)}"`
  };
}

/**
 * 2. Conversione Allungo FITArco -> AMO (FITArco + 1.75")
 */
export function allungoFitartoAdAmo(allungoFitartoPollici) {
  const f = normalizzaNumero(allungoFitartoPollici);
  const limiti = parametri.allungo.limiti_input_allungo_pollici;
  if (f < limiti.min || f > limiti.max) {
    throw new Error(t('errori.allungo_fuori_intervallo', { min: limiti.min, max: limiti.max }));
  }
  const amo = f + parametri.allungo.offset_amo_pollici;
  return Math.round(amo * 100) / 100;
}

/**
 * Conversione Allungo AMO -> FITArco (AMO - 1.75")
 */
export function allungoAmoAFitarco(allungoAmoPollici) {
  const amo = normalizzaNumero(allungoAmoPollici);
  const limiti = parametri.allungo.limiti_input_allungo_pollici;
  if (amo < limiti.min || amo > limiti.max) {
    throw new Error(t('errori.allungo_fuori_intervallo', { min: limiti.min, max: limiti.max }));
  }
  return Math.round((amo - parametri.allungo.offset_amo_pollici) * 100) / 100;
}

/**
 * 3. Lunghezza arco consigliata da allungo AMO
 */
export function lunghezzaArcoConsigliata(allungoAmoPollici) {
  const amo = normalizzaNumero(allungoAmoPollici);
  const formulaBase = Math.round(amo) + parametri.lunghezza_arco.offset_formula_pollici;

  const tabella = parametri.lunghezza_arco.tabella_allungo_lunghezza;
  let trovato = null;
  for (const riga of tabella) {
    if (amo >= riga.min_allungo && amo <= riga.max_allungo) {
      trovato = riga;
      break;
    }
  }

  return {
    formulaBasePollici: formulaBase,
    lunghezzaConsigliataPollici: formulaBase,
    consigliata: `${formulaBase}"`,
    lunghezzaConsigliataIntervallo: trovato ? trovato.lunghezza_consigliata : `${formulaBase}"`,
    intervalloTabella: trovato ? trovato.lunghezza_consigliata : `${formulaBase}"`,
    testo: `${formulaBase}"`
  };
}

/**
 * 4. Combinazione Riser + Flettenti
 */
export function lunghezzaRiserEFlettenti(riserPollici, tagliaFlettenti) {
  const riser = normalizzaNumero(riserPollici);
  const taglia = String(tagliaFlettenti).trim().toUpperCase();
  if (!['S', 'M', 'L'].includes(taglia)) {
    throw new Error(t('errori.taglia_flettenti'));
  }

  const chiaveRiser = `riser_${Math.round(riser)}`;
  const tabella = parametri.lunghezza_arco.riser_flettenti[chiaveRiser];
  if (!tabella || typeof tabella[taglia] !== 'number') {
    throw new Error(t('errori.riser_non_supportato', { riser }));
  }

  return tabella[taglia];
}


/**
 * 5. Libbraggio vero al tuo allungo
 * Mostra un intervallo (es. 23-24 lb)
 */
export function libbraggioVero(libbraggioScritto, allungoAmo, riserPollici = 25) {
  let scritto = libbraggioScritto;
  let allungo = allungoAmo;
  let riser = riserPollici;

  if (typeof libbraggioScritto === 'object' && libbraggioScritto !== null) {
    scritto = libbraggioScritto.libbraggioNominaleLb ?? libbraggioScritto.libbre;
    allungo = libbraggioScritto.allungoEffettivoPollici ?? libbraggioScritto.allungo;
    riser = libbraggioScritto.lunghezzaRiserEffettivoPollici ?? libbraggioScritto.riser ?? 25;
  }

  const scrittoNum = normalizzaNumero(scritto);
  const allungoNum = normalizzaNumero(allungo);
  const riserNum = normalizzaNumero(riser);

  const limiti = parametri.libbraggio.limiti_input_libbre;
  if (scrittoNum < limiti.min || scrittoNum > limiti.max) {
    throw new Error(t('errori.libbraggio_non_valido', { min: limiti.min, max: limiti.max }));
  }

  const diffPollici = allungoNum - parametri.libbraggio.allungo_riferimento_amo_pollici;
  let correzioneRiser = 0;
  if (Math.round(riserNum) === 23) {
    correzioneRiser = parametri.libbraggio.variazione_riser_23_pollici;
  }

  const pMin = scrittoNum + diffPollici * parametri.libbraggio.variazione_libbre_per_pollice_min + correzioneRiser;
  const pMax = scrittoNum + diffPollici * parametri.libbraggio.variazione_libbre_per_pollice_max + correzioneRiser;

  const minArrotondato = Math.round(Math.min(pMin, pMax));
  const maxArrotondato = Math.round(Math.max(pMin, pMax));

  return {
    min: minArrotondato,
    max: maxArrotondato,
    intervallo: `${minArrotondato}-${maxArrotondato} lb`,
    intervalloStimatoLb: `${minArrotondato}-${maxArrotondato}`,
    variazioneRiserLb: correzioneRiser,
    avviso: t('avvisi_calcolo.stima_libbraggio')
  };
}

/**
 * 6. Compound holding weight (peso di tenuta)
 */
export function compoundHoldingWeight(piccoLibbre, letOffPercentuale) {
  const picco = normalizzaNumero(piccoLibbre);
  const letOff = normalizzaNumero(letOffPercentuale);

  if (picco <= 0 || letOff < 0 || letOff > 100) {
    throw new Error(t('errori.parametri_compound'));
  }

  const holding = picco * (1 - letOff / 100);
  return Math.round(holding * 10) / 10;
}

/**
 * 7. Compound peso corretto per selezione spine (tabella Easton)
 */
export function compoundPesoCorrettoSpine(piccoLibbre, puntaGrani = 100, braceHeightPollici = 7, rilascioConDita = false) {
  let peso = normalizzaNumero(piccoLibbre);
  const punta = normalizzaNumero(puntaGrani);
  const brace = normalizzaNumero(braceHeightPollici);

  if (punta > parametri.compound.punta_riferimento_grani) {
    const eccedenza = punta - parametri.compound.punta_riferimento_grani;
    const passi25 = eccedenza / 25;
    peso += passi25 * parametri.compound.correzione_punta_libbre_per_25grani;
  }

  if (brace < 6.5) {
    peso += parametri.compound.correzione_brace_sotto_6_5_libbre;
  }

  if (rilascioConDita) {
    peso += parametri.compound.correzione_rilascio_dita_libbre;
  }

  return Math.round(peso * 10) / 10;
}

/**
 * 8. Spine frecce di legno (in libbre)
 */
export function spineLegno(libbraggioVeroVal, lunghezzaFrecciaPollici, puntaGrani = 125, tipoFinestra = 'longbow_moderno') {
  const libbre = normalizzaNumero(libbraggioVeroVal);
  const lunghezza = normalizzaNumero(lunghezzaFrecciaPollici);
  const punta = normalizzaNumero(puntaGrani);

  const diffPollici = lunghezza - parametri.spine_legno.lunghezza_base_pollici;
  const aggLunghezza = diffPollici * parametri.spine_legno.variazione_per_pollice_libbre;

  let aggPuntaMin = 0;
  let aggPuntaMax = 0;
  if (punta > parametri.spine_legno.punta_base_grani) {
    const passi25 = (punta - parametri.spine_legno.punta_base_grani) / 25;
    aggPuntaMin = passi25 * parametri.spine_legno.variazione_per_25_grani_min_libbre;
    aggPuntaMax = passi25 * parametri.spine_legno.variazione_per_25_grani_max_libbre;
  }

  const corrFinestra = parametri.spine_legno.correzione_finestra[tipoFinestra] || { min: 5, max: 10 };

  const totMin = Math.round(libbre + aggLunghezza + aggPuntaMin + corrFinestra.min);
  const totMax = Math.round(libbre + aggLunghezza + aggPuntaMax + corrFinestra.max);

  const baseFasciaMin = Math.floor(totMin / 5) * 5;
  const baseFasciaMax = Math.ceil(totMax / 5) * 5;

  return {
    min: totMin,
    max: totMax,
    intervalloCommerciale: `${baseFasciaMin}-${baseFasciaMax}#`,
    avviso: t('avvisi_calcolo.regola_spine')
  };
}

/**
 * 9. FOC (Front of Center) in percentuale
 */
export function calcolaFOC(lunghezzaTotalePollici, puntoEquilibrioDallaCoccaPollici) {
  const L = normalizzaNumero(lunghezzaTotalePollici);
  const PE = normalizzaNumero(puntoEquilibrioDallaCoccaPollici);

  if (L <= 0 || PE <= 0 || PE > L) {
    throw new Error(t('errori.misure_foc'));
  }

  const foc = ((PE - L / 2) / L) * 100;
  return Math.round(foc * 10) / 10;
}

/**
 * 10. Conversioni di unità
 */
export function polliciACentimetri(pollici) {
  return Math.round(normalizzaNumero(pollici) * parametri.conversione.cm_per_pollice * 100) / 100;
}

export function centimetriAPollici(cm) {
  return Math.round((normalizzaNumero(cm) / parametri.conversione.cm_per_pollice) * 100) / 100;
}

export function libbreAChilogrammi(lb) {
  return Math.round(normalizzaNumero(lb) * parametri.conversione.kg_per_libbra * 100) / 100;
}

export function chilogrammiALibbre(kg) {
  return Math.round((normalizzaNumero(kg) / parametri.conversione.kg_per_libbra) * 100) / 100;
}

export function graniAGrammi(grani) {
  return Math.round(normalizzaNumero(grani) * parametri.conversione.grammi_per_grano * 1000) / 1000;
}

export function grammiAGrani(g) {
  return Math.round(normalizzaNumero(g) / parametri.conversione.grammi_per_grano);
}

// Alias espliciti in italiano coerenti con le viste
export const calcolaAllungoAmoDaFitarco = allungoFitartoAdAmo;
export const calcolaAllungoDaAperturaBraccia = stimaAllungo;
export const calcolaLunghezzaArcoConsigliata = lunghezzaArcoConsigliata;
export const calcolaCombinazioneRiserFlettenti = lunghezzaRiserEFlettenti;
export const calcolaLibbraggioEffettivo = libbraggioVero;
export const calcolaPesoTenutaCompound = compoundHoldingWeight;
export const calcolaPesoCorrettoCompound = compoundPesoCorrettoSpine;
export const calcolaSpineLegno = spineLegno;
export const calcolaFoc = calcolaFOC;
export const formattaNumeroItaliano = formattaNumero;
export { formattaNumero };

