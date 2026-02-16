import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import { ApiError, apiPost } from '../lib/api';

export default function SignupPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const passwordChecks = {
    minLength: formData.password.length >= 8,
    hasLetter: /[A-Za-z]/.test(formData.password),
    hasNumber: /\d/.test(formData.password),
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!passwordChecks.minLength || !passwordChecks.hasLetter || !passwordChecks.hasNumber) {
      setError('Password must be at least 8 characters and include at least one letter and one number.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiPost<{ token: string }>('/api/auth/register', formData);
      localStorage.setItem('session', response.token);
      navigate('/dashboard');
    } catch (err) {
      console.error('Signup failed:', err);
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
        <h2 className="font-serif font-semibold text-ink-black text-3xl mb-2">
          Create Account
        </h2>
        <p className="font-sans text-pencil-gray text-sm">
          Start with 5 free credits per month. No credit card required.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest mb-2 block">
            Full Name
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => {
              setFormData({ ...formData, name: e.target.value });
              setError(null);
            }}
            className="w-full bg-paper-cream border border-pencil-gray/30 rounded-sm px-4 py-3 font-sans text-ink-black text-sm placeholder:text-pencil-gray/50 focus:outline-none focus:border-blueprint-navy transition-colors"
            placeholder="John Doe"
          />
        </div>

        <div>
          <label className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest mb-2 block">
            Email Address
          </label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) => {
              setFormData({ ...formData, email: e.target.value });
              setError(null);
            }}
            className="w-full bg-paper-cream border border-pencil-gray/30 rounded-sm px-4 py-3 font-sans text-ink-black text-sm placeholder:text-pencil-gray/50 focus:outline-none focus:border-blueprint-navy transition-colors"
            placeholder="you@university.edu"
          />
        </div>

        <div>
          <label className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest mb-2 block">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={formData.password}
              onChange={(e) => {
                setFormData({ ...formData, password: e.target.value });
                setError(null);
              }}
              className="w-full bg-paper-cream border border-pencil-gray/30 rounded-sm px-4 py-3 font-sans text-ink-black text-sm placeholder:text-pencil-gray/50 focus:outline-none focus:border-blueprint-navy transition-colors pr-10"
              placeholder="At least 8 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-pencil-gray/50 hover:text-pencil-gray"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div className="bg-paper-aged border border-pencil-gray/20 rounded-sm px-3 py-3 mt-2">
            <p className="font-condensed text-pencil-gray text-[10px] uppercase tracking-widest mb-2">
              Password Requirements
            </p>
            <ul className="space-y-1 font-sans text-xs text-pencil-gray">
              <li className={passwordChecks.minLength ? 'text-green-700' : ''}>At least 8 characters</li>
              <li className={passwordChecks.hasLetter ? 'text-green-700' : ''}>Contains a letter</li>
              <li className={passwordChecks.hasNumber ? 'text-green-700' : ''}>Contains a number</li>
            </ul>
          </div>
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
          {isSubmitting ? 'Creating Account...' : 'Create Free Account'}
        </button>
      </form>

      <div className="mt-6 pt-6 border-t border-pencil-gray/20">
        <p className="font-sans text-pencil-gray text-sm text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-blueprint-navy hover:underline">
            Sign in
          </Link>
        </p>
      </div>

      <div className="mt-8 flex items-center justify-center gap-6 text-pencil-gray/60">
        <div className="flex items-center gap-2 text-xs">
          <CheckCircle className="w-4 h-4" />
          <span>Secure</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <CheckCircle className="w-4 h-4" />
          <span>No spam</span>
        </div>
      </div>
    </AuthLayout>
  );
}
