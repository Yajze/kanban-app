'use client';

import Link from 'next/link';
import {
  PRIORITY_BADGE_CLASSES,
  PRIORITY_LABELS,
  STATUS_LABELS,
  getAdjacentStatuses,
} from '@/lib/taskMeta';

export default function TaskCard({ task, onMove, isMoving = false }) {
  const { prevStatus, nextStatus } = getAdjacentStatuses(task.status);
  const priorityLabel = PRIORITY_LABELS[task.priority] || task.priority;
  const priorityBadgeClass = PRIORITY_BADGE_CLASSES[task.priority] || 'text-bg-secondary';

  return (
    <article
      className="card kanban-card shadow-sm mb-3"
      data-testid={`task-card-${task.id}`}
    >
      <div className="card-body">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <span
            className={`badge ${priorityBadgeClass}`}
            data-testid={`task-priority-${task.id}`}
          >
            {priorityLabel}
          </span>
          <span
            className="small text-muted"
            data-testid={`task-due-date-${task.id}`}
          >
            Termin: {task.due_date}
          </span>
        </div>

        <h3 className="h6 card-title mb-2">
          <Link
            href={`/zadania/${task.id}`}
            className="link-dark link-underline-opacity-0 link-underline-opacity-100-hover fw-semibold"
            data-testid={`task-title-${task.id}`}
          >
            {task.title}
          </Link>
        </h3>

        {task.description ? (
          <p
            className="card-text small text-muted kanban-card-description mb-2"
            data-testid={`task-description-${task.id}`}
          >
            {task.description}
          </p>
        ) : null}

        <div
          className="small text-secondary mb-3"
          data-testid={`task-assignee-${task.id}`}
        >
          Osoba: <strong className="text-dark">{task.assignee}</strong>
        </div>

        <div className="d-flex justify-content-between align-items-center gap-2 pt-2 border-top">
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            disabled={!prevStatus || isMoving}
            onClick={() => prevStatus && onMove(task.id, prevStatus)}
            title={
              prevStatus
                ? `Przenieś do: ${STATUS_LABELS[prevStatus]}`
                : 'Zadanie jest w pierwszej kolumnie'
            }
            aria-label={
              prevStatus
                ? `Przenieś zadanie ${task.title} do ${STATUS_LABELS[prevStatus]}`
                : `Brak wcześniejszego statusu dla ${task.title}`
            }
            data-testid={`task-move-left-${task.id}`}
          >
            ←
          </button>

          <Link
            href={`/zadania/${task.id}`}
            className="btn btn-sm btn-outline-primary"
            data-testid={`task-details-link-${task.id}`}
          >
            Szczegóły
          </Link>

          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            disabled={!nextStatus || isMoving}
            onClick={() => nextStatus && onMove(task.id, nextStatus)}
            title={
              nextStatus
                ? `Przenieś do: ${STATUS_LABELS[nextStatus]}`
                : 'Zadanie jest w ostatniej kolumnie'
            }
            aria-label={
              nextStatus
                ? `Przenieś zadanie ${task.title} do ${STATUS_LABELS[nextStatus]}`
                : `Brak kolejnego statusu dla ${task.title}`
            }
            data-testid={`task-move-right-${task.id}`}
          >
            →
          </button>
        </div>
      </div>
    </article>
  );
}
