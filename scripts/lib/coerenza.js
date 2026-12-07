import { vociConGaranzie, mesiDa } from './contenuti.js';

/**
 * I controlli di coerenza tra i contenuti. Ognuno restituisce l'elenco dei problemi (vuoto = tutto a posto).
 * Li usano sia `npm run check` (scripts/check-data.js) sia i test (tests/data/coerenza.test.js):
 * un controllo scritto una volta sola.
 */
const SEZIONI = ['fatti', 'flussi'];

export function idDuplicati(contenuti) {
  const problemi = [];
  const visti = new Map();
  function scorri(nodo, file) {
    if (Array.isArray(nodo)) return nodo.forEach((v) => scorri(v, file));
    if (!nodo || typeof nodo !== 'object') return;
    if (typeof nodo.id === 'string') {
      if (visti.has(nodo.id)) problemi.push(`ID DUPLICATO: "${nodo.id}" trovato in ${file} e prima in ${visti.get(nodo.id)}`);
      else visti.set(nodo.id, file);
    }
    // `fonti` contiene riferimenti a fatti/fonti.yaml, non voci con un id proprio
    for (const [chiave, v] of Object.entries(nodo)) if (chiave !== 'fonti') scorri(v, file);
  }
  for (const sezione of SEZIONI) {
    for (const [nome, dati] of Object.entries(contenuti[sezione])) scorri(dati, `${sezione}/${nome}`);
  }
  return problemi;
}

/** Le fonti citate esistono in fatti/fonti.yaml e ogni fonte dichiarata è citata almeno una volta. */
export function fontiNonCoerenti(contenuti) {
  const problemi = [];
  const dichiarate = new Set(contenuti.fatti.fonti.map((f) => f.id));
  const citate = new Set();
  for (const { voce } of vociConGaranzie(contenuti)) {
    for (const f of voce.fonti ?? []) citate.add(f.id);
  }
  for (const id of citate) {
    if (!dichiarate.has(id)) problemi.push(`FONTE NON TROVATA: "${id}" è citata nei contenuti ma non è definita in fatti/fonti.yaml`);
  }
  for (const id of dichiarate) {
    if (!citate.has(id)) problemi.push(`FONTE NON USATA: "${id}" è dichiarata in fatti/fonti.yaml ma non è mai citata`);
  }
  return problemi;
}

/** La matrice ha una casella per ogni divisione x disciplina di gara. */
export function matriceIncompleta(contenuti) {
  const disciplineDiGara = ['disc-targa-outdoor', 'disc-targa-indoor', 'disc-campagna', 'disc-tiro-3d', 'disc-run-archery'];
  const { divisioni, matrice } = contenuti.fatti;
  const combinazioni = new Set(matrice.map((m) => `${m.divisione_id}_${m.disciplina_id}`));
  return divisioni.flatMap((d) =>
    disciplineDiGara
      .filter((disc) => !combinazioni.has(`${d.id}_${disc}`))
      .map((disc) => `MATRICE INCOMPLETA: manca divisione="${d.id}" disciplina="${disc}"`)
  );
}

/** Ogni arco rimanda solo a divisioni che esistono. */
export function riferimentiArchi(contenuti) {
  const divisioni = new Set(contenuti.fatti.divisioni.map((d) => d.id));
  return contenuti.fatti.archi.flatMap((arco) =>
    arco.divisioni_possibili
      .filter((d) => !divisioni.has(d))
      .map((d) => `Arco ${arco.id} fa riferimento a divisione sconosciuta ${d}`)
  );
}

/** Voci non verificate da più di 12 mesi (solo avviso, non errore). */
export function dateVecchie(contenuti) {
  return [...vociConGaranzie(contenuti)]
    .filter(({ voce }) => voce.verificato && mesiDa(voce.verificato) > 12)
    .map(({ file, voce }) => `AVVISO REVISIONE (>12 mesi): "${voce.id || 'anonimo'}" in ${file} verificato il ${voce.verificato}`);
}
