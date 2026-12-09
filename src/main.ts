// Clear the consoleconsole.log("\x1Bc");

const appName = "Task Tracker";
const appVersion= "1.0.0";
const taskTitle= "Learn TypeScript";
const taskDescription = "Practice TypeScript fundamentals";

/* MONDAY 7 & TUESDAY 8 */

/* const priority: number = 3;
const estimatedMinutes = 60;
let spentMinutes = 75;
let isCompleted = false;


let remainingTime = estimatedMinutes - spentMinutes;
let timeUsed = (spentMinutes/estimatedMinutes) * 100;    
let priorityLabel = "";
let taskStatus=""; */

/*
// Vanlig uppgift
const priority: number = 2;
const estimatedMinutes = 60;
let spentMinutes = 20;
let isCompleted = false;

// Brådskande uppgift
const priority: number = 3;
const estimatedMinutes = 60;
let spentMinutes = 20;
let isCompleted = false;

// Överskriden tid
const priority: number = 2;
const estimatedMinutes = 60;
let spentMinutes = 75;
let isCompleted = false;

// Ingen tid kvar
const priority: number = 1;
const estimatedMinutes = 60;
let spentMinutes = 60;
let isCompleted = false;

// Slutförd uppgift
const priority: number = 3;
const estimatedMinutes = 60;
let spentMinutes = 45;
let isCompleted = true;

// Ogiltig prioritet
const priority: number = 5;
const estimatedMinutes = 60;
let spentMinutes = 20;
let isCompleted = false;

// Flera varningar
const priority: number = 3;
const estimatedMinutes = 60;
let spentMinutes = 75;
let isCompleted = false;

// Tom titel
const taskTitle = "";

// Tom beskrivning
const taskDescription = "";

// Ingen nedlagd tid
let spentMinutes = 0;
*/
/* 
switch (priority) {
    case 1:
        priorityLabel = "Low";
        break;
    case 2:
        priorityLabel = "Medium";
        break;
    case 3:
        priorityLabel = "High";
        break;
    default:
        priorityLabel = "Unknown";
}

taskStatus = isCompleted ? "Completed" : "Not Completed";


console.log(`======================`);
console.log(`${appName} - ${appVersion}`);
console.log(`======================`);
console.log() // Add a blank line for better readability
console.log(`Title: ${taskTitle}`);
console.log(`Description: ${taskDescription}`);
console.log() // Add a blank line for better readability
console.log(`Priority: ${priorityLabel}`);
console.log(`Task status: ${taskStatus}`);
console.log() // Add a blank line for better readability
console.log(`--------------------------------`);
console.log(`Time information`);
console.log(`--------------------------------`);
console.log();
console.log(`Estimated time used: ${estimatedMinutes} minutes`);
console.log(`Spent time: ${spentMinutes} minutes`);
console.log(`Remaining time ${remainingTime} minutes`);
console.log(`Time used: ${timeUsed.toFixed(2)} %`);
console.log() // Add a blank line for better readability
console.log(`======================`);
console.log() // Add a blank line for better readability

if (priorityLabel === "High" && !isCompleted) {
    console.log(`Warning: This task has high priority!`);
}

if (spentMinutes > estimatedMinutes) {
    console.log(`Warning: Estimated time exceeded!`);
} else if (spentMinutes === estimatedMinutes && !isCompleted) {
    console.log(`Warning: No estimated time remaining!`);
}

if (isCompleted) {
    console.log(`Great job! This task is completed.`);
}
*/
/* WEDNESDAY 9 */

//2. Create an array with tasks
/* console.log(`2. Create an array with tasks`);

const tasks: string[] = [
    "Learn TypeScript",
    "Practice CSS",
    "Learn Git",
    "Update portfolio",
    "Read documentation",
];

console.log(tasks);
console.log();
 */
// 3. Add a task.
/* const newTask = "Learn React";

if (!tasks.includes(newTask)) {
    tasks.push(newTask);
    console.log(`Task added: ${newTask}`);
} else {
    console.log("Task already exists!");
}

console.log(tasks);
console.log( ); */

// 4. Remove a task
/* const taskToRemove = "Practice CSS";
const indexToRemove = tasks.indexOf(taskToRemove);

console.log(`// 4. Remove a task`);
console.log();

if (indexToRemove !== -1) {
    tasks.splice(indexToRemove, 1);
    console.log(`Task removed: ${taskToRemove}`);
} else {
    console.log("Task not found!");
}
console.log( );

console.log(`Tasks after removal:`);

console.log(tasks);
console.log(); */

// 5. Search for a task
/* let searchTask = "Learn Git";

console.log(`Search: ${searchTask}`);

if (tasks.includes(searchTask)) {
    console.log("Result: Task found!");
} else {
    console.log("Result: Task not found!");
}

searchTask = "Learn Python";

console.log(`Search: ${searchTask}`);

if (tasks.includes(searchTask)) {
    console.log("Result: Task found!");
} else {
    console.log("Result: Task not found!");
}

// 6. Show all tasks
console.log();
console.log("================================");
console.log("          TASK TRACKER");
console.log("================================");
console.log();

for (let i = 0; i < tasks.length; i++) {
    console.log(`${i + 1}. ${tasks[i]}`);
}

console.log();
console.log("--------------------------------");
console.log(`Total tasks: ${tasks.length}`);
console.log("================================");
 */
// 7. Handle an empty task list
//const tasks: string[] = [];

/* const tasks: string[] = [ // If we want to test the for loop.
    "Learn TypeScript",
    "Practice CSS",
    "Learn Git",
    "Update portfolio",
    "Read documentation",
]; */
/* 
console.log("================================");
console.log("          TASK TRACKER");
console.log("================================");
console.log();

if (tasks.length === 0) {
    console.log("No tasks available.");
} else {
    for (let i = 0; i < tasks.length; i++) {
        console.log(`${i + 1}. ${tasks[i]}`);
    }
}

console.log();
console.log("--------------------------------");
console.log(`Total tasks: ${tasks.length}`);
console.log("================================");
 */

//8. Create a copy of the tasklist
 /* const tasks: string[] = [ // If we want to test the for loop.
    "Learn TypeScript",
    "Learn Git"
    
]; 
const backupTasks: string[] = [...tasks];

backupTasks.push("Learn Python");

console.log();
console.log("Original tasks:");
console.log(tasks);
console.log();
console.log("Backup tasks:");
console.log(backupTasks); */

// 9. Test the program

const testTasks: string[] = ["Learn TypeScript", "Learn Git"];

// Add a new task
let testTask = "Learn React";
if (!testTasks.includes(testTask)) {
    testTasks.push(testTask);
    console.log(`Task added: ${testTask}`);
} else {
    console.log("Task already exists!");
}

// Add a task that already exists
testTask = "Learn Git";
if (!testTasks.includes(testTask)) {
    testTasks.push(testTask);
    console.log(`Task added: ${testTask}`);
} else {
    console.log("Task already exists!");
}
console.log(testTasks);

// Remove an existing task
testTask = "Learn React";
let testIndex = testTasks.indexOf(testTask);
if (testIndex !== -1) {
    testTasks.splice(testIndex, 1);
    console.log(`Task removed: ${testTask}`);
} else {
    console.log("Task not found!");
}

// Remove a task that does not exist
testTask = "Learn Java";
testIndex = testTasks.indexOf(testTask);
if (testIndex !== -1) {
    testTasks.splice(testIndex, 1);
    console.log(`Task removed: ${testTask}`);
} else {
    console.log("Task not found!");
}
console.log(testTasks);

// Search finds a task 
testTask = "Learn Git";
if (testTasks.includes(testTask)) {
    console.log(`Search: ${testTask} - Task found`);
} else {
    console.log(`Search: ${testTask} - Task not found`);
}

//
testTask = "Learn Python";
if (testTasks.includes(testTask)) {
    console.log(`Search: ${testTask} - Task found`);
} else {
    console.log(`Search: ${testTask} - Task not found`);
}

// Array with only one task
testTasks.splice(testTasks.indexOf("Learn Git"), 1);
console.log("One task:");
console.log(testTasks);
console.log(`Total tasks: ${testTasks.length}`);

// Empty array
testTasks.splice(0, testTasks.length);
console.log("Empty array:");
if (testTasks.length === 0) {
    console.log("No tasks available.");
}

// Copy changes without affecting the original
testTasks.push("Learn TypeScript", "Learn Git");
const testCopy: string[] = [...testTasks];
testCopy.push("Learn Python");
console.log("Original:", testTasks);
console.log("Copy:", testCopy);

// Reset the array for the next lesson
testTasks.splice(0, testTasks.length);
testTasks.push("Learn TypeScript", "Practice CSS", "Learn Git");
console.log("Reset tasks:", testTasks);

//