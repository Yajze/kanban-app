import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { parseTaskId, validateTask, validateTaskStatus } from '@/lib/validation';

// Wyłączamy statyczne cachowanie trasy API przez Next.js
export const dynamic = 'force-dynamic';

/**
 * Odczytuje i waliduje ID z dynamicznych parametrów trasy (Next.js 15+ wymaga await params).
 */
async function resolveTaskId(params) {
  const { id } = await params;
  return parseTaskId(id);
}

/**
 * Bezpiecznie parsuje ciało żądania JSON i zwraca wynik albo odpowiedź 400.
 */
async function parseJsonBody(request) {
  try {
    const body = await request.json();
    return { ok: true, body };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Nieprawidłowy format JSON w treści żądania.' },
        { status: 400 }
      ),
    };
  }
}

function invalidIdResponse() {
  return NextResponse.json({ error: 'Nieprawidłowe ID zadania.' }, { status: 400 });
}

function notFoundResponse() {
  return NextResponse.json({ error: 'Zadanie nie zostało znalezione.' }, { status: 404 });
}

/**
 * GET /api/tasks/[id]
 * Pobiera szczegóły pojedynczego zadania.
 */
export async function GET(_request, { params }) {
  const taskId = await resolveTaskId(params);
  if (!taskId) {
    return invalidIdResponse();
  }

  const db = getDb();
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
  if (!task) {
    return notFoundResponse();
  }

  return NextResponse.json(task, { status: 200 });
}

/**
 * PUT /api/tasks/[id]
 * Pełna aktualizacja istniejącego zadania wraz z walidacją wszystkich pól.
 */
export async function PUT(request, { params }) {
  const taskId = await resolveTaskId(params);
  if (!taskId) {
    return invalidIdResponse();
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) {
    return parsed.response;
  }

  const db = getDb();
  const existingTask = db.prepare('SELECT id FROM tasks WHERE id = ?').get(taskId);
  if (!existingTask) {
    return notFoundResponse();
  }

  const validation = validateTask(parsed.body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        error: 'Nieprawidłowe dane zadania.',
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  const { title, description, status, priority, assignee, due_date } = validation.data;

  db.prepare(`
    UPDATE tasks
    SET title = ?, description = ?, status = ?, priority = ?, assignee = ?, due_date = ?
    WHERE id = ?
  `).run(title, description, status, priority, assignee, due_date, taskId);

  const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
  return NextResponse.json(updatedTask, { status: 200 });
}

/**
 * PATCH /api/tasks/[id]
 * Szybka zmiana samego pola status (np. przy przesuwaniu karty przyciskami ← / →).
 */
export async function PATCH(request, { params }) {
  const taskId = await resolveTaskId(params);
  if (!taskId) {
    return invalidIdResponse();
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) {
    return parsed.response;
  }

  const db = getDb();
  const existingTask = db.prepare('SELECT id FROM tasks WHERE id = ?').get(taskId);
  if (!existingTask) {
    return notFoundResponse();
  }

  const body = parsed.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json(
      { error: 'Dane żądania muszą być obiektem JSON.' },
      { status: 400 }
    );
  }

  const statusCheck = validateTaskStatus(body.status);
  if (!statusCheck.valid) {
    return NextResponse.json(
      {
        error: statusCheck.error,
        errors: { status: statusCheck.error },
      },
      { status: 400 }
    );
  }

  db.prepare('UPDATE tasks SET status = ? WHERE id = ?').run(statusCheck.value, taskId);

  const updatedTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
  return NextResponse.json(updatedTask, { status: 200 });
}

/**
 * DELETE /api/tasks/[id]
 * Usuwa zadanie z bazy i zwraca pustą odpowiedź 204 No Content.
 */
export async function DELETE(_request, { params }) {
  const taskId = await resolveTaskId(params);
  if (!taskId) {
    return invalidIdResponse();
  }

  const db = getDb();
  const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(taskId);
  if (result.changes === 0) {
    return notFoundResponse();
  }

  return new NextResponse(null, { status: 204 });
}
