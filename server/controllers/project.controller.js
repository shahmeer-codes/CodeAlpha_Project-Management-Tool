const Project = require('../models/Project');
const User = require('../models/User');
const Task = require('../models/Task');

// @desc    Create a project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
    try {
        const { title, description } = req.body;

        const project = await Project.create({
            title,
            description,
            owner: req.user._id,
            activity: [{
                type: 'Project Created',
                user: req.user._id,
                description: `Project "${title}" was created.`
            }]
        });

        // Add to user's owned projects
        await User.findByIdAndUpdate(req.user._id, {
            $push: { ownedProjects: project._id }
        });

        res.status(201).json(project);
    } catch (error) {
        console.error("CREATE PROJECT ERROR:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user's projects (owned and joined)
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
    try {
        const ownedProjects = await Project.find({ owner: req.user._id })
            .populate('owner', 'name avatar')
            .populate('collaborators', 'name avatar');
            
        const joinedProjects = await Project.find({ collaborators: req.user._id })
            .populate('owner', 'name avatar')
            .populate('collaborators', 'name avatar');

        res.json({ ownedProjects, joinedProjects });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('owner', 'name email avatar')
            .populate('collaborators', 'name email avatar')
            .populate('tasks');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user is owner or collaborator
        const isOwner = project.owner._id.toString() === req.user._id.toString();
        const isCollaborator = project.collaborators.some(
            (c) => c._id.toString() === req.user._id.toString()
        );

        if (!isOwner && !isCollaborator) {
            return res.status(403).json({ message: 'Not authorized to view this project' });
        }

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = async (req, res) => {
    try {
        const { title, description, status } = req.body;
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Only owner can update project details
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this project' });
        }

        project.title = title || project.title;
        project.description = description || project.description;
        project.status = status || project.status;

        project.activity.unshift({
            type: 'Project Updated',
            user: req.user._id,
            description: `Project details were updated.`
        });

        const updatedProject = await project.save();
        res.json(updatedProject);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this project' });
        }

        // Remove from users' lists
        await User.updateMany(
            { _id: { $in: project.collaborators } },
            { $pull: { joinedProjects: project._id } }
        );
        await User.findByIdAndUpdate(req.user._id, {
            $pull: { ownedProjects: project._id }
        });

        // Delete tasks associated with the project
        await Task.deleteMany({ project: project._id });

        await project.deleteOne();
        res.json({ message: 'Project removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Remove member from project
// @route   PUT /api/projects/:id/remove-member
// @access  Private
const removeMember = async (req, res) => {
    try {
        const { memberId } = req.body;
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only owner can remove members' });
        }

        // Remove from project collaborators
        project.collaborators = project.collaborators.filter(
            (c) => c.toString() !== memberId
        );

        project.activity.unshift({
            type: 'Member Removed',
            user: req.user._id,
            description: `A member was removed from the project.`
        });

        await project.save();

        // Remove from user's joinedProjects
        await User.findByIdAndUpdate(memberId, {
            $pull: { joinedProjects: project._id }
        });

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    removeMember
};
