import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import { apiPost, ApiError } from '../lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await apiPost<{ success: boolean; message: string }>('/api/auth/forgot-password', { email });
      setIsSubmitted(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <h2 className="font-serif font-semibold text-ink-black text-3xl mb-2">Reset Password</h2>
        <p className="font-sans text-pencil-gray text-sm">
          Enter your account email and we&apos;ll send a secure reset link.
        </p>
      </div>

      {isSubmitted ? (
        <div className="space-y-5">
          <div className="bg-paper-aged border border-blueprint-navy/20 rounded-sm px-4 py-4">
            <p className="font-sans text-ink-black text-sm leading-relaxed">
              If an account exists for that email, we sent a password reset link.
            </p>
          </div>
          <Link
            to="/login"
            className="w-full inline-flex justify-center bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest py-4 hover:bg-ink-black transition-colors"
          >
            Back To Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest mb-2 block">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              className="w-full bg-paper-cream border border-pencil-gray/30 rounded-sm px-4 py-3 font-sans text-ink-black text-sm placeholder:text-pencil-gray/50 focus:outline-none focus:border-blueprint-navy transition-colors"
              placeholder="you@university.edu"
            />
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
            {isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
          </button>
        </form>
      )}

      <div className="mt-6 pt-6 border-t border-pencil-gray/20">
        <p className="font-sans text-pencil-gray text-sm text-center">
          Remembered your password?{' '}
          <Link to="/login" className="text-blueprint-navy hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
