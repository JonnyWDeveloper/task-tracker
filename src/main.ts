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
const tasks: Task[] = [];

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
  console.log(`Task status updated to ${getStatusLabel(status)}: ${task.title}`);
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
function displayTasks(taskList: Task[] = tasks): void {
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

// Count all tasks or the tasks in a supplied list.
function getTaskCount(taskList: Task[] = tasks): number {
  return taskList.length;
}

// Display application statistics
function displayStatistics(): void {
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

// Create an independent copy of all tasks.
// structuredClone() copies the task objects too. [...tasks] would share them.
function getBackup(): Task[] {
  return structuredClone(tasks);
}

// ========================================
// Application
// ========================================

// Test empty task list
displayTasks();
displayStatistics();

// Create tasks
const firstTask = addTask(
  "Learn TypeScript",
  "high",
  60,
  "Practice TypeScript fundamentals",
);

const secondTask = addTask("Practice CSS", "medium", 45);

const thirdTask = addTask("Learn Git", "low", 30);

addTask("Update portfolio", "medium", 90, "Add new projects");
addTask("Read documentation", "low", 20, "Read about arrays");

// Test invalid input
addTask("", "low", 30);
addTask("   ", "medium", 30);
addTask("Invalid time", "medium", -10);
addTask("Zero time", "high", 0);
addTask("Invalid number", "low", NaN);
addTask("Infinite time", "low", Infinity);

// Display all tasks
displayTasks();

// Test finding and changing task status
if (firstTask) {
  // Find task by ID
  console.log(getTaskById(firstTask.id));

  // Test all three statuses
  updateTaskStatus(firstTask.id, "in-progress");
  updateTaskStatus(firstTask.id, "completed");
  updateTaskStatus(firstTask.id, "todo");

  // Register spent time
  addSpentTime(firstTask.id, 20);
  addSpentTime(firstTask.id, 50);

  // Test invalid spent time
  addSpentTime(firstTask.id, -10);

  // Complete task
  updateTaskStatus(firstTask.id, "completed");
}

// Update second task
if (secondTask) {
  updateTask(
    secondTask.id,
    "Practice modern CSS",
    "high",
    90,
    "Practice Flexbox and Grid",
  );

  // Start working on the task
  updateTaskStatus(secondTask.id, "in-progress");

  // Register spent time
  addSpentTime(secondTask.id, 20);
}

// Display updated tasks
displayTasks();

// Remove task
if (thirdTask) {
  removeTask(thirdTask.id);
}

// Test missing IDs
console.log(getTaskById("missing-id"));
updateTask("missing-id", "Test", "medium", 30);
updateTaskStatus("missing-id", "completed");
addSpentTime("missing-id", 15);
removeTask("missing-id");

// Test search
displayTasks(searchTasks("learn"));
displayTasks(searchTasks("LEARN"));
displayTasks(searchTasks("typescript"));
displayTasks(searchTasks("something else"));

// Filter tasks by status
displayTasks(getTasksByStatus("todo"));
displayTasks(getTasksByStatus("in-progress"));
displayTasks(getTasksByStatus("completed"));

// Display completed tasks
displayTasks(getCompletedTasks());

// Display pending tasks
displayTasks(getPendingTasks());

// Display sorted tasks
displayTasks(getSortedTasks());

// Test priority labels
console.log(getPriorityLabel("low"));
console.log(getPriorityLabel("medium"));
console.log(getPriorityLabel("high"));

// Test status labels
console.log(getStatusLabel("todo"));
console.log(getStatusLabel("in-progress"));
console.log(getStatusLabel("completed"));

// Test task count
console.log("Total tasks:", getTaskCount());
console.log("Completed:", getTaskCount(getCompletedTasks()));
console.log("Pending:", getTaskCount(getPendingTasks()));
console.log("Empty list:", getTaskCount([]));

// Display statistics
displayStatistics();

// Create an independent backup
const backupTasks = getBackup();
const backupTask = backupTasks[0];

// Modify the backup
if (backupTask) {
  backupTask.title = "Modified backup task";
}

// Compare original and backup
console.log("Original tasks:", getTasks());
console.log("Backup tasks:", backupTasks);

// Type checking
// addTask("Invalid priority", "urgent", 30);
// updateTaskStatus("some-id", "finished");
