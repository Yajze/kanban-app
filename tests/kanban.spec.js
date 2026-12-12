import { test, expect } from '@playwright/test';

const createdTaskIds = [];

function makeUniqueTitle(prefix) {
  const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  return `${prefix} ${uniqueSuffix}`;
}

async function createTaskViaApi(request, overrides = {}) {
  const payload = {
    title: makeUniqueTitle('Zadanie testowe'),
    description: 'Opis zadania utworzonego na potrzeby testu E2E.',
    status: 'todo',
    priority: 'medium',
    assignee: 'Anna Kowalska',
    due_date: '2026-12-30',
    ...overrides,
  };

  const response = await request.post('/api/tasks', { data: payload });
  expect(response.status()).toBe(201);
  const created = await response.json();
  createdTaskIds.push(created.id);
  return created;
}

test.afterEach(async ({ request }) => {
  while (createdTaskIds.length > 0) {
    const taskId = createdTaskIds.pop();
    await request.delete(`/api/tasks/${taskId}`);
  }
});

test('1. wyświetlenie tablicy i 3 kolumn', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Tablica zadań' })).toBeVisible();
  await expect(page.getByTestId('nav-board')).toBeVisible();
  await expect(page.getByTestId('nav-new-task')).toBeVisible();
  await expect(page.getByTestId('kanban-board')).toBeVisible();

  const todoColumn = page.getByTestId('kanban-column-todo');
  const inProgressColumn = page.getByTestId('kanban-column-in_progress');
  const doneColumn = page.getByTestId('kanban-column-done');

  await expect(todoColumn).toBeVisible();
  await expect(todoColumn).toContainText('Do zrobienia');
  await expect(page.getByTestId('column-count-todo')).toBeVisible();

  await expect(inProgressColumn).toBeVisible();
  await expect(inProgressColumn).toContainText('W toku');
  await expect(page.getByTestId('column-count-in_progress')).toBeVisible();

  await expect(doneColumn).toBeVisible();
  await expect(doneColumn).toContainText('Gotowe');
  await expect(page.getByTestId('column-count-done')).toBeVisible();
});

test('2. scenariusz negatywny: walidacja blokuje zapis niepoprawnego formularza i pokazuje błędy', async ({
  page,
}) => {
  let postRequestSent = false;
  page.on('request', (req) => {
    if (req.url().includes('/api/tasks') && req.method() === 'POST') {
      postRequestSent = true;
    }
  });

  await page.goto('/zadania/nowe');
  await expect(page.getByTestId('task-form')).toBeVisible();

  await page.getByTestId('input-title').fill('ab');
  await page.getByTestId('input-assignee').fill('A');
  await page.getByTestId('submit-task-button').click();

  await expect(page).toHaveURL(/\/zadania\/nowe$/);
  await expect(page.getByTestId('error-title')).toBeVisible();
  await expect(page.getByTestId('error-title')).toContainText('co najmniej 3 znaki');
  await expect(page.getByTestId('error-assignee')).toBeVisible();
  await expect(page.getByTestId('error-assignee')).toContainText('co najmniej 2 znaki');
  await expect(page.getByTestId('error-due-date')).toBeVisible();
  await expect(page.getByTestId('error-due-date')).toContainText('jest wymagany');

  expect(postRequestSent).toBe(false);
});

test('3. dodanie nowego zadania z unikalnym tytułem i weryfikacja na tablicy', async ({ page }) => {
  const uniqueTitle = makeUniqueTitle('Nowe zadanie E2E');

  await page.goto('/');
  await expect(page.getByTestId('kanban-board')).toBeVisible();

  await page.getByTestId('add-task-link').click();
  await expect(page).toHaveURL(/\/zadania\/nowe$/);

  await page.getByTestId('input-title').fill(uniqueTitle);
  await page.getByTestId('input-description').fill('Opis zadania dodanego przez formularz.');
  await page.getByTestId('select-status').selectOption('todo');
  await page.getByTestId('select-priority').selectOption('high');
  await page.getByTestId('input-assignee').fill('Jan Kowalski');
  await page.getByTestId('input-due-date').fill('2026-12-30');

  const createResponsePromise = page.waitForResponse(
    (res) => res.url().endsWith('/api/tasks') && res.request().method() === 'POST'
  );
  await page.getByTestId('submit-task-button').click();

  const createResponse = await createResponsePromise;
  expect(createResponse.status()).toBe(201);
  const createdTask = await createResponse.json();
  createdTaskIds.push(createdTask.id);

  await expect(page).toHaveURL(/\/\?notice=created$/);
  await expect(page.getByTestId('success-alert')).toContainText('Zadanie zostało utworzone.');

  const todoColumn = page.getByTestId('kanban-column-todo');
  const taskCard = todoColumn.getByTestId(`task-card-${createdTask.id}`);
  await expect(taskCard).toBeVisible();
  await expect(taskCard).toContainText(uniqueTitle);
  await expect(taskCard).toContainText('Jan Kowalski');
  await expect(taskCard).toContainText('Wysoki');
  await expect(taskCard).toContainText('2026-12-30');
});

test('4. zmiana statusu zadania przyciskiem → (przeniesienie do „W toku”) i trwałość po odświeżeniu', async ({
  page,
  request,
}) => {
  const task = await createTaskViaApi(request, {
    title: makeUniqueTitle('Zadanie do przesunięcia'),
    status: 'todo',
  });

  await page.goto('/');
  await expect(page.getByTestId('kanban-board')).toBeVisible();

  const todoColumn = page.getByTestId('kanban-column-todo');
  const inProgressColumn = page.getByTestId('kanban-column-in_progress');

  await expect(todoColumn.getByTestId(`task-card-${task.id}`)).toBeVisible();

  const patchResponsePromise = page.waitForResponse(
    (res) => res.url().endsWith(`/api/tasks/${task.id}`) && res.request().method() === 'PATCH'
  );
  await page.getByTestId(`task-move-right-${task.id}`).click();

  const patchResponse = await patchResponsePromise;
  expect(patchResponse.status()).toBe(200);

  await expect(page.getByTestId('success-alert')).toContainText('W toku');
  await expect(todoColumn.getByTestId(`task-card-${task.id}`)).toHaveCount(0);
  await expect(inProgressColumn.getByTestId(`task-card-${task.id}`)).toBeVisible();

  await page.reload();
  await expect(page.getByTestId('kanban-board')).toBeVisible();
  await expect(inProgressColumn.getByTestId(`task-card-${task.id}`)).toBeVisible();
  await expect(todoColumn.getByTestId(`task-card-${task.id}`)).toHaveCount(0);
});

test('5. otwarcie /zadania/[id] i edycja danych zadania', async ({ page, request }) => {
  const task = await createTaskViaApi(request, {
    title: makeUniqueTitle('Zadanie przed edycją'),
    description: 'Początkowy opis zadania.',
    status: 'todo',
    priority: 'low',
    assignee: 'Anna Nowak',
    due_date: '2026-12-20',
  });

  const updatedTitle = makeUniqueTitle('Zadanie po edycji');

  await page.goto(`/zadania/${task.id}`);
  await expect(page.getByTestId('task-detail-card')).toBeVisible();
  await expect(page.getByTestId('detail-title')).toHaveText(task.title);

  await page.getByTestId('edit-task-button').click();
  await expect(page.getByTestId('task-edit-card')).toBeVisible();

  await page.getByTestId('input-title').fill(updatedTitle);
  await page.getByTestId('input-description').fill('Zaktualizowany opis w teście E2E.');
  await page.getByTestId('select-status').selectOption('done');
  await page.getByTestId('select-priority').selectOption('high');
  await page.getByTestId('input-assignee').fill('Piotr Zieliński');
  await page.getByTestId('input-due-date').fill('2027-01-15');

  const putResponsePromise = page.waitForResponse(
    (res) => res.url().endsWith(`/api/tasks/${task.id}`) && res.request().method() === 'PUT'
  );
  await page.getByTestId('submit-task-button').click();

  const putResponse = await putResponsePromise;
  expect(putResponse.status()).toBe(200);

  await expect(page.getByTestId('task-update-success')).toContainText(
    'Zadanie zostało zaktualizowane.'
  );
  await expect(page.getByTestId('task-detail-card')).toBeVisible();
  await expect(page.getByTestId('detail-title')).toHaveText(updatedTitle);
  await expect(page.getByTestId('detail-description')).toHaveText(
    'Zaktualizowany opis w teście E2E.'
  );
  await expect(page.getByTestId('detail-status')).toHaveText('Gotowe');
  await expect(page.getByTestId('detail-priority')).toContainText('Wysoki');
  await expect(page.getByTestId('detail-assignee')).toHaveText('Piotr Zieliński');
  await expect(page.getByTestId('detail-due-date')).toHaveText('2027-01-15');

  await page.reload();
  await expect(page.getByTestId('detail-title')).toHaveText(updatedTitle);
  await expect(page.getByTestId('detail-status')).toHaveText('Gotowe');

  await page.getByTestId('back-to-board-link').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByTestId('kanban-column-done').getByTestId(`task-card-${task.id}`)
  ).toContainText(updatedTitle);
});

test('6. usunięcie zadania z potwierdzeniem w modalu i weryfikacja zniknięcia z tablicy', async ({
  page,
  request,
}) => {
  const task = await createTaskViaApi(request, {
    title: makeUniqueTitle('Zadanie do usunięcia'),
    status: 'in_progress',
  });

  await page.goto('/');
  await expect(page.getByTestId('kanban-board')).toBeVisible();
  await expect(page.getByTestId(`task-card-${task.id}`)).toBeVisible();

  await page.getByTestId(`task-details-link-${task.id}`).click();
  await expect(page).toHaveURL(new RegExp(`/zadania/${task.id}$`));
  await expect(page.getByTestId('task-detail-card')).toBeVisible();

  await page.getByTestId('delete-task-button').click();
  await expect(page.getByTestId('confirm-modal')).toBeVisible();
  await expect(page.getByTestId('confirm-modal-message')).toContainText(task.title);

  const deleteResponsePromise = page.waitForResponse(
    (res) => res.url().endsWith(`/api/tasks/${task.id}`) && res.request().method() === 'DELETE'
  );
  await page.getByTestId('confirm-modal-confirm').click();

  const deleteResponse = await deleteResponsePromise;
  expect(deleteResponse.status()).toBe(204);

  await expect(page).toHaveURL(/\/\?notice=deleted$/);
  await expect(page.getByTestId('success-alert')).toContainText('Zadanie zostało usunięte.');
  await expect(page.getByTestId(`task-card-${task.id}`)).toHaveCount(0);

  await page.reload();
  await expect(page.getByTestId('kanban-board')).toBeVisible();
  await expect(page.getByTestId(`task-card-${task.id}`)).toHaveCount(0);
});
