# Istruzioni per Claude

Prima di qualsiasi lavoro su questo progetto, leggi e segui **`AGENTS.md`**: contiene le regole tassative.

- Il primo incarico è in `PROMPT-INIZIALE.md`.
- Il progetto completo è in `Spin-off - Web app (idee).md`.
- I contenuti vengono dal manuale privato in `_privato/manuale/`, che **non va mai pubblicato**.

## Le tre regole che evitano le correzioni in massa

Sono già in `AGENTS.md` (sezioni 1, 2 e 3); qui sono richiamate perché sono quelle che più spesso si dimenticano. Vanno rispettate **mentre** si scrive, non corrette dopo.

1. **UTF-8** (AGENTS.md, sez. 1): ogni file di testo in UTF-8 senza BOM, fine riga LF, lettere accentate in NFC. Le lettere accentate si scrivono come lettere vere, mai come codici (`è`, `&egrave;`). `npm run check` lo controlla.
2. **DRY** (AGENTS.md, sez. 3): prima di scrivere una formula, una costante, un testo o un ciclo si cerca (`grep`) se esiste già. Alla seconda copia si estrae e si usa in tutti e due i punti. Un dato, una regola o un testo esiste in un posto solo.
3. **Il contenuto del sito non si scrive nel codice.** Ogni testo che l'utente legge sta in `contenuti/`, in file facili da correggere senza toccare il codice:
   - `contenuti/fatti/` fatti sul tiro con l'arco (archi, discipline, misure, fonti…);
   - `contenuti/flussi/` percorsi a domande (quiz, controllo arco);
   - `contenuti/testi/` testi lunghi delle pagine;
   - `contenuti/pagine.yaml` quali pagine esistono e con quali blocchi;
   - `contenuti/interfaccia.yaml` pulsanti, etichette, messaggi e avvisi (nel codice: `t('percorso.della.chiave')`).
   Nel codice (`src/`) non deve restare nessuna frase italiana. Se un testo serve in due punti, si usa un segnaposto (`{{misure.…}}`, `{{conta:…}}`, `{{$valore}}`), non si copia.

Prima di dire che un lavoro è finito: `npm run check` deve passare e va riportato il risultato. Se un controllo non si può eseguire, lo si dice, non si scrive «fatto».
