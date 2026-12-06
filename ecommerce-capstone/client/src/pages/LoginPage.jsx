import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@shopsphere.demo');
      setPassword('Admin@123');
    } else {
      setEmail('customer@shopsphere.demo');
      setPassword('Customer@123');
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="card p-7">
        <h1 className="text-2xl font-bold text-slate-900">Sign in to ShopSphere</h1>
        <p className="mt-1 text-sm text-slate-500">Access your cart, orders, and saved addresses.</p>

        {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-600">Password</label>
              <Link to="/forgot-password" className="text-xs font-medium text-brand-600 hover:underline">Forgot password?</Link>
            </div>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="••••••••" />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 rounded-lg bg-slate-50 p-3.5 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">Quick Demo Logins (after running seed):</p>
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={() => fillDemo('customer')} className="btn-secondary flex-1 py-1.5 text-xs">
              Fill Customer
            </button>
            <button type="button" onClick={() => fillDemo('admin')} className="btn-secondary flex-1 py-1.5 text-xs">
              Fill Admin
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-slate-600">
          New here? <Link to="/register" className="font-semibold text-brand-600 hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
