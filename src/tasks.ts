import type {
  Priority,
  ReadonlyTaskList,
  Task,
  TaskResult,
  TaskStatus,
} from "./types.js";

import { saveTasks } from "./storage.js";



// Private
// All tasks are stored in this array.
// It is private to this module and not exported.
const tasks: Task[] = [];

// Replace the in-memory task list with tasks loaded during startup.
export function initializeTasks(initialTasks: Task[]): void {
  tasks.length = 0;
  tasks.push(...initialTasks);
}

// Lower numbers sort first so high-priority tasks appear before low-priority tasks.
const priorityOrder = {
  high: 0,
  medium: 1,
  low: 2,
} satisfies Record<Priority, number>;

// VALIDATE TASK
// Return the first validation error, or null when all fields are valid.
export function validateTask(
  title: string,
  estimatedMinutes: number,
  description?: string,
): string | null {
  if (title.trim() === "") {
    return "Task title cannot be empty.";
  }

  if (title.trim().length > 80) {
    return "Task title cannot exceed 80 characters.";
  }

  if (description && description.trim().length > 300) {
    return "Description cannot exceed 300 characters.";
  }

  // Number.isInteger is used to prevent decimal values like isFinite() would allow.
  // Also, it prevents NaN and Infinity.
  if (!Number.isInteger(estimatedMinutes) || estimatedMinutes <= 0) {
    return "Estimated time must be a positive whole number.";
  }

  return null;
}

// NEW TASK
// Validate and store a new task; return undefined if validation fails.
export function addTask(
  title: string,
  priority: Priority,
  estimatedMinutes: number,
  description?: string,
  status: TaskStatus = "todo",
): TaskResult {
  const validationError = validateTask(title, estimatedMinutes, description);

  if (validationError !== null) {
    return { ok: false, error: validationError };
  }

  const task: Task = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description?.trim() || undefined,
    priority,
    status,
    estimatedMinutes,
    spentMinutes: 0,
    createdAt: new Date().toISOString(),
  };

  tasks.push(task);
  saveTasks(tasks);

  return { ok: true, task };
}

// Return the tasks array as a read-only list.
export function getTasks(): ReadonlyTaskList {
  return tasks;
}

export function getTaskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

// UPDATE TASK
// Validate and update an existing task:
// Return undefined if it cannot be updated.
export function updateTask(
  id: string,
  title: string,
  priority: Priority,
  estimatedMinutes: number,
  description: string | undefined,
  status: TaskStatus,
): TaskResult {
  const task = getTaskById(id);

  if (!task) {
    return { ok: false, error: "Task not found!" };
  }

  const validationError = validateTask(title, estimatedMinutes, description);

  if (validationError !== null) {
    return { ok: false, error: validationError };
  }

  task.title = title.trim();
  task.description = description?.trim() || undefined;
  task.priority = priority;
  task.estimatedMinutes = estimatedMinutes;
  task.status = status;

  saveTasks(tasks);

  return { ok: true, task };
}

export function updateTaskStatus(id: string, status: TaskStatus): TaskResult {
  const task = getTaskById(id);

  if (!task) {
    return { ok: false, error: "Task not found!" };
  }

  task.status = status;

  saveTasks(tasks);
  return { ok: true, task };
}

// Time can be added only after a task has started or is completed.
export function canAddTime(status: TaskStatus): boolean {
  return status === "in-progress" || status === "completed";
}

// Add positive whole minutes to an existing task that is in progress or completed.
export function addSpentTime(id: string, minutes: number): TaskResult {
  const task = getTaskById(id);

  if (!task) {
    return { ok: false, error: "Task not found!" };
  }

  if (!canAddTime(task.status)) {
    return { ok: false, error: "Cannot add time to this task!" };
  }

  if (!Number.isInteger(minutes) || minutes <= 0) {
    return { ok: false, error: "Spent time must be a positive whole number." };
  }

  task.spentMinutes += minutes;

  saveTasks(tasks);
  return { ok: true, task };
}

// Delete a task by its ID.
export function removeTask(id: string): TaskResult {
  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    return { ok: false, error: "Task not found!" };
  }

  const removedTask = tasks[index];

  // Remove the task from the array.
  // Next the node will be removed from the DOM in removeVisibleCard().
  tasks.splice(index, 1);

  saveTasks(tasks);

  return { ok: true, task: removedTask };
}

// Query tasks by their title.
export function searchTasks(query: string): ReadonlyTaskList {
  const searchQuery = query.trim().toLowerCase();

  return tasks.filter((task) => task.title.toLowerCase().includes(searchQuery));
}

// Query tasks after their status.
export function getTasksByStatus(status: TaskStatus): ReadonlyTaskList {
  return tasks.filter((task) => task.status === status);
}

// Query tasks that are completed.
export function getCompletedTasks(): ReadonlyTaskList {
  return getTasksByStatus("completed");
}

// Query tasks that are not completed.
export function getPendingTasks(): ReadonlyTaskList {
  return tasks.filter((task) => task.status !== "completed");
}

// Sort tasks alphabetically by their title.
export function getSortedTasks(
  taskList: ReadonlyTaskList = tasks,
): ReadonlyTaskList {
  return taskList.toSorted((a, b) => a.title.localeCompare(b.title));
}

// Sort tasks by their priority.
export function getTasksSortedByPriority(
  taskList: ReadonlyTaskList = tasks,
): ReadonlyTaskList {
  return taskList.toSorted(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
  );
}

// Get the number of tasks in the read only list.
export function getTaskCount(taskList: ReadonlyTaskList = tasks): number {
  return taskList.length;
}

// Used to choose the empty-state message and then focus target when no tasks remain.
export function hasNoTasks(): boolean {
  return getTaskCount() === 0;
}

// Check whether a string matches one of the allowed task statuses.
export function isTaskStatus(value: string): value is TaskStatus {
  return (
    value === "todo" ||
    value === "in-progress" ||
    value === "completed"
  );
}
