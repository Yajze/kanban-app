import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { validateTask } from '@/lib/validation';

// Wyłączamy statyczne cachowanie trasy API przez Next.js
export const dynamic = 'force-dynamic';

/**
 * GET /api/tasks
 * Zwraca listę zadań z opcjonalnym filtrowaniem po statusie, priorytecie i wyszukiwanej frazie (q).
 */
export async function GET(request) {
  const { searchParams } = request.nextUrl;
  const status = searchParams.get('status')?.trim() || '';
  const priority = searchParams.get('priority')?.trim() || '';
  const query = searchParams.get('q')?.trim() || '';

  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  if (priority) {
    conditions.push('priority = ?');
    params.push(priority);
  }

  if (query) {
    // Zabezpieczamy znaki specjalne wzorca LIKE, aby nie zmieniały logiki wyszukiwania
    const escapedQuery = query.replace(/[\\%_]/g, '\\$&');
    const pattern = `%${escapedQuery}%`;
    conditions.push(
      "(title LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' OR assignee LIKE ? ESCAPE '\\')"
    );
    params.push(pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM tasks ${whereClause} ORDER BY id DESC`;

  const db = getDb();
  const tasks = db.prepare(sql).all(...params);

  return NextResponse.json(tasks, { status: 200 });
}

/**
 * POST /api/tasks
 * Tworzy nowe zadanie po walidacji serwerowej i zwraca je ze statusem 201.
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Nieprawidłowy format JSON w treści żądania.' },
      { status: 400 }
    );
  }

  const validation = validateTask(body);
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
  const createdAt = new Date().toISOString();

  const db = getDb();
  const insertStmt = db.prepare(`
    INSERT INTO tasks (title, description, status, priority, assignee, due_date, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const result = insertStmt.run(title, description, status, priority, assignee, due_date, createdAt);

  const createdTask = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
  return NextResponse.json(createdTask, { status: 201 });
}
