export type List = {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
};

export type Task = {
  id: string;
  listId: string;
  title: string;
  description: string | null;
  isCompleted: boolean;
  position: number;
  dueAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type WorkspaceData = {lists: List[]; tasks: Task[]};
export type TaskFilter = 'all' | 'active' | 'completed' | 'overdue' | 'today' | 'upcoming';
export type Result<T> = {ok: true; value: T} | {ok: false; error: string};
