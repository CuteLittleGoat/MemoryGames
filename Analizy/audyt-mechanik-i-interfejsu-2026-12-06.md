# Audyt mechanik i interfejsu gier
Data: 2026-12-06

## Oryginalny prompt
> @GitHub 
> Zapoznaj się z repo "Memory Games".
> Coś byś zmienił w samych grach albo sposobie ich wyświetlania?

## Zakres
Analiza statyczna gałęzi main (drzewo ef1599d172d2d9ad9d3829d62c407c7b366e765c): README, AGENTS, index.html, css/base.css, style Memory, Number Memory i Flow Free oraz kod ośmiu gier, app.js i wybrane fragmenty core/ui.js. Nie uruchamiano aplikacji ani testów na urządzeniu; problemy interakcji wynikają z odczytu kodu i wymagają reprodukcji. Nie zmieniano kodu aplikacji.

## Wnioski
Zachować wszystkie osiem gier, brak punktacji, rankingów i limitu czasu odpowiedzi, ręczny dobór poziomu, możliwość powtórek, ciemny motyw i wyciszenie. Aplikacja jest już bogata w warianty; nie rozbudowywać jej dla samej rozbudowy. Najpierw ergonomia i przewidywalność, następnie warianty opcjonalne.

## Rekomendacje według gry

### Simon
- W trybie sprawdzania po całej sekwencji pokazać rząd neutralnych kropek wskazujących liczbę już wprowadzonych elementów (bez ujawniania poprawności), opcjonalnie osobny wskaźnik po każdym dotknięciu.
- Po nieudanej odpowiedzi opcjonalne porównanie sekwencji wzoru i odpowiedzi, z wyróżnieniem pierwszej różnicy; możliwość powtórki bez podglądu rozwiązania.
- Tryb niezależny daje nowe sekwencje bez efektu wyuczenia poprzednich rund; pozostawić klasyczny jako domyślny.
- Rozważyć regulowane przygotowanie do pokazu (obecnie 900 ms) i niezależną kontrolę tempa. Testować wielokrotne szybkie dotknięcia tego samego pola, ponieważ flash() planuje usunięcie klasy lit dla każdego dotknięcia.

### Memory
- Pilne: w onCard() stan odnalezienia pary jest wizualnie i logicznie oznaczany dopiero w callbacku po 250 ms, a first/second są zerowane natychmiast. Szybkie ponowne dotknięcia tej samej pary mogą policzyć ją drugi raz. Oznaczyć karty jako odnalezione logicznie od razu; opóźniać tylko animację. Testować szybkie dotknięcia i ukończenie.
- Dodać opcjonalną prostą talię: wyraźne ikony przedmiotów/zwierząt albo jednoznaczne figury, bez podobnych detali. Pozostawić klasyczne karty i podobne symbole.
- Zachować kompaktowy awers; na dużych planszach zapewnić tryb kompaktowych kwadratowych kart lub możliwość maksymalizacji planszy. Nie zmieniać położenia pozostałych kart po odnalezieniu pary.
- Przy ręcznym zakrywaniu rozważyć osobny przycisk „Zakryj parę” (opcjonalny; nie zastępować bez potrzeby obecnej wygodnej interakcji).
- Przy włączonym podglądzie czasowym pokazać Start przed odsłonięciem.

### Lights Out
- Solver i podpowiedzi już istnieją. Rozdzielić podpowiedź wskazującą ruch od opcjonalnej informacji o minimalnej liczbie ruchów; nie wprowadzać licznika wykonanych ruchów.
- Używać rzeczywistej minimalnej liczby ruchów z solvera jako jednego z kryteriów trudności również dla większych plansz; zachować możliwość swobodnego losowania.
- Opcjonalny podgląd krzyża pól zmienianych przez dotknięcie w trybie nauki, bez domyślnego ułatwiania.

### Visual Memory
- Zachować sprawdzanie całej odpowiedzi jako domyślne. W trybie natychmiastowym po wcześniejszych nietrafieniach komunikat końcowy powinien odróżniać „Odnaleziono wszystkie pola” od „Odtworzono bezbłędnie” (finish(true) po zebraniu wszystkich trafień nie rozróżnia tych przypadków).
- Opcjonalny odstęp 0/1/3 s między zniknięciem wzoru a możliwością odpowiadania, w celu ćwiczenia utrzymania informacji, bez ograniczania czasu odpowiedzi.
- Ewentualnie tryb bez podanej liczby pól, z dowolnym zaznaczaniem i ręcznym sprawdzeniem; nie zastępować domyślnego.

### Chimp Test
- Czasowy podgląd uruchamia się natychmiast po starcie instancji, bez etapu przygotowania. Dodać Start i taki sam moment przygotowania jak w Simon/Visual Memory/Number Memory, przede wszystkim dla trybu 3/5 s.
- Dodać dobrowolny wariant zakrywania również po ręcznym naciśnięciu „Ukryj znaczniki” (wszystkie, także pierwszy).
- Opcjonalna regulacja rozmieszczenia (rozproszone / całkowicie losowe); obecny generator preferuje odstępy. Gęstsze układy są innym wyzwaniem, ale nie powinny zmniejszać czytelności.
- Nie ograniczać czasu odpowiedzi.

### Odd One Out
- Oddzielić wielkość planszy od subtelności różnicy. Obecne poziomy wiążą oba parametry; w trybie własnym umożliwić 3 stopnie subtelności bez zmiany rozmiaru.
- Unikać sytuacji, w których odmienność odcienia lub szczegółu na 8×8 jest praktycznie niedostrzegalna na telefonie. Testować kontrast i wymiary, dodać przełącznik bez zadań opartych wyłącznie na kolorze.
- Opcjonalny wariant z kilkoma rodzajami dystraktorów i jednym wskazanym celem (np. znajdź pełny trójkąt wśród pustych trójkątów i pełnych kół); osobny tryb wyszukiwania, nie zastępować klasycznego.

### Number Memory
- Na ekranie pokazu ukryć lub wizualnie wyciszyć klawiaturę, ale zachować jej miejsce, aby pole prezentacji nie skakało. Podczas odpowiedzi pozwolić dotknąć dowolnej wpisanej cyfry i poprawić ją bez kasowania końca.
- Opcjonalne grupowanie po 3/4 cyfry, takie samo w prezentacji, wpisywaniu i porównaniu. Domyślnie bez grupowania (grupowanie ułatwia zapamiętywanie). Dla ciągów wielowierszowych jawny, spójny podział wierszy i pozycje cyfr w kolumnach zamiast niezależnego zawijania.
- W trybie wstecz pokazać na ekranie wyniku oryginał, poprawną odpowiedź wstecz i odpowiedź użytkownika; obecne porównanie obejmuje tylko dwa ostatnie.
- Po sukcesie „Nowy ciąg” na tej samej długości jako podstawowa akcja; „Dłuższy ciąg (+1)” drugorzędna oraz „Powtórz ten sam”, konsekwentnie z brakiem nacisku na progresję.

### Flow Free
- Generator ścieżki Hamiltona gwarantuje istnienie rozwiązania, ale nie bada jego jednoznaczności ani trudności; kontrola liczby alternatywnych rozwiązań (w szczególności w klasycznym trybie), opcjonalne odrzucanie niejednoznacznych i banalnych plansz. Wiele rozwiązań nie jest obecnie błędem — zasady dopuszczają każde poprawne.
- Uwaga: po wyczerpaniu prób generator zwraca best, nawet jeśli końce niektórych par sąsiadują. Nie jest to nierozwiązywalność, lecz wyjątek od zamierzonego filtra.
- Dodać „Podpowiedź” (pokaż wymuszony krok, ewentualnie zaproponuj bezpieczny początek po sprawdzeniu zgodności obecnych tras). Nie nakładać na gracza arbitralnej wygenerowanej trasy przy dopuszczeniu wielu rozwiązań.
- Dodać dotykowy tryb krokowy, aby palec nie zasłaniał całej trasy: wybór punktu, dotykanie kolejnych sąsiednich pól, ponowne dotknięcie/wybór końca. Przeciąganie pozostaje domyślne.
- Nie usuwać ukończonej trasy przez przypadkowy tap: odrębna akcja kasowania albo próg rozpoczęcia przeciągania. Obecne onDown/onUp potrafi usunąć trasę pojedynczym dotknięciem końca. Rozważyć wycofanie gestu po pointercancel zamiast jego zatwierdzenia.
- Większe numery punktów na 8×8 i 9×9; opcjonalne oznaczenia tras niezależne od koloru. Dodać „Ten sam układ” po ukończeniu.

## Interfejs wspólny
1. Najważniejsza plansza. W CSS rozmiar planszy opiera się na stałej rezerwie 282 px, a liczba wierszy akcji bywa zmienna. Dostosować do faktycznego dostępnego obszaru i zachować stabilne pozycje w trakcie prezentacji. Przykład: przy 360 px szerokości 9×9 na planszy 338 px daje komórkę ok. 37,6 px bez przerw, a siatka z przerwami będzie jeszcze mniejsza. Testować orientację pionową, przeglądarkę oraz tryb PWA na 320–430 CSS px.
2. Krótsze komunikaty (15–16 px) zamiast zmniejszania tekstu do 11 px w 60-pikselowym obszarze; długie wyjaśnienia po zadaniu w oddzielnym miejscu. Dwie linie: faza i jedno konkretne polecenie. Zachować stałe miejsce komunikatów.
3. Stabilna hierarchia akcji: jedna główna, pozostałe drugorzędne; osobno nowa plansza i reset/powtórka. Opcjonalne potwierdzenie utraty rozgrywki po wejściu w ustawienia lub „Nowa plansza” tylko przy istotnym postępie, nie przy każdej rundzie.
4. Ujednolicić gotowość do prezentacji. Otwieranie pomocy/ustawień podczas pokazu lub ukrycie karty nie powinno skutkować pominięciem bodźców. Kod panelu nie zawiesza automatycznie timerów gier; przerwanie prezentacji i ponowne odtworzenie od początku jest prostym rozwiązaniem. Nie zatrzymywać w połowie pojedynczego bodźca.
5. Menu: grupy „Pamięć” (Simon, Memory, Visual Memory, Chimp Test, Number Memory), „Spostrzegawczość” (Odd One Out), „Logika” (Lights Out, Flow Free). Skrócić intro, polskie nazwy funkcjonalne wyeksponować, nazwy angielskie zachować. Opcjonalnie miniaturowe ikony już istnieją; nie dodawać dekoracyjnych animacji.
6. Panel ustawień: podstawowe poziomy + sekcja „Ustawienia szczegółowe”; wyraźne skutki zmiany. Przyciski „Łatwiejsze”/„Trudniejsze” po rundzie wyłącznie opcjonalne; nie awansować automatycznie.
7. Zachować ciemny motyw i brak zapisu. Ewentualny tryb zapamiętania wyłącznie preferencji, bez wyników, wymaga odrębnej decyzji użytkownika, bo obecne niezapisywanie jest jawnie zamierzone.

## Priorytety
P1: szybkie dotknięcia w Memory; przygotowanie do pokazu w Chimp Test/Memory; obsługa przerwanej prezentacji; stabilny rozmiar i czytelność interfejsu; bezpieczna edycja tras Flow Free.
P2: kontrola jakości generatora Flow Free; układ Number Memory, podpowiedź w Flow Free, uczciwy komunikat Visual Memory; menu i hierarchia akcji.
P3: nowe talie, dodatkowe warianty ćwiczeń i opcjonalne ustawienia.

## Ryzyka i następne kroki
Nie utożsamiać większej trudności z mniejszymi przyciskami, pogorszeniem kontrastu czy chaotyczną prezentacją. Nie przeładować panelu ustawień. Weryfikacja solverem może wydłużyć generowanie Flow Free na dużych planszach — ograniczyć czas, stosować pulę sprawdzonych plansz lub weryfikację z wyprzedzeniem. Nie ma podstaw do twierdzenia, że ćwiczenie tych gier daje ogólną poprawę funkcji poznawczych. Następnie odtworzyć problemy w Chrome/PWA Android, wybrać zmiany i testować je pojedynczo. Żadna rekomendacja nie jest automatycznie zatwierdzona.
