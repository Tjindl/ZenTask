const express = require('express');
const router = express.Router();
const Todo = require('../models/Todo');
const auth = require('../middleware/auth');

// Protect all todo routes with authentication
router.use(auth);

/**
 * Get User's Todos Endpoint
 * GET /api/todos
 * Retrieves all todos for the authenticated user
 * Sorted by deadline date
 */
router.get('/', async (req, res) => {
  try {
    const todos = await Todo.find({ userId: req.userId }).sort('deadline');
    res.json(todos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * Create Todo Endpoint
 * POST /api/todos
 * Creates a new todo for the authenticated user
 * Requires text and deadline in request body
 * Returns the created todo
 */
router.post('/', async (req, res) => {
  try {
    const todo = new Todo({
      text: req.body.text,
      deadline: req.body.deadline,
      userId: req.userId
    });
    const newTodo = await todo.save();
    res.status(201).json(newTodo);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/**
 * Update Todo Endpoint
 * PATCH /api/todos/:id
 * Updates specified fields of a todo
 * Can update text, completion status, and deadline
 * Verifies todo belongs to authenticated user
 */
router.patch('/:id', async (req, res) => {
  try {
    const todo = await Todo.findOne({ _id: req.params.id, userId: req.userId });
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    if (req.body.text) todo.text = req.body.text;
    if (req.body.completed !== undefined) todo.completed = req.body.completed;
    if (req.body.deadline) todo.deadline = req.body.deadline;

    const updatedTodo = await todo.save();
    res.json(updatedTodo);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/**
 * Delete Todo Endpoint
 * DELETE /api/todos/:id
 * Removes a todo permanently
 * Verifies todo belongs to authenticated user
 * Returns success message on completion
 */
router.delete('/:id', async (req, res) => {
  try {
    const todo = await Todo.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }
    res.json({ message: 'Todo deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;