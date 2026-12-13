// ========================================
// Types
// ========================================
type Task = {
  id: string;
  title: string;
  description?: string;
  priority: number;
  isCompleted: boolean;
  estimatedMinutes: number;
  spentMinutes: number;
  createdAt: string;
};

// ========================================
// Data
// ========================================
const tasks: Task[] = [];

// ========================================
// Functions
// ========================================

// Check that the title, priority, and estimated time are valid.
function validateTask(
  title: string,
  priority: number,
  estimatedMinutes: number,
): boolean {
  if (title.trim() === "") {
    console.log("Task title cannot be empty!\n");
    return false;
  }

  if (![1, 2, 3].includes(priority)) {
    console.log("Priority must be 1, 2 or 3!\n");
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
  priority: number,
  estimatedMinutes: number,
  description?: string,
): Task | undefined {
  if (!validateTask(title, priority, estimatedMinutes)) {
    return undefined;
  }

  const task: Task = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description,
    priority,
    isCompleted: false,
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
  priority: number,
  estimatedMinutes: number,
  description?: string,
): void {
  const task = getTaskById(id);

  if (!task) {
    console.log("Task not found!");
    return;
  }

  if (!validateTask(title, priority, estimatedMinutes)) {
    return;
  }

  task.title = title.trim();
  task.priority = priority;
  task.estimatedMinutes = estimatedMinutes;

  if (description === undefined) {
    delete task.description;
  } else {
    task.description = description;
  }

  console.log(`Task updated: ${task.title}`);
}

// Update the completion status of a task.
function setTaskStatus(id: string, isCompleted: boolean): void {
  const task = getTaskById(id);

  if (!task) {
    console.log("Task not found!");
    return;
  }

  task.isCompleted = isCompleted;
  const action = isCompleted ? "completed" : "reopened";
  console.log(`Task ${action}: ${task.title}`);
}

// Mark the task with the given ID as completed.
function completeTask(id: string): void {
  setTaskStatus(id, true);
}

// Mark the task with the given ID as pending.
function reopenTask(id: string): void {
  setTaskStatus(id, false);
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

  const removedTask = tasks[index];
  tasks.splice(index, 1);
  console.log(`Task removed: ${removedTask.title}`);
}

// Find tasks whose titles contain the search text, ignoring case.
function searchTasks(query: string): Task[] {
  const lowerCaseQuery = query.toLowerCase();

  return tasks.filter((task) =>
    task.title.toLowerCase().includes(lowerCaseQuery),
  );
}

// Return the completed tasks.
function getCompletedTasks(): Task[] {
  return tasks.filter((task) => task.isCompleted);
}

// Return the tasks that are still pending.
function getPendingTasks(): Task[] {
  return tasks.filter((task) => !task.isCompleted);
}

// Return a copy of the task list sorted alphabetically by title.
function getSortedTasks(): Task[] {
  return tasks.toSorted((a, b) => a.title.localeCompare(b.title));
}

// Convert a numeric priority to a readable label.
function getPriorityLabel(priority: number): string {
  switch (priority) {
    case 1:
      return "Low";
    case 2:
      return "Medium";
    case 3:
      return "High";
    default:
      return "Unknown";
  }
}

// Return a readable label for the task's completion status.
function getStatusLabel(isCompleted: boolean): string {
  return isCompleted ? "Completed" : "Not completed";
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
    const timeDifference = task.estimatedMinutes - task.spentMinutes;
    const remainingMinutes = Math.max(0, timeDifference);
    const exceededMinutes = Math.max(0, -timeDifference);

    const createdDate = new Date(task.createdAt).toLocaleDateString("sv-SE");

    console.log(`\n${index + 1}. ${task.title}`);
    console.log("--------------------------------");
    console.log(
      `Description: ${task.description?.trim() || "No description provided"}`,
    );
    console.log(`Priority: ${getPriorityLabel(task.priority)}`);
    console.log(`Status: ${getStatusLabel(task.isCompleted)}`);
    console.log(`Estimated time: ${task.estimatedMinutes} minutes`);
    console.log(`Spent time: ${task.spentMinutes} minutes`);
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
  3,
  60,
  "Practice TypeScript fundamentals",
);

const secondTask = addTask("Practice CSS", 2, 45, "Practice Flexbox and Grid");

const thirdTask = addTask("Learn Git", 1, 30);

addTask("Update portfolio", 2, 90, "Add new projects");
addTask("Read documentation", 1, 20, "Read about arrays");

// Test invalid input
addTask("", 2, 30);
addTask("   ", 2, 30);
addTask("Invalid priority", 5, 30);
addTask("Invalid time", 2, -10);

// Display all tasks
displayTasks();

// Test finding, updating and changing task status
if (firstTask) {
  // Find task by ID
  console.log(getTaskById(firstTask.id));

  // Update task
  updateTask(firstTask.id, "Learn TypeScript Basics", 3, 60);

  // Complete and reopen task
  completeTask(firstTask.id);
  reopenTask(firstTask.id);

  // Register spent time
  addSpentTime(firstTask.id, 20);
  addSpentTime(firstTask.id, 50);

  // Test invalid spent time
  addSpentTime(firstTask.id, -10);

  // Complete task
  completeTask(firstTask.id);
}

// Register time on another task
if (secondTask) {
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
updateTask("missing-id", "Test", 2, 30);
completeTask("missing-id");
reopenTask("missing-id");
addSpentTime("missing-id", 15);
removeTask("missing-id");

// Test search
displayTasks(searchTasks("learn"));
displayTasks(searchTasks("LEARN"));
displayTasks(searchTasks("typescript"));
displayTasks(searchTasks("something else"));

// Display completed tasks
displayTasks(getCompletedTasks());

// Display pending tasks
displayTasks(getPendingTasks());

// Display sorted tasks
displayTasks(getSortedTasks());

// Test priority labels
console.log(getPriorityLabel(1));
console.log(getPriorityLabel(2));
console.log(getPriorityLabel(3));
console.log(getPriorityLabel(4));

// Test status labels
console.log(getStatusLabel(true));
console.log(getStatusLabel(false));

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
