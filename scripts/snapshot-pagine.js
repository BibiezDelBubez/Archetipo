/**
 * Fotografia del testo di tutte le pagine, in più stati (filtri, domande del quiz, errori nei calcolatori…).
 * Si usa prima e dopo una modifica per vedere se è cambiato qualcosa di quello che l'utente legge:
 *
 *   node scripts/snapshot-pagine.js <cartella-di-uscita>
 *   diff -r <cartella-prima> <cartella-dopo>
 *
 * Scrive per ogni pagina un .txt (testo, link e campi) e un .html.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { htmlToTesto } from './lib/testo-pagina.js';
import { fatti, flusso, testo } from '../src/model/dati.js';
import { statoIniziale } from '../src/model/flussi.js';
import { statoCalcolatoriIniziale } from '../src/model/schede_calcolo.js';
import { caricaProfilo } from '../src/model/archivio.js';
import { t } from '../src/model/interfaccia.js';
import { renderPagina, idPagine } from '../src/view/pagina.js';
import { renderModalFonte } from '../src/components/etichetta.js';

const OUT = process.argv[2];
if (!OUT) {
  console.error('Uso: node scripts/snapshot-pagine.js <cartella-di-uscita>');
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });

const scrivi = (nome, html) => {
  writeFileSync(join(OUT, `${nome}.txt`), htmlToTesto(html));
  writeFileSync(join(OUT, `${nome}.html`), html);
};

const corpo = testo('percorso').corpo;
const statoBase = () => ({
  matrice: { arcoSelezionatoId: '' },
  quiz: { indiceDomanda: 0, risposte: [], completato: false },
  percorso: {
    aperturaCm: corpo.apertura.predefinito,
    occhioDominante: corpo.occhio.predefinito,
    libbraggioScelto: corpo.libbraggio.predefinito
  },
  flussi: { 'controllo-arco': statoIniziale('controllo-arco'), 'riconosci-arco': statoIniziale('riconosci-arco') },
  calcolatori: statoCalcolatoriIniziale()
});
const pagina = (id, modifica = () => {}, extra = {}) => {
  const stato = statoBase();
  modifica(stato);
  return renderPagina(id, { stato, profilo: caricaProfilo(), messaggio: '', ...extra });
};

for (const id of idPagine()) {
  if (!['matrice', 'quiz', 'misure', 'controllo-arco', 'calcolatori', 'quaderno'].includes(id)) scrivi(id, pagina(id));
}
scrivi('quaderno', pagina('quaderno'));
scrivi('quaderno--messaggio', pagina('quaderno', () => {}, { messaggio: t('messaggi.quaderno_salvato') }));

scrivi('matrice', pagina('matrice'));
for (const a of fatti('archi')) scrivi(`matrice--${a.id}`, pagina('matrice', (s) => { s.matrice.arcoSelezionatoId = a.id; }));

const quiz = flusso('quiz');
quiz.domande.forEach((_, i) =>
  scrivi(`quiz--domanda-${i + 1}`, pagina('quiz', (s) => { s.quiz = { indiceDomanda: i, risposte: Array(i).fill(0), completato: false }; }))
);
const risultato = (nome, risposte) =>
  scrivi(`quiz--risultato-${nome}`, pagina('quiz', (s) => { s.quiz = { indiceDomanda: quiz.domande.length, risposte, completato: true }; }));
risultato('tutte-0', Array(quiz.domande.length).fill(0));
for (const profiloId of Object.keys(quiz.profili_risultato)) {
  risultato(
    profiloId,
    quiz.domande.map((d) => {
      let migliore = 0;
      let massimo = -Infinity;
      d.opzioni.forEach((o, i) => {
        const punti = o.punti?.[profiloId] || 0;
        if (punti > massimo) { massimo = punti; migliore = i; }
      });
      return migliore;
    })
  );
}

const statiPercorso = {
  default: { aperturaCm: '178', occhioDominante: 'destro', libbraggioScelto: '22' },
  mancino: { aperturaCm: '185', occhioDominante: 'sinistro', libbraggioScelto: '26' },
  vuoto: { aperturaCm: '', occhioDominante: 'destro', libbraggioScelto: '18' },
  errore: { aperturaCm: 'abc', occhioDominante: 'destro', libbraggioScelto: '20' },
  fuoriscala: { aperturaCm: '50', occhioDominante: 'destro', libbraggioScelto: '24' }
};
for (const [nome, stato] of Object.entries(statiPercorso)) scrivi(`percorso--${nome}`, pagina('misure', (s) => { s.percorso = stato; }));

scrivi('controllo-arco', pagina('controllo-arco'));

const variante = (valori) => pagina('calcolatori', (s) => { Object.assign(s.calcolatori, valori); });
scrivi('calcolatori', pagina('calcolatori'));
scrivi('calcolatori--varianti', variante({
  fitarcoInput: '26', bracciaInput: '185', allungoPerLunghezzaInput: '30', riserMisura: '27', flettentiMisura: 'L',
  libbreNominali: '24', allungoReale: '30', riserReale: '25', compoundPicco: '60', compoundLetOff: '75',
  compoundPiccoCorretto: '45', compoundPunta: '150', spineTipoArco: 'ricurvo_tradizionale', spineLibbre: '35', spineLunghezza: '28', spinePunta: '125'
}));
scrivi('calcolatori--errori', variante({
  fitarcoInput: 'x', bracciaInput: '1', allungoPerLunghezzaInput: '99', libbreNominali: '', allungoReale: '2',
  compoundPicco: '-1', compoundLetOff: '200', compoundPiccoCorretto: 'a', compoundPunta: '0', spineLibbre: '0', spineLunghezza: '1', spinePunta: '1'
}));

const fonti = fatti('fonti');
for (const f of fonti) scrivi(`modal-fonte--${f.id}`, renderModalFonte(f, '6.2'));
scrivi('modal-fonte--senza-capitolo', renderModalFonte(fonti[0], ''));
console.log('snapshot scritto in', OUT);
