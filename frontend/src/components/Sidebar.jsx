import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { closeSidebar } from '../store/slices/uiSlice';
import { logout } from '../store/slices/authSlice';
import { 
    FiHome, 
    FiCheckSquare, 
    FiBell, 
    FiMessageSquare, 
    FiUser, 
    FiSettings, 
    FiLogOut,
    FiX
} from 'react-icons/fi';
import clsx from 'clsx';

const Sidebar = () => {
    const location = useLocation();
    const dispatch = useDispatch();
    const { isSidebarOpen } = useSelector((state) => state.ui);

    const navigation = [
        { name: 'Projects', href: '/dashboard/projects', icon: FiHome },
        { name: 'My Tasks', href: '/dashboard/tasks', icon: FiCheckSquare },
        { name: 'Notifications', href: '/dashboard/notifications', icon: FiBell },
        { name: 'Messages', href: '/dashboard/messages', icon: FiMessageSquare },
        { name: 'Profile', href: '/dashboard/profile', icon: FiUser },
        { name: 'Settings', href: '/dashboard/settings', icon: FiSettings },
    ];

    const handleLogout = () => {
        dispatch(logout());
    };

    return (
        <>
            {/* Mobile sidebar backdrop */}
            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 z-20 bg-gray-900 bg-opacity-50 lg:hidden"
                    onClick={() => dispatch(closeSidebar())}
                ></div>
            )}

            {/* Sidebar component */}
            <div className={clsx(
                "fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
                isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 bg-white">
                    <span className="text-2xl font-bold text-primary-600 tracking-tight">ProManage</span>
                    <button 
                        className="lg:hidden text-gray-500 hover:text-gray-700 focus:outline-none"
                        onClick={() => dispatch(closeSidebar())}
                    >
                        <FiX size={24} />
                    </button>
                </div>

                <div className="flex flex-col flex-1 h-[calc(100vh-4rem)] overflow-y-auto">
                    <nav className="flex-1 px-4 py-6 space-y-1">
                        {navigation.map((item) => {
                            const isActive = location.pathname.startsWith(item.href);
                            return (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    onClick={() => dispatch(closeSidebar())}
                                    className={clsx(
                                        "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                                        isActive 
                                            ? "bg-primary-50 text-primary-700" 
                                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                    )}
                                >
                                    <item.icon 
                                        className={clsx(
                                            "mr-3 flex-shrink-0 h-5 w-5",
                                            isActive ? "text-primary-600" : "text-gray-400 group-hover:text-gray-500"
                                        )} 
                                        aria-hidden="true" 
                                    />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="p-4 border-t border-gray-200">
                        <button
                            onClick={handleLogout}
                            className="flex items-center w-full px-4 py-3 text-sm font-medium text-gray-600 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                            <FiLogOut className="mr-3 h-5 w-5 text-gray-400" aria-hidden="true" />
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
