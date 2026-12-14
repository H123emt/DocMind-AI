import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { LogIn, Loader2 } from 'lucide-react';
import { login, clearAuthError } from '../../features/auth/authSlice';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
    return () => {
      dispatch(clearAuthError());
    };
  }, [isAuthenticated, navigate, dispatch]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(login(formData));
    if (login.fulfilled.match(result)) {
      toast.success('Welcome back!');
      navigate('/dashboard', { replace: true });
    } else {
      toast.error(result.payload || 'Login failed');
    }
  };

  return (
    <>
      <h2 className="text-lg font-semibold text-blue-950">Sign in to your account</h2>
      <p className="text-sm text-slate-500 mt-1 mb-5">
        Access your uploaded documents and AI assistant.
      </p>

      {error && (
        <div
          className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="loginEmail" className="block text-sm font-medium text-blue-950 mb-1">
            Email address
          </label>
          <input
            id="loginEmail"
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
          <label htmlFor="loginPassword" className="block text-sm font-medium text-blue-950 mb-1">
            Password
          </label>
          <input
            id="loginPassword"
            type="password"
            name="password"
            className="w-full rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-blue-950 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-950 hover:bg-blue-900 disabled:opacity-60 text-white font-medium text-sm py-2.5 px-4 transition-colors cursor-pointer"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />}
          <span>{loading ? 'Signing in...' : 'Sign In'}</span>
        </button>
      </form>

      <div className="text-center mt-5 text-sm text-slate-600">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-sky-600 hover:text-sky-700 font-medium">
          Create one
        </Link>
      </div>
    </>
  );
};

export default Login;
