import { addTask, isTaskStatus, updateTask, validateTask, } from "./tasks.js";
import { closeTaskForm, editingTaskId, formElements, openTaskForm, renderApp, renderTasks, resetButton, showFeedback, showFormError, updateCharacterCounters, } from "./render.js";
// Prevents event handlers from being attached more than once.
let eventsInitialized = false;
// Connects the task form controls to the create and update task actions.
function initializeFormEvents(getVisibleTasks) {
    const { dialog, form, titleInput, descriptionInput, priorityInput, estimatedMinutesInput, editStatusSelect, newTaskButton, cancelTaskButton, } = formElements;
    if (newTaskButton && dialog) {
        newTaskButton.disabled = false;
        newTaskButton.addEventListener("click", () => openTaskForm());
    }
    cancelTaskButton?.addEventListener("click", closeTaskForm);
    titleInput?.addEventListener("input", updateCharacterCounters);
    descriptionInput?.addEventListener("input", updateCharacterCounters);
    dialog?.addEventListener("cancel", (event) => {
        event.preventDefault();
        closeTaskForm();
    });
    if (form &&
        titleInput &&
        descriptionInput &&
        priorityInput &&
        estimatedMinutesInput) {
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            showFormError("");
            showFeedback("");
            const title = titleInput.value.trim();
            const description = descriptionInput.value.trim();
            const priorityValue = priorityInput.value;
            const estimatedMinutes = estimatedMinutesInput.valueAsNumber;
            const status = editStatusSelect.value;
            if (priorityValue !== "low" &&
                priorityValue !== "medium" &&
                priorityValue !== "high") {
                showFormError("Invalid priority!");
                return;
            }
            if (!isTaskStatus(status)) {
                showFormError("Invalid status!");
                return;
            }
            const validationError = validateTask(title, estimatedMinutes, description);
            if (validationError !== null) {
                showFormError(validationError);
                return;
            }
            // Update the selected task when editing; otherwise create a new task.
            const priority = priorityValue;
            let feedbackMessage = "";
            if (editingTaskId !== null) {
                const result = updateTask(editingTaskId, title, priority, estimatedMinutes, description, status);
                if (!result.ok) {
                    showFormError(result.error);
                    return;
                }
                feedbackMessage = `Task "${result.task.title}" updated successfully!`;
            }
            else {
                const result = addTask(title, priority, estimatedMinutes, description, status);
                if (!result.ok) {
                    showFormError(result.error);
                    return;
                }
                feedbackMessage = `Task "${result.task.title}" created successfully!`;
            }
            renderApp(getVisibleTasks());
            closeTaskForm();
            showFeedback(feedbackMessage);
        });
    }
    updateCharacterCounters();
}
// Connects search, filter, sort, reset, and form controls to their handlers.
export function initializeEvents(callbacks) {
    if (eventsInitialized)
        return;
    eventsInitialized = true;
    const { searchInput, statusFilter, priorityFilter, sortOrder } = callbacks.filters;
    // Refresh the task list when the search text changes.
    searchInput?.addEventListener("input", () => renderTasks(callbacks.getVisibleTasks()));
    // Refresh the task list when a filter or sort choice changes.
    for (const select of [statusFilter, priorityFilter, sortOrder]) {
        select?.addEventListener("change", () => renderTasks(callbacks.getVisibleTasks()));
    }
    // Enable controls after their event handlers have been attached.
    for (const control of [searchInput, statusFilter, priorityFilter, sortOrder]) {
        if (control)
            control.disabled = false;
    }
    // Clear all search and filter choices when Reset is clicked.
    if (resetButton.isConnected) {
        resetButton.addEventListener("click", () => {
            if (searchInput)
                searchInput.value = "";
            if (statusFilter)
                statusFilter.value = "all";
            if (priorityFilter)
                priorityFilter.value = "all";
            if (sortOrder)
                sortOrder.value = "default";
            renderTasks(callbacks.getVisibleTasks());
        });
    }
    initializeFormEvents(callbacks.getVisibleTasks);
}
//# sourceMappingURL=events.js.map