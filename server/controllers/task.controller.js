const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
    try {
        const { projectId, title, description, assignedTo, priority, deadline } = req.body;

        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Only owner can assign tasks
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only project owner can create tasks' });
        }

        const task = await Task.create({
            project: projectId,
            title,
            description,
            assignedTo,
            createdBy: req.user._id,
            priority,
            deadline
        });

        project.tasks.push(task._id);
        project.activity.unshift({
            type: 'Task Assigned',
            user: req.user._id,
            description: `Task "${title}" was created.`
        });
        await project.save();

        if (assignedTo) {
            await Notification.create({
                receiver: assignedTo,
                sender: req.user._id,
                type: 'Task Assigned',
                title: 'New Task Assigned',
                message: `You have been assigned to task: ${title}`,
                relatedProject: projectId,
                relatedTask: task._id
            });
        }

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update task status or details
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const project = await Project.findById(task.project);
        
        // Check authorization: Owner can update anything, assignee can update status
        const isOwner = project.owner.toString() === req.user._id.toString();
        const isAssignee = task.assignedTo && task.assignedTo.toString() === req.user._id.toString();

        if (!isOwner && !isAssignee) {
            return res.status(403).json({ message: 'Not authorized to update this task' });
        }

        if (task.status === 'Expired') {
            return res.status(400).json({ message: 'Expired tasks cannot be updated' });
        }

        const { status, title, description, priority, deadline } = req.body;

        if (isOwner) {
            task.title = title || task.title;
            task.description = description || task.description;
            task.priority = priority || task.priority;
            task.deadline = deadline || task.deadline;
        }

        if (status && status !== task.status) {
            task.status = status;
            if (status === 'Completed') {
                task.completedAt = Date.now();
            }

            // Notification for owner if assignee updates status
            if (isAssignee && !isOwner) {
                let notifType = status === 'Completed' ? 'Task Completed' : (status === 'Rejected' ? 'Task Rejected' : 'Project Updated');
                await Notification.create({
                    receiver: project.owner,
                    sender: req.user._id,
                    type: notifType,
                    title: `Task ${status}`,
                    message: `Task "${task.title}" status changed to ${status}`,
                    relatedProject: project._id,
                    relatedTask: task._id
                });
            }
        }

        const updatedTask = await task.save();
        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const project = await Project.findById(task.project);
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only project owner can delete tasks' });
        }

        await Project.findByIdAndUpdate(task.project, {
            $pull: { tasks: task._id }
        });

        await task.deleteOne();
        res.json({ message: 'Task removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get tasks for user (assigned to them)
// @route   GET /api/tasks/my-tasks
// @access  Private
const getMyTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ assignedTo: req.user._id })
            .populate('project', 'title status')
            .sort({ deadline: 1 });
            
        // trigger the pre('save') middleware logic manually for fetched tasks if needed, 
        // or just evaluate expiry on the fly
        const updatedTasks = tasks.map(task => {
            if (task.status !== 'Completed' && task.status !== 'Rejected' && task.status !== 'Expired') {
                if (new Date() > task.deadline) {
                    task.status = 'Expired';
                    task.save(); // async save, but returns immediately for this request
                }
            }
            return task;
        });

        res.json(updatedTasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createTask,
    updateTask,
    deleteTask,
    getMyTasks
};
