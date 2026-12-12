'use client';

import { useState } from 'react';
import Link from 'next/link';
import { validateTask } from '@/lib/validation';
import { KANBAN_COLUMNS, PRIORITY_OPTIONS } from '@/lib/taskMeta';

const DEFAULT_VALUES = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  assignee: '',
  due_date: '',
};

export default function TaskForm({
  initialValues,
  onSubmit,
  submitLabel = 'Zapisz zadanie',
  cancelHref = '/',
  onCancel,
  isSubmitting = false,
  serverError = '',
  serverFieldErrors = {},
}) {
  const [formValues, setFormValues] = useState(() => ({
    title: initialValues?.title ?? DEFAULT_VALUES.title,
    description: initialValues?.description ?? DEFAULT_VALUES.description,
    status: initialValues?.status ?? DEFAULT_VALUES.status,
    priority: initialValues?.priority ?? DEFAULT_VALUES.priority,
    assignee: initialValues?.assignee ?? DEFAULT_VALUES.assignee,
    due_date: initialValues?.due_date ?? DEFAULT_VALUES.due_date,
  }));

  const [touched, setTouched] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [clearedServerFields, setClearedServerFields] = useState({});

  const validationResult = validateTask(formValues);

  const getFieldError = (fieldName) => {
    const showClientError = hasSubmitted || Boolean(touched[fieldName]);
    if (showClientError && validationResult.errors[fieldName]) {
      return validationResult.errors[fieldName];
    }
    if (!clearedServerFields[fieldName] && serverFieldErrors?.[fieldName]) {
      return serverFieldErrors[fieldName];
    }
    return '';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    setClearedServerFields((prev) => ({ ...prev, [name]: true }));
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  // Zapobiegamy utracie fokusa przy mousedown, aby komunikat błędu z onBlur nie przesunął przycisku przed click
  const preventBlurBeforeClick = (event) => {
    if (event.button === 0) {
      event.preventDefault();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setHasSubmitted(true);

    // Blokujemy wysłanie niepoprawnych danych do API, dopóki walidacja nie przejdzie
    if (!validationResult.valid) {
      return;
    }

    setClearedServerFields({});
    await onSubmit(validationResult.data);
  };

  const titleError = getFieldError('title');
  const descriptionError = getFieldError('description');
  const statusError = getFieldError('status');
  const priorityError = getFieldError('priority');
  const assigneeError = getFieldError('assignee');
  const dueDateError = getFieldError('due_date');
  const formLevelError = serverError || serverFieldErrors?._form || '';

  return (
    <form onSubmit={handleSubmit} noValidate data-testid="task-form">
      {formLevelError ? (
        <div className="alert alert-danger" role="alert" data-testid="form-error">
          {formLevelError}
        </div>
      ) : null}

      <div className="mb-3">
        <label htmlFor="task-title" className="form-label fw-semibold">
          Tytuł <span className="text-danger">*</span>
        </label>
        <input
          id="task-title"
          name="title"
          type="text"
          className={`form-control ${titleError ? 'is-invalid' : ''}`}
          value={formValues.title}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Np. Wdrożyć walidację formularza"
          maxLength={120}
          disabled={isSubmitting}
          data-testid="input-title"
        />
        {titleError ? (
          <div className="invalid-feedback d-block" data-testid="error-title">
            {titleError}
          </div>
        ) : (
          <div className="form-text">Wymagane od 3 do 100 znaków.</div>
        )}
      </div>

      <div className="mb-3">
        <label htmlFor="task-description" className="form-label fw-semibold">
          Opis
        </label>
        <textarea
          id="task-description"
          name="description"
          rows={4}
          className={`form-control ${descriptionError ? 'is-invalid' : ''}`}
          value={formValues.description}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Opcjonalne szczegóły zadania..."
          disabled={isSubmitting}
          data-testid="input-description"
        />
        {descriptionError ? (
          <div className="invalid-feedback d-block" data-testid="error-description">
            {descriptionError}
          </div>
        ) : null}
        <div className="form-text text-end">
          {formValues.description.trim().length}/500 znaków
        </div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-6">
          <label htmlFor="task-status" className="form-label fw-semibold">
            Status
          </label>
          <select
            id="task-status"
            name="status"
            className={`form-select ${statusError ? 'is-invalid' : ''}`}
            value={formValues.status}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isSubmitting}
            data-testid="select-status"
          >
            {KANBAN_COLUMNS.map((col) => (
              <option key={col.key} value={col.key}>
                {col.label}
              </option>
            ))}
          </select>
          {statusError ? (
            <div className="invalid-feedback d-block" data-testid="error-status">
              {statusError}
            </div>
          ) : null}
        </div>

        <div className="col-12 col-md-6">
          <label htmlFor="task-priority" className="form-label fw-semibold">
            Priorytet
          </label>
          <select
            id="task-priority"
            name="priority"
            className={`form-select ${priorityError ? 'is-invalid' : ''}`}
            value={formValues.priority}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isSubmitting}
            data-testid="select-priority"
          >
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {priorityError ? (
            <div className="invalid-feedback d-block" data-testid="error-priority">
              {priorityError}
            </div>
          ) : null}
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6">
          <label htmlFor="task-assignee" className="form-label fw-semibold">
            Osoba przypisana <span className="text-danger">*</span>
          </label>
          <input
            id="task-assignee"
            name="assignee"
            type="text"
            className={`form-control ${assigneeError ? 'is-invalid' : ''}`}
            value={formValues.assignee}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Np. Anna Kowalska"
            maxLength={80}
            disabled={isSubmitting}
            data-testid="input-assignee"
          />
          {assigneeError ? (
            <div className="invalid-feedback d-block" data-testid="error-assignee">
              {assigneeError}
            </div>
          ) : (
            <div className="form-text">Wymagane od 2 do 60 znaków.</div>
          )}
        </div>

        <div className="col-12 col-md-6">
          <label htmlFor="task-due-date" className="form-label fw-semibold">
            Termin realizacji <span className="text-danger">*</span>
          </label>
          <input
            id="task-due-date"
            name="due_date"
            type="date"
            className={`form-control ${dueDateError ? 'is-invalid' : ''}`}
            value={formValues.due_date}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isSubmitting}
            data-testid="input-due-date"
          />
          {dueDateError ? (
            <div className="invalid-feedback d-block" data-testid="error-due-date">
              {dueDateError}
            </div>
          ) : (
            <div className="form-text">Format RRRR-MM-DD.</div>
          )}
        </div>
      </div>

      <div className="d-flex flex-wrap justify-content-end gap-2">
        {onCancel ? (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onMouseDown={preventBlurBeforeClick}
            onClick={onCancel}
            disabled={isSubmitting}
            data-testid="cancel-task-button"
          >
            Anuluj
          </button>
        ) : (
          <Link
            href={cancelHref}
            className="btn btn-outline-secondary"
            onMouseDown={preventBlurBeforeClick}
            data-testid="cancel-task-button"
          >
            Anuluj
          </Link>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          onMouseDown={preventBlurBeforeClick}
          disabled={isSubmitting}
          data-testid="submit-task-button"
        >
          {isSubmitting ? 'Zapisywanie...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
