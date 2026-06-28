import { useDispatch, useSelector } from 'react-redux';
import { toggleSidebar } from '../store/slices/uiSlice';
import { FiMenu, FiBell } from 'react-icons/fi';

const TopNavbar = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    return (
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 relative z-10">
            <div className="flex items-center flex-1">
                <button
                    type="button"
                    className="text-gray-500 hover:text-gray-700 focus:outline-none lg:hidden mr-4"
                    onClick={() => dispatch(toggleSidebar())}
                >
                    <FiMenu size={24} />
                </button>
                
                {/* Search Bar - Optional feature */}
                <div className="hidden sm:block max-w-md w-full">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors"
                            placeholder="Search projects, tasks, or members..."
                        />
                    </div>
                </div>
            </div>

            <div className="flex items-center space-x-4">
                <button className="text-gray-400 hover:text-gray-500 p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 relative">
                    <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-400 ring-2 ring-white"></span>
                    <FiBell size={20} />
                </button>
                
                <div className="flex items-center space-x-3 border-l border-gray-200 pl-4 ml-2">
                    <div className="flex flex-col items-end hidden sm:block">
                        <span className="text-sm font-medium text-gray-900 leading-none">{user?.name}</span>
                        <span className="text-xs text-gray-500 mt-1">@{user?.username}</span>
                    </div>
                    <div className="h-9 w-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm uppercase">
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default TopNavbar;
