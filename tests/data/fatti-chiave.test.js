import test from 'node:test';
import assert from 'node:assert/strict';
import { leggiContenuti } from '../../scripts/lib/contenuti.js';

const { fatti } = leggiContenuti();
const { divisioni, matrice, discipline } = fatti;

test('Fatto Chiave 1: Il longbow FITArco usa SOLO frecce di legno con penne naturali', () => {
  const longbowDiv = divisioni.find((d) => d.id === 'div-longbow');
  assert.ok(longbowDiv, 'La divisione longbow deve esistere');
  assert.match(longbowDiv.frecce_ammesse, /SOLO.*legno.*penne naturali/i);

  const matLongbow3D = matrice.find((m) => m.divisione_id === 'div-longbow' && m.disciplina_id === 'disc-tiro-3d');
  assert.match(matLongbow3D.frecce, /SOLO.*legno.*penne naturali/i);
});

test('Fatto Chiave 2: L\'arco olimpico NON è ammesso nel 3D', () => {
  const matOlimpico3D = matrice.find((m) => m.divisione_id === 'div-olimpico' && m.disciplina_id === 'disc-tiro-3d');
  assert.ok(matOlimpico3D, 'La combinazione olimpico-3D deve essere presente nella matrice');
  assert.equal(matOlimpico3D.ammesso, false);
  assert.equal(matOlimpico3D.stato, 'non-ammesso');

  const disc3D = discipline.find((d) => d.id === 'disc-tiro-3d');
  assert.ok(!disc3D.divisioni_ammesse.includes('div-olimpico'), 'Olimpico non deve essere tra le divisioni ammesse del 3D');
});

test('Fatto Chiave 3: Il compound FITArco ha un massimo di 60 libbre', () => {
  const compoundDiv = divisioni.find((d) => d.id === 'div-compound');
  assert.ok(compoundDiv, 'La divisione compound deve esistere');
  assert.match(compoundDiv.limiti_specifici, /60\s*libbre/i);

  assert.equal(fatti.misure.parametri.compound.massimo_regolamentare_libbre, 60);
});

test('Fatto Chiave 4: Nella targa, longbow e istintivo gareggiano DENTRO l\'arco nudo', () => {
  const matLongbowOutdoor = matrice.find((m) => m.divisione_id === 'div-longbow' && m.disciplina_id === 'disc-targa-outdoor');
  assert.ok(matLongbowOutdoor);
  assert.equal(matLongbowOutdoor.stato, 'con-riserva');
  assert.match(matLongbowOutdoor.note, /dentro.*arco nudo/i);

  const matIstintivoIndoor = matrice.find((m) => m.divisione_id === 'div-istintivo' && m.disciplina_id === 'disc-targa-indoor');
  assert.ok(matIstintivoIndoor);
  assert.equal(matIstintivoIndoor.stato, 'con-riserva');
  assert.match(matIstintivoIndoor.note, /arco nudo/i);
});

test('Fatto Chiave 5: Nell\'arco nudo il clicker è VIETATO', () => {
  const barebow = divisioni.find((d) => d.id === 'div-arco-nudo');
  assert.ok(barebow);
  assert.equal(barebow.clicker, false, 'Clicker deve essere false per arco nudo');
  assert.match(barebow.limiti_specifici, /vietati indicatori di allungo/i);
});

test('Fatto Chiave 6: Nella campagna FITArco i picchetti si assegnano per divisione, nella FIARC per età', () => {
  const campagna = discipline.find((d) => d.id === 'disc-campagna');
  assert.ok(campagna.distanze_adulti.picchetto_rosso, 'Rosso per olimpico/compound');
  assert.ok(campagna.distanze_adulti.picchetto_blu, 'Blu per arco nudo');
  assert.ok(campagna.distanze_adulti.picchetto_giallo, 'Giallo per longbow/istintivo');

  const fiarc = discipline.find((d) => d.id === 'disc-fiarc-caccia');
  assert.match(fiarc.note_trappole, /picchetti FIARC dipendono dall'età.*NON dalla divisione/i);
});
