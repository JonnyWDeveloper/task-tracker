// Task Tracker · Dag 9
// Tasks are identified by ID. Each task object keeps its own reusable card.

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

type SampleTask = Omit<Task, "id" | "createdAt">;
type ReadonlyTask = Readonly<Task>;
type ReadonlyTaskList = readonly ReadonlyTask[];

interface TaskCard {
  element: HTMLLIElement;
  editButton: HTMLButtonElement;
  renderDetails: () => void;
}

type FieldError = {
  field: "title" | "description" | "minutes";
  message: string;
};

// ========================================
// Data
// ========================================
const tasks: Task[] = [];
const titleLimit = 80;
const descriptionLimit = 300;

const sampleTasks: readonly SampleTask[] = [
  {
    title: "Learn TypeScript",
    description: "Practise TypeScript fundamentals",
    priority: "high",
    status: "todo",
    estimatedMinutes: 60,
    spentMinutes: 0,
  },
  {
    title: "Practice CSS3",
    description: "Practice Flexbox and Grid",
    priority: "high",
    status: "in-progress",
    estimatedMinutes: 90,
    spentMinutes: 20,
  },
  {
    title: "Learn Git",
    priority: "low",
    status: "todo",
    estimatedMinutes: 30,
    spentMinutes: 0,
  },
  {
    title: "Update portfolio",
    description: "Add recent projects to portfolio",
    priority: "medium",
    status: "completed",
    estimatedMinutes: 120,
    spentMinutes: 0,
  },
  {
    title: "New Task",
    priority: "low",
    status: "todo",
    estimatedMinutes: 23,
    spentMinutes: 0,
  },
  {
    title: "Practice TypeScript forms",
    description: "Learn how to handle forms",
    priority: "high",
    status: "todo",
    estimatedMinutes: 45,
    spentMinutes: 0,
  },
];

const priorityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High",
} as const satisfies Record<Priority, string>;

const priorityOrder = {
  high: 0,
  medium: 1,
  low: 2,
} as const satisfies Record<Priority, number>;

const statusLabels = {
  todo: "To do",
  "in-progress": "In progress",
  completed: "Completed",
} as const satisfies Record<TaskStatus, string>;

// ========================================
// DOM Elements
// ========================================

// Task form
const newTaskButton =
  document.querySelector<HTMLButtonElement>("#new-task-button");
const form = document.querySelector<HTMLFormElement>("#task-form");
const formHeading = document.getElementById("form-heading");
const titleInput = document.querySelector<HTMLInputElement>("#task-title");
const descriptionInput =
  document.querySelector<HTMLTextAreaElement>("#task-description");
const priorityInput =
  document.querySelector<HTMLSelectElement>("#task-priority");
const estimatedMinutesInput = document.querySelector<HTMLInputElement>(
  "#task-estimated-minutes",
);
const cancelTaskButton = document.getElementById("cancel-task-button");
const saveButton = document.querySelector<HTMLButtonElement>(
  '#task-form button[type="submit"]',
);
const errorElement = document.getElementById("form-error");
const closeButton = createDismissButton("close-form", "Close form");
const formSection = createFormDialog();
const titleCount = addCounter(titleInput, "title-count", titleLimit);
const descriptionCount = addCounter(
  descriptionInput,
  "description-count",
  descriptionLimit,
);

const { deleteDialog, deleteSlot, description: deleteDescription } =
  createDeleteDialog();
const { notice, noticeLabel, saveStatus, viewTaskButton, dismissNoticeButton } =
  createSaveNotice();

// Filters and sorting
const searchInput = document.querySelector<HTMLInputElement>("#task-search");
const statusFilter =
  document.querySelector<HTMLSelectElement>("#status-filter");
const priorityFilter =
  document.querySelector<HTMLSelectElement>("#priority-filter");
const sortOrder = document.querySelector<HTMLSelectElement>("#sort-order");
const resetButton = createFilterControls();

// Task list
const taskListElement = document.querySelector<HTMLUListElement>("#task-list");
const taskCountElement = document.getElementById("task-count");
const emptyState = document.getElementById("empty-state");

// Statistics
const totalTasksElement = document.getElementById("total-tasks");
const todoTasksElement = document.getElementById("todo-tasks");
const inProgressTasksElement = document.getElementById("in-progress-tasks");
const completedTasksElement = document.getElementById("completed-tasks");
const completionRateElement = document.getElementById("completion-rate");
const progress = document.querySelector<HTMLProgressElement>(
  "#completion-progress",
);

// ========================================
// State
// ========================================

let editingTaskId: string | null = null;
let savedTask: ReadonlyTask | null = null;
let noticeTimer: number | undefined;

// Keep each task's card and its event handlers while filters hide it.
const taskCards = new WeakMap<ReadonlyTask, TaskCard>();

// ========================================
// Functions
// ========================================

// Preserve the specific DOM type for each tag, e.g. "button" returns HTMLButtonElement.
function element<TagName extends keyof HTMLElementTagNameMap>(
  tag: TagName,
  className = "",
  text = "",
): HTMLElementTagNameMap[TagName] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Enhance the supplied HTML once. Reuse its inputs and native validation.
function createDismissButton(id: string, label: string): HTMLButtonElement {
  const button = element("button", "dismiss", "×");
  button.type = "button";
  button.id = id;
  button.setAttribute("aria-label", label);
  return button;
}

function createFormDialog(): HTMLDialogElement | null {
  const section = document.getElementById("task-form-section");
  if (!section || !formHeading || !form) return null;

  const dialog = element("dialog", section.className);
  dialog.id = section.id;
  dialog.setAttribute("aria-labelledby", formHeading.id);
  const header = element("header", "form-heading");
  header.append(formHeading, closeButton);
  dialog.append(header, form);
  section.replaceWith(dialog);

  newTaskButton?.setAttribute("aria-haspopup", "dialog");
  newTaskButton?.setAttribute("aria-controls", dialog.id);
  if (titleInput) {
    titleInput.autofocus = true;
    titleInput.placeholder = "What needs to be done?";
  }
  if (descriptionInput) descriptionInput.placeholder = "Add details…";
  if (estimatedMinutesInput) estimatedMinutesInput.placeholder = "e.g. 30";
  if (saveButton) {
    saveButton.id = "save-task-button";
    cancelTaskButton?.after(saveButton);
  }
  return dialog;
}

function addCounter(
  input: HTMLInputElement | HTMLTextAreaElement | null,
  id: string,
  limit: number,
): HTMLElement | null {
  if (!input) return null;
  const counter = element("small", "muted");
  counter.id = id;
  input.maxLength = limit;
  input.setAttribute("aria-describedby", id);
  input.after(counter);
  return counter;
}

function createDeleteDialog() {
  const deleteDialog = element("dialog", "form-card");
  deleteDialog.id = "delete-dialog";
  const heading = element("h2", "", "Delete this task?");
  heading.id = "delete-heading";
  const description = element("p");
  description.id = "delete-description";
  const deleteSlot = element("ul", "task-list");
  deleteSlot.id = "delete-slot";
  deleteDialog.setAttribute("aria-labelledby", heading.id);
  deleteDialog.setAttribute("aria-describedby", description.id);

  const actions = element("form", "task-actions");
  actions.method = "dialog";
  const cancel = createTaskButton("Cancel");
  cancel.type = "submit";
  cancel.value = "cancel";
  cancel.autofocus = true;
  const confirm = createTaskButton("OK");
  confirm.type = "submit";
  confirm.value = "delete";
  confirm.classList.add("button-danger");
  actions.append(cancel, confirm);
  deleteDialog.append(heading, description, deleteSlot, actions);
  document.getElementById("main-content")?.append(deleteDialog);
  return { deleteDialog, deleteSlot, description };
}

function createSaveNotice() {
  // Keep the live region available even when the visible notice is hidden.
  const saveStatus = element("div", "visually-hidden");
  saveStatus.id = "save-status";
  saveStatus.setAttribute("role", "status");

  const notice = element("div");
  notice.id = "notice";
  notice.hidden = true;
  const check = element("span", "notice-check", "✓");
  check.setAttribute("aria-hidden", "true");
  const noticeLabel = element("strong");
  noticeLabel.id = "notice-label";
  const viewTaskButton = createTaskButton("View task");
  viewTaskButton.id = "view-task";
  const dismissNoticeButton = createDismissButton(
    "dismiss-notice",
    "Dismiss notification",
  );
  notice.append(check, noticeLabel, viewTaskButton, dismissNoticeButton);
  document.getElementById("main-content")?.append(saveStatus, notice);
  return { notice, noticeLabel, saveStatus, viewTaskButton, dismissNoticeButton };
}

function createFilterControls(): HTMLButtonElement {
  if (sortOrder) {
    const oldest = sortOrder.querySelector<HTMLOptionElement>('option[value="default"]');
    updateText(oldest, "Oldest first");
    sortOrder.add(new Option("Newest first", "newest"), 1);
  }
  const reset = createTaskButton("Reset filters");
  reset.id = "reset-filters";
  document.querySelector(".toolbar")?.append(reset);
  return reset;
}

// Task validation and data operations
// DRY — saveTaskForm(), addTask() and updateTask() share these rules.
// Returning a message lets the form explain the error while other callers
// can reject invalid data without needing access to the page.
function validateTask(title: string, estimatedMinutes: number): string | null {
  if (title.trim() === "") {
    return "Task title cannot be empty.";
  }

  if (!Number.isInteger(estimatedMinutes) || estimatedMinutes <= 0) {
    return "Estimated time must be a positive whole number.";
  }

  return null;
}

// Check raw lengths before trimming so the counters and maxlength agree.
function validateDetails(
  title: string,
  estimatedMinutes: number,
  description = "",
): FieldError | null {
  if (title.length > titleLimit) {
    return {
      field: "title",
      message: `Use at most ${titleLimit} characters for the title.`,
    };
  }
  if (description.length > descriptionLimit) {
    return {
      field: "description",
      message: `Use at most ${descriptionLimit} characters for the description.`,
    };
  }
  const message = validateTask(title, estimatedMinutes);
  if (message === null) return null;
  return { field: title.trim() ? "minutes" : "title", message };
}

// Only these fields can be changed through the task form.
function editableFields(
  title: string,
  priority: Priority,
  estimatedMinutes: number,
  description?: string,
) {
  return {
    title: title.trim(),
    description: description?.trim() || undefined,
    priority,
    estimatedMinutes,
  };
}

// Create and store a new task after validating its details.
function addTask(
  title: string,
  priority: Priority,
  estimatedMinutes: number,
  description?: string,
  status: TaskStatus = "todo",
): ReadonlyTask | undefined {
  if (validateDetails(title, estimatedMinutes, description)) {
    return undefined;
  }

  const task: Task = {
    id: crypto.randomUUID(),
    ...editableFields(title, priority, estimatedMinutes, description),
    status,
    spentMinutes: 0,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  return task;
}

// Read-only view of the original tasks, without copying them.
function getTasks(): ReadonlyTaskList {
  return tasks;
}

// Find a task by its ID.
function getTaskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

// Update a task's details after validating the new values.
function updateTask(
  id: string,
  title: string,
  priority: Priority,
  estimatedMinutes: number,
  description?: string,
): ReadonlyTask | undefined {
  const task = getTaskById(id);
  if (!task || validateDetails(title, estimatedMinutes, description)) {
    return undefined;
  }
  Object.assign(task, editableFields(title, priority, estimatedMinutes, description));
  return task;
}

// Update the completion status of a task.
function updateTaskStatus(id: string, status: TaskStatus): void {
  const task = getTaskById(id);

  if (!task) return;
  task.status = status;
}

// DRY — keep the button and the time-entry guard in agreement.
function canAddTime(status: TaskStatus): boolean {
  return status === "in-progress" || status === "completed";
}

// Add a valid number of minutes to a task's spent time.
function addSpentTime(id: string, minutes: number): void {
  const task = getTaskById(id);

  if (!task || !canAddTime(task.status)) return;
  if (!Number.isFinite(minutes) || minutes <= 0) return;
  task.spentMinutes += minutes;
}

// Remove a task by its ID.
function removeTask(id: string): boolean {
  const index = tasks.findIndex((task) => task.id === id);

  // Defensive programming — findIndex() returns -1 for a missing ID.
  // Passing -1 to splice() would delete the last task.
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}

// Find tasks whose titles contain the search text, ignoring case.
function searchTasks(query: string): ReadonlyTaskList {
  const searchQuery = query.trim().toLowerCase();
  if (!searchQuery) return getTasks();
  return getTasks().filter((task) =>
    task.title.toLowerCase().includes(searchQuery),
  );
}

// Return all tasks with the specified status.
function getTasksByStatus(status: TaskStatus): ReadonlyTaskList {
  return getTasks().filter((task) => task.status === status);
}

// Return the completed tasks.
function getCompletedTasks(): ReadonlyTaskList {
  return getTasksByStatus("completed");
}

// Return the tasks that are still pending.
function getPendingTasks(): ReadonlyTaskList {
  return getTasks().filter((task) => task.status !== "completed");
}

// Return a copy of the task list sorted alphabetically by title.
function getSortedTasks(
  taskList: ReadonlyTaskList = getTasks(),
): ReadonlyTaskList {
  return taskList.toSorted((a, b) => a.title.localeCompare(b.title));
}

function getTasksSortedByPriority(
  taskList: ReadonlyTaskList = getTasks(),
): ReadonlyTaskList {
  return taskList.toSorted(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
  );
}

// Convert a priority to a readable label.
function getPriorityLabel(priority: Priority): string {
  return priorityLabels[priority] ?? "Unknown";
}

// Convert a task status to a readable label.
function getStatusLabel(status: TaskStatus): string {
  return statusLabels[status] ?? "Unknown";
}

// Count all tasks or the tasks in a supplied list.
function getTaskCount(taskList: ReadonlyTaskList = getTasks()): number {
  return taskList.length;
}

// Create an independent copy of all tasks.
// structuredClone() copies the task objects too. [...tasks] would share them.
function getBackup(): Task[] {
  return structuredClone(tasks);
}

// Defensive programming — select values arrive as strings. Check them
// against the known status and priority keys before using them.
function isTaskStatus(value: string): value is TaskStatus {
  return Object.hasOwn(statusLabels, value);
}

function isPriority(value: string): value is Priority {
  return Object.hasOwn(priorityLabels, value);
}

// Filters and sorting
// Separation of concerns — read the controls and select the tasks here.
// renderTasks() uses this selection after both saves and filter changes.
function getVisibleTasks(): ReadonlyTaskList {
  const status = statusFilter?.value ?? "all";
  const priority = priorityFilter?.value ?? "all";
  const sort = sortOrder?.value ?? "default";
  let visibleTasks = searchTasks(searchInput?.value ?? "");

  if (status !== "all" || priority !== "all") {
    visibleTasks = visibleTasks.filter(
      (task) =>
        (status === "all" || task.status === status) &&
        (priority === "all" || task.priority === priority),
    );
  }

  if (sort === "newest") return visibleTasks.toReversed();
  if (sort === "title") return getSortedTasks(visibleTasks);
  if (sort === "priority") return getTasksSortedByPriority(visibleTasks);
  return visibleTasks;
}

function clearTaskFilters(): void {
  if (searchInput) searchInput.value = "";
  if (statusFilter) statusFilter.value = "all";
  if (priorityFilter) priorityFilter.value = "all";
}

function resetFilters(): void {
  clearTaskFilters();
  if (sortOrder) sortOrder.value = "default";
  renderTasks();
}

// Task form
function showFormError(message: string): void {
  updateText(errorElement, message);
}

function updateCounters(): void {
  if (!titleInput || !descriptionInput) return;
  updateText(
    titleCount,
    `${titleInput.value.length} / ${titleLimit} characters`,
  );
  updateText(
    descriptionCount,
    `${descriptionInput.value.length} / ${descriptionLimit} characters`,
  );
}

function resetTaskForm(): void {
  form?.reset();
  showFormError("");
  updateCounters();
}

function openTaskForm(task?: Task): void {
  if (
    !formSection ||
    formSection.open ||
    !form ||
    !titleInput ||
    !descriptionInput ||
    !priorityInput ||
    !estimatedMinutesInput
  ) return;

  dismissNotice();
  resetTaskForm();
  editingTaskId = task?.id ?? null;
  updateText(formHeading, task ? "Edit task" : "New task");
  updateText(saveButton, task ? "Save changes" : "Save task");
  if (task) {
    titleInput.value = task.title;
    descriptionInput.value = task.description ?? "";
    priorityInput.value = task.priority;
    estimatedMinutesInput.valueAsNumber = task.estimatedMinutes;
    updateCounters();
  }
  formSection.showModal();
}

function closeTaskForm(): void {
  const task = editingTaskId === null ? undefined : getTaskById(editingTaskId);
  const trigger = task ? taskCards.get(task)?.editButton : newTaskButton;
  editingTaskId = null;
  resetTaskForm();
  formSection?.close();
  const target = trigger?.isConnected ? trigger : resetButton;
  target?.focus({ preventScroll: true });
}

function renderApp(): void {
  renderTasks();
  renderStatistics();
}

// Separation of concerns — the form handles input, errors and focus.
// addTask() and updateTask() validate and store the data independently.
function saveTaskForm(event: SubmitEvent): void {
  event.preventDefault();
  showFormError("");
  if (!titleInput || !descriptionInput || !priorityInput || !estimatedMinutesInput) {
    return;
  }

  const title = titleInput.value;
  const description = descriptionInput.value;
  const minutes = estimatedMinutesInput.valueAsNumber;
  const error = validateDetails(title, minutes, description);
  if (error) {
    showFormError(error.message);
    const fields = {
      title: titleInput,
      description: descriptionInput,
      minutes: estimatedMinutesInput,
    };
    fields[error.field].focus();
    return;
  }

  const priority = priorityInput.value;
  if (!isPriority(priority)) {
    showFormError("Invalid priority.");
    priorityInput.focus();
    return;
  }

  const id = editingTaskId;
  const task = id === null
    ? addTask(title, priority, minutes, description)
    : updateTask(id, title, priority, minutes, description);
  if (!task) {
    // Keep unsaved input available even if the original task was removed.
    if (id !== null && !getTaskById(id)) {
      showFormError("This task no longer exists. Copy your changes before closing.");
      renderApp();
    } else {
      showFormError("Could not save this task.");
    }
    return;
  }

  // Refresh reused cards before rendering the new sort order and filters.
  taskCards.get(task)?.renderDetails();
  renderApp();
  closeTaskForm();
  showSaveNotice(task, id === null ? "Task created" : "Task updated");
}

// Save notification
function dismissNotice(): void {
  window.clearTimeout(noticeTimer);
  savedTask = null;
  updateText(saveStatus, "");
  notice.hidden = true;
}

function scheduleNoticeDismissal(): void {
  window.clearTimeout(noticeTimer);
  if (notice.hidden || notice.matches(":hover, :focus-within"))
    return;
  noticeTimer = window.setTimeout(dismissNotice, 10_000);
}

function showSaveNotice(task: ReadonlyTask, message: string): void {
  updateText(saveStatus, `${message}. ${task.title}`);
  savedTask = task;
  notice.hidden = false;
  updateText(noticeLabel, message);
  scheduleNoticeDismissal();
}

function viewSavedTask(): void {
  if (!savedTask) return;
  const card = getTaskCard(savedTask);
  dismissNotice();

  // Reveal a filtered-out task without changing the selected sort order.
  if (!card.isConnected) {
    clearTaskFilters();
    renderTasks();
  }
  card.scrollIntoView({ block: "center" });
  card.focus({ preventScroll: true });
  card.classList.add("located");
  window.setTimeout(() => card.classList.remove("located"), 2_000);
}

// Task cards
// DRY — list rendering, card placement and View task all use this lookup
// so they share the same card and its event listeners.
function getTaskCard(task: ReadonlyTask): HTMLLIElement {
  return taskCards.get(task)?.element ?? createTaskCard(task);
}

function createTaskCard(task: ReadonlyTask): HTMLLIElement {
  const taskCard = element("li", "task-card");
  taskCard.tabIndex = -1;
  taskCard.dataset.taskId = task.id;

  const header = element("div", "task-header");
  const content = element("div");
  const title = element("h3");
  const description = element("p", "task-description");
  content.append(title, description);
  header.append(content);

  const meta = element("div", "task-meta");
  const priority = element("span");
  const status = element("span");
  meta.append(priority, status);

  const timeContainer = element("div", "task-time");
  const estimatedTime = element("span");
  const spentTime = element("span");
  const remainingTime = element("span");
  const exceededTime = element("span", "time-exceeded");
  timeContainer.append(estimatedTime, spentTime, remainingTime, exceededTime);

  const formattedDate = new Date(task.createdAt).toLocaleDateString("sv-SE");
  const createdDate = element("time", "task-date", `Created: ${formattedDate}`);
  createdDate.dateTime = task.createdAt;

  const actions = element("div", "task-actions");
  const statusSelect = element("select");
  for (const [value, label] of Object.entries(statusLabels)) {
    statusSelect.add(new Option(label, value));
  }

  const addTimeButton = createTaskButton("+15 min");
  const editButton = createTaskButton("Edit");
  editButton.setAttribute("aria-haspopup", "dialog");
  editButton.setAttribute("aria-controls", "task-form-section");
  const deleteButton = createTaskButton("Delete");
  deleteButton.classList.add("button-danger");
  deleteButton.setAttribute("aria-haspopup", "dialog");
  deleteButton.setAttribute("aria-controls", "delete-dialog");
  actions.append(statusSelect, addTimeButton, editButton, deleteButton);
  taskCard.append(header, meta, timeContainer, createdDate, actions);

  function renderTime(): void {
    const difference = task.estimatedMinutes - task.spentMinutes;
    const remainingMinutes = Math.max(0, difference);
    const exceededMinutes = Math.max(0, -difference);
    updateText(estimatedTime, `Estimated: ${task.estimatedMinutes} min`);
    updateText(spentTime, `Spent: ${task.spentMinutes} min`);
    updateText(remainingTime, `Remaining: ${remainingMinutes} min`);
    exceededTime.hidden = exceededMinutes === 0;
    if (exceededMinutes > 0) {
      updateText(exceededTime, `Exceeded: ${exceededMinutes} min`);
    }
  }

  function renderStatus(): void {
    statusSelect.value = task.status;
    addTimeButton.disabled = !canAddTime(task.status);
    addTimeButton.title = addTimeButton.disabled
      ? "Set the task to In progress or Completed to add time."
      : "";
    status.className = `badge status-${task.status}`;
    status.textContent = getStatusLabel(task.status);
  }

  function renderDetails(): void {
    updateText(title, task.title);
    updateText(description, task.description ?? "No description provided");
    priority.className = `badge priority-${task.priority}`;
    updateText(priority, `${getPriorityLabel(task.priority)} priority`);
    statusSelect.setAttribute("aria-label", `Change status for ${task.title}`);
    addTimeButton.setAttribute("aria-label", `Add 15 minutes to ${task.title}`);
    editButton.setAttribute("aria-label", `Edit ${task.title}`);
    deleteButton.setAttribute("aria-label", `Delete ${task.title}`);
    renderTime();
    renderStatus();
  }

  statusSelect.addEventListener("change", () => {
    const newStatus = statusSelect.value;
    if (!isTaskStatus(newStatus)) return;
    updateTaskStatus(task.id, newStatus);
    renderStatus();
    if (
      statusFilter &&
      statusFilter.value !== "all" &&
      statusFilter.value !== task.status
    ) {
      removeVisibleCard();
    }
    renderStatistics();
  });

  addTimeButton.addEventListener("click", () => {
    addSpentTime(task.id, 15);
    renderTime();
  });

  editButton.addEventListener("click", () => {
    openTaskForm(task);
  });

  function removeVisibleCard(): void {
    const list = taskCard.parentElement;
    if (!list) return;
    const neighbor =
      taskCard.nextElementSibling ?? taskCard.previousElementSibling;
    taskCard.remove();
    renderListSummary(list);
    const nextFocus =
      neighbor?.querySelector("select") ??
      (getTaskCount() ? resetButton : newTaskButton);
    nextFocus?.focus();
  }

  deleteButton.addEventListener("click", () => {
    deleteDescription.textContent = `Are you sure you want to delete "${task.title}"?`;
    const cardCopy = taskCard.cloneNode(true) as HTMLLIElement;
    cardCopy.inert = true;
    cardCopy.setAttribute("aria-hidden", "true");
    deleteSlot.replaceChildren(cardCopy);

    // Escape leaves the task in the list and closes the dialog.
    deleteDialog.returnValue = "";
    deleteDialog.addEventListener(
      "close",
      () => {
        if (deleteDialog.returnValue !== "delete" || !removeTask(task.id)) {
          deleteButton.focus({ preventScroll: true });
          return;
        }
        if (savedTask === task) dismissNotice();
        removeVisibleCard();
        renderStatistics();
      },
      { once: true },
    );
    deleteDialog.showModal();
  });

  renderDetails();
  taskCards.set(task, { element: taskCard, editButton, renderDetails });
  return taskCard;
}

function createTaskButton(label: string): HTMLButtonElement {
  const button = element("button", "button", label);
  button.type = "button";
  return button;
}

// List rendering and statistics
// DRY — all callers share the same check for missing elements and
// avoid writing to the DOM when the displayed text is already correct.
function updateText(element: HTMLElement | null, value: string | number): void {
  const text = String(value);
  if (element && element.textContent !== text) {
    element.textContent = text;
  }
}

// Count the cards currently displayed. Dashboard totals include hidden tasks too.
function renderListSummary(list: Element): void {
  const taskCount = list.childElementCount;
  if (emptyState) {
    emptyState.hidden = taskCount > 0;
    if (taskCount === 0) {
      updateText(
        emptyState,
        getTaskCount()
          ? "No tasks match your search or filters."
          : "No tasks available.",
      );
    }
  }
  const taskCountText = `${taskCount} ${taskCount === 1 ? "task" : "tasks"}`;
  updateText(taskCountElement, taskCountText);
}

function renderTasks(taskList: ReadonlyTaskList = getVisibleTasks()): void {
  if (!taskListElement) return;

  const cards = taskList.map(getTaskCard);
  const visible = new Set<Element>(cards);
  for (const card of Array.from(taskListElement.children)) {
    if (!visible.has(card)) card.remove();
  }

  // Leave cards in place when they already appear in the right order.
  let next = taskListElement.firstElementChild;
  for (const card of cards) {
    if (card === next) next = next.nextElementSibling;
    else taskListElement.insertBefore(card, next);
  }
  renderListSummary(taskListElement);
}

function renderStatistics(): void {
  const counts: Record<TaskStatus, number> = {
    todo: 0,
    "in-progress": 0,
    completed: 0,
  };
  for (const task of getTasks()) counts[task.status]++;

  const total = getTaskCount();
  updateText(totalTasksElement, total);
  updateText(todoTasksElement, counts.todo);
  updateText(inProgressTasksElement, counts["in-progress"]);
  updateText(completedTasksElement, counts.completed);
  renderProgress(counts.completed, total);
}

function renderProgress(completedTasks: number, totalTasks: number): void {
  // Defensive programming — show 0% when there are no tasks to avoid dividing by zero.
  const completionRate = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;
  const percentage = `${completionRate}%`;

  updateText(completionRateElement, percentage);
  if (progress && progress.value !== completionRate) {
    progress.value = completionRate;
    progress.textContent = percentage;
  }
}

// ========================================
// Event handling
// ========================================

// Separation of concerns — register form events here and keep the
// save and close behavior in saveTaskForm() and closeTaskForm().
function initializeFormEvents(): void {
  if (newTaskButton && formSection) {
    newTaskButton.disabled = false;
    newTaskButton.addEventListener("click", () => openTaskForm());
  }

  form?.addEventListener("submit", saveTaskForm);

  form?.addEventListener("input", () => {
    showFormError("");
    updateCounters();
  });

  cancelTaskButton?.addEventListener("click", closeTaskForm);
  closeButton.addEventListener("click", closeTaskForm);
  formSection?.addEventListener("keydown", (event) => {
    if (
      event.key !== "Escape" ||
      !formSection.open ||
      event.defaultPrevented ||
      event.isComposing
    ) return;
    event.preventDefault();
    closeTaskForm();
  });
  formSection?.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (formSection.open) closeTaskForm();
  });
}

function initializeNoticeEvents(): void {
  viewTaskButton.addEventListener("click", viewSavedTask);
  dismissNoticeButton.addEventListener("click", dismissNotice);
  const pause = () => window.clearTimeout(noticeTimer);
  notice.addEventListener("mouseenter", pause);
  notice.addEventListener("focusin", pause);
  notice.addEventListener("mouseleave", scheduleNoticeDismissal);
  notice.addEventListener("focusout", scheduleNoticeDismissal);
}

// DRY — all three dropdowns refresh the same list on change.
function initializeFilterEvents(): void {
  const filters = [statusFilter, priorityFilter, sortOrder];
  for (const control of [searchInput, ...filters, resetButton]) {
    if (control) control.disabled = false;
  }

  searchInput?.addEventListener("input", () => renderTasks());
  for (const select of filters) {
    select?.addEventListener("change", () => renderTasks());
  }
  resetButton.addEventListener("click", resetFilters);
}

function initializeSampleTasks(): void {
  for (const sample of sampleTasks) {
    const task = addTask(
      sample.title,
      sample.priority,
      sample.estimatedMinutes,
      sample.description,
      sample.status,
    );
    if (task && sample.spentMinutes > 0) {
      addSpentTime(task.id, sample.spentMinutes);
    }
  }
}

function initializeEvents(): void {
  initializeFormEvents();
  initializeNoticeEvents();
  initializeFilterEvents();
}

function initializeApp(): void {
  initializeSampleTasks();
  initializeEvents();
  renderApp();
}

// ========================================
// Application
// ========================================

initializeApp();
