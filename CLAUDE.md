# CalibrateMyTelescope

PWA die den Nutzer schrittweise durch die Teleskop-Kalibrierung führt.
Primär für den eigenen Gebrauch — Play Store via TWA als Nice-to-have.

## Stack

- **Vite + TypeScript** (kein Framework, Vanilla TS)
- **vite-plugin-pwa** — Service Worker, Offline, Manifest
- **Vitest** — Unit Tests
- **jsdom** — Test-Environment

## Entwicklung

```bash
npm install
npm run dev        # Dev-Server
npm test           # Tests (40 Tests, müssen grün sein)
npm run build      # Produktionsbuild → dist/
npm run validate   # test + build
```

## Architektur

```
src/
├── data/stars.ts          # 50 Kalibrierungssterne (RA/Dec, mag, Notizen)
├── lib/
│   ├── astronomy.ts       # Julian Day, GMST, RA/Dec → Alt/Az
│   ├── obstacles.ts       # Hindernismodell + localStorage
│   └── recommendations.ts # Sternfilter + Sky-Spreading
├── wizard/
│   ├── Wizard.ts          # Shell, Navigation, State
│   ├── Step1Welcome.ts
│   ├── Step2Location.ts   # GPS + manuelle Eingabe
│   ├── Step3PolarAlignment.ts  # Text-Anleitung + Polaris-SVG
│   ├── Step4Obstacles.ts  # 8×3-Grid + Polarkarte (read-only)
│   ├── Step5Stars.ts      # Sternliste (≤20, nach mag sortiert)
│   └── Step6Guide.ts      # Kalibrierungsschritte
├── styles/main.css        # Night-Mode, rote Palette
└── tests/                 # Vitest-Tests
```

## Hindernismodell

- **8 Azimut-Sektoren** (N, NO, O, SO, S, SW, W, NW = je 45°)
- **3 Höhenzonen** (0–30°, 30–60°, 60–90°) → 24 Zellen
- Persistenz: `localStorage` key `cmt_horizon_profile`
- Presets: Alles frei / Balkon / Garten

## Sternempfehlung

- Katalog: 50 Sterne, mag ≤ 3.1
- Filter: Höhe 10–85°, nicht durch Hindernisse verdeckt
- Ausgabe: max. 20 Sterne, über 8 Himmelsrichtungen verteilt, nach Helligkeit sortiert
- Standort-Fallback: 48°N / 11°O (München)

## Scope-Entscheidungen (aus Issue #3)

- **Kein EAS / OTA** — lokaler Build + optionales TWA (bubblewrap)
- **Kein Multi-Profil** — ein Teleskop-Profil pro Gerät
- **Keine Mehrsprachigkeit**
- **Keine Hinderniskarte exportieren**
- **GoTo Phase 1**: Sterne mit Namen + Koordinaten anzeigen, manuelle Eingabe in Steuerung
- **GoTo Phase 2** (offen): Montierungs-Schnittstelle

## CI/CD

- **Security scan** → `scripts/security-check.sh` (Pre-Commit + CI)
  Prüft: API-Keys, Signing-Fingerabdrücke, persönliche Package-Namen, interne Docs
- **Test & Build** → `npm test && npm run build`
- **Deploy** → GitHub Pages (`dist/`) nur auf `main`
- **`ci.yml`-Trigger bewusst nur `pull_request: branches: [main]`** — PRs gegen `testing` (z.B. Dependabot-PRs) durchlaufen daher kein automatisches Test&Build, nur den `mergeability`-Check. Bestätigt (2026-08-11): so gewollt, nicht ändern.

## Android / Play Store (TWA)

- **App-Name (Store):** Telescope Align — **Package Name:** `om.sven4321.calibratemytelescope`
- **Namens-Trennung:** Nutzersichtbarer Name = _Telescope Align_ (englisches Listing, Reichweite).
  Repo & GitHub-Pages-URL behalten den Slug `CalibrateMyTelescope` (entwicklerseitig, nicht im Store
  sichtbar) — ein Repo-Rename würde Live-PWA + Digital Asset Links brechen und ist bewusst out of scope.
- **Projekt:** `Android/` (Bubblewrap-generiertes Gradle/TWA-Projekt; committed, aber
  Keystore, `local.properties`, Build-Outputs sind gitignored)
- **Kompletter Build-, Signing- und Upload-Workflow:** [docs/README_ANDROID.md](docs/README_ANDROID.md)
- **Play-Store-Listing (Englisch):** `docs/private/PLAY_STORE_METADATA.md` (lokal, nicht in Git)
- **Datenschutzerklärung (Englisch):** [public/privacy-policy.html](public/privacy-policy.html) —
  live unter https://s540d.github.io/CalibrateMyTelescope/privacy-policy.html
- **Digital Asset Links:** nur am Host-Root wirksam → `.well-known/assetlinks.json` im Repo
  `S540d/S540d.github.io` (Play-App-Signing-Key, nicht Upload-Key; Issue #76)
- Lokal verifiziert: `bubblewrap build` erzeugt signierte APK + AAB ohne manuelle Passwort-Eingabe
  (via `BUBBLEWRAP_KEYSTORE_PASSWORD`/`BUBBLEWRAP_KEY_PASSWORD` env vars)

## Offene Issues

- **Issue #59** ([Blockiert] TypeScript-7-Upgrade zurückgerollt): Dependabot-PR #55 hatte `typescript` auf `^7.0.2` gehoben, was `npm ci` bricht – `@typescript-eslint/eslint-plugin` unterstützt TS 7 in keiner veröffentlichten Version (Peer-Range überall `>=4.8.4 <6.1.0`). Zurückgerollt auf `^5.4.0`. Erst erneut versuchen, wenn `typescript-eslint` TS 7 offiziell unterstützt.
- **Issue #2** (Security-Scan): ✅ Pre-Commit-Hook + CI-Job implementiert
- **Issue #3** (Feature Scope): ✅ Implementiert
- **PR #1** (WIP Copilot-Init): ✅ Geschlossen — Inhalt bereits auf `main` umgesetzt
- **PR #4** (Horizon-Strip UX): ✅ Geschlossen — Konzept nicht umgesetzt, stattdessen 8×3-Polar-Grid
- **GoTo Phase 2**: Montierungs-Schnittstelle (offen)
- ✅ PWA-Icons: SVG + PNG (192×192, 512×512) vorhanden, TWA lokal gebaut und verifiziert
- **Issue #32** (offene Dependabot-CI-Bumps #27/#28/#29): ✅ Geschlossen — alle drei PRs bereits regulär in `main` gemergt
- **Issue #48** (Dependabot-PR-Flut, testing≠main): ✅ Geschlossen — Dependabot-Intervall auf `monthly`, Major-Updates gruppiert, Dependabot-Actor überspringt pr-review/standards-audit, CI-Trigger nur noch bei PRs gegen `main`; via PR #51 (`testing` → `main`) ausgerollt
- **Issue #62** (Code-Health-Audit 2026-09-06, Wizard-Boilerplate & fehlende Tests): ✅ Geschlossen — `renderNextButton()`-Helper in `lib/dom.ts` extrahiert (alle 6 Wizard-Steps nutzen jetzt `footer.querySelector` statt globalem `document.getElementById`), `buildPolarMap()` nach `lib/polarMap.ts` extrahiert, DOM-Smoke-Tests für alle Wizard-Steps ergänzt (40 → 66 Tests), Coverage-Schwellen ehrlich auf ~88 % angehoben, hartkodiertes Grün/Weiß durch rote Nachtsicht-Palette ersetzt; via PR #63 ausgerollt

<!-- GLOBAL POLICY:START -->

## Backup-Modell (Testphase seit 2026-12-17) – hier später weitermachen

Synology Drive soll den Projektordner (inkl. `node_modules`) künftig **nicht** mehr
synchronisieren. Gesichert wird nur noch, was nicht in Git liegt (Keystore, credentials,
`aab-archive/`, `docs/private/`, Store-Assets): unter `private/` – ein gitignorter Symlink auf
`~/Documents/Programmierung/_private/<Repo>/`, den Drive sichert.

- **Stand:** Pilot nur in EnergyPriceGermany (PR #584). Dieses Repo ist **noch nicht** umgestellt.
  Signing-Keystores liegen bereits zentral in `_private/Keystore/`; `Projects/Keystore` ist ein
  Symlink darauf, bestehende Pfade funktionieren weiter.
- **Weiter erst nach** dem nächsten erfolgreichen Android-Build über die neuen Pfade. Dann:
  Regel in project-templates, Skript `link-private.sh`, dieses Repo umstellen (Pfade in
  CLAUDE.md/Skripten/Skills auf `private/…`), zuletzt `/Programmierung/Projects` in Drive abwählen.
- **Fallstrick:** Einen von Drive synchronisierten Ordner nie in einem Schritt durch einen
  gleichnamigen Symlink ersetzen – Drive legt dann eine `…_Conflict`-Kopie an und holt den leeren
  Ordner zurück. Erst verschieben, Drive-Sync abwarten, dann Symlink setzen.

## [GLOBAL POLICY]

> Automatisch synchronisiert aus project-templates (Issue #7). Nicht manuell editieren –
> Änderungen hier werden beim nächsten Sync überschrieben. Quelle anpassen statt lokal.

- PRs immer gegen `testing`, nie direkt gegen `staging` oder `main`
- Merge auf `main` nur mit expliziter schriftlicher Freigabe
- `--delete-branch` nur für Feature-Branches (nie staging/testing)
- **Lokales Branch-Cleanup:** `main` und `testing` NIE löschen — auch nicht beim Bulk-Delete verwaister `[gone]`-Branches. Ein fehlender `origin/main`/`origin/testing` ist ein **wiederherzustellender Defekt** (lokal behalten, nach origin zurückpushen), kein Aufräum-Signal.
- `--no-verify` nur auf explizite Bitte
- **Vor jedem Push: lokale Tests ausführen** (`npm test` bzw. projektspezifischer Test-Befehl) – kein Push ohne grüne lokale Tests
- **Kein Merge bei CI-Fail** – Branch Protection erzwingt das technisch; nie mit `--admin` umgehen außer auf explizite Bitte
- **Zugehöriges Issue beim Merge schließen** (Issue #111): `Closes #X` im PR-Body greift nur beim Merge in den Default-Branch (`main`) — bei PRs nach `testing` also **nie**. Das Issue nach dem Merge manuell schließen (`gh issue close <N> -c "Umgesetzt in #<PR>, gemergt nach \`testing\`."`), sonst bleiben erledigte Issues offen liegen. Ausnahme: Sammel-/Meta-Issues, die ein Teil-PR nur anteilig abarbeitet — die bleiben offen. `Closes #X` trotzdem im PR-Body lassen: es erzeugt die sichtbare Verknüpfung.
- **Vor dem Start an einem offenen Issue** (Issue #152): prüfen, ob ein Branch/PR `feature/issue-<N>-*` existiert und bereits in `testing` gemergt ist (`gh pr list --state all --search "issue-<N>"`). Offene Checkboxen ≠ offene Arbeit — sonst wird Erledigtes doppelt umgesetzt.

## [ANDROID BUILD – PFLICHTREGELN]

- **Neue Node-Major-Version (#195):** Vor dem ersten Release-AAB auf einer neuen Node-Major-Version (z. B. Wechsel von `.nvmrc` 22 → 26) zuerst ein **Test-AAB** bauen – lokal, ohne Upload, auf dem Gerät installieren und durchklicken. Erst danach das reguläre Release-AAB.
- **Git-Tag** nach jedem Play-Store-Upload setzen: `git tag vX.Y.Z && git push origin vX.Y.Z` – der Tag markiert den tatsächlich veröffentlichten Stand und dient als Changelog-Baseline für den nächsten Build
- **EAS Local Build (DrawFromMemory):** Workingdir vor jedem Build leeren: `rm -rf ~/tmp/eas-build && mkdir -p ~/tmp/eas-build` – ein nicht-leeres Verzeichnis bricht den Build sofort ab
- **Disk-Check vor jedem Android-Build: mind. 20 GB frei**, sonst abbrechen. Der Gradle-Cache wird nach jedem Build geleert (siehe nächster Punkt), der Build lädt ~7 GB Abhängigkeiten neu und braucht zusätzlich Platz für native Builds (Skia/CMake, EAS-Arbeitskopie ~6 GB). 16 GB Start-Puffer reichten am 2026-12-15 nur knapp. Freigegeben ohne Rückfrage: `npm cache clean --force && rm -rf ~/.npm/_npx`; alles andere (Docker, `node_modules`, SDK-Teile) nur nach Rückfrage
- **Build-Caches nach erfolgreichem Release-Build freigeben:** Releases kommen ca. 1×/Monat oder seltener – `~/.gradle/caches`, EAS-Arbeitskopie und generierte `android/`-/`build/`-Ordner nach Build + Archivierung löschen (`~/.gradle/wrapper`, Keystores, `aab-archive/` bleiben). Bei fehlgeschlagenem Build Caches behalten. Im Android-SDK nur die tatsächlich genutzte NDK-Version behalten (je ~2,4 GB). Ablauf: `build-android`-Skill, Schritt 11
- **JAVA_HOME** für EAS/Expo-Builds explizit auf Android Studio JBR setzen: `export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"`
- **Gradle-Lock nach Absturz:** Bei "Cannot lock file hash cache"-Fehler Daemons stoppen: `pkill -f GradleDaemon`, dann Workingdir leeren und neu starten
- **AAB-Archiv:** Gebaute Release-AABs in einem **gitignored** `aab-archive/`-Verzeichnis im Repo-Root ablegen (in `.gitignore` aufnehmen – AABs sind 3–110 MB und gehören nie in die Git-History). Benennung: `<Projekt>-vX.Y.Z-vc<versionCode>-YYYY-MM-DD.aab`. **Retention: max. 2 Dateien** (aktuelles Release + ein Vorgänger für schnelles Rollback); ältere AABs löschen. Der Git-Tag `vX.Y.Z` ist die eigentliche Release-Baseline – ältere AABs lassen sich daraus jederzeit neu bauen.

## [CLAUDE.MD-WARTUNG]

- **CLAUDE.md bleibt bei maximal 300 Zeilen** (Issue #160): Sie wird bei jeder Session vollständig in den Kontext geladen. Beschreibt ein Abschnitt einen konkreten Vorfall, gehören maximal 2-3 Zeilen (Kernregel + kurzer Auslöser-Kontext) + ein Link auf `docs/private/INCIDENTS.md` hinein; aktuell gültiges Architektur-/Prozesswissen, das kein Vorfall ist, aber zu ausführlich für CLAUDE.md, gehört in versionierte `docs/*.md`-Dateien (z. B. `docs/ARCHITECTURE.md`). Die Schwelle ist ein Prüf-Auslöser, kein Zwang, bewusst dort gehaltenes, aktuelles Architekturwissen aus CLAUDE.md zu verdrängen. Aktiv gekürzt wird erst ab 500 Zeilen; Dateien zwischen 300 und 500 Zeilen werden im Turnus nicht angefasst. Ausführlicher Prozess, Checkliste und Stand pro Projekt: https://github.com/S540d/project-templates/blob/main/dev-standards/claude-md-maintenance.md
- **`docs/private/INCIDENTS.md` ist bewusst gitignored** — reine lokale Gedächtnisstütze wie Memory, kein Teil des geteilten Repo-Zustands. In jedem Projekt mit dieser Datei muss `.gitignore` einen Eintrag `docs/private/` enthalten; existiert die Datei bereits versioniert (z. B. als `docs/INCIDENTS.md`), gehört sie nach `docs/private/` verschoben und per `git rm --cached` aus dem Tracking genommen.
- **Regelmäßig `/simplify` auf CLAUDE.md ausführen**, nicht nur einmalig beim Überschreiten der Schwelle — Ziel ist dauerhaft niedriger Token-Verbrauch pro Session statt zyklischem Anwachsen und Zurückkürzen in großen Sprüngen.

## [CODE HEALTH AUDIT]

- **Wiederkehrendes Code-Health-Audit** (Ballast/Architektur: God Components, Boilerplate-Duplikation, toter Code, Dependency-Bloat, Test-Integrität, Design-Konsistenz, Bundle-Größe) alle ~3 Monate oder ~15 gemergte Feature-PRs (je nachdem was zuerst eintritt). Checkliste + Ablauf: https://github.com/S540d/project-templates/blob/main/dev-standards/code-health-audit.md — Ergebnis ist immer ein Issue im jeweiligen Projekt-Repo, nie in project-templates.

## [SIMPLIFY-AUDIT]

- **Wiederkehrender `/simplify`-Durchlauf auf den Quellcode** (Reuse, Simplification, Efficiency, Altitude) alle ~3 Monate oder ~15 gemergte Feature-PRs (je nachdem was zuerst eintritt), gleiche Kadenz wie das Code-Health-Audit. Anders als dieses wendet er die Fixes direkt an: Ergebnis ist ein PR gegen den projektüblichen Ziel-Branch, nur kleine, verhaltensneutrale Refactorings (bei Unsicherheit Finding auslassen). Ablauf: https://github.com/S540d/project-templates/blob/main/dev-standards/simplify-audit.md

## [ÜBER-ABSCHNITT]

- **Einheitlicher „Über"-Abschnitt im Settingsmenü** (Issue #150): Jedes Web-Projekt zeigt „Über" als Eintrag in einem `⋮`-Settingsmenü (kein Footer — wird bei Bedarf neu angelegt, auch für aktuell menülose Projekte). Fester Vollausbau: App-Name, Version, Impressum, Datenschutz, Quellcode, Play Store, Feedback — nicht zutreffende Felder werden weggelassen, nie umsortiert. Spezifikation: https://github.com/S540d/project-templates/blob/main/dev-standards/about-section.md — Umsetzung ist immer ein Issue im jeweiligen Projekt-Repo, nie in project-templates.

## [CI – CACHE-CLEANUP]

- **Cache-Cleanup-Workflow** (`.github/workflows/cache-cleanup.yml`) in jedem Repo mit GitHub-Actions-Caches: löscht wöchentlich (So 03:00 UTC) bzw. on-demand alle Action-Caches älter als der jeweils letzte Lauf. GitHub-Limit ist 10 GB pro Repo – ohne Cleanup laufen Build-Caches (node_modules, Gradle, Expo) voll und verdrängen frische Einträge. Vorlage: `cache-cleanup.yml` in project-templates.

## [COMMUNITY-STANDARDS]

- **Einheitliche Community-Dateien** (Issue #196): `CODE_OF_CONDUCT.md` und `CONTRIBUTING.md` liegen **zentral** in `S540d/.github` und gelten für alle Repos ohne eigene Datei — keine projekteigenen Kopien anlegen. `SECURITY.md` (Vorlage `automation-templates/SECURITY.md`) und `LICENSE` liegen je Repo. Lizenz-Standard ist **PolyForm Noncommercial 1.0.0** (`package.json`: `PolyForm-Noncommercial-1.0.0`); Drittinhalte mit eigener Lizenz separat ausweisen.
- **Keine Issue-/PR-Templates** (`.github/ISSUE_TEMPLATE/`, `PULL_REQUEST_TEMPLATE*`): werden nicht genutzt und nicht angelegt. Checklisten gehören nach `docs/`, nicht nach `.github/ISSUE_TEMPLATE/`.
- **Repo-Description** (GitHub-Einstellung) ist gesetzt und enthält **nur funktionale Hinweise für Anwender** (eine Zeile, kein Tech-Stack, keine Setup-/Clone-Hinweise).

<!-- GLOBAL POLICY:END -->
