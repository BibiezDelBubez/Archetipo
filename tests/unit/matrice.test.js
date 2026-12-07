import { test } from 'node:test';
import assert from 'node:assert';
import { ottieniMatriceRisolta, filtraPerDivisione, filtraPerDisciplina, trovaPossibilitaPerArco } from '../../src/model/matrice.js';

test('Matrice: restituisce tutte le 25 combinazioni risolte', () => {
  const risolta = ottieniMatriceRisolta();
  assert.strictEqual(risolta.length, 25);
  for (const c of risolta) {
    assert.ok(c.divisione.nome, `La divisione ${c.divisione_id} deve essere risolta`);
    assert.ok(c.disciplina.nome, `La disciplina ${c.disciplina_id} deve essere risolta`);
  }
});

test('Matrice: filtro per divisione e per disciplina', () => {
  const olimpico = filtraPerDivisione('div-olimpico');
  assert.strictEqual(olimpico.length, 5);

  const targaOutdoor = filtraPerDisciplina('disc-targa-outdoor');
  assert.strictEqual(targaOutdoor.length, 5);
});

test('Matrice (Caso utente 2): Ho un ricurvo con riser di legno: cosa posso fare?', () => {
  const res = trovaPossibilitaPerArco('arco-ricurvo-tradizionale');
  assert.ok(res, 'Deve trovare arco-ricurvo-tradizionale');
  assert.strictEqual(res.arco.id, 'arco-ricurvo-tradizionale');
  // Divisioni possibili per arco ricurvo in legno: istintivo, arco nudo, ecc.
  assert.ok(res.divisioni.length > 0, 'Ci devono essere divisioni possibili');

  const divIstintivo = res.divisioni.find((d) => d.divisione.id === 'div-istintivo');
  assert.ok(divIstintivo, 'Deve includere la divisione arco istintivo / tradizionale');

  // Verifica che nel 3D sia ammesso
  const tiro3D = divIstintivo.discipline.find((d) => d.disciplina.id === 'disc-tiro-3d');
  assert.ok(tiro3D.ammesso, 'Il ricurvo in legno in arco istintivo deve essere ammesso nel 3D');
});

