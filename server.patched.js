const express = require('express');
const path = require('path');

const app = express();
app.disable('x-powered-by'); // Ukrycie nagłówka technologii
app.use(express.urlencoded({ extended: true }));

// NAPRAWA 1: Udostępniamy wyłącznie konkretny plik frontendowy zamiast całego katalogu projektu
app.get('/static/client.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'client.js'));
});

const renderPortal = (output = '', error = '', currentPayload = '') => {
  const defaultJson = currentPayload || JSON.stringify({
    service: "api-gateway-eu",
    version: "2.4.1",
    rateLimit: { enabled: true, maxRequestsPerMin: 1200 },
    upstream: "http://10.24.18.12:8080"
  }, null, 2);

  return `<!DOCTYPE html>
<html lang="pl">
<head>
  <meta charset="UTF-8">
  <title>NexusOps Cloud [PATCHED] — Konfiguracja Mikroserwisów</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: #090d16; color: #e2e8f0; line-height: 1.5; }
    nav { background: #111827; border-bottom: 1px solid #065f46; padding: 14px 32px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-weight: 700; font-size: 18px; color: #34d399; letter-spacing: 0.5px; }
    .brand span { color: #94a3b8; font-weight: 400; font-size: 13px; margin-left: 10px; }
    .badges { display: flex; gap: 10px; font-size: 12px; }
    .badge { background: #1e293b; border: 1px solid #334155; padding: 4px 10px; border-radius: 999px; color: #94a3b8; }
    .badge.ok { border-color: #059669; color: #34d399; }
    .container { max-width: 1050px; margin: 32px auto; padding: 0 20px; display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 24px; }
    .panel { background: #111827; border: 1px solid #1f2937; border-radius: 10px; padding: 22px; min-width: 0; }
    h2 { font-size: 16px; margin-bottom: 6px; color: #f8fafc; }
    p.sub { font-size: 13px; color: #94a3b8; margin-bottom: 16px; }
    .presets { display: flex; gap: 8px; margin-bottom: 12px; }
    .btn-preset { background: #1e293b; color: #cbd5e1; border: 1px solid #334155; padding: 6px 12px; border-radius: 6px; font-size: 12px; cursor: pointer; }
    .btn-preset:hover { background: #334155; }
    textarea { width: 100%; height: 220px; background: #090d16; color: #34d399; border: 1px solid #334155; border-radius: 8px; padding: 14px; font-family: 'Cascadia Code', monospace; font-size: 13px; resize: vertical; }
    .btn-primary { background: #059669; color: white; border: none; padding: 10px 20px; border-radius: 6px; font-weight: 600; cursor: pointer; margin-top: 14px; width: 100%; }
    .btn-primary:hover { background: #047857; }
    pre { background: #090d16; border: 1px solid #1f2937; padding: 14px; border-radius: 8px; font-family: 'Cascadia Code', monospace; font-size: 12.5px; overflow-x: auto; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; color: #a7f3d0; min-height: 220px; }
    pre.err { border-color: #991b1b; color: #fca5a5; }
    footer { text-align: center; color: #475569; font-size: 12px; margin-top: 40px; }
  </style>
</head>
<body>
  <nav>
    <div class="brand">NexusOps Cloud <span>[WERSJA ZAŁATANA]</span></div>
    <div class="badges">
      <span class="badge ok">● JSON.parse() Active</span>
      <span class="badge">v2.4.2-secure</span>
    </div>
  </nav>

  <div class="container">
    <div class="panel">
      <h2>Import konfiguracji usługi</h2>
      <p class="sub">Wklej obiekt JSON, aby bezpiecznie zweryfikować parametry mikroserwisu.</p>
      <div class="presets">
        <button type="button" class="btn-preset" onclick="loadPreset('gateway')">Szablon: API Gateway</button>
        <button type="button" class="btn-preset" onclick="loadPreset('rbac')">Szablon: Polityka RBAC</button>
      </div>
      <form method="POST" action="/import">
        <textarea id="profile-input" name="profile">${defaultJson}</textarea>
        <button type="submit" class="btn-primary">Zastosuj i zweryfikuj konfigurację</button>
      </form>
    </div>

    <div class="panel">
      <h2>Wynik parsowania i status węzła</h2>
      <p class="sub">Podgląd obiektu przetworzonego przez natywny parser JSON:</p>
      ${error
        ? `<pre class="err">[BŁĄD PARSERA]\n${error}</pre>`
        : `<pre>${output || '// Oczekiwanie na przesłanie konfiguracji...'}</pre>`
      }
    </div>
  </div>

  <footer>NexusOps Platform &copy; 2026 &bull; Wersja zabezpieczona (OWASP A06:2021)</footer>
  <script src="/static/client.js"></script>
</body>
</html>`;
};

app.get('/', (req, res) => {
  res.send(renderPortal());
});

app.post('/import', (req, res) => {
  const rawData = req.body.profile || '{}';
  try {
    // NAPRAWA 2: Zastąpienie porzuconej paczki node-serialize (EOL) natywnym JSON.parse()
    const parsedConfig = JSON.parse(rawData);
    res.send(renderPortal(JSON.stringify(parsedConfig, null, 2), '', rawData));
  } catch (err) {
    res.send(renderPortal('', 'Nieprawidłowy format JSON: ' + err.message, rawData));
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`[+] Bezpieczna wersja działa na http://localhost:${PORT}`);
});