import { AppController } from './controller/app_controller.js';

// Punto di avvio dell'applicazione (Regola 2.1 di AGENTS.md: solo collegamenti, niente logica)
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('vista-contenitore');
  if (container) {
    const app = new AppController();
    app.inizializza(container);
  }

  // Registrazione Service Worker per funzionamento 100% offline (Regola 5.7)
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Registrazione ServiceWorker non riuscita:', err);
    });
  }
});
