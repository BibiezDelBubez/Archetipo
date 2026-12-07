import { flusso, tuttiIFlussi } from './dati.js';

/** I flussi a nodi (controllo arco, riconosci arco): il quiz ha un'altra forma e sta in model/quiz.js. */
export function ottieniTuttiIFlussi() {
  return Object.fromEntries(Object.entries(tuttiIFlussi()).filter(([, f]) => Array.isArray(f.nodi)));
}

/** Un flusso per nome del file (contenuti/flussi/<nome>.yaml) o per id interno. */
export function ottieniFlusso(nome) {
  const tutti = ottieniTuttiIFlussi();
  if (tutti[nome]) return tutti[nome];
  return Object.values(tutti).find((f) => f.id === nome) ?? flusso(nome);
}

export function ottieniNodo(nomeFlusso, nodoId) {
  return ottieniFlusso(nomeFlusso).nodi.find((n) => n.id === nodoId) ?? null;
}

/**
 * Validatore formale del grafo decisionale:
 * - nodo iniziale valido
 * - ogni nodo raggiungibile dal nodo iniziale
 * - ogni percorso termina in un esito
 */
export function validaFlusso(flussoDati) {
  const nodiMap = new Map(flussoDati.nodi.map((n) => [n.id, n]));
  const startId = flussoDati.nodo_iniziale;
  if (!nodiMap.has(startId)) {
    return { valido: false, errore: `Nodo iniziale "${startId}" non presente nei nodi del flusso` };
  }

  const visitati = new Set();
  const coda = [startId];
  while (coda.length > 0) {
    const currId = coda.shift();
    if (visitati.has(currId)) continue;
    visitati.add(currId);

    const nodo = nodiMap.get(currId);
    if (!nodo) {
      return { valido: false, errore: `Riferimento a nodo inesistente: "${currId}"` };
    }

    for (const opz of nodo.opzioni) {
      if (opz.nodo_successivo) {
        if (!nodiMap.has(opz.nodo_successivo)) {
          return { valido: false, errore: `Nodo ${currId} punta a nodo inesistente "${opz.nodo_successivo}"` };
        }
        coda.push(opz.nodo_successivo);
      } else if (!opz.esito) {
        return { valido: false, errore: `Opzione in ${currId} priva sia di nodo_successivo che di esito (vicolo cieco)` };
      }
    }
  }

  for (const n of flussoDati.nodi) {
    if (!visitati.has(n.id)) {
      return { valido: false, errore: `Nodo orfano non raggiungibile dall'inizio: "${n.id}"` };
    }
  }

  return { valido: true, nodiRaggiunti: visitati.size };
}

/**
 * Stato di un flusso mentre l'utente lo percorre: il nodo corrente, i nodi già attraversati e,
 * a fine percorso, l'esito scelto. Sono tutti id, così lo stato resta semplice e si può salvare.
 */
export function statoIniziale(nomeFlusso) {
  return { nodoId: ottieniFlusso(nomeFlusso).nodo_iniziale, storico: [], esito: null };
}

/** Sceglie l'opzione `indice` del nodo corrente: porta al nodo successivo o all'esito. */
export function scegli(nomeFlusso, stato, indice) {
  const opzione = ottieniNodo(nomeFlusso, stato.nodoId)?.opzioni?.[indice];
  if (!opzione) return stato;
  const storico = [...stato.storico, stato.nodoId];
  if (opzione.nodo_successivo) return { nodoId: opzione.nodo_successivo, storico, esito: null };
  return { nodoId: stato.nodoId, storico, esito: opzione.esito ?? null };
}

/** Torna al passo precedente. */
export function indietro(stato) {
  if (stato.storico.length === 0) return stato;
  const storico = stato.storico.slice(0, -1);
  if (stato.esito) return { nodoId: stato.nodoId, storico, esito: null };
  return { nodoId: stato.storico[stato.storico.length - 1], storico, esito: null };
}
