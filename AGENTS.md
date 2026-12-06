# AGENTS.md — instrukcje dla agentów pracujących w repozytorium `MemoryGames`

Repozytorium `MemoryGames` zawiera zestaw gier ćwiczących pamięć i koncentrację, uruchamianych z jednego menu głównego.

Przed każdą zmianą należy sprawdzić aktualną strukturę repozytorium, zamiast zakładać, że lista plików, folderów lub gier jest stała.

---

## 1. Analizy zapisuje się w folderze `Analizy`

Jeżeli polecenie użytkownika nie dotyczy zmiany kodu, tylko analizy, należy zapisać wnioski w folderze:

- `Analizy`

Dla każdej analizy należy utworzyć nowy plik w formacie Markdown (`.md`) o nazwie adekwatnej do tematu analizy.

Nazwa pliku powinna jasno wskazywać, czego dotyczy analiza.

Przykład:

```text
Analizy/audyt-gry-flow-free.md
```

Plik z wynikami analizy musi zawierać pełen prompt użytkownika — bez skracania i bez parafrazowania. Celem jest zachowanie kontekstu odpowiedzi i umożliwienie zrozumienia, dlaczego dana analiza została wykonana.

Plik analityczny powinien zawierać przynajmniej:

- datę analizy;
- temat analizy;
- oryginalny pełny prompt użytkownika;
- zakres analizy;
- wnioski;
- rekomendacje;
- ewentualne ryzyka;
- ewentualne następne kroki.

Folderu `Analizy` nie należy opisywać w instrukcjach użytkownika (`README.md`) ani w dokumentacji technicznej aplikacji. Wyjątek: można odwołać się do konkretnej analizy tylko wtedy, gdy użytkownik wyraźnie o to poprosi albo gdy analiza jest częścią wykonywanego zadania.

---

## 2. Zakaz modyfikowania plików `AGENTS.md`

Agent AI nie może wykonywać żadnych zmian w plikach `AGENTS.md` znajdujących się w repozytorium.

Zakaz obejmuje w szczególności:

- edytowanie treści plików `AGENTS.md`;
- poprawianie formatowania plików `AGENTS.md`;
- zmianę numeracji, nagłówków, list lub interpunkcji;
- przenoszenie plików `AGENTS.md` do innych lokalizacji;
- zmianę nazw plików `AGENTS.md`;
- usuwanie plików `AGENTS.md`;
- tworzenie nowych plików `AGENTS.md`;
- nadpisywanie plików `AGENTS.md`.

Zakaz obowiązuje nawet wtedy, gdy inne instrukcje repozytorium nakazywałyby aktualizację dokumentacji, instrukcji lub plików konfiguracyjnych.

Jeżeli zmiana pliku `AGENTS.md` wydaje się potrzebna, agent może jedynie zaproponować jej treść użytkownikowi w odpowiedzi. Zmianę wprowadza wyłącznie użytkownik.
