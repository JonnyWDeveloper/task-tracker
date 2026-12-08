// Clear the consoleconsole.log("\x1Bc");

const appName = "Task Tracker";
const appVersion= "1.0.0";
const taskTitle= "Learn TypeScript";
const taskDescription = "Practice TypeScript fundamentals";

const priority: number = 3;
const estimatedMinutes = 60;
let spentMinutes = Add task warning messages and dev tooling

- Add conditional warnings in main.ts for high priority, exceeded
  estimated time, no time remaining, and task completion
- Combine mutually exclusive time checks into if/else if while keeping
  independent conditions (priority, completion) as separate ifs so
  multiple relevant messages can display together
- Add commented reference block with test scenario values (priority,
  time, completion combinations) above the switch statement
- Add "dev" script using concurrently to run tsc --watch and node
  --watch together
- Add concurrently and @types/node as devDependencies;
let isCompleted = false;


let remainingTime = estimatedMinutes - spentMinutes;
let timeUsed = (spentMinutes/estimatedMinutes) * 100;    
let priorityLabel = "";
let taskStatus="";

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

