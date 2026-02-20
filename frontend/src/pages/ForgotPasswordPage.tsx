import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Mail, AlertCircle, ArrowRight } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import { apiPost, ApiError } from '../lib/api';
import { EASING, DURATION } from '../lib/animations';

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

  // Form item animations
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

  // Error seal animation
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

  return (
    <AuthLayout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.normal, ease: EASING.entrance }}
      >
        <div className="text-center mb-8">
          <h2 className="font-serif font-semibold text-ink-black text-3xl mb-2">Reset Password</h2>
          <p className="font-sans text-pencil-gray text-sm">
            Enter your account email and we&apos;ll send a secure reset link.
          </p>
        </div>

        {isSubmitted ? (
          <motion.div
            className="space-y-5"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: DURATION.normal, ease: EASING.entrance }}
          >
            <div className="bg-paper-aged border border-blueprint-navy/20 rounded-sm px-4 py-4">
              <p className="font-sans text-ink-black text-sm leading-relaxed">
                If an account exists for that email, we sent a password reset link.
              </p>
            </div>
            <Link
              to="/login"
              className="w-full inline-flex justify-center items-center gap-2 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest py-4 hover:bg-ink-black transition-colors"
            >
              Back To Login
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <motion.div
              custom={0}
              variants={formItemVariants}
              initial="hidden"
              animate="visible"
              className="space-y-2 group"
            >
              <label
                htmlFor="forgot-email"
                className="text-[10px] font-mono font-bold text-ink-muted uppercase tracking-[0.2em] block"
              >
                Email Address
              </label>
              <div className="relative">
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  className="w-full bg-transparent border-b-2 border-ink-black/20 py-2.5 pr-8 text-ink-black font-mono text-sm placeholder:text-ink-muted/50 focus:outline-none focus:border-b-gold focus:ring-1 focus:ring-gold/30 transition-all duration-200"
                  placeholder="name@institution.edu"
                  autoComplete="email"
                />
                <Mail className="absolute right-0 top-3 w-4 h-4 text-ink-muted opacity-50 group-focus-within:text-gold group-focus-within:opacity-100 transition-all duration-200" />
              </div>
            </motion.div>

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

            <motion.div
              custom={2}
              variants={formItemVariants}
              initial="hidden"
              animate="visible"
              className="pt-4"
            >
              <motion.button
                type="submit"
                disabled={isSubmitting}
                className="w-full relative group outline-none disabled:opacity-70"
                whileHover={{ y: -1 }}
                whileTap={{ y: 2 }}
              >
                <div className="absolute inset-0 bg-ink-black/80 rounded-sm translate-y-1.5" />
                <div className="relative bg-ink-black text-paper-surface py-3.5 px-4 rounded-sm shadow-[0_4px_0_#0f1623,0_5px_10px_rgba(0,0,0,0.3)] active:shadow-[0_0_0_#0f1623,inset_0_2px_5px_rgba(0,0,0,0.2)] active:translate-y-[2px] transition-all flex items-center justify-center gap-2 overflow-hidden">
                  <span className="relative z-10 tracking-wider uppercase text-xs font-bold">
                    {isSubmitting ? 'Sending...' : 'Send Reset Link'}
                  </span>
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin relative z-10" />
                  ) : (
                    <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform duration-200" />
                  )}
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
        )}

        <motion.div
          className="mt-8 pt-6 border-t border-dashed border-ink-black/20 flex items-center justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: DURATION.normal }}
        >
          <div
            className="border border-blueprint-navy text-blueprint-navy text-[9px] font-mono uppercase tracking-wider px-2 py-1 transform -rotate-1 opacity-80"
            style={{ fontFamily: 'IBM Plex Mono, monospace' }}
          >
            Account<br />Recovery
          </div>
          <div className="text-right">
            <span className="block text-[10px] font-mono text-ink-muted uppercase">Remembered?</span>
            <Link
              to="/login"
              className="text-xs font-serif text-ink-black border-b border-gold hover:border-stamp-red transition-colors pb-0.5"
            >
              Sign In
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </AuthLayout>
  );
}
