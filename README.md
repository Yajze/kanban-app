# Tablica zadań (Kanban) — Część 1: Aplikacja i API REST

Podstawowa wersja aplikacji webowej do zarządzania zadaniami zespołu, zbudowana w **Next.js (App Router)** z wykorzystaniem lokalnej bazy danych **SQLite (`better-sqlite3`)** oraz **Bootstrap 5 (CSS)**.

W ramach Części 1 projekt udostępnia:
- skonfigurowaną aplikację Next.js wraz z prostą stroną startową (`/`),
- warstwę bazy danych SQLite z automatyczną inicjalizacją tabeli `tasks`,
- wspólną logikę walidacji pól zadania,
- kompletne API REST (`/api/tasks` oraz `/api/tasks/[id]`) obsługujące operacje CRUD.

## Stos technologiczny

- **Framework:** Next.js 16 (App Router, JavaScript, katalog `src/`)
- **Warstwa startowa UI:** React 19 + Bootstrap 5 (CSS)
- **Baza danych:** SQLite (`better-sqlite3`, parametryzowane zapytania SQL)
- **Linter:** ESLint (`eslint-config-next`)

## Wymagania i uruchomienie

1. Skopiuj przykładowy plik konfiguracyjny zmiennych środowiskowych:

   ```bash
   cp .env.example .env
   ```

   Domyślna zawartość `.env.example`:

   ```env
   DATABASE_PATH=./data/kanban.db
   ```

2. Zainstaluj zależności:

   ```bash
   npm install
   ```

3. Uruchom serwer deweloperski:

   ```bash
   npm run dev
   ```

4. Otwórz aplikację w przeglądarce pod adresem [http://localhost:3000](http://localhost:3000) lub wywołaj API pod `http://localhost:3000/api/tasks`.

## Dostępne skrypty

- `npm run dev` — uruchamia aplikację w trybie deweloperskim
- `npm run build` — buduje wersję produkcyjną aplikacji
- `npm run start` — uruchamia zbudowaną aplikację produkcyjną
- `npm run lint` — sprawdza kod za pomocą ESLint

## Struktura projektu

```text
src/
├── app/
│   ├── api/tasks/
│   │   ├── route.js              # GET (lista + filtry), POST (tworzenie zadania)
│   │   └── [id]/route.js         # GET, PUT, PATCH (zmiana statusu), DELETE
│   ├── favicon.ico
│   ├── globals.css               # Podstawowe style aplikacji
│   ├── layout.js                 # Układ główny z Bootstrap CSS
│   └── page.js                   # Prosta strona startowa (podgląd API i zadań z bazy)
└── lib/
    ├── db.js                     # Połączenie SQLite i automatyczna inicjalizacja tabeli
    ├── http.js                   # Bezpieczne parsowanie odpowiedzi JSON (obsługa 204)
    └── validation.js             # Walidacja danych zadania, statusu oraz ID
```

## Model danych i walidacja

Tabela `tasks` w bazie SQLite zawiera pola:
- `id` — klucz główny (`INTEGER PRIMARY KEY AUTOINCREMENT`)
- `title` — tytuł zadania (`TEXT`, wymagany, 3–100 znaków)
- `description` — opis zadania (`TEXT`, opcjonalny, domyślnie `""`, maks. 500 znaków)
- `status` — status (`todo` | `in_progress` | `done`, domyślnie `todo`)
- `priority` — priorytet (`low` | `medium` | `high`, domyślnie `medium`)
- `assignee` — osoba przypisana (`TEXT`, wymagana, 2–60 znaków)
- `due_date` — termin realizacji (`TEXT`, wymagany, format `YYYY-MM-DD`, poprawna data kalendarzowa)
- `created_at` — data utworzenia w formacie ISO 8601 (nadawana automatycznie)

## Dokumentacja API REST

### 1. Lista zadań — `GET /api/tasks`

Zwraca listę zadań posortowaną malejąco po `id`. Obsługuje opcjonalne parametry zapytania:
- `status` — filtrowanie po statusie (`todo`, `in_progress`, `done`)
- `priority` — filtrowanie po priorytecie (`low`, `medium`, `high`)
- `q` — wyszukiwanie frazy w polach `title`, `description` i `assignee`

**Przykładowe żądanie:**

```bash
curl "http://localhost:3000/api/tasks?status=todo&priority=high"
```

**Przykładowa odpowiedź (`200 OK`):**

```json
[
  {
    "id": 1,
    "title": "Skonfigurować API REST",
    "description": "Endpointy CRUD dla zadań w Next.js",
    "status": "todo",
    "priority": "high",
    "assignee": "Jan Kowalski",
    "due_date": "2026-12-30",
    "created_at": "2026-12-12T18:00:00.000Z"
  }
]
```

---

### 2. Tworzenie zadania — `POST /api/tasks`

Tworzy nowe zadanie po walidacji danych po stronie serwera.

**Przykładowe żądanie:**

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Skonfigurować API REST",
    "description": "Endpointy CRUD dla zadań w Next.js",
    "status": "todo",
    "priority": "high",
    "assignee": "Jan Kowalski",
    "due_date": "2026-12-30"
  }'
```

**Przykładowa odpowiedź (`201 Created`):**

```json
{
  "id": 1,
  "title": "Skonfigurować API REST",
  "description": "Endpointy CRUD dla zadań w Next.js",
  "status": "todo",
  "priority": "high",
  "assignee": "Jan Kowalski",
  "due_date": "2026-12-30",
  "created_at": "2026-12-12T18:00:00.000Z"
}
```

**Błąd walidacji (`400 Bad Request`):**

```json
{
  "error": "Nieprawidłowe dane zadania.",
  "errors": {
    "title": "Pole „Tytuł” musi zawierać co najmniej 3 znaki."
  }
}
```

---

### 3. Szczegóły zadania — `GET /api/tasks/[id]`

Zwraca pojedyncze zadanie o wskazanym `id`.

**Przykładowe żądanie:**

```bash
curl http://localhost:3000/api/tasks/1
```

**Odpowiedzi:**
- `200 OK` — obiekt zadania,
- `400 Bad Request` — `{ "error": "Nieprawidłowe ID zadania." }`,
- `404 Not Found` — `{ "error": "Zadanie nie zostało znalezione." }`.

---

### 4. Pełna aktualizacja zadania — `PUT /api/tasks/[id]`

Aktualizuje wszystkie edytowalne pola istniejącego zadania po pełnej walidacji.

**Przykładowe żądanie:**

```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Skonfigurować i przetestować API REST",
    "description": "Zaktualizowany opis zadania",
    "status": "in_progress",
    "priority": "medium",
    "assignee": "Anna Nowak",
    "due_date": "2026-12-31"
  }'
```

**Przykładowa odpowiedź (`200 OK`):**

```json
{
  "id": 1,
  "title": "Skonfigurować i przetestować API REST",
  "description": "Zaktualizowany opis zadania",
  "status": "in_progress",
  "priority": "medium",
  "assignee": "Anna Nowak",
  "due_date": "2026-12-31",
  "created_at": "2026-12-12T18:00:00.000Z"
}
```

---

### 5. Zmiana statusu zadania — `PATCH /api/tasks/[id]`

Aktualizuje wyłącznie pole `status` (`todo`, `in_progress` lub `done`).

**Przykładowe żądanie:**

```bash
curl -X PATCH http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{ "status": "done" }'
```

**Przykładowa odpowiedź (`200 OK`):**

```json
{
  "id": 1,
  "title": "Skonfigurować i przetestować API REST",
  "description": "Zaktualizowany opis zadania",
  "status": "done",
  "priority": "medium",
  "assignee": "Anna Nowak",
  "due_date": "2026-12-31",
  "created_at": "2026-12-12T18:00:00.000Z"
}
```

---

### 6. Usuwanie zadania — `DELETE /api/tasks/[id]`

Usuwa zadanie z bazy danych.

**Przykładowe żądanie:**

```bash
curl -X DELETE http://localhost:3000/api/tasks/1
```

**Odpowiedzi:**
- `204 No Content` — zadanie zostało usunięte (puste ciało odpowiedzi),
- `400 Bad Request` — nieprawidłowe `id`,
- `404 Not Found` — zadanie o podanym `id` nie istnieje.
