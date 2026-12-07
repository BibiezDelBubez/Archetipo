# 🏹 Archetipo

> **La bussola per chi comincia a tirare con l'arco.**  
> Una web app statica, rigorosa e accessibile, progettata per rispondere istantaneamente a chi vuole avvicinarsi al tiro con l'arco e non sa da dove iniziare.

---

## 🎯 Le 5 domande fondamentali a cui risponde

1. **Quali sono i vari tipi di arco?** (Ricurvo olimpico, arco nudo, compound, longbow, istintivo, selfbow, da cavallo), con anatomia dettagliata e guida per leggere le scritte sui flettenti (`25H 68 24#`).
2. **Quali sono le discipline del tiro con l'arco?** (Targa all'aperto e al chiuso, tiro di campagna, 3D, run archery, tiro storico), con regole, bersagli e "cosa succede in 30 secondi di gara".
3. **Quali archi sono ammessi in ogni disciplina?** Matrice ufficiale 5×5 (FITArco e FIARC) con evidenziazione delle trappole di regolamento e filtro interattivo *"Ho questo arco: cosa posso fare?"*.
4. **Come capisco quale disciplina fa per me?** Quiz orientativo a 10 domande ponderate per carattere, tempo e strutture vicine, con gestione trasparente dei pareggi.
5. **Come capisco quale arco e misure fanno per me?** Percorso pratico *"con il metro in mano"* (apertura braccia, allungo AMO, lunghezza arco, libbraggio iniziale sicuro, frecce e protezioni obbligatorie) con scheda riassuntiva finale stampabile.

In più:
- **Calcolatori balistici:** Allungo AMO, stima braccia, lunghezza consigliata, combinazione riser/flettenti, libbraggio vero alle dita, compound let-off e peso corretto, spine frecce in legno, FOC.
- **Controllo arco:** Diagramma di flusso a passi *"Il mio arco va bene?"* per verificare archi trovati o ricevuti in regalo.
- **Sicurezza e Legge:** Divieto assoluto del tiro a vuoto (*dry fire*), norme di trasporto secondo la legge italiana (Art. 585 C.P. e TULPS).
- **Il mio Quaderno:** Salvataggio locale su dispositivo (100% privato in `localStorage`) ed esportazione/importazione JSON.

---

## 🔒 Privacy, Sicurezza e PWA Offline

- **Zero tracciamento:** Nessun cookie, nessun account, nessuna chiamata a server esterni, nessuna CDN remota.
- **Content Security Policy restrittiva:** Nessuno script esterno o `eval`.
- **100% Offline:** Progressive Web App (PWA) con Service Worker e manifest per l'installazione su smartphone e computer.
- **Leggera e veloce:** Primo caricamento compresso sotto i 50 KB.

---

## 🛠️ Architettura e Sviluppo

Il progetto segue rigorosamente l'architettura **Modello-Vista-Controllore (MVC)** e il principio **DRY (Don't Repeat Yourself)** come specificato in `AGENTS.md`:

```
data/                 ← I DATI (file YAML): l'unica fonte di verità dei contenuti
schemas/              ← Schemi di validazione JSON Schema dei file in data/
src/
  model/              ← MODELLO: formule pure, logica quiz, navigazione flussi (niente DOM)
  view/               ← VISTA: trasforma i dati in HTML (niente calcoli, nessun testo hardcoded)
  controller/         ← CONTROLLORE: gestisce rotte ed eventi collegando modello e vista
  components/         ← Componenti grafici unificati (scheda, tabella, flusso a passi, badge)
  styles/             ← CSS moderno: tutti i valori provengono da variabili.css
  app.js              ← Punto di avvio
tests/
  unit/               ← Test unitari di tutte le formule del modello e dei calcolatori
  data/               ← Test dei fatti chiave immutabili e di coerenza referenziale dei dati
scripts/              ← Script di controllo (codifica UTF-8/LF/NFC, sicurezza privato, dati)
```

---

## 🚀 Comandi per lo sviluppo

Tutti i comandi usano Node.js:

```bash
# Esegue tutti i controlli (codifica, sicurezza, schemi, dati e suite test)
npm run check

# Avvia l'ambiente di sviluppo locale
npm run dev

# Compila l'applicazione per la pubblicazione
npm run build

# Esegue solo i test unitari e di coerenza
npm test
```

---

## 📄 Licenza

- **Codice sorgente:** Rilasciato sotto Licenza [MIT](LICENSE).
- **Testi e contenuti didattici:** Rilasciati sotto licenza [Creative Commons Attribuzione - Condividi allo stesso modo 4.0 Internazionale (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/deed.it).
