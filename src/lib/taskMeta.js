export const KANBAN_COLUMNS = [
  { key: 'todo', label: 'Do zrobienia' },
  { key: 'in_progress', label: 'W toku' },
  { key: 'done', label: 'Gotowe' },
];

export const STATUS_LABELS = {
  todo: 'Do zrobienia',
  in_progress: 'W toku',
  done: 'Gotowe',
};

export const STATUS_BADGE_CLASSES = {
  todo: 'text-bg-secondary',
  in_progress: 'text-bg-primary',
  done: 'text-bg-success',
};

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Niski' },
  { value: 'medium', label: 'Średni' },
  { value: 'high', label: 'Wysoki' },
];

export const PRIORITY_LABELS = {
  low: 'Niski',
  medium: 'Średni',
  high: 'Wysoki',
};

export const PRIORITY_BADGE_CLASSES = {
  low: 'text-bg-secondary',
  medium: 'text-bg-warning',
  high: 'text-bg-danger',
};

const STATUS_ORDER = ['todo', 'in_progress', 'done'];

/**
 * Zwraca sąsiednie statusy (poprzedni i następny) dla przycisków ← / → na karcie zadania.
 */
export function getAdjacentStatuses(currentStatus) {
  const index = STATUS_ORDER.indexOf(currentStatus);
  if (index === -1) {
    return { prevStatus: null, nextStatus: null };
  }
  return {
    prevStatus: index > 0 ? STATUS_ORDER[index - 1] : null,
    nextStatus: index < STATUS_ORDER.length - 1 ? STATUS_ORDER[index + 1] : null,
  };
}
