const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'Medium'
    },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Completed', 'Rejected', 'Expired'],
        default: 'Pending'
    },
    deadline: {
        type: Date,
        required: true
    },
    completedAt: {
        type: Date
    }
}, { timestamps: true });

// Middleware to automatically check expiry when fetched/saved
taskSchema.pre('save', function() {
    if (this.status !== 'Completed' && this.status !== 'Rejected') {
        if (new Date() > this.deadline) {
            this.status = 'Expired';
        }
    }
});

module.exports = mongoose.model('Task', taskSchema);
