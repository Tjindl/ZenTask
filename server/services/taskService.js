// Store tasks in memory
let todos = [];

/**
 * Validates that all reminder times are before the task deadline
 * @param {Date} deadline - The task's deadline
 * @param {Array} reminders - Array of reminder objects with reminderTime
 * @returns {boolean} True if all reminders are valid, false otherwise
 */
function validateReminderTimes(deadline, reminders) {
  if (!reminders) return true;
  
  const deadlineDate = new Date(deadline);
  return !reminders.some(
    reminder => new Date(reminder.reminderTime) > deadlineDate
  );
}

const taskService = {
  /**
   * Retrieves all tasks from memory
   * @returns {Array} Array of todo task objects
   */
  getAllTasks() {
    return todos;
  },

  /**
   * Creates a new task with optional email reminders
   * @param {Object} params - Task creation parameters
   * @param {string} params.text - The task description
   * @param {Date} params.deadline - When the task is due
   * @param {Array} [params.emailReminders] - Optional array of email reminders
   * @returns {Object} The created task object
   * @throws {Error} If reminder times are invalid
   */
  createTask({ text, deadline, emailReminders }) {
    if (!validateReminderTimes(deadline, emailReminders)) {
      throw new Error('Reminder times cannot be later than the deadline');
    }

    const todo = {
      id: Date.now().toString(),
      text,
      deadline,
      completed: false,
      emailReminders: emailReminders || []
    };
    todos.push(todo);
    return todo;
  },

  /**
   * Updates an existing task by ID
   * @param {string} id - The task ID to update
   * @param {Object} updates - The fields to update
   * @returns {Object} The updated task object
   * @throws {Error} If task not found or reminder times are invalid
   */
  updateTask(id, updates) {
    const index = todos.findIndex(todo => todo.id === id);
    if (index === -1) {
      throw new Error('Todo not found');
    }

    if (updates.deadline || updates.emailReminders) {
      const deadlineDate = new Date(updates.deadline || todos[index].deadline);
      const reminders = updates.emailReminders || todos[index].emailReminders;
      
      if (!validateReminderTimes(deadlineDate, reminders)) {
        throw new Error('Reminder times cannot be later than the deadline');
      }
    }

    todos[index] = {
      ...todos[index],
      ...updates,
      id: todos[index].id
    };
    return todos[index];
  },

  /**
   * Deletes a task by ID
   * @param {string} id - The task ID to delete
   * @returns {Object} Success message
   * @throws {Error} If task not found
   */
  deleteTask(id) {
    const index = todos.findIndex(todo => todo.id === id);
    if (index === -1) {
      throw new Error('Todo not found');
    }

    todos = todos.filter(todo => todo.id !== id);
    return { message: 'Todo deleted' };
  },

  /**
   * Gets all due reminders that haven't been sent yet
   * @returns {Array} Array of objects containing todo and its due reminders
   */
  getDueReminders() {
    const now = new Date();
    return todos.reduce((acc, todo) => {
      if (!todo.completed && todo.emailReminders) {
        const dueReminders = todo.emailReminders.filter(
          reminder => !reminder.notified && new Date(reminder.reminderTime) <= now
        );
        if (dueReminders.length > 0) {
          acc.push({ todo, reminders: dueReminders });
        }
      }
      return acc;
    }, []);
  },

  /**
   * Marks a specific reminder as notified for a task
   * @param {string} todoId - The task ID
   * @param {string} reminderEmail - The email address of the reminder
   */
  markReminderNotified(todoId, reminderEmail) {
    const todo = todos.find(t => t.id === todoId);
    if (todo && todo.emailReminders) {
      const reminder = todo.emailReminders.find(r => r.email === reminderEmail);
      if (reminder) {
        reminder.notified = true;
      }
    }
  }
};

module.exports = taskService;