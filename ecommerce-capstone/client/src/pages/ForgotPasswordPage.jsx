import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const requestCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setDemoCode(data.demoResetCode || '');
      setStep(2);
      showToast(data.message || 'Reset code issued');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate reset code');
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { email, resetCode, newPassword });
      showToast('Password reset successfully! Please log in.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="card p-7">
        <h1 className="text-2xl font-bold text-slate-900">Reset Password</h1>
        <p className="mt-1 text-sm text-slate-500">Recover access to your ShopSphere account.</p>

        {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        {step === 1 ? (
          <form onSubmit={requestCode} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Registered Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Generating...' : 'Send Reset Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={submitReset} className="mt-5 space-y-4">
            {demoCode ? (
              <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                <strong>Dev/Demo Reset Code:</strong> {demoCode} (only shown when <code>ALLOW_DEMO_RESET_CODE=true</code> in non-production)
              </div>
            ) : (
              <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
                Enter the 6-digit reset code sent to your email address.
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">6-Digit Code</label>
              <input type="text" required value={resetCode} onChange={(e) => setResetCode(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">New Password</label>
              <input type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-sm text-slate-600">
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
