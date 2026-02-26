import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Check, Lock, AlertCircle, UserRound } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthLayout from '../components/auth/AuthLayout';
import { ApiError, apiPost } from '../lib/api';
import { EASING, DURATION } from '../lib/animations';
import { useAuth } from '../contexts/AuthContext';

export default function SignupPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [signupStep, setSignupStep] = useState<'details' | 'verify'>('details');
  const [verificationCode, setVerificationCode] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    referralCode: searchParams.get('ref')?.trim().toUpperCase() || searchParams.get('referral_code')?.trim().toUpperCase() || '',
  });

  // Note: focusedField state kept for future extension
  void focusedField;

  const passwordChecks = {
    minLength: formData.password.length >= 8,
    hasLetter: /[A-Za-z]/.test(formData.password),
    hasNumber: /\d/.test(formData.password),
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!passwordChecks.minLength || !passwordChecks.hasLetter || !passwordChecks.hasNumber) {
      setError('Password must be at least 8 characters with one letter and one number.');
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setIsSubmitting(true);

    try {
      if (signupStep === 'details') {
        await apiPost<{ success: boolean; message?: string }>('/api/auth/register/request-code', formData);
        setSignupStep('verify');
        setVerificationCode('');
        setIsSubmitting(false);
        return;
      }

      const response = await apiPost<{ token: string; message?: string; beta_unlimited_granted?: number }>('/api/auth/register', {
        ...formData,
        code: verificationCode,
        referral_code: formData.referralCode || undefined,
      });
      setSuccessMessage(
        response.message ?? "Thank you for being a beta user, you've been gifted free unlimited for a month."
      );
      login(response.token);
      window.setTimeout(() => navigate('/dashboard'), 1200);
    } catch (err) {
      console.error('Signup failed:', err);
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('System error — retry');
      }
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await apiPost<{ success: boolean; message?: string }>('/api/auth/register/request-code', formData);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('System error — retry');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Animation variants
  const formItemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: DURATION.normal,
        ease: EASING.entrance,
        delay: 0.5 + i * 0.1,
      },
    }),
  };

  const errorVariants = {
    hidden: { opacity: 0, y: -20, scale: 0.9, rotate: -5 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      rotate: 0,
      transition: {
        duration: DURATION.slow,
        ease: [0.34, 1.56, 0.64, 1] as const,
      },
    },
    exit: {
      opacity: 0,
      y: -10,
      transition: { duration: DURATION.fast },
    },
  };

  const shakeAnimation = shake
    ? { x: [0, -6, 6, -6, 6, 0], transition: { duration: 0.4 } }
    : {};

  // Checkmark animation for password requirements
  const checkVariants = {
    unchecked: { scale: 0.8, opacity: 0.5 },
    checked: { scale: 1, opacity: 1, transition: { type: 'spring' as const, stiffness: 500, damping: 30 } },
  };

  return (
    <AuthLayout>
      <motion.div animate={shakeAnimation} className="relative">
        <form onSubmit={handleSubmit} className="space-y-3">
          {formData.referralCode && (
            <motion.div
              custom={-1}
              variants={formItemVariants}
              initial="hidden"
              animate="visible"
              className="border border-blueprint-navy/20 bg-blueprint-navy/5 px-3 py-2"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-blueprint-navy">
                Referral Applied: {formData.referralCode}
              </p>
            </motion.div>
          )}

          {/* Full Name Field */}
          <motion.div
            custom={0}
            variants={formItemVariants}
            initial="hidden"
            animate="visible"
            className="space-y-2 group"
          >
            <label htmlFor="signup-name" className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-ink-muted uppercase tracking-[0.2em]">
                Full Name
              </span>
            </label>
            <div className="relative">
              <input
                id="signup-name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  setError(null);
                }}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField(null)}
                className="w-full bg-transparent border-b-2 border-ink-black/20 py-2.5 pr-8 text-ink-black font-mono text-sm placeholder:text-ink-muted/50 focus:outline-none focus:border-b-gold focus:ring-1 focus:ring-gold/30 transition-all duration-200"
                placeholder="Dr. Eleanor Ainsworth"
                autoComplete="name"
              />
              <UserRound className="absolute right-0 top-3 w-4 h-4 text-ink-muted opacity-50 group-focus-within:text-gold group-focus-within:opacity-100 transition-all duration-200" />
            </div>
          </motion.div>

          {/* Student ID Field */}
          <motion.div
            custom={1}
            variants={formItemVariants}
            initial="hidden"
            animate="visible"
            className="space-y-2 group"
          >
            <label htmlFor="signup-email" className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-ink-muted uppercase tracking-[0.2em]">
                Student ID / Email
              </span>
            </label>
            <div className="relative">
              <input
                id="signup-email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  setError(null);
                }}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                className="w-full bg-transparent border-b-2 border-ink-black/20 py-2.5 pr-8 text-ink-black font-mono text-sm placeholder:text-ink-muted/50 focus:outline-none focus:border-b-gold focus:ring-1 focus:ring-gold/30 transition-all duration-200"
                placeholder="name@institution.edu"
                autoComplete="email"
              />
              <UserRound className="absolute right-0 top-3 w-4 h-4 text-ink-muted opacity-50 group-focus-within:text-gold group-focus-within:opacity-100 transition-all duration-200" />
            </div>
          </motion.div>

          {/* Passcode Field */}
          <motion.div
            custom={2}
            variants={formItemVariants}
            initial="hidden"
            animate="visible"
            className="space-y-2 group"
          >
            <label htmlFor="signup-password" className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-ink-muted uppercase tracking-[0.2em]">
                Passcode
              </span>
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={formData.password}
                onChange={(e) => {
                  setFormData({ ...formData, password: e.target.value });
                  setError(null);
                }}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                className="w-full bg-transparent border-b-2 border-ink-black/20 py-2.5 pr-8 text-ink-black font-mono text-sm placeholder:text-ink-muted/50 focus:outline-none focus:border-b-gold focus:ring-1 focus:ring-gold/30 transition-all duration-200"
                placeholder="••••••••••••"
                autoComplete="new-password"
              />
              <motion.button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0 top-3 text-ink-muted opacity-50 hover:text-ink-muted hover:opacity-100 focus-within:text-gold focus-within:opacity-100 transition-all duration-150"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <AnimatePresence mode="wait">
                  {showPassword ? (
                    <motion.div
                      key="eyeoff"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.15 }}
                    >
                      <EyeOff className="w-4 h-4" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="eye"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Eye className="w-4 h-4" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </motion.div>

          {/* Password Requirements */}
          {signupStep === 'details' ? (
            <motion.div
              custom={3}
              variants={formItemVariants}
              initial="hidden"
              animate="visible"
            >
              <div className="bg-paper-aged/50 border border-ink-black/10 px-3 py-1.5">
                <p className="font-mono text-[9px] uppercase tracking-widest text-ink-muted mb-2">
                  Code Requirements
                </p>
                <ul className="space-y-1.5">
                  {[
                    { check: passwordChecks.minLength, label: '8+ characters' },
                    { check: passwordChecks.hasLetter, label: 'Contains letter' },
                    { check: passwordChecks.hasNumber, label: 'Contains number' },
                  ].map((req, i) => (
                    <li
                      key={i}
                      className={`flex items-center gap-2 font-mono text-[10px] transition-colors duration-200 ${
                        req.check ? 'text-green-700' : 'text-ink-muted'
                      }`}
                    >
                      <motion.div
                        variants={checkVariants}
                        initial="unchecked"
                        animate={req.check ? 'checked' : 'unchecked'}
                        className="w-4 h-4 flex items-center justify-center"
                      >
                        {req.check ? (
                          <Check className="w-3 h-3" strokeWidth={3} />
                        ) : (
                          <div className="w-2.5 h-2.5 border border-ink-muted/30" />
                        )}
                      </motion.div>
                      {req.label}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ) : (
            <motion.div
              custom={3}
              variants={formItemVariants}
              initial="hidden"
              animate="visible"
              className="space-y-2 group"
            >
              <label htmlFor="signup-verification-code" className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-ink-muted uppercase tracking-[0.2em]">
                  Verification Code
                </span>
              </label>
              <input
                id="signup-verification-code"
                type="text"
                required
                value={verificationCode}
                onChange={(e) => {
                  setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setError(null);
                }}
                className="w-full bg-transparent border-b-2 border-ink-black/20 py-2.5 text-ink-black font-mono text-sm placeholder:text-ink-muted/50 focus:outline-none focus:border-b-gold focus:ring-1 focus:ring-gold/30 transition-all duration-200 tracking-[0.25em]"
                placeholder="000000"
                maxLength={6}
              />
              <p className="text-[10px] font-mono text-ink-muted">
                Enter the 6-digit code we sent to {formData.email}.
              </p>
            </motion.div>
          )}

          {/* Error Message */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                variants={errorVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="overflow-hidden"
              >
                <div className="bg-stamp-red/10 border-2 border-stamp-red/40 px-4 py-3 flex items-start gap-3 relative">
                  <div
                    className="absolute inset-0 opacity-30 pointer-events-none"
                    style={{
                      maskImage: `url("data:image/svg+xml,%3Csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
                    }}
                  />
                  <AlertCircle className="w-4 h-4 text-stamp-red flex-shrink-0 mt-0.5 relative z-10" />
                  <span className="font-mono text-xs text-stamp-red relative z-10 font-semibold">
                    {error}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Success Message */}
          <AnimatePresence mode="wait">
            {successMessage && (
              <motion.div
                variants={errorVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="overflow-hidden"
              >
                <div className="bg-forest-green/10 border-2 border-forest-green/40 px-4 py-3 flex items-start gap-3 relative">
                  <Check className="w-4 h-4 text-forest-green flex-shrink-0 mt-0.5 relative z-10" />
                  <span className="font-mono text-xs text-forest-green relative z-10 font-semibold">
                    {successMessage}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Request Clearance Button - Lever style */}
          <motion.div
            custom={4}
            variants={formItemVariants}
            initial="hidden"
            animate="visible"
            className="pt-1"
          >
            <motion.button
              type="submit"
              disabled={isSubmitting}
              className="w-full relative group outline-none disabled:opacity-70"
              whileHover={{ y: -1 }}
              whileTap={{ y: 2 }}
            >
              {/* Shadow/depth layer */}
              <div className="absolute inset-0 bg-ink-black/80 rounded-sm translate-y-1.5" />

              {/* Main button */}
              <div className="relative bg-ink-black text-paper-surface py-3.5 px-4 rounded-sm shadow-[0_4px_0_#0f1623,0_5px_10px_rgba(0,0,0,0.3)] active:shadow-[0_0_0_#0f1623,inset_0_2px_5px_rgba(0,0,0,0.2)] active:translate-y-[2px] transition-all flex items-center justify-center gap-2 overflow-hidden">
                <span className="relative z-10 tracking-wider uppercase text-xs font-bold">
                  {isSubmitting
                    ? 'Processing...'
                    : (signupStep === 'details' ? 'Send Verification Code' : 'Create Account')}
                </span>
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin relative z-10" />
                ) : (
                  <Lock className="w-4 h-4 relative z-10 group-hover:translate-x-0.5 transition-transform duration-200" />
                )}
                {/* Button Texture Overlay */}
                <div
                  className="absolute inset-0 opacity-10 pointer-events-none"
                  style={{
                    backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.1) 0, rgba(255,255,255,0.1) 1px, transparent 1px, transparent 4px)',
                  }}
                />
              </div>
            </motion.button>
          </motion.div>
        </form>

        {/* Footer */}
        <motion.div
          className="mt-6 pt-4 border-t border-dashed border-ink-black/20 flex items-center justify-between"
          custom={5}
          variants={formItemVariants}
          initial="hidden"
          animate="visible"
        >
          <div
            className="border border-blueprint-navy text-blueprint-navy text-[9px] font-mono uppercase tracking-wider px-2 py-1 transform -rotate-1 opacity-80"
            style={{ fontFamily: 'IBM Plex Mono, monospace' }}
          >
            New<br />Enrollment
          </div>
          <div className="text-right">
            {signupStep === 'verify' && (
              <button
                type="button"
                onClick={handleResendCode}
                disabled={isSubmitting}
                className="block text-[10px] font-mono uppercase tracking-wider text-blueprint-navy hover:underline mb-2 disabled:opacity-50"
              >
                Resend Code
              </button>
            )}
            <span className="block text-[10px] font-mono text-ink-muted uppercase">Have Clearance?</span>
            <Link
              to="/login"
              className="text-xs font-serif text-ink-black border-b border-gold hover:border-stamp-red transition-colors pb-0.5"
            >
              Authenticate
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </AuthLayout>
  );
}
