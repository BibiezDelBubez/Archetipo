# Come Aggiornare i Contenuti e i Dati di Archetipo

> **Guida rapida per l'autore.**  
> In Archetipo **tutti i contenuti e i parametri risiedono esclusivamente nella cartella `data/`** in formato YAML. Non serve toccare codice JavaScript o HTML per modificare un testo o una regola.

---

## 1. Regole generali per i file YAML

1. **Codifica:** Salva sempre in **UTF-8 senza BOM**, con terminazioni di riga **LF**.
2. **Accenti:** Scrivi le lettere accentate italiane normali (`è`, `à`, `é`, `ò`, `ù`, `ì`), mai con apostrofi (`e'`).
3. **Virgolette obbligatorie:** Metti sempre tra virgolette le stringhe che contengono `:`, `#`, `'`, `"` o che iniziano con numeri seguiti da caratteri speciali (es. `valore: "68\" 26# @28\""`).
4. **Fonte obbligatoria:** Ogni dato deve avere un campo `fonte` che corrisponde all'ID di una fonte presente in `data/fonti.yaml`.
5. **Etichetta obbligatoria:** Ogni dato deve avere una delle 4 etichette ammesse:
   - `ufficiale` (regolamento federale FITArco, FIARC, World Archery)
   - `pratica` (regola d'esperienza del campo)
   - `calcolo` (formula balistica o biometrica)
   - `da-verificare` (segnaposto per dati in corso di accertamento)

---

## 2. Come aggiungere o modificare un Arco (`data/archi.yaml`)

Aggiungi un elemento all'elenco con la struttura:
```yaml
- id: "arco-nuovo-tipo"
  nome: "Nome dell'arco"
  nome_en: "Nome inglese"
  in_una_riga: "Sintesi di una riga."
  materiale: "Materiali tipici."
  forma: "Profilo e curvatura."
  smontabile: false # oppure true
  meccanismo: "Senza carrucole" # o con carrucole
  come_riconoscerlo: "Dettaglio visivo immediato."
  divisioni_possibili:
    - "div-istintivo"
    - "div-arco-nudo"
  vantaggi: "Punti di forza."
  limiti: "Limiti o complessità."
  storia: "Origini storiche."
  capitolo: "1.4"
  fonte: "fitarco-rtt-libro4-2026"
  verificato: "2026-11"
  etichetta: "ufficiale"
```

---

## 3. Come aggiornare la Matrice (`data/matrice.yaml`)

Ogni incrocio tra una divisione (es. `div-longbow`) e una disciplina (es. `disc-tiro-3d`) ha la sua casella:
```yaml
- id: "matrice-longbow-tiro-3d"
  divisione_id: "div-longbow"
  disciplina_id: "disc-tiro-3d"
  ammesso: true
  stato: "pienamente-ammesso"
  distanza: "Fino a 30 m sconosciuta"
  visuale: "Sagome tridimensionali 3D"
  frecce: "Solo legno con penne naturali"
  picchetto: "Giallo"
  note: "Obbligo penne naturali e asta in legno."
  capitolo: "6.8"
  fonte: "fitarco-rtt-libro4-2026"
  verificato: "2026-11"
  etichetta: "ufficiale"
```

---

## 4. Come modificare i parametri delle formule (`data/misure.yaml`)

Tutti i numeri delle formule (es. divisore apertura braccia `2.5`, offset AMO `1.75`, offset lunghezza `40`, correzione punta compound `3`) si trovano in `data/misure.yaml`. Modificando un valore qui, tutti i calcolatori dell'applicazione e le schede riassuntive si aggiornano automaticamente.

---

## 5. Controllo finale obbligatorio

Dopo ogni modifica ai file YAML, esegui sempre dal terminale:

```bash
npm run check
```

Questo comando verifica automaticamente:
- Validità UTF-8 e fine riga LF
- Conformità agli schemi JSON Schema (`schemas/`)
- Univocità globale degli ID
- Validità delle fonti
- Completezza al 100% della matrice 5×5
- Superamento di tutti i test unitari e dei fatti chiave federali.
