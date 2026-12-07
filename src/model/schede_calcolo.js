import {
  calcolaAllungoAmoDaFitarco,
  calcolaAllungoDaAperturaBraccia,
  calcolaLunghezzaArcoConsigliata,
  calcolaCombinazioneRiserFlettenti,
  calcolaLibbraggioEffettivo,
  calcolaPesoTenutaCompound,
  calcolaPesoCorrettoCompound,
  calcolaSpineLegno
} from './calcolatori.js';
import { formattaNumero } from './formato.js';
import { testo } from './dati.js';

/**
 * Collega ogni scheda di contenuti/testi/calcolatori.yaml alla sua formula.
 * Ogni voce riceve lo stato dei campi e restituisce i valori da inserire nel testo del risultato
 * ({{$nome}} nel `formato` della scheda). Se i dati non vanno bene la formula lancia un errore.
 *
 * I valori sono gli stessi che mostrava prima la pagina: dove la formula non restituisce il
 * campo atteso il valore è vuoto (vedi PIANO-CORREZIONI, K7).
 */
const conSegno = (v) => formattaNumero(v > 0 ? '+' + v : v);

export const CALCOLI = {
  'allungo-amo': (s) => ({
    allungo: formattaNumero(calcolaAllungoAmoDaFitarco(s.fitarcoInput).allungoAmoPollici)
  }),

  'allungo-braccia': (s) => {
    const r = calcolaAllungoDaAperturaBraccia(s.bracciaInput);
    return { pollici: formattaNumero(r.allungoPollici), cm: formattaNumero(r.allungoCm) };
  },

  'lunghezza-arco': (s) => {
    const r = calcolaLunghezzaArcoConsigliata(s.allungoPerLunghezzaInput);
    return { pollici: r.lunghezzaConsigliataPollici, intervallo: r.lunghezzaConsigliataIntervallo };
  },

  'riser-flettenti': (s) => ({ totale: calcolaCombinazioneRiserFlettenti(s.riserMisura, s.flettentiMisura) }),

  'libbraggio-effettivo': (s) => {
    const r = calcolaLibbraggioEffettivo({
      libbraggioNominaleLb: s.libbreNominali,
      allungoNominalePollici: s.allungoNominale,
      allungoEffettivoPollici: s.allungoReale,
      lunghezzaRiserNominalePollici: s.riserNominale,
      lunghezzaRiserEffettivoPollici: s.riserReale
    });
    return { intervallo: r.intervalloStimatoLb, variazione: conSegno(r.variazioneRiserLb), riser: s.riserReale };
  },

  'compound-tenuta': (s) => {
    const r = calcolaPesoTenutaCompound(s.compoundPicco, s.compoundLetOff);
    return { tenuta: formattaNumero(r.pesoTenutaLb), letoff: s.compoundLetOff };
  },

  'compound-corretto': (s) => {
    const r = calcolaPesoCorrettoCompound({ libbraggioPiccoLb: s.compoundPiccoCorretto, pesoPuntaGrani: s.compoundPunta });
    return { corretto: formattaNumero(r.pesoCorrettoLb), correzione: conSegno(r.correzioneTotaleLb) };
  },

  'spine-legno': (s) => {
    const r = calcolaSpineLegno({
      tipoArco: s.spineTipoArco,
      libbraggioRealeLb: s.spineLibbre,
      lunghezzaFrecciaPollici: s.spineLunghezza,
      pesoPuntaGrani: s.spinePunta
    });
    return { intervallo: r.intervalloSpineLb, corretto: formattaNumero(r.pesoCorrettoLb) };
  }
};

/** Esito di una scheda: { valori } se il calcolo riesce, { errore } con il messaggio se no. */
export function calcolaScheda(calcolo, stato) {
  try {
    return { valori: CALCOLI[calcolo](stato) };
  } catch (e) {
    return { errore: e.message };
  }
}

/** Tutti i campi di una scheda, in qualunque disposizione (campi, campi_affiancati, colonne). */
export function campiDellaScheda(scheda) {
  return [...(scheda.campi ?? []), ...(scheda.campi_affiancati ?? []), ...(scheda.colonne ?? []).flat()];
}

/** I valori iniziali di tutti i campi dei calcolatori, presi da contenuti/testi/calcolatori.yaml. */
export function statoCalcolatoriIniziale() {
  const stato = {};
  for (const scheda of testo('calcolatori').schede) {
    for (const campo of campiDellaScheda(scheda)) stato[campo.stato] = campo.predefinito;
  }
  return stato;
}
