'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import TaskForm from '@/components/TaskForm';
import { safeParseJson } from '@/lib/http';

export default function NewTaskPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  const handleCreateTask = async (validatedData) => {
    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors({});

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validatedData),
        cache: 'no-store',
      });

      const payload = await safeParseJson(response);

      if (!response.ok) {
        setServerError(payload?.error || 'Nie udało się utworzyć zadania.');
        setServerFieldErrors(payload?.errors || {});
        return;
      }

      router.push('/?notice=created');
    } catch {
      setServerError('Wystąpił błąd połączenia podczas zapisywania zadania.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-8">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <Link
            href="/"
            className="btn btn-outline-secondary btn-sm"
            data-testid="back-to-board-link"
          >
            ← Powrót na tablicę
          </Link>
        </div>

        <div className="card shadow-sm">
          <div className="card-header bg-white py-3">
            <h1 className="h4 mb-0">Dodaj nowe zadanie</h1>
          </div>
          <div className="card-body">
            <TaskForm
              onSubmit={handleCreateTask}
              submitLabel="Dodaj zadanie"
              cancelHref="/"
              isSubmitting={isSubmitting}
              serverError={serverError}
              serverFieldErrors={serverFieldErrors}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
