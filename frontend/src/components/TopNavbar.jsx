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
                
                
            </div>

            <div className="flex items-center space-x-4">
                
                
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
