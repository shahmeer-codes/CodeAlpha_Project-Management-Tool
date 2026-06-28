import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login, reset } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const { email, password } = formData;
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, isLoading, isError, isSuccess, message } = useSelector((state) => state.auth);

    useEffect(() => {
        if (isError) {
            toast.error(message);
        }
        if (isSuccess || user) {
            navigate('/dashboard');
        }
        dispatch(reset());
    }, [user, isError, isSuccess, message, navigate, dispatch]);

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value
        }));
    };

    const onSubmit = (e) => {
        e.preventDefault();
        dispatch(login(formData));
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-6 text-center">Sign in to your account</h3>
            <form onSubmit={onSubmit} className="space-y-6">
                <div>
                    <label className="label-text">Email address</label>
                    <input
                        type="email"
                        className="input-field"
                        name="email"
                        value={email}
                        onChange={onChange}
                        required
                    />
                </div>
                <div>
                    <label className="label-text">Password</label>
                    <input
                        type="password"
                        className="input-field"
                        name="password"
                        value={password}
                        onChange={onChange}
                        required
                    />
                </div>
                <button
                    type="submit"
                    className="btn-primary w-full flex justify-center"
                    disabled={isLoading}
                >
                    {isLoading ? 'Loading...' : 'Sign In'}
                </button>
            </form>
            <div className="mt-4 text-center">
                <span className="text-sm text-gray-600">Don't have an account? </span>
                <Link to="/register" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                    Register here
                </Link>
            </div>
        </div>
    );
};

export default Login;
