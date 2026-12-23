/* Chromium Storage Service (manages Local Storage outside the renderer):
1. Your code serializes data to a JSON string and calls localStorage.setItem("task-tracker-tasks", json).
2. The renderer sends the key/value to the Storage Service, which isolates data by origin.
3. In Chromium's LevelDB backend, the database key is shaped like:
   _ + origin + NUL (\x00) + [encoding byte] + your key
   For example: _http://localhost:5500\x00\x01task-tracker-tasks
4. The database value is [encoding byte] + your JSON string.
   LevelDB persists records in binary database files (.ldb / .log), not .json files.
   When the origin loads, Chromium reads its map into memory so getItem() returns synchronously. */
// localStorage key for saving tasks.
const STORAGE_KEY = "task-tracker-tasks";
// LOCAL STORAGE
// Store the current task list in localStorage so it is available after a reload.
export function saveTasks(tasks) {
    try {
        const json = JSON.stringify(tasks);
        localStorage.setItem(STORAGE_KEY, json);
        return true;
    }
    catch (error) {
        console.log("Could not save tasks:", error);
        return false;
    }
}
// LOCAL STORAGE
// Read the saved task list. U an empty list if storage is missing or invalid.
export function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);
        if (savedTasks === null) {
            return [];
        }
        const parsedTasks = JSON.parse(savedTasks);
        if (!Array.isArray(parsedTasks)) {
            throw new Error("Stored tasks must be an array");
        }
        return parsedTasks;
    }
    catch (error) {
        console.log("Could not load tasks: ", error);
        return [];
    }
}
//# sourceMappingURL=storage.js.map