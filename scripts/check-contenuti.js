import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { leggiContenuti, vociConGaranzie, mesiDa } from './lib/contenuti.js';
import { usiDelleImmagini } from './lib/coerenza.js';
import { BLOCCHI } from '../src/view/pagina.js';

/**
 * Controlla che pagine, testi e interfaccia siano coerenti tra loro e con il codice:
 *  - ogni blocco di pagine.yaml ha un tipo che il codice sa disegnare e punta a file che esistono;
 *  - ogni collegamento porta a una pagina che esiste;
 *  - ogni testo dell'interfaccia usato nel codice (t('…')) esiste in interfaccia.yaml;
 *  - in src/ non resta nessuna frase italiana scritta a mano (i messaggi per chi sviluppa non contano:
 *    console, errori lanciati con throw, esito di validaFlusso).
 * Genera anche COSE-NON-TROVATE.md (voci da verificare), che non si scrive a mano.
 */
const contenuti = leggiContenuti();
let errori = 0;
const errore = (messaggio) => {
  console.error(messaggio);
  errori++;
};

const idPagine = new Set(contenuti.pagine.map((p) => p.id));
const apri = (percorso) => percorso.split('.').reduce((n, pezzo) => n?.[pezzo], contenuti.interfaccia);

// 1. Pagine e blocchi
const collegamentiMarkdown = /\]\(#([a-z0-9-]+)\)/g;
function controllaBlocco(pagina, b, i, prefisso = '') {
  const dove = `pagina "${pagina.id}", ${prefisso}blocco ${i + 1} (${b.tipo})`;
  if (!BLOCCHI[b.tipo]) errore(`${dove}: tipo di blocco sconosciuto`);
  if (b.fatti && !contenuti.fatti[b.fatti]) errore(`${dove}: manca contenuti/fatti/${b.fatti}.yaml`);
  if (b.flusso && !contenuti.flussi[b.flusso]) errore(`${dove}: manca contenuti/flussi/${b.flusso}.yaml`);
  if (b.testi && !contenuti.testi[b.testi]) errore(`${dove}: manca il file in contenuti/testi/ (${b.testi})`);
  if (b.tipo === 'riquadro' && b.testo && typeof contenuti.testi[b.testo] !== 'string') {
    errore(`${dove}: manca contenuti/testi/${b.testo}.md`);
  }
  if (b.avviso && !contenuti.interfaccia.avvisi?.[b.avviso]) errore(`${dove}: avviso "${b.avviso}" non c'è in interfaccia.yaml`);
  for (const c of [...(b.voci ?? []), ...(b.azioni ?? [])]) {
    if (!idPagine.has(c.pagina)) errore(`${dove}: collegamento alla pagina "${c.pagina}", che non esiste`);
  }
  if (b.tipo === 'approfondisci') (b.blocchi ?? []).forEach((sub, j) => controllaBlocco(pagina, sub, j, `blocco ${i + 1} > `));
}
function controllaPagina(pagina) {
  pagina.blocchi.forEach((b, i) => controllaBlocco(pagina, b, i));
  for (const m of JSON.stringify(pagina).matchAll(collegamentiMarkdown)) {
    if (!idPagine.has(m[1])) errore(`pagina "${pagina.id}": collegamento Markdown a "#${m[1]}", che non esiste`);
  }
}
contenuti.pagine.forEach(controllaPagina);
for (const [nome, avviso] of Object.entries(contenuti.interfaccia.avvisi ?? {})) {
  if (avviso.link && !idPagine.has(avviso.link.pagina)) errore(`avviso "${nome}": collegamento alla pagina "${avviso.link.pagina}", che non esiste`);
}

// 1b. Il percorso: le parti esistono, le pagine "prima" esistono e vengono prima, ogni pagina si raggiunge dalla barra o dal percorso
const parti = contenuti.interfaccia.percorso?.parti ?? {};
const barra = contenuti.interfaccia.guscio.barra;
const posizione = new Map(contenuti.pagine.map((p, i) => [p.id, i]));
for (const pagina of contenuti.pagine) {
  if (pagina.parte && !parti[pagina.parte]) errore(`pagina "${pagina.id}": la parte "${pagina.parte}" non è in interfaccia.yaml (percorso.parti)`);
  if (pagina.parte && pagina.sezione !== 'percorso') errore(`pagina "${pagina.id}": un passo del percorso ha sezione "percorso"`);
  for (const prima of pagina.prima ?? []) {
    const passo = contenuti.pagine.find((p) => p.id === prima);
    if (!passo?.parte) errore(`pagina "${pagina.id}": "prima: ${prima}" non è un passo del percorso`);
    else if (posizione.get(prima) >= posizione.get(pagina.id)) errore(`pagina "${pagina.id}": "prima: ${prima}" sta dopo di lei nel percorso`);
  }
}
const sezioniDellaBarra = new Set(barra.map((v) => v.sezione));
for (const v of barra) {
  if (!idPagine.has(v.pagina)) errore(`barra: la voce "${v.testo}" porta alla pagina "${v.pagina}", che non esiste`);
  if (contenuti.pagine.find((p) => p.id === v.pagina)?.sezione !== v.sezione) errore(`barra: la pagina "${v.pagina}" non è della sezione "${v.sezione}"`);
}
for (const pagina of contenuti.pagine) {
  if (!sezioniDellaBarra.has(pagina.sezione)) errore(`pagina "${pagina.id}": la sezione "${pagina.sezione}" non ha una voce nella barra (guscio.barra)`);
}
if (!idPagine.has(contenuti.interfaccia.guscio.sicurezza.pagina)) errore('guscio.sicurezza: la pagina non esiste');
// Una pagina senza collegamenti in arrivo non la trova nessuno: si cerca da home e barra, seguendo i collegamenti dei blocchi
const collegamentiDi = (pagina) => {
  const trovati = new Set();
  const cerca = (nodo) => {
    if (typeof nodo === 'string') for (const m of nodo.matchAll(collegamentiMarkdown)) trovati.add(m[1]);
    else if (Array.isArray(nodo)) nodo.forEach(cerca);
    else if (nodo && typeof nodo === 'object') {
      if (typeof nodo.pagina === 'string') trovati.add(nodo.pagina);
      if (nodo.avviso) {
        const l = contenuti.interfaccia.avvisi?.[nodo.avviso]?.link;
        if (l) trovati.add(l.pagina);
      }
      Object.values(nodo).forEach(cerca);
    }
  };
  cerca(pagina.blocchi);
  cerca(pagina.non_qui);
  return trovati;
};
const raggiunte = new Set([contenuti.pagine[0].id, ...barra.map((v) => v.pagina)]);
const passi = contenuti.pagine.filter((p) => p.parte).map((p) => p.id);
// Il percorso (mappa, piede dei passi) porta a ogni passo
for (const id of passi) raggiunte.add(id);
for (let cambiato = true; cambiato; ) {
  cambiato = false;
  for (const pagina of contenuti.pagine.filter((p) => raggiunte.has(p.id))) {
    for (const id of collegamentiDi(pagina)) if (idPagine.has(id) && !raggiunte.has(id)) { raggiunte.add(id); cambiato = true; }
  }
}
for (const pagina of contenuti.pagine) if (!raggiunte.has(pagina.id)) errore(`pagina "${pagina.id}": nessuna pagina porta fin qui`);

// 1c. Ogni dato scritto si vede da qualche parte: un file di fatti o di flussi che nessuna pagina mostra e nessun codice legge è un dato perso
const usati = new Set();
const cercaBlocchi = (nodo) => {
  if (Array.isArray(nodo)) return nodo.forEach(cercaBlocchi);
  if (nodo && typeof nodo === 'object') {
    for (const chiave of ['fatti', 'flusso']) if (typeof nodo[chiave] === 'string') usati.add(`${chiave === 'fatti' ? 'fatti' : 'flussi'}/${nodo[chiave]}`);
    Object.values(nodo).forEach(cercaBlocchi);
  }
};
contenuti.pagine.forEach((p) => cercaBlocchi(p.blocchi));
const MODELLO = readdirSync('src/model').filter((f) => f.endsWith('.js') && f !== 'dati_bundle.js').map((f) => readFileSync(join('src/model', f), 'utf-8')).join('\n');
for (const m of MODELLO.matchAll(/\b(fatti|flusso)\(\s*'([\w-]+)'/g)) usati.add(`${m[1] === 'fatti' ? 'fatti' : 'flussi'}/${m[2]}`);
for (const m of JSON.stringify(contenuti.pagine).matchAll(/\{\{\s*(?:conta:)?([\w-]+)[.}]/g)) usati.add(`fatti/${m[1]}`); // segnaposto: misure, classi…
// Due file che oggi nessuna pagina mostra, già noti: si risolvono con le correzioni dei contenuti (fase 2), poi si tolgono da qui
const NOTI_NON_MOSTRATI = new Map([
  ['fatti/legge', 'la pagina Sicurezza mostra arco-e-legge.md; i due testi vanno riuniti nella correzione R1'],
  ['fatti/disclaimer-corso', "doppione di avvisi.istruttore in interfaccia.yaml; se ne tiene uno solo"]
]);
for (const nome of [...Object.keys(contenuti.fatti).map((n) => `fatti/${n}`), ...Object.keys(contenuti.flussi).map((n) => `flussi/${n}`)]) {
  if (usati.has(nome)) continue;
  if (NOTI_NON_MOSTRATI.has(nome)) console.warn(`AVVISO: ${nome} non è mostrato da nessuna pagina (noto: ${NOTI_NON_MOSTRATI.get(nome)})`);
  else errore(`contenuti/${nome}.yaml: nessuna pagina lo mostra e nessun codice lo legge`);
}
for (const c of contenuti.interfaccia.guscio.piede.collegamenti) {
  if (!idPagine.has(c.pagina)) errore(`piè di pagina: collegamento alla pagina "${c.pagina}", che non esiste`);
}

// 2. Il codice usa solo testi che esistono
function fileJs(cartella) {
  return readdirSync(cartella).flatMap((nome) => {
    const intero = join(cartella, nome);
    if (statSync(intero).isDirectory()) return fileJs(intero);
    return nome.endsWith('.js') && !nome.endsWith('dati_bundle.js') ? [intero] : [];
  });
}
// I commenti non contano: né per i t('…') né per le frasi (negli esempi dei commenti ce ne sono)
const senzaCommenti = (testo) => testo.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, '')).replace(/\/\/.*$/gm, '');
const sorgenti = fileJs('src').map((f) => ({ f, testo: senzaCommenti(readFileSync(f, 'utf-8')) }));
const usate = new Set();
const prefissi = new Set();
for (const { f, testo } of sorgenti) {
  for (const m of testo.matchAll(/\bt\(\s*'([\w.-]+)'/g)) {
    usate.add(m[1]);
    if (typeof apri(m[1]) !== 'string') errore(`${f}: t('${m[1]}') non esiste in contenuti/interfaccia.yaml`);
  }
  for (const m of testo.matchAll(/\bt\(\s*`([\w.-]*)\$\{/g)) prefissi.add(m[1]);
}
function chiaviFoglia(nodo, percorso = '') {
  if (typeof nodo === 'string') return [percorso];
  if (nodo && typeof nodo === 'object' && !Array.isArray(nodo)) {
    return Object.entries(nodo).flatMap(([k, v]) => chiaviFoglia(v, percorso ? `${percorso}.${k}` : k));
  }
  return [];
}
const nonUsate = chiaviFoglia(contenuti.interfaccia).filter((k) => !usate.has(k) && ![...prefissi].some((p) => k.startsWith(p)));
const usatePerNome = (k) => k.startsWith('guscio.') || k.startsWith('avvisi.');
for (const k of nonUsate.filter((k) => !usatePerNome(k))) console.warn(`AVVISO: "${k}" è in interfaccia.yaml ma il codice non lo usa`);

// 3. Nessuna frase italiana scritta nel codice
const FRASE = /(['"`])(?:(?!\1)[^\n\\]|\\.)*\b[A-Za-zÀ-ÿ]{3,}[ ]+[A-Za-zÀ-ÿ']{2,}[ ]+[A-Za-zÀ-ÿ']{2,}[ ]+[A-Za-zÀ-ÿ']{2,}(?:(?!\1)[^\n\\]|\\.)*\1/;
for (const { f, testo } of sorgenti) {
  testo.split('\n').forEach((riga, i) => {
    const codice = riga.trim();
    if (!codice || /^(import|export \{)/.test(codice)) return;
    // Messaggi per chi sviluppa, non contenuto del sito: console, errori lanciati, esito di validaFlusso
    if (/\bconsole\.|throw new Error\(|\{ valido: false, errore:/.test(codice)) return;
    if (/\b(class|style|d)=/.test(codice) && !FRASE.test(codice.replace(/(class|style)="[^"]*"/g, ''))) return;
    if (FRASE.test(codice.replace(/(class|style)="[^"]*"/g, '').replace(/\$\{[^}]*\}/g, ''))) {
      errore(`${f}:${i + 1}: frase scritta nel codice, va in contenuti/: ${codice.slice(0, 90)}`);
    }
  });
}

// 4. COSE-NON-TROVATE.md: generato, non scritto a mano
const daVerificare = [];
const vecchie = [];
const senzaDove = new Map();
for (const { file, voce } of vociConGaranzie(contenuti)) {
  const nome = voce.id ?? voce.nome ?? '(senza id)';
  if (voce.etichetta === 'da-verificare') daVerificare.push({ file, nome });
  if (voce.verificato && mesiDa(voce.verificato) > 12) vecchie.push({ file, nome, verificato: voce.verificato });
  if (voce.fonti?.some((f) => !f.dove)) senzaDove.set(file, (senzaDove.get(file) ?? 0) + 1);
}
const segnati = [];
(function cerca(nodo, file, id = '') {
  if (typeof nodo === 'string') return nodo.includes('⚠️') ? segnati.push({ file, id, testo: nodo }) : undefined;
  if (Array.isArray(nodo)) return nodo.forEach((v) => cerca(v, file, id));
  if (nodo && typeof nodo === 'object') {
    for (const [k, v] of Object.entries(nodo)) cerca(v, file, nodo.id ?? id);
  }
})({ ...contenuti.fatti, ...contenuti.flussi }, '');
// Le immagini ancora senza file: l'elenco di lavoro per chi le cerca o le disegna
const usiImmagini = usiDelleImmagini(contenuti);
const immaginiVuote = contenuti.fatti.immagini.filter((i) => !i.file);
const elenco = (voci, riga) => (voci.length ? voci.map(riga).join('\n') : '_Nessuna._');
const righe = [
  '# Cose non trovate e dati da verificare',
  '',
  '> **File generato da `npm run check`: non si modifica a mano.** Per togliere una voce da questo elenco si corregge il dato in `contenuti/`.',
  '',
  '## 1. Voci con etichetta "da verificare"',
  '',
  elenco(daVerificare, (v) => `- \`${v.file}\` · ${v.nome}`),
  '',
  '## 2. Voci verificate più di 12 mesi fa',
  '',
  elenco(vecchie, (v) => `- \`${v.file}\` · ${v.nome} (verificato ${v.verificato})`),
  '',
  '## 3. Valori contrassegnati ⚠️ nel testo',
  '',
  elenco(segnati, (v) => `- \`${v.file}\` · ${v.id || '(senza id)'}: ${v.testo}`),
  '',
  '## 4. Fonti senza riferimento preciso (`dove`: articolo, pagina o paragrafo)',
  '',
  elenco([...senzaDove], ([file, n]) => `- \`${file}\`: ${n} voci`),
  '',
  `## 5. Immagini ancora da trovare (${immaginiVuote.length} su ${contenuti.fatti.immagini.length})`,
  '',
  '| Id | Dove | Cosa deve mostrare | Formato (in ordine di preferenza) | Proporzioni | Larghezza |',
  '|---|---|---|---|---|---|',
  ...immaginiVuote.map(
    (i) => `| \`${i.id}\` | ${(usiImmagini.get(i.id) ?? ['(non usata)']).join('; ')} | ${i.cosa_mostra} | ${i.formati.join(', ')} | ${i.proporzioni} | ${i.larghezza_px} px |`
  ),
  ''
];
writeFileSync('COSE-NON-TROVATE.md', righe.join('\n'), 'utf-8');
const totaleSenzaDove = [...senzaDove.values()].reduce((a, b) => a + b, 0);
console.log(`COSE-NON-TROVATE.md generato: ${immaginiVuote.length} immagini da trovare, ${daVerificare.length} da verificare, ${vecchie.length} vecchie, ${segnati.length} con ⚠️, ${totaleSenzaDove} voci con fonti senza "dove".`);

if (errori > 0) {
  console.error(`\nControllo contenuti FALLITO con ${errori} errore/i.`);
  process.exit(1);
}
console.log('Controllo contenuti (pagine, testi dell\'interfaccia, codice senza frasi scritte a mano) SUPERATO.');
