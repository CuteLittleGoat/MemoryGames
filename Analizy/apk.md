# Analiza: samodzielny plik APK dla Androida (praca w pełni offline)

## Data analizy

2026-12-06

## Temat analizy

Czy w repozytorium da się przygotować samodzielny plik instalacyjny Androida (APK), który zainstaluje aplikację „Gry pamięciowe i logiczne” i pozwoli jej działać całkowicie offline — z uwzględnieniem planu rezygnacji z hostingu na GitHub Pages, ustawienia repozytorium jako prywatnego i wydawania kolejnych wersji jako nowych plików APK.

## Oryginalny pełny prompt użytkownika

Prompt, w ramach którego zlecono analizę (bez skrótów):

```text
@"/root/.claude/uploads/0d0f1716-ab63-5031-89d6-2a53b11f2ccd/535ec6c7-AGENTS.md" Zapoznaj się z plikiem Gry_pamieciowe_i_logiczne_dokumentacja.md

Twoim celem będzie stworzenie w repo opisanych tam gier.
Przygotuj pełną strukturę folderów w repo (w pustych utwórz .gitkeep).
Utwórz zapisz mi treść pliku AGENTS.md zawierającego dwie istotne klauzule - zapis o analizach w folderze Analizy oraz zakaz modyfikacji pliku AGENTS.md (załączam przykładowy z innego projektu).

Przygotuj jakieś główne menu z wyborem gry. Celem gier jest poprawa koncentracji i pamięci, dlatego nie będziemy prowadzić punktacji itp. 
Nie przewiduje konieczności zapisu postępów. Za każdym (za każdym uruchomieniem aplikacji/resecie przeglądarki) razem gracz zaczyna od początku.
Aplikacja ma działać jako strona hostowana na publicznym GitHub.
Aplikacja ma być po polsku - tytuły gier mogą być po angielsku.
Przy realizacji zadania możesz korzystać z internetu.

Aplikacja będzie używana głównie na telefonie z Androidem na mobilnej przeglądarce Chrome.
Przy testach skup się na tym środowisku. Nie musisz robić testów pod iOS i Safari.

Po zakończeniu tworzenia menu głównego oraz każdej z gier przygotuj analizę i zapisz ją jako Analizy/apk.md
Napisz mi w niej czy jesteś w stanie przygotować w repo plik instalacyjny dla Androida (samodzielny plik apk), żeby zainstalować aplikację i żeby mogła działać całkowicie offline. W analizie uwzględnij, że jeżeli będziesz w stanie przygotować taką aplikację to rezygnuję z hostowania na GitHub a całe repo ustawię jako prywatne. Późniejsze aktualizacje i poprawki będziesz robić w prywatnym repo i generować nowe pliki apk.
```

Kolejne wiadomości użytkownika w tej samej rozmowie (kontekst, mający wpływ na wnioski):

```text
W grach ma też być opcja "wycisz" (mute) domyślnie włączona. Tak, żeby gra mogła działać a w tle leciało audio z innej aplikacji.
```

```text
Kolorystyka (wygląd strony) domyślnie ma być ciemna.
```

```text
Zmiany wypchnij na Main.
```

## Zakres analizy

1. Czy obecna aplikacja (HTML + CSS + JavaScript) nadaje się do zamknięcia w APK bez przepisywania.
2. Wybór techniki: opakowanie WebView, Trusted Web Activity, Capacitor/Cordova, natywne przepisanie.
3. Czy w środowisku, w którym pracuję (kontener w chmurze, bez Android Studio), da się zbudować i podpisać APK — **sprawdzone praktycznie** (prototyp).
4. Praca całkowicie offline.
5. Konsekwencje przejścia na prywatne repozytorium: hosting, budowanie kolejnych wersji, podpisywanie, instalacja aktualizacji.
6. Ryzyka i rzeczy, których nie da się sprawdzić bez fizycznego telefonu.

## Stan wyjściowy aplikacji (istotny dla APK)

- Aplikacja to statyczne pliki: `index.html`, `css/`, `js/`, `assets/`. Brak serwera, brak zewnętrznych bibliotek, czcionek czy obrazów z internetu.
- Skrypty są klasyczne (nie moduły ES) — celowo, aby strona działała także z adresu `file://`. Moduły ES i wczytywanie plików przez `fetch` z `file://` są w Chrome/WebView blokowane, a tu nie występują.
- Aplikacja nie zapisuje niczego w pamięci urządzenia (zgodnie z założeniem „każde uruchomienie od początku”), więc WebView nie potrzebuje `localStorage` ani bazy danych.
- Dźwięk powstaje wyłącznie w kodzie (Web Audio) — brak plików audio. Przy domyślnym wyciszeniu aplikacja w ogóle nie tworzy kontekstu audio, więc nie przerywa muzyki z innych aplikacji.
- Sprawdzone w tej sesji: otwarcie `index.html` bezpośrednio z dysku (`file://`) w Chromium — menu i wszystkie 8 gier działają bez błędów w konsoli. To ten sam mechanizm, którego używa WebView przy `file:///android_asset/`.

## Porównanie technik

| Technika | Offline | Działa bez hostingu | Złożoność budowania | Ocena |
|---|---|---|---|---|
| **Natywne opakowanie WebView** (Activity + WebView, pliki gry w `assets/` APK) | Tak, w 100% | Tak | Niska: kilka narzędzi z Android SDK, bez Gradle | **Rekomendowana** |
| Trusted Web Activity (Bubblewrap) | Tylko po pierwszym wczytaniu z sieci (service worker) | **Nie** — wymaga publicznie hostowanej strony i pliku `assetlinks.json` | Średnia | Odpada — kłóci się z planem prywatnego repo bez hostingu |
| Capacitor / Cordova | Tak | Tak | Wysoka: Node + Gradle + Android Gradle Plugin, wiele zależności | Działa, ale niepotrzebnie ciężkie dla tak prostej aplikacji |
| Przepisanie natywne (Kotlin/Compose) | Tak | Tak | Bardzo wysoka; dwa kody do utrzymania | Brak uzasadnienia |

## Prototyp wykonany w tej sesji (dowód wykonalności)

W katalogu roboczym sesji (poza repozytorium) zbudowałem działający, podpisany plik APK:

- **Pobrane narzędzia:** z oficjalnego repozytorium Google (`dl.google.com`) — platforma Android 16 (`platform-36`) i Build Tools 36.0.0 (`aapt2`, `d8`, `zipalign`, `apksigner`). Kompilator Javy (`javac`, JDK obecny w kontenerze). **Bez Gradle i bez Android Studio.**
- **Zawartość APK:**
  - `AndroidManifest.xml` — pakiet `pl.memorygames.app`, nazwa „Gry pamięci”, orientacja pionowa, motyw bez paska tytułu, **brak uprawnienia `INTERNET`** (system nie pozwoli aplikacji na żadne połączenie sieciowe — gwarancja pracy offline), `allowBackup="false"`.
  - `MainActivity` (ok. 30 linii Javy) — tworzy WebView z ciemnym tłem `#0f1530`, włącza JavaScript, wczytuje `file:///android_asset/www/index.html`; przycisk „Wstecz” telefonu najpierw cofa historię gry (zamyka okno zasad, wraca do menu), a dopiero w menu zamyka aplikację.
  - `assets/www/` — niezmienione pliki gry z repozytorium.
  - ikona z `assets/icons/icon-192.png`.
- **Proces budowania:** `aapt2 compile` → `aapt2 link` (minSdk 24 = Android 7.0, targetSdk 36 = Android 16) → `javac --release 11` → `d8 --release` → dołączenie `classes.dex` → `zipalign -p 4` → `apksigner sign` (klucz testowy).
- **Wynik:** `gry-pamieci.apk`, **125 547 bajtów (~123 KB)**. `apksigner verify` — podpis poprawny (schematy v2 i v3), `aapt2 dump badging` — poprawne metadane (nazwa, ikona, SDK, aktywność startowa).
- **Czego nie sprawdziłem:** instalacji i działania na fizycznym telefonie ani w emulatorze Androida (kontener nie ma emulatora). Zachowanie WebView sprawdziłem pośrednio — test aplikacji z `file://` w Chromium (silnik WebView to ten sam Chromium) przeszedł w całości.

## Wnioski

1. **Tak — jestem w stanie przygotować w repozytorium samodzielny plik APK**, który instaluje aplikację i działa całkowicie offline. Prototyp został zbudowany i poprawnie podpisany w tej sesji.
2. Aplikacja nie wymaga żadnych zmian w kodzie gier — pliki trafiają do APK bez modyfikacji. Wszystkie gry, ustawienia, ciemny motyw i domyślne wyciszenie zachowują się tak samo jak w przeglądarce.
3. Najlepsza technika to **minimalne natywne opakowanie WebView** budowane bez Gradle: mało zależności, szybkie i powtarzalne budowanie (kilkanaście sekund), mały plik wynikowy.
4. **Rezygnacja z GitHub Pages i prywatne repozytorium są zgodne z tym planem.** APK nie potrzebuje żadnego serwera. Uwaga: GitHub Pages dla prywatnego repozytorium wymaga płatnego planu, a i tak publikuje stronę publicznie — przy przejściu na APK hosting po prostu wyłączamy.
5. **Kolejne wersje w prywatnym repozytorium:** każda poprawka = nowy plik APK z wyższym numerem wersji (`versionCode`). Instalacja nowego APK „na” starym zachowuje aplikację — pod warunkiem, że **każda wersja jest podpisana tym samym kluczem**. To najważniejszy element całego procesu (patrz ryzyka).
6. Elementy związane z przeglądarką (service worker, manifest PWA, `.nojekyll`) w APK nie przeszkadzają: service worker przy `file://` nie jest rejestrowany. Po przejściu na APK można je zostawić (nieszkodliwe) albo usunąć.

## Rekomendacje

1. **Dodać do repozytorium folder `android/`** z: manifestem, `MainActivity.java`, zasobami (ikony, motyw), skryptem `build-apk.sh` (pobranie narzędzi z `dl.google.com` z weryfikacją sum kontrolnych, kopiowanie plików gry do `assets/www`, budowanie, podpis) oraz instrukcją w dokumentacji.
2. **Nie trzymać pliku APK w historii git przy każdej wersji** (każda wersja ~125 KB to niewiele, ale binaria w git puchną z czasem). Lepsze opcje:
   - GitHub Actions w prywatnym repozytorium buduje APK przy każdym wypchnięciu zmian / tagu i publikuje go jako **Release** albo **artefakt workflow** (do pobrania po zalogowaniu na GitHub z telefonu lub komputera); albo
   - folder `dist/` z najnowszym APK, jeżeli zależy Ci na pliku bezpośrednio w repo (wtedy nadpisywany przy każdej wersji).
   Minuty GitHub Actions dla prywatnych repozytoriów w planie Free są ograniczone miesięcznym limitem, ale budowanie tej aplikacji trwa krótko, więc limit nie powinien być problemem.
3. **Klucz podpisu (keystore):**
   - wygenerować raz, przechowywać **poza repozytorium** w co najmniej dwóch bezpiecznych miejscach (np. menedżer haseł + kopia offline);
   - w GitHub Actions podawać go jako **sekrety repozytorium** (keystore zakodowany base64 + hasła), nigdy jako plik w repo — także w prywatnym;
   - zanotować hasło i alias; utrata klucza oznacza, że kolejnych wersji nie da się zainstalować jako aktualizacji (konieczne będzie odinstalowanie starej wersji).
4. **Numeracja wersji:** `versionCode` zwiększany przy każdym wydaniu (np. automatycznie z numeru uruchomienia workflow), `versionName` czytelny (np. `1.3`), widoczny w menu aplikacji w stopce.
5. **Poprawki w opakowaniu przed pierwszym wydaniem:**
   - obsługa przycisku „Wstecz” przez `OnBackInvokedCallback` (Android 13+) obok `onBackPressed` — w aplikacjach z `targetSdk 36` Android 16 domyślnie stosuje „przewidujący powrót” i stare `onBackPressed` przestaje być wywoływane;
   - obsługa wycięć ekranu i pasków systemowych (edge-to-edge jest w Android 15+ wymuszone dla `targetSdk ≥ 35`; aplikacja już używa `env(safe-area-inset-*)`, trzeba to potwierdzić na urządzeniu);
   - zablokowanie nawigacji poza `file:///android_asset/` w `WebViewClient` (dodatkowe zabezpieczenie, choć bez uprawnienia `INTERNET` i tak nic się nie wczyta);
   - ewentualnie `WebViewAssetLoader` (adres `https://appassets.androidplatform.net/`) zamiast `file://` — wymaga biblioteki AndroidX, więc tylko jeśli kiedyś będzie potrzebny np. service worker lub `fetch`; obecnie zbędne.
6. **Instalacja na telefonie (instrukcja do README po przejściu na APK):** pobrać plik → otworzyć → zezwolić przeglądarce/menedżerowi plików na „instalowanie nieznanych aplikacji” → „Zainstaluj”. Aktualizacja — tak samo, nowy plik instaluje się na starym.

## Ryzyka

| Ryzyko | Skutek | Ograniczenie |
|---|---|---|
| Utrata lub zmiana klucza podpisu | Nowa wersja nie zainstaluje się jako aktualizacja („Aplikacja nie została zainstalowana”) | Kopie zapasowe keystore, jeden klucz na całe życie aplikacji |
| Wyciek klucza (np. przypadkowy commit) | Ktoś mógłby podpisać podrobioną „aktualizację” | Klucz tylko w sekretach Actions / poza repo; `.gitignore` dla `*.jks`, `*.keystore` |
| Ostrzeżenia Google Play Protect przy instalacji spoza Sklepu Play | Telefon może pokazać ostrzeżenie lub prośbę o skanowanie | Normalne dla aplikacji instalowanych z pliku. Dodatkowo Google zapowiedział stopniowe wprowadzanie (od 2026 r., najpierw w wybranych krajach) wymogu weryfikacji deweloperów także dla aplikacji instalowanych spoza Sklepu Play, z osobną ścieżką dla hobbystów i zaawansowanych użytkowników — przy wdrożeniu trzeba sprawdzić aktualne zasady dla Polski i ewentualnie zarejestrować bezpłatne konto deweloperskie |
| Brak testu na fizycznym urządzeniu w tej sesji | Możliwe drobne różnice (paski systemowe, gest „Wstecz”, wielkość planszy) | Pierwszą wersję przetestować ręcznie na telefonie; ewentualne poprawki w opakowaniu, nie w grach |
| Stara wersja Android System WebView na telefonie | Brak obsługi nowszych funkcji CSS (`dvh`, `:has`, jednostki `cq*`) | WebView aktualizuje się przez Sklep Play; aplikacja ma rezerwy (`vh` zamiast `dvh` itp.); minimum Android 7.0 |
| Zmiany wymagań Androida (`targetSdk`) w przyszłości | Konieczność aktualizacji opakowania | Opakowanie jest minimalne — zmiany będą małe; nie dotyczy to aplikacji instalowanych z pliku tak rygorystycznie jak Sklepu Play |
| Dźwięk w WebView po wyłączeniu wyciszenia | Możliwe przejęcie fokusu audio (ściszenie muzyki innej aplikacji) — zachowanie WebView może się różnić od Chrome | Domyślne wyciszenie nie tworzy kontekstu audio, więc w trybie domyślnym problemu nie ma; tryb z dźwiękiem sprawdzić na telefonie |
| Prywatne repo = brak strony internetowej | Gry nie będą dostępne z przeglądarki na innych urządzeniach | Świadoma decyzja użytkownika; w razie potrzeby wersję webową można przywrócić jednym przełącznikiem |

## Następne kroki

1. Decyzja użytkownika: czy przechodzimy na APK (i kiedy wyłączyć GitHub Pages / ustawić repo jako prywatne).
2. Po decyzji „tak”:
   1. dodać folder `android/` z opakowaniem WebView (z poprawkami z rekomendacji 5) i skryptem budowania;
   2. wygenerować docelowy klucz podpisu — **użytkownik** przechowuje go poza repo; do GitHub Actions trafia jako sekrety;
   3. dodać workflow GitHub Actions budujący podpisany APK i publikujący go jako Release/artefakt;
   4. zbudować wersję 1.0, zainstalować na telefonie, przetestować ręcznie wszystkie 8 gier (szczególnie: przycisk „Wstecz”, rysowanie w Flow Free, układ na ekranie, dźwięk po wyłączeniu wyciszenia, praca w trybie samolotowym);
   5. zaktualizować `README.md` (instalacja z pliku APK zamiast adresu strony) i dokumentację techniczną (budowanie APK, wersjonowanie, klucz);
   6. ustawić repozytorium jako prywatne i wyłączyć GitHub Pages.
3. Kolejne poprawki: zmiana w grach → wypchnięcie do repo → automatyczne zbudowanie APK z wyższym `versionCode` → instalacja nowego pliku na telefonie.
