export const VALID_STATUSES = ['todo', 'in_progress', 'done'];
export const VALID_PRIORITIES = ['low', 'medium', 'high'];

/**
 * Sprawdza wymagane pole tekstowe po usunięciu skrajnych spacji w zadanym przedziale długości.
 */
function validateRequiredText(value, fieldLabel, minLength, maxLength) {
  if (typeof value !== 'string') {
    return { ok: false, error: `Pole „${fieldLabel}” jest wymagane.` };
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { ok: false, error: `Pole „${fieldLabel}” jest wymagane.` };
  }
  if (trimmed.length < minLength) {
    return {
      ok: false,
      error: `Pole „${fieldLabel}” musi zawierać co najmniej ${minLength} znaki.`,
    };
  }
  if (trimmed.length > maxLength) {
    return {
      ok: false,
      error: `Pole „${fieldLabel}” może zawierać maksymalnie ${maxLength} znaków.`,
    };
  }

  return { ok: true, value: trimmed };
}

/**
 * Sprawdza wartość typu wyliczeniowego (status lub priorytet) z opcjonalną wartością domyślną.
 */
function validateEnumField(value, allowedValues, defaultValue, errorMessage) {
  if (value === undefined) {
    return { ok: true, value: defaultValue };
  }
  if (typeof value !== 'string' || !allowedValues.includes(value)) {
    return { ok: false, error: errorMessage };
  }
  return { ok: true, value };
}

/**
 * Weryfikuje poprawność formatu YYYY-MM-DD oraz istnienie daty w kalendarzu (np. odrzuca 2026-02-30).
 */
function validateDueDate(value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return { ok: false, error: 'Termin realizacji (YYYY-MM-DD) jest wymagany.' };
  }

  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return {
      ok: false,
      error: 'Termin realizacji musi mieć format YYYY-MM-DD (np. 2026-12-31).',
    };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return { ok: false, error: 'Podano nieprawidłową datę terminu realizacji.' };
  }

  // Porównujemy składowe daty UTC, aby wykryć automatyczne przesunięcie nieistniejących dni
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const isRealCalendarDate =
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day;

  if (!isRealCalendarDate) {
    return { ok: false, error: 'Podano nieistniejącą datę w kalendarzu.' };
  }

  return { ok: true, value: trimmed };
}

/**
 * Wspólna walidacja pól zadania dla API (serwer) oraz formularza TaskForm (klient).
 * Zwraca obiekt { valid, errors, data }.
 */
export function validateTask(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {
      valid: false,
      errors: { _form: 'Dane zadania muszą być poprawnym obiektem JSON.' },
      data: null,
    };
  }

  const errors = {};

  const titleCheck = validateRequiredText(input.title, 'Tytuł', 3, 100);
  if (!titleCheck.ok) {
    errors.title = titleCheck.error;
  }

  const assigneeCheck = validateRequiredText(input.assignee, 'Osoba przypisana', 2, 60);
  if (!assigneeCheck.ok) {
    errors.assignee = assigneeCheck.error;
  }

  let description = '';
  if (input.description !== undefined) {
    if (typeof input.description !== 'string') {
      errors.description = 'Pole „Opis” musi być tekstem.';
    } else {
      description = input.description.trim();
      if (description.length > 500) {
        errors.description = 'Pole „Opis” może zawierać maksymalnie 500 znaków.';
      }
    }
  }

  const statusCheck = validateEnumField(
    input.status,
    VALID_STATUSES,
    'todo',
    'Nieprawidłowy status. Dozwolone wartości: todo, in_progress, done.'
  );
  if (!statusCheck.ok) {
    errors.status = statusCheck.error;
  }

  const priorityCheck = validateEnumField(
    input.priority,
    VALID_PRIORITIES,
    'medium',
    'Nieprawidłowy priorytet. Dozwolone wartości: low, medium, high.'
  );
  if (!priorityCheck.ok) {
    errors.priority = priorityCheck.error;
  }

  const dueDateCheck = validateDueDate(input.due_date);
  if (!dueDateCheck.ok) {
    errors.due_date = dueDateCheck.error;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, data: null };
  }

  return {
    valid: true,
    errors: {},
    data: {
      title: titleCheck.value,
      description,
      status: statusCheck.value,
      priority: priorityCheck.value,
      assignee: assigneeCheck.value,
      due_date: dueDateCheck.value,
    },
  };
}

/**
 * Waliduje sam status zadania przy szybkim przesuwaniu karty (PATCH /api/tasks/[id]).
 */
export function validateTaskStatus(status) {
  if (typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
    return {
      valid: false,
      error: 'Nieprawidłowy status. Dozwolone wartości: todo, in_progress, done.',
    };
  }
  return { valid: true, value: status };
}

/**
 * Parsuje ID zadania z parametrów trasy. Zwraca dodatnią liczbę całkowitą lub null.
 */
export function parseTaskId(rawId) {
  if (typeof rawId !== 'string' && typeof rawId !== 'number') {
    return null;
  }
  const normalized = String(rawId).trim();
  if (!/^[1-9]\d*$/.test(normalized)) {
    return null;
  }
  const parsed = Number(normalized);
  return Number.isSafeInteger(parsed) ? parsed : null;
}
