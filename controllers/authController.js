const jwt = require('jsonwebtoken');
const User = require('../models/User');

const SECRET = 'secret-key';

exports.register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    
   
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Email or username already exists' });
    }
    
    const user = new User({
      username,
      email,
      password,
      role: role || 'user',
    });
    
    await user.save();
    
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
    );
    res.cookie('token', token);

    if (req.headers['content-type'] && req.headers['content-type'].includes('application/json')) {
      res.status(201).json({ message: 'User registered successfully', user, token });
    } else {
      res.redirect('/auth/login');
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      SECRET
    );
    
    res.cookie('token', token);
    

    if (req.headers['content-type'] && req.headers['content-type'].includes('application/json')) {
      res.json({ message: 'Login successful', user, token });
    } else {
      res.redirect('/tasks');
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logout successful' });
};


exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).populate({
      path: 'tasks',
      select: 'title description categoryId priority status dueDate createdAt updatedAt',
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
