import { interfaccia } from './dati.js';
import { riempi } from './segnaposto.js';

/** Un elemento qualsiasi di interfaccia.yaml (anche una lista), per percorso; undefined se non esiste. */
export function datoInterfaccia(percorso) {
  let nodo = interfaccia();
  for (const pezzo of percorso.split('.')) nodo = nodo?.[pezzo];
  return nodo;
}

/**
 * Un testo dell'interfaccia (contenuti/interfaccia.yaml), per percorso: t('pulsanti.fonte').
 * I segnaposto {{$nome}} si riempiono con `valori`: t('messaggi.copiato', { nome: 'x' }).
 * Se il percorso non esiste il testo è ⟦percorso⟧, così l'errore si vede subito;
 * `npm run check` controlla che tutti i percorsi usati nel codice esistano.
 */
export function t(percorso, valori) {
  const nodo = datoInterfaccia(percorso);
  if (typeof nodo !== 'string') return `⟦${percorso}⟧`;
  return valori ? riempi(nodo, valori) : nodo;
}
