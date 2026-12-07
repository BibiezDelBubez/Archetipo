import { escapeHTML } from './escape.js';

/**
 * Markdown minimo per i testi dei contenuti (regola 7.2: si fa sempre l'escape prima).
 * Sono ammessi solo:
 *   **grassetto**   *corsivo*   `codice`   [testo](#pagina o indirizzo)
 *   una riga che finisce con \ va a capo
 *   righe che iniziano con "- " sono un elenco
 *   righe che iniziano con "#", "##", "###" sono titoli (h2, h3, h4: il titolo della pagina è già h1)
 * I paragrafi si separano con una riga vuota.
 */

export function markdownInline(testo) {
  return escapeHTML(testo)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\\\n/g, '<br/>\n')
    .replace(/\\$/g, '<br/>');
}

/** Come markdownInline, ma senza collegamenti: serve dove il testo sta già dentro un collegamento (non si annidano). */
export function markdownSenzaLink(testo) {
  return markdownInline(String(testo).replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1'));
}

export function markdown(testo) {
  const blocchi = String(testo).trim().split(/\n\s*\n/);
  return blocchi
    .map((blocco) => {
      const righe = blocco.split('\n');
      const titolo = blocco.match(/^(#{1,3})\s+(.*)$/);
      if (titolo && righe.length === 1) {
        const livello = titolo[1].length + 1;
        return `<h${livello}>${markdownInline(titolo[2])}</h${livello}>`;
      }
      if (righe.every((r) => /^-\s+/.test(r))) {
        return `<ul>${righe.map((r) => `<li>${markdownInline(r.replace(/^-\s+/, ''))}</li>`).join('')}</ul>`;
      }
      return `<p>${markdownInline(blocco)}</p>`;
    })
    .join('\n');
}
