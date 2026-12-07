/**
 * Trasforma l'HTML di una pagina in testo semplice, uguale riga per riga
 * prima e dopo una modifica del codice. Serve a `scripts/snapshot-pagine.js`
 * per controllare che una ristrutturazione non cambi quello che c'è scritto.
 *
 * Oltre al testo visibile tiene anche i link, i segnaposto e i valori dei campi,
 * perché sono parte di quello che l'utente legge o usa.
 */

const ENTITA = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#039;': "'", '&nbsp;': ' ' };

const ATTRIBUTI_VISIBILI = ['href', 'placeholder', 'value', 'aria-label', 'for', 'name', 'id'];

function decodificaEntita(testo) {
  return testo.replace(/&(amp|lt|gt|quot|#039|nbsp);/g, (m) => ENTITA[m]);
}

function attributiComeTesto(tag) {
  const parti = [];
  for (const nome of ATTRIBUTI_VISIBILI) {
    const m = tag.match(new RegExp(`\\s${nome}="([^"]*)"`));
    if (m) parti.push(`${nome}=${decodificaEntita(m[1])}`);
  }
  if (/\schecked(\s|>|\/)/.test(tag)) parti.push('checked');
  if (/\sselected(\s|>|\/)/.test(tag)) parti.push('selected');
  return parti.length ? ` [${parti.join(' ')}] ` : ' ';
}

const TAG_DI_BLOCCO = /<\/?(div|p|h[1-6]|li|ul|ol|dl|dt|dd|section|article|header|footer|tr|table|thead|tbody|caption|button|label|select|option|form|br|nav)\b[^>]*>/gi;

export function htmlToTesto(html) {
  let s = String(html)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
  // I tag con attributi che l'utente vede (link, campi) lasciano una traccia di testo.
  s = s.replace(/<(a|input|select|option|label|button)\b[^>]*>/gi, (tag) => `\n${attributiComeTesto(tag)}`);
  s = s.replace(TAG_DI_BLOCCO, '\n');
  s = s.replace(/<[^>]+>/g, ' ');
  s = decodificaEntita(s);
  return s
    .split('\n')
    .map((riga) => riga.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n') + '\n';
}
