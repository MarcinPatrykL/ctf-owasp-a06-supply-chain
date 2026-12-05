const express = require('express');
const path = require('path');

const app = express();
app.disable('x-powered-by'); // Ukrycie nagłówka technologii
app.use(express.urlencoded({ extended: true }));

// NAPRAWA 1: Udostępniamy wyłącznie dedykowany podkatalog public/, nigdy katalog główny projektu
app.use('/static', express.static(path.join(__dirname, 'public')));

app.post('/import', (req, res) => {
  const rawData = req.body.profile || '{}';
  try {
    // NAPRAWA 2: Zastąpienie porzuconej paczki node-serialize (EOL) natywnym JSON.parse()
    const parsedConfig = JSON.parse(rawData);
    res.json({ status: 'ok', config: parsedConfig });
  } catch (err) {
    res.status(400).json({ status: 'error', message: 'Nieprawidłowy format JSON' });
  }
});

app.listen(3001, () => {
  console.log('[+] Bezpieczna wersja działa na http://localhost:3001');
});