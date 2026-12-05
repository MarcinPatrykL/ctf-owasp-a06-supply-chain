const express = require('express');
const serialize = require('node-serialize');
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: true }));

// Celowy, realistyczny błąd konfiguracji: wystawienie katalogu głównego jako /static
// Pozwala pobrać /static/package.json, ale Express domyślnie blokuje pliki z kropką (/static/.env -> 404)
app.use('/static', express.static(__dirname));

app.use((req, res, next) => {
  res.setHeader('X-Service-Name', 'NexusOps-Config-Manager');
  res.setHeader('X-Build-Version', '2.4.1-prod');
  next();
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
  <title>NexusOps Cloud — Konfiguracja Mikroserwisów</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: #090d16; color: #e2e8f0; line-height: 1.5; }
    nav { background: #111827; border-bottom: 1px solid #1f2937; padding: 14px 32px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-weight: 700; font-size: 18px; color: #38bdf8; letter-spacing: 0.5px; }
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
    textarea { width: 100%; height: 220px; background: #090d16; color: #38bdf8; border: 1px solid #334155; border-radius: 8px; padding: 14px; font-family: 'Cascadia Code', monospace; font-size: 13px; resize: vertical; }
    .btn-primary { background: #2563eb; color: white; border: none; padding: 10px 20px; border-radius: 6px; font-weight: 600; cursor: pointer; margin-top: 14px; width: 100%; }
    .btn-primary:hover { background: #1d4ed8; }
    pre { background: #090d16; border: 1px solid #1f2937; padding: 14px; border-radius: 8px; font-family: 'Cascadia Code', monospace; font-size: 12.5px; overflow-x: auto; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; color: #a7f3d0; min-height: 220px; }    pre.err { border-color: #991b1b; color: #fca5a5; }
    footer { text-align: center; color: #475569; font-size: 12px; margin-top: 40px; }
  </style>
</head>
<body>
  <nav>
    <div class="brand">NexusOps Cloud <span>Internal Config Importer</span></div>
    <div class="badges">
      <span class="badge ok">● API Online</span>
      <span class="badge">Środowisko: Staging-EU</span>
      <span class="badge">v2.4.1</span>
    </div>
  </nav>

  <div class="container">
    <div class="panel">
      <h2>Import konfiguracji usługi</h2>
      <p class="sub">Wklej zserializowany obiekt JSON, aby załadować parametry mikroserwisu do pamięci węzła.</p>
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
      <h2>Wynik deserializacji i status węzła</h2>
      <p class="sub">Podgląd obiektu przetworzonego przez parser backendowy:</p>
      ${error
        ? `<pre class="err">[BŁĄD PARSERA]\n${error}</pre>`
        : `<pre>${output || '// Oczekiwanie na przesłanie konfiguracji...'}</pre>`
      }
    </div>
  </div>

  <footer>NexusOps Platform &copy; 2026 &bull; AGH Cyberbezpieczeństwo Playground (OWASP A06:2021)</footer>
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
    // PODATNOŚĆ: porzucona (EOL) biblioteka node-serialize@0.0.4 (CVE-2017-5941)
    const parsedConfig = serialize.unserialize(rawData);
    res.send(renderPortal(JSON.stringify(parsedConfig, null, 2), '', rawData));
  } catch (err) {
    res.send(renderPortal('', err.message, rawData));
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`[+] NexusOps CTF działa na http://localhost:${PORT}`);
});