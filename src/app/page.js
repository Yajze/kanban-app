'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import TaskCard from '@/components/TaskCard';
import { KANBAN_COLUMNS, PRIORITY_OPTIONS, STATUS_LABELS } from '@/lib/taskMeta';
import { safeParseJson } from '@/lib/http';

const QUERY_NOTICE_MESSAGES = {
  created: 'Zadanie zostało utworzone.',
  deleted: 'Zadanie zostało usunięte.',
};

function KanbanBoardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tasks, setTasks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [dismissedQueryNotice, setDismissedQueryNotice] = useState(false);
  const [movingTaskIds, setMovingTaskIds] = useState({});
  const [reloadTick, setReloadTick] = useState(0);

  const noticeParam = searchParams.get('notice');
  const queryNoticeMessage =
    !dismissedQueryNotice && noticeParam ? QUERY_NOTICE_MESSAGES[noticeParam] || '' : '';
  const visibleSuccessMessage = actionSuccess || queryNoticeMessage;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadTasks() {
      try {
        const params = new URLSearchParams();
        const trimmedQuery = searchQuery.trim();
        if (trimmedQuery) {
          params.set('q', trimmedQuery);
        }
        if (priorityFilter) {
          params.set('priority', priorityFilter);
        }

        const queryString = params.toString();
        const url = queryString ? `/api/tasks?${queryString}` : '/api/tasks';

        const response = await fetch(url, {
          cache: 'no-store',
          signal: controller.signal,
        });

        const payload = await safeParseJson(response);
        if (!active) {
          return;
        }

        if (!response.ok || !Array.isArray(payload)) {
          setLoadError(payload?.error || 'Nie udało się pobrać listy zadań.');
          return;
        }

        setLoadError('');
        setTasks(payload);
      } catch {
        if (active && !controller.signal.aborted) {
          setLoadError('Wystąpił błąd połączenia z serwerem podczas ładowania tablicy.');
        }
      } finally {
        if (active) {
          setIsInitialLoading(false);
          setIsRefreshing(false);
        }
      }
    }

    loadTasks();
    return () => {
      active = false;
      controller.abort();
    };
  }, [searchQuery, priorityFilter, reloadTick]);

  const handleMoveTask = async (taskId, newStatus) => {
    setMovingTaskIds((prev) => ({ ...prev, [taskId]: true }));
    setActionError('');
    setActionSuccess('');

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
        cache: 'no-store',
      });

      const payload = await safeParseJson(response);

      if (!response.ok || !payload) {
        setActionError(payload?.error || 'Nie udało się zmienić statusu zadania.');
        return;
      }

      setTasks((prev) => prev.map((item) => (item.id === payload.id ? payload : item)));
      setActionSuccess(
        `Przeniesiono zadanie „${payload.title}” do kolumny „${STATUS_LABELS[payload.status] || payload.status}”.`
      );
    } catch {
      setActionError('Wystąpił błąd połączenia podczas zmiany statusu zadania.');
    } finally {
      setMovingTaskIds((prev) => {
        const next = { ...prev };
        delete next[taskId];
        return next;
      });
    }
  };

  const handleCloseSuccess = () => {
    setActionSuccess('');
    if (noticeParam) {
      setDismissedQueryNotice(true);
      router.replace('/', { scroll: false });
    }
  };

  const hasActiveFilters = searchQuery.trim() !== '' || priorityFilter !== '';

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h2 mb-1">Tablica zadań</h1>
          <p className="text-muted mb-0">
            Zarządzaj zadaniami zespołu w trzech etapach realizacji.
          </p>
        </div>

        <Link
          href="/zadania/nowe"
          className="btn btn-primary"
          data-testid="add-task-link"
        >
          + Dodaj zadanie
        </Link>
      </div>

      {visibleSuccessMessage ? (
        <div
          className="alert alert-success alert-dismissible fade show"
          role="alert"
          data-testid="success-alert"
        >
          <span>{visibleSuccessMessage}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Zamknij powiadomienie"
            onClick={handleCloseSuccess}
            data-testid="close-success-alert"
          />
        </div>
      ) : null}

      {actionError ? (
        <div
          className="alert alert-danger alert-dismissible fade show"
          role="alert"
          data-testid="board-action-error"
        >
          <span>{actionError}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Zamknij komunikat błędu"
            onClick={() => setActionError('')}
            data-testid="close-action-error-alert"
          />
        </div>
      ) : null}

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-6">
              <label htmlFor="board-search" className="form-label fw-semibold">
                Wyszukaj zadanie
              </label>
              <input
                id="board-search"
                type="search"
                className="form-control"
                placeholder="Szukaj po tytule, opisie lub osobie..."
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  if (!isInitialLoading) {
                    setIsRefreshing(true);
                  }
                }}
                data-testid="search-input"
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="board-priority-filter" className="form-label fw-semibold">
                Filtruj priorytet
              </label>
              <select
                id="board-priority-filter"
                className="form-select"
                value={priorityFilter}
                onChange={(event) => {
                  setPriorityFilter(event.target.value);
                  if (!isInitialLoading) {
                    setIsRefreshing(true);
                  }
                }}
                data-testid="priority-filter"
              >
                <option value="">Wszystkie priorytety</option>
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-2 d-grid">
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={!hasActiveFilters}
                onClick={() => {
                  setSearchQuery('');
                  setPriorityFilter('');
                  if (!isInitialLoading) {
                    setIsRefreshing(true);
                  }
                }}
                data-testid="clear-filters-button"
              >
                Wyczyść
              </button>
            </div>
          </div>

          {isRefreshing ? (
            <div className="small text-muted mt-2" data-testid="board-refreshing">
              Odświeżanie listy zadań...
            </div>
          ) : null}
        </div>
      </div>

      {isInitialLoading ? (
        <div
          className="d-flex align-items-center justify-content-center py-5"
          data-testid="board-loading"
        >
          <div className="spinner-border text-primary me-3" role="status" aria-hidden="true" />
          <span>Ładowanie zadań...</span>
        </div>
      ) : loadError ? (
        <div
          className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2"
          role="alert"
          data-testid="board-error"
        >
          <span>{loadError}</span>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => {
              setIsInitialLoading(true);
              setLoadError('');
              setReloadTick((prev) => prev + 1);
            }}
            data-testid="retry-load-button"
          >
            Spróbuj ponownie
          </button>
        </div>
      ) : (
        <div className="row g-3" data-testid="kanban-board">
          {KANBAN_COLUMNS.map((column) => {
            const columnTasks = tasks.filter((task) => task.status === column.key);

            return (
              <div
                key={column.key}
                className="col-12 col-md-4"
                data-testid={`kanban-column-${column.key}`}
              >
                <section className={`kanban-column kanban-column-${column.key} shadow-sm`}>
                  <header className="kanban-column-header d-flex justify-content-between align-items-center">
                    <h2 className="h5 mb-0 fw-semibold">{column.label}</h2>
                    <span
                      className="badge text-bg-light border text-dark"
                      data-testid={`column-count-${column.key}`}
                    >
                      {columnTasks.length}
                    </span>
                  </header>

                  <div className="kanban-column-body">
                    {columnTasks.length === 0 ? (
                      <p
                        className="text-muted text-center small my-4"
                        data-testid={`empty-column-${column.key}`}
                      >
                        {hasActiveFilters
                          ? 'Brak zadań spełniających kryteria.'
                          : 'Brak zadań w tej kolumnie.'}
                      </p>
                    ) : (
                      columnTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onMove={handleMoveTask}
                          isMoving={Boolean(movingTaskIds[task.id])}
                        />
                      ))
                    )}
                  </div>
                </section>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div
          className="d-flex align-items-center justify-content-center py-5"
          data-testid="board-loading"
        >
          <div className="spinner-border text-primary me-3" role="status" aria-hidden="true" />
          <span>Ładowanie tablicy...</span>
        </div>
      }
    >
      <KanbanBoardContent />
    </Suspense>
  );
}
