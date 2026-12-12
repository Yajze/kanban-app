'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import TaskForm from '@/components/TaskForm';
import ConfirmModal from '@/components/ConfirmModal';
import {
  PRIORITY_BADGE_CLASSES,
  PRIORITY_LABELS,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
} from '@/lib/taskMeta';
import { safeParseJson } from '@/lib/http';

export default function TaskDetailClient({ taskId }) {
  const router = useRouter();
  const [task, setTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveFieldErrors, setSaveFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadTask() {
      try {
        const response = await fetch(`/api/tasks/${encodeURIComponent(taskId)}`, {
          cache: 'no-store',
          signal: controller.signal,
        });

        const payload = await safeParseJson(response);
        if (!active) {
          return;
        }

        if (!response.ok) {
          setLoadError(payload?.error || 'Nie udało się pobrać szczegółów zadania.');
          setTask(null);
          return;
        }

        setLoadError('');
        setTask(payload);
      } catch {
        if (active && !controller.signal.aborted) {
          setLoadError('Wystąpił błąd połączenia podczas pobierania zadania.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadTask();
    return () => {
      active = false;
      controller.abort();
    };
  }, [taskId]);

  const handleUpdate = async (validatedData) => {
    setIsSaving(true);
    setSaveError('');
    setSaveFieldErrors({});
    setSuccessMessage('');

    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validatedData),
        cache: 'no-store',
      });

      const payload = await safeParseJson(response);

      if (!response.ok) {
        setSaveError(payload?.error || 'Nie udało się zapisać zmian zadania.');
        setSaveFieldErrors(payload?.errors || {});
        return;
      }

      setTask(payload);
      setIsEditing(false);
      setSuccessMessage('Zadanie zostało zaktualizowane.');
    } catch {
      setSaveError('Wystąpił błąd połączenia podczas zapisywania zmian.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError('');

    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'DELETE',
        cache: 'no-store',
      });

      // Zgodnie z zasadą obsługi 204 No Content: nie wywołujemy response.json() przy sukcesie
      if (response.status === 204 || response.ok) {
        setIsDeleteModalOpen(false);
        router.push('/?notice=deleted');
        return;
      }

      const payload = await safeParseJson(response);
      setDeleteError(payload?.error || 'Nie udało się usunąć zadania.');
      setIsDeleteModalOpen(false);
    } catch {
      setDeleteError('Wystąpił błąd połączenia podczas usuwania zadania.');
      setIsDeleteModalOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div
        className="d-flex align-items-center justify-content-center py-5"
        data-testid="task-detail-loading"
      >
        <div className="spinner-border text-primary me-3" role="status" aria-hidden="true" />
        <span>Ładowanie szczegółów zadania...</span>
      </div>
    );
  }

  if (loadError || !task) {
    return (
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <div className="alert alert-danger" role="alert" data-testid="task-detail-error">
            <h1 className="h5 alert-heading mb-2">Nie można wyświetlić zadania</h1>
            <p className="mb-3">{loadError || 'Zadanie nie zostało znalezione.'}</p>
            <Link
              href="/"
              className="btn btn-outline-danger btn-sm"
              data-testid="back-to-board-link"
            >
              ← Powrót na tablicę
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formattedCreatedAt = task.created_at
    ? new Date(task.created_at).toLocaleString('pl-PL')
    : '';

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-8">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <Link
            href="/"
            className="btn btn-outline-secondary btn-sm"
            data-testid="back-to-board-link"
          >
            ← Powrót na tablicę
          </Link>

          <div className="d-flex gap-2">
            {!isEditing ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setSaveError('');
                  setSaveFieldErrors({});
                  setSuccessMessage('');
                  setDeleteError('');
                  setIsEditing(true);
                }}
                data-testid="edit-task-button"
              >
                Edytuj zadanie
              </button>
            ) : null}

            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setIsDeleteModalOpen(true)}
              data-testid="delete-task-button"
            >
              Usuń zadanie
            </button>
          </div>
        </div>

        {successMessage ? (
          <div
            className="alert alert-success alert-dismissible fade show"
            role="alert"
            data-testid="task-update-success"
          >
            <span>{successMessage}</span>
            <button
              type="button"
              className="btn-close"
              aria-label="Zamknij powiadomienie"
              onClick={() => setSuccessMessage('')}
              data-testid="close-task-success-alert"
            />
          </div>
        ) : null}

        {deleteError ? (
          <div
            className="alert alert-danger alert-dismissible fade show"
            role="alert"
            data-testid="task-delete-error"
          >
            <span>{deleteError}</span>
            <button
              type="button"
              className="btn-close"
              aria-label="Zamknij komunikat błędu"
              onClick={() => setDeleteError('')}
            />
          </div>
        ) : null}

        {isEditing ? (
          <div className="card shadow-sm" data-testid="task-edit-card">
            <div className="card-header bg-white py-3">
              <h1 className="h4 mb-0">Edycja zadania #{task.id}</h1>
            </div>
            <div className="card-body">
              <TaskForm
                key={`${task.id}-${task.title}-${task.status}-${task.priority}-${task.assignee}-${task.due_date}-${task.description}`}
                initialValues={task}
                onSubmit={handleUpdate}
                onCancel={() => {
                  setSaveError('');
                  setSaveFieldErrors({});
                  setIsEditing(false);
                }}
                submitLabel="Zapisz zmiany"
                isSubmitting={isSaving}
                serverError={saveError}
                serverFieldErrors={saveFieldErrors}
              />
            </div>
          </div>
        ) : (
          <div className="card shadow-sm" data-testid="task-detail-card">
            <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <span className="text-muted small">Zadanie #{task.id}</span>
              <div className="d-flex flex-wrap gap-2">
                <span
                  className={`badge ${STATUS_BADGE_CLASSES[task.status] || 'text-bg-secondary'}`}
                  data-testid="detail-status"
                >
                  {STATUS_LABELS[task.status] || task.status}
                </span>
                <span
                  className={`badge ${PRIORITY_BADGE_CLASSES[task.priority] || 'text-bg-secondary'}`}
                  data-testid="detail-priority"
                >
                  Priorytet: {PRIORITY_LABELS[task.priority] || task.priority}
                </span>
              </div>
            </div>

            <div className="card-body">
              <h1 className="h3 mb-3 text-break" data-testid="detail-title">
                {task.title}
              </h1>

              <div className="mb-4">
                <h2 className="h6 text-uppercase text-muted mb-2">Opis</h2>
                {task.description ? (
                  <p
                    className="mb-0 kanban-detail-description"
                    data-testid="detail-description"
                  >
                    {task.description}
                  </p>
                ) : (
                  <p className="text-muted fst-italic mb-0" data-testid="detail-description">
                    Brak opisu.
                  </p>
                )}
              </div>

              <dl className="row mb-0 border-top pt-3">
                <dt className="col-sm-4 text-muted">Osoba przypisana</dt>
                <dd className="col-sm-8 text-break" data-testid="detail-assignee">
                  {task.assignee}
                </dd>

                <dt className="col-sm-4 text-muted">Termin realizacji</dt>
                <dd className="col-sm-8" data-testid="detail-due-date">
                  {task.due_date}
                </dd>

                <dt className="col-sm-4 text-muted mb-0">Utworzono</dt>
                <dd className="col-sm-8 mb-0" data-testid="detail-created-at">
                  {formattedCreatedAt || task.created_at}
                </dd>
              </dl>
            </div>
          </div>
        )}

        <ConfirmModal
          isOpen={isDeleteModalOpen}
          title="Potwierdź usunięcie zadania"
          message={`Czy na pewno chcesz usunąć zadanie „${task.title}”? Tej operacji nie można cofnąć.`}
          confirmLabel="Usuń"
          cancelLabel="Anuluj"
          isConfirming={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      </div>
    </div>
  );
}
