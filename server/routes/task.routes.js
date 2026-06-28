const express = require('express');
const router = express.Router();
const { 
    createTask, 
    updateTask, 
    deleteTask, 
    getMyTasks 
} = require('../controllers/task.controller');
const { protect } = require('../middlewares/auth.middleware');

router.post('/', protect, createTask);
router.get('/my-tasks', protect, getMyTasks);
router.route('/:id')
    .put(protect, updateTask)
    .delete(protect, deleteTask);

module.exports = router;
