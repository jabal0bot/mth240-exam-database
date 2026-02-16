import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import { apiPost, ApiError } from '../lib/api';

type TokenStatus = 'checking' | 'valid' | 'invalid';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [tokenStatus, setTokenStatus] = useState<TokenStatus>('checking');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const verifyToken = async () => {
      if (!token) {
        setTokenStatus('invalid');
        return;
      }

      setTokenStatus('checking');
      try {
        await apiPost<{ valid: boolean }>('/api/auth/reset-password/verify', { token });
        if (!cancelled) setTokenStatus('valid');
      } catch {
        if (!cancelled) setTokenStatus('invalid');
      }
    };

    void verifyToken();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const passwordChecks = useMemo(
    () => ({
      minLength: password.length >= 8,
      hasLetter: /[A-Za-z]/.test(password),
      hasNumber: /\d/.test(password),
    }),
    [password]
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!passwordChecks.minLength || !passwordChecks.hasLetter || !passwordChecks.hasNumber) {
      setError('Password must be at least 8 characters and include a letter and number.');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiPost<{ success: boolean; message: string }>('/api/auth/reset-password', { token, password });
      setIsSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to reset password. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <h2 className="font-serif font-semibold text-ink-black text-3xl mb-2">Set New Password</h2>
        <p className="font-sans text-pencil-gray text-sm">
          Choose a new password for your account.
        </p>
      </div>

      {tokenStatus === 'checking' && (
        <div className="bg-paper-aged border border-blueprint-navy/20 rounded-sm px-4 py-4">
          <p className="font-sans text-ink-black text-sm">Validating your reset link...</p>
        </div>
      )}

      {tokenStatus === 'invalid' && (
        <div className="space-y-5">
          <div className="bg-red-50 border border-red-200 rounded-sm px-4 py-4">
            <p className="font-sans text-red-700 text-sm">
              This reset link is invalid or expired. Request a new one.
            </p>
          </div>
          <Link
            to="/forgot-password"
            className="w-full inline-flex justify-center bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest py-4 hover:bg-ink-black transition-colors"
          >
            Request New Link
          </Link>
        </div>
      )}

      {tokenStatus === 'valid' && !isSuccess && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest mb-2 block">
              New Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              className="w-full bg-paper-cream border border-pencil-gray/30 rounded-sm px-4 py-3 font-sans text-ink-black text-sm placeholder:text-pencil-gray/50 focus:outline-none focus:border-blueprint-navy transition-colors"
              placeholder="At least 8 characters"
            />
          </div>

          <div>
            <label className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest mb-2 block">
              Confirm Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError(null);
              }}
              className="w-full bg-paper-cream border border-pencil-gray/30 rounded-sm px-4 py-3 font-sans text-ink-black text-sm placeholder:text-pencil-gray/50 focus:outline-none focus:border-blueprint-navy transition-colors"
              placeholder="Re-enter new password"
            />
          </div>

          <div className="bg-paper-aged border border-pencil-gray/20 rounded-sm px-4 py-3">
            <p className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest mb-2">
              Password Requirements
            </p>
            <ul className="space-y-1 font-sans text-xs text-pencil-gray">
              <li className={passwordChecks.minLength ? 'text-green-700' : ''}>At least 8 characters</li>
              <li className={passwordChecks.hasLetter ? 'text-green-700' : ''}>Contains a letter</li>
              <li className={passwordChecks.hasNumber ? 'text-green-700' : ''}>Contains a number</li>
            </ul>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-sm px-4 py-3 text-red-700 text-sm font-sans">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest py-4 hover:bg-ink-black transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'Updating Password...' : 'Reset Password'}
          </button>
        </form>
      )}

      {tokenStatus === 'valid' && isSuccess && (
        <div className="space-y-5">
          <div className="bg-paper-aged border border-blueprint-navy/20 rounded-sm px-4 py-4">
            <p className="font-sans text-ink-black text-sm">
              Password updated successfully. Please sign in with your new password.
            </p>
          </div>
          <Link
            to="/login"
            className="w-full inline-flex justify-center bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest py-4 hover:bg-ink-black transition-colors"
          >
            Go To Login
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
