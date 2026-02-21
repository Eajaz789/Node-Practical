const Task = require('../models/Task');
const User = require('../models/User');


const isAuthorized = (taskOwnerId, currentUserId, userRole) => {
  return taskOwnerId.toString() === currentUserId || userRole === 'admin';
};


exports.getTasks = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { userId: req.user.userId };
    const tasks = await Task.find(query).populate('userId', 'username email');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('userId', 'username email');
    
    if (!task) return res.status(404).json({ error: 'Task not found' });
    
    if (!isAuthorized(task.userId._id, req.user.userId, req.user.role)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


exports.createTask = async (req, res) => {
  try {
    const { title, description, status } = req.body;
    const userId = req.body.userId && req.user.role === 'admin' ? req.body.userId : req.user.userId;

    if (!title) return res.status(400).json({ error: 'Title is required' });

    const task = new Task({
      title,
      description,
      status: status || 'pending',
      userId,
    });

    await task.save();
    await User.findByIdAndUpdate(userId, { $push: { tasks: task._id } });

    const populatedTask = await task.populate('userId', 'username email');
    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};


exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) return res.status(404).json({ error: 'Task not found' });
    
    if (!isAuthorized(task.userId, req.user.userId, req.user.role)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    Object.assign(task, req.body);
    await task.save();
    
    const updatedTask = await task.populate('userId', 'username email');
    res.json(updatedTask);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) return res.status(404).json({ error: 'Task not found' });
    
    if (!isAuthorized(task.userId, req.user.userId, req.user.role)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await User.findByIdAndUpdate(task.userId, { $pull: { tasks: req.params.id } });
    await Task.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
