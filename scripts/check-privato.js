import { execSync } from 'node:child_process';

try {
  const output = execSync('git ls-files', { encoding: 'utf-8' });
  const lines = output.split('\n').map((s) => s.trim()).filter(Boolean);
  const leaked = lines.filter((file) => file.startsWith('_privato/'));

  if (leaked.length > 0) {
    console.error('ERRORE DI SICUREZZA: La cartella _privato/ è tracciata in git!');
    for (const f of leaked) {
      console.error(` - ${f}`);
    }
    process.exit(1);
  } else {
    console.log('Controllo sicurezza _privato: nessun file di _privato/ è tracciato da git.');
  }
} catch (err) {
  console.error('Errore durante l\'esecuzione di git ls-files:', err.message);
  process.exit(1);
}
