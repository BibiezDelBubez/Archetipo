/**
 * Router client basato su hash per single page application (Regola 2.4).
 * Le rotte valide sono le pagine elencate in contenuti/pagine.yaml.
 */

export class Router {
  /**
   * @param {string[]} rotteValide id delle pagine
   * @param {(rotta: string) => void} onRouteCallback
   */
  constructor(rotteValide, onRouteCallback) {
    this.onRoute = onRouteCallback;
    this.rotteValide = rotteValide;

    window.addEventListener('hashchange', () => this.gestisciCambioRotta());
  }

  avvia() {
    this.gestisciCambioRotta();
  }

  ottieniRottaCorrente() {
    const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase().trim();
    return this.rotteValide.includes(raw) ? raw : this.rotteValide[0];
  }

  navigaA(rotta) {
    window.location.hash = rotta;
  }

  gestisciCambioRotta() {
    const rotta = this.ottieniRottaCorrente();
    if (this.onRoute) {
      this.onRoute(rotta);
    }
  }
}
