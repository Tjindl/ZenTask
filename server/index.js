require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const taskService = require('./services/taskService');
const { sendReminderEmail, verifyEmailConfig } = require('./services/emailService');
const config = require('./config/config');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Initialize email service
verifyEmailConfig().catch(console.error);

// Schedule reminder checks
cron.schedule(config.reminderCheck.cronSchedule, async () => {
  console.log('Checking for due reminders...', new Date().toISOString());
  
  const dueReminders = taskService.getDueReminders();
  for (const { todo, reminders } of dueReminders) {
    for (const reminder of reminders) {
      try {
        await sendReminderEmail(todo, reminder);
        taskService.markReminderNotified(todo.id, reminder.email);
        console.log(`Reminder sent for task "${todo.text}" to ${reminder.email}`);
      } catch (error) {
        console.error(`Failed to send reminder for task "${todo.text}":`, error);
      }
    }
  }
});

// API Routes
app.get('/api/todos', (req, res) => {
  try {
    const todos = taskService.getAllTasks();
    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/todos', (req, res) => {
  try {
    const todo = taskService.createTask(req.body);
    res.status(201).json(todo);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.patch('/api/todos/:id', (req, res) => {
  try {
    const todo = taskService.updateTask(req.params.id, req.body);
    res.json(todo);
  } catch (error) {
    if (error.message === 'Todo not found') {
      res.status(404).json({ message: error.message });
    } else {
      res.status(400).json({ message: error.message });
    }
  }
});

app.delete('/api/todos/:id', (req, res) => {
  try {
    const result = taskService.deleteTask(req.params.id);
    res.json(result);
  } catch (error) {
    if (error.message === 'Todo not found') {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({ message: error.message });
    }
  }
});

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});