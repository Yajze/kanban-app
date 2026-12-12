import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

const API_ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/tasks',
    description: 'Lista zadań z opcjonalnym filtrowaniem (status, priority, q)',
  },
  {
    method: 'POST',
    path: '/api/tasks',
    description: 'Tworzenie nowego zadania po walidacji danych (201 Created)',
  },
  {
    method: 'GET',
    path: '/api/tasks/[id]',
    description: 'Pobranie szczegółów pojedynczego zadania',
  },
  {
    method: 'PUT',
    path: '/api/tasks/[id]',
    description: 'Pełna aktualizacja istniejącego zadania',
  },
  {
    method: 'PATCH',
    path: '/api/tasks/[id]',
    description: 'Zmiana samego statusu zadania (todo, in_progress, done)',
  },
  {
    method: 'DELETE',
    path: '/api/tasks/[id]',
    description: 'Usunięcie zadania (204 No Content)',
  },
];

export default function HomePage() {
  const db = getDb();
  const tasks = db
    .prepare('SELECT id, title, status, priority, assignee, due_date FROM tasks ORDER BY id DESC')
    .all();

  return (
    <div className="d-flex flex-column gap-4">
      <header className="border-bottom pb-3">
        <h1 className="h2 mb-1">Tablica zadań — Część 1: Aplikacja i API REST</h1>
        <p className="text-muted mb-0">
          Podstawowa aplikacja Next.js (App Router) z lokalną bazą danych SQLite
          (<code>better-sqlite3</code>) oraz punktami końcowymi REST API do obsługi zadań.
        </p>
      </header>

      <section className="card shadow-sm">
        <div className="card-header bg-white d-flex justify-content-between align-items-center">
          <h2 className="h5 mb-0">Dostępne endpointy API REST</h2>
          <a
            href="/api/tasks"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-primary"
          >
            Otwórz GET /api/tasks
          </a>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th>Metoda</th>
                <th>Ścieżka</th>
                <th>Opis</th>
              </tr>
            </thead>
            <tbody>
              {API_ENDPOINTS.map((endpoint) => (
                <tr key={`${endpoint.method}-${endpoint.path}`}>
                  <td>
                    <span className="badge text-bg-dark">{endpoint.method}</span>
                  </td>
                  <td>
                    <code>{endpoint.path}</code>
                  </td>
                  <td>{endpoint.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card shadow-sm">
        <div className="card-header bg-white d-flex justify-content-between align-items-center">
          <h2 className="h5 mb-0">Zadania w bazie SQLite</h2>
          <span className="badge text-bg-secondary">{tasks.length}</span>
        </div>
        <div className="card-body p-0">
          {tasks.length === 0 ? (
            <p className="text-muted p-3 mb-0">
              Brak zadań w bazie danych. Dodaj pierwsze zadanie wysyłając żądanie{' '}
              <code>POST /api/tasks</code>.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Tytuł</th>
                    <th>Status</th>
                    <th>Priorytet</th>
                    <th>Osoba</th>
                    <th>Termin</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td>{task.id}</td>
                      <td>{task.title}</td>
                      <td>
                        <code>{task.status}</code>
                      </td>
                      <td>
                        <code>{task.priority}</code>
                      </td>
                      <td>{task.assignee}</td>
                      <td>{task.due_date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
