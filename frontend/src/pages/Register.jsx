import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, reset } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const { name, username, email, password, confirmPassword } = formData;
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
        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
        } else if (password.length < 8) {
            toast.error('Password must be at least 8 characters');
        } else {
            dispatch(register({ name, username, email, password }));
        }
    };

    return (
        <div>
            <h3 className="text-xl font-semibold mb-6 text-center">Create a new account</h3>
            <form onSubmit={onSubmit} className="space-y-4">
                <div>
                    <label className="label-text">Full Name</label>
                    <input type="text" className="input-field" name="name" value={name} onChange={onChange} required />
                </div>
                <div>
                    <label className="label-text">Username</label>
                    <input type="text" className="input-field" name="username" value={username} onChange={onChange} required />
                </div>
                <div>
                    <label className="label-text">Email address</label>
                    <input type="email" className="input-field" name="email" value={email} onChange={onChange} required />
                </div>
                <div>
                    <label className="label-text">Password</label>
                    <input type="password" className="input-field" name="password" value={password} onChange={onChange} required />
                </div>
                <div>
                    <label className="label-text">Confirm Password</label>
                    <input type="password" className="input-field" name="confirmPassword" value={confirmPassword} onChange={onChange} required />
                </div>
                <button type="submit" className="btn-primary w-full flex justify-center mt-6" disabled={isLoading}>
                    {isLoading ? 'Loading...' : 'Register'}
                </button>
            </form>
            <div className="mt-4 text-center">
                <span className="text-sm text-gray-600">Already have an account? </span>
                <Link to="/login" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                    Sign in
                </Link>
            </div>
        </div>
    );
};

export default Register;
