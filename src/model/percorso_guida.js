import { pagine } from './dati.js';
import { datoInterfaccia } from './interfaccia.js';

/**
 * Il percorso: i passi del manuale, nell'ordine in cui stanno in contenuti/pagine.yaml.
 * Un passo è una pagina con il campo `parte`. I numeri non sono scritti da nessuna parte:
 * si contano qui, quindi inserire o spostare una pagina li aggiorna da soli.
 * Le pagine con `senza_numero: true` (per esempio "Prima di toccare l'arco") fanno parte del percorso ma non hanno numero.
 *
 * Funzioni pure: `elenco` è l'elenco delle pagine (di norma quello di pagine.yaml; nei test se ne passa uno finto).
 * @returns {Array<{id: string, titolo: string, parte: string, inUnaRiga: string, numero: number|null, totale: number, prima: string[]}>}
 */
export function passiDelPercorso(elenco = pagine()) {
  const passi = elenco.filter((p) => p.parte);
  const totale = passi.filter((p) => !p.senza_numero).length;
  let contati = 0;
  return passi.map((p) => ({
    id: p.id,
    titolo: p.titolo,
    parte: p.parte,
    inUnaRiga: p.in_una_riga ?? '',
    numero: p.senza_numero ? null : ++contati,
    totale,
    prima: p.prima ?? []
  }));
}

/** Il passo con questo id, o undefined se la pagina non è un passo del percorso. */
export const passoDi = (id, elenco = pagine()) => passiDelPercorso(elenco).find((p) => p.id === id);

/** Il passo prima e il passo dopo (null ai due estremi). */
export function vicini(id, elenco = pagine()) {
  const passi = passiDelPercorso(elenco);
  const i = passi.findIndex((p) => p.id === id);
  if (i < 0) return { precedente: null, successivo: null };
  return { precedente: passi[i - 1] ?? null, successivo: passi[i + 1] ?? null };
}

/** I passi che conviene aver letto prima di questo e che non sono ancora stati letti. */
export function passiDaLeggerePrima(id, lette = [], elenco = pagine()) {
  const passi = passiDelPercorso(elenco);
  const questo = passi.find((p) => p.id === id);
  if (!questo) return [];
  return questo.prima.map((pid) => passi.find((p) => p.id === pid)).filter((p) => p && !lette.includes(p.id));
}

/** La pagina di una sezione della barra in basso (per esempio la mappa, per la sezione "percorso"). */
export const paginaDellaSezione = (sezione) => datoInterfaccia('guscio.barra').find((v) => v.sezione === sezione)?.pagina;

/** La sezione della barra in basso a cui appartiene una pagina (home, percorso, strumenti, quaderno, altro). */
export const sezioneDi = (id, elenco = pagine()) => elenco.find((p) => p.id === id)?.sezione;
