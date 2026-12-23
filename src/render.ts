import type {
  PendingTaskDeletion,
  Priority,
  ReadonlyTask,
  ReadonlyTaskList,
  TaskStatus,
} from "./types.js";
import {
  addSpentTime,
  canAddTime,
  getTaskCount,
  getTasks,
  hasNoTasks,
  isTaskStatus,
  removeTask,
  updateTaskStatus,
} from "./tasks.js";

// Text shown for each task status.
const statusLabels: Record<TaskStatus, string> = {
  todo: "To do",
  "in-progress": "In progress",
  completed: "Completed",
};

// Text shown for each task priority.
const priorityLabels: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

// Keeps the selected task and focus targets while the delete dialog is open.
let pendingDeletion: PendingTaskDeletion | null = null;
// ID of the task currently being edited, or null when creating a task.
export let editingTaskId: string | null = null;

// Adds all available statuses to a dropdown.
function populateStatusSelect(select: HTMLSelectElement): void {
  const statuses = Object.keys(statusLabels) as TaskStatus[];
  for (const status of statuses) {
    select.add(new Option(statusLabels[status], status));
  }
}

// Returns the display text for a priority.
function getPriorityLabel(priority: Priority): string {
  return priorityLabels[priority];
}

// Returns the display text for a status.
function getStatusLabel(status: TaskStatus): string {
  return statusLabels[status];
}

// Put the task form in a native dialog so it can open and close modally.
const taskFormSection = document.querySelector<HTMLElement>("#task-form-section");
let dialog: HTMLDialogElement | null = null;

if (taskFormSection) {
  dialog = document.createElement("dialog");
  dialog.id = taskFormSection.id;
  dialog.className = taskFormSection.className;
  dialog.setAttribute(
    "aria-labelledby",
    taskFormSection.getAttribute("aria-labelledby") ?? "form-heading",
  );
  Array.from(taskFormSection.childNodes).forEach((child) => dialog?.append(child));
  taskFormSection.replaceWith(dialog);
}

// Cache the form fields used to create or edit a task.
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

// Add a status dropdown so an existing task's status can be edited.
const statusField = document.createElement("div");
statusField.classList.add("field");
const statusLabel = document.createElement("label");
statusLabel.htmlFor = "task-edit-status";
statusLabel.textContent = "Status";
const editStatusSelect = document.createElement("select");
editStatusSelect.id = "task-edit-status";
populateStatusSelect(editStatusSelect);
statusField.append(statusLabel, editStatusSelect);
priorityInput?.closest(".form-grid")?.append(statusField);

// Cache the form action buttons and feedback elements.
const newTaskButton =
  document.querySelector<HTMLButtonElement>("#new-task-button");
export const resetButton = document.createElement("button");
const toolbar = document.querySelector<HTMLElement>(".toolbar");
if (toolbar) {
  resetButton.type = "button";
  resetButton.id = "reset-filters";
  resetButton.textContent = "Reset filters";
  resetButton.classList.add("button");
  toolbar.append(resetButton);
}
const cancelTaskButton = document.querySelector<HTMLButtonElement>(
  "#cancel-task-button",
);
const formHeading = document.querySelector<HTMLElement>("#form-heading");
const errorElement = document.querySelector<HTMLElement>("#form-error");
const feedbackElement = document.querySelector<HTMLElement>("#app-feedback");
const titleCounter = document.querySelector<HTMLElement>("#title-counter");
const descriptionCounter =
  document.querySelector<HTMLElement>("#description-counter");

// Share the form controls with the event-handling module.
export const formElements = {
  dialog,
  form,
  titleInput,
  descriptionInput,
  priorityInput,
  estimatedMinutesInput,
  editStatusSelect,
  formHeading,
  newTaskButton,
  cancelTaskButton,
};

// Display a validation or task-operation error beside the form.
export function showFormError(message: string): void {
  if (errorElement) errorElement.textContent = message;
}

// Display confirmation text after a task action.
export function showFeedback(message: string): void {
  if (feedbackElement) feedbackElement.textContent = message;
}

// Keep the title and description character counts in sync with their inputs.
export function updateCharacterCounters(): void {
  if (titleInput && titleCounter) {
    titleCounter.textContent = `${titleInput.value.length} / 80 characters`;
  }
  if (descriptionInput && descriptionCounter) {
    descriptionCounter.textContent = `${descriptionInput.value.length} / 300 characters`;
  }
}

// Prepare and open the form for creating a task or editing the supplied task.
export function openTaskForm(task?: ReadonlyTask): void {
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

// Reset and close the form, then clear the current edit ID.
export function closeTaskForm(): void {
  if (form && dialog) {
    form.reset();
    showFormError("");
    updateCharacterCounters();
    if (dialog.open) dialog.close();
    editingTaskId = null;
  }
}

// Cache the task list, empty state, and statistics elements for rendering.
const taskListElement = document.querySelector<HTMLUListElement>("#task-list");
const taskCountElement = document.querySelector<HTMLElement>("#task-count");
const emptyState = document.querySelector<HTMLElement>("#empty-state");
const totalTasksElement = document.querySelector<HTMLElement>("#total-tasks");
const todoTasksElement = document.querySelector<HTMLElement>("#todo-tasks");
const inProgressTasksElement =
  document.querySelector<HTMLElement>("#in-progress-tasks");
const completedTasksElement =
  document.querySelector<HTMLElement>("#completed-tasks");
const completionRateElement =
  document.querySelector<HTMLElement>("#completion-rate");
const progress = document.querySelector<HTMLProgressElement>(
  "#completion-progress",
);
const statusFilter =
  document.querySelector<HTMLSelectElement>("#status-filter");

// Set text only when the requested page element exists.
function setElementText(element: Element | null, text: string): void {
  if (element) element.textContent = text;
}

// Update the visible task count and choose the correct empty-state message.
function updateTaskListSummary(): void {
  const taskCount = taskListElement?.childElementCount ?? 0;
  setElementText(
    taskCountElement,
    taskCount === 1 ? "1 task" : `${taskCount} tasks`,
  );

  if (!emptyState) return;
  emptyState.hidden = taskCount !== 0;
  if (taskCount === 0) {
    emptyState.textContent = hasNoTasks()
      ? "No tasks available."
      : "No tasks match your search or filters.";
  }
}

// Remove a task card and move keyboard focus to a useful remaining control.
function removeVisibleCard(card: HTMLLIElement): void {
  const neighbour = card.nextElementSibling ?? card.previousElementSibling;
  card.remove();
  updateTaskListSummary();

  const nextSelect = neighbour?.querySelector<HTMLElement>("select");
  const fallback = hasNoTasks() ? newTaskButton : resetButton;
  (nextSelect ?? fallback)?.focus();
}

// Build one task card, including its details and action controls.
function createTaskCard(task: ReadonlyTask): HTMLLIElement {
  const taskCard = document.createElement("li");
  taskCard.classList.add("task-card");
  taskCard.dataset.taskId = task.id;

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

  const meta = document.createElement("div");
  meta.classList.add("task-meta");
  const priority = document.createElement("span");
  priority.classList.add("badge", `priority-${task.priority}`);
  priority.textContent = `${getPriorityLabel(task.priority)} priority`;
  const status = document.createElement("span");
  // Refresh the status badge after the task status changes.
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

  // Refresh estimated, spent, remaining, and exceeded time labels.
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

  const createdDate = document.createElement("p");
  createdDate.classList.add("task-date");
  createdDate.textContent = `Created: ${new Date(task.createdAt).toLocaleDateString("sv-SE")}`;
  taskCard.append(createdDate);

  const actions = document.createElement("div");
  actions.classList.add("task-actions");

  const statusSelect = document.createElement("select");
  statusSelect.setAttribute("aria-label", `Change status for ${task.title}`);
  populateStatusSelect(statusSelect);
  statusSelect.value = task.status;
  // Save status changes and update or remove the card to match the active filter.
  statusSelect.addEventListener("change", () => {
    const newStatus = statusSelect.value;
    if (!isTaskStatus(newStatus)) {
      statusSelect.value = task.status;
      return;
    }

    const result = updateTaskStatus(task.id, newStatus);
    if (!result.ok) {
      showFormError(result.error);
      return;
    }
    showFeedback(`Task status updated: ${result.task.title} (${newStatus})`);
    renderTimeButton();

    const filter = statusFilter?.value ?? "all";
    if (filter === "all" || filter === newStatus) {
      renderStatus();
    } else {
      removeVisibleCard(taskCard);
    }
    renderStatistics();
  });

  const addTimeButton = document.createElement("button");
  addTimeButton.type = "button";
  addTimeButton.textContent = "+15 min";
  addTimeButton.classList.add("button");
  // Enable time tracking only for tasks that have started or are completed.
  function renderTimeButton(): void {
    addTimeButton.disabled = !canAddTime(task.status);
    addTimeButton.title = addTimeButton.disabled
      ? "Set the task to In progress or Completed to add time."
      : "";
  }
  addTimeButton.setAttribute("aria-label", `Add 15 minutes to ${task.title}`);
  renderTimeButton();
  // Add 15 minutes to the task and refresh its time labels.
  addTimeButton.addEventListener("click", () => {
    const result = addSpentTime(task.id, 15);
    if (!result.ok) {
      showFormError(result.error);
      return;
    }
    showFeedback(`Added 15 minutes to: ${result.task.title}`);
    renderTime();
  });

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.textContent = "Edit";
  editButton.classList.add("button");
  editButton.setAttribute("aria-label", `Edit ${task.title}`);
  // Open the form with this task's values for editing.
  editButton.addEventListener("click", () => openTaskForm(task));

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";
  deleteButton.classList.add("button", "button-danger");
  deleteButton.setAttribute("aria-label", `Delete ${task.title}`);
  // Ask for confirmation before deleting, showing a copy of the task card.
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

  actions.append(statusSelect, addTimeButton, editButton, deleteButton);
  taskCard.append(actions);
  return taskCard;
}

// Replace the visible task cards and refresh the list summary.
export function renderTasks(taskList: ReadonlyTaskList): void {
  if (!taskListElement) return;
  taskListElement.replaceChildren(...taskList.map(createTaskCard));
  updateTaskListSummary();
}

// Recalculate and display totals for all tasks, regardless of active filters.
export function renderStatistics(): void {
  const counts: Record<TaskStatus, number> = {
    todo: 0,
    "in-progress": 0,
    completed: 0,
  };
  for (const task of getTasks()) counts[task.status]++;

  const totalTasks = getTaskCount();
  const completionRate = totalTasks > 0
    ? Math.round((counts.completed / totalTasks) * 100)
    : 0;

  setElementText(totalTasksElement, String(totalTasks));
  setElementText(todoTasksElement, String(counts.todo));
  setElementText(inProgressTasksElement, String(counts["in-progress"]));
  setElementText(completedTasksElement, String(counts.completed));
  setElementText(completionRateElement, `${completionRate}%`);
  if (progress) {
    progress.value = completionRate;
    progress.textContent = `${completionRate}%`;
  }
}

// Render both the visible task list and overall task statistics.
export function renderApp(taskList: ReadonlyTaskList): void {
  renderTasks(taskList);
  renderStatistics();
}

// Build the confirmation dialog shown before a task is deleted.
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

// Delete only after confirmation; otherwise restore focus to the prior control.
deleteDialog.addEventListener("close", () => {
  const deletion = pendingDeletion;
  pendingDeletion = null;
  if (deleteDialog.returnValue === "delete" && deletion) {
    const result = removeTask(deletion.taskId);
    if (result.ok) {
      showFeedback("");
      removeVisibleCard(deletion.taskCardToRemove);
      renderStatistics();
      return;
    }
    showFormError(result.error);
  }

  const focusTarget = deletion?.buttonToRestoreFocus.isConnected
    ? deletion.buttonToRestoreFocus
    : getTaskCount() > 0
      ? resetButton
      : newTaskButton;
  focusTarget?.focus();
});
