const express = require('express');
const router = express.Router();
const { 
    createProject, 
    getProjects, 
    getProjectById, 
    updateProject, 
    deleteProject,
    removeMember
} = require('../controllers/project.controller');
const { protect } = require('../middlewares/auth.middleware');

router.route('/')
    .post(protect, createProject)
    .get(protect, getProjects);

router.route('/:id')
    .get(protect, getProjectById)
    .put(protect, updateProject)
    .delete(protect, deleteProject);

router.put('/:id/remove-member', protect, removeMember);

module.exports = router;
