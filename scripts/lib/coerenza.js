import { vociConGaranzie, mesiDa, fileImmagini } from './contenuti.js';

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

/**
 * Dove si usa ogni immagine del catalogo: Map id -> elenco di posti ("pagina archi", "fatti/archi: arco-selfbow").
 * Le immagini si citano in due modi: dal blocco `immagine` di una pagina (campo `id`) e dal campo `immagine` di una voce.
 */
export function usiDelleImmagini(contenuti) {
  const usi = new Map();
  const segna = (id, dove) => usi.set(id, [...(usi.get(id) ?? []), dove]);
  function cercaNelleVoci(nodo, file, idVoce = '') {
    if (Array.isArray(nodo)) return nodo.forEach((v) => cercaNelleVoci(v, file, idVoce));
    if (!nodo || typeof nodo !== 'object') return;
    if (typeof nodo.immagine === 'string') segna(nodo.immagine, `${file}: ${nodo.id ?? idVoce}`);
    for (const v of Object.values(nodo)) cercaNelleVoci(v, file, nodo.id ?? idVoce);
  }
  for (const sezione of SEZIONI) {
    for (const [nome, dati] of Object.entries(contenuti[sezione])) {
      if (sezione !== 'fatti' || nome !== 'immagini') cercaNelleVoci(dati, `${sezione}/${nome}`);
    }
  }
  for (const pagina of contenuti.pagine) {
    (function cercaNeiBlocchi(nodo) {
      if (Array.isArray(nodo)) return nodo.forEach(cercaNeiBlocchi);
      if (!nodo || typeof nodo !== 'object') return;
      if (nodo.tipo === 'immagine') segna(nodo.id, `pagina ${pagina.id}`);
      Object.values(nodo).forEach(cercaNeiBlocchi);
    })(pagina.blocchi);
  }
  return usi;
}

/**
 * Le immagini: ogni id citato esiste, ogni voce del catalogo è usata, le miniature stanno sulle schede e le figure nei blocchi,
 * ogni file del catalogo esiste e ogni file in public/immagini/ ha la sua voce, il formato del file è tra quelli previsti,
 * e un file preso da fuori porta autore e licenza (oppure è dell'autore: `propria: true`).
 * @param {object} contenuti
 * @param {string[]} [fileSuDisco] i nomi dei file in public/immagini/ (di norma si leggono dal disco)
 */
export function riferimentiImmagini(contenuti, fileSuDisco = fileImmagini()) {
  const problemi = [];
  const catalogo = new Map(contenuti.fatti.immagini.map((i) => [i.id, i]));
  const usi = usiDelleImmagini(contenuti);
  for (const [id, posti] of usi) {
    const voce = catalogo.get(id);
    if (!voce) {
      problemi.push(`IMMAGINE NON TROVATA: "${id}" è citata (${posti.join('; ')}) ma non è in fatti/immagini.yaml`);
      continue;
    }
    for (const posto of posti) {
      const inUnaPagina = posto.startsWith('pagina ');
      if (inUnaPagina && voce.uso !== 'grande') problemi.push(`IMMAGINE "${id}": è una miniatura ma ${posto} la mostra come figura intera`);
      if (!inUnaPagina && voce.uso !== 'miniatura') problemi.push(`IMMAGINE "${id}": è una figura intera ma ${posto} la usa come miniatura`);
    }
  }
  for (const [id, voce] of catalogo) {
    if (!usi.has(id)) problemi.push(`IMMAGINE NON USATA: "${id}" è nel catalogo ma nessuna pagina o voce la cita`);
    if (!voce.file) continue;
    if (!fileSuDisco.includes(voce.file)) problemi.push(`IMMAGINE "${id}": il file "${voce.file}" non c'è in public/immagini/`);
    const estensione = voce.file.split('.').pop();
    if (!voce.formati.includes(estensione)) problemi.push(`IMMAGINE "${id}": il formato "${estensione}" non è tra quelli previsti (${voce.formati.join(', ')})`);
    if (!voce.propria && !voce.credito) problemi.push(`IMMAGINE "${id}" (${voce.file}): un file preso da fuori vuole autore, licenza e indirizzo (credito); se è dell'autore, propria: true`);
  }
  const conFile = new Set(contenuti.fatti.immagini.map((i) => i.file).filter(Boolean));
  for (const nome of fileSuDisco) {
    if (!conFile.has(nome)) problemi.push(`IMMAGINE SENZA VOCE: public/immagini/${nome} non è indicato da nessuna voce di fatti/immagini.yaml`);
  }
  return problemi;
}
