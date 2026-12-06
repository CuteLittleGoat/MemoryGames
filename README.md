# Gry Pamięciowe — instrukcja użytkownika

Zestaw dziewięciu spokojnych gier, które ćwiczą pamięć, koncentrację, spostrzegawczość i logiczne myślenie. Aplikacja działa w przeglądarce telefonu (przede wszystkim Chrome na Androidzie) i jest w całości po polsku.

**Najważniejsze zasady całej aplikacji:**

- **Nie ma punktów, rankingów, rekordów ani limitów czasu.** Grasz we własnym tempie.
- **Pomyłka nigdy nie kończy gry.** Zawsze możesz powtórzyć to samo zadanie albo wziąć nowe.
- **Sam wybierasz poziom trudności.** Ukończenie zadania nie przenosi automatycznie na trudniejszy poziom.
- **Nic nie jest zapisywane.** Po zamknięciu lub odświeżeniu strony wszystko zaczyna się od początku (ustawienia wracają do domyślnych).
- **Dźwięk jest domyślnie wyciszony**, więc w tle może grać muzyka, podcast albo radio z innej aplikacji.
- Wygląd aplikacji jest zawsze **ciemny** (ciemnogranatowe tło, jasne napisy).

---

## Spis treści

1. [Jak uruchomić aplikację](#1-jak-uruchomić-aplikację)
2. [Menu główne](#2-menu-główne)
3. [Ekran gry — elementy wspólne dla wszystkich gier](#3-ekran-gry--elementy-wspólne-dla-wszystkich-gier)
4. [Simon — pamięć sekwencji](#4-simon--pamięć-sekwencji)
5. [Memory — odnajdywanie par](#5-memory--odnajdywanie-par)
6. [Lights Out — wygaszanie pól](#6-lights-out--wygaszanie-pól)
7. [Visual Memory — pamięć układów](#7-visual-memory--pamięć-układów)
8. [Chimp Test — pamięć położenia liczb](#8-chimp-test--pamięć-położenia-liczb)
9. [Odd One Out — znajdź inny element](#9-odd-one-out--znajdź-inny-element)
10. [Number Memory — zapamiętywanie cyfr](#10-number-memory--zapamiętywanie-cyfr)
11. [Flow Free — łączenie par punktów](#11-flow-free--łączenie-par-punktów)
12. [Water Sort — sortowanie kolorów](#12-water-sort--sortowanie-kolorów)
13. [Typowe sytuacje i rozwiązywanie problemów](#13-typowe-sytuacje-i-rozwiązywanie-problemów)

---

## 1. Jak uruchomić aplikację

### 1.1. Otwarcie w przeglądarce

Aplikacja jest stroną internetową opublikowaną przez GitHub Pages. Adres strony:

**https://cutelittlegoat.github.io/MemoryGames/**

1. Otwórz w telefonie przeglądarkę **Chrome**.
2. Wpisz powyższy adres (albo dotknij linku).
3. Pojawi się menu główne z listą gier.

> Jeżeli pod tym adresem pojawia się błąd „404”, oznacza to, że publikowanie strony nie zostało jeszcze włączone w ustawieniach repozytorium na GitHubie. Właściciel repozytorium włącza je tak: w repozytorium na github.com wybierz **Settings → Pages**, w polu **Source** wybierz **Deploy from a branch**, następnie gałąź **main** i folder **/ (root)**, i dotknij **Save**. Po 1–2 minutach strona będzie dostępna.

### 1.2. Dodanie aplikacji do ekranu głównego telefonu (zalecane)

Dzięki temu aplikacja uruchamia się jak zwykła aplikacja — pełnym ekranem, z własną ikoną.

1. Otwórz stronę w Chrome.
2. Dotknij menu Chrome (trzy kropki w prawym górnym rogu).
3. Wybierz **Dodaj do ekranu głównego** albo **Zainstaluj aplikację**.
4. Potwierdź. Na ekranie głównym pojawi się ikona **Gry Pamięciowe** (granatowy kwadrat z kolorowymi polami).

Jeżeli skrót był dodany wcześniej pod starą nazwą, Chrome sam zaktualizuje nazwę zainstalowanej aplikacji przy kolejnych uruchomieniach (może to potrwać do kilku dni). Aby zmienić ją od razu, usuń skrót i dodaj go ponownie. Na niektórych telefonach z gęstą siatką ikon dłuższa nazwa może być pod ikoną skrócona wielokropkiem — zależy to od ekranu głównego telefonu, nie od aplikacji.

### 1.3. Granie bez internetu

Po pierwszym otwarciu strony (z internetem) telefon zapamiętuje pliki aplikacji. Później aplikacja uruchomi się i będzie działać także **bez połączenia z internetem**. Gdy internet jest dostępny, aplikacja sama pobiera najnowszą wersję.

### 1.4. Aktualizacje

Nowa wersja wczytuje się sama: przy uruchomieniu aplikacji, a także po powrocie do niej (np. z ekranu głównego), jeśli w tym czasie pojawiła się aktualizacja. Gdy jesteś w menu, aplikacja od razu się przeładuje. Gdy grasz, aktualizacja poczeka, aż wrócisz do menu — gra nie zostanie przerwana. Po przeładowaniu ustawienia wracają do domyślnych.

---

## 2. Menu główne

Menu główne to pierwszy ekran po uruchomieniu.

- **Tytuł „Gry Pamięciowe”** u góry.
- **Przycisk z głośnikiem** (prawy górny róg) — włącza i wyłącza dźwięk (patrz [3.2](#32-przycisk-dźwięku-wycisz)).
- **Lista dziewięciu gier.** Każda pozycja ma ikonę, angielską nazwę gry, polski podtytuł i jednozdaniowy opis.

**Dotknij wybranej gry**, aby ją otworzyć. Każda gra startuje na poziomie **Średni** — łatwiejszy lub trudniejszy wybierzesz w panelu ustawień.

---

## 3. Ekran gry — elementy wspólne dla wszystkich gier

Każda gra ma taki sam układ ekranu (od góry):

| Element | Gdzie | Co robi |
|---|---|---|
| **Strzałka ←** | lewy górny róg | Wraca do menu głównego. |
| **Nazwa gry** | u góry, obok strzałki | Angielska nazwa i polski podtytuł. |
| **Przycisk „?”** | prawy górny róg | Otwiera okno z zasadami gry. Zamykasz je przyciskiem **Rozumiem**, krzyżykiem albo systemowym przyciskiem „Wstecz”. |
| **Przycisk z głośnikiem** | prawy górny róg | Włącza / wyłącza dźwięk. |
| **Pasek ustawień** | pod nazwą gry | Pokazuje bieżący poziom i parametry (np. „Średni · 6 pól · do 7 elementów”). Dotknięcie (lub napis **Zmień**) otwiera panel ustawień. |
| **Komunikat** | pod paskiem ustawień | Mówi, co się teraz dzieje i co zrobić (patrz [3.4](#34-kolory-komunikatów)). |
| **Plansza** | środek ekranu | Właściwa gra. |
| **Przyciski akcji** | dół ekranu | Np. **Start**, **Nowa plansza**, **Cofnij** — zależnie od gry i sytuacji. |

### 3.1. Systemowy przycisk „Wstecz” w telefonie

- Gdy otwarte jest okno (zasady lub ustawienia) — „Wstecz” je **zamyka**, a gra zostaje.
- Gdy jesteś w grze — „Wstecz” **wraca do menu głównego**.
- Gdy jesteś w menu głównym — „Wstecz” opuszcza aplikację.

### 3.2. Przycisk dźwięku („Wycisz”)

- **Przekreślony głośnik** = dźwięk wyciszony. Tak jest **zawsze po uruchomieniu aplikacji**.
- **Głośnik z falami (podświetlony na niebiesko)** = dźwięk włączony.
- Po dotknięciu na dole ekranu na chwilę pojawia się napis „Dźwięk włączony” lub „Dźwięk wyciszony”.
- Ustawienie dotyczy wszystkich gier jednocześnie (do zamknięcia aplikacji).

**Dlaczego dźwięk jest domyślnie wyciszony?** Gdy jest wyciszony, aplikacja w ogóle nie korzysta z dźwięku telefonu. Dzięki temu muzyka, radio czy podcast z innej aplikacji grają dalej bez przerw. Jeżeli włączysz dźwięk, gry odtwarzają krótkie, ciche tony (np. dźwięk każdego pola w Simon, łagodny akord przy poprawnej odpowiedzi). W zależności od telefonu włączenie dźwięku może ściszyć lub wstrzymać dźwięk innej aplikacji — wtedy po prostu ponownie wycisz grę.

### 3.3. Panel ustawień i poziomy trudności

Po dotknięciu paska ustawień otwiera się panel (na telefonie wysuwa się od dołu ekranu).

- **Poziom** — gotowe zestawy parametrów, od **Wprowadzającego** do **Zaawansowanego** (w niektórych grach także **Rozszerzony** / **Bardzo trudny**). Pod nazwą poziomu widać jego główne parametry. Domyślnie w każdej grze wybrany jest poziom **Średni**.
- **Pozostałe opcje** — zależą od gry (opisane przy każdej grze poniżej). Opcję wybiera się dotknięciem; wybrana jest podświetlona na niebiesko.
- **Przyciski „−” i „+”** zmieniają liczbę (np. długość sekwencji).
- Jeśli zmienisz parametr tak, że nie pasuje do żadnego poziomu, pojawi się napis **„Własne ustawienia”** — to normalne.
- **Zastosuj** — zamyka panel i **zaczyna grę od nowa** z nowymi ustawieniami.
- **Anuluj**, krzyżyk, dotknięcie poza panelem lub „Wstecz” — zamyka panel **bez zmian**.

Ustawienia są pamiętane, dopóki aplikacja jest otwarta (np. po przejściu do innej gry i powrocie). Po zamknięciu lub odświeżeniu strony wracają domyślne (poziom Średni).

### 3.4. Kolory komunikatów

Komunikat nad planszą nie ocenia gracza — opisuje sytuację. Składa się z dwóch części:

- **nagłówka** (pogrubiony, większy) — krótko mówi, co się dzieje, np. „Twoja kolej”, „Poprawnie”, „To nie para”;
- **podtytułu** (mniejszy, pod spodem, nie zawsze jest) — mówi, co zrobić, albo podaje szczegóły, np. „Powtórz 5 elementów.”, „Odnaleziono 3 z 8 par.”.

Kolor ramki podpowiada rodzaj komunikatu:

- **Zwykła ramka** — informacja (np. „Przygotuj się”, „Patrz uważnie”).
- **Niebieska ramka** — Twoja kolej, możesz działać.
- **Zielona ramka** — poprawnie / zadanie ukończone.
- **Pomarańczowa ramka** — spróbuj ponownie (np. po pomyłce w kolejności). To tylko informacja, nic nie przepada.

Pole komunikatu ma zawsze tę samą wielkość i ten sam rozmiar liter, a tekst jest wyśrodkowany — plansza i przyciski nie przesuwają się, gdy zmienia się komunikat.

### 3.5. Czas pokazu to nie limit czasu

W grach Simon, Visual Memory i Number Memory coś jest pokazywane tylko przez chwilę (to istota zadania pamięciowego). Gdy pokaz się skończy, **na odpowiedź masz tyle czasu, ile chcesz**. Nigdzie nie ma zegara odliczającego czas na odpowiedź.

---

## 4. Simon — pamięć sekwencji

**Na czym polega:** pola rozświetlają się po kolei. Zapamiętaj kolejność i powtórz ją, dotykając pól.

### Plansza

4, 6 albo 9 kolorowych pól. Każde pole ma też **symbol** (trójkąt, koło, kwadrat, romb, gwiazda…), więc da się je odróżnić nawet przy trudnościach z rozpoznawaniem kolorów. Rozświetlone pole jest jaśniejsze i ma białą obwódkę.

### Jak grać

1. Dotknij **Start**.
2. Komunikat „Przygotuj się”, potem „Patrz uważnie” — pola zapalają się po kolei. W tym czasie dotknięcia nie są liczone.
3. Komunikat „Twoja kolej” — dotykaj pól w tej samej kolejności. To samo pole może wystąpić kilka razy z rzędu (wtedy dotknij go kilka razy).
4. Dotknięte pole na chwilę się rozświetla.

### Tryby (ustawienie „Tryb”)

- **Narastająca** (domyślny, klasyczny): zaczyna się od 1 elementu. Po każdej poprawnej odpowiedzi cała sekwencja jest pokazywana od początku z jednym nowym elementem na końcu — aż do **docelowej długości**. Wtedy pojawia się „Zadanie ukończone”.
- **Niezależne**: każda runda to zupełnie nowa sekwencja o stałej długości.

### Przyciski

| Przycisk | Kiedy | Co robi |
|---|---|---|
| **Start** | na początku | Rozpoczyna pokaz. |
| **Pokaż ponownie** | w trakcie odpowiedzi lub po pomyłce | Pokazuje ten sam wzór jeszcze raz; odpowiadasz od pierwszego elementu. |
| **Nowe zadanie / Nowa sekwencja** | w trakcie lub po rundzie | Losuje nową sekwencję. |
| **Następna sekwencja** | po poprawnej odpowiedzi (tryb niezależny) | Nowa sekwencja tej samej długości. |
| **Powtórz tę samą / Powtórz to samo** | po ukończeniu | Ta sama sekwencja jeszcze raz. |

### Pomyłka

Gdy dotkniesz złego pola, pojawi się „Spróbuj ponownie”. Nic nie przepada — wybierz **Pokaż ponownie** (ten sam wzór) albo nowe zadanie. W trybie narastającym ukończone już rundy zostają.

### Ustawienia

- **Liczba pól:** 4, 6 lub 9.
- **Długość sekwencji** (w trybie narastającym: docelowa) — od 2 do 16 elementów.
- **Tempo prezentacji:** od „Bardzo wolne” (0,7 s na pole) do „Bardzo szybkie” (0,35 s).
- **Kolejność odtwarzania:** Zwykła albo **Od końca** (powtarzasz od ostatniego pola do pierwszego).
- **Sprawdzanie odpowiedzi:** **Po każdym dotknięciu** (błąd widać od razu) albo **Po całej sekwencji** — wtedy wskazujesz wszystkie pola, możesz je cofać przyciskiem **Cofnij**, a na końcu dotykasz **Sprawdź**.

---

## 5. Memory — odnajdywanie par

**Na czym polega:** karty leżą zakryte; każda karta występuje dwa razy. Odnajdź wszystkie pary.

Domyślnie grasz **klasycznymi kartami do gry** (talia 52 kart). Para to dwie **identyczne** karty: ta sama wartość (as, 2–10, walet J, dama Q, król K) i ten sam kolor (kier ♥, karo ♦, pik ♠, trefl ♣). Uwaga na karty podobne — 7♥ i 7♦ to nie para. Na każdą planszę losowane są inne karty z talii. Na gęstych planszach (małe karty) awers jest uproszczony: duża wartość i duży symbol koloru, żeby dało się go łatwo odczytać.

### Jak grać

1. Dotknij dowolnej karty — odwróci się.
2. Dotknij drugiej karty.
3. **Takie same** — para zostaje odkryta (zielona ramka) i nie da się jej już wybrać.
4. **Różne** — komunikat „To nie para” z prośbą o zapamiętanie, gdzie leżą te karty. Po chwili obie się zakryją. W tym czasie nie odkryjesz trzeciej karty.
5. Po każdej parze komunikat podaje, ile par już odnaleziono. Gdy znajdziesz wszystkie: „Zadanie ukończone”.

Nietrafiona para to nie błąd — to wskazówka. Nie ma licznika ruchów. Dwukrotne dotknięcie tej samej karty nic nie robi.

### Przyciski

- **Nowa plansza** — tasuje karty na nowo.
- **Ten sam układ** — zakrywa wszystkie karty, ale zostawia je w tych samych miejscach. Sprawdzisz, czy pamiętasz rozmieszczenie.

### Ustawienia

- **Układ kart:** 2 × 3 (3 pary), 3 × 4 (6), 4 × 4 (8), 4 × 6 (12), 6 × 6 (18), 6 × 8 (24 pary).
- **Rodzaj kart:**
  - **Karty do gry** (domyślnie) — klasyczne karty: as, 2–10, walet, dama, król w czterech kolorach (pary identyczne).
  - **Podobne symbole** — strzałki w różnych kierunkach i figury z 1–4 kropkami; pary są identyczne, ale różnice między parami są drobne.
  - **Litery A–a** — parą jest **wielka i mała ta sama litera** (np. „A” i „a”).
- **Zakrywanie nietrafionej pary:** po 1 s, 1,5 s, 3 s albo **Ręcznie** — karty czekają odkryte, aż dotkniesz dowolnej karty na planszy (to dotknięcie tylko zakrywa parę).
- **Podgląd kart na start:** Brak, 3 s lub 6 s — na początku wszystkie karty są przez chwilę odkryte („Zapamiętaj ułożenie”).
- **Odnalezione pary:** **Pozostają odkryte** albo **Znikają** (ich miejsca zostają puste, inne karty się nie przesuwają).

---

## 6. Lights Out — wygaszanie pól

**Na czym polega:** łamigłówka logiczna. Dotknięcie pola zmienia jego stan (zapalone ↔ zgaszone) **oraz stan sąsiadów nad, pod, z lewej i z prawej**. Pola po przekątnej się nie zmieniają. Cel: **zgasić wszystkie światła**.

### Plansza

- **Zapalone pole** — żółte, świecące, z ciemną kropką w środku.
- **Zgaszone pole** — ciemnogranatowe.

### Jak grać

Dotykaj pól. Każde dotknięcie jest dozwolone — także zgaszonego pola. Gdy wszystkie zgasną: „Zadanie ukończone” (plansza się blokuje).

Warto wiedzieć: dwa dotknięcia tego samego pola się znoszą; kolejność dotknięć nie zmienia wyniku końcowego; czasem trzeba chwilowo zapalić więcej świateł. **Każda plansza ma rozwiązanie.**

### Przyciski

- **Cofnij** — cofa ostatnie dotknięcie (można cofać wiele razy).
- **Podpowiedź** — zaznacza pulsującą niebieską ramką pole, które warto dotknąć, i podaje, ile co najmniej ruchów brakuje do celu. Bez żadnej kary.
- **Układ początkowy** — przywraca planszę z początku zadania.
- **Nowa plansza** — losuje nowy układ.

### Ustawienia

- **Plansza:** od 3 × 3 do 7 × 7 (klasyczna: 5 × 5).
- **Charakter układu:** **Prosty** (rozwiązanie w 1–2 ruchach), **Kilka ruchów**, **Losowy**.
- **Cel:** **Lights Out** (zgaś wszystkie) albo **Lights On** (zapal wszystkie).

### Strategia „przesuwania w dół”

Zgaś światła w pierwszym wierszu, dotykając pól bezpośrednio pod nimi; potem tak samo w kolejnych wierszach. Jeśli w ostatnim wierszu coś zostanie, wróć do **Układu początkowego**, zmień dotknięcia w pierwszym wierszu i spróbuj ponownie.

---

## 7. Visual Memory — pamięć układów

**Na czym polega:** na siatce na chwilę podświetla się kilka pól **naraz**. Zapamiętaj, **które** to były, i wskaż je po zgaszeniu. Kolejność nie ma znaczenia.

### Jak grać

1. Dotknij **Start**. Komunikat podaje, ile pól będzie we wzorze.
2. Wzór pojawia się (jasnoniebieskie pola) na ustalony czas. Dotknięcia w tym czasie nie są liczone.
3. Po zgaszeniu dotknij zapamiętanych pól — zaznaczone stają się ciemnoniebieskie z białą obwódką. Ponowne dotknięcie odznacza pole. Komunikat pokazuje, ile pól już zaznaczono (np. „Zaznacz pola ze wzoru: 3 z 5.”).
4. Gdy zaznaczysz właściwą liczbę pól, dotknij **Sprawdź**. (Nie da się zaznaczyć więcej pól, niż liczy wzór — gra poprosi o odznaczenie któregoś.)
5. **Wyczyść** usuwa wszystkie zaznaczenia.

### Wynik

- **Zielone z ✓** — pole trafione.
- **Czerwone z ✗** — pole wskazane omyłkowo.
- **Obrysowane zieloną przerywaną linią** — pole ze wzoru, które zostało pominięte.

Po poprawnej odpowiedzi: **Nowy wzór** albo **Pokaż ten sam wzór**. Po pomyłce: **Pokaż ten sam wzór** (pokaz od nowa, zaznaczenia znikają) albo **Nowy wzór**.

### Ustawienia

- **Plansza:** 3 × 3 do 7 × 7.
- **Pól we wzorze:** liczba podświetlanych pól.
- **Czas pokazu wzoru:** od 1 s do 6 s albo **Do dotknięcia** — wzór jest widoczny, aż dotkniesz **Ukryj wzór** (dobre na początek).
- **Informacja o odpowiedzi:** **Po sprawdzeniu całości** (zalecane) albo **Od razu przy każdym polu** — każde dotknięcie od razu pokazuje ✓ lub ✗, a gra kończy się po odnalezieniu wszystkich pól (łatwiejszy wariant).

---

## 8. Chimp Test — pamięć położenia liczb

**Na czym polega:** na planszy widać liczby 1, 2, 3… w różnych miejscach. Po dotknięciu „1” pozostałe się zakrywają — wskaż je z pamięci po kolei.

### Jak grać

1. Przyjrzyj się planszy bez pośpiechu — nie ma limitu czasu.
2. Dotknij **1**. W tym momencie pozostałe liczby zamieniają się w jednakowe fioletowe kwadraty. (Dotknięcie innej liczby przed „1” wyświetli tylko przypomnienie, od której liczby zacząć.)
3. Dotykaj kwadratów w kolejności 2, 3, 4… Wskazane znikają.
4. Dotknięcia pustych miejsc nic nie zmieniają.
5. Po wskazaniu wszystkich: „Poprawnie”.

### Pomyłka

Gdy dotkniesz złego kwadratu, odsłonią się wszystkie liczby: dotknięty omyłkowo jest **czerwony**, a ten, który był następny — **obrysowany zieloną przerywaną linią**. Wybierz **Powtórz ten układ** albo **Nowy układ**.

### Ustawienia

- **Plansza:** 3 × 3 do 7 × 7; **Liczba znaczników:** od 2 do 20.
- **Moment zakrycia:** **Po dotknięciu pierwszej** (podstawowy) albo **Po 3 s / Po 5 s** — wtedy wszystkie liczby zakrywają się same, a Ty zaczynasz od wskazania „1”.
- **Kolejność:** rosnąca (1, 2, 3…) albo **malejąca** (od największej do 1).
- **Znaczniki:** liczby albo **litery** (A, B, C…).
- **Po pomyłce:** **Koniec próby** albo **Graj dalej** — błędny kwadrat tylko się potrząśnie, a Ty szukasz dalej (łatwiejszy wariant).

---

## 9. Odd One Out — znajdź inny element

**Na czym polega:** plansza jest wypełniona jednakowymi symbolami, a **dokładnie jeden się różni**. Znajdź go i dotknij.

### Czym może się różnić element

Kształtem, kierunkiem (strzałki), wypełnieniem (pełny / pusty w środku), kolorem lub odcieniem, wielkością, liczbą kropek, odbiciem lustrzanym, obrotem, drobnym detalem (kreska w kółku), podobnym znakiem (np. O i Q, b i d) albo położeniem przerwy w pierścieniu.

### Jak grać

- Przeglądaj planszę spokojnie (przy dużych planszach — wiersz po wierszu).
- **Złe wskazanie:** element się potrząśnie, komunikat „To nie ten element”. Rozwiązanie nie jest ujawniane.
- **Dobre wskazanie:** zielona ramka i wyjaśnienie różnicy (np. „Ta strzałka wskazuje inny kierunek.”).

### Przyciski

- **Podpowiedź** — mówi, na jaką cechę zwrócić uwagę (np. „Zwróć uwagę na kierunek strzałek”). Szukasz dalej.
- **Pokaż rozwiązanie** — zaznacza odmienny element niebieską przerywaną ramką i wyjaśnia różnicę. Bez kary.
- **Następna plansza** — pojawia się po rozwiązaniu; losuje nowe zadanie.

### Ustawienia

- **Plansza:** 3 × 3 do 8 × 8. Poziomy dobierają rodzaj różnic: od wyraźnego kształtu (Wprowadzający) po subtelne różnice na planszy 8 × 8 (Zaawansowany).
- **Rodzaj różnicy:** **Zgodny z poziomem** (losowo z kilku) albo jeden konkretny rodzaj.

---

## 10. Number Memory — zapamiętywanie cyfr

**Na czym polega:** pojawia się ciąg cyfr. Zapamiętaj go, a gdy zniknie — wpisz z pamięci.

### Jak grać

1. Dotknij **Start**. Po „Przygotuj się” pojawi się ciąg dużymi cyframi, domyślnie podzielony odstępami na grupy po 3 cyfry (np. „583 127 4”; dłuższe ciągi w kilku wierszach).
2. Po czasie pokazu ciąg znika. Pojawiają się pola na odpowiedź — po jednym na każdą cyfrę, w takich samych grupach.
3. Wpisuj cyfry na klawiaturze pod spodem, od lewej do prawej. Pole, w które trafi następna cyfra, jest podświetlone.
4. **Poprawianie:** dotknij pola z cyfrą, którą chcesz zmienić (dostaje niebieską obwódkę, komunikat „Popraw cyfrę”), i wpisz nową — pozostałe cyfry zostają. Potem wpisywanie wraca do pierwszego pustego pola. Ponowne dotknięcie tego samego pola rezygnuje z poprawki. **⌫** usuwa cyfrę w wybranym polu (a gdy pole jest puste — ostatnią wpisaną cyfrę przed nim), **Wyczyść** usuwa wszystko.
5. Dotknij **Sprawdź**. Jeśli brakuje cyfr, gra tylko o tym poinformuje (np. „Brakuje 2 cyfr”) — możesz uzupełnić.

Liczy się każda cyfra na swoim miejscu, także **zero na początku** (np. „041830”). Cyfry mogą się powtarzać.

### Po sprawdzeniu

- **Poprawnie:** **Dłuższy ciąg (+1)** — następny ciąg będzie o jedną cyfrę dłuższy; **Nowy ciąg** — ta sama długość.
- Po sprawdzeniu klawiatura chowa się, a wynik zajmuje jej miejsce (nowy pokaz przywraca klawiaturę).
- **Niepoprawnie:** widać **Oryginał** i **Twoją odpowiedź** jedna pod drugą (w tych samych grupach); cyfry różniące się są pomarańczowe i podkreślone. Wybierz **Pokaż ten sam ponownie** albo **Nowy ciąg**.

### Ustawienia

- **Długość ciągu:** 3 do 20 cyfr.
- **Czas pokazu:** **Dopasowany** (dłuższy ciąg = dłuższy pokaz, np. 5 cyfr = 5 s), stały od 2 do 15 s albo **Do dotknięcia** (ciąg znika po dotknięciu **Ukryj ciąg**).
- **Sposób pokazu:** cały ciąg naraz albo **Cyfra po cyfrze** (każda cyfra przez 1 s; przy grupowaniu po każdej grupie jest dłuższa przerwa).
- **Grupowanie cyfr:** **Brak** (1234567890), **Po 2 cyfry** (12 34 56 78), **Po 3 cyfry** (123 456 789 — domyślnie) albo **Po 4 cyfry** (1234 5678 90). Grupy liczone są od lewej, więc ostatnia może być krótsza. Odstępy to tylko pomoc przy czytaniu — wpisujesz same cyfry.
- **Odtwarzanie:** zwykłe albo **Wstecz** — wpisujesz od ostatniej cyfry do pierwszej (np. z 583127 wpisujesz 721385).

---

## 11. Flow Free — łączenie par punktów

**Na czym polega:** na planszy są pary punktów w tym samym kolorze i z tym samym numerem. Połącz każdą parę linią. Linie nie mogą się przecinać, a w wariancie klasycznym muszą wypełnić **całą planszę**.

### Zasady

- Linia biegnie przez sąsiednie pola w pionie i poziomie (nie po skosie).
- Na jednym polu może być tylko jedna linia.
- Linia nie może przechodzić przez punkt innego koloru.
- Pary można łączyć w dowolnej kolejności. Każda plansza ma rozwiązanie; liczy się każde rozwiązanie zgodne z zasadami.

### Sterowanie palcem

- **Rysowanie:** połóż palec na punkcie i przeciągnij do drugiego punktu tego samego koloru. Pola, przez które przechodzi linia, lekko przyjmują jej kolor. Po połączeniu oba punkty dostają białą obwódkę.
- **Skracanie:** cofnij palec po własnej linii.
- **Ucięcie w środku:** dotknij środka istniejącej linii — zostanie ucięta w tym miejscu i możesz prowadzić ją dalej w nowym kierunku.
- **Usunięcie linii:** dotknij punktu tej pary (bez przeciągania).
- **Cudza linia blokuje** — nie da się na nią wejść przypadkiem. Najpierw ją skróć lub usuń.

### Przyciski i komunikaty

- **Cofnij** — cofa ostatnią zmianę (całe przeciągnięcie).
- **Wyczyść** — usuwa wszystkie linie (też da się cofnąć).
- **Nowa plansza** — nowa łamigłówka.
- Komunikat pokazuje, ile par jest połączonych. Jeśli wszystkie pary są połączone, ale zostały puste pola: „Wypełnij wszystkie pola” — trzeba zmienić przebieg którejś linii. Gdy wszystko jest spełnione: „Zadanie ukończone” (zielona obwódka planszy).

### Ustawienia

- **Plansza:** 4 × 4 do 9 × 9; **Liczba par:** od 2 do 12 (zależnie od planszy).
- **Warunek ukończenia:** **Klasyczny** (połącz i wypełnij planszę) albo **Uproszczony** (wystarczy połączyć pary).

**Wskazówki:** zaczynaj od par przy krawędziach i w narożnikach; pilnuj, żeby nie odciąć pustego obszaru, do którego żadna linia nie dotrze.

---

## 12. Water Sort — sortowanie kolorów

**Na czym polega:** (pełna nazwa: Water Sort Puzzle) w fiolkach są warstwy kolorowego płynu, a dwie fiolki są puste. Przelewaj płyn tak, aby **każdy kolor znalazł się w osobnej fiolce**. Kolory się nie mieszają. Każda plansza ma rozwiązanie.

### Jak przelewać

1. Dotknij fiolki, **z której** chcesz przelać — uniesie się i dostanie niebieską ramkę.
2. Dotknij fiolki, **do której** chcesz przelać.
3. Ponowne dotknięcie uniesionej fiolki anuluje wybór. Dotknięcie pustej fiolki, gdy żadna nie jest wybrana, nic nie robi.

### Zasady przelewania

- Przelać można tylko do fiolki, która ma **wolne miejsce** i jest **pusta** albo ma **na wierzchu ten sam kolor**. Kolory głębiej nie mają znaczenia.
- Przelewa się **cała górna warstwa jednego koloru** — tyle, ile zmieści się w fiolce docelowej. Reszta zostaje w źródle.
- Jeśli ruch jest niemożliwy, plansza się nie zmienia, a komunikat podaje powód („Brak wolnego miejsca…” albo „Kolory górnych warstw są różne.”). Wybrana fiolka pozostaje uniesiona — możesz od razu wskazać inną.
- Fiolka pełna i jednokolorowa dostaje zieloną ramkę i znaczek ✓ pod spodem (nadal można z niej przelewać).
- Zadanie jest ukończone, gdy każda niepusta fiolka jest **pełna i jednokolorowa**. Kolejność fiolek nie ma znaczenia.

Pod każdą fiolką jest jej numer — komunikaty i podpowiedzi odwołują się do tych numerów.

### Przyciski

- **Cofnij** — cofa ostatnie przelanie (dowolnie wiele razy, aż do początku). Przywraca dokładnie poprzedni stan.
- **Podpowiedź** — oznacza fiolki napisami **„z”** i **„do”** i podaje ruch w komunikacie (np. „Przelej z fiolki 3 do fiolki 5.”). Kolejne podpowiedzi prowadzą tą samą drogą aż do rozwiązania. Jeśli z bieżącego układu nie da się już ukończyć zadania, podpowiedź to powie i poda, ile ruchów cofnąć.
- **Rozpocznij od nowa** — ten sam układ od początku.
- **Nowe zadanie** — inny układ na tym samym poziomie.

Gdy nie ma już żadnego dozwolonego ruchu, pojawia się komunikat „Brak możliwych ruchów” — cofnij ruch albo rozpocznij od nowa. Niekorzystny ruch to nie błąd: zawsze można go cofnąć.

### Ustawienia

- **Poziomy:** Wprowadzający (3 kolory, niższe fiolki — pojemność 3), Łatwy (4 kolory), **Średni (6 kolorów, domyślny)**, Trudny (8), Zaawansowany (11), Rozszerzony (8 kolorów, wyższe fiolki — pojemność 5). Zawsze są 2 puste fiolki na start.
- **Liczba kolorów:** od 2 do 12. **Pojemność fiolki:** 3, 4 (klasyczna), 5 lub 6 jednostek. **Puste fiolki na start:** 2 albo 3 (więcej miejsca na przelewanie).
- **Oznaczenia kolorów:** tylko kolory albo **kolory i symbole** — każdy kolor ma też swój znak (koło, kwadrat, trójkąt, gwiazda…), co ułatwia rozróżnianie podobnych barw.
- **Wskazywanie możliwych celów:** po wybraniu fiolki przerywaną ramką oznaczane są fiolki, do których można przelać (to tylko zgodność z zasadami — nie ocena, czy ruch jest dobry).

**Wskazówki:** zanim przelejesz, sprawdź, jaki kolor się odsłoni i dokąd go potem przeniesiesz. Pustą fiolkę warto zostawiać na ruch, który naprawdę jej wymaga. Gdy utkniesz — cofnij kilka ruchów i spróbuj innej kolejności.

---

## 13. Typowe sytuacje i rozwiązywanie problemów

| Sytuacja | Co zrobić |
|---|---|
| Nie słychać dźwięków gry. | Dźwięk jest domyślnie wyciszony. Dotknij przycisku z przekreślonym głośnikiem (prawy górny róg). Sprawdź też głośność multimediów w telefonie. |
| Po włączeniu dźwięku muzyka z innej aplikacji ścichła lub się zatrzymała. | Wycisz grę przyciskiem z głośnikiem i wznów muzykę w jej aplikacji. |
| Chcę zacząć zadanie od nowa. | Użyj przycisków pod planszą (np. **Nowa plansza**, **Nowy wzór**) albo zmień ustawienia i dotknij **Zastosuj**. |
| Zadanie jest za trudne / za łatwe. | Dotknij paska ustawień i wybierz inny **Poziom**. |
| Zniknęły moje ustawienia. | To zamierzone: aplikacja niczego nie zapisuje. Po zamknięciu lub odświeżeniu strony wracają ustawienia domyślne. |
| Dotknięcie pola nic nie robi. | Sprawdź komunikat nad planszą — np. w trakcie pokazu („Patrz uważnie”) dotknięcia nie są liczone, a po ukończeniu zadania plansza jest zablokowana do czasu wybrania nowej. |
| Przyciski są poza ekranem. | Przewiń ekran w dół (zdarza się na bardzo niskich ekranach lub przy telefonie obróconym poziomo). Aplikacja jest projektowana do trzymania telefonu pionowo. |
| Strona się nie otwiera bez internetu. | Otwórz ją raz z internetem — od tej chwili będzie działać także offline. |
| Pod adresem strony jest błąd 404. | Publikowanie strony nie jest włączone — patrz [1.1](#11-otwarcie-w-przeglądarce). |
| Nie widać najnowszej wersji / strona wygląda „dziwnie” po aktualizacji. | Wróć do menu — aktualizacja wczytuje się sama (patrz [1.4](#14-aktualizacje)). Jeśli to nie pomaga: zamknij aplikację całkowicie (przesuń ją w liście ostatnio używanych aplikacji) i otwórz ponownie, a w przeglądarce — dotknij menu Chrome (trzy kropki) i ikony odświeżania ⟳. (Przeciąganie ekranu w dół celowo nie odświeża strony, żeby nie przerwać gry.) |
