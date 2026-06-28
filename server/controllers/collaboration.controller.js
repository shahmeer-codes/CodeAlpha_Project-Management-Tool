const CollaborationRequest = require('../models/CollaborationRequest');
const Project = require('../models/Project');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Send a collaboration request (by email)
// @route   POST /api/collaboration/send
// @access  Private
const sendRequest = async (req, res) => {
    try {
        const { projectId, email, message } = req.body;

        const project = await Project.findById(projectId);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only project owner can invite collaborators' });
        }

        const userToInvite = await User.findOne({ email });
        if (!userToInvite) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (userToInvite._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'You cannot invite yourself' });
        }

        const isAlreadyCollaborator = project.collaborators.includes(userToInvite._id);
        if (isAlreadyCollaborator) {
            return res.status(400).json({ message: 'User is already a collaborator' });
        }

        const existingRequest = await CollaborationRequest.findOne({
            project: projectId,
            receiver: userToInvite._id,
            status: 'Pending'
        });

        if (existingRequest) {
            return res.status(400).json({ message: 'A pending request already exists for this user' });
        }

        const request = await CollaborationRequest.create({
            project: projectId,
            sender: req.user._id,
            receiver: userToInvite._id,
            message
        });

        await Notification.create({
            receiver: userToInvite._id,
            sender: req.user._id,
            type: 'Project Invitation',
            title: 'New Project Invitation',
            message: `You have been invited to join project "${project.title}"`,
            relatedProject: projectId
        });

        res.status(201).json(request);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Accept collaboration request
// @route   PUT /api/collaboration/:id/accept
// @access  Private
const acceptRequest = async (req, res) => {
    try {
        const request = await CollaborationRequest.findById(req.params.id);
        if (!request) return res.status(404).json({ message: 'Request not found' });

        if (request.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (request.status !== 'Pending') {
            return res.status(400).json({ message: `Request is already ${request.status}` });
        }

        request.status = 'Accepted';
        await request.save();

        const project = await Project.findById(request.project);
        if (!project.collaborators.includes(req.user._id)) {
            project.collaborators.push(req.user._id);
            project.activity.unshift({
                type: 'Member Added',
                user: req.user._id,
                description: `${req.user.name} joined the project.`
            });
            await project.save();
        }

        await User.findByIdAndUpdate(req.user._id, {
            $addToSet: { joinedProjects: project._id }
        });

        await Notification.create({
            receiver: request.sender,
            sender: req.user._id,
            type: 'Project Updated',
            title: 'Invitation Accepted',
            message: `${req.user.name} accepted your invitation to "${project.title}"`,
            relatedProject: project._id
        });

        res.json({ message: 'Request accepted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reject collaboration request
// @route   PUT /api/collaboration/:id/reject
// @access  Private
const rejectRequest = async (req, res) => {
    try {
        const request = await CollaborationRequest.findById(req.params.id);
        if (!request) return res.status(404).json({ message: 'Request not found' });

        if (request.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (request.status !== 'Pending') {
            return res.status(400).json({ message: `Request is already ${request.status}` });
        }

        request.status = 'Rejected';
        await request.save();

        const project = await Project.findById(request.project);

        await Notification.create({
            receiver: request.sender,
            sender: req.user._id,
            type: 'Project Updated',
            title: 'Invitation Rejected',
            message: `${req.user.name} rejected your invitation to "${project.title}"`,
            relatedProject: project._id
        });

        res.json({ message: 'Request rejected' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user's pending requests
// @route   GET /api/collaboration/requests
// @access  Private
const getRequests = async (req, res) => {
    try {
        const requests = await CollaborationRequest.find({
            receiver: req.user._id,
            status: 'Pending'
        }).populate('project', 'title').populate('sender', 'name email');

        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    sendRequest,
    acceptRequest,
    rejectRequest,
    getRequests
};
