# Fjalëkryq
Gjeneruar nga **Hello AI Studio** · https://www.instagram.com/hello_ai_studio/

Lojë falas me 300 sfida (100 të lehta, 100 mesatare, 100 të vështira), me rrjetë 7×7, pyetje shqip, profile lokale, Mix, ndihmë, statistika, ruajtje automatike, eksport/import, modalitet të errët dhe tekst të zmadhuar. Nuk ka regjistrim online, reklama, API apo varësi të jashtme.

## Testim dhe publikim
- Për një test lokal, hap index.html; për testimin e PWA dhe punës offline përdor një server lokal, p.sh. `python -m http.server 8000` dhe hap `http://localhost:8000`.
- Për GitHub Pages: krijo një repository, ngarko përmbajtjen e kësaj dosjeje (index.html duhet të jetë në root), hap Settings → Pages → Deploy from a branch → main / (root). Pas publikimit me HTTPS, butoni Instalo si aplikacion përdor prompt-in e shfletuesit kur ai është i disponueshëm.
- Në iPhone, Safari → Share → Add to Home Screen. Instalimi automatik pa konfirmim nuk lejohet nga sistemet operative.
- Profilet ruhen në localStorage të pajisjes dhe origjinës së faqes. Eksporto progresin përpara fshirjes së të dhënave të shfletuesit ose ndërrimit të pajisjes.

## Ndryshimi i pamjes
Hap `css/style.css`. Te `:root` gjen ngjyrat e sfondit (--bg), të sipërfaqeve (--paper), të shkrimit (--ink), të butonave (--button) dhe të katrorëve të përzgjedhur (--selected). Te `html[data-theme=dark]` gjen vlerat për modalitetin e errët.

## Shtimi i një sfide
1. Hap `admin.html` nga dosja e nxjerrë. Zgjidh nivelin.
2. Shkruaj shtatë rreshta me nga shtatë katrorë. Përdor # për katrorët e zinj dhe shkronjat e zgjidhjes për të bardhët.
3. Shtyp **Kontrollo rrjetën**. Editori numëron fillimet dhe dallon fjalët horizontale e vertikale.
4. Shkruaj pyetjen për çdo fjalë. Shkarko skedarin e nivelit dhe zëvendëso kopjen përkatëse te `js/sfidat/`. Numri i sfidës dhe totalet e lojës llogariten automatikisht.
5. Rihap editorin pas zëvendësimit, që sfida pasuese të shtohet te koleksioni i përditësuar.
6. Për një përditësim të publikuar, rrit versionin CACHE në `service-worker.js` dhe publiko skedarët e ndryshuar.

## Organizimi
- `index.html` hap lojën.
- `js/sfidat/lehte.js`, `js/sfidat/mesatare.js` dhe `js/sfidat/veshtire.js` mbajnë rrjetat dhe pyetjet për secilin nivel. Për të korrigjuar formulimin e një pyetjeje, ndrysho vetëm vlerën q. Ruaj ID-të dhe zgjidhjet e sfidave të luajtura që progresi i vjetër të mbetet i vlefshëm.
- `js/data.js` bashkon nivelet. `js/app.js` menaxhon ekranet dhe veprimet e lojtarit. `js/gameLogic.js` përmban kontrollin e përgjigjeve dhe rregullat e lojës. `js/storage.js` ruan dhe lexon progresin.
- `assets/icons/` përmban ikonat. `manifest.json` dhe `service-worker.js` shërbejnë për instalimin dhe lojën offline.
- `tools/validate.py` kontrollon çdo rrjetë. `tools/test-logic.cjs` provon logjikën. Gjeneratori te `tools/generate.py` nxjerr një skedar pune `candidates.json` me sfida kandidate.
