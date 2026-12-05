# CTF: OWASP A06:2021 — Vulnerable and Outdated Components

Interaktywne zadanie typu *playground* oraz środowisko demonstracyjne DevSecOps przygotowane w ramach przedmiotu **Bezpieczeństwo aplikacji internetowych i mobilnych (AGH)**.

Projekt ilustruje pełny cykl życia podatności z kategorii **OWASP A06:2021** (oraz **OWASP A03:2025 — Software Supply Chain Failures**): od wycieku manifestu zależności, przez analizę osiągalności (*Reachability Analysis*) i automatyczne bramki SCA w CI/CD, aż po zdalne wykonanie kodu (RCE) i wdrożenie poprawki.

---

## Struktura repozytorium

* `server.js` — podatna aplikacja webowa (*NexusOps Cloud*) wykorzystująca porzuconą bibliotekę `node-serialize@0.0.4` (`CVE-2017-5941`).
* `server.patched.js` — bezpieczna wersja aplikacji po usunięciu komponentów EOL i izolacji zasobów statycznych.
* `client.js` — skrypt frontendowy obsługujący szablony konfiguracji.
* `package.json` / `package-lock.json` — manifesty projektu zawierające aktywną podatną zależność (`node-serialize`) oraz nieużywaną podatną zależność (`lodash@4.17.15`).
* `sbom.json` — wykaz składników oprogramowania (SBOM) wygenerowany w standardzie **CycloneDX**.
* `.github/workflows/main.yml` — automatyczny pipeline CI/CD (GitHub Actions) wykonujący generowanie SBOM oraz skan `npm audit`.
* `.env` — plik konfiguracyjny środowiska zawierający sekrety produkcyjne oraz flagę `CTF_FLAG`.

---

## Wymagania wstępne

* **Node.js** w wersji `18+` (wraz z menedżerem pakietów `npm`)
* **Git**

---

## Instalacja i uruchomienie środowiska

1. Sklonuj repozytorium i przejdź do katalogu projektu:
   ```bash
   git clone [https://github.com/MarcinPatrykL/ctf-owasp-a06-supply-chain.git](https://github.com/MarcinPatrykL/ctf-owasp-a06-supply-chain.git)
   cd ctf-owasp-a06-supply-chain
2. Zainstaluj zależności projektu:
   ```bash
   npm install
3. Uruchom podatną aplikację CTF:
   ```bash
   npm start
  Aplikacja będzie dostępna pod adresem: http://localhost:3000
