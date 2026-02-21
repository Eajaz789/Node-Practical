const jwt = require('jsonwebtoken');

const SECRET = 'secret-key';

exports.verifyToken = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

exports.checkAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') 
    return res.status(403).json({ error: 'Admin only' });
  next();
};