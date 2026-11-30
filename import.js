const fs = require('fs');
const path = require('path');

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function parseCsv(filePath) {
  const raw = fs.readFileSync(filePath);
  const text = raw.toString('utf8').replace(/^\uFEFF/, '');
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const headers = lines[0].split(';');
  return lines.slice(1).map(line => {
    const cols = line.split(';');
    const obj = {};
    headers.forEach((h, i) => obj[h.trim()] = (cols[i] || '').trim());
    return obj;
  });
}

const herciRaw = parseCsv(path.join(__dirname, 'csv', 'Herci.csv'));
const reziseriRaw = parseCsv(path.join(__dirname, 'csv', 'Režiséři.csv'));

const herci = herciRaw
  .filter(r => r['Jméno'])
  .map(r => ({
    id: uid(),
    jmeno: r['Jméno'],
    narodnost: r['Národnost'] || '',
    rokNarozeni: r['Rok narození'] || '',
    zijici: r['Žijící'] === 'Ne' ? 'Ne' : 'Ano',
    oblibeny: !!r['Oblíbený'],
    neoblibeny: !!r['Neoblíbený'],
  }));

const reziseri = reziseriRaw
  .filter(r => r['Jméno'])
  .map(r => ({
    id: uid(),
    jmeno: r['Jméno'],
    narodnost: r['Národnost'] || '',
    rokNarozeni: r['Rok narození'] || '',
    zijici: r['Žijící'] === 'Ne' ? 'Ne' : 'Ano',
    oblibeny: !!r['Oblíbený'],
    neoblibeny: false,
  }));

console.log(`Načteno ${herci.length} herců a ${reziseri.length} režisérů.`);

const out = `localStorage.setItem('wl_herci', ${JSON.stringify(JSON.stringify(herci))});
localStorage.setItem('wl_reziseri', ${JSON.stringify(JSON.stringify(reziseri))});
console.log('Import hotov: ${herci.length} herců, ${reziseri.length} režisérů');`;

fs.writeFileSync(path.join(__dirname, 'import_konzole.txt'), out, 'utf8');
console.log('Hotovo! Obsah pro vložení do konzole je v souboru import_konzole.txt');
