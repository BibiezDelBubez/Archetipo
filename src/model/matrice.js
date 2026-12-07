import { fatti } from './dati.js';

const getMatrice = () => fatti('matrice');
const getDiscipline = () => fatti('discipline');
const getDivisioni = () => fatti('divisioni');
const getArchi = () => fatti('archi');

/**
 * Restituisce la matrice completa con gli oggetti completi di divisione e disciplina
 */
export function ottieniMatriceRisolta() {
  const matrice = getMatrice();
  const divisioni = getDivisioni();
  const discipline = getDiscipline();

  const mappaDiv = Object.fromEntries(divisioni.map((d) => [d.id, d]));
  const mappaDisc = Object.fromEntries(discipline.map((d) => [d.id, d]));

  return matrice.map((cella) => ({
    ...cella,
    divisione: mappaDiv[cella.divisione_id] || { id: cella.divisione_id, nome: cella.divisione_id },
    disciplina: mappaDisc[cella.disciplina_id] || { id: cella.disciplina_id, nome: cella.disciplina_id }
  }));
}

/**
 * Filtra la matrice per divisione
 * @param {string} divisioneId
 */
export function filtraPerDivisione(divisioneId) {
  const risolta = ottieniMatriceRisolta();
  return risolta.filter((c) => c.divisione_id === divisioneId);
}

/**
 * Filtra la matrice per disciplina
 * @param {string} disciplinaId
 */
export function filtraPerDisciplina(disciplinaId) {
  const risolta = ottieniMatriceRisolta();
  return risolta.filter((c) => c.disciplina_id === disciplinaId);
}

/**
 * Funzione chiave: "Ho questo arco: cosa posso fare?"
 * @param {string} arcoId
 */
export function trovaPossibilitaPerArco(arcoId) {
  const archi = getArchi();
  const divisioni = getDivisioni();
  const matrice = getMatrice();
  const discipline = getDiscipline();

  const mappaDiv = Object.fromEntries(divisioni.map((d) => [d.id, d]));
  const mappaDisc = Object.fromEntries(discipline.map((d) => [d.id, d]));

  const arco = archi.find((a) => a.id === arcoId);
  if (!arco) {
    return null;
  }

  const divisioniAmmesse = [];

  for (const divId of arco.divisioni_possibili) {
    const divObj = mappaDiv[divId];
    // Trova le combinazioni nella matrice
    const celle = matrice.filter((c) => c.divisione_id === divId);
    const disciplinePossibili = celle.map((c) => ({
      disciplina: mappaDisc[c.disciplina_id],
      ammesso: c.ammesso,
      stato: c.stato,
      distanza: c.distanza,
      visuale: c.visuale,
      picchetto: c.picchetto,
      note: c.note,
      fonti: c.fonti,
      etichetta: c.etichetta,
      capitolo: c.capitolo
    }));

    divisioniAmmesse.push({
      divisione: divObj,
      discipline: disciplinePossibili
    });
  }

  return {
    arco,
    divisioni: divisioniAmmesse
  };
}
