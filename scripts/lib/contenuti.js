/**
 * Lettura unica della cartella contenuti/ (regola 3.1: un solo posto che sa com'è fatta).
 * La usano build-data, i controlli, il confronto delle pagine e i test.
 *
 *   contenuti/fatti/*.yaml      fatti strutturati        -> fatti[nome]
 *   contenuti/flussi/*.yaml     diagrammi e quiz         -> flussi[nome]
 *   contenuti/testi/**\/*.md    testi lunghi (Markdown)  -> testi["nome"]    (testo)
 *   contenuti/testi/**\/*.yaml  testi strutturati        -> testi["nome"]    (oggetto)
 *   contenuti/pagine.yaml       le pagine e i loro blocchi
 *   contenuti/interfaccia.yaml  etichette e messaggi dell'interfaccia
 *   contenuti/versione.yaml     data di versione dei contenuti
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import YAML from 'yaml';

export const CARTELLA = 'contenuti';
/** Dove stanno i file delle immagini (il catalogo è contenuti/fatti/immagini.yaml). */
export const CARTELLA_IMMAGINI = join('public', 'immagini');

const leggiYaml = (percorso) => YAML.parse(readFileSync(percorso, 'utf-8'));

/** Tutti i file di una cartella, anche nelle sottocartelle, con il nome senza estensione (usa "/"). */
function elencaFile(cartella, estensioni) {
  const risultato = [];
  if (!existsSync(cartella)) return risultato;
  const visita = (dir) => {
    for (const voce of readdirSync(dir).sort()) {
      const intero = join(dir, voce);
      if (statSync(intero).isDirectory()) {
        visita(intero);
      } else if (estensioni.some((e) => voce.endsWith(e))) {
        const nome = relative(cartella, intero).replace(/\\/g, '/').replace(/\.[^.]+$/, '');
        risultato.push({ nome, percorso: intero });
      }
    }
  };
  visita(cartella);
  return risultato;
}

function leggiCartellaYaml(cartella) {
  return Object.fromEntries(elencaFile(cartella, ['.yaml', '.yml']).map(({ nome, percorso }) => [nome, leggiYaml(percorso)]));
}

/** I nomi dei file immagine presenti in public/immagini/ (senza i file nascosti, come .gitkeep). */
export function fileImmagini(radice = process.cwd()) {
  const cartella = join(radice, CARTELLA_IMMAGINI);
  return existsSync(cartella) ? readdirSync(cartella).filter((n) => !n.startsWith('.')).sort() : [];
}

/** Elenco dei file di una sezione (serve ai controlli per dire "in quale file"). */
export function fileDellaSezione(sezione, radice = process.cwd()) {
  return elencaFile(join(radice, CARTELLA, sezione), ['.yaml', '.yml', '.md']);
}

export function leggiContenuti(radice = process.cwd()) {
  const base = join(radice, CARTELLA);
  const testi = {};
  for (const { nome, percorso } of elencaFile(join(base, 'testi'), ['.md', '.yaml', '.yml'])) {
    testi[nome] = percorso.endsWith('.md') ? readFileSync(percorso, 'utf-8').trim() : leggiYaml(percorso);
  }
  return {
    fatti: leggiCartellaYaml(join(base, 'fatti')),
    flussi: leggiCartellaYaml(join(base, 'flussi')),
    testi,
    pagine: leggiYaml(join(base, 'pagine.yaml')),
    interfaccia: leggiYaml(join(base, 'interfaccia.yaml')),
    versione: leggiYaml(join(base, 'versione.yaml'))
  };
}

/**
 * Tutte le "voci con garanzie" di fatti e flussi: ogni oggetto che porta `fonti` o `etichetta`
 * (una voce di un elenco, il `meta` di un file, un ramo di parametri…).
 * Restituisce { file, voce } dove file è per esempio "fatti/archi".
 */
export function* vociConGaranzie(contenuti) {
  function* scendi(nodo, file) {
    if (Array.isArray(nodo)) {
      for (const v of nodo) yield* scendi(v, file);
    } else if (nodo && typeof nodo === 'object') {
      if (nodo.fonti || nodo.etichetta) yield { file, voce: nodo };
      for (const v of Object.values(nodo)) yield* scendi(v, file);
    }
  }
  for (const sezione of ['fatti', 'flussi']) {
    for (const [nome, contenuto] of Object.entries(contenuti[sezione])) yield* scendi(contenuto, `${sezione}/${nome}`);
  }
}

/** Mesi passati da una data "AAAA-MM" a oggi. */
export function mesiDa(verificato, oggi = new Date()) {
  const [anno, mese] = verificato.split('-').map(Number);
  return (oggi.getFullYear() - anno) * 12 + (oggi.getMonth() + 1 - mese);
}
