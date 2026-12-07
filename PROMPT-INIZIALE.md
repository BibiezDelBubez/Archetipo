# Prompt iniziale per creare Archetipo

> **Come si usa:** apri una sessione con l'AI nella cartella del progetto e scrivi: *"Leggi `AGENTS.md` e poi esegui `PROMPT-INIZIALE.md`"*. Se l'AI non vede i file della cartella, copia questo testo nella chat e allega i file elencati al punto 2.
>
> **Le regole tassative sono in `AGENTS.md`** (codifica UTF-8, controlli logici e funzionali, MVC, DRY, privacy, definizione di "fatto"). **Hanno la precedenza su questo prompt.**

---

## 1. Chi sei e cosa devi fare

Sei uno sviluppatore web e un redattore di contenuti didattici. Devi creare **Archetipo**: una piccola web app, **in italiano**, che risponde al volo alle domande di chi vuole cominciare a tirare con l'arco e non sa da dove partire.

Le domande a cui deve rispondere, in ordine di importanza:
1. Quali sono i vari tipi di arco?
2. Quali sono le discipline del tiro con l'arco?
3. Quali archi sono ammessi in ogni disciplina? (In modo sicuro, affidabile e dettagliato.)
4. Come capisco quale disciplina è meglio per me?
5. Come capisco quale arco è meglio per me (misure, materiali, tipo)? E quali frecce?

**Chi la usa:** un principiante adulto, oppure un suo amico che vuole iniziare. La usa **dal telefono**, spesso al campo o in negozio.

**Dove gira:** in un repository GitHub **pubblico**, pubblicata con **GitHub Pages**.

---

## 2. I materiali, e come usarli

Nella cartella `_privato/manuale/` trovi alcuni file in Markdown. Sono capitoli di un **manuale privato** dell'autore, già verificati sulle fonti ufficiali. **Quella cartella non va mai pubblicata** (`AGENTS.md`, regola 7.1). Il file del progetto, `Spin-off - Web app (idee).md`, è invece nella cartella principale.

| File | Cosa ti serve |
|---|---|
| `Spin-off - Web app (idee).md` | **Il progetto:** contenuti, regole, moduli di dati, priorità, mappa delle pagine. Seguilo |
| `Parte 1 - Cap 01 - L'arco.md` | I tipi di arco e le loro parti |
| `Parte 1 - Cap 02 - La freccia.md` | La freccia e lo spine |
| `Parte 2 - Cap 05 - Arco, divisione, disciplina.md` | Le divisioni FITArco e cosa ammette ognuna |
| `Parte 2 - Cap 06 - Le discipline.md` | Le discipline: bersagli, distanze, punteggi, la tabella disciplina × divisione |
| `Parte 3 - Cap 07 - Che strada fa per me.md` | La base per il quiz "Che arciere sei?" |
| `Parte 3 - Cap 08 - Il mio arco va bene.md` | I tre controlli e il diagramma di decisione |
| `Parte 4 - Cap 09 - Le misure del corpo.md` | Occhio dominante, allungo, stima e misura |
| `Parte 4 - Cap 10 - Dalle misure all'arco.md` | Lunghezza dell'arco, libbraggio, compound |
| `Parte 4 - Cap 11 - Dalle misure alle frecce.md` | Lunghezza, spine, punte e impennaggio, regole di gara sulle frecce |
| `Parte 4 - Cap 12 - Accessori e protezioni.md` | Protezioni, accessori, cosa è ammesso per divisione, ordine di acquisto |
| `Appendice D - Cose da verificare.md` | I dati incerti: vanno segnati come ⚠️ "da verificare" |
| `Appendice F - Libri e materiali di studio.md` | Per la pagina "Libreria" |

**Le regole per usare questi materiali:**
- **Sono l'unica fonte dei contenuti.** Non aggiungere dati presi dalla tua memoria. Se ti manca un dato, **non inventarlo**: segnalo nell'elenco "Cose non trovate" (punto 10).
- **Il manuale è privato. Non copiare lunghi brani parola per parola.** Prendi i **dati** (numeri, regole, definizioni) e **riscrivi** le spiegazioni in forma breve, adatta a uno schermo di telefono.
- **Non mettere niente di personale dell'autore:** il suo arco, le sue misure, le sue note, i suoi dubbi personali, riferimenti a luoghi.
- **Ogni dato porta con sé la sua fonte.** I capitoli hanno in fondo la sezione "Fonti" con i link: usali.
- **Le tre etichette del manuale vanno mantenute:**
  - ✅ **regola ufficiale** (regolamento FITArco, World Archery…);
  - 🧭 **regola pratica** (indicazioni di guide e istruttori, non ufficiali);
  - 🧮 **calcolo** (fatto dall'app o dall'autore).

  Più ⚠️ **da verificare** per i dati che compaiono nell'Appendice D o nelle sezioni "Cose da verificare" dei capitoli.
- **Se trovi due dati in contraddizione** tra i file, non scegliere tu: segnalalo.

---

## 3. Le regole per i contenuti (non negoziabili)

1. **Solo contenuti stabili.** Niente prezzi, niente elenchi di club, niente quote del tesseramento in cifre. Al loro posto: **come trovarli** (link alla ricerca delle società sul sito FITArco e FIARC), **cosa chiedere**, link alle pagine ufficiali.
2. **Niente riferimenti a un luogo preciso.** L'app deve valere in tutta Italia.
3. **Niente marche o modelli "migliori".** Si danno criteri e intervalli. Per lo spine si spiega il metodo e si rimanda alla tabella del produttore.
4. **I regolamenti si riassumono e si linkano, non si copiano.**
5. **Lo stile:**
   - frasi brevi;
   - ogni scheda si apre con una frase "In una riga";
   - un **perché** per ogni regola;
   - termini inglesi tra parentesi: *flettenti (limb)*;
   - paragoni quotidiani, quelli del manuale: divisione e disciplina = stile di nuoto e piscina; spine = trampolino; spine dinamico = canna da pesca.
6. **Ogni calcolatore dice cosa non sa.** Per esempio: "È una stima: l'allungo vero lo misura l'istruttore".
7. **La sicurezza è sempre visibile.** Le regole sono:
   - mai tirare senza freccia;
   - mai puntare verso persone o verso l'alto;
   - montare la corda solo con il carichino;
   - controllare frecce e cocche.
8. **L'app non sostituisce il corso base né l'istruttore.** Lo dice all'inizio e nel risultato del percorso guidato. Non consiglia di tirare da soli prima di un corso.
9. **Niente consulenza legale.** Se tratti il trasporto dell'arco, aggiungi la nota "non è consulenza legale".

---

## 4. Le scelte tecniche

- **Sito statico**, senza server e senza database. Pubblicato su **GitHub Pages** con una **GitHub Action**.
- **Pensato prima per il telefono**, e usabile anche dal computer.
- **Funziona senza rete:** installabile come app (PWA), con un service worker che salva tutto per l'uso offline. Al campo spesso il segnale non c'è.
- **Il più semplice possibile da mantenere.** HTML, CSS e JavaScript, senza framework pesanti. Se serve un passaggio di compilazione, usa **Vite**. Niente dipendenze inutili.
- **I dati sono separati dal codice**, in file **YAML** nella cartella `data/` (il punto 5 dice come).
- **I dati personali** (le schede "Il mio arco", "Le mie misure", il diario) stanno **solo nel browser** (localStorage), con un pulsante per esportarli e importarli in un file JSON. Niente account, niente tracciamento, niente pubblicità, niente cookie di terze parti.
- **Accessibilità:**
  - contrasto sufficiente;
  - testo ingrandibile;
  - tutto usabile da tastiera;
  - testi alternativi per le immagini;
  - tema chiaro e scuro.
- **Immagini:** solo **disegni originali** (SVG semplici fatti da te) o segnaposto. **Mai** foto o loghi presi dal web.
- **I diagrammi di flusso** come passi interattivi: una domanda per schermata, con i pulsanti delle risposte. Mermaid è accettabile solo per i diagrammi da guardare.

---

## 5. I moduli di dati

**La regola d'oro:** ogni dato esiste in **un solo posto**. Per correggerlo l'autore cambia **una riga di un file YAML**, e tutte le pagine (tabelle, filtri, quiz, calcolatori) si aggiornano.

**I file**, come nel documento `Spin-off - Web app (idee).md`:
- `archi.yaml`
- `divisioni.yaml`
- `discipline.yaml`
- `matrice.yaml`
- `classi.yaml`
- `accessori.yaml`
- `frecce.yaml`
- `misure.yaml`
- `sicurezza.yaml`
- `quiz.yaml`
- `glossario.yaml`
- `fonti.yaml`

**Ogni voce ha almeno questi campi:**

```yaml
- id: picchetto-blu            # identificativo unico, senza spazi
  valore: "Arco nudo; olimpico e compound under 18"
  fonte: fitarco-libro4-2026   # rimanda a una voce di fonti.yaml
  verificato: 2026-11          # anno-mese dell'ultima verifica
  etichetta: ufficiale         # ufficiale | pratica | calcolo | da-verificare
  capitolo: "6.4"              # dove si trova nel manuale (per l'autore)
```

**Cosa devi fare in più:**
- **Uno schema di validazione** per ogni file, per esempio JSON Schema, e uno script (`npm run check`) che controlla:
  - che i campi obbligatori ci siano;
  - che ogni `fonte` esista in `fonti.yaml`;
  - che non ci siano `id` duplicati;
  - che le date siano valide.
- **La GitHub Action esegue il controllo** prima di pubblicare. Se un file è sbagliato, la pubblicazione si ferma con un messaggio chiaro, in italiano.
- **Una pagina "Fonti"** che mostra, per ogni dato, fonte e data di verifica.
- **I dati più vecchi di 12 mesi** vanno segnalati all'autore. Basta un elenco prodotto da `npm run check`.

---

## 6. Le formule dei calcolatori

Usa **solo** queste formule, che vengono dal manuale. Mettile in `misure.yaml`, con un parametro per ogni numero, così l'autore può cambiarle. Ogni calcolatore ha i **test automatici**.

| Calcolo | Formula | Etichetta |
|---|---|---|
| Stima dell'allungo | apertura delle braccia (cm) ÷ 2,5, poi ÷ 2,54 per i pollici | 🧭 |
| Allungo AMO | allungo FITArco + 1,75 pollici | ✅ |
| Lunghezza dell'arco | allungo AMO + 40 pollici, più la tabella del paragrafo 10.1 | 🧭 |
| Riser + flettenti | riser (23, 25 o 27") e flettenti S, M o L: 25" dà 66, 68, 70; ogni taglia aggiunge 2" | 🧭 (righe 23" e 27" = 🧮) |
| Libbraggio vero | scritto ± 2-3 libbre per ogni pollice di differenza da 28" AMO. Mostra **un intervallo**, non un numero solo | 🧭 |
| Riser da 23" | circa +2 libbre rispetto al 25" | 🧭 |
| Peso di tenuta del compound | picco × (1 − let-off) | 🧮 |
| Correzione del compound per la tabella spine | +3 lb ogni 25 grani di punta oltre i 100; +5 se l'altezza della corda è sotto i 6½"; +5 se si tira con le dita | ✅ (Easton) |
| Spine del legno | libbraggio vero ± 5 lb per ogni pollice di differenza da 28"; +3-5 lb ogni 25 grani oltre 125; più la finestra (0/+5, +5-10, +10-15) | 🧭 |
| FOC | (punto di equilibrio − lunghezza ÷ 2) ÷ lunghezza × 100 | ✅ (formula standard) |
| Conversioni | 1" = 2,54 cm; 1 lb = 0,4536 kg; 1 grano = 0,0648 g | ✅ |

**Per lo spine del carbonio e dell'alluminio non calcolare un numero.** Spiega come si legge la tabella del produttore (righe = libbraggio vero, colonne = lunghezza, casella = gruppo) e linka il selettore online Easton.

---

## 7. Le pagine (prima versione, la v1)

Costruisci **solo la v1**. Le versioni successive, v2 e v3, le farai più avanti, quando l'autore te lo chiede.

1. **Home: "Cosa vuoi sapere?"** Cinque grandi pulsanti, uno per ogni domanda del punto 1, più "Sicurezza".
2. **Gli archi:** una scheda per tipo, con disegno, "In una riga", come riconoscerlo e in quali divisioni può gareggiare.
3. **Le discipline:** una scheda per disciplina, con bersaglio, distanze, punteggio, come si svolge una gara, divisioni ammesse e un esempio di gara con numeri veri.
4. **Cosa posso fare con il mio arco:**
   - la **matrice disciplina × divisione**. Toccando una casella si vede cosa è ammesso, con quali picchetti o distanze e con quali frecce;
   - il **filtro "Ho questo arco"**;
   - le **trappole** in evidenza: il longbow nella targa dentro l'arco nudo; arco nudo e istintivo non sono la stessa cosa; i picchetti FIARC per età.
5. **Che strada fa per me:** il quiz.
   - 10-12 domande su carattere, tempo, budget come preferenza (senza cifre) e campi vicini.
   - **I punteggi** in `quiz.yaml`: ogni risposta assegna punti alle divisioni o discipline.
   - **Il risultato:** una o due strade, ognuna **con il perché**, e la frase "Non stai firmando un contratto: prova al corso base".
6. **Cosa mi serve:** il percorso guidato.
   - **I passi:** strada → occhio dominante (test guidato) → mano → stima dell'allungo → lunghezza dell'arco → libbraggio per iniziare → frecce → protezioni e accessori da comprare subito.
   - **Il risultato:** una **scheda riassuntiva** da stampare o condividere (link o testo), con il punto di partenza e "cosa chiedere al club prima di comprare".
7. **Il mio arco va bene?** I tre controlli del capitolo 8 come diagramma a passi. Alla fine: tenerlo, adattarlo o cambiarlo.
8. **Sicurezza:** le regole del punto 3.7 e i comandi del campo, con gli eventuali ⚠️.
9. **Fonti e informazioni:** tutte le fonti, la data dell'ultimo aggiornamento, l'avviso "non sostituisce il corso e l'istruttore", la licenza.

**In ogni pagina:** il pulsante "Fonte" sui dati e l'etichetta (✅ 🧭 🧮 ⚠️).

---

## 8. Cosa mi consegni

(Oltre a tutto quello che chiede `AGENTS.md`.)


- **Il repository completo:**
  - `data/` (i file YAML);
  - `schemas/`;
  - il codice;
  - `scripts/check`;
  - i test;
  - la GitHub Action;
  - il manifest della PWA e il service worker.
- **`README.md`, in italiano:**
  - cos'è Archetipo;
  - come provarlo sul computer;
  - come si pubblica.
- **`COME-AGGIORNARE.md`, in italiano, per una persona che non programma:**
  - come si cambia un dato in un file YAML, con esempi;
  - come si aggiunge una fonte;
  - come si aggiunge una domanda al quiz;
  - cosa fare se il controllo automatico dà errore.
- **`LICENSE`:** MIT per il codice. Per i testi metti un segnaposto: la licenza la sceglie l'autore.
- **L'elenco "Cose non trovate"** (punto 10).

---

## 9. Come lavori

0. **Leggi `AGENTS.md`** e rispettalo in ogni passo. Il lavoro è finito solo quando è soddisfatta la sua "definizione di fatto" (regola 10), e il resoconto segue la sua regola 11.
1. **Prima di scrivere codice:**
   - leggi tutti i file allegati;
   - proponi l'**elenco dei dati** che estrarrai, divisi per file YAML;
   - proponi la **struttura del repository**;
   - elenca le **domande aperte** (punto 11).

   Aspetta la conferma dell'autore.
2. **Poi costruisci i dati**, e solo dopo le pagine.
3. **Alla fine controlla:**
   - che ogni numero mostrato nell'app sia uguale a quello del manuale;
   - che ogni dato abbia fonte ed etichetta;
   - che `npm run check` e i test passino;
   - che l'app funzioni senza rete e su uno schermo stretto (360 px).
4. **Rispondi in italiano**, in modo breve. Niente riassunti lunghi di quello che hai fatto.

---

## 10. Cosa NON fare

- Non inventare dati, regole o fonti.
- Non mettere prezzi, club, marche consigliate, link di affiliazione, link a copie non autorizzate di libri.
- Non copiare lunghi brani del manuale né dei regolamenti.
- Non usare foto o loghi presi dal web.
- Non aggiungere funzioni non richieste: niente account, niente login, niente commenti.

**"Cose non trovate":** se per una pagina serve un dato che nei file non c'è, segnalo in un elenco. Per ogni dato:
- quale dato manca;
- per quale pagina serve;
- dove si potrebbe trovare (per esempio il regolamento FITArco, Libro 2).

Sappiamo già che mancano:
- le **classi d'età FITArco e le distanze per ogni classe**;
- le **misure di arco e frecce per i ragazzi**;
- le regole delle **altre federazioni** (FIARC, IFAA, arco storico) in forma di tabella;
- i **criteri per riconoscere un arco dalle foto**.

Nella v1, per questi casi, metti un segnaposto ⚠️ "in arrivo".

---

## 11. Le decisioni ancora aperte (chiedile all'autore, non deciderle tu)

- La licenza dei testi (per esempio CC BY-SA o CC BY-NC).
- Se includere fin dalla v1 anche FIARC e le altre federazioni, o solo la FITArco.
- Ogni quanto ricontrollare i dati. La proposta è ogni gennaio, quando entrano in vigore i nuovi regolamenti, più le circolari durante l'anno.
- I colori e l'aspetto grafico. Se l'autore non ha preferenze: sobrio, leggibile, con un accento di colore legato al bersaglio.
