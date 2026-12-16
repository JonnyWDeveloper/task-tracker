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

// ========================================
// Data
// ========================================
const tasks: Task[] = []; // "Single sorce of truth"

// ========================================
// Functions
// ========================================

// Check that the title and estimated time are valid.
function validateTask(title: string, estimatedMinutes: number): boolean {
  if (title.trim() === "") {
    console.log("Task title cannot be empty!\n");
    return false;
  }

  if (!Number.isFinite(estimatedMinutes) || estimatedMinutes <= 0) {
    console.log("Estimated time must be greater than zero!\n");
    return false;
  }

  return true;
}

// Create and store a new task after validating its details.
function addTask(
  title: string,
  priority: Priority,
  estimatedMinutes: number,
  description?: string,
): Task | undefined {
  if (!validateTask(title, estimatedMinutes)) {
    return undefined;
  }

  const task: Task = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description?.trim() || undefined,
    priority,
    status: "todo",
    estimatedMinutes,
    spentMinutes: 0,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  return task;
}

// Return all tasks.
function getTasks(): Task[] {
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
): void {
  const task = getTaskById(id);

  if (!task) {
    console.log("Task not found!");
    return;
  }

  if (!validateTask(title, estimatedMinutes)) {
    return;
  }

  task.title = title.trim();
  task.priority = priority;
  task.estimatedMinutes = estimatedMinutes;

  task.description = description?.trim() || undefined;

  console.log(`Task updated: ${task.title}`);
}

// Update the completion status of a task.
function updateTaskStatus(id: string, status: TaskStatus): void {
  const task = getTaskById(id);

  if (!task) {
    console.log("Task not found!");
    return;
  }

  task.status = status;
  console.log(
    `Task status updated to ${getStatusLabel(status)}: ${task.title}`,
  );
}

// Add a valid number of minutes to a task's spent time.
function addSpentTime(id: string, minutes: number): void {
  const task = getTaskById(id);

  if (!task) {
    console.log("Task not found!");
    return;
  }

  if (!Number.isFinite(minutes) || minutes <= 0) {
    console.log("Spent time must be a finite number greater than zero!");
    return;
  }

  task.spentMinutes += minutes;
  console.log(
    `Time added to ${task.title}. Total: ${task.spentMinutes} minutes.`,
  );
}

// Remove a task by its ID.
function removeTask(id: string): void {
  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    console.log("Task not found!");
    return;
  }

  const [removedTask] = tasks.splice(index, 1);
  console.log(`Task removed: ${removedTask.title}`);
}

// Find tasks whose titles contain the search text, ignoring case.
function searchTasks(query: string): Task[] {
  const lowerCaseQuery = query.trim().toLowerCase();

  return tasks.filter((task) =>
    task.title.toLowerCase().includes(lowerCaseQuery),
  );
}

// Return all tasks with the specified status.
function getTasksByStatus(status: TaskStatus): Task[] {
  return tasks.filter((task) => task.status === status);
}

// Return the completed tasks.
function getCompletedTasks(): Task[] {
  return getTasksByStatus("completed");
}

// Return the tasks that are still pending.
function getPendingTasks(): Task[] {
  return tasks.filter((task) => task.status !== "completed");
}

// Return a copy of the task list sorted alphabetically by title.
function getSortedTasks(): Task[] {
  return tasks.toSorted((a, b) => a.title.localeCompare(b.title));
}

// Convert a priority to a readable label.
function getPriorityLabel(priority: Priority): string {
  switch (priority) {
    case "low":
      return "Low";
    case "medium":
      return "Medium";
    case "high":
      return "High";
  }
}

// Convert a task status to a readable label.
function getStatusLabel(status: TaskStatus): string {
  switch (status) {
    case "todo":
      return "To do";
    case "in-progress":
      return "In progress";
    case "completed":
      return "Completed";
  }
}

// Display tasks with their details and time information.
/* function displayTasks(taskList: Task[] = tasks): void {
  if (taskList.length === 0) {
    console.log("No tasks available.");
    return;
  }

  console.log("================================");
  console.log("          TASK TRACKER");
  console.log("================================");

  taskList.forEach((task, index) => {
    // Destructure here because we reuse several fields without modifying the task.
    const {
      title,
      description,
      priority,
      status,
      estimatedMinutes,
      spentMinutes,
      createdAt,
    } = task;

    const timeDifference = estimatedMinutes - spentMinutes;
    const remainingMinutes = Math.max(0, timeDifference);
    const exceededMinutes = Math.max(0, -timeDifference);

    const createdDate = new Date(createdAt).toLocaleDateString("sv-SE");
    const displayDescription = description ?? "No description provided";

    console.log(`\n${index + 1}. ${title}`);
    console.log("--------------------------------");
    console.log(`Description: ${displayDescription}`);
    console.log(`Priority: ${getPriorityLabel(priority)}`);
    console.log(`Status: ${getStatusLabel(status)}`);
    console.log(`Estimated time: ${estimatedMinutes} minutes`);
    console.log(`Spent time: ${spentMinutes} minutes`);
    console.log(`Remaining time: ${remainingMinutes} minutes`);

    if (exceededMinutes > 0) {
      console.log(`Exceeded time: ${exceededMinutes} minutes`);
    }

    console.log(`Created: ${createdDate}`);
  });

  console.log("\n================================");
  console.log(`Total tasks: ${getTaskCount(taskList)}`);
  console.log("================================");
}
 */
// Count all tasks or the tasks in a supplied list.
function getTaskCount(taskList: Task[] = tasks): number {
  return taskList.length;
}

// Display application statistics
/* function displayStatistics(): void {
  const totalTasks = getTaskCount();
  const completedTasks = getCompletedTasks().length;
  const pendingTasks = totalTasks - completedTasks;
  // Avoid division by zero (0/0 produces NaN) and display 0% when there are no tasks.
  const completionRate =
    totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  console.log(`
================================
          STATISTICS
================================

Total tasks: ${totalTasks}
Completed: ${completedTasks}
Pending: ${pendingTasks}
Completion rate: ${completionRate.toFixed(0)}%

================================
`);
}
 */
// Create an independent copy of all tasks.
// structuredClone() copies the task objects too. [...tasks] would share them.
function getBackup(): Task[] {
  return structuredClone(tasks);
}

function createTaskCard(task: Task): HTMLLIElement {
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

  const time = document.createElement("div");
  time.classList.add("task-time");

  const timeDifference = task.estimatedMinutes - task.spentMinutes;
  const remainingMinutes = Math.max(0, timeDifference);
  const exceededMinutes = Math.max(0, -timeDifference);

  const estimatedTime = document.createElement("span");
  estimatedTime.textContent = `Estimated: ${task.estimatedMinutes} min`;

  const spentTime = document.createElement("span");
  spentTime.textContent = `Spent: ${task.spentMinutes} min`;

  const remainingTime = document.createElement("span");
  remainingTime.textContent = `Remaining: ${remainingMinutes} min`;

  time.append(estimatedTime, spentTime, remainingTime);

  if (exceededMinutes > 0) {
    const exceededTime = document.createElement("span");
    exceededTime.classList.add("time-exceeded");
    exceededTime.textContent = `Exceeded: ${exceededMinutes} min`;

    time.append(exceededTime);
  }

  taskCard.append(time);

  const meta = document.createElement("div");
  meta.classList.add("task-meta");

  const priority = document.createElement("span");
  priority.classList.add("badge", `priority-${task.priority}`);
  priority.textContent = `${getPriorityLabel(task.priority)}`;

  const status = document.createElement("span");
  status.classList.add("badge", `status-${task.status}`);
  status.textContent = getStatusLabel(task.status);
  meta.append(priority, status);


  taskCard.append(meta);

  return taskCard;
}

function renderTasks(taskList: Task[] = tasks) {
  const taskListElement = document.querySelector("#task-list");

  const emptyState = document.querySelector<HTMLElement>("#empty-state");
  emptyState;

  if (!taskListElement || !emptyState) {
    return;
  }

  taskListElement.replaceChildren();

  emptyState.hidden = taskList.length !== 0;

  taskList.forEach((task) => {
    const taskCard = createTaskCard(task);
    taskListElement.append(taskCard);
  });

  /*  taskList.forEach((task) => {   // Temporary card before the function createTaskCard was created.
    const taskCard = document.createElement("li");
    taskCard.classList.add("task-card");
    taskCard.textContent = task.title;
    taskListElement.append(taskCard);
  }); */
}

function renderStatistics(): void {
  const totalTasks = getTaskCount();

  const completedTasks = getCompletedTasks().length;

  const totalElement = document.querySelector("#total-tasks");

  const completedElement = document.querySelector("#completed-tasks");

  if (totalElement) {
    totalElement.textContent = String(totalTasks);
  }

  if (completedElement) {
    completedElement.textContent = String(completedTasks);
  }
}

// ========================================
// Application
// ========================================

/* displayTasks();
displayStatistics(); */

const firstTask = addTask(
  "Learn TypeScript",
  "high",
  60,
  "Practise TypeScript fundamentals",
);

const secondTask = addTask(
  "Practice CSS3",
  "high",
  90,
  "Practice Flexbox and Grid",
);

const thirdTask = addTask("Learn Git", "low", 30);
thirdTask && (thirdTask.estimatedMinutes = 60);
thirdTask && (thirdTask.priority = "medium");
thirdTask && (thirdTask.description = "The Fundamentals of Git");

const fourthTask = addTask(
  "Update portfolio",
  "medium",
  120,
  "Add recent projects to portfolio",
);

if (secondTask) {
  updateTaskStatus(secondTask.id, "in-progress");
  addSpentTime(secondTask.id, 20);
}

thirdTask &&
  (updateTaskStatus(thirdTask.id, "completed"),
  addSpentTime(thirdTask?.id, 80));

if (fourthTask) {
  updateTaskStatus(fourthTask.id, "completed");
}

/* const totalElement = document.querySelector("#total-tasks");

if (totalElement) {
  totalElement.textContent = String(getTaskCount());
} */

// Generics
/* const completionProgress = document.querySelector<HTMLProgressElement>(
  "#completion-progress",
);
if (completionProgress) {
  completionProgress.value = 50;
}
 */
/* const searchInput = document.querySelector("#task-search");

if(searchInput instanceof HTMLInputElement){
  console.log(searchInput.value);
}
// Generics 
const newTaskButton = document.querySelector<HTMLButtonElement>("#task-search");
const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
const taskForm = document.querySelector<HTMLFormElement>("#task-form");
const completionProgress = document.querySelector<HTMLProgressElement>("#completion-progress");
[newTaskButton, statusFilter, taskForm, completionProgress]
  .forEach(element => console.log(element)); */

/* const totalElement = document.querySelector("#total-tasks");

if (totalElement) {
  totalElement.textContent = String(getTaskCount());
}

const heading = document.querySelector("h1");

const title = heading?.textContent?? "unknown title";
console.log (title); */
/* const heading = document.querySelector("h1");
 const input = document.querySelector("input");
 const button = document.querySelector("button"); 

if (heading) {
  heading.textContent = "A Typescript Tracker";
} */
/* 
function updateHeading(): void {
  const heading = document.querySelector("h1");
  if (!heading) {
    return;
  }
  heading.textContent = "A Typescript Tracker";
} */

/* const heading = document.querySelector("h1");

if (heading) {
  heading.classList.add("highlight");
}

heading?.classList.add("highlight");

 */
/*const taskListElement = document.querySelector("#task-list");

if (taskListElement) {
   const firstListElement = document.createElement("li");
  firstListElement.textContent = "Learn Typescript  ";

  const secondListElement = document.createElement("li");
  secondListElement.textContent = "Practise CSS";

  const thirdListElement = document.createElement("li");
  thirdListElement.textContent = "Learn Git";

  taskListElement.append(firstListElement);
  taskListElement.append(secondListElement);
  taskListElement.prepend(thirdListElement); 

  const taskCard = document.createElement("li");
  taskCard.classList.add("task-card");

  const title = document.createElement("h3");
  title.textContent = "Learn TypeScript";

  const description = document.createElement("p");
  description.textContent = "Practise Typescript fundamentals";
  description.classList.add("task-description");

  taskCard.append(title, description);
  taskListElement.append(taskCard);
}

if(taskListElement){
  taskListElement.replaceChildren();
} */

/*  renderTasks();
renderTasks(getCompletedTasks());
renderTasks(getPendingTasks());
renderTasks(getSortedTasks());
renderTasks(searchTasks("learn"));
renderTasks([]);
*/
renderStatistics();
renderTasks(getSortedTasks());
