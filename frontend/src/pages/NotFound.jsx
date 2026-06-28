import { Link } from 'react-router-dom';

const NotFound = () => {
    return (
        <div className="min-h-screen bg-surface flex flex-col justify-center items-center text-center px-4">
            <h1 className="text-9xl font-extrabold text-primary-500 tracking-widest">404</h1>
            <div className="bg-primary-500 text-white px-2 text-sm rounded rotate-12 absolute">
                Page Not Found
            </div>
            <p className="mt-8 text-gray-600 mb-6">The page you are looking for does not exist.</p>
            <Link to="/dashboard" className="btn-primary">
                Go to Dashboard
            </Link>
        </div>
    );
};

export default NotFound;
