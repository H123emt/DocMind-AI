import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { UserPlus, Loader2 } from 'lucide-react';
import { register, clearAuthError } from '../../features/auth/authSlice';

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
    return () => {
      dispatch(clearAuthError());
    };
  }, [isAuthenticated, navigate, dispatch]);

  const handleChange = (e) => {
    setLocalError('');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }
    if (formData.password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    const result = await dispatch(register(formData));
    if (register.fulfilled.match(result)) {
      toast.success('Account created successfully!');
      navigate('/dashboard', { replace: true });
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  const displayError = localError || error;

  return (
    <>
      <h2 className="text-lg font-semibold text-blue-950">Create your account</h2>
      <p className="text-sm text-slate-500 mt-1 mb-5">
        Start querying your documents with DockMind AI.
      </p>

      {displayError && (
        <div
          className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {displayError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="regName" className="block text-sm font-medium text-blue-950 mb-1">
            Full name
          </label>
          <input
            id="regName"
            type="text"
            name="name"
            className="w-full rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-blue-950 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            placeholder="Alex Morgan"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="regEmail" className="block text-sm font-medium text-blue-950 mb-1">
            Email address
          </label>
          <input
            id="regEmail"
            type="email"
            name="email"
            className="w-full rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-blue-950 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            placeholder="name@company.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="regPassword" className="block text-sm font-medium text-blue-950 mb-1">
            Password
          </label>
          <input
            id="regPassword"
            type="password"
            name="password"
            className="w-full rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-blue-950 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            placeholder="Minimum 6 characters"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label
            htmlFor="regConfirmPassword"
            className="block text-sm font-medium text-blue-950 mb-1"
          >
            Confirm password
          </label>
          <input
            id="regConfirmPassword"
            type="password"
            name="confirmPassword"
            className="w-full rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-blue-950 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            placeholder="Re-enter your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-950 hover:bg-blue-900 disabled:opacity-60 text-white font-medium text-sm py-2.5 px-4 transition-colors cursor-pointer"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
          <span>{loading ? 'Creating account...' : 'Create Account'}</span>
        </button>
      </form>

      <div className="text-center mt-5 text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="text-sky-600 hover:text-sky-700 font-medium">
          Sign in
        </Link>
      </div>
    </>
  );
};

export default Register;
