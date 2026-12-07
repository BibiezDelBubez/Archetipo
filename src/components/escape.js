/**
 * Funzione unica di escape HTML per la sicurezza (Regola 7.2 di AGENTS.md)
 * Previene XSS e protegge qualsiasi testo renderizzato nella vista.
 * @param {string|any} str Testo da sanificare
 * @returns {string} Testo sicuro per HTML
 */
export function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
