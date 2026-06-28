import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../api/axios';

const CreateTaskModal = ({ isOpen, onClose, projectId, projectMembers, onTaskCreated }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        assignedTo: '',
        priority: 'Medium',
        deadline: ''
    });

    if (!isOpen) return null;

    const onChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/tasks', { ...formData, projectId });
            toast.success('Task created successfully');
            setFormData({ title: '', description: '', assignedTo: '', priority: 'Medium', deadline: '' });
            onTaskCreated(res.data);
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create task');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900 bg-opacity-50 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
                <div className="flex justify-between items-center p-5 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900">Create New Task</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <FiX size={20} />
                    </button>
                </div>
                <form onSubmit={onSubmit} className="p-5 space-y-4">
                    <div>
                        <label className="label-text">Task Title</label>
                        <input type="text" name="title" value={formData.title} onChange={onChange} className="input-field" required />
                    </div>
                    <div>
                        <label className="label-text">Description</label>
                        <textarea name="description" value={formData.description} onChange={onChange} className="input-field resize-none h-20"></textarea>
                    </div>
                    <div>
                        <label className="label-text">Assign To</label>
                        <select name="assignedTo" value={formData.assignedTo} onChange={onChange} className="input-field" required>
                            <option value="">Select a member</option>
                            {projectMembers.map(member => (
                                <option key={member._id} value={member._id}>{member.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="label-text">Priority</label>
                            <select name="priority" value={formData.priority} onChange={onChange} className="input-field">
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>
                        <div className="flex-1">
                            <label className="label-text">Deadline</label>
                            <input type="date" name="deadline" value={formData.deadline} onChange={onChange} className="input-field" required />
                        </div>
                    </div>
                    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
                        <button type="submit" className="btn-primary">Create Task</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateTaskModal;
