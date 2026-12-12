import TaskDetailClient from '@/components/TaskDetailClient';

export const dynamic = 'force-dynamic';

export default async function TaskDetailPage({ params }) {
  const { id } = await params;
  return <TaskDetailClient key={id} taskId={id} />;
}
