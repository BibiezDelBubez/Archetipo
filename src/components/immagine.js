import { escapeHTML } from './escape.js';
import { immagine, urlImmagine, altezzaDa } from '../model/immagini.js';
import { t } from '../model/interfaccia.js';

function renderCredito(credito) {
  if (!credito) return '';
  const testo = `${t('immagine.credito')} ${escapeHTML(credito.autore)}, ${escapeHTML(credito.licenza)}`;
  return `<span class="immagine-credito"><a href="${escapeHTML(credito.url)}" target="_blank" rel="noopener noreferrer">${testo}</a></span>`;
}

/**
 * Un'immagine del catalogo (contenuti/fatti/immagini.yaml), per id.
 * Con il file: figura con testo alternativo, caricamento pigro e dimensioni fisse, così la pagina non salta.
 * Senza il file: un riquadro con le stesse proporzioni che dice cosa deve mostrare.
 * @param {string} id
 */
export function renderImmagine(id) {
  const voce = immagine(id);
  if (!voce) throw new Error(`Immagine sconosciuta "${id}"`);
  const rapporto = voce.proporzioni.replace(':', ' / ');
  const credito = renderCredito(voce.credito);
  const didascalia =
    voce.didascalia || credito
      ? `<figcaption class="immagine-didascalia">${escapeHTML(voce.didascalia ?? '')} ${credito}</figcaption>`
      : '';

  if (!voce.file) {
    return `
      <figure class="immagine immagine-${voce.uso} immagine-segnaposto" data-immagine="${escapeHTML(voce.id)}" style="--rapporto: ${rapporto};">
        <div class="immagine-cornice">
          <span class="immagine-icona" aria-hidden="true">${escapeHTML(t('immagine.icona'))}</span>
          <span class="immagine-cosa"><strong>${escapeHTML(t('immagine.segnaposto'))}</strong> ${escapeHTML(voce.cosa_mostra)}</span>
        </div>
        ${didascalia}
      </figure>`;
  }
  return `
    <figure class="immagine immagine-${voce.uso}" data-immagine="${escapeHTML(voce.id)}" style="--rapporto: ${rapporto};">
      <img class="immagine-file" src="${escapeHTML(urlImmagine(voce))}" alt="${escapeHTML(voce.alt)}"
        width="${voce.larghezza_px}" height="${altezzaDa(voce.larghezza_px, voce.proporzioni)}"
        loading="lazy" decoding="async">
      ${didascalia}
    </figure>`;
}
