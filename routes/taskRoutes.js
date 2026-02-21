const express = require('express');
const { verifyToken } = require('../middleware/authMiddleware');
const taskController = require('../controllers/taskController');

const router = express.Router();

router.get('/', verifyToken, taskController.getTasks);
router.get('/:id', verifyToken, taskController.getTask);
router.post('/', verifyToken, taskController.createTask);
router.put('/:id', verifyToken, taskController.updateTask);
router.delete('/:id', verifyToken, taskController.deleteTask);

module.exports = router;
