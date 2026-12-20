import type {Task, TaskFilter} from './types';

const day = (value: Date) =>
  new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();

export const isToday = (dueAt: string, now: Date) =>
  day(new Date(dueAt)) === day(now);

export const isOverdue = (task: Task, now: Date) =>
  !task.isCompleted && !!task.dueAt && new Date(task.dueAt).getTime() < day(now);

export const isUpcoming = (task: Task, now: Date) =>
  !task.isCompleted && !!task.dueAt && day(new Date(task.dueAt)) > day(now);

export const taskCounts = (tasks: Task[], now = new Date()) => ({
  total: tasks.length,
  active: tasks.filter(t => !t.isCompleted).length,
  completed: tasks.filter(t => t.isCompleted).length,
  overdue: tasks.filter(t => isOverdue(t, now)).length,
  dueToday: tasks.filter(t => !t.isCompleted && !!t.dueAt && isToday(t.dueAt, now)).length,
  upcoming: tasks.filter(t => isUpcoming(t, now)).length,
});

export const filterTasks = (tasks: Task[], filter: TaskFilter, now = new Date()) => {
  const byPosition = [...tasks].sort((a, b) => a.position - b.position);
  switch (filter) {
    case 'active': return byPosition.filter(t => !t.isCompleted);
    case 'completed': return byPosition.filter(t => t.isCompleted);
    case 'overdue': return byPosition.filter(t => isOverdue(t, now));
    case 'today': return byPosition.filter(t => !t.isCompleted && !!t.dueAt && isToday(t.dueAt, now));
    case 'upcoming': return byPosition.filter(t => isUpcoming(t, now));
    default: return byPosition;
  }
};

export const listProgress = (tasks: Task[], listId: string) => {
  const own = tasks.filter(t => t.listId === listId);
  const completed = own.filter(t => t.isCompleted).length;
  return {
    completed,
    open: own.length - completed,
    total: own.length,
    percent: own.length ? Math.round((completed / own.length) * 100) : 0,
  };
};

export const dueLabel = (dueAt: string, now = new Date()) =>
  isToday(dueAt, now)
    ? 'Today'
    : new Intl.DateTimeFormat(undefined, {month: 'short', day: 'numeric'}).format(new Date(dueAt));
