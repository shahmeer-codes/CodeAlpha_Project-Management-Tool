import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications, markAsRead, fetchRequests, respondToRequest } from '../store/slices/notificationSlice';
import { FiBell, FiCheck, FiX, FiInfo } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Notifications = () => {
    const dispatch = useDispatch();
    const { notifications, requests, isLoading } = useSelector((state) => state.notifications);

    useEffect(() => {
        dispatch(fetchNotifications());
        dispatch(fetchRequests());
    }, [dispatch]);

    const handleMarkAsRead = (id) => {
        dispatch(markAsRead(id));
    };

    const handleRequestResponse = (id, action) => {
        dispatch(respondToRequest({ id, action })).then((res) => {
            if (!res.error) toast.success(`Invitation ${action}ed`);
        });
    };

    const unreadCount = notifications.filter(n => !n.isRead).length + requests.length;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="page-title mb-0">Notifications</h1>
                {unreadCount > 0 && (
                    <span className="bg-primary-100 text-primary-800 text-sm font-medium px-3 py-1 rounded-full">
                        {unreadCount} Unread
                    </span>
                )}
            </div>

            {isLoading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Collaboration Requests */}
                    {requests.length > 0 && (
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Invitations</h2>
                            <div className="space-y-3">
                                {requests.map(req => (
                                    <div key={req._id} className="card p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center border-l-4 border-l-primary-500">
                                        <div className="mb-3 sm:mb-0">
                                            <p className="text-sm text-gray-900 font-medium">
                                                {req.sender.name} invited you to join <strong>{req.project.title}</strong>
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">{req.message || 'No additional message'}</p>
                                        </div>
                                        <div className="flex space-x-2 shrink-0">
                                            <button 
                                                onClick={() => handleRequestResponse(req._id, 'accept')}
                                                className="bg-green-500 hover:bg-green-600 text-white text-sm font-medium px-3 py-1.5 rounded transition flex items-center"
                                            >
                                                <FiCheck className="mr-1" /> Accept
                                            </button>
                                            <button 
                                                onClick={() => handleRequestResponse(req._id, 'reject')}
                                                className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-3 py-1.5 rounded transition flex items-center"
                                            >
                                                <FiX className="mr-1" /> Reject
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* General Notifications */}
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Notifications</h2>
                        {notifications.length === 0 ? (
                            <div className="card p-8 text-center flex flex-col items-center text-gray-500">
                                <FiBell className="text-4xl text-gray-300 mb-3" />
                                <p>You have no notifications right now.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {notifications.map(notif => (
                                    <div 
                                        key={notif._id} 
                                        className={`card p-4 flex items-start transition-colors ${!notif.isRead ? 'bg-blue-50 border-blue-100' : ''}`}
                                    >
                                        <div className={`p-2 rounded-full mr-4 ${!notif.isRead ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                                            <FiInfo size={20} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start">
                                                <h4 className={`text-sm ${!notif.isRead ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                                                    {notif.title}
                                                </h4>
                                                <span className="text-xs text-gray-400">
                                                    {new Date(notif.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                                        </div>
                                        {!notif.isRead && (
                                            <button 
                                                onClick={() => handleMarkAsRead(notif._id)}
                                                className="ml-4 text-xs font-medium text-primary-600 hover:text-primary-800 self-center"
                                            >
                                                Mark as read
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Notifications;
