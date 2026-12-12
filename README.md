# Tablica zadań zespołu (Kanban)

Prosta, czytelna aplikacja webowa typu Kanban dla małego zespołu, zbudowana w **Next.js (App Router)**, **Bootstrap 5 (wyłącznie CSS)** oraz **SQLite (`better-sqlite3`)**, z testami E2E w **Playwright**.

## Funkcjonalności

- **Tablica Kanban (`/`)** z trzema kolumnami statusu: **Do zrobienia**, **W toku**, **Gotowe**.
- **Wyszukiwanie i filtrowanie zadań** po tytule, opisie, osobie przypisanej (`q`) oraz priorytecie (`priority`).
- **Szybka zmiana statusu** przyciskami `←` / `→` na karcie zadania (`PATCH /api/tasks/[id]`).
- **Dodawanie zadań (`/zadania/nowe`)** z formularzem i wspólną walidacją po stronie klienta i serwera.
- **Szczegóły, edycja i usuwanie (`/zadania/[id]`)** wraz z oknem potwierdzenia usunięcia opartym na stanie Reacta.
- **Lokalna baza SQLite** tworzona automatycznie w pliku `./data/kanban.db` (konfigurowalnym przez `DATABASE_PATH`).

## Stos technologiczny

- **Framework aplikacji:** Next.js 16 (App Router, JavaScript, katalog `src/`)
- **Interfejs użytkownika:** React 19 + Bootstrap 5 (wyłącznie plik CSS)
- **Baza danych:** SQLite (`better-sqlite3`, jawne parametryzowane zapytania SQL)
- **Testy E2E:** Playwright

## Struktura projektu

```text
src/
├── app/
│   ├── api/tasks/
│   │   ├── route.js              # GET (lista + filtry), POST (tworzenie zadania)
│   │   └── [id]/route.js         # GET, PUT, PATCH (zmiana statusu), DELETE
│   ├── zadania/
│   │   ├── nowe/page.js          # Formularz dodawania nowego zadania
│   │   └── [id]/page.js          # Widok szczegółów, edycji i usuwania zadania
│   ├── globals.css               # Dodatkowe style tablicy Kanban
│   ├── layout.js                 # Układ główny z Bootstrap CSS i paskiem nawigacji
│   └── page.js                   # Główna tablica Kanban
├── components/
│   ├── ConfirmModal.js           # Modal potwierdzenia usunięcia (bez JS Bootstrapa)
│   ├── Navbar.js                 # Responsywny pasek nawigacji (stan Reacta)
│   ├── TaskCard.js               # Karta zadania z przyciskami ← / →
│   ├── TaskDetailClient.js       # Klient widoku szczegółów i edycji
│   └── TaskForm.js               # Współdzielony formularz dodawania i edycji
└── lib/
    ├── db.js                     # Połączenie SQLite i automatyczna inicjalizacja tabeli
    ├── http.js                   # Bezpieczne parsowanie odpowiedzi JSON (obsługa 204)
    ├── taskMeta.js               # Etykiety statusów, priorytetów i kolumn
    └── validation.js             # Wspólna walidacja danych klienta i serwera
tests/
└── kanban.spec.js                # Testy E2E (Playwright)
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
- `npm run test:e2e` — uruchamia testy E2E w Playwright
