const express = require('express');
const serialize = require('node-serialize');
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: true }));

const HTML_PAGE = (output = '', error = '') => `
<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <title>DevPortal - Import Profilu</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0f172a; color: #e2e8f0; max-width: 720px; margin: 40px auto; padding: 20px; }
    textarea { width: 100%; height: 120px; background: #1e293b; color: #38bdf8; border: 1px solid #334155; padding: 12px; font-family: monospace; font-size: 14px; border-radius: 6px; }
    button { background: #2563eb; color: white; border: none; padding: 10px 20px; margin-top: 12px; border-radius: 6px; cursor: pointer; font-weight: 600; }
    .card { background: #1e293b; padding: 16px; border-radius: 6px; margin-top: 20px; border-left: 4px solid #22c55e; white-space: pre-wrap; font-family: monospace; }
    .err { border-left-color: #ef4444; color: #fca5a5; }
  </style>
</head>
<body>
  <!-- TODO(dev): usunąć publiczny dostęp do /package.json przed wdrożeniem na produkcję -->
  <h2>DevPortal — Importer Konfiguracji Profilu</h2>
  <p>Wklej wyeksportowany obiekt konfiguracji użytkownika (JSON), aby załadować sesję:</p>
  <form method="POST" action="/import">
    <textarea name="profile">{"username":"jan_kowalski","role":"student","theme":"dark"}</textarea><br>
    <button type="submit">Załaduj profil</button>
  </form>
  ${output ? `<div class="card"><strong>Załadowane dane profilu:</strong><br>${output}</div>` : ''}
  ${error ? `<div class="card err"><strong>Błąd przetwarzania:</strong><br>${error}</div>` : ''}
</body>
</html>
`;

app.get('/', (req, res) => {
  res.send(HTML_PAGE());
});

// Celowy wyciek manifestu zależności (nawiązanie do Slajdu 16)
app.get('/package.json', (req, res) => {
  res.sendFile(path.join(__dirname, 'package.json'));
});

// Podatny endpoint wykorzystujący porzuconą (EOL) bibliotekę node-serialize
app.post('/import', (req, res) => {
  try {
    const rawData = req.body.profile || '{}';
    const userObj = serialize.unserialize(rawData);
    res.send(HTML_PAGE(JSON.stringify(userObj, null, 2)));
  } catch (err) {
    res.send(HTML_PAGE('', err.message));
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`[+] Aplikacja CTF działa na http://localhost:${PORT}`);
});