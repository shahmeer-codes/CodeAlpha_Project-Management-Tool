import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { createProject } from '../store/slices/projectSlice';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CreateProjectModal = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({ title: '', description: '' });
    const { title, description } = formData;
    const dispatch = useDispatch();

    if (!isOpen) return null;

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) {
            toast.error('Project title is required');
            return;
        }
        dispatch(createProject(formData)).then((res) => {
            if (!res.error) {
                toast.success('Project created successfully');
                setFormData({ title: '', description: '' });
                onClose();
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900 bg-opacity-50 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden">
                <div className="flex justify-between items-center p-5 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900">Create New Project</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <FiX size={20} />
                    </button>
                </div>
                <form onSubmit={onSubmit} className="p-5">
                    <div className="mb-4">
                        <label className="label-text">Project Title</label>
                        <input
                            type="text"
                            name="title"
                            value={title}
                            onChange={onChange}
                            className="input-field"
                            placeholder="e.g., Website Redesign"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label className="label-text">Description (Optional)</label>
                        <textarea
                            name="description"
                            value={description}
                            onChange={onChange}
                            className="input-field resize-none h-24"
                            placeholder="What is this project about?"
                        ></textarea>
                    </div>
                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="btn-secondary">
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary">
                            Create Project
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateProjectModal;
