import type { ReadonlyTaskList } from "./types.js";
import {
  getSortedTasks,
  getTasksSortedByPriority,
  initializeTasks,
  searchTasks,
} from "./tasks.js";
import { loadTasks } from "./storage.js";
import { initializeEvents } from "./events.js";
import { renderApp } from "./render.js";

// Cache the controls used to search, filter, and sort tasks.
const searchInput = document.querySelector<HTMLInputElement>("#task-search");
const statusFilter =
  document.querySelector<HTMLSelectElement>("#status-filter");
const priorityFilter =
  document.querySelector<HTMLSelectElement>("#priority-filter");
const sortOrder = document.querySelector<HTMLSelectElement>("#sort-order");

// Map each named sort option to the function that applies it.
const taskSorters: Record<
  string,
  (taskList: ReadonlyTaskList) => ReadonlyTaskList
> = {
  title: getSortedTasks,
  priority: getTasksSortedByPriority,
};

// Read the current controls and return tasks matching their search and filters.
function getVisibleTasks(): ReadonlyTaskList {
  const query = searchInput?.value ?? "";
  const status = statusFilter?.value ?? "all";
  const priority = priorityFilter?.value ?? "all";
  const sort = sortOrder?.value ?? "default";

  let visibleTasks = searchTasks(query);
  if (status !== "all") {
    visibleTasks = visibleTasks.filter((task) => task.status === status);
  }
  if (priority !== "all") {
    visibleTasks = visibleTasks.filter((task) => task.priority === priority);
  }

  const sortTasks = taskSorters[sort];
  return sortTasks ? sortTasks(visibleTasks) : visibleTasks;
}

// Load saved tasks into the task module before setting up the page.
initializeTasks(loadTasks());

// Attach UI event handlers and provide the controls and filtering function they need.
initializeEvents({
  filters: { searchInput, statusFilter, priorityFilter, sortOrder },
  getVisibleTasks,
});

// Render the initial task list and statistics.
renderApp(getVisibleTasks());
