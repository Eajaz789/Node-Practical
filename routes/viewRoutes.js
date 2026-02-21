const express = require('express');
const Task = require('../models/Task');
const User = require('../models/User');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();


const isLoggedIn = (req, res, next) => {
  if (!req.cookies.token) {
    return res.redirect('/auth/login');
  }
  next();
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).send('Admin access required');
  }
  next();
};

router.get('/', isLoggedIn, verifyToken, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.userId }).populate('userId', 'username email');
    const user = await User.findById(req.user.userId);
    res.render('taskList', { tasks, user });
  } catch (error) {
    res.status(500).send('Error loading tasks');
  }
});


router.get('/new', isLoggedIn, verifyToken, (req, res) => {
  const user = { username: 'User' };
  res.render('taskForm', { task: null, user });
});


router.post('/', isLoggedIn, verifyToken, async (req, res) => {
  try {
    const { title, description, status } = req.body;
    
    if (!title || title.trim() === '') {
      return res.status(400).send('Title is required');
    }

    const task = new Task({
      title,
      description: description || '',
      status: status || 'pending',
      userId: req.user.userId,
    });

    await task.save();
    await User.findByIdAndUpdate(req.user.userId, { $push: { tasks: task._id } });
    res.redirect('/tasks');
  } catch (error) {
    console.error('Task creation error:', error);
    res.status(400).send('Error creating task: ' + error.message);
  }
});


router.get('/:id/edit', isLoggedIn, verifyToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) return res.status(404).send('Task not found');
    if (task.userId.toString() !== req.user.userId) {
      return res.status(403).send('Not authorized');
    }

    const user = { username: 'User' };
    res.render('taskForm', { task, user });
  } catch (error) {
    res.status(500).send('Error loading task');
  }
});

router.post('/:id', isLoggedIn, verifyToken, async (req, res) => {
  try {
    const { title, description, status } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).send('Task not found');
    if (task.userId.toString() !== req.user.userId.toString()) {
      return res.status(403).send('Not authorized');
    }

    task.title = title || task.title;
    task.description = description || task.description;
    task.status = status || task.status;

    await task.save();
    res.redirect('/tasks');
  } catch (error) {
    console.error('Task update error:', error);
    res.status(400).send('Error updating task: ' + error.message);
  }
});


router.post('/:id/delete', isLoggedIn, verifyToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).send('Task not found');
    if (task.userId.toString() !== req.user.userId) {
      return res.status(403).send('Not authorized');
    }

    await User.findByIdAndUpdate(req.user.userId,);
    await Task.findByIdAndDelete(req.params.id);
    res.redirect('/tasks');
  } catch (error) {
    res.status(500).send('Error deleting task');
  }
});


router.get('/admin/all', isLoggedIn, verifyToken, isAdmin, async (req, res) => {
  try {
    const tasks = await Task.find().populate('userId', 'username email');
    const user = await User.findById(req.user.userId);
    res.render('adminTasks', { tasks, user });
  } catch (error) {
    res.status(500).send('Error loading tasks');
  }
});

module.exports = router;