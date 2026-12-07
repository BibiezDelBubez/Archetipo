import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { leggiContenuti, vociConGaranzie, mesiDa } from './lib/contenuti.js';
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
function controllaPagina(pagina) {
  const dove = (b, i) => `pagina "${pagina.id}", blocco ${i + 1} (${b.tipo})`;
  pagina.blocchi.forEach((b, i) => {
    if (!BLOCCHI[b.tipo]) errore(`${dove(b, i)}: tipo di blocco sconosciuto`);
    if (b.fatti && !contenuti.fatti[b.fatti]) errore(`${dove(b, i)}: manca contenuti/fatti/${b.fatti}.yaml`);
    if (b.flusso && !contenuti.flussi[b.flusso]) errore(`${dove(b, i)}: manca contenuti/flussi/${b.flusso}.yaml`);
    if (b.testi && !contenuti.testi[b.testi]) errore(`${dove(b, i)}: manca il file in contenuti/testi/ (${b.testi})`);
    if (b.tipo === 'riquadro' && b.testo && typeof contenuti.testi[b.testo] !== 'string') {
      errore(`${dove(b, i)}: manca contenuti/testi/${b.testo}.md`);
    }
    if (b.avviso && !contenuti.interfaccia.avvisi?.[b.avviso]) errore(`${dove(b, i)}: avviso "${b.avviso}" non c'è in interfaccia.yaml`);
    for (const c of [...(b.voci ?? []), ...(b.azioni ?? [])]) {
      if (!idPagine.has(c.pagina)) errore(`${dove(b, i)}: collegamento alla pagina "${c.pagina}", che non esiste`);
    }
  });
  for (const m of JSON.stringify(pagina).matchAll(collegamentiMarkdown)) {
    if (!idPagine.has(m[1])) errore(`pagina "${pagina.id}": collegamento Markdown a "#${m[1]}", che non esiste`);
  }
}
contenuti.pagine.forEach(controllaPagina);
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
  ''
];
writeFileSync('COSE-NON-TROVATE.md', righe.join('\n'), 'utf-8');
const totaleSenzaDove = [...senzaDove.values()].reduce((a, b) => a + b, 0);
console.log(`COSE-NON-TROVATE.md generato: ${daVerificare.length} da verificare, ${vecchie.length} vecchie, ${segnati.length} con ⚠️, ${totaleSenzaDove} voci con fonti senza "dove".`);

if (errori > 0) {
  console.error(`\nControllo contenuti FALLITO con ${errori} errore/i.`);
  process.exit(1);
}
console.log('Controllo contenuti (pagine, testi dell\'interfaccia, codice senza frasi scritte a mano) SUPERATO.');
