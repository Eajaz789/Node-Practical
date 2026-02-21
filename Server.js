const express = require('express');
const db=require("./config/db")
const cookieParser = require('cookie-parser');
const authController = require('./controllers/authController');
const authMiddleware = require('./middleware/authMiddleware');
const taskRoutes = require('./routes/taskRoutes');
const viewRoutes = require('./routes/viewRoutes');

const app = express();


app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON format' });
  }
  next();
});

app.get('/', (req, res) => {
  res.redirect('/auth/login');
});


app.get('/auth/login', (req, res) => {
  res.render('login');
});

app.get('/auth/register', (req, res) => {
  res.render('register');
});


app.post('/auth/register', authController.register);
app.post('/auth/login', authController.login);
app.post('/auth/logout', authMiddleware.verifyToken, authController.logout);

app.get('/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/auth/login');
});


app.use('/tasks', viewRoutes);
app.use('/api/tasks', taskRoutes);

app.listen(5566, () => {
  console.log('Server listen');
});