// ========================================
// Types
// ========================================

// The three priority levels a task can have.
export type Priority = "low" | "medium" | "high";

// The three workflow states a task can be in.
export type TaskStatus = "todo" | "in-progress" | "completed";

// The data stored for one task.
export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  estimatedMinutes: number;
  spentMinutes: number;
  createdAt: string;
}

// The result of adding, updating, or removing a task:
// the task if it succeeded, or an error message if it failed.
export type TaskResult =
  | { ok: true; task: Task }
  | { ok: false; error: string };

// Stores the task and its UI elements while deletion awaits confirmation.
export interface PendingTaskDeletion {
  taskId: string;
  buttonToRestoreFocus: HTMLButtonElement;
  taskCardToRemove: HTMLLIElement;
}

// A task whose fields cannot be changed through this type.
export type ReadonlyTask = Readonly<Task>;

// A list of read-only tasks that cannot be changed through this type.
export type ReadonlyTaskList = readonly ReadonlyTask[];
