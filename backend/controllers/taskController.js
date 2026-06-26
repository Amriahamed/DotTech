const Task = require('../models/Task');
const Activity = require('../models/Activity');

// @desc    Get all tasks for authenticated user
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    const { status, priority, search } = req.query;
    
    // Base query: only tasks belonging to this user
    let query = { user: req.user._id };

    // Apply status filter
    if (status) {
      query.status = status;
    }

    // Apply priority filter
    if (priority) {
      query.priority = priority;
    }

    // Apply search filter (title or description keyword search)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Sort by createdAt desc by default
    const tasks = await Task.find(query).sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error.message);
    return res.status(500).json({ error: 'Server error while fetching tasks' });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Task title is required' });
    }

    if (!dueDate) {
      return res.status(400).json({ error: 'Due date is required' });
    }

    // Create task
    const task = await Task.create({
      title,
      description,
      status: status || 'To Do',
      priority: priority || 'Medium',
      dueDate,
      user: req.user._id,
    });

    // Log Activity
    await Activity.create({
      user: req.user._id,
      username: req.user.username,
      action: 'created',
      taskTitle: task.title,
    });

    return res.status(201).json(task);
  } catch (error) {
    console.error('Error creating task:', error.message);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    return res.status(500).json({ error: 'Server error while creating task' });
  }
};

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Check ownership
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden: You do not own this task' });
    }

    return res.status(200).json(task);
  } catch (error) {
    console.error('Error fetching task by id:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ error: 'Invalid Task ID format' });
    }
    return res.status(500).json({ error: 'Server error while fetching task' });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Check ownership
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden: You do not own this task' });
    }

    // Update fields
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;

    const updatedTask = await task.save();

    // Log Activity
    await Activity.create({
      user: req.user._id,
      username: req.user.username,
      action: 'updated',
      taskTitle: updatedTask.title,
    });

    return res.status(200).json(updatedTask);
  } catch (error) {
    console.error('Error updating task:', error.message);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ error: 'Invalid Task ID format' });
    }
    return res.status(500).json({ error: 'Server error while updating task' });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Check ownership
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden: You do not own this task' });
    }

    // Perform deletion
    await Task.findByIdAndDelete(req.params.id);

    // Log Activity
    await Activity.create({
      user: req.user._id,
      username: req.user.username,
      action: 'deleted',
      taskTitle: task.title,
    });

    return res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ error: 'Invalid Task ID format' });
    }
    return res.status(500).json({ error: 'Server error while deleting task' });
  }
};

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
};
