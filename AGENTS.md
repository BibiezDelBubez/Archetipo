# Regole tassative per chi sviluppa Archetipo

> **Per l'AI (o la persona) che lavora su questo progetto.** Leggi questo file **prima di ogni sessione di lavoro** e rispettalo **sempre**. Le regole con **DEVI** e **NON DEVI** non sono consigli.
>
> - **Se una regola non si può rispettare, fermati e chiedi all'autore.** Non trovare scorciatoie e non decidere da solo di ignorarla.
> - **Se due regole sono in conflitto**, vale quella che compare prima in questo file.
> - **Non dire mai "fatto", "funziona" o "i test passano" senza averli eseguiti davvero.** Riporta il comando e il risultato.

---

## 0. Il contesto in tre righe

- **Archetipo** è una web app statica, in italiano, per chi vuole cominciare a tirare con l'arco. Il progetto completo è in `Spin-off - Web app (idee).md`; il primo incarico è in `PROMPT-INIZIALE.md`.
- **I contenuti vengono dal manuale privato dell'autore**, che trovi in `_privato/manuale/`. **Questa cartella non va mai pubblicata** (regola 7.1).
- **Il repository sarà pubblico**, su GitHub Pages.
- **La prima versione copre SOLO la FITArco** (decisione dell'autore, 7 dicembre 2026):
  - divisioni, discipline, distanze, classi e regole vengono **solo** dai regolamenti FITArco;
  - FIARC, LAM, arco storico, tiro a cavallo e kyudo hanno **solo** una pagina "Altre federazioni" con una riga di descrizione e il link al loro regolamento: **nessun dato**, **nessuna scheda**, **nessuna casella nella matrice**;
  - **NON DEVI** aggiungere dati di altre federazioni senza una nuova decisione esplicita dell'autore.

---

## 1. Codifica e formato del testo (UTF-8)

**Perché:** l'app è in italiano. Una codifica sbagliata trasforma "è" in "Ã¨", e l'autore lavora su Windows, dove succede facilmente.

1.1 **DEVI** salvare **tutti** i file di testo (codice, YAML, JSON, Markdown, HTML, CSS, SVG) in **UTF-8 senza BOM**.

1.2 **DEVI** usare la fine riga **LF** in tutti i file. Il file `.gitattributes` (`* text=auto eol=lf`) e il file `.editorconfig` sono già nel progetto: **NON DEVI** toglierli.

1.3 **DEVI** dichiarare `<meta charset="utf-8">` come **primo** elemento di `<head>` in ogni pagina HTML.

1.4 **DEVI** normalizzare il testo in **Unicode NFC**: le lettere accentate devono essere un carattere solo, non lettera più accento separato.

1.5 **DEVI** scrivere uno script di controllo (`npm run check:encoding`) che, su tutti i file di testo del repository:
- verifica che siano UTF-8 valido;
- verifica che non abbiano BOM;
- verifica che non abbiano fine riga CRLF;
- verifica che siano in NFC;
- **cerca i segni tipici della codifica rovinata** e fallisce se li trova: `Ã`, `Â`, `â€`, `ï»¿`, `�`.

  Lo script deve dire **file e riga** di ogni errore.

1.6 **DEVI** scrivere le lettere accentate italiane **come lettere vere** (è, é, à, ò, ù, ì), non con apostrofi ("e'") né con entità HTML (`&egrave;`).

1.7 Nei file YAML **DEVI** mettere tra virgolette ogni stringa che contiene `:`, `#`, `'`, `"` o che inizia con un numero seguito da testo. Per esempio: `valore: "68\" 26# @28\""`.

---

## 2. Architettura: Modello, Vista, Controllore (MVC)

**Perché:** se dati, calcoli e aspetto stanno in posti separati, per cambiare un dato non si tocca la grafica, e per cambiare la grafica non si rischia di rompere un calcolo.

### 2.1 La struttura delle cartelle (DEVI rispettarla)

```
data/                 ← i DATI (YAML): l'unico posto dove stanno i contenuti
schemas/              ← gli schemi di validazione dei file in data/
src/
  model/              ← MODELLO: carica e valida i dati, fa i calcoli. Niente DOM
  view/               ← VISTA: trasforma i dati in HTML. Niente calcoli, niente caricamenti
  controller/         ← CONTROLLORE: navigazione, eventi, collega modello e vista
  components/         ← pezzi di vista riusabili (scheda, tabella, quiz, flusso a passi…)
  styles/             ← CSS, con le variabili in un solo file
  app.js              ← punto di avvio: solo collegamenti, niente logica
tests/
  unit/               ← test del modello (calcoli, caricamento, validazione)
  data/               ← test di coerenza dei dati
  e2e/                ← test dell'app nel browser
scripts/              ← script di controllo (codifica, dati, link, date)
public/               ← file statici (icone, manifest, disegni SVG)
_privato/             ← il manuale dell'autore: MAI nel repository (regola 7.1)
```

### 2.2 Le regole del Modello (`src/model/`)
- **DEVE** contenere **tutte** le formule e **tutta** la logica: calcoli, punteggi del quiz, filtri della matrice, percorso dei diagrammi.
- **DEVE** essere fatto di **funzioni pure** dove possibile: stessi dati in ingresso, stesso risultato, niente effetti collaterali.
- **NON DEVE** toccare il DOM, `window`, `document` o `localStorage`. L'accesso a `localStorage` sta in un solo modulo, `src/model/archivio.js`, chiamato dal controllore.
- **DEVE** prendere i numeri delle formule (per esempio 2,5; 1,75; 40) **da `data/misure.yaml`**, non scriverli nel codice.

### 2.3 Le regole della Vista (`src/view/`, `src/components/`)
- **DEVE** solo **mostrare**: riceve dati già pronti e restituisce HTML.
- **NON DEVE** fare calcoli, leggere file, chiamare `fetch` o decidere cosa mostrare in base a regole di dominio.
  - **Sbagliato:** `if (divisione === 'longbow')` dentro una vista.
  - **Giusto:** il modello passa alla vista `ammesso: false` e il motivo.
- **NON DEVE** contenere testi di contenuto scritti a mano. I testi vengono da `data/`. Le etichette dell'interfaccia (pulsanti, titoli fissi) vengono da `data/testi.yaml`.

### 2.4 Le regole del Controllore (`src/controller/`)
- **DEVE** gestire la navigazione tra le pagine e gli eventi (clic, invio dei moduli).
- **DEVE** chiamare il modello, poi passare il risultato alla vista. **NON DEVE** fare calcoli né costruire HTML.

### 2.5 I dati (`data/`)
- **NON DEVONO** contenere logica: niente formule scritte come testo da eseguire, niente codice.
- **DEVONO** contenere i **parametri** (i numeri delle formule) e i **contenuti**.

---

## 3. DRY: ogni cosa in un posto solo

**Perché:** l'autore deve poter correggere un dato **cambiando una riga sola**. Se lo stesso dato o lo stesso codice sta in due posti, prima o poi uno dei due resta vecchio.

3.1 **Una sola fonte per ogni dato.** Ogni numero, regola o testo di contenuto esiste **in un solo file di `data/`**. Tabelle, schede, filtri, quiz e calcolatori lo **leggono da lì**.

3.2 **NON DEVI** scrivere tabelle HTML a mano: si **generano dai dati** con un solo componente tabella.

3.3 **Un solo componente per ogni tipo di elemento**, riusato ovunque:
- scheda;
- tabella;
- flusso a passi (domanda → risposte → passo successivo);
- quiz;
- etichetta ✅ 🧭 🧮 ⚠️;
- pulsante "Fonte";
- avviso;
- campo numerico con unità di misura.

3.4 **Tutti i diagrammi di flusso** ("Riconosci il tuo arco", "Il mio arco va bene?", il percorso guidato) sono **dati**, in forma di nodi e collegamenti in YAML, letti da **un solo motore** di flusso. **NON DEVI** scrivere un flusso diverso a mano per ogni pagina.

3.5 **Una sola funzione per formattare** numeri, unità di misura, intervalli e date: per esempio "23-24 lb", "68″", "26,5 cm". Virgola decimale italiana ovunque.

3.6 **Un solo file di variabili CSS** per colori, spazi, caratteri e raggi degli angoli. **NON DEVI** scrivere un colore o una misura direttamente in un'altra regola CSS.

3.7 **Codice ripetuto:** quando lo stesso codice compare **per la seconda volta**, **DEVI** estrarlo in una funzione o in un componente.
- Ma **NON DEVI** creare astrazioni "per il futuro" che oggi non servono: la semplicità viene prima.

3.8 **Le eccezioni volute alla regola DRY** sono due, e solo due:
- i **test dei fatti chiave** (regola 5.3);
- i **valori attesi nei test** dei calcoli (regola 5.2).

Ripetono di proposito alcuni dati: servono a controllare che un cambiamento sia voluto.

---

## 4. Controllo sintattico

4.1 **DEVI** configurare e far passare **con zero errori e zero avvisi**:
- **ESLint** per il JavaScript;
- **Stylelint** per il CSS;
- un **validatore HTML**;
- **yamllint** (o equivalente) per i YAML;
- **Prettier** per la formattazione.

4.2 **DEVI** validare ogni file di `data/` con il suo **schema** (`schemas/`). Lo schema controlla:
- i campi obbligatori: `id`, `valore`, `fonte`, `verificato`, `etichetta`;
- i tipi;
- i valori ammessi (per esempio `etichetta`: `ufficiale`, `pratica`, `calcolo`, `da-verificare`).

4.3 **Un solo comando** esegue tutti i controlli: `npm run check`. La GitHub Action lo esegue **prima** di pubblicare. Se fallisce, **la pubblicazione si ferma**.

---

## 5. Controllo logico e funzionale (non basta che "compili")

**Perché:** un'app che parte senza errori può comunque dire una cosa sbagliata. Per esempio, consigliare un arco da 62 pollici a chi ha 30 pollici di allungo. Quello è l'errore da evitare.

### 5.1 Test unitari del modello
**DEVI** scrivere un test per **ogni funzione del modello**. Ogni test copre:
- un caso normale;
- i casi limite;
- un input sbagliato (vuoto, zero, negativo, fuori scala, testo al posto del numero).

### 5.2 I valori attesi vengono dal manuale
**DEVI** usare come test **gli esempi numerici del manuale**. Il calcolatore deve dare **lo stesso risultato** del manuale.

| Calcolo | Ingresso | Risultato atteso |
|---|---|---|
| Allungo AMO | 26,25" FITArco | 28" AMO |
| Stima dell'allungo | apertura delle braccia 178 cm | circa 28" |
| Lunghezza dell'arco | allungo AMO 28" | 68" |
| Riser + flettenti | 25" + M; 23" + L; 27" + M | 68"; 68"; 70" |
| Libbraggio vero | arco `26# @28"`, allungo AMO 27" | 23-24 lb |
| Libbraggio vero | flettenti `24# @28"`, allungo AMO 30" | 28-30 lb |
| Peso di tenuta del compound | 70 lb di picco, let-off 80% | 14 lb |
| Peso corretto del compound | 50 lb di picco, punta da 125 grani | 53 lb |
| Spine del legno | longbow moderno, 40 lb, freccia 29", punta 125 grani | 50-55# |
| Spine del legno | ricurvo tradizionale, 35 lb, freccia 28", punta 125 grani | 45-50# |

Se un risultato è diverso, **l'errore è nel codice**, non nel manuale. Se pensi che sia sbagliato il manuale, **chiedi all'autore**.

### 5.3 Test dei fatti chiave
**DEVI** scrivere un file `tests/data/fatti-chiave.test.js` che controlla nei dati alcune regole che **non devono mai cambiare per errore**:
- il longbow FITArco usa **solo frecce di legno con penne naturali**;
- l'olimpico **non è ammesso** nel 3D;
- il compound FITArco ha un **massimo di 60 libbre**;
- nella targa, longbow e istintivo gareggiano **dentro l'arco nudo**;
- nell'arco nudo il **clicker è vietato**;
- nella campagna FITArco i picchetti si assegnano **per divisione**, nella FIARC **per età**.

Se un cambiamento del regolamento li modifica, l'autore aggiorna **sia i dati sia questo test**. È voluto: costringe a pensarci due volte.

### 5.4 Test di coerenza dei dati (tra file diversi)
**DEVI** controllare automaticamente che:
- ogni divisione, disciplina, arco o accessorio citato in un file **esista** nel file che lo definisce;
- ogni `fonte` esista in `fonti.yaml`, e ogni fonte di `fonti.yaml` sia usata almeno una volta;
- nessun `id` sia duplicato, in nessun file;
- la **matrice** disciplina × divisione abbia **tutte le caselle** compilate (anche solo con "non ammesso"), senza buchi;
- le date `verificato` siano valide, e quelle **più vecchie di 12 mesi** siano elencate (come avviso, non come errore).

### 5.5 Test dei diagrammi di flusso e del quiz
Per **ogni** flusso **DEVI** controllare automaticamente che:
- ogni nodo sia **raggiungibile** dall'inizio;
- **ogni percorso finisca** in un risultato: nessun vicolo cieco;
- **non ci siano cicli**, a meno che siano voluti e dichiarati;
- ogni risposta porti a un nodo esistente.

Per il **quiz** **DEVI** controllare che:
- **ogni risultato possibile sia raggiungibile** con almeno una combinazione di risposte;
- ogni risposta assegni dei punti;
- i **pareggi** siano gestiti con una regola scritta (per esempio: si mostrano le due strade).

### 5.6 Gli input dei calcolatori
Ogni calcolatore **DEVE**:
- accettare la **virgola decimale** italiana ("26,5") e anche il punto;
- rifiutare i valori **impossibili** con un messaggio chiaro, senza bloccarsi. Gli intervalli plausibili stanno in `misure.yaml`; per esempio:
  - allungo tra 15 e 34 pollici;
  - apertura delle braccia tra 100 e 230 cm;
  - libbraggio tra 5 e 80 libbre;
- mostrare **intervalli**, non numeri finti precisi, quando il manuale dà un intervallo;
- dire **cosa non sa** (regola 3.6 di `PROMPT-INIZIALE.md`).

### 5.7 Test nel browser (end-to-end)
Con **Playwright**, **DEVI** verificare che:
- ogni pagina si apra **senza errori nella console**, a **360 px** di larghezza (telefono) e a **1280 px** (computer);
- tutti i **collegamenti interni** funzionino;
- il **quiz** si possa completare dall'inizio alla fine e dia un risultato;
- il **percorso guidato** si possa completare e produca la **scheda finale**;
- dopo il primo caricamento l'app funzioni **senza rete** (test con la rete spenta);
- **esportare e reimportare** i dati personali restituisca gli stessi dati;
- il controllo di accessibilità (**axe**) dia **zero errori**.

### 5.8 La prova da utente (obbligatoria prima di dire "fatto")
**DEVI** percorrere a mano, come farebbe un principiante, **almeno questi tre casi**:
1. **"Ho 30 anni, un'apertura delle braccia di 185 cm, mi piacciono i boschi."** → Quiz, poi percorso guidato.
2. **"Ho un ricurvo con riser di legno: cosa posso fare?"** → Filtro "Ho questo arco".
3. **"Ho trovato flettenti usati `25H 68 24#`; ho 28 pollici di allungo AMO e un riser da 23 pollici."** → Calcolatori.

Per ogni caso **DEVI** scrivere nel resoconto:
- cosa hai inserito;
- cosa ha risposto l'app;
- **se la risposta è coerente con il manuale**, citando il capitolo.

Se non lo è, è un errore da correggere.

---

## 6. Contenuti

6.1 **NON DEVI inventare** dati, regole, fonti o link. Se un dato manca, aggiungilo all'elenco "Cose non trovate" e metti un segnaposto ⚠️ "in arrivo".

6.2 **DEVI** tenere ogni numero mostrato **uguale** a quello del manuale (`_privato/manuale/`).

6.3 **DEVI** dare a ogni dato la sua **fonte** e la sua **etichetta**: ✅ ufficiale, 🧭 regola pratica, 🧮 calcolo, ⚠️ da verificare.

6.4 **NON DEVI** copiare lunghi brani del manuale né dei regolamenti. Prendi i **dati** e **riscrivi** i testi, brevi.

6.5 **NON DEVI** inserire:
- prezzi;
- elenchi di club;
- quote del tesseramento in cifre;
- marche "consigliate";
- link di affiliazione;
- link a copie non autorizzate di libri;
- riferimenti a un luogo preciso;
- niente di personale dell'autore.

6.6 **DEVI** seguire lo stile del manuale:
- frasi brevi;
- "In una riga" all'inizio di ogni scheda;
- un perché per ogni regola;
- i termini inglesi tra parentesi.

6.7 **DEVI** mostrare sempre le regole di **sicurezza** e l'avviso "**non sostituisce il corso base e l'istruttore**".

---

## 7. Privacy, sicurezza e pubblicazione

7.1 **La cartella `_privato/` NON DEVE MAI finire nel repository.**
- **Prima del primo commit**, controlla che `.gitignore` contenga `_privato/`. Il file è già nel progetto.
- Controlla anche con `git status` che nessun file di `_privato/` sia tracciato.
- Lo script `npm run check` **DEVE** fallire se trova file di `_privato/` tra quelli tracciati da git.

7.2 **NON DEVI** usare `innerHTML` con testi non controllati. Usa `textContent`, oppure una sola funzione di escape, usata ovunque.

7.3 **DEVI** impostare una **Content Security Policy** restrittiva: niente script esterni, niente `eval`.

7.4 **NON DEVI** caricare niente da server esterni mentre l'app gira: niente CDN, font remoti o servizi di statistica. Le dipendenze si includono nel progetto. Serve per la privacy e per funzionare senza rete.

7.5 **I dati personali** stanno **solo** in `localStorage`, dentro **un solo modulo** (`src/model/archivio.js`), con esportazione e importazione in JSON. Niente account, cookie o tracciamento.

---

## 8. Semplicità e dipendenze

8.1 **NON DEVI** usare framework pesanti (React, Angular, Vue). HTML, CSS e JavaScript moderni; **Vite** solo se serve per compilare.

8.2 **Ogni nuova dipendenza** va **giustificata** nel resoconto: a cosa serve, e perché non basta il codice già scritto. Le versioni vanno **bloccate** (`package-lock.json` nel repository).

8.3 **DEVI** stare dentro un **limite di peso**: la prima pagina, senza immagini, **sotto i 200 KB** compressi. Se lo superi, dillo e spiega perché.

---

## 9. Git e lavoro

9.1 **Commit piccoli**, uno per ogni cambiamento logico, con il messaggio **in italiano**: per esempio "Aggiunge il calcolatore del libbraggio vero".

9.2 **Prima di ogni commit** **DEVI** eseguire `npm run check` e i test. **NON DEVI** fare commit con controlli che falliscono.

9.3 **NON DEVI** cambiare le regole di questo file. Se una regola ti sembra sbagliata, **proponi** la modifica all'autore.

---

## 10. Quando un lavoro è "fatto" (definizione di fatto)

Un lavoro è fatto **solo se tutte** queste caselle sono spuntate:

- [ ] `npm run check` passa: codifica, lint, schemi, coerenza dei dati, controllo di `_privato/`.
- [ ] Tutti i test passano: unitari, dati, fatti chiave, flussi, quiz, end-to-end, accessibilità.
- [ ] La prova da utente (regola 5.8) è fatta e riportata.
- [ ] Nessun dato senza fonte ed etichetta.
- [ ] Nessun testo o numero scritto a mano nelle viste.
- [ ] Nessun codice duplicato rimasto (regola 3.7).
- [ ] L'app funziona senza rete e a 360 px.
- [ ] `COME-AGGIORNARE.md` è aggiornato, se hai cambiato la struttura dei dati.
- [ ] L'elenco "Cose non trovate" è aggiornato.

---

## 11. Come riferire all'autore

Scrivi **in italiano** e **in breve**:
1. **Cosa hai fatto**, in poche righe.
2. **I controlli**: i comandi eseguiti e il risultato (per esempio "`npm test`: 84 test, 84 passati").
3. **La prova da utente**: i tre casi, con le risposte dell'app.
4. **Cose non trovate e dubbi.**
5. **Cosa proponi di fare dopo**, in una riga.

Niente riassunti lunghi. Niente "dovrebbe funzionare": o l'hai verificato, o dici che non l'hai verificato.
