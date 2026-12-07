# Plan de testare Android — Rabota.md

Data: 2026-11-25. Owner: echipa de automatizare a acestui repository.
Țintă observată: `md.rabota` 4.6.7 (versionCode 470), Pixel 7,
`emulator-5554`, Android 13, interfață română.

## Extindere E2E autentificată — 2026-11-25

Utilizatorul a cerut extinderea la parcursurile complete, cu credențialele existente
în proiect. Această secțiune actualizează limita publică a primei iterații de mai
jos. Toate cazurile de aici sunt E2E Maestro pe aplicația și backend-ul reale.

| ID          | Suită      | Parcurs și rezultat verificat                                                                                                                                                                      |
| ----------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AND-AUTH-01 | smoke      | Lansare → logout inițial → login → identitate în Setări → Aplicări → căutare → Salvate/Ascunse → Abonare → căutare → CV-uri → Acasă → QA → detalii cu aceeași identitate → Back → logout verificat |
| AND-AUTH-02 | regression | Login → CV-uri → Android Home → reluare pe același ecran → oprire/lansare proces → identitatea contului încă validă → logout                                                                       |
| AND-AUTH-03 | regression | Login → logout → Aplicări și CV-uri cer autentificare → restart → accesul privat rămâne închis                                                                                                     |
| AND-NAV-01  | regression | Logout inițial → toate cele cinci taburi ca oaspete → Salvate/Ascunse → Acasă; verifică porțile de autentificare pentru paginile private                                                           |
| AND-NAV-02  | regression | Meniu → companii → Acasă → profesii → Acasă → orașe → Acasă → Contacte → Acasă                                                                                                                     |

În plus, AND-AUTH-04 (regression) verifică salvarea postului ales dinamic, persistența
după restart, aceeași identitate în detalii și eliminarea favoritei create de test.
Cleanup-ul modifică doar acel post, numai dacă lista era goală înaintea testului și
identitatea corespunde. AND-AUTH-05 (regression) deschide formularul „Trimite CV”,
verifică atașarea/scrisoarea/consimțământul și anulează, apoi verifică lipsa aplicărilor.
Acesta nu este un test al trimiterii cu succes a unei candidaturi.

Contul dedicat a fost verificat: fără CV, aplicări, favorite și abonări. Aceste stări
sunt precondiții explicite, nu ramuri care acceptă orice rezultat. Identitatea este
comparată cu username-ul configurat, nu doar cu dispariția formularului de login.
Fluxurile cu sesiune au tag `authenticated`, se selectează cu `--account` și au
cleanup obligatoriu în `onFlowComplete`. Datele preexistente nu sunt șterse.

Acoperirea navigării nu înseamnă că toate acțiunile fiecărei pagini sunt acoperite.
Încărcarea/crearea unui CV, trimiterea candidaturilor, mesajele, emailurile de reset,
înregistrarea, abonările cu notificări și ștergerea contului necesită separat date
și destinații de test. Nu se trimit candidaturi sau mesaje către angajatori reali.
Harta, upgrade-ul și permisiunile nu sunt certificate prin aceste fluxuri.

Politica actuală nu permite excepții pentru locatori pe coordonate. Meniul,
username-ul, parola, favorita și închiderea formularului nu au text/ID accesibil
în ierarhiile build-ului observat. Pașii sunt blocați explicit până când aplicația
expune selectori verificabili. Cele șapte cazuri dependente nu sunt considerate
trecute și nu sunt omise automat. Cele două teste Android Back din prima iterație
rămân active; nu sunt relaxate pentru a obține o suită verde.

## Piramida de testare

Maestro acoperă vârful E2E al piramidei. Obiectivul pentru proiectul aplicației
este aproximativ 70% unitare, 20% integrare și 10% UI/E2E, ajustat după risc.
Aceste procente nu descriu acoperirea implementată aici: repository-ul nu conține
sursa aplicației. Testele infrastructurii TypeScript nu sunt teste unitare Android.

Planul de mai jos este generat înaintea implementării fluxurilor. Fiecare risc are
un strat principal; variantele de date rămân la baza piramidei. Cazurile unitare și
de integrare sunt propuneri de acceptanță pentru repository-ul aplicației, fără
implementare sau rezultat pretins aici. Contractele backend deja existente în
`web/tests/api` nu dovedesc integrarea clientului Android.

## Cazuri unitare propuse — fără emulator sau rețea

Precondiție comună: acces la sursa aplicației și reguli de produs confirmate.
Folosiți clock controlat, fake-uri și teste parametrizate pentru variante.

| ID          | Prioritate | Intrări/acțiune                                   | Rezultat așteptat                                                                              |
| ----------- | ---------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| AND-UNIT-01 | P0         | Căutare goală, spații, text normal                | Normalizare și validare conform politicii aprobate; politica pentru spații necesită confirmare |
| AND-UNIT-02 | P0         | Diacritice, chirilică, caractere regex, text lung | Query păstrat/normalizat conform contractului, fără excepții                                   |
| AND-UNIT-03 | P0         | Selectare și ștergere sugestie                    | Query și eticheta selectată sunt actualizate împreună                                          |
| AND-UNIT-04 | P0         | Schimbare query în timpul debounce-ului           | Numai ultimul query este emis cu scheduler controlat                                           |
| AND-UNIT-05 | P0         | Două răspunsuri autocomplete sosesc invers        | Răspunsul vechi nu înlocuiește sugestiile query-ului curent                                    |
| AND-UNIT-06 | P0         | Moldova, oraș, resetare regiune                   | ID-ul regiunii și eticheta corespund selecției                                                 |
| AND-UNIT-07 | P0         | Query + regiune + filtre + sortare                | Modelul cererii include combinația corectă fără filtre pierdute                                |
| AND-UNIT-08 | P0         | DTO post cu/fără salariu, companie, localitate    | Mapper-ul produce modelul aprobat pentru câmpuri opționale                                     |
| AND-UNIT-09 | P0         | Loading, rezultate, gol, eroare                   | View-model-ul emite stări distincte și coerente                                                |
| AND-UNIT-10 | P0         | Deschidere post după reordonarea listei           | Navigarea folosește identitatea postului, nu poziția veche                                     |
| AND-UNIT-11 | P1         | Load-more repetat și ID-uri duplicate             | Nu se lansează cereri concurente duplicate; deduplicare conform contractului                   |
| AND-UNIT-12 | P1         | Back din detalii/selector                         | Starea de căutare sau formularul anterior este restaurat                                       |
| AND-UNIT-13 | P1         | Timp de actualizare înainte/după prag             | Eticheta relativă este calculată cu clock injectat                                             |
| AND-UNIT-14 | P1         | Schimbare limbă pentru modele de afișare          | Textele și fallback-urile folosesc locale-ul selectat                                          |

## Cazuri de integrare propuse — clientul real cu I/O controlat

Precondiție comună: sursa aplicației, transport substituibil și payload-uri aprobate.
Folosiți server local/fake HTTP și stocare temporară; niciun apel către producție.

| ID         | Prioritate | Pași                                                                 | Rezultat așteptat                                                    |
| ---------- | ---------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| AND-INT-01 | P0         | Repository → transport → deserializare sugestii; răspuns populat/gol | Query encodat și modele decodate conform contractului                |
| AND-INT-02 | P0         | Căutare cu regiune, salariu și sortare pe dataset fix                | Cererea și rezultatele corespund exact fixture-urilor aprobate       |
| AND-INT-03 | P0         | Listă → ID post → detalii prin repository                            | Aceeași identitate și companie sunt păstrate end-to-end în client    |
| AND-INT-04 | P0         | Timeout, lipsă conexiune, 5xx, JSON invalid                          | Erori tipizate, fără crash; retry numai conform politicii aprobate   |
| AND-INT-05 | P1         | Paginare, pagină goală, duplicate                                    | Cursor și final de listă corecte, fără pierdere/duplicare de posturi |
| AND-INT-06 | P1         | Persistare query/regiune → recreare repository                       | Preferințele documentate supraviețuiesc recreării                    |
| AND-INT-07 | P1         | Cache existent → refresh eșuat/succes                                | Datele și starea de eroare respectă politica de cache aprobată       |
| AND-INT-08 | P1         | Migrare stocare de la versiunea anterioară                           | Preferințele rămân valide și migrarea se execută o singură dată      |

UI izolat, în proiectul aplicației: stări loading/gol/eroare, butoane și focus,
validare locală, TalkBack și font mărit, localizare. Aceste teste folosesc răspunsuri
controlate și completează integrarea; nu sunt convertite în zeci de fluxuri Maestro.

## Cazuri E2E implementate în Maestro

Precondiții: aplicație instalată, emulator deblocat, internet, interfață română.
Fluxurile nu depind de cont, de ordine, de numărul exact al posturilor sau de un ID
fix. Pentru căutarea QA trebuie să existe cel puțin un post public.

| ID                       | Suită / prioritate | Pași                                                        | Rezultat așteptat                                                  | Fișier                                                       |
| ------------------------ | ------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------ |
| AND-MOB-001-01           | smoke / P0         | Lansare → Acasă                                             | Câmpul de căutare și rubricile sunt accesibile                     | [launch](flows/navigation/launch.yaml)                       |
| AND-MOB-PUBLIC-SEARCH-01 | regression / P1    | Acasă → selector post → ascundere tastatură → Back          | Formularul public revine, fără selecție accidentală                | [keyword-picker](flows/search/keyword-picker.yaml)           |
| AND-MOB-PUBLIC-SEARCH-02 | smoke / P0         | Introducere QA → selectare sugestie                         | Lista pentru QA conține un card de post public                     | [keyword-results](flows/search/keyword-results.yaml)         |
| AND-MOB-PUBLIC-JOBS-01   | smoke / P0         | Căutare → capturare titlu/companie → deschidere card → Back | Detaliile au aceeași identitate; Back revine la lista QA           | [vacancy-navigation](flows/jobs/vacancy-navigation.yaml)     |
| AND-MOB-PUBLIC-FILTER-01 | regression / P1    | Regiune → Chișinău → regiune → Toată Moldova                | Formularul reflectă fiecare selecție; selecția finală este Moldova | [city-selection](flows/search/city-selection.yaml)           |
| AND-MOB-PUBLIC-RESUME-01 | regression / P1    | Rezultate QA → Android Home → reluare fără stop → Back      | Lista QA rămâne activă, apoi revine formularul                     | [background-resume](flows/navigation/background-resume.yaml) |

Filtrarea efectivă după oraș este deținută de AND-INT-02; fluxul Maestro pentru
regiune verifică doar interacțiunea nativă a selectorului. Rezultatele live nu pot
dovedi exhaustiv corectitudinea filtrării. Căutarea și cardul sunt și precondiții
reutilizate ale scenariului de detalii, fără matrici suplimentare în E2E.

## Execuție și raportare

Instrucțiuni și comenzi: [README](README.md). Rezultatele efectiv observate vor fi
înregistrate în [EXECUTION](EXECUTION.md), separat de acest plan.
Rulați unitare/integrare la fiecare schimbare în sursa aplicației, smoke pentru
build-ul Android selectat și regresia la schimbări de navigare/lifecycle sau înainte
de release. Configurarea CI nu face parte din această implementare.

Nu se folosesc sleep-uri fixe, retry-uri de suită sau aserțiuni opționale pentru
a ascunde eșecuri. Un eșec pe date live se raportează și se investighează; nu se
transformă automat în pass. Captura textului postului escapează caracterele regex.

Login, sesiune, navigare, salvare/eliminare și intrarea în formularul de aplicare
sunt implementate în extinderea autentificată de mai sus. Trimiterea candidaturii,
crearea CV-ului, mesaje, push, upgrade și offline necesită separat date/destinații
controlate sau un build de test. Nu sunt implementate ca teste goale și nu intră
în numărul de teste executate.
