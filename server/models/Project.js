const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    collaborators: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    tasks: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task'
    }],
    chatRoom: {
        type: String, // Can just use project ID as room, or custom string
    },
    status: {
        type: String,
        enum: ['Active', 'Completed', 'Archived'],
        default: 'Active'
    },
    activity: [{
        type: {
            type: String, // e.g., 'Project Created', 'Member Added'
            required: true
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        description: String,
        date: {
            type: Date,
            default: Date.now
        }
    }]
}, { timestamps: true });

// Auto-set chatRoom to project _id as string before save if not set
projectSchema.pre('save', function() {
    if (!this.chatRoom) {
        this.chatRoom = this._id.toString();
    }
});

module.exports = mongoose.model('Project', projectSchema);
