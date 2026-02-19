import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';
import { apiGet, ApiError, publishCreditBalance } from '../lib/api';
import { EASING } from '../lib/animations';

type PaymentState = 'checking' | 'success' | 'failed';
type PaidPlan = 'starter' | 'unlimited';

export default function SuccessPage() {
  const [searchParams] = useSearchParams();
  const [state, setState] = useState<PaymentState>('checking');
  const [message, setMessage] = useState('Verifying your payment...');
  const [plan, setPlan] = useState<PaidPlan | null>(null);

  useEffect(() => {
    let cancelled = false;

    const verifyPayment = async () => {
      const applyVerifiedSession = (response: {
        status?: string;
        payment_status?: string;
        applied_plan?: PaidPlan;
        credits?: number;
      }) => {
        if (response.applied_plan) setPlan(response.applied_plan);
        if (response.payment_status === 'paid' || response.status === 'complete') {
          setState('success');
          setMessage('Your plan is active. You can start studying right away.');
          if (typeof response.credits === 'number') {
            publishCreditBalance(response.credits);
          }
          return;
        }
        setState('failed');
        setMessage('Payment is still processing. Please refresh in a moment.');
      };

      const sessionId = searchParams.get('session_id');
      if (!sessionId) {
        if (!cancelled) {
          setState('failed');
          setMessage('Missing checkout session. Please retry from the upgrade page.');
        }
        return;
      }

      try {
        const response = await apiGet<{
          status?: string;
          payment_status?: string;
          applied_plan?: PaidPlan;
          credits?: number;
        }>(`/api/stripe/session/${sessionId}`);
        if (!cancelled) {
          applyVerifiedSession(response);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          try {
            const publicResponse = await apiGet<{
              status?: string;
              payment_status?: string;
              applied_plan?: PaidPlan;
              credits?: number;
            }>(`/api/stripe/session/public/${sessionId}`);
            if (!cancelled) {
              applyVerifiedSession(publicResponse);
            }
            return;
          } catch (publicErr) {
            if (publicErr instanceof ApiError) {
              setMessage(publicErr.message);
            } else {
              setMessage('Unable to verify payment. Please try again.');
            }
          }
        } else if (err instanceof ApiError) {
          setMessage(err.message);
        } else {
          setMessage('Unable to verify payment. Please try again.');
        }
        setState('failed');
      }
    };

    void verifyPayment();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const resolvedPlan = plan ?? 'starter';

  return (
    <div className="min-h-screen bg-paper-cream paper-texture flex items-center justify-center px-4 sm:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASING.entrance }}
        className="w-full max-w-md"
      >
        <div className="index-card p-8 sm:p-10 text-center">
          {/* Icon */}
          <div className="mb-6">
            {state === 'success' ? (
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="w-20 h-20 border-2 border-blueprint-navy bg-blueprint-navy/10 flex items-center justify-center mx-auto"
              >
                <CheckCircle className="w-10 h-10 text-blueprint-navy" />
              </motion.div>
            ) : state === 'checking' ? (
              <div className="w-20 h-20 border-2 border-pencil-gray/30 bg-paper-aged flex items-center justify-center mx-auto">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                  className="w-8 h-8 border-2 border-blueprint-navy border-t-transparent"
                />
              </div>
            ) : (
              <div className="w-20 h-20 border-2 border-stamp-red/30 bg-stamp-red/10 flex items-center justify-center mx-auto">
                <AlertCircle className="w-10 h-10 text-stamp-red" />
              </div>
            )}
          </div>

          {/* Title */}
          <h1 className="font-serif text-2xl sm:text-3xl text-ink-black mb-3">
            {state === 'checking'
              ? 'Verifying Payment'
              : state === 'success'
                ? 'Payment Successful'
                : 'Payment Not Verified'}
          </h1>

          {/* Message */}
          <p className="font-sans text-pencil-gray mb-6">{message}</p>

          {/* Plan Badge */}
          {state === 'success' && (
            <div className="mb-6">
              <span
                className={`inline-flex items-center gap-2 px-4 py-2 font-condensed text-xs uppercase tracking-widest ${
                  resolvedPlan === 'unlimited'
                    ? 'border-2 border-stamp-red text-stamp-red'
                    : 'border-2 border-blueprint-navy text-blueprint-navy'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                {resolvedPlan === 'unlimited' ? 'Unlimited Plan' : 'Starter Plan'} Activated
              </span>
            </div>
          )}

          {/* Features List */}
          {state === 'success' && (
            <div className="mb-8 border border-pencil-gray/15 bg-paper-aged p-4 text-left">
              <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80 mb-3">
                You now have access to:
              </p>
              <ul className="space-y-2">
                {(resolvedPlan === 'starter'
                  ? [
                      'Full technique library',
                      'Full pattern mastery',
                      'Full question library',
                      'Full midterm generator',
                    ]
                  : [
                      'Everything in Starter',
                      'Midterm analysis unlocked',
                      'Full customization access',
                      'Discord community access',
                      'Request courses & features',
                    ]
                ).map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 font-sans text-sm text-ink-black">
                    <CheckCircle className="w-4 h-4 text-blueprint-navy shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* CTA Button */}
          <Link
            to={state === 'success' ? '/dashboard' : '/upgrade'}
            className={`inline-flex items-center justify-center gap-2 w-full py-3 font-condensed text-xs uppercase tracking-widest transition-colors ${
              state === 'success'
                ? 'bg-blueprint-navy text-paper-cream hover:bg-ink-black'
                : 'border border-pencil-gray/30 hover:border-blueprint-navy/40 hover:text-blueprint-navy'
            }`}
          >
            {state === 'success' ? 'Go to Dashboard' : 'Back to Upgrade'}
            <ArrowRight className="w-4 h-4" />
          </Link>

          {/* Support Link */}
          {state === 'failed' && (
            <p className="mt-4 font-sans text-xs text-pencil-gray">
              Need help?{' '}
              <a href="mailto:support@arkived.org" className="text-blueprint-navy hover:underline">
                Contact support
              </a>
            </p>
          )}
        </div>

        {/* Date Stamp */}
        <div className="text-center mt-4">
          <span className="date-stamp inline-block">ARKIVED</span>
        </div>
      </motion.div>
    </div>
  );
}
