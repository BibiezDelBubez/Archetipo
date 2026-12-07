import { Router } from './router.js';
import { fatti, pagine, testo } from '../model/dati.js';
import { t } from '../model/interfaccia.js';
import { statoIniziale, scegli, indietro } from '../model/flussi.js';
import { statoCalcolatoriIniziale, campiDellaScheda } from '../model/schede_calcolo.js';
import {
  caricaProfilo,
  salvaProfilo,
  esportaProfiloJSON,
  importaProfiloJSON,
  resettaProfilo,
  impostaValore,
  caricaPagineLette,
  segnaPagineLette
} from '../model/archivio.js';
import { passoDi, sezioneDi } from '../model/percorso_guida.js';
import { idPagine, renderPagina } from '../view/pagina.js';
import { renderTesta, renderPiede } from '../view/guscio.js';
import { renderModalFonte } from '../components/etichetta.js';

const STATO_QUIZ = () => ({ indiceDomanda: 0, risposte: [], completato: false });

/** Per ogni campo dei calcolatori: id del campo → nome del valore nello stato (da contenuti/testi/calcolatori.yaml). */
function campiCalcolatori() {
  const mappa = {};
  for (const scheda of testo('calcolatori').schede) {
    for (const campo of campiDellaScheda(scheda)) mappa[campo.id] = campo.stato;
  }
  return mappa;
}

/** Un flusso iniziale per ogni blocco `flusso` presente nelle pagine (anche dentro un "approfondisci"). */
function flussiIniziali() {
  const stati = {};
  const visita = (blocchi) => {
    for (const blocco of blocchi) {
      if (blocco.tipo === 'flusso') stati[blocco.flusso] = statoIniziale(blocco.flusso);
      if (blocco.blocchi) visita(blocco.blocchi);
    }
  };
  for (const pagina of pagine()) visita(pagina.blocchi);
  return stati;
}

export class AppController {
  constructor() {
    this.container = null;
    this.router = null;
    this.rotta = idPagine()[0];

    const percorso = testo('percorso').corpo;
    this.stato = {
      matrice: { arcoSelezionatoId: '' },
      quiz: STATO_QUIZ(),
      percorso: {
        aperturaCm: percorso.apertura.predefinito,
        occhioDominante: percorso.occhio.predefinito,
        libbraggioScelto: percorso.libbraggio.predefinito
      },
      flussi: flussiIniziali(),
      calcolatori: statoCalcolatoriIniziale()
    };

    this.campiCalcolatori = campiCalcolatori();
    this.quadernoMessaggio = '';
    this.modalFonteHtml = '';
  }

  inizializza(containerElement) {
    this.container = containerElement;
    document.getElementById('app-testa').innerHTML = renderTesta();
    document.getElementById('app-piede').innerHTML = renderPiede();
    this.router = new Router(idPagine(), (nuovaRotta) => this.cambiaRotta(nuovaRotta));
    this.agganciaEventiGlobali();
    this.router.avvia();
  }

  cambiaRotta(nuovaRotta) {
    this.rotta = nuovaRotta;
    this.aggiornaNavigazioneUI();
    this.render();
    // Si segna come letta dopo aver disegnato: la striscia "prima ti conviene…" guarda i passi precedenti, non questo
    if (passoDi(this.rotta)) segnaPagineLette([this.rotta]);
    window.scrollTo(0, 0);
  }

  /** Evidenzia la voce della barra a cui appartiene la pagina corrente (campo `sezione` della pagina). */
  aggiornaNavigazioneUI() {
    const sezione = sezioneDi(this.rotta);
    for (const link of document.querySelectorAll('.nav-link')) {
      if (link.dataset.sezione === sezione) {
        link.classList.add('attivo');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('attivo');
        link.removeAttribute('aria-current');
      }
    }
  }

  render() {
    if (!this.container) return;

    const ctx = { stato: this.stato, profilo: null, messaggio: '', lette: caricaPagineLette() };
    if (this.rotta === 'quaderno') {
      ctx.profilo = caricaProfilo();
      ctx.messaggio = this.quadernoMessaggio;
      this.quadernoMessaggio = ''; // il messaggio si mostra una volta sola
    }

    const modalWrap = document.getElementById('modal-container');
    if (modalWrap) modalWrap.innerHTML = this.modalFonteHtml;

    this.container.innerHTML = renderPagina(this.rotta, ctx);
  }

  agganciaEventiGlobali() {
    document.addEventListener('click', (e) => {
      // Fonte: apri / chiudi
      const btnFonte = e.target.closest('.btn-fonte');
      if (btnFonte) {
        this.apriModalFonte(btnFonte.dataset.fonteId, btnFonte.dataset.capitolo || '');
        return;
      }
      if (e.target.matches('#btn-chiudi-modal') || e.target.matches('#modal-fonte-backdrop')) {
        this.chiudiModalFonte();
        return;
      }

      // "Ho già le basi": i passi consigliati prima di questa pagina si segnano come letti
      const btnBasi = e.target.closest('.btn-ho-le-basi');
      if (btnBasi) {
        segnaPagineLette(passoDi(btnBasi.dataset.pagina).prima);
        this.render();
        return;
      }

      // Quiz
      const btnQuizOpz = e.target.closest('.btn-scelta-quiz');
      if (btnQuizOpz) {
        this.stato.quiz.risposte.push(parseInt(btnQuizOpz.dataset.indiceOpzione, 10));
        this.stato.quiz.indiceDomanda++;
        this.render();
        return;
      }
      if (e.target.matches('#btn-quiz-indietro')) {
        if (this.stato.quiz.indiceDomanda > 0) {
          this.stato.quiz.indiceDomanda--;
          this.stato.quiz.risposte.pop();
          this.render();
        }
        return;
      }
      if (e.target.matches('#btn-ricomincia-quiz')) {
        this.stato.quiz = STATO_QUIZ();
        this.render();
        return;
      }

      // Flussi a domande (controllo arco)
      const btnFlusso = e.target.closest('.btn-scelta-flusso');
      if (btnFlusso) {
        const nome = btnFlusso.dataset.flusso;
        this.stato.flussi[nome] = scegli(nome, this.stato.flussi[nome], parseInt(btnFlusso.dataset.indiceOpzione, 10));
        this.render();
        return;
      }
      const btnFlussoIndietro = e.target.closest('.btn-flusso-indietro');
      if (btnFlussoIndietro) {
        const nome = btnFlussoIndietro.dataset.flusso;
        this.stato.flussi[nome] = indietro(this.stato.flussi[nome]);
        this.render();
        return;
      }
      const btnFlussoRicomincia = e.target.closest('.btn-flusso-ricomincia');
      if (btnFlussoRicomincia) {
        const nome = btnFlussoRicomincia.dataset.flusso;
        this.stato.flussi[nome] = statoIniziale(nome);
        this.render();
        return;
      }

      // Percorso: salva nel quaderno, stampa, copia
      if (e.target.matches('#btn-salva-nel-quaderno')) {
        const p = caricaProfilo();
        const s = this.stato.percorso;
        p.datiFisici.aperturaBracciaCm = s.aperturaCm;
        p.datiFisici.occhioDominante = s.occhioDominante;
        p.attrezzatura.libbraggioNominaleLb = s.libbraggioScelto;
        salvaProfilo(p);
        alert(t('messaggi.misure_salvate'));
        return;
      }
      if (e.target.matches('#btn-stampa-scheda')) {
        window.print();
        return;
      }
      if (e.target.matches('#btn-copia-scheda')) {
        const s = this.stato.percorso;
        const riepilogo = t('messaggi.riepilogo_testo', {
          allineamento: s.occhioDominante,
          apertura: s.aperturaCm,
          libbraggio: s.libbraggioScelto
        });
        navigator.clipboard?.writeText(riepilogo).then(() => alert(t('messaggi.riepilogo_copiato')));
        return;
      }

      // Quaderno: esporta, cancella
      if (e.target.matches('#btn-esporta-json')) {
        const blob = new Blob([esportaProfiloJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'archetipo-profilo-personale.json';
        a.click();
        URL.revokeObjectURL(url);
        return;
      }
      if (e.target.matches('#btn-reset-quaderno')) {
        if (confirm(t('messaggi.conferma_cancellazione'))) {
          resettaProfilo();
          this.quadernoMessaggio = t('messaggi.quaderno_cancellato');
          this.render();
        }
      }
    });

    document.addEventListener('input', (e) => {
      if (this.campiCalcolatori[e.target.id]) {
        this.stato.calcolatori[this.campiCalcolatori[e.target.id]] = e.target.value;
        this.render();
      } else if (e.target.id === 'input-apertura-percorso') {
        this.stato.percorso.aperturaCm = e.target.value;
        this.render();
      }
    });

    document.addEventListener('change', (e) => {
      if (this.campiCalcolatori[e.target.id]) {
        this.stato.calcolatori[this.campiCalcolatori[e.target.id]] = e.target.value;
        this.render();
      } else if (e.target.id === 'select-filtro-arco') {
        this.stato.matrice.arcoSelezionatoId = e.target.value;
        this.render();
      } else if (e.target.name === 'radio-occhio') {
        this.stato.percorso.occhioDominante = e.target.value;
        this.render();
      } else if (e.target.id === 'select-libbraggio-percorso') {
        this.stato.percorso.libbraggioScelto = e.target.value;
        this.render();
      } else if (e.target.id === 'input-importa-json' && e.target.files && e.target.files[0]) {
        const reader = new FileReader();
        reader.onload = (event) => {
          this.quadernoMessaggio = importaProfiloJSON(event.target.result).messaggio;
          this.render();
        };
        reader.readAsText(e.target.files[0]);
      }
    });

    document.addEventListener('submit', (e) => {
      if (e.target.id === 'form-quaderno') {
        e.preventDefault();
        this.salvaQuaderno();
      }
    });
  }

  /** Legge i campi del modulo (elencati in contenuti/testi/quaderno.yaml) e li salva nel profilo. */
  salvaQuaderno() {
    const profilo = caricaProfilo();
    for (const sezione of testo('quaderno').sezioni) {
      const campi = sezione.campi ?? sezione.colonne.flat();
      for (const campo of campi) {
        const valore = document.getElementById(campo.id)?.value;
        impostaValore(profilo, campo.percorso, valore || (campo.predefinito ?? campo.vuoto ?? (campo.tipo === 'scelta' ? '' : null)));
      }
    }
    salvaProfilo(profilo);
    this.quadernoMessaggio = t('messaggi.quaderno_salvato');
    this.render();
  }

  apriModalFonte(fonteId, capitolo) {
    const fonte = fatti('fonti').find((item) => item.id === fonteId);
    if (fonte) {
      this.modalFonteHtml = renderModalFonte(fonte, capitolo);
      this.render();
    }
  }

  chiudiModalFonte() {
    this.modalFonteHtml = '';
    this.render();
  }
}
