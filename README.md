# Tablica zadań zespołu (Kanban)

Prosta, czytelna aplikacja webowa typu Kanban dla małego zespołu, zbudowana w **Next.js (App Router)**, **Bootstrap 5 (wyłącznie CSS)** oraz **SQLite (`better-sqlite3`)**.

## Funkcjonalności

- **Tablica Kanban (`/`)** z trzema kolumnami statusu: **Do zrobienia**, **W toku**, **Gotowe** oraz licznikiem zadań w każdej kolumnie.
- **Wyszukiwanie i filtrowanie zadań** po tytule, opisie, osobie przypisanej (`q`) oraz priorytecie (`priority`).
- **Szybka zmiana statusu** przyciskami `←` / `→` na karcie zadania (`PATCH /api/tasks/[id]`) z natychmiastowym odświeżeniem widoku i komunikatem potwierdzenia.
- **Dodawanie zadań (`/zadania/nowe`)** z formularzem i wspólną walidacją po stronie klienta oraz serwera.
- **Szczegóły, edycja i usuwanie (`/zadania/[id]`)** wraz z modalem potwierdzenia usunięcia opartym na stanie Reacta.
- **Stany ładowania, błędów i powodzenia operacji** — czytelne komunikaty w interfejsie podczas pobierania danych, błędów API oraz po zapisaniu, przeniesieniu lub usunięciu zadania.
- **Responsywny układ Bootstrap 5** dopasowany do ekranów komputerów oraz telefonów.
- **Lokalna baza SQLite** tworzona automatycznie w pliku `./data/kanban.db` (konfigurowalnym przez `DATABASE_PATH`).

## Strony aplikacji

Aplikacja korzysta ze wspólnego paska nawigacji (`Navbar.js`), który na mniejszych ekranach zwija się do menu hamburgerowego bez użycia skryptów JS Bootstrapa:

- **`/` — Tablica główna (`src/app/page.js`)**
  Wyświetla trzy kolumny tablicy Kanban (**Do zrobienia**, **W toku**, **Gotowe**), pasek wyszukiwania i filtrowania po priorytecie z przyciskiem czyszczenia filtrów oraz karty zadań (`TaskCard.js`) z przyciskami `←` / `→` do szybkiej zmiany statusu i linkiem do szczegółów.
- **`/zadania/nowe` — Dodawanie nowego zadania (`src/app/zadania/nowe/page.js`)**
  Udostępnia formularz tworzenia zadania (`TaskForm.js`) z walidacją po stronie klienta (czytelne komunikaty przy polach i blokada wysłania niepoprawnych danych) oraz obsługą błędów zwróconych przez serwer. Po zapisaniu przekierowuje na tablicę z komunikatem sukcesu.
- **`/zadania/[id]` — Szczegóły, edycja i usuwanie zadania (`src/app/zadania/[id]/page.js`)**
  Dynamiczna trasa prezentująca pełne dane zadania (`TaskDetailClient.js`), umożliwiająca przełączenie się do formularza edycji (`TaskForm.js`, `PUT /api/tasks/[id]`) oraz usunięcie zadania po potwierdzeniu w oknie modalnym (`ConfirmModal.js`, `DELETE /api/tasks/[id]`). Obsługuje też nieistniejące lub niepoprawne ID czytelnym komunikatem błędu.

## Stos technologiczny

- **Framework aplikacji:** Next.js 16 (App Router, JavaScript, katalog `src/`)
- **Interfejs użytkownika:** React 19 + Bootstrap 5 (wyłącznie plik CSS)
- **Baza danych:** SQLite (`better-sqlite3`, jawne parametryzowane zapytania SQL)
- **Jakość kodu:** ESLint (`eslint-config-next`)

## Struktura projektu

```text
docs/
└── screenshots/                  # Zrzuty ekranu interfejsu aplikacji
src/
├── app/
│   ├── api/tasks/
│   │   ├── route.js              # GET (lista + filtry), POST (tworzenie zadania)
│   │   └── [id]/route.js         # GET, PUT, PATCH (zmiana statusu), DELETE
│   ├── zadania/
│   │   ├── nowe/page.js          # Formularz dodawania nowego zadania
│   │   └── [id]/page.js          # Widok szczegółów, edycji i usuwania zadania
│   ├── globals.css               # Kolory, typografia i style kolumn/kart Kanban
│   ├── layout.js                 # Układ główny z Bootstrap CSS i paskiem nawigacji
│   └── page.js                   # Główna tablica Kanban
├── components/
│   ├── ConfirmModal.js           # Modal potwierdzenia usunięcia (stan Reacta)
│   ├── Navbar.js                 # Responsywny pasek nawigacji (stan Reacta)
│   ├── TaskCard.js               # Karta zadania z przyciskami ← / →
│   ├── TaskDetailClient.js       # Klient widoku szczegółów i edycji
│   └── TaskForm.js               # Współdzielony formularz dodawania i edycji
└── lib/
    ├── db.js                     # Połączenie SQLite i automatyczna inicjalizacja tabeli
    ├── http.js                   # Bezpieczne parsowanie odpowiedzi JSON (obsługa 204)
    ├── taskMeta.js               # Etykiety statusów, priorytetów i kolumn
    └── validation.js             # Wspólna walidacja danych klienta i serwera
```

## Wymagania i uruchomienie

1. Zainstaluj zależności:

   ```bash
   npm install
   ```

2. Opcjonalnie skonfiguruj zmienną środowiskową w pliku `.env` (domyślnie `.env` wskazuje na `./data/kanban.db`, przykładowa konfiguracja znajduje się w `.env.example`):

   ```env
   DATABASE_PATH=./data/kanban.db
   ```

3. Uruchom serwer deweloperski:

   ```bash
   npm run dev
   ```

4. Otwórz aplikację w przeglądarce pod adresem [http://localhost:3000](http://localhost:3000) (działa również lokalnie pod `http://127.0.0.1:3000`).

## Dostępne skrypty

- `npm run dev` — uruchamia aplikację w trybie deweloperskim
- `npm run build` — buduje wersję produkcyjną aplikacji
- `npm run start` — uruchamia zbudowaną aplikację produkcyjną
- `npm run lint` — sprawdza kod za pomocą ESLint

## Dokumentacja API

Wszystkie endpointy działają w formacie JSON pod ścieżką `/api/tasks`.

### Model zadania (`tasks`)

| Pole | Typ | Wymagane | Zasady walidacji |
| --- | --- | --- | --- |
| `id` | `number` | generowane automatycznie | Klucz główny `INTEGER PRIMARY KEY AUTOINCREMENT` |
| `title` | `string` | tak | Po usunięciu spacji brzegowych od 3 do 100 znaków |
| `description` | `string` | nie | Maksymalnie 500 znaków (domyślnie pusty ciąg `""`) |
| `status` | `string` | nie (domyślnie `todo`) | Jedna z wartości: `todo`, `in_progress`, `done` |
| `priority` | `string` | nie (domyślnie `medium`) | Jedna z wartości: `low`, `medium`, `high` |
| `assignee` | `string` | tak | Po usunięciu spacji brzegowych od 2 do 60 znaków |
| `due_date` | `string` | tak | Format `YYYY-MM-DD` oraz poprawna data kalendarzowa |
| `created_at` | `string` | generowane automatycznie | Data utworzenia w formacie ISO 8601 UTC |

### Endpointy

- **`GET /api/tasks`**
  Pobiera listę zadań posortowaną malejąco po `id`. Obsługuje opcjonalne parametry zapytania:
  - `status` (`todo` | `in_progress` | `done`)
  - `priority` (`low` | `medium` | `high`)
  - `q` (wyszukiwanie fragmentu tekstu w polach `title`, `description` oraz `assignee`)
  Zwraca `200 OK` oraz tablicę zadań.

- **`POST /api/tasks`**
  Tworzy nowe zadanie po walidacji danych wejściowych.
  - `201 Created` — zwraca utworzone zadanie.
  - `400 Bad Request` — przy niepoprawnym JSON lub błędach walidacji (`{ error, errors }`).

- **`GET /api/tasks/[id]`**
  Pobiera szczegóły pojedynczego zadania.
  - `200 OK` — obiekt zadania.
  - `400 Bad Request` — nieprawidłowe ID zadania.
  - `404 Not Found` — zadanie o podanym ID nie istnieje.

- **`PUT /api/tasks/[id]`**
  Pełna aktualizacja istniejącego zadania wraz z walidacją wszystkich pól.
  - `200 OK` — zaktualizowany obiekt zadania.
  - `400 Bad Request` / `404 Not Found` — niepoprawne ID, błędy walidacji lub brak zadania.

- **`PATCH /api/tasks/[id]`**
  Szybka zmiana samego pola `status` (np. podczas przenoszenia karty między kolumnami). Przyjmuje `{ "status": "todo" | "in_progress" | "done" }`.
  - `200 OK` — zaktualizowany obiekt zadania.
  - `400 Bad Request` / `404 Not Found` — niepoprawne ID, nieprawidłowy status lub brak zadania.

- **`DELETE /api/tasks/[id]`**
  Usuwa zadanie z bazy danych.
  - `204 No Content` — zadanie usunięte (puste ciało odpowiedzi).
  - `400 Bad Request` / `404 Not Found` — niepoprawne ID lub brak zadania.

## Zrzuty ekranu

### Tablica główna (widok na komputerze)
![Widok tablicy Kanban na komputerze](docs/screenshots/desktop-board.png)

### Formularz dodawania zadania
![Formularz dodawania nowego zadania](docs/screenshots/task-form.png)

### Tablica główna (widok na telefonie)
![Widok tablicy Kanban na telefonie](docs/screenshots/mobile-board.png)
