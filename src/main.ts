// ========================================
// Types
// ========================================

type Priority = "low" | "medium" | "high";

type TaskStatus = "todo" | "in-progress" | "completed";

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  estimatedMinutes: number;
  spentMinutes: number;
  createdAt: string;
}

// Stores the task ID, delete button and task card while waiting for confirmation.
interface PendingTaskDeletion {
  taskId: string;
  buttonToRestoreFocus: HTMLButtonElement;
  taskCardToRemove: HTMLLIElement;
}

// Query & Filter Functions
// return a read-only view of the task list, ensuring callers cannot mutate the returned array or its items.
type ReadonlyTask = Readonly<Task>;
type ReadonlyTaskList = readonly ReadonlyTask[];

// ========================================
// Data
// ========================================

// CRUD functions and seedTasks() manage the contents of the task array.
const tasks: Task[] = [];

// Store the four example tasks without IDs or dates - seedTasks() adds those at startup.
/* const seedTaskData: readonly Omit<Task, "id" | "createdAt">[] = [
  {
    title: "Learn TypeScript",
    priority: "high",
    status: "completed",
    estimatedMinutes: 60,
    spentMinutes: 70,
    description: "Practice TypeScript fundamentals",
  },
  {
    title: "Practice modern CSS",
    priority: "high",
    status: "in-progress",
    estimatedMinutes: 90,
    spentMinutes: 20,
    description: "Practice Flexbox and Grid",
  },
  {
    title: "Learn Git",
    priority: "low",
    status: "todo",
    estimatedMinutes: 30,
    spentMinutes: 0,
  },
  {
    title: "Update Project",
    priority: "medium",
    status: "todo",
    estimatedMinutes: 120,
    spentMinutes: 0,
    description: "Add recent projects to portfolio",
  },
]; */

let editingTaskId: string | null = null;

// localStorage key for saving tasks.
const STORAGE_KEY = "task-tracker-tasks";

// Lower numbers sort first so high-priority tasks appear before low-priority tasks.
const priorityOrder = {
  high: 0,
  medium: 1,
  low: 2,
} satisfies Record<Priority, number>;

// Match each sort option to its sorting function: title or priority.
const taskSorters: Record<
  string,
  (taskList: ReadonlyTaskList) => ReadonlyTaskList
> = {
  title: getSortedTasks,
  priority: getTasksSortedByPriority,
};

const statusLabels = {
  todo: "To do",
  "in-progress": "In progress",
  completed: "Completed",
} as const;

const priorityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High",
} as const;

// In order to save alot of querySelector calls we store the elements in global variables.
const searchInput = document.querySelector<HTMLInputElement>("#task-search");
const statusFilter =
  document.querySelector<HTMLSelectElement>("#status-filter");
const priorityFilter =
  document.querySelector<HTMLSelectElement>("#priority-filter");
const sortOrder = document.querySelector<HTMLSelectElement>("#sort-order");
const resetButton = document.createElement("button");
const taskListElement = document.querySelector("#task-list");
const taskCountElement = document.querySelector("#task-count");
const emptyState = document.querySelector<HTMLElement>("#empty-state");

const totalTasksElement = document.querySelector("#total-tasks");
const todoTasksElement = document.querySelector("#todo-tasks");
const inProgressTasksElement = document.querySelector("#in-progress-tasks");
const completedTasksElement = document.querySelector("#completed-tasks");
const completionRateElement = document.querySelector("#completion-rate");
const progress = document.querySelector<HTMLProgressElement>(
  "#completion-progress",
);

const newTaskButton =
  document.querySelector<HTMLButtonElement>("#new-task-button");

const taskFormSection =
  document.querySelector<HTMLElement>("#task-form-section");
let dialog: HTMLDialogElement | null = null;

// DIALOG
// Put the task-form-section into a <dialog> element so that it can be opened and closed.
if (taskFormSection) {
  dialog = document.createElement("dialog");
  dialog.id = taskFormSection.id;
  dialog.className = taskFormSection.className;
  dialog.setAttribute(
    "aria-labelledby",
    taskFormSection.getAttribute("aria-labelledby") ?? "form-heading",
  );

  Array.from(taskFormSection.childNodes).forEach((child) => {
    dialog?.append(child);
  });
  taskFormSection.replaceWith(dialog);
}

// FORM CONTROLS
// Save the form controls elements and add a status menu for editing tasks.
// Used by createTaskCard() and updateTask().
const form = document.querySelector<HTMLFormElement>("#task-form");
const titleInput = document.querySelector<HTMLInputElement>("#task-title");
const descriptionInput =
  document.querySelector<HTMLTextAreaElement>("#task-description");
const priorityInput =
  document.querySelector<HTMLSelectElement>("#task-priority");
const estimatedMinutesInput = document.querySelector<HTMLInputElement>(
  "#task-estimated-minutes",
);
estimatedMinutesInput?.classList.add("task-estimated-minutes");
const statusField = document.createElement("div");
statusField.classList.add("field");

const statusLabel = document.createElement("label");
statusLabel.htmlFor = "task-edit-status";
statusLabel.textContent = "Status";

const editStatusSelect = document.createElement("select");
editStatusSelect.id = "task-edit-status";
populateStatusSelect(editStatusSelect);
statusField.append(statusLabel, editStatusSelect);

// Adds the status selector to the same grid as priority and estimated time.
document
  .querySelector("#task-priority")
  ?.closest(".form-grid")
  ?.append(statusField);

const cancelTaskButton = document.querySelector<HTMLButtonElement>(
  "#cancel-task-button",
);
const formHeading = document.querySelector("#form-heading");
const errorElement = document.querySelector("#form-error");
const feedbackElement = document.querySelector("#app-feedback");
const titleCounter = document.querySelector("#title-counter");
const descriptionCounter = document.querySelector("#description-counter");

// DELETE DIALOG
// This variable has to start as null because the Delete button has not been clicked.
let pendingDeletion: PendingTaskDeletion | null = null;

/* HTML <dialog> elements already have an implicit role="dialog", 
and screen readers automatically read the visible heading and text inside them when opened with showModal() */
const deleteDialog = document.createElement("dialog");
deleteDialog.id = "delete-dialog";
deleteDialog.classList.add("form-card");
deleteDialog.setAttribute("aria-labelledby", "delete-dialog-heading");

const deleteHeading = document.createElement("h2");
deleteHeading.id = "delete-dialog-heading";
deleteHeading.textContent = "Delete task?";

const deleteMessage = document.createElement("p");

const deleteUl = document.createElement("ul");
deleteUl.id = "delete-ul";
deleteUl.classList.add("task-list");

const deleteForm = document.createElement("form");
deleteForm.method = "dialog";
deleteForm.classList.add("task-actions");

const cancelDeleteButton = document.createElement("button");
cancelDeleteButton.type = "submit";
cancelDeleteButton.value = "cancel";
cancelDeleteButton.textContent = "Cancel";
cancelDeleteButton.classList.add("button");
cancelDeleteButton.autofocus = true;

const deleteButton = document.createElement("button");
deleteButton.type = "submit";
deleteButton.value = "delete";
deleteButton.textContent = "Delete task";
deleteButton.classList.add("button", "button-danger");

deleteForm.append(cancelDeleteButton, deleteButton);
deleteDialog.append(deleteHeading, deleteMessage, deleteUl, deleteForm);
document.body.append(deleteDialog);

deleteDialog.addEventListener("close", () => {
  const deletion = pendingDeletion;
  pendingDeletion = null;

  // If the user confirmed deletion and there is a PendingTaskDeletion object to be removed
  // then remove the task and the card.
  if (
    deleteDialog.returnValue === "delete" &&
    deletion &&
    removeTask(deletion.taskId)
  ) {
    removeVisibleCard(deletion.taskCardToRemove);
    renderStatistics();
    return;
  }

  // If the Delete button still exists in the DOM, restore focus to it.
  // Otherwise shift focus to the Reset button.
  // If there is an empty state focus goes to the New task button.
  const focusTarget = deletion?.buttonToRestoreFocus.isConnected
    ? deletion.buttonToRestoreFocus
    : getTaskCount() > 0
      ? resetButton
      : newTaskButton;
  focusTarget?.focus();
});

// ========================================
// Application logic
// ========================================

/* Chromium Storage Service (manages Local Storage outside the renderer):
1. Your code serializes data to a JSON string and calls localStorage.setItem("task-tracker-tasks", json).
2. The renderer sends the key/value to the Storage Service, which isolates data by origin.
3. In Chromium's LevelDB backend, the database key is shaped like:
   _ + origin + NUL (\x00) + [encoding byte] + your key
   For example: _http://localhost:5500\x00\x01task-tracker-tasks
4. The database value is [encoding byte] + your JSON string.
   LevelDB persists records in binary database files (.ldb / .log), not .json files.
   When the origin loads, Chromium reads its map into memory so getItem() returns synchronously. */

// LOCAL STORAGE
// Store the current task list in localStorage so it is available after a reload.
function saveTasks(): void {
  try {
    const json = JSON.stringify(tasks);

    localStorage.setItem(STORAGE_KEY, json);
  } catch (error) {
    console.log("Could not save tasks:", error);
  }
}

// LOCAL STORAGE
// Read the saved task list. U an empty list if storage is missing or invalid.
function loadTasks(): Task[] {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);

    if (savedTasks === null) {
      return [];
    }

    const parsedTasks: unknown = JSON.parse(savedTasks);

    if (!Array.isArray(parsedTasks)) {
      throw new Error("Stored tasks must be an array");
    }

    return parsedTasks;
  } catch (error) {
    console.log("Could not load tasks: ", error);
    return [];
  }
}

// SEED DATA
// Add the seed records with generated IDs and creation dates.
function seedTasks(): void {
  tasks.push(
    ...seedTaskData.map((task) => ({
      ...task,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    })),
  );
  console.log("Tasks (Mutable):");
  console.table(tasks);
  console.log("ReadonlyTaskList:");
  console.table(getTasks());
}

// POPULATE STATUS SELECT
// Add each status to the dropdown with its readable label and stored value.
function populateStatusSelect(select: HTMLSelectElement): void {
  const statuses = Object.keys(statusLabels) as TaskStatus[];

  for (const status of statuses) {
    const label = statusLabels[status];
    select.add(new Option(label, status));
  }
}

// VALIDATE TASK
// Return the first validation error, or null when all fields are valid.
function validateTask(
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
function addTask(
  title: string,
  priority: Priority,
  estimatedMinutes: number,
  description?: string,
  status: TaskStatus = "todo",
): ReadonlyTask | undefined {
  const validationError = validateTask(title, estimatedMinutes, description);

  if (validationError !== null) {
    showFormError(validationError);
    return undefined;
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
  saveTasks();
  showFeedback(`Task added: ${task.title}`);

  return task;
}

// Return the tasks array as a read-only list.
function getTasks(): ReadonlyTaskList {
  return tasks;
}

function getTaskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

// UPDATE TASK
// Validate and update an existing task:
// Return undefined if it cannot be updated.
function updateTask(
  id: string,
  title: string,
  priority: Priority,
  estimatedMinutes: number,
  description: string | undefined,
  status: TaskStatus,
): ReadonlyTask | undefined {
  const task = getTaskById(id);

  if (!task) {
    showFormError("Task not found!");
    return undefined;
  }

  const validationError = validateTask(title, estimatedMinutes, description);

  if (validationError !== null) {
    showFormError(validationError);
    return undefined;
  }

  task.title = title.trim();
  task.description = description?.trim() || undefined;
  task.priority = priority;
  task.estimatedMinutes = estimatedMinutes;
  task.status = status;

  saveTasks();
  showFeedback(`Task updated: ${task.title}`);

  return task;
}

function updateTaskStatus(id: string, status: TaskStatus): void {
  const task = getTaskById(id);

  if (!task) {
    showFormError("Task not found!");
    return;
  }

  task.status = status;

  saveTasks();
  showFeedback(`Task status updated: ${task.title} (${status})`);
}

// Time can be added only after a task has started or is completed.
function canAddTime(status: TaskStatus): boolean {
  return status === "in-progress" || status === "completed";
}

// Add positive whole minutes to an existing task that is in progress or completed.
function addSpentTime(id: string, minutes: number): void {
  const task = getTaskById(id);

  if (!task) {
    showFormError("Task not found!");
    return;
  }

  if (!canAddTime(task.status)) {
    showFormError("Cannot add time to this task!");
    return;
  }

  if (!Number.isInteger(minutes) || minutes <= 0) {
    showFormError("Spent time must be a positive whole number.");
    return;
  }

  task.spentMinutes += minutes;

  saveTasks();
  showFeedback(`Added ${minutes} minutes to: ${task.title}`);
}

// Delete a task by its ID.
function removeTask(id: string): boolean {
  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    showFormError("Task not found!");
    return false;
  }

  const removedTask = tasks[index];

  // Remove the task from the array.
  // Next the node will be removed from the DOM in removeVisibleCard().
  tasks.splice(index, 1);

  saveTasks();
  showFeedback(`Task removed: ${removedTask.title}`);

  return true;
}

// Query tasks by their tile.
function searchTasks(query: string): ReadonlyTaskList {
  const searchQuery = query.trim().toLowerCase();

  return tasks.filter((task) => task.title.toLowerCase().includes(searchQuery));
}

// Query tasks after their status.
function getTasksByStatus(status: TaskStatus): ReadonlyTaskList {
  return tasks.filter((task) => task.status === status);
}

// Query tasks that are completed.
function getCompletedTasks(): ReadonlyTaskList {
  return getTasksByStatus("completed");
}

// Query tasks that are not completed.
function getPendingTasks(): ReadonlyTaskList {
  return tasks.filter((task) => task.status !== "completed");
}

// Sort tasks alphabetically by their title.
function getSortedTasks(taskList: ReadonlyTaskList = tasks): ReadonlyTaskList {
  return taskList.toSorted((a, b) => a.title.localeCompare(b.title));
}

// Sort tasks by their priority.
function getTasksSortedByPriority(
  taskList: ReadonlyTaskList = tasks,
): ReadonlyTaskList {
  return taskList.toSorted(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
  );
}

// Get the number of tasks in the read only list.
function getTaskCount(taskList: ReadonlyTaskList = tasks): number {
  return taskList.length;
}

// Used to choose the empty-state message and then focus target when no tasks remain.
function hasNoTasks(): boolean {
  return getTaskCount() === 0;
}

// Convert a priority value into its display label.
function getPriorityLabel(priority: Priority): string {
  return priorityLabels[priority];
}

function getStatusLabel(status: TaskStatus): string {
  return statusLabels[status];
}

function isTaskStatus(value: string): value is TaskStatus {
  return Object.hasOwn(statusLabels, value);
}

// Get tasks matching the current search and filters
function getVisibleTasks(): ReadonlyTaskList {
  const query = searchInput?.value ?? "";
  const status = statusFilter?.value ?? "all";
  const priority = priorityFilter?.value ?? "all";
  const sort = sortOrder?.value ?? "default";

  // Search
  let visibleTasks = searchTasks(query);

  // Filter by status
  if (status !== "all") {
    visibleTasks = visibleTasks.filter((task) => task.status === status);
  }

  // Filter by priority
  if (priority !== "all") {
    visibleTasks = visibleTasks.filter((task) => task.priority === priority);
  }

  // Apply the selected sorter; unknown values leave the list in its current order.
  const sortTasks = taskSorters[sort];
  return sortTasks ? sortTasks(visibleTasks) : visibleTasks;
}

// ========================================
// Rendering
// ========================================

// Displays the form error or clears it when given an empty message.
function showFormError(message: string): void {
  if (errorElement) {
    errorElement.textContent = message;
  }
}

// Show a confirmation message after a task action.
function showFeedback(message: string): void {
  if (feedbackElement) {
    feedbackElement.textContent = message;
  }
}

// Shows each input's current character count in its corresponding counter element.
function updateCharacterCounters(): void {
  if (titleInput && titleCounter) {
    titleCounter.textContent = `${titleInput.value.length} / 80 characters`;
  }

  if (descriptionInput && descriptionCounter) {
    descriptionCounter.textContent = `${descriptionInput.value.length} / 300 characters`;
  }
}

// The form is opened for either creating a new task or editing.
// Task is an optional parameter. If provided, the form is opened for editing.
function openTaskForm(task?: ReadonlyTask): void {
  if (
    !form ||
    !dialog ||
    !formHeading ||
    !titleInput ||
    !descriptionInput ||
    !priorityInput ||
    !estimatedMinutesInput
  ) {
    return;
  }

  form.reset();
  showFormError("");
  showFeedback("");

  if (task) {
    editingTaskId = task.id;

    formHeading.textContent = "Edit task";

    titleInput.value = task.title;
    descriptionInput.value = task.description ?? "";
    priorityInput.value = task.priority;
    estimatedMinutesInput.valueAsNumber = task.estimatedMinutes;
    editStatusSelect.value = task.status;
  } else {
    editingTaskId = null;

    formHeading.textContent = "New task";
    editStatusSelect.value = "todo";
  }

  updateCharacterCounters();
  dialog.showModal();
}

// Clear editingTaskId so the next submit creates a task then close the dialog.
function closeTaskForm(): void {
  if (form && dialog) {
    form.reset();
    showFormError("");
    updateCharacterCounters();
    if (dialog.open) {
      dialog.close();
    }
    editingTaskId = null;
  }
}

function setElementText(element: Element | null, text: string): void {
  if (element) {
    element.textContent = text;
  }
}

// Remove the card (li), update the list summary, and move focus to a nearby control.
function removeVisibleCard(card: HTMLLIElement): void {
  const neighbour = card.nextElementSibling ?? card.previousElementSibling;
  // Remove the card from the DOM.
  card.remove();
  updateTaskListSummary();

  // Focus the neighboring task's status dropdown after removing this card.
  const nextSelect = neighbour?.querySelector("select");

  const fallback = hasNoTasks() ? newTaskButton : resetButton;
  // Use that dropdown when available; otherwise focus the fallback control.
  (nextSelect ?? fallback)?.focus();
}

// Build a list item (TaskCard) showing the task's details and action controls.
function createTaskCard(task: ReadonlyTask): HTMLLIElement {
  const taskCard = document.createElement("li");

  taskCard.classList.add("task-card");
  taskCard.dataset.taskId = task.id;

  // Create task header
  const header = document.createElement("div");
  header.classList.add("task-header");

  const content = document.createElement("div");

  const title = document.createElement("h3");
  title.textContent = task.title;

  const description = document.createElement("p");

  description.classList.add("task-description");

  description.textContent = task.description ?? "No description provided";

  content.append(title, description);
  header.append(content);
  taskCard.append(header);

  // Task metadata
  const meta = document.createElement("div");
  meta.classList.add("task-meta");

  // Priority badge
  const priority = document.createElement("span");

  priority.classList.add("badge", `priority-${task.priority}`);

  priority.textContent = `${getPriorityLabel(task.priority)} priority`;

  // Status badge
  const status = document.createElement("span");

  function renderStatus(): void {
    status.className = `badge status-${task.status}`;
    status.textContent = getStatusLabel(task.status);
  }

  renderStatus();
  meta.append(priority, status);
  taskCard.append(meta);

  const timeContainer = document.createElement("div");
  timeContainer.classList.add("task-time");

  const estimatedTime = document.createElement("span");
  const spentTime = document.createElement("span");
  const remainingTime = document.createElement("span");
  const exceededTime = document.createElement("span");
  exceededTime.classList.add("time-exceeded");

  // A local function to update the time display for this task card.
  function renderTime(): void {
    const difference = task.estimatedMinutes - task.spentMinutes;
    const remainingMinutes = Math.max(0, difference);
    const exceededMinutes = Math.max(0, -difference);

    estimatedTime.textContent = `Estimated: ${task.estimatedMinutes} min`;
    spentTime.textContent = `Spent: ${task.spentMinutes} min`;
    remainingTime.textContent = `Remaining: ${remainingMinutes} min`;
    exceededTime.hidden = exceededMinutes === 0;
    if (exceededMinutes > 0) {
      exceededTime.textContent = `Exceeded: ${exceededMinutes} min`;
    }
  }

  renderTime();

  timeContainer.append(estimatedTime, spentTime, remainingTime, exceededTime);
  taskCard.append(timeContainer);

  //  Date information
  const createdDate = document.createElement("p");
  createdDate.classList.add("task-date");

  const formattedDate = new Date(task.createdAt).toLocaleDateString("sv-SE");

  createdDate.textContent = `Created: ${formattedDate}`;
  taskCard.append(createdDate);

  // Task actions container
  const divTaskActions = document.createElement("div");
  divTaskActions.classList.add("task-actions");

  // Status select
  const statusSelect = document.createElement("select");

  statusSelect.setAttribute("aria-label", `Change status for ${task.title}`);

  populateStatusSelect(statusSelect);

  statusSelect.value = task.status;

  // Handle status changes
  statusSelect.addEventListener("change", () => {
    const newStatus = statusSelect.value;

    if (!isTaskStatus(newStatus)) {
      statusSelect.value = task.status;
      return;
    }

    updateTaskStatus(task.id, newStatus);
    renderTimeButton();
    const filter = statusFilter?.value ?? "all";

    if (filter === "all" || filter === newStatus) {
      renderStatus();
    } else {
      removeVisibleCard(taskCard);
    }

    renderStatistics();
  });

  // Add time button
  const addTimeButton = document.createElement("button");

  addTimeButton.type = "button";
  addTimeButton.textContent = "+15 min";
  addTimeButton.classList.add("button");

  // Enable adding time only for valid statuses.
  function renderTimeButton(): void {
    addTimeButton.disabled = !canAddTime(task.status);
    addTimeButton.title = addTimeButton.disabled
      ? "Set the task to In progress or Completed to add time."
      : "";
  }

  addTimeButton.setAttribute("aria-label", `Add 15 minutes to ${task.title}`);
  renderTimeButton();

  addTimeButton.addEventListener("click", () => {
    addSpentTime(task.id, 15);
    renderTime();
  });

  // Edit button
  const editButton = document.createElement("button");

  editButton.type = "button";
  editButton.textContent = "Edit";
  editButton.classList.add("button");

  editButton.setAttribute("aria-label", `Edit ${task.title}`);

  editButton.addEventListener("click", () => {
    openTaskForm(task);
  });

  // Delete button
  const deleteButton = document.createElement("button");

  deleteButton.type = "button";
  deleteButton.textContent = "Delete";

  deleteButton.classList.add("button", "button-danger");

  deleteButton.setAttribute("aria-label", `Delete ${task.title}`);

  deleteButton.addEventListener("click", () => {
    pendingDeletion = {
      taskId: task.id,
      buttonToRestoreFocus: deleteButton,
      taskCardToRemove: taskCard,
    };
    deleteDialog.returnValue = "";
    deleteMessage.textContent = `Are you sure you want to delete "${task.title}"? This cannot be undone.`;
    const cardCopy = taskCard.cloneNode(true) as HTMLLIElement;
    cardCopy.inert = true;
    cardCopy.setAttribute("aria-hidden", "true");
    deleteUl.replaceChildren(cardCopy);
    deleteDialog.showModal();
  });

  // Append actions
  divTaskActions.append(statusSelect, addTimeButton, editButton, deleteButton);

  taskCard.append(divTaskActions);

  return taskCard;
}

// Update the task count and show the correct empty-state message.
function updateTaskListSummary(): void {
  // Get how many li elements are inside the <ul id="task-list">.
  const taskCount = taskListElement?.childElementCount ?? 0;

  const taskCountText = taskCount === 1 ? "1 task" : `${taskCount} tasks`;

  setElementText(taskCountElement, taskCountText);

  // <p id="empty-state"> is directly inside the <section class="tasks-section">
  // <ul id="task-list"> is its sibling. If the <ul> is empty, show the <p> message.
  if (!emptyState) {
    return;
  }

  // <p> stays hidden if there are tasks in the list.
  emptyState.hidden = taskCount !== 0;

  // Empty state messages
  if (taskCount === 0) {
    // No tasks in the visible list
    if (hasNoTasks()) {
      // No tasks exist at all.
      emptyState.textContent = "No tasks available.";
    } else {
      emptyState.textContent = "No tasks match your search or filters.";
    }
  }
}

// Replace the list with cards for these tasks then update the task count and empty state.
function renderTasks(taskList: ReadonlyTaskList = getVisibleTasks()): void {
  if (!taskListElement) {
    return;
  }

  taskListElement.replaceChildren();
  taskList.forEach((task) => {
    const taskCard = createTaskCard(task);

    taskListElement.append(taskCard);
  });
  updateTaskListSummary();
}

// Calculate task totals and update the statistics display.
function renderStatistics(): void {
  const counts: Record<TaskStatus, number> = {
    todo: 0,
    "in-progress": 0,
    completed: 0,
  };

  for (const task of getTasks()) {
    counts[task.status]++;
  }

  const totalTasks = getTaskCount();
  const completedTasks = counts.completed;

  // Calculate completion rate
  let completionRate = 0;
  if (totalTasks > 0) {
    completionRate = Math.round((completedTasks / totalTasks) * 100);
  }

  // Update statistics
  setElementText(totalTasksElement, String(totalTasks));
  setElementText(todoTasksElement, String(counts.todo));
  setElementText(inProgressTasksElement, String(counts["in-progress"]));
  setElementText(completedTasksElement, String(completedTasks));
  setElementText(completionRateElement, `${completionRate}%`);

  // Update progress bar
  if (progress) {
    progress.value = completionRate;
    progress.textContent = `${completionRate}%`;
  }
}

// Render the current task list and update the overall statistics.
function renderApp(): void {
  renderTasks();
  renderStatistics();
}

// ========================================
// Event handling
// ========================================

// FORM EVENTS
// Register handlers for opening, closing, editing, and submitting the task form.
function initializeFormEvents(): void {
  if (newTaskButton && dialog) {
    newTaskButton.disabled = false;

    newTaskButton.addEventListener("click", () => {
      openTaskForm();
    });
  }

  if (cancelTaskButton) {
    cancelTaskButton.addEventListener("click", closeTaskForm);
  }

  titleInput?.addEventListener("input", updateCharacterCounters);
  descriptionInput?.addEventListener("input", updateCharacterCounters);

  dialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeTaskForm();
  });

  if (
    form &&
    titleInput &&
    descriptionInput &&
    priorityInput &&
    estimatedMinutesInput
  ) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      // Clear previous error message
      showFormError("");
      showFeedback("");

      // Read form values
      const title = titleInput.value.trim();
      const description = descriptionInput.value.trim();
      const priority = priorityInput.value;
      const estimatedMinutes = estimatedMinutesInput.valueAsNumber;
      const status = editStatusSelect.value;

      // Validate priority
      if (priority !== "low" && priority !== "medium" && priority !== "high") {
        showFormError("Invalid priority!");
        return;
      }

      if (!isTaskStatus(status)) {
        showFormError("Invalid status!");
        return;
      }

      // Validate task
      const validationError = validateTask(
        title,
        estimatedMinutes,
        description,
      );

      if (validationError !== null) {
        showFormError(validationError);
        return;
      }

      // Update or create task
      let feedbackMessage = "";

      if (editingTaskId !== null) {
        const updatedTask = updateTask(
          editingTaskId,
          title,
          priority,
          estimatedMinutes,
          description,
          status,
        );

        if (!updatedTask) {
          showFormError("Task not found!");
          return;
        }

        feedbackMessage = `Task "${updatedTask?.title ?? title}" updated successfully!`;
      } else {
        // Create a task
        const newTask = addTask(
          title,
          priority,
          estimatedMinutes,
          description,
          status,
        );

        if (!newTask) {
          showFormError("Could not create task!");
          return;
        }

        feedbackMessage = `Task "${newTask?.title ?? title}" created successfully!`;
      }

      renderApp();
      closeTaskForm();
      showFeedback(feedbackMessage);
    });
  }

  updateCharacterCounters();
}

let eventsInitialized = false;

// Register app event listeners once and ignore repeated initialization calls.
function initializeEvents(): void {
  if (eventsInitialized) {
    return;
  }
  eventsInitialized = true;

  // Change the visible list, not the overall statistics.
  if (searchInput) {
    searchInput.disabled = false;
    searchInput.addEventListener("input", () => renderTasks());
  }

  for (const select of [statusFilter, priorityFilter, sortOrder]) {
    if (select) {
      select.disabled = false;
      select.addEventListener("change", () => renderTasks());
    }
  }

  // Reset filters button
  const toolbar = document.querySelector(".toolbar");

  if (toolbar) {
    resetButton.type = "button";
    resetButton.id = "reset-filters";
    resetButton.textContent = "Reset filters";
    resetButton.classList.add("button");

    // Handle reset filters
    resetButton.addEventListener("click", () => {
      if (searchInput) {
        searchInput.value = "";
      }

      if (statusFilter) {
        statusFilter.value = "all";
      }

      if (priorityFilter) {
        priorityFilter.value = "all";
      }

      if (sortOrder) {
        sortOrder.value = "default";
      }

      renderTasks();
    });

    toolbar.append(resetButton);
  }

  initializeFormEvents();
}

// ========================================
// Application
// ========================================

// seedTasks() - not used we use localStorage to persist tasks across page reloads.
// Its only used for development and testing. 
tasks.push(...loadTasks());
initializeEvents();
renderApp();
