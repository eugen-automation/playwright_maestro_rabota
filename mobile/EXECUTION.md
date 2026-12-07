# Execuție Android

## Politica fără coordonate — 2026-12-06

Locatorii `point` au fost eliminați. Pentru cele cinci controale fără text/ID
verificabil (meniu, username, parolă, favorită, închidere formular), fluxurile
raportează explicit `Blocked` prin aserțiuni care eșuează. Șapte cazuri depind de
aceste controale. Este necesară expunerea lor în arborele de accesibilitate al
aplicației și verificarea pe dispozitiv înainte de implementarea selectorilor.

Validarea statică a celor 13 fluxuri, cele 32 de teste de infrastructură,
TypeScript, lint și formatarea fișierelor modificate au trecut.

Ulterior a fost conectat și autorizat un Realme RMX3363 cu `md.rabota` 4.6.16 / 560.
Ierarhia Acasă confirmă că iconița meniului rămâne fără text/ID. Proba Maestro
pentru deschiderea tabului CV-uri a eșuat după blocarea telefonului; nu este
contabilizată ca defect de produs sau execuție a suitei. Nu au fost introduse
credențiale și nu au fost modificate date de cont. Celelalte controale necesită
reinspectare cu dispozitivul deblocat. Dovezile locale sunt în
`reports/mobile/selector-migration/`. Nu a fost schimbat build-ul fixat în `.env`.
Rezultatele de mai jos sunt istorice și se referă la implementarea anterioară
pe coordonate.

## Extindere autentificată — verificare curentă

Data: 2026-11-25. Această secțiune actualizează raportul public al primei iterații
de mai jos. Sunt implementate 13 cazuri: patru smoke și nouă regression.

Parcursul `AND-AUTH-01` a trecut în rularea
`2026-11-25T16-18-11-841Z-018f7d07-6db1-410e-ba6f-6aa75051b3b9`: logare, identitate,
toate taburile, căutare, detalii și delogare, 113 secunde.

Regresia finală pe caz: **7 passed, 2 failed / 9 cazuri**. Rezultatul agregă
rularea completă a regresiei cu rerularea cazului de favorite după corectarea
selectorilor. Suita smoke finală (patru cazuri) este în execuție.

| Caz                      | Rezultat final | Verificare                                                                                |
| ------------------------ | -------------- | ----------------------------------------------------------------------------------------- |
| AND-AUTH-02              | Passed         | Ecranul CV și sesiunea supraviețuiesc fundalului/restartului; identitatea este verificată |
| AND-AUTH-03              | Passed         | Logout și restart păstrează închis accesul privat la Aplicări/CV-uri                      |
| AND-AUTH-04              | Passed         | Salvare → restart → același post → eliminare → listă goală → logout                       |
| AND-AUTH-05              | Passed         | Formularul de aplicare se deschide și se anulează fără candidatură                        |
| AND-NAV-01               | Passed         | Toate taburile principale sunt accesibile ca oaspete; paginile private cer login          |
| AND-NAV-02               | Passed         | Companii, profesii, orașe și Contacte se deschid din meniu, cu revenire Acasă             |
| AND-MOB-PUBLIC-FILTER-01 | Passed         | Chișinău/Moldova actualizează formularul                                                  |
| AND-MOB-PUBLIC-RESUME-01 | Failed         | După reluarea listei QA, Android Back nu revine la formular                               |
| AND-MOB-PUBLIC-SEARCH-01 | Failed         | Android Back lasă selectorul de posturi deschis                                           |

Rădăcini de dovezi în `reports/mobile/android/`:

```text
2026-11-25T16-31-17-925Z-d0c3e5dc-e563-4014-928e-fb048bb9b45b  regression 6/9 passed, versiunea inițială a cazului de favorite eșuată
2026-11-25T17-35-22-897Z-5f91f853-2178-407c-b2e9-90d2e30fdbf9  favorite final 1/1 passed; cleanup separat passed
2026-11-25T17-38-29-265Z-132632e2-467a-4a62-8538-c9ad01a03335  smoke final în execuție
```

Sunt păstrate `junit.xml`, `run.json`, `result.json`, capturi/ierarhii pentru eșecuri
și loguri. `cleanup.json`/`cleanup.xml` verifică separat sesiunea delogată; acest
teardown nu intră în cele 13 cazuri. Cazul de favorite a trecut în 136,271 secunde.
Lista finală goală și delogarea au fost verificate.

Investigația favoritei a arătat că antetul poate păstra textul anterior deși postul
este salvat. Testul verifică acum identitatea din card și detalii, inclusiv după
restart. Cleanup-ul a necesitat și mutarea expresiei regex compuse în scriptul
Maestro; variabila simplă rezultată a fost verificată prin execuția finală și prin
testul local care respinge o altă companie. Eșecurile intermediare sunt păstrate în
artefacte și nu sunt numărate ca eșecuri ale versiunii finale a cazului.

Execuția `2026-11-25T16-53-47-750Z-f761f148-2d6a-4ad3-91d0-ba46ffa225ed` a fost
întreruptă de infrastructura de execuție, fără JUnit de produs finalizat. Are
`result.json=failed` și cleanup separat trecut. Este exclusă din rezultatele pe
caz; execuția finală a favoritei de mai sus a confirmat comportamentul complet.

Validări locale finale: YAML 13 fluxuri, TypeScript, lint, Prettier și **30 teste
de infrastructură passed**. `check:docs` rămâne failed pe linkurile preexistente
enumerate în raportul inițial de mai jos; nu sunt erori în linkurile mobile noi.

Comenzile actuale sunt în [README](README.md). Se folosește `--account`, iar
dispozitivul din `.env` se suprascrie în shell cu `emulator-5554`. Contul observat
nu are CV, aplicări sau abonări. Favorita creată în explorare a fost eliminată,
iar lista goală a fost verificată înaintea suitei. Nu a fost trimisă nicio candidatură.

MCP a fost folosit pentru inventarierea inițială a ierarhiei și formularului. O
sesiune MCP rămasă blocată a fost oprită pentru a elibera driverul; explorarea
ulterioară a folosit ierarhia ADB și capturi, iar scenariile finale rulează prin
Maestro CLI. Două încercări inițiale au eșuat înainte de test din cauza driverului,
una din cauza ID-ului fizic rămas în `.env`, iar o primă versiune a helper-ului de
meniu a avut coordonate procentuale zecimale neacceptate; helper-ul a fost corectat
și parcursul complet a trecut. Acestea nu sunt defecte ale aplicației.

Credențialele sunt injectate prin mediul procesului, nu prin argumente shell sau
fișiere YAML. Runner-ul maschează consola și artefactele text ale suitei. Capturile
și logurile globale Maestro rămân locale; necesită verificare înainte de partajare.
Rulările noi înregistrează și SHA-256 pentru sursele YAML/JS mobile în `run.json`.
Selectori pe coordonate sunt folosiți doar pentru elementele Flutter fără etichetă;
runner-ul refuză o altă dimensiune decât 1080x2400 pentru aceste scenarii.

Aplicarea cu succes necesită un CV și un anunț controlat; utilizatorului i-au fost
cerute aceste date. Testul de deschidere/anulare a formularului nu este prezentat
ca acoperire a trimiterii. Harta, notificările, înregistrarea, resetarea prin email,
editarea CV-ului, mesageria și ștergerea contului nu sunt certificate.

## Prima iterație — numai fluxuri publice

Data: **2026-11-25**. Rezultat final CLI: **4 passed, 2 failed / 6 cazuri**.
Acesta este un rezultat de dezvoltare pe un singur emulator, cu date publice live,
nu o certificare de release. Owner: automation.

### Mediu și comenzi

- Pachet: `md.rabota`, versiune `4.6.7`, versionCode `470`.
- Dispozitiv: `emulator-5554`, Pixel 7, Android 13, interfață română.
- Maestro CLI: `2.12.1`. Sursa este working tree cu modificări necomise.
- Au fost rulate `npm.cmd run test:mobile:android -- --suite smoke` și
  `npm.cmd run test:mobile:android -- --suite regression` cu configurația Android
  și opt-in-ul read-only explicit în mediul procesului.
- Fără conturi, resetarea aplicației sau modificări de date pe backend. Permisiunile
  existente au fost păstrate. Căutările pot actualiza istoricul local al aplicației.

### Rezultate pe fișierele implementate

| Caz                      | CLI    | Observație                                                             |
| ------------------------ | ------ | ---------------------------------------------------------------------- |
| AND-MOB-001-01           | Passed | Formularul și rubricile sunt accesibile                                |
| AND-MOB-PUBLIC-SEARCH-02 | Passed | Selectarea QA deschide carduri publice                                 |
| AND-MOB-PUBLIC-JOBS-01   | Passed | Titlul și compania corespund detaliilor; Back din detalii funcționează |
| AND-MOB-PUBLIC-FILTER-01 | Passed | Chișinău și Toată Moldova actualizează formularul                      |
| AND-MOB-PUBLIC-SEARCH-01 | Failed | După hideKeyboard și Android Back, selectorul rămâne deschis           |
| AND-MOB-PUBLIC-RESUME-01 | Failed | Lista QA supraviețuiește reluării; Android Back nu revine la formular  |

Smoke: **3/3 passed**, 75,856 secunde de execuție a fluxurilor. Regresie:
**1/3 passed**, două eșecuri la aserțiunea `Caută job` după Android Back.
Aserțiunile sunt păstrate, fără retry, skip, optional sau înlocuire cu tap pe Acasă.

### Investigație Android Back

1. Deschide Acasă → „Cuvânt-cheie: jobul căutat”.
2. Ascunde tastatura și apasă Android Back.
3. Așteptat în caz: selectorul se închide și formularul reapare.
4. Observat: „Selectează postul” rămâne vizibil, tastatura este ascunsă.

Problema a apărut atât în Maestro MCP, cât și în CLI. După terminarea suitei,
un `adb shell input keyevent KEYCODE_BACK` suplimentar a lăsat același selector
deschis, confirmat prin ierarhia UI. Acest control suplimentar este explorare,
nu un nou test trecut. Pentru reluare, captura eșecului arată lista QA încă activă.
Back din detaliul postului funcționează în testul smoke.

Comportamentul necesită triere în aplicație și confirmarea cerinței de navigare;
nu este atribuit definitiv unei cauze interne fără sursă. Eșecurile sunt semnale
de regresie pentru build-ul observat, nu probleme ascunse prin automatizare.

### Dovezi locale

Rădăcina proiectului conține directoarele ignorate de Git:

```text
reports/mobile/android/2026-11-25T15-17-33-947Z-8221974f-4d6a-4e5c-8025-e63807b67bf9/
reports/mobile/android/2026-11-25T15-19-46-622Z-13e69c48-c702-4f25-b3a6-46a2f3532a7b/
```

Fiecare conține `run.json`, `result.json`, `junit.xml`, loguri și artefacte Maestro.
Regresia include capturi și ierarhii ale ambelor eșecuri în `artifacts/`.
Artefactele sunt locale, fără retenție externă stabilită; nu sunt dovadă de release
reproductibil dintr-un commit curat. `run.json` înregistrează commit-ul de bază și
faptul că working tree-ul are modificări.

MCP a fost folosit pentru inspectarea selectorilor și rularea fișierelor: smoke
3/3 passed; regresia a reprodus aceleași două eșecuri. După execuția CLI, conexiunea
MCP existentă a devenit `UNAVAILABLE`; acea încercare nu este contorizată ca eșec
de produs sau execuție suplimentară a suitei.

### Verificări locale

- `check:mobile`: șase fluxuri valide.
- `typecheck`, `lint`, `test:foundation`: passed, 28 teste de infrastructură.
- Prettier pentru fișierele mobile și README: passed.
- `check:docs`: failed din cauza linkurilor preexistente lipsă către `AGENTS.md`,
  `mobile/AGENTS.md` și exemple/imagini din skill-urile locale. Niciun link nou din
  documentația mobile nu apare în erori.
- Node disponibil: 26.13.1; proiectul declară Node 24. Rezultatele de mai sus
  descriu mediul efectiv folosit, fără a certifica compatibilitatea Node 24.

Inițial CLI nu a putut crea loguri în profilul utilizatorului din sandbox.
Rulările cu acces la directorul de loguri au funcționat; problema inițială de
inițializare nu este contorizată ca eșec de test Android.

Testele unitare/de integrare propuse în [plan](TEST_PLAN.md) nu au fost implementate
sau executate, deoarece sursa aplicației nu este prezentă. Utilizatorul a ales
continuarea cu fluxurile publice disponibile.
