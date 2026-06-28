import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyTasks, updateTaskStatus } from '../store/slices/taskSlice';
import { FiClock, FiCheckCircle, FiXCircle, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const MyTasks = () => {
    const dispatch = useDispatch();
    const { myTasks, isLoading } = useSelector((state) => state.tasks);
    const [filter, setFilter] = useState('All');

    useEffect(() => {
        dispatch(fetchMyTasks());
    }, [dispatch]);

    const handleStatusChange = (taskId, newStatus) => {
        dispatch(updateTaskStatus({ id: taskId, status: newStatus }))
            .then((res) => {
                if (!res.error) toast.success(`Task marked as ${newStatus}`);
            });
    };

    const filteredTasks = myTasks.filter(task => {
        if (filter === 'All') return true;
        return task.status === filter;
    });

    const getStatusColor = (status) => {
        switch(status) {
            case 'Completed': return 'bg-green-100 text-green-800';
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'Rejected': return 'bg-red-100 text-red-800';
            case 'Expired': return 'bg-orange-100 text-orange-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPriorityColor = (priority) => {
        switch(priority) {
            case 'High': return 'text-red-600 bg-red-50 border-red-200';
            case 'Medium': return 'text-orange-600 bg-orange-50 border-orange-200';
            case 'Low': return 'text-blue-600 bg-blue-50 border-blue-200';
            default: return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h1 className="page-title mb-0">My Tasks</h1>
                <select 
                    value={filter} 
                    onChange={(e) => setFilter(e.target.value)}
                    className="input-field w-auto py-1.5"
                >
                    <option value="All">All Tasks</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Expired">Expired</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
            ) : filteredTasks.length === 0 ? (
                <div className="card p-12 text-center flex flex-col items-center">
                    <div className="bg-gray-50 p-4 rounded-full mb-4">
                        <FiCheckSquare className="text-4xl text-gray-300" />
                    </div>
                    <h3 className="text-xl font-medium text-gray-900 mb-2">No tasks found</h3>
                    <p className="text-gray-500 max-w-sm">
                        {filter === 'All' 
                            ? "You don't have any assigned tasks yet."
                            : `You don't have any ${filter.toLowerCase()} tasks.`}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTasks.map(task => (
                        <div key={task._id} className="card p-5 hover:shadow-lg transition-shadow duration-300 flex flex-col h-full">
                            <div className="flex justify-between items-start mb-3">
                                <h3 className="text-lg font-semibold text-gray-900 line-clamp-1 flex-1 pr-2">{task.title}</h3>
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-md border ${getPriorityColor(task.priority)} shrink-0`}>
                                    {task.priority}
                                </span>
                            </div>
                            
                            <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-1">
                                {task.description || 'No description provided.'}
                            </p>
                            
                            <div className="space-y-3 mt-auto">
                                <div className="flex items-center text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
                                    <span className="font-medium mr-2">Project:</span>
                                    <span className="truncate">{task.project?.title || 'Unknown Project'}</span>
                                </div>
                                
                                <div className="flex justify-between items-center text-xs">
                                    <div className={`flex items-center px-2 py-1 rounded-full font-medium ${getStatusColor(task.status)}`}>
                                        {task.status}
                                    </div>
                                    <div className={`flex items-center font-medium ${new Date(task.deadline) < new Date() && task.status !== 'Completed' ? 'text-red-500' : 'text-gray-500'}`}>
                                        <FiClock className="mr-1" />
                                        {new Date(task.deadline).toLocaleDateString()}
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                {task.status !== 'Completed' && task.status !== 'Expired' && task.status !== 'Rejected' && (
                                    <div className="flex gap-2 pt-3 border-t border-gray-100 mt-3">
                                        {task.status === 'Pending' && (
                                            <button 
                                                onClick={() => handleStatusChange(task._id, 'In Progress')}
                                                className="flex-1 btn-secondary text-xs py-1.5 flex items-center justify-center"
                                            >
                                                Start Work
                                            </button>
                                        )}
                                        {task.status === 'In Progress' && (
                                            <>
                                                <button 
                                                    onClick={() => handleStatusChange(task._id, 'Completed')}
                                                    className="flex-1 bg-green-500 hover:bg-green-600 text-white font-medium py-1.5 px-2 rounded transition text-xs flex items-center justify-center"
                                                >
                                                    <FiCheckCircle className="mr-1" /> Complete
                                                </button>
                                                <button 
                                                    onClick={() => handleStatusChange(task._id, 'Rejected')}
                                                    className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-1.5 px-2 rounded transition text-xs flex items-center justify-center"
                                                >
                                                    <FiXCircle className="mr-1" /> Reject
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// Also import FiCheckSquare at the top since it was used in empty state
import { FiCheckSquare } from 'react-icons/fi';

export default MyTasks;
