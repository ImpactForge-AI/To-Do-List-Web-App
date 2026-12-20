import {describe, expect, it} from 'vitest';
import {filterTasks, listProgress, taskCounts} from './selectors';
import type {Task} from './types';

const at = (day: string) => `${day}T09:00:00.000Z`;
const now = new Date('2026-12-11T12:00:00.000Z');

const task = (id: string, overrides: Partial<Task> = {}): Task => ({
  id,
  listId: 'l1',
  title: id,
  description: null,
  isCompleted: false,
  position: 1,
  dueAt: null,
  completedAt: null,
  createdAt: at('2026-12-01'),
  updatedAt: at('2026-12-01'),
  ...overrides,
});

const tasks = [
  task('open'),
  task('done', {isCompleted: true, completedAt: at('2026-12-10')}),
  task('today', {dueAt: at('2026-12-11')}),
  task('late', {dueAt: at('2026-12-10')}),
  task('soon', {dueAt: at('2026-12-13')}),
];

describe('task counts', () => {
  it('derives every count from the task records', () => {
    expect(taskCounts(tasks, now)).toEqual({
      total: 5,
      active: 4,
      completed: 1,
      overdue: 1,
      dueToday: 1,
      upcoming: 1,
    });
  });

  it('does not treat completed tasks as overdue', () => {
    expect(
      taskCounts([task('done', {isCompleted: true, dueAt: at('2026-12-01')})], now).overdue,
    ).toBe(0);
  });
});

describe('list progress', () => {
  it('counts open and completed tasks for one list, including the zero state', () => {
    expect(listProgress(tasks, 'l1')).toEqual({completed: 1, open: 4, total: 5, percent: 20});
    expect(listProgress([], 'l1')).toEqual({completed: 0, open: 0, total: 0, percent: 0});
  });
});

describe('task filtering', () => {
  it('filters by each available view', () => {
    expect(filterTasks(tasks, 'all', now)).toHaveLength(5);
    expect(filterTasks(tasks, 'active', now).map(t => t.id)).toEqual(['open', 'today', 'late', 'soon']);
    expect(filterTasks(tasks, 'completed', now).map(t => t.id)).toEqual(['done']);
    expect(filterTasks(tasks, 'overdue', now).map(t => t.id)).toEqual(['late']);
    expect(filterTasks(tasks, 'today', now).map(t => t.id)).toEqual(['today']);
    expect(filterTasks(tasks, 'upcoming', now).map(t => t.id)).toEqual(['soon']);
  });
});
