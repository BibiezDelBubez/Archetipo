/**
 * Formattazione dei numeri all'italiana: un solo posto per la virgola decimale (regola 3.5).
 * Nessuna dipendenza: lo usano anche gli script di controllo.
 */

/** Sostituisce il punto decimale con la virgola. */
export function virgolaItaliana(testo) {
  return String(testo).replace('.', ',');
}

/** Numero con un numero fisso di decimali (es. 26,5). Testo vuoto se non è un numero. */
export function formattaNumero(val, decimali = 1) {
  if (typeof val !== 'number' || isNaN(val)) return '';
  return virgolaItaliana(val.toFixed(decimali));
}

/** Numero com'è, senza decimali inutili (es. 60 oppure 1,75). */
export function formattaNumeroLibero(val) {
  return virgolaItaliana(val);
}
