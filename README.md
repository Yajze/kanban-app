# Tablica zadań zespołu (Kanban)

Aplikacja webowa typu Kanban do zarządzania zadaniami w małym zespole, zbudowana w **Next.js (App Router)**, **Bootstrap 5 (wyłącznie CSS)** i **Playwright**, z trwałą lokalną bazą danych **SQLite** obsługiwaną przez wbudowany moduł Node.js **`node:sqlite`** (po migracji z `better-sqlite3`).

## Opis projektu

- **Temat:** Tablica zadań zespołu (Kanban).
- **Rodzaj aplikacji:** Aplikacja webowa (interfejs użytkownika oraz API REST w jednym projekcie Next.js).
- **Dla kogo:** Dla małych zespołów projektowych i grup roboczych potrzebujących prostego narzędzia do planowania pracy, przydzielania zadań oraz śledzenia ich postępu.
- **Rozwiązywany problem:** Uporządkowanie zadań zespołu w jednym miejscu, szybka zmiana etapu realizacji bez przeładowywania strony oraz trwałe przechowywanie danych w lokalnej bazie SQLite.

### Najważniejsze funkcje

- **Tablica Kanban (`/`)** z trzema kolumnami statusu (**Do zrobienia**, **W toku**, **Gotowe**) oraz bieżącym licznikiem zadań w każdej kolumnie.
- **Wyszukiwanie i filtrowanie zadań** po frazie w tytule, opisie i osobie przypisanej (`q`) oraz po priorytecie (`priority`: Niski, Średni, Wysoki), z możliwością wyczyszczenia filtrów.
- **Szybka zmiana statusu** przyciskami `←` / `→` na karcie zadania (`PATCH /api/tasks/[id]`) z natychmiastową aktualizacją widoku i powiadomieniem o przeniesieniu.
- **Dodawanie zadań (`/zadania/nowe`)** z formularzem i wspólną walidacją po stronie klienta oraz serwera.
- **Szczegóły, edycja i usuwanie (`/zadania/[id]`)** na dynamicznej trasie z oknem modalnym potwierdzenia usunięcia opartym na stanie Reacta (`ConfirmModal.js`).
- **Obsługa stanów UI:** komunikaty ładowania (spinner), błędów (alert z przyciskiem ponowienia lub powrotu) oraz powodzenia operacji (tworzenie, edycja, zmiana statusu, usunięcie).
- **Responsywny interfejs (RWD):** czytelny układ na komputerze i telefonie, w tym zwijany pasek nawigacji (`Navbar.js`) obsługiwany przez stan Reacta.
- **Lokalna baza SQLite (`node:sqlite`):** plik bazy (domyślnie `./data/kanban.db`) oraz tabela `tasks` tworzone są automatycznie przy pierwszym zapytaniu, z włączonym trybem `WAL` i limitem oczekiwania `busy_timeout`.

### Strony aplikacji

| Trasa | Plik | Opis |
| --- | --- | --- |
| `/` | `src/app/page.js` | Główna tablica Kanban z 3 kolumnami, wyszukiwarką, filtrem priorytetów, kartami zadań (`TaskCard.js`) oraz komunikatami ładowania, błędów i sukcesu. |
| `/zadania/nowe` | `src/app/zadania/nowe/page.js` | Strona tworzenia nowego zadania ze współdzielonym formularzem `TaskForm.js`, walidacją przy polach, blokadą wysłania niepoprawnych danych i obsługą błędów z API. |
| `/zadania/[id]` | `src/app/zadania/[id]/page.js` | Dynamiczna strona szczegółów zadania (`TaskDetailClient.js`) z podglądem wszystkich pól, przełączanym trybem edycji (`PUT`), usuwaniem przez modal `ConfirmModal.js` (`DELETE`) oraz obsługą błędnego/nieistniejącego ID. |

### Struktura projektu

```text
.
├── .env.example                  # Przykładowa konfiguracja zmiennych środowiskowych
├── .gitignore                    # Wykluczenia Git (m.in. .env, data/*.db, .next, node_modules)
├── docs/
│   └── screenshots/
│       ├── desktop-board.png     # Zrzut ekranu tablicy głównej (widok desktop)
│       └── task-form.png         # Zrzut ekranu formularza dodawania zadania
├── eslint.config.mjs             # Konfiguracja ESLint (eslint-config-next)
├── jsconfig.json                 # Alias ścieżek @/* -> ./src/*
├── next.config.mjs               # Konfiguracja Next.js (m.in. allowedDevOrigins)
├── package.json                  # Zależności projektu i skrypty npm
├── playwright.config.js          # Konfiguracja testów E2E Playwright (Chromium, webServer)
├── src/
│   ├── app/
│   │   ├── api/tasks/
│   │   │   ├── route.js          # GET (lista + filtry q/status/priority), POST (nowe zadanie)
│   │   │   └── [id]/route.js     # GET, PUT, PATCH (zmiana statusu), DELETE
│   │   ├── zadania/
│   │   │   ├── nowe/page.js      # Formularz dodawania nowego zadania
│   │   │   └── [id]/page.js      # Widok szczegółów, edycji i usuwania zadania
│   │   ├── globals.css           # Kolory kolumn, style kart Kanban i opisów
│   │   ├── layout.js             # Układ główny z Bootstrap CSS i paskiem nawigacji
│   │   └── page.js               # Główna tablica Kanban
│   ├── components/
│   │   ├── ConfirmModal.js       # Modal potwierdzenia usunięcia (stan Reacta, bez JS Bootstrapa)
│   │   ├── Navbar.js             # Responsywny pasek nawigacji (stan Reacta)
│   │   ├── TaskCard.js           # Karta zadania z przyciskami ← / → i linkiem do szczegółów
│   │   ├── TaskDetailClient.js   # Klient widoku szczegółów, edycji i usuwania
│   │   └── TaskForm.js           # Współdzielony formularz dodawania i edycji zadania
│   └── lib/
│       ├── db.js                 # Połączenie SQLite (node:sqlite) i inicjalizacja tabeli tasks
│       ├── http.js               # Bezpieczne parsowanie odpowiedzi JSON (obsługa 204 No Content)
│       ├── taskMeta.js           # Etykiety i klasy badge dla statusów, priorytetów i kolumn
│       └── validation.js         # Wspólna walidacja pól zadania, statusu i ID (klient + serwer)
└── tests/
    └── kanban.spec.js            # 6 testów E2E Playwright (w tym scenariusz negatywny)
```

## Wykorzystane frameworki

| Nazwa | Wersja | Kategoria | Rola w projekcie | Wykorzystane elementy frameworka |
| --- | --- | --- | --- | --- |
| **Next.js** | `16.5.1` | A – framework aplikacji | Budowa pełnostackowej aplikacji webowej: strony interfejsu, routing i API REST | App Router (`src/app/`), routing oparty na plikach (`/`, `/zadania/nowe`, trasa dynamiczna `/zadania/[id]`), komponenty serwerowe i klienckie (`'use client'`, `Suspense`), Route Handlers (`/api/tasks`, `/api/tasks/[id]`, `NextResponse`, `dynamic = 'force-dynamic'`), `next/link`, `useRouter`, `useSearchParams`, `usePathname` |
| **Bootstrap** | `5.3.9` | B – framework UI | Warstwa wizualna, układ stron oraz responsywność interfejsu (RWD) | Arkusz `bootstrap/dist/css/bootstrap.min.css` (wyłącznie CSS), siatka 12-kolumnowa (`container`, `row`, `col-12`, `col-md-*`, `col-lg-8`), narzędzia flexbox (`d-flex`, `gap-*`), komponenty: `navbar`, `card`, `badge`, formularze (`form-control`, `form-select`, `is-invalid`, `invalid-feedback`, `form-text`), `btn`, `alert`, `spinner-border`, `modal` oraz własne style kolumn i kart w `src/app/globals.css` |
| **Playwright** (`@playwright/test`) | `1.66.0` | C – framework testowy | Automatyczna weryfikacja działania aplikacji od strony użytkownika (testy E2E) | Konfiguracja `playwright.config.js` z automatycznym `webServer` (`npm run dev`), projekt `chromium`, fixtures `page` i `request`, lokatory `getByTestId` / `getByRole`, asercje `expect`, monitorowanie żądań i odpowiedzi HTTP (`page.on('request')`, `waitForResponse`), sprzątanie danych w `test.afterEach`, reporter `list` i `html` |

### Biblioteki pomocnicze i warstwa danych

- **React (`react` `19.3.1`, `react-dom` `19.3.1`)** — biblioteka UI działająca w ramach frameworka Next.js. Odpowiada za komponenty wielokrotnego użytku, zarządzanie stanem (`useState`, `useEffect`) oraz interakcje takie jak menu mobilne i modal potwierdzenia (zamiast pliku JavaScript Bootstrapa).
- **`node:sqlite` (wbudowany moduł Node.js, klasa `DatabaseSync`)** — natywny moduł standardowej biblioteki Node.js obsługujący bazę SQLite w `src/lib/db.js`. Zastąpił wcześniejszą zależność `better-sqlite3`, dzięki czemu projekt nie wymaga kompilacji natywnych rozszerzeń C++ (`node-gyp`) ani zewnętrznego pakietu bazodanowego w `package.json`.
- **ESLint (`10.17.0`) i `eslint-config-next` (`16.5.1`)** — narzędzia do statycznej analizy jakości kodu.

### Uzasadnienie doboru frameworków i porównanie z alternatywami

- **Next.js (zamiast np. osobnego SPA w React + Express/NestJS lub Nuxt/SvelteKit):** pozwala połączyć interfejs Reacta i serwerowe API REST w jednym spójnym projekcie JavaScript bez utrzymywania dwóch repozytoriów, osobnego serwera czy konfiguracji CORS. Warstwa serwerowa umożliwia bezpośredni dostęp do lokalnej bazy `node:sqlite`.
- **Bootstrap 5 CSS (zamiast np. Tailwind CSS lub Material UI):** dostarcza gotowe, czytelne i spójne komponenty (karty, formularze z klasami walidacji, alerty, pasek nawigacji, modal) oraz prostą siatkę responsywną bez konieczności rozbudowanej konfiguracji stylów czy ciężkiego runtime'u JS.
- **Playwright (zamiast np. Vitest/Jest lub Cypress):** testuje pełny przepływ w prawdziwej przeglądarce Chromium — jednocześnie interfejs Bootstrap/React, komunikację z API Next.js i trwałość zapisu w bazie SQLite po przeładowaniu strony.

## Wymagania

- **Node.js `>= 22.13.0`** (zalecane **`22.13+`**, **`23.4+`** lub **`24+`**) — wymagane ze względu na wbudowany moduł **`node:sqlite`** (`DatabaseSync`) dostępny bez flagi CLI `--experimental-sqlite` (sam Next.js `16.5.1` wymaga `>= 20.9.0`, a ESLint `10` wymaga `^20.19.0 || ^22.13.0 || >=24`; środowisko zweryfikowano m.in. na Node.js `v26.14.0`).
  > **Uwaga:** Na wybranych wersjach Node.js (np. 22.x/23.x) przy pierwszym imporcie `node:sqlite` może pojawić się w konsoli ostrzeżenie `ExperimentalWarning`, które nie wpływa na działanie aplikacji.
- **npm** (dołączony do Node.js) — do instalacji zależności i uruchamiania skryptów.
- **Przeglądarka Chromium dla Playwright** — instalowana poleceniem `npx playwright install chromium` przed pierwszym uruchomieniem testów E2E.

## Instalacja i uruchomienie

### 1. Konfiguracja zmiennych środowiskowych (`.env.example`)

Utwórz lokalny plik `.env` na podstawie szablonu `.env.example` (plik `.env` jest ignorowany przez Git):

```bash
cp .env.example .env
```

Zawartość `.env.example`:

```env
DATABASE_PATH=./data/kanban.db
```

| Zmienna | Wartość domyślna | Opis |
| --- | --- | --- |
| `DATABASE_PATH` | `./data/kanban.db` | Ścieżka do pliku bazy danych SQLite (lub `:memory:` dla bazy w pamięci). Jeśli zmienna nie zostanie ustawiona, `src/lib/db.js` domyślnie używa `./data/kanban.db` i przy pierwszym zapytaniu automatycznie tworzy katalog oraz tabelę `tasks`. |

### 2. Instalacja zależności

```bash
npm install
```

### 3. Uruchomienie w trybie deweloperskim

```bash
npm run dev
```

Aplikacja będzie dostępna pod adresem [http://localhost:3000](http://localhost:3000) (oraz lokalnie pod `http://127.0.0.1:3000`).

### 4. Zbudowanie i uruchomienie wersji produkcyjnej

```bash
npm run build
npm run start
```

Po uruchomieniu `npm run start` produkcyjna wersja aplikacji działa pod adresem [http://localhost:3000](http://localhost:3000).

### Dostępne skrypty

- `npm run dev` — uruchamia serwer deweloperski Next.js
- `npm run build` — buduje produkcyjną wersję aplikacji (`next build`)
- `npm run start` — uruchamia zbudowaną aplikację produkcyjną (`next start`)
- `npm run lint` — sprawdza kod za pomocą ESLint
- `npm run test:e2e` — uruchamia testy automatyczne E2E w Playwright

## Uruchomienie testów

Jednorazowa instalacja przeglądarki Chromium (jeśli nie była wcześniej pobrana):

```bash
npx playwright install chromium
```

Uruchomienie całego zestawu testów E2E:

```bash
npm run test:e2e
```

Konfiguracja w `playwright.config.js` automatycznie uruchamia serwer aplikacji (`npm run dev` na porcie `3000`), wykonuje testy sekwencyjnie w przeglądarce Chromium (`workers: 1`) oraz sprząta utworzone zadania testowe w `test.afterEach` poprzez `DELETE /api/tasks/[id]`.

### Testowane scenariusze (`tests/kanban.spec.js`)

1. **`1. wyświetlenie tablicy i 3 kolumn`** — weryfikuje załadowanie strony `/`, obecność nawigacji (`Tablica`, `Dodaj zadanie`) oraz trzech kolumn statusu (**Do zrobienia**, **W toku**, **Gotowe**) z licznikami.
2. **`2. scenariusz negatywny: walidacja blokuje zapis niepoprawnego formularza i pokazuje błędy`** — przechodzi na `/zadania/nowe`, wpisuje zbyt krótki tytuł (`ab`), zbyt krótką nazwę osoby (`A`) i pozostawia pusty termin realizacji; weryfikuje wyświetlenie komunikatów błędów przy polach oraz brak wysłania żądania `POST /api/tasks`.
3. **`3. dodanie nowego zadania z unikalnym tytułem i weryfikacja na tablicy`** — wypełnia formularz poprawnymi danymi, oczekuje odpowiedzi `201 Created` z `POST /api/tasks`, przekierowania na `/?notice=created`, komunikatu sukcesu i obecności nowej karty w kolumnie **Do zrobienia**.
4. **`4. zmiana statusu zadania przyciskiem → (przeniesienie do „W toku”) i trwałość po odświeżeniu`** — tworzy zadanie przez API, klika `→` na karcie (`PATCH /api/tasks/[id]` zwraca `200 OK`), sprawdza przeniesienie karty do kolumny **W toku**, przeładowuje stronę (`page.reload()`) i potwierdza trwałość zmiany w bazie SQLite.
5. **`5. otwarcie /zadania/[id] i edycja danych zadania`** — otwiera widok szczegółów zadania, przełącza w tryb edycji, zmienia wszystkie pola (`PUT /api/tasks/[id]` zwraca `200 OK`), sprawdza zaktualizowane dane po przeładowaniu strony oraz obecność zadania w nowej kolumnie na tablicy głównej.
6. **`6. usunięcie zadania z potwierdzeniem w modalu i weryfikacja zniknięcia z tablicy`** — otwiera szczegóły zadania, uruchamia modal potwierdzenia usunięcia, potwierdza (`DELETE /api/tasks/[id]` zwraca `204 No Content`), sprawdza przekierowanie na `/?notice=deleted`, komunikat sukcesu i brak karty również po odświeżeniu strony.

## API

Wszystkie endpointy działają w formacie JSON pod ścieżką `/api/tasks`.

### Model danych (`tasks`)

| Pole | Typ SQLite / JSON | Wymagane | Zasady walidacji (`src/lib/validation.js`) |
| --- | --- | --- | --- |
| `id` | `INTEGER` / `number` | generowane automatycznie | Klucz główny `PRIMARY KEY AUTOINCREMENT`; w URL akceptowane dodatnie liczby całkowite |
| `title` | `TEXT` / `string` | tak | Po usunięciu skrajnych spacji od 3 do 100 znaków |
| `description` | `TEXT` / `string` | nie | Maksymalnie 500 znaków po usunięciu skrajnych spacji (domyślnie `""`) |
| `status` | `TEXT` / `string` | nie (domyślnie `todo`) | Jedna z wartości: `todo`, `in_progress`, `done` |
| `priority` | `TEXT` / `string` | nie (domyślnie `medium`) | Jedna z wartości: `low`, `medium`, `high` |
| `assignee` | `TEXT` / `string` | tak | Po usunięciu skrajnych spacji od 2 do 60 znaków |
| `due_date` | `TEXT` / `string` | tak | Format `YYYY-MM-DD` oraz poprawna data kalendarzowa (np. odrzuca `2026-02-30`) |
| `created_at` | `TEXT` / `string` | generowane automatycznie | Data utworzenia w formacie ISO 8601 UTC nadawana przez serwer |

### Lista endpointów

| Metoda | Ścieżka | Opis | Kody odpowiedzi |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | Zwraca listę zadań (`ORDER BY id DESC`). Obsługuje filtry query: `status`, `priority`, `q` (szukanie w `title`, `description`, `assignee`). | `200` |
| `POST` | `/api/tasks` | Tworzy nowe zadanie po walidacji danych po stronie serwera. | `201`, `400` |
| `GET` | `/api/tasks/[id]` | Zwraca szczegóły pojedynczego zadania o podanym `id`. | `200`, `400`, `404` |
| `PUT` | `/api/tasks/[id]` | Pełna aktualizacja istniejącego zadania wraz z walidacją wszystkich pól. | `200`, `400`, `404` |
| `PATCH` | `/api/tasks/[id]` | Częściowa aktualizacja samego pola `status` (`todo`, `in_progress`, `done`). | `200`, `400`, `404` |
| `DELETE` | `/api/tasks/[id]` | Usuwa zadanie z bazy danych. | `204`, `400`, `404` |

### Przykłady żądań i odpowiedzi

#### 1. Pobieranie listy zadań — `GET /api/tasks`

```bash
curl "http://localhost:3000/api/tasks?status=todo&priority=high"
```

Odpowiedź `200 OK`:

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

#### 2. Tworzenie zadania — `POST /api/tasks`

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

Odpowiedź `201 Created`:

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

Przykładowa odpowiedź błędu walidacji (`400 Bad Request`):

```json
{
  "error": "Nieprawidłowe dane zadania.",
  "errors": {
    "title": "Pole „Tytuł” musi zawierać co najmniej 3 znaki."
  }
}
```

#### 3. Szczegóły zadania — `GET /api/tasks/[id]`

```bash
curl http://localhost:3000/api/tasks/1
```

- `200 OK` — obiekt zadania.
- `400 Bad Request` — `{ "error": "Nieprawidłowe ID zadania." }`.
- `404 Not Found` — `{ "error": "Zadanie nie zostało znalezione." }`.

#### 4. Pełna aktualizacja — `PUT /api/tasks/[id]`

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

Odpowiedź `200 OK` zwraca zaktualizowany obiekt zadania (analogicznie `400` przy błędnych danych/ID lub `404` przy braku zadania).

#### 5. Szybka zmiana statusu — `PATCH /api/tasks/[id]`

```bash
curl -X PATCH http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{ "status": "done" }'
```

Odpowiedź `200 OK` zwraca obiekt zadania z nowym statusem (`400` przy niepoprawnym statusie/ID, `404` gdy zadanie nie istnieje).

#### 6. Usuwanie zadania — `DELETE /api/tasks/[id]`

```bash
curl -X DELETE http://localhost:3000/api/tasks/1
```

- `204 No Content` — zadanie usunięte (puste ciało odpowiedzi).
- `400 Bad Request` / `404 Not Found` — nieprawidłowe `id` lub brak zadania.

## Bezpieczeństwo

### Audyt zależności

Wykonano audyt pakietów poleceniem `npm audit` na aktualnym pliku `package-lock.json` (po zastąpieniu pakietu `better-sqlite3` wbudowanym modułem `node:sqlite`):

```text
found 0 vulnerabilities
```

- **Podsumowanie wyniku:** `0` wykrytych podatności (`critical: 0`, `high: 0`, `moderate: 0`, `low: 0`, `info: 0`) wśród 399 sprawdzonych zależności (17 produkcyjnych, 328 deweloperskich, 72 opcjonalnych, 13 peer).
- **Komentarz:** Wszystkie zależności bezpośrednie i przechodnie są wolne od znanych luk bezpieczeństwa zgłoszonych w bazie npm. Dodatkowo migracja z zewnętrznej paczki `better-sqlite3` na wbudowany moduł `node:sqlite` zmniejszyła liczbę zewnętrznych zależności i wyeliminowała binarne dodatki natywne C++.

### Zastosowane zabezpieczenia

- **Ochrona konfiguracji i brak danych poufnych w repozytorium:** plik `.env` oraz lokalne warianty `.env*.local` i pliki bazy danych (`data/*.db`, `data/*.db-wal`, `data/*.db-shm`) są wykluczone w `.gitignore`. W repozytorium znajduje się wyłącznie bezpieczny szablon `.env.example` zawierający nazwę zmiennej (`DATABASE_PATH`) bez haseł, kluczy czy tokenów (brak danych poufnych również w historii commitów).
- **Walidacja danych po stronie serwera (niezależnie od klienta):** moduł `src/lib/validation.js` (`validateTask`, `validateTaskStatus`, `parseTaskId`) waliduje żądania w endpointach `POST`, `PUT`, `PATCH`, `GET` i `DELETE` niezależnie od walidacji formularza w przeglądarce. Niepoprawny JSON, brakujące pola, przekroczenie limitów długości lub nieistniejąca data kalendarzowa są odrzucane z kodem `400 Bad Request`.
- **Ochrona przed SQL Injection:** wszystkie operacje na bazie `node:sqlite` wykorzystują przygotowane, parametryzowane zapytania SQL (`db.prepare(...).all/get/run(...)` z parametrami `?`). Wyszukiwanie tekstowe (`q`) dodatkowo zabezpiecza znaki specjalne wzorca `LIKE` (`\`, `%`, `_`) przez jawne escapowanie i klauzulę `ESCAPE '\'`.
- **Bezpieczna obsługa odpowiedzi HTTP i ochrona przed XSS:** komponenty React domyślnie escapują wyświetlane dane tekstowe, `safeParseJson` (`src/lib/http.js`) bezpiecznie obsługuje puste odpowiedzi (`204 No Content`), a trasy API i szczegółów zadania używają `dynamic = 'force-dynamic'`, zapobiegając zwracaniu nieaktualnych danych z cache.

## Zrzuty ekranu

Poniższe widoki prezentują główne ekrany aplikacji (pliki graficzne znajdują się w katalogu `docs/screenshots/`):

### 1. Tablica główna (widok na komputerze)
Trzy kolumny statusu (**Do zrobienia**, **W toku**, **Gotowe**) z licznikami zadań, pasek wyszukiwania i filtrowania po priorytecie oraz nawigacja do dodania nowego zadania.

![Widok tablicy Kanban na komputerze](docs/screenshots/desktop-board.png)

### 2. Formularz dodawania zadania (`/zadania/nowe`)
Formularz z komponentem `TaskForm.js`, podpowiedziami limitów znaków, wyborem statusu i priorytetu oraz walidacją pól po stronie klienta i serwera.

![Formularz dodawania nowego zadania](docs/screenshots/task-form.png)
