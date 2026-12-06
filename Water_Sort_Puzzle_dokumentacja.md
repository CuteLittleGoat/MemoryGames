# Water Sort Puzzle — sortowanie kolorowych płynów

## Dokumentacja mechaniki i zasad rozgrywki

**Wersja:** 1.0  
**Data:** 6 grudnia 2026 r.  
**Projekt:** MemoryGames  
**Proponowany identyfikator:** G09  
**Nazwy angielskie:** Water Sort Puzzle, Water Sort, Liquid Sort Puzzle, Water Color Sort, Color Sort Puzzle.  
**Rodzaj:** jednoosobowa, deterministyczna łamigłówka logiczna polegająca na sortowaniu warstw kolorowego płynu między naczyniami.  
**Zakres:** opis rozpoznawalnej mechaniki gry i propozycja jej dostosowania do zestawu gier pamięciowych i logicznych.

Dokument stanowi samodzielne uzupełnienie pliku `Gry_pamieciowe_i_logiczne_dokumentacja.md`. Proponowany identyfikator G09 kontynuuje numerację G01–G08 z tego dokumentu; nie przesądza o przyjęciu gry do zestawu. Wartości parametrów, reguły pomocnicze i nazwy poziomów są propozycjami projektowymi.

---

## Spis treści

1. [Charakterystyka i pierwowzór](#1-charakterystyka-i-pierwowzór)
2. [Plansza i informacje dostępne graczowi](#2-plansza-i-informacje-dostępne-graczowi)
3. [Reguły przelewania płynu](#3-reguły-przelewania-płynu)
4. [Przykłady ruchów](#4-przykłady-ruchów)
5. [Pełny przebieg rozgrywki](#5-pełny-przebieg-rozgrywki)
6. [Zweryfikowany przykład kompletnej łamigłówki](#6-zweryfikowany-przykład-kompletnej-łamigłówki)
7. [Warunek ukończenia i rozwiązywalność](#7-warunek-ukończenia-i-rozwiązywalność)
8. [Pomyłki, cofanie i ponawianie zadania](#8-pomyłki-cofanie-i-ponawianie-zadania)
9. [Stopniowanie trudności](#9-stopniowanie-trudności)
10. [Strategie rozwiązywania](#10-strategie-rozwiązywania)
11. [Warianty dodatkowe](#11-warianty-dodatkowe)
12. [Czytelność i dostępność](#12-czytelność-i-dostępność)
13. [Angażowane czynności poznawcze](#13-angażowane-czynności-poznawcze)
14. [Przykłady internetowe](#14-przykłady-internetowe)
15. [Rekomendowany wariant dla MemoryGames](#15-rekomendowany-wariant-dla-memorygames)

---

# 1. Charakterystyka i pierwowzór

Water Sort Puzzle to rodzina łamigłówek, w których gracz otrzymuje zestaw przezroczystych fiolek, probówek lub butelek wypełnionych warstwami różnokolorowego płynu. Niektóre naczynia są początkowo puste i stanowią przestrzeń roboczą. Zadaniem gracza jest takie przelewanie zawartości, aby ostatecznie każdy kolor znalazł się w osobnym naczyniu.

Rozpoznawalnym przykładem jest mobilna gra Water Sort Puzzle firmy IEC Global. Podobną mechanikę mają liczne gry przeglądarkowe, m.in. Water Color Sort. Nazwa Color Sort jest szersza i bywa używana także w odniesieniu do sortowania przedmiotów innych niż płyny.

W przeciwieństwie do rzeczywistych cieczy kolory w tej grze nie mieszają się. Płyny zachowują wyraźne granice, nie zmieniają barwy i nie mogą być dowolnie pobierane z wnętrza fiolki. Każdy ruch dotyczy jedynie najwyższej dostępnej warstwy lub grupy sąsiadujących warstw tego samego koloru.

Zasady pojedynczego ruchu są proste. Trudność polega na ich wielokrotnym stosowaniu w odpowiedniej kolejności. Ruch, który jest zgodny z regułami, może jednocześnie utrudnić albo uniemożliwić dalsze rozwiązanie. Czasami konieczne jest tymczasowe rozdzielenie koloru pomiędzy kilka naczyń, aby odsłonić inne warstwy.

Podobnie jak Lights Out i Flow Free, Water Sort Puzzle udostępnia graczowi pełną informację o bieżącym stanie planszy. Nie wymaga zapamiętania bodźca, który następnie zostaje ukryty. Głównym zadaniem jest planowanie, analiza zależności oraz przewidywanie efektów ruchów.

---

# 2. Plansza i informacje dostępne graczowi

## 2.1. Naczynia i warstwy

Plansza składa się z określonej liczby naczyń. W podstawowym wariancie wszystkie mają taką samą pojemność, wynoszącą cztery jednostki płynu. Jednostka oznacza umowną porcję zajmującą jedną czwartą pojemności naczynia.

Naczynie może być puste, częściowo wypełnione albo pełne. Jego zawartość może być jednolita kolorystycznie lub składać się z kilku różnych kolorów. Dwie sąsiadujące jednostki tego samego koloru mogą wizualnie tworzyć jedną większą warstwę, lecz nadal zajmują dwie jednostki pojemności.

Puste miejsce znajduje się zawsze ponad płynem. Nie ma pustych szczelin pomiędzy warstwami ani możliwości nalewania pod istniejący płyn. Po przelaniu nie powstaje dodatkowy płyn i żadna jednostka nie znika.

## 2.2. Liczba kolorów i pustych naczyń

W standardowym układzie na każdy kolor przypada dokładnie tyle jednostek płynu, ile mieści jedna pełna fiolka. Dla pojemności czterech jednostek każdy kolor występuje więc w czterech jednostkach na całej planszy, niezależnie od ich rozmieszczenia.

Jeżeli występuje sześć kolorów oraz dwie dodatkowe puste fiolki, plansza obejmuje osiem fiolek, 24 jednostki płynu i osiem jednostek wolnej pojemności. Puste fiolki mogą być wielokrotnie wykorzystywane do chwilowego przechowywania płynu. Nie muszą pozostawać puste do końca gry.

Najbardziej typowy układ początkowy obejmuje pełne fiolki z przemieszanymi warstwami i jedną lub dwie puste. Dopuszczalne są również rozwiązywalne zadania rozpoczynające się od częściowo wypełnionych fiolek, ale nie jest to konieczne w pierwszej wersji gry.

## 2.3. Przykład planszy

Poniższy układ zawiera trzy kolory, pięć fiolek i pojemność czterech jednostek na fiolkę. Każda kolumna oznacza jedno naczynie. Litery oznaczają kolory, a kropki — wolne miejsce.

```text
          1   2   3   4   5
Góra      A   B   C   ·   ·
          C   A   B   ·   ·
          B   C   A   ·   ·
Dół       A   B   C   ·   ·
```

W dalszych przykładach zawartość fiolki zapisywana jest w jednym ciągu, **od dołu do góry**. Prawy znak oznacza najwyższą jednostkę płynu. Powyższy stan to `ABCA | BCAB | CABC | — | —`.

W podstawowym wariancie gracz widzi wszystkie warstwy, ich kolejność, wolną przestrzeń oraz położenie wszystkich naczyń przez cały czas trwania zadania. Naczynia nie zmieniają samoczynnie miejsc.

---

# 3. Reguły przelewania płynu

## 3.1. Warunki legalnego ruchu

Jeden ruch polega na przelaniu płynu z jednej wybranej fiolki (źródłowej) do innej fiolki (docelowej). Ruch jest dozwolony, jeśli jednocześnie spełnione są wszystkie poniższe warunki:

1. Fiolka źródłowa nie jest pusta.
2. Fiolka docelowa różni się od źródłowej.
3. W fiolce docelowej jest przynajmniej jedna wolna jednostka pojemności.
4. Fiolka docelowa jest pusta **albo** jej najwyższa warstwa ma ten sam kolor co najwyższa warstwa fiolki źródłowej.

Nie ma znaczenia, jakie kolory znajdują się głębiej w naczyniu docelowym. Porównuje się wyłącznie warstwy leżące na samej górze.

## 3.2. Ilość przelewanego płynu

W rekomendowanym wariancie klasycznym pojedynczy ruch przenosi maksymalną możliwą ilość płynu jednego koloru, znajdującego się nieprzerwanie na górze fiolki źródłowej. Przelewanie kończy się, gdy:

- wyczerpana zostanie najwyższa jednolita grupa płynu w fiolce źródłowej; albo
- fiolka docelowa zostanie całkowicie wypełniona.

Przykładowo, jeżeli najwyższa grupa zawiera trzy jednostki czerwonego płynu, a naczynie docelowe może pomieścić tylko dwie, przelewane są dwie jednostki. Pozostała czerwona jednostka pozostaje w źródle.

Jeżeli pod przelewanym płynem znajduje się inny kolor, nie może on zostać przeniesiony w tym samym ruchu, nawet gdy w naczyniu docelowym pozostaje wolna przestrzeń. Nie można również zdecydować o przelaniu mniejszej ilości, jeśli dostępna jest większa ilość tego samego koloru i odpowiednia pojemność.

## 3.3. Niezmienne właściwości układu

- Łączna liczba jednostek każdego koloru pozostaje stała.
- Kolejność pozostałych warstw w źródle się nie zmienia.
- Płyn dopisywany jest na wierzchu zawartości fiolki docelowej.
- Łączna wolna pojemność wszystkich naczyń pozostaje stała, ale jej rozmieszczenie może się zmieniać.
- Wolne miejsce nad niewłaściwym kolorem nie jest dostępne dla aktualnie przelewanego płynu.

To właśnie ostatnia właściwość sprawia, że pozornie duża ilość wolnego miejsca nie gwarantuje możliwości kontynuowania zadania.

## 3.4. Pełne fiolki jednokolorowe

Pełna fiolka zawierająca jeden kolor jest lokalnie uporządkowana. W rekomendowanym wariancie może zostać wizualnie wyróżniona, ale nie jest nieodwracalnie blokowana. Można ją opróżnić do innego naczynia, jeżeli spełnione są zwykłe reguły ruchu. Ponieważ w standardowym wariancie wszystkie jednostki danego koloru znajdują się już w pełnej fiolce, przeniesienie jej zawartości do pustej fiolki jest zwykle jedynie zmianą miejsca tego koloru.

---

# 4. Przykłady ruchów

Wszystkie przykłady w tabeli wykorzystują fiolki o pojemności czterech jednostek. Zapis prowadzony jest od dołu do góry; `—` oznacza pustą fiolkę. Przykłady przedstawiają wybrane dwie fiolki, a niekoniecznie całą planszę.

| Źródło przed | Cel przed | Czy ruch legalny? | Źródło po | Cel po | Wyjaśnienie |
|---|---|---|---|---|---|
| `ABBB` | `—` | Tak | `A` | `BBB` | Przeniesienie całej górnej grupy B do pustej fiolki |
| `ABBB` | `CB` | Tak | `AB` | `CBBB` | Zgodny kolor, ale mieszczą się tylko dwie jednostki |
| `ACBB` | `AB` | Tak | `AC` | `ABBB` | Dwie jednostki B; dolne C pozostaje w źródle |
| `ABAB` | `—` | Tak | `ABA` | `B` | Dostępna jest tylko najwyższa jednostka B, nie wszystkie B w fiolce |
| `ABBB` | `AC` | Nie | `ABBB` | `AC` | Najwyższe kolory B i C są różne |
| `AB` | `CBBB` | Nie | `AB` | `CBBB` | Kolor zgodny, lecz fiolka docelowa jest pełna |
| `—` | `AB` | Nie | `—` | `AB` | Brak płynu w źródle |
| `AAAA` | `—` | Tak | `—` | `AAAA` | Pełna jednolita fiolka może zostać przeniesiona do pustej |

Przelewanie górnej grupy B z `ABBB` do `CB` można także przedstawić przestrzennie:

```text
Przed ruchem             Po ruchu
Źródło    Cel            Źródło    Cel
   B       ·                ·       B
   B       ·                ·       B
   B       B                B       B
   A       C                A       C
```

Ruch przenosi dwie jednostki, nie trzy. Po jego zakończeniu w źródle nadal znajduje się jedna jednostka B nad jednostką A.

---

# 5. Pełny przebieg rozgrywki

1. Gracz wybiera poziom trudności i otrzymuje nowy rozwiązywalny układ.
2. Analizuje wszystkie fiolki, najwyższe warstwy i dostępną przestrzeń roboczą.
3. Wybiera niepustą fiolkę, z której chce przelać płyn. Wybrane naczynie zostaje wyraźnie wyróżnione.
4. Wskazuje fiolkę docelową. Jeżeli ruch jest legalny, następuje przelanie maksymalnej dozwolonej ilości górnego koloru.
5. Po zakończeniu przelewania gracz obserwuje nowy stan planszy i może wykonać kolejny ruch.
6. W razie potrzeby cofa wcześniejsze ruchy, aby wypróbować inną kolejność działań.
7. Po całkowitym posortowaniu wszystkich kolorów zadanie zostaje automatycznie uznane za ukończone.
8. Gracz może wybrać nową planszę na tym samym poziomie trudności, ponowić ukończone zadanie, zmienić poziom lub wrócić do menu.

## 5.1. Wybieranie i odznaczanie naczyń

Proponowany podstawowy sposób wykonywania ruchów to dwa kolejne wskazania: źródło, a następnie cel. Jest odpowiedni zarówno do myszy, jak i ekranu dotykowego; nie wymaga zręczności, precyzyjnego przeciągania ani reakcji w określonym czasie.

Ponowne wskazanie fiolki źródłowej anuluje wybór bez zmiany planszy. Przy wskazaniu niedozwolonego celu proponuje się pozostawienie źródła zaznaczonego, aby gracz mógł od razu wybrać inne naczynie lub anulować wybór. Wskazanie pustej fiolki bez wcześniejszego wyboru źródła nie rozpoczyna ruchu.

Po poprawnym przelaniu wybór zostaje zakończony. Następny ruch zaczyna się od nowego wskazania źródła. Nie ma automatycznego wykonywania dalszych możliwych ruchów.

---

# 6. Zweryfikowany przykład kompletnej łamigłówki

Plansza zawiera trzy kolory (A, B, C), po cztery jednostki każdego koloru, trzy pełne fiolki i dwie puste. Pojemność każdej fiolki wynosi cztery jednostki.

| Etap | Ruch | Przenoszony płyn | Fiolka 1 | Fiolka 2 | Fiolka 3 | Fiolka 4 | Fiolka 5 |
|---|---|---|---|---|---|---|---|
| Początek | — | — | `ABCA` | `BCAB` | `CABC` | `—` | `—` |
| 1 | 1 → 4 | 1 × A | `ABC` | `BCAB` | `CABC` | `A` | `—` |
| 2 | 3 → 1 | 1 × C | `ABCC` | `BCAB` | `CAB` | `A` | `—` |
| 3 | 2 → 3 | 1 × B | `ABCC` | `BCA` | `CABB` | `A` | `—` |
| 4 | 2 → 4 | 1 × A | `ABCC` | `BC` | `CABB` | `AA` | `—` |
| 5 | 1 → 2 | 2 × C | `AB` | `BCCC` | `CABB` | `AA` | `—` |
| 6 | 3 → 1 | 2 × B | `ABBB` | `BCCC` | `CA` | `AA` | `—` |
| 7 | 3 → 4 | 1 × A | `ABBB` | `BCCC` | `C` | `AAA` | `—` |
| 8 | 2 → 3 | 3 × C | `ABBB` | `B` | `CCCC` | `AAA` | `—` |
| 9 | 1 → 2 | 3 × B | `A` | `BBBB` | `CCCC` | `AAA` | `—` |
| 10 | 1 → 4 | 1 × A | `—` | `BBBB` | `CCCC` | `AAAA` | `—` |

Stan końcowy:

```text
          1   2   3   4   5
Góra      ·   B   C   A   ·
          ·   B   C   A   ·
          ·   B   C   A   ·
Dół       ·   B   C   A   ·
```

Każda z trzech niepustych fiolek jest całkowicie wypełniona jednym kolorem, a dwie pozostałe są puste. Wszystkie ruchy przykładu zweryfikowano według opisanej reguły maksymalnego przelewania. Piąta fiolka nie została użyta, co pokazuje, że wykorzystanie wszystkich dostępnych naczyń nie jest warunkiem ukończenia.

Numery etapów służą wyłącznie objaśnieniu przykładu; nie są propozycją punktacji ani obowiązkowego limitu ruchów. Nie wymaga się od gracza odtworzenia przedstawionej kolejności, a każde inne prawidłowe rozwiązanie również jest dopuszczalne.

---

# 7. Warunek ukończenia i rozwiązywalność

## 7.1. Warunek końcowy

W standardowym wariancie wszystkie trzy wymagania muszą zostać spełnione jednocześnie:

- Każde niepuste naczynie zawiera płyn tylko jednego koloru.
- Każde niepuste naczynie jest całkowicie wypełnione.
- Wszystkie pozostałe naczynia są puste.

Ponieważ łączna ilość każdego koloru odpowiada pojemności jednej fiolki, warunki te oznaczają, że każdy kolor zajmuje dokładnie jedno naczynie. Nie jest wymagane przypisanie kolorów do konkretnych pozycji, a układ pustych fiolek nie ma znaczenia.

| Stan (pojemność 4, kolory A i B) | Ukończenie | Przyczyna |
|---|---|---|
| `AAAA | BBBB | —` | Tak | Każdy kolor zajmuje jedną pełną fiolkę |
| `— | BBBB | AAAA` | Tak | Kolejność fiolek jest dowolna |
| `AA | BBBB | AA` | Nie | Kolor A został rozdzielony pomiędzy dwie fiolki |
| `AABB | BBAA | —` | Nie | W dwóch fiolkach znajdują się różne kolory |

Ważne jest rozróżnienie pomiędzy jednokolorową, częściowo wypełnioną fiolką a fiolką ostatecznie uporządkowaną. Sam brak przemieszanych kolorów nie zawsze oznacza rozwiązanie.

## 7.2. Rozwiązywalność

Prawidłowa liczba jednostek poszczególnych kolorów jest warunkiem koniecznym, lecz nie gwarantuje istnienia rozwiązania dla każdego dowolnego układu. Każda plansza przekazywana graczowi musi mieć co najmniej jedną możliwą drogę do stanu końcowego według obowiązujących reguł.

Nie jest konieczne istnienie dokładnie jednego rozwiązania. Plansze mogą mieć wiele poprawnych dróg rozwiązania, zarówno krótszych, jak i dłuższych. Zamiana miejsc dwóch identycznych pustych fiolek również nie stanowi odrębnego wymagania.

Początkowy stan nie powinien być już całkowicie rozwiązany. Wyjątkiem mogą być osobne demonstracje instruktażowe, w których gracz celowo wykonuje jeden prosty ruch.

## 7.3. Stany bez wyjścia

Legalny ruch może doprowadzić do sytuacji, w której dalsze uporządkowanie jest niemożliwe. Może to być stan bez żadnych legalnych ruchów albo stan, w którym legalne ruchy nadal istnieją, lecz żaden ich ciąg nie prowadzi do rozwiązania. Nie należy utożsamiać tych dwóch sytuacji.

Brak natychmiastowo dostępnego połączenia dwóch warstw nie przesądza o braku rozwiązania. Czasami konieczne jest wykonanie ruchu przygotowawczego. Z tego względu komunikat o utknięciu powinien opisywać wyłącznie sytuację, która faktycznie została stwierdzona, a nie oceniać strategię gracza na podstawie pojedynczego ruchu.

---

# 8. Pomyłki, cofanie i ponawianie zadania

## 8.1. Ruch niedozwolony a niekorzystny ruch

Niedozwolony ruch narusza regułę, np. próbuje przelać płyn do pełnej fiolki albo na inny kolor. Nie powoduje żadnej zmiany planszy. Można go zasygnalizować neutralnym wyróżnieniem celu lub krótką informacją, np. „Brak wolnego miejsca” albo „Kolory górnych warstw są różne”.

Ruch legalny, który okazuje się niekorzystny, jest zwykłą częścią łamigłówki. Nie powinien skutkować utratą życia, karą, negatywnym wynikiem ani obowiązkowym restartem. Gracz może sam zauważyć konsekwencje i zmienić strategię.

## 8.2. Cofanie ruchów

Proponuje się możliwość dowolnie wielokrotnego cofania ruchów aż do stanu początkowego bieżącego zadania. Cofnięcie przywraca dokładny stan sprzed ostatniego przelewania, łącznie z pierwotną liczbą i kolejnością jednostek w obu fiolkach.

Cofnięcie nie jest tym samym co przelanie w przeciwnym kierunku. Ruch odwrotny może być niedozwolony albo przenosić większą ilość płynu, niż wcześniej została przelana. Przykładowo po przelaniu B z `AB` do `—` otrzymujemy `A | B`. Nie można przelać B z powrotem na A zgodnie ze zwykłymi regułami, ale funkcja cofnięcia przywraca `AB | —`.

## 8.3. Ponowienie i nowe zadanie

- **Cofnij ruch:** przywraca stan sprzed jednego przelewania.
- **Rozpocznij od nowa:** przywraca dokładnie ten sam układ początkowy.
- **Nowe zadanie:** przedstawia inną rozwiązywalną planszę na wybranym poziomie trudności.
- **Zmień poziom:** pozwala wybrać inne parametry zadania bez obowiązku wcześniejszego ukończenia planszy.

Nie proponuje się ograniczania liczby cofnięć, płatnych dodatkowych naczyń ani wymuszania obejrzenia reklamy w celu kontynuowania gry.

## 8.4. Podpowiedzi

Podpowiedzi nie są konieczną częścią klasycznej mechaniki. Opcjonalnym ułatwieniem może być wskazanie dostępnych legalnych celów dla zaznaczonego źródła. Taka informacja nie gwarantuje, że ruch prowadzi do rozwiązania. Bardziej rozbudowana podpowiedź wskazująca ruch należący do poprawnej drogi rozwiązania powinna być wyraźnie odróżniona od zwykłego wskazania legalnego celu. Obie formy pomocy powinny działać na żądanie, bez kar i bez automatycznego wykonywania ruchów.

---

# 9. Stopniowanie trudności

## 9.1. Przykładowe poziomy

| Poziom | Liczba kolorów | Pojemność fiolki | Puste fiolki na początku | Łączna liczba fiolek |
|---|---:|---:|---:|---:|
| Wprowadzający | 2–3 | 3 | 2 | 4–5 |
| Łatwy | 3–4 | 4 | 2 | 5–6 |
| Średni | 5–6 | 4 | 2 | 7–8 |
| Trudny | 7–9 | 4 | 2 | 9–11 |
| Zaawansowany | 10–12 | 4 | 2 | 12–14 |
| Rozszerzony | 6–10 | 5–6 | 2 | 8–12 |

Wartości są propozycją parametrów, a nie gwarancją jednakowej trudności każdego układu. Wszystkie konkretne zadania powinny być rozwiązywalne, a poziom wprowadzający powinien pokazywać mechanikę na prostych konfiguracjach.

Wariant rozszerzony zwiększa wysokość fiolek, zamiast wyłącznie mnożyć ich liczbę. Jest to osobna oś trudności, niekoniecznie zawsze trudniejsza od wariantu zaawansowanego.

## 9.2. Niezależne czynniki trudności

- **Liczba kolorów:** większa liczba rodzajów płynu utrudnia śledzenie możliwych połączeń.
- **Pojemność fiolek:** więcej jednostek w jednym naczyniu może zwiększyć liczbę warstw wymagających odsłonięcia.
- **Liczba pustych fiolek:** dodatkowe naczynie zwiększa dostępną przestrzeń roboczą i nie może ograniczyć istniejących możliwości rozwiązania. Jedna pusta fiolka może istotnie utrudnić zadanie, dlatego takie układy powinny być dobierane osobno.
- **Stopień przemieszania:** rozproszenie jednostek danego koloru oraz liczba zmian koloru wewnątrz fiolek wpływają na liczbę zależności.
- **Dostępność zgodnych wierzchnich warstw:** łatwe połączenia na początku mogą umożliwić szybką reorganizację planszy.
- **Konieczność ruchów przygotowawczych:** trudniejsze układy mogą wymagać odłożenia kilku różnych kolorów, zanim możliwe stanie się ukończenie pierwszej fiolki.

Sama liczba kolorów nie określa trudności. Przejrzysta plansza z ośmioma kolorami może być prostsza od starannie dobranego układu pięciokolorowego z małą liczbą dogodnych ruchów. Nie należy również sztucznie zwiększać trudności przez zastosowanie bardzo podobnych, trudnych do rozróżnienia odcieni.

## 9.3. Progresja bez punktacji

Gracz wybiera poziom przed rozpoczęciem zadania i może pozostać na nim dowolnie długo. Po ukończeniu planszy nie następuje obowiązkowe zwiększenie trudności. Liczby kolorów i fiolek są parametrami łamigłówki, a nie oceną umiejętności gracza. Nie przewiduje się punktacji, rekordów, rankingów, limitów ruchów, zegara, gwiazdek, medali ani serii zwycięstw.

---

# 10. Strategie rozwiązywania

**Łączenie zgodnych górnych warstw.** Warto szukać fiolek, które mają ten sam kolor na wierzchu i odpowiednią ilość wolnego miejsca. Połączenie grup może uwolnić przestrzeń i odsłonić inny kolor. Nie każdy taki ruch jest jednak korzystny w dłuższej perspektywie.

**Planowanie odsłonięcia warstwy.** Jeżeli potrzebny kolor znajduje się pod innym płynem, należy najpierw ustalić, dokąd można przenieść blokujące go jednostki. Celem ruchu może być odsłonięcie warstwy, a nie natychmiastowe ukończenie fiolki.

**Gospodarowanie pustymi naczyniami.** Pusta fiolka może przyjąć dowolny kolor. Po wlaniu pierwszego płynu przestaje być uniwersalnym miejscem roboczym i może przyjmować tylko ten sam kolor. Warto rozważyć, czy danego koloru nie można przelać do już częściowo wypełnionego, zgodnego naczynia.

**Sprawdzanie skutków kilku ruchów naprzód.** Przed wypełnieniem fiolki należy zwrócić uwagę na kolor, który zostanie odsłonięty w źródle, oraz na to, gdzie będzie można go przenieść. Szybkie połączenie dwóch zgodnych grup nie zawsze jest najlepszą decyzją.

**Ukończone kolory.** Gdy wszystkie jednostki danego koloru znajdują się w jednej pełnej fiolce, zwykle można pominąć ją przy dalszym planowaniu. Pozwala to ograniczyć liczbę elementów, które trzeba jednocześnie analizować.

**Rozdzielenie celu na etapy.** Zamiast próbować od razu zaplanować rozwiązanie całej planszy, gracz może skupić się na uwolnieniu jednej fiolki, połączeniu wybranego koloru lub stworzeniu miejsca dla następnej grupy.

**Powrót do wcześniejszej decyzji.** Jeżeli wybrana kolejność prowadzi do utknięcia, pomocne jest cofnięcie kilku ruchów i wypróbowanie innej kolejności. Jest to normalna strategia rozwiązywania, nie przegrana.

---

# 11. Warianty dodatkowe

| Wariant | Zmiana względem podstawowego Water Sort | Uwagi |
|---|---|---|
| Większa przestrzeń robocza | Trzy puste fiolki zamiast dwóch | Spokojniejsza odmiana dla początkujących |
| Ograniczona przestrzeń robocza | Jedna pusta fiolka | Wymaga starannego doboru rozwiązywalnych zadań |
| Większa pojemność | Pięć lub sześć jednostek na fiolkę | Więcej potencjalnych warstw do odsłonięcia |
| Ball Sort Puzzle | Kolorowe kulki zamiast płynu; typowo przenosi się jedną kulkę na ruch | Pokrewna mechanika o innej regule ilości przenoszonego materiału |
| Ukryte warstwy (Mystery Sort) | Niektóre kolory stają się widoczne dopiero po odsłonięciu | Zmienia grę w łamigłówkę z niepełną informacją; przydatna jako osobny tryb |
| Fiolki o różnych pojemnościach | Naczynia mają różną liczbę miejsc | Wymaga jednoznacznego określenia ilości każdego koloru i warunku ukończenia |
| Wyznaczone naczynia | Poszczególne kolory muszą trafić do wskazanych fiolek | Dodaje wymóg położenia końcowego, którego nie ma w wariancie klasycznym |
| Sortowanie pojedynczych jednostek | Zawsze przenoszona jest dokładnie jedna jednostka płynu | Zmienia zbiór dozwolonych ruchów; nie należy mieszać z regułą maksymalnego przelewania |

Ukrywanie warstw, nierówne pojemności i wyznaczone naczynia nie są niezbędne do odtworzenia klasycznej mechaniki. Przy wprowadzaniu gry do zestawu zaleca się rozpoczęcie od wariantu z pełną informacją, jednakową pojemnością i maksymalnym przelewaniem górnej grupy.

---

# 12. Czytelność i dostępność

Fiolki powinny być na tyle duże, by można było swobodnie rozpoznać kolejność warstw, ich ilość i wolną przestrzeń. Wyróżnienie wybranego źródła nie powinno zasłaniać żadnego koloru ani sprawiać wrażenia zmiany zawartości. Wszystkie naczynia powinny zachowywać stałe miejsca w trakcie zadania.

Podstawową informacją jest kolor, ale można również oznaczać poszczególne płyny powtarzalnymi symbolami, literami lub wzorami (np. paskami, kropkami i kratką). Oznaczenia powinny być dostępne jednocześnie z kolorem, a nie wymagać od gracza zapamiętania ich znaczenia z osobnego ekranu. W przypadku dużej liczby kolorów taka opcja może ułatwiać rozróżnianie podobnych barw.

Warto wyraźnie rozróżniać pustą fiolkę, częściowo wypełnioną fiolkę, pełną fiolkę mieszaną oraz pełną jednokolorową fiolkę. Nie należy jednak ukrywać ukończonych naczyń, ponieważ ich położenie i zawartość należą do stanu planszy.

Krótka animacja przelewania może ułatwić obserwowanie skutków ruchu, ale nie może wymagać reakcji w określonym czasie. Powinna być możliwa spokojna obserwacja stanu po każdym ruchu. Ograniczenie lub wyłączenie animacji nie powinno zmieniać zasad zadania. Dźwięki mogą stanowić dodatkową informację, lecz ich brak nie może utrudniać rozgrywki.

---

# 13. Angażowane czynności poznawcze

Water Sort Puzzle angażuje przede wszystkim planowanie wieloetapowe, rozumowanie przyczynowo-skutkowe, utrzymywanie uwagi na kilku elementach planszy oraz przewidywanie konsekwencji kolejnych decyzji. Pamięć robocza może być wykorzystywana do utrzymywania hipotetycznej kolejności ruchów i porównywania różnych strategii.

| Gra z zestawu MemoryGames | Podobieństwo | Istotna różnica |
|---|---|---|
| Lights Out (G03) | Widoczna plansza, planowanie zależnych ruchów | W Water Sort legalność ruchu zależy od stanu naczyń, a ruch nie zawsze jest odwracalny zwykłym ruchem |
| Flow Free (G08) | Przewidywanie konfliktów, zarządzanie ograniczoną przestrzenią | W Water Sort elementy są przemieszczane, nie wyznacza się tras |
| Memory (G02) | Kojarzenie tożsamości i położenia elementów | Warstwy płynu pozostają widoczne; nie trzeba odkrywać ukrytych par |
| Simon (G01) | Utrzymywanie w pamięci kolejności działań | Kolejność jest planowana przez gracza, a nie narzucona do odtworzenia |

Gra nie jest testem klinicznym, narzędziem diagnostycznym ani terapią. Opisane czynności poznawcze wynikają z reguł rozgrywki i nie stanowią dowodu, że regularne wykonywanie łamigłówki poprawia ogólną sprawność pamięci lub koncentracji w życiu codziennym.

---

# 14. Przykłady internetowe

## 14.1. Gry przeglądarkowe

- [Water Sort — watersort.app](https://watersort.app/) — przeglądarkowy przykład przelewania kolorowych płynów. Przydatny do zapoznania się z podstawowymi regułami i organizacją fiolek.
- [Water Sort Online — watersort.io](https://watersort.io/) — przykład klasycznej mechaniki z opisem cofania ruchów oraz ponownego rozpoczynania zadania.
- [Poki — Water Color Sort](https://poki.com/en/g/water-color-sort) — przykład komercyjnej gry przeglądarkowej z sortowaniem płynów.
- [Duck Games — Water sort](https://myduckgames.com/en/water-sort/) — kolejny przykład gry przeglądarkowej ze zgodnością kolorów górnych warstw i ograniczoną pojemnością fiolek.
- [LUM.GG — Color Sort](https://lum.gg/games/color-sort) — przykład jasno opisujący przelewanie maksymalnej liczby pasujących jednostek. Zawiera też porównanie liczby ruchów z założoną wartością, którego nie proponuje się dla MemoryGames.

## 14.2. Rozpoznawalna gra mobilna

- [IEC Global — Water Sort Puzzle, App Store](https://apps.apple.com/pl/app/water-sort-puzzle/id1514542157) — opis i materiały przedstawiające jedną z popularnych mobilnych gier tego typu.
- [IEC Global — Water Sort Puzzle, Google Play](https://play.google.com/store/apps/details?id=com.gma.water.sort.puzzle) — wersja mobilna na Androida.

## 14.3. Na co zwrócić uwagę podczas oglądania przykładów?

W szczególności warto sprawdzić sposób wybierania dwóch fiolek, zachowanie przy braku miejsca lub niezgodności kolorów, przelewanie kilku jednakowych warstw w jednym ruchu, reakcję na ukończenie fiolki, sposób cofania oraz warunek zakończenia całej planszy.

Przykłady internetowe dobrano na podstawie publicznie dostępnych opisów i wyników wyszukiwania z 6 grudnia 2026 r. Nie przeprowadzono samodzielnej interaktywnej rozgrywki we wszystkich wymienionych grach. Szczegóły obsługi i dostępność stron mogą się zmieniać. Wiele istniejących wersji wykorzystuje reklamy, punkty, limity cofnięć lub automatyczną progresję. Odnośniki służą poznaniu mechaniki, a nie akceptacji wszystkich rozwiązań stosowanych przez ich autorów.

---

# 15. Rekomendowany wariant dla MemoryGames

| Element | Proponowana reguła |
|---|---|
| Charakter gry | Jednoosobowa łamigłówka logiczna z pełną informacją |
| Plansza | Przezroczyste fiolki o stałym położeniu |
| Pojemność podstawowa | Cztery jednostki płynu na fiolkę |
| Kolory | Każdy kolor w ilości odpowiadającej pojemności jednej fiolki |
| Przestrzeń robocza | Dwie puste fiolki na początku standardowej planszy |
| Legalny cel | Puste naczynie albo naczynie z identycznym kolorem na wierzchu i wolnym miejscem |
| Ilość przelewanego płynu | Maksymalna mieszcząca się część ciągłej grupy jednego koloru z góry źródła |
| Obsługa | Wybór źródła, następnie celu; możliwość anulowania wyboru |
| Niedozwolony ruch | Brak zmiany planszy, neutralna informacja |
| Cofanie | Bez limitu, z dokładnym przywracaniem poprzedniego stanu |
| Powtarzanie | Restart tej samej planszy albo nowa plansza na wybranym poziomie |
| Warunek ukończenia | Wszystkie niepuste fiolki są pełne i jednokolorowe; pozostałe puste |
| Rozwiązywalność | Każde zadanie ma co najmniej jedno rozwiązanie; wszystkie poprawne rozwiązania są akceptowane |
| Trudność | Wybierana przez gracza, bez obowiązkowej progresji |
| Punktacja i presja czasu | Brak |
| Dostępność | Opcjonalne dodatkowe symbole lub wzory identyfikujące kolory |

W pierwszej kolejności rekomendowany jest klasyczny wariant bez ukrytych warstw, specjalnych naczyń, limitów ruchów i innych dodatkowych zasad. Istotne jest zachowanie różnicy pomiędzy sortowaniem płynu a sortowaniem pojedynczych kulek, zwłaszcza reguły przelewania całej dostępnej górnej grupy jednego koloru.

Water Sort Puzzle uzupełnia zestaw o łamigłówkę wymagającą zarządzania ograniczoną przestrzenią roboczą i planowania ruchów, których nie zawsze można odwrócić zgodnie ze zwykłymi zasadami. Proponowane ustawienia pozostają zgodne z ogólnym charakterem MemoryGames: samodzielna rozgrywka, brak rywalizacji, brak presji czasu oraz możliwość swobodnego powtarzania zadań.

---

**Koniec dokumentacji.**
