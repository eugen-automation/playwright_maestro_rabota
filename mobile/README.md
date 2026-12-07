# Android — Maestro

Planul și cazurile sunt în [TEST_PLAN](TEST_PLAN.md). Rezultatele observate sunt
în [EXECUTION](EXECUTION.md). Owner: automation.

Scenarii publice, navigare și parcursuri autentificate. Toate sunt E2E native;
testele unitare și de integrare ale aplicației necesită sursa acesteia.
Build verificat: `md.rabota` 4.6.7 / 470, Android 13, Pixel 7, română.

## Acoperire E2E

| Pagină / traseu        | Verificare implementată                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| Login și Setări        | Identitatea contului configurat, delogare și acces privat închis după restart                |
| Acasă → căutare → post | Sugestie QA, rezultate, aceeași companie/titlu în detalii și revenire                        |
| Aplicări               | Starea goală a contului și revenirea în căutare; accesul ca oaspete                          |
| Salvate / Ascunse      | Navigarea subtaburilor; salvare, read-back după restart și eliminarea postului creat de test |
| Abonare                | Starea goală și legătura spre căutare                                                        |
| CV-uri                 | Starea fără CV, accesul ca oaspete și păstrarea sesiunii/ecranului la reluare                |
| Formular „Trimite CV”  | Deschidere din detalii, atașare/scrisoare/consimțământ vizibile, anulare fără aplicare       |
| Meniul principal       | Destinațiile companii, profesii, orașe și contacte, cu revenire la Acasă                     |
| Regiune și Back        | Alegere Chișinău/Moldova, anulare selector și revenire din rezultate                         |

Sunt 13 cazuri: patru smoke și nouă regression. Parcursul complet reprezentativ
este [candidate-journey.yaml](flows/auth/candidate-journey.yaml). Inventarul de
mai sus descrie verificările executabile; trimiterea candidaturii și crearea unui
CV nu sunt incluse în verificarea paginilor respective.

## Rulare din rădăcina repository-ului

Node 24, Java și Maestro 2.12.1 trebuie să fie disponibile în PATH, împreună cu
ADB. Emulatorul trebuie pornit, deblocat și conectat la internet. Aplicația trebuie
instalată și configurată în română; suitele păstrează datele și permisiunile.

În `.env` local ignorat, configurați variabilele deja definite de repository:

```dotenv
ANDROID_APP_ID=md.rabota
ANDROID_DEVICE_ID=emulator-5554
ANDROID_APP_VERSION=4.6.7
ALLOW_ANDROID_READ_ONLY=true
```

Păstrați și `WEB_BASE_URL` și `TEST_LOCALE=ro-MD`, cerute de loader-ul comun.
Pentru scenariile publice nu sunt necesare credențiale sau activarea suitelor web/API.

```powershell
npm.cmd run check:mobile
npm.cmd run test:mobile:android -- --suite smoke
npm.cmd run test:mobile:android -- --suite regression
```

Pentru scenariile cu cont, folosiți credențialele existente în `.env` și opțiunea
`--account`. `.env` indică încă un dispozitiv fizic; selectați emulatorul din shell:

```powershell
$env:ANDROID_DEVICE_ID='emulator-5554'
npm.cmd run test:mobile:android -- --account --suite smoke
npm.cmd run test:mobile:android -- --account --suite regression
```

`--account` include fluxurile care folosesc sau modifică sesiunea contului de test.
`TEST_ACCOUNT_USERNAME` și `TEST_ACCOUNT_PASSWORD` sunt citite din `.env` și
injectate numai în procesul Maestro, fără argumente shell cu secrete. Nu este
necesară activarea proiectului web/API de autentificare. Execuția fără `--account`
exclude aceste fluxuri.

Contul dedicat observat nu are CV, aplicări, favorite sau abonări. Testele verifică
aceste precondiții și nu șterg date preexistente pentru a le satisface. Verifică
identitatea sesiunii în Setări și execută `logout.yaml` în `onFlowComplete`, inclusiv
dacă verificările eșuează. Nu rulați în paralel pe același cont sau emulator.

Runner-ul încearcă separat delogarea la terminarea suitei, inclusiv dacă un cleanup
de favorită a eșuat. Rezultatul acestei verificări este în `cleanup.json` și
`cleanup.xml`, separat de rezultatele cazurilor; nu este o rerulare a testelor.

Un singur scenariu:

```powershell
npm.cmd run test:mobile:android -- --flow mobile/flows/jobs/vacancy-navigation.yaml
```

Runner-ul validează YAML/helper-ele, versiunea Maestro, dispozitivul și build-ul
instalat. Generează JUnit, metadate și artefacte în `reports/mobile/android/`.
`check:mobile` este validare statică, nu execuție pe emulator.

Rulare directă cu Maestro, pentru depanare sau prin Maestro MCP (`APP_ID` în env):

```powershell
maestro --device emulator-5554 test --include-tags smoke --exclude-tags authenticated -e APP_ID=md.rabota mobile
maestro --device emulator-5554 test --include-tags regression --exclude-tags authenticated -e APP_ID=md.rabota mobile
```

## GitHub Actions

[Run Maestro Tests](../.github/workflows/maestro.yml) is prepared locally; it has
not been pushed or executed on GitHub. Once published to the GitHub repository,
it will run on pull requests to `main` and through **Actions → Run Maestro Tests
→ Run workflow**. Flow validation always runs when the workflow is triggered.
Set these repository variables in **Settings → Secrets and variables
→ Actions → Variables** to enable emulator execution:

| Variable                  | Value                                                         |
| ------------------------- | ------------------------------------------------------------- |
| `ALLOW_ANDROID_READ_ONLY` | `true` to opt in to live public Android smoke tests           |
| `ANDROID_APK_URL`         | Direct HTTPS URL for the reviewed, Romanian-ready APK         |
| `ANDROID_APP_ID`          | Package ID matching that APK, e.g. `md.rabota`                |
| `ANDROID_APP_VERSION`     | Exact reviewed APK versionName, e.g. `4.6.7`                  |
| `WEB_BASE_URL`            | Verified web origin required by the shared environment loader |

The APK must support Android 13 / x86_64 (a universal APK is also suitable).
This repository has no app source, so the workflow downloads an existing APK;
there is no application build or deployment step. Use a stable, versioned URL
without embedded credentials. No Maestro Cloud subscription or account secrets
are required.

The emulator uses Android API 33, a Pixel 7 profile and Romanian locale. Java 17
and Maestro 2.12.1 match the runner prerequisites. The existing runner checks the
installed package/version and executes public smoke flows without `--account`.
JUnit, run metadata, and available debug/screenshots are uploaded as
`maestro-android-results` for seven days, including on failure. Failures before
report creation may have only the Actions logs. With the opt-in unset, the
emulator job is skipped; successful validation alone is not a device-test pass.
The first hosted run must confirm fresh-install startup and Romanian UI; local
execution evidence does not certify this CI environment.

References: [official CLI installation](https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli),
[official Maestro Cloud GitHub integration](https://docs.maestro.dev/maestro-cloud/ci-cd-integration/github-actions),
and [Android emulator runner](https://github.com/ReactiveCircus/android-emulator-runner).

## Organizare și limite

`flows/` conține cazurile executabile; `subflows/` conține lansarea, autentificarea,
căutarea comună și selectorul de regiune; `scripts/` capturează identitatea din
cardul selectat fără ID-uri de post hardcodate. Header-ele folosesc `${APP_ID}`.

Fiecare caz începe prin lansarea comună și revenire la formularul Acasă. Fluxurile
nu șterg datele aplicației; scenariile cu cont își stabilesc explicit sesiunea. Reluarea folosește
`stopApp: false` pentru a testa păstrarea ecranului. UI-ul observat expune text
Flutter, fără resource ID; selectorii sunt limitați la română și build-ul verificat.

Datele sunt live: QA trebuie să aibă rezultate, ordinea și timestamp-urile pot
varia. Se compară titlul și compania selectate cu detaliile, fără valori fixe.
Selectorul de sugestie folosește indexul 1 deoarece inputul și sugestia au același
text; modificarea ierarhiei poate necesita actualizarea lui. Nu există retry-uri
automate de suită sau aserțiuni opționale.

Tag-urile `logged-out`, `state-reset`, `destructive`, `flaky` rămân excluse.
Operațiile de sesiune sunt disponibile cu `--account`. Completarea CV-ului,
trimiterea candidaturilor, mesajele și crearea abonărilor necesită date și destinații
de test; nu sunt executate către angajatori reali.

Politica actuală interzice locatorii pe coordonate, inclusiv în helper-e și cleanup.
Validatorul respinge `point` și timeout-urile adăugate aserțiunilor; operațiile
asincrone lungi pot folosi în continuare `extendedWaitUntil`.

Ierarhiile build-ului inspectat nu expun text/ID pentru meniu, username, parolă,
favorită și închiderea formularului. Pașii respectivi eșuează explicit cu mesaj
`Blocked`, fără skip, retry sau ID-uri inventate. Cele șase cazuri cu sesiune și
cazul `menu-destinations` depind de aceste elemente; rezultatele istorice nu
certifică versiunea actuală. Sunt necesare etichete accesibile sau identificatori
Flutter Semantics în aplicație, apoi verificarea ierarhiei și înlocuirea blockerelor.
Restricția runner-ului la 1080x2400 a fost eliminată; alte dispozitive rămân
neverificate până la execuție. Nu este permisă rularea în paralel pe același cont.

Runner-ul maschează credențialele în consola capturată și în artefactele text ale
rulării. Capturile de ecran și logurile globale Maestro rămân locale și pot conține
date ale contului; nu le publicați fără verificare. Toate rapoartele sunt ignorate
de Git. Pentru execuțiile cu cont, folosiți runner-ul, care gestionează injectarea
credențialelor și mascarea, nu comenzile directe publice de mai sus.
