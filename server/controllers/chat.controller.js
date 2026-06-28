const Message = require('../models/Message');

// @desc    Get chat history for a project
// @route   GET /api/chat/:projectId
// @access  Private
const getChatHistory = async (req, res) => {
    try {
        const messages = await Message.find({ project: req.params.projectId })
            .populate('sender', 'name avatar')
            .sort({ createdAt: 1 });
            
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getChatHistory
};
