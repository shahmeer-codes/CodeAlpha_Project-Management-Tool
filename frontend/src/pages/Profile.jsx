import { useSelector, useDispatch } from 'react-redux';
import { FiUser, FiMail, FiCalendar, FiLogOut } from 'react-icons/fi';
import { logout } from '../store/slices/authSlice';

const Profile = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    const handleLogout = () => {
        dispatch(logout());
    };

    return (
        <div className="max-w-3xl mx-auto">
            <h1 className="page-title mb-6">Profile Settings</h1>

            <div className="bg-white rounded-xl shadow-soft border border-gray-100 overflow-hidden mb-6">
                <div className="p-8 sm:p-10 text-center border-b border-gray-100 bg-gradient-to-b from-primary-50 to-white">
                    <div className="mx-auto h-24 w-24 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-4xl uppercase shadow-sm border-4 border-white">
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                    <h2 className="mt-4 text-2xl font-bold text-gray-900">{user?.name}</h2>
                    <p className="text-gray-500">@{user?.username}</p>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-100 pb-2">Account Information</h3>
                        <div className="space-y-4">
                            <div className="flex items-center text-gray-700">
                                <div className="p-2 bg-gray-50 rounded-lg mr-4">
                                    <FiUser className="text-gray-500" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Full Name</p>
                                    <p className="text-base font-semibold">{user?.name}</p>
                                </div>
                            </div>
                            
                            <div className="flex items-center text-gray-700">
                                <div className="p-2 bg-gray-50 rounded-lg mr-4">
                                    <FiMail className="text-gray-500" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Email Address</p>
                                    <p className="text-base font-semibold">{user?.email}</p>
                                </div>
                            </div>

                            <div className="flex items-center text-gray-700">
                                <div className="p-2 bg-gray-50 rounded-lg mr-4">
                                    <FiCalendar className="text-gray-500" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Account Type</p>
                                    <p className="text-base font-semibold">Standard Member</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-6">
                        <button 
                            onClick={handleLogout}
                            className="btn-danger w-full sm:w-auto flex items-center justify-center"
                        >
                            <FiLogOut className="mr-2" /> Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
