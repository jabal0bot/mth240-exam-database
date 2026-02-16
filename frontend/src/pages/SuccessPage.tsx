import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { apiGet, ApiError } from '../lib/api';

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
      const sessionId = searchParams.get('session_id');
      if (!sessionId) {
        if (!cancelled) {
          setState('failed');
          setMessage('Missing checkout session. Please retry from the upgrade page.');
        }
        return;
      }

      try {
        const response = await apiGet<{ status?: string; payment_status?: string; applied_plan?: PaidPlan }>(
          `/api/stripe/session/${sessionId}`
        );
        if (!cancelled) {
          if (response.applied_plan) setPlan(response.applied_plan);
          setState('success');
          setMessage('Your plan is active. You can start studying right away.');
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError) {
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

  return (
    <div className="min-h-screen bg-paper-cream flex items-center justify-center px-8">
      <div className="max-w-md text-center">
        {state === 'success' ? (
          <div className="w-20 h-20 bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
        ) : (
          <div className="w-20 h-20 bg-red-100 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
        )}

        <h1 className="font-serif font-semibold text-ink-black text-3xl mb-3">
          {state === 'checking' ? 'Verifying Payment' : state === 'success' ? 'Payment Successful' : 'Payment Not Verified'}
        </h1>
        <p className="font-sans text-pencil-gray mb-8">{message}</p>
        {state === 'success' && plan && (
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-blueprint-navy mb-8">
            Activated plan: {plan}
          </p>
        )}

        {state === 'success' ? (
          <Link to="/dashboard" className="btn-blueprint">
            Go to Dashboard
          </Link>
        ) : (
          <Link to="/upgrade" className="btn-blueprint">
            Back to Upgrade
          </Link>
        )}
      </div>
    </div>
  );
}
