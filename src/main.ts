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
  return tasks.find(task => task.id === id);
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

// Mark the task with the given ID as completed.
function completeTask(id: string): void {
  const task = getTaskById(id);

  if (!task) {
    console.log("Task not found!");
    return;
  }

  task.isCompleted = true;
  console.log(`Task completed: ${task.title}`);
}

// Mark the task with the given ID as pending.
function reopenTask(id: string): void {
  const task = getTaskById(id);

  if (!task) {
    console.log("Task not found!");
    return;
  }

  task.isCompleted = false;
  console.log(`Task reopened: ${task.title}`);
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
  console.log(`Time added to ${task.title}. Total: ${task.spentMinutes} minutes.`);
}

// Remove a task by its ID.
function removeTask(id: string): void {
    const index = tasks.findIndex(
        (task) => task.id === id
    );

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
    return tasks.toSorted(
        (a, b) => a.title.localeCompare(b.title)
    );
}

// Get a readable label´s priority.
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

// Get a readable label's completion status. 
// Needs to be used by displayTasks() for instance.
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
    const remainingMinutes = Math.max(
      0,
      task.estimatedMinutes - task.spentMinutes
    );

    const exceededMinutes = task.spentMinutes - task.estimatedMinutes;

    const createdDate = new Date(task.createdAt)
      .toLocaleDateString("sv-SE");

    console.log(`\n${index + 1}. ${task.title}`);
    console.log("--------------------------------");
    console.log(`Description: ${task.description ?? "No description provided"}`);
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
  console.log(`Total tasks: ${taskList.length}`);
  console.log("================================");
}

// ========================================
// Application
// ========================================
addTask("Learn TypeScript", 3, 60, "Practice TypeScript fundamentals");
addTask("Practice CSS", 2, 45);
addTask("Learn Git", 1, 30);

/*
addTask("Learn Git", 3, 60, "The fundamentals of Git");
addTask("", 2, 30);
addTask("   ", 2, 30);
addTask("Invalid priority", 5, 30);
addTask("Invalid time", 2, -10);


console.log(getTaskById("missing-id"));
*/

// Get the first tas in the array.
const firstTask = tasks[0];

// Test finding, updating, completing, reopening, tracking time, displaying and removing the first task.
if (firstTask) {
  console.log(getTaskById(firstTask.id));

  console.log("Description before update:", firstTask.description);
  updateTask(firstTask.id, "Learn TypeScript Basics", 2, 60);
  console.log("Description after update:", firstTask.description);

  completeTask(firstTask.id);
  console.log(firstTask.isCompleted);

  reopenTask(firstTask.id);
  console.log(firstTask.isCompleted);

  addSpentTime(firstTask.id, 20);
  addSpentTime(firstTask.id, 45);
  addSpentTime(firstTask.id, -10);
  console.log("Total spent minutes:", firstTask.spentMinutes);

  displayTasks();

  console.log("Before remove:", getTasks());
  removeTask(firstTask.id);
  console.log("After remove:", getTasks());
}

removeTask("missing-id");

console.log(searchTasks("learn"));
console.log(searchTasks("LEARN"));
console.log(searchTasks("something else"));

const nextTask = getTasks()[0];

if (nextTask) {
  completeTask(nextTask.id);
}

console.log("Completed:", getCompletedTasks().map((task) => task.title));
console.log("Pending:", getPendingTasks().map((task) => task.title));

const originalTitles = getTasks().map((task) => task.title);
const sortedTitles = getSortedTasks().map((task) => task.title);
const titlesAfterSorting = getTasks().map((task) => task.title);

console.log("Before sorting:", originalTitles);
console.log("Sorted:", sortedTitles);
console.log("After sorting:", titlesAfterSorting);

// Display the priority of a single task.
console.log(getPriorityLabel(1));
console.log(getPriorityLabel(2));
console.log(getPriorityLabel(3));
console.log(getPriorityLabel(4));

// THe function is not usable on its own.
console.log(getStatusLabel(true));
console.log(getStatusLabel(false));

// Display all tasks
displayTasks();

// Display search results
displayTasks(searchTasks("learn"));

// Display completed tasks
displayTasks(getCompletedTasks());

// Display pending tasks
displayTasks(getPendingTasks());

// Display sorted tasks
displayTasks(getSortedTasks());

// Display an empty list
displayTasks([]);
