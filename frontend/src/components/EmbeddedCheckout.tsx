import { useState, useEffect } from 'react';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, CreditCard, AlertCircle } from 'lucide-react';
import { apiPost } from '../lib/api';
import { EASING, DURATION } from '../lib/animations';

const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';

let stripePromise: Promise<Stripe | null> | null = null;

const getStripe = () => {
  if (!stripePromise && STRIPE_PUBLISHABLE_KEY) {
    stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
  }
  return stripePromise;
};

type PlanId = 'starter' | 'unlimited';

interface Plan {
  id: PlanId;
  name: string;
  price: number;
  priceLabel: string;
  description: string;
}

const plans: Record<PlanId, Plan> = {
  starter: {
    id: 'starter',
    name: 'Starter',
    price: 10,
    priceLabel: '$10',
    description: 'Full question library, all exam presets, and detailed step-by-step solutions',
  },
  unlimited: {
    id: 'unlimited',
    name: 'Unlimited',
    price: 20,
    priceLabel: '$20',
    description: 'Everything in Starter plus custom midterm weighting and unlimited practice sessions',
  },
};

interface CheckoutFormProps {
  plan: PlanId;
  onSuccess: () => void;
  onCancel: () => void;
}

function CheckoutForm({ plan, onSuccess, onCancel }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const planDetails = plans[plan];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      setError('Payment system not loaded. Please try again.');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Confirm the setup
      const { error: submitError, setupIntent } = await stripe.confirmSetup({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/success`,
        },
        redirect: 'if_required',
      });

      if (submitError) {
        throw new Error(submitError.message);
      }

      if (setupIntent?.status === 'succeeded') {
        // Create subscription on backend
        const response = await apiPost<{
          subscription_id: string;
          status: string;
          plan: string;
        }>('/api/stripe/subscribe', {
          plan: plan,
          payment_method_id: setupIntent.payment_method,
          customer_id: (setupIntent as unknown as { customer: string }).customer,
        });

        if (response.status === 'active' || response.status === 'trialing') {
          onSuccess();
        } else {
          throw new Error('Subscription not active. Please try again.');
        }
      } else {
        throw new Error('Payment setup incomplete. Please try again.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Plan Summary - Technical Stamp Style */}
      <div className="bg-white border-l-4 border-blueprint-navy p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-serif text-lg text-ink-black">{planDetails.name} Plan</p>
            <p className="font-sans text-sm text-pencil-gray">{planDetails.description}</p>
          </div>
          <div className="text-right">
            <p className="font-serif text-2xl text-ink-black">{planDetails.priceLabel}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil-gray">/month</p>
          </div>
        </div>
      </div>

      {/* Payment Element */}
      <div className="space-y-3">
        <label className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy flex items-center gap-2">
          <CreditCard className="w-4 h-4" />
          Payment Details
        </label>
        <div className="bg-white p-1">
          <PaymentElement
            onReady={() => setIsReady(true)}
            options={{
              layout: 'tabs',
              defaultValues: {
                billingDetails: {
                  name: '',
                },
              },
            }}
          />
        </div>
      </div>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-start gap-2 border-l-4 border-stamp-red bg-stamp-red/5 px-3 py-2 text-stamp-red text-sm"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Security Note */}
      <div className="flex items-center gap-2 text-pencil-gray/70 text-xs">
        <Lock className="w-3 h-3" />
        <span>Payments secured by Stripe. We never store your card details.</span>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <motion.button
          type="button"
          onClick={onCancel}
          disabled={isProcessing}
          className="flex-1 py-3 border border-pencil-gray/30 bg-white font-condensed text-xs uppercase tracking-widest text-pencil-gray hover:border-pencil-gray/50 hover:bg-paper-cream transition-colors disabled:opacity-50"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Cancel
        </motion.button>
        <motion.button
          type="submit"
          disabled={!stripe || !isReady || isProcessing}
          className="flex-1 py-3 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-ink-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          whileHover={!isProcessing ? { scale: 1.02 } : {}}
          whileTap={!isProcessing ? { scale: 0.98 } : {}}
        >
          {isProcessing ? (
            <>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full"
              />
              Processing...
            </>
          ) : (
            <>
              Subscribe {planDetails.priceLabel}/mo
            </>
          )}
        </motion.button>
      </div>
    </form>
  );
}

interface EmbeddedCheckoutProps {
  plan: PlanId;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EmbeddedCheckout({ plan, isOpen, onClose, onSuccess }: EmbeddedCheckoutProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isHostedCheckoutLoading, setIsHostedCheckoutLoading] = useState(false);

  useEffect(() => {
    if (!STRIPE_PUBLISHABLE_KEY) {
      return;
    }
    if (isOpen && !clientSecret) {
      setIsLoading(true);
      apiPost<{ client_secret: string; customer_id: string }>('/api/stripe/setup-intent', {})
        .then((data) => {
          setClientSecret(data.client_secret);
          setIsLoading(false);
        })
        .catch((err) => {
          setError(err instanceof Error ? err.message : 'Failed to initialize payment');
          setIsLoading(false);
        });
    }
  }, [isOpen, clientSecret]);

  // Reset state when closed
  useEffect(() => {
    if (!isOpen) {
      setClientSecret(null);
      setError(null);
      setIsLoading(false);
    }
  }, [isOpen]);

  const stripe = getStripe();

  const startHostedCheckout = async () => {
    setIsHostedCheckoutLoading(true);
    setError(null);
    try {
      const data = await apiPost<{ checkout_url?: string }>('/api/stripe/create-checkout', { plan });
      if (!data.checkout_url) {
        throw new Error('Checkout URL missing from server response');
      }
      window.location.href = data.checkout_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start checkout');
      setIsHostedCheckoutLoading(false);
    }
  };

  if (!STRIPE_PUBLISHABLE_KEY) {
    return (
      <AnimatePresence>
        {isOpen && (
          <CheckoutModal onClose={onClose}>
            <div className="text-center py-8">
              <div className="w-16 h-16 border-2 border-stamp-red mx-auto mb-4 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-stamp-red" />
              </div>
              <p className="font-serif text-lg text-ink-black mb-2">Payment Not Configured</p>
              <p className="font-sans text-sm text-pencil-gray mb-6">
                Stripe embed is not configured in this environment. You can still continue with hosted checkout.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={startHostedCheckout}
                  disabled={isHostedCheckoutLoading}
                  className="px-6 py-2 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-ink-black transition-colors disabled:opacity-60"
                >
                  {isHostedCheckoutLoading ? 'Starting...' : 'Use Hosted Checkout'}
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2 border border-pencil-gray/30 bg-white font-condensed text-xs uppercase tracking-widest text-pencil-gray hover:border-pencil-gray/50 hover:bg-paper-cream transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </CheckoutModal>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <CheckoutModal onClose={onClose}>
          <div className="space-y-4">
            {/* Header - Technical Stamp Style */}
            <div className="flex items-center justify-between pb-4 border-b-2 border-blueprint-navy/20">
              <div>
                <p className="font-condensed text-[10px] uppercase tracking-[0.18em] text-blueprint-navy/70 mb-1">
                  Secure Checkout
                </p>
                <h2 className="font-serif text-xl text-ink-black">Complete Your Subscription</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-blueprint-navy/5 transition-colors"
                aria-label="Close checkout"
              >
                <X className="w-5 h-5 text-pencil-gray" />
              </button>
            </div>

            {/* Content */}
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="inline-block w-8 h-8 border-2 border-blueprint-navy border-t-transparent rounded-full"
                />
                <p className="font-sans text-sm text-pencil-gray">Initializing secure payment...</p>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 border-2 border-stamp-red mx-auto mb-4 flex items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-stamp-red" />
                </div>
                <p className="font-serif text-lg text-ink-black mb-2">Something went wrong</p>
                <p className="font-sans text-sm text-pencil-gray mb-6">{error}</p>
                <button
                  onClick={onClose}
                  className="px-6 py-2 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-ink-black transition-colors"
                >
                  Close
                </button>
              </div>
            ) : clientSecret ? (
              <Elements
                stripe={stripe}
                options={{
                  clientSecret,
                  appearance: {
                    theme: 'stripe',
                    variables: {
                      // Engineering Library color palette
                      colorPrimary: '#1E3A5F',           // blueprint-navy
                      colorBackground: '#FAF9F6',        // paper-cream (slightly lighter for forms)
                      colorText: '#1A1A1A',              // ink-black
                      colorDanger: '#C53030',            // stamp-red
                      colorSuccess: '#2D5A3D',           // archive-green
                      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
                      borderRadius: '0px',               // sharp corners for index card feel
                      spacingUnit: '4px',
                      fontSizeBase: '14px',
                    },
                    rules: {
                      '.Input': {
                        backgroundColor: '#FFFFFF',
                        border: '1px solid rgba(30, 58, 95, 0.2)',
                        boxShadow: 'none',
                        padding: '12px',
                      },
                      '.Input:focus': {
                        border: '2px solid #1E3A5F',
                        outline: 'none',
                      },
                      '.Input--invalid': {
                        border: '2px solid #C53030',
                      },
                      '.Label': {
                        fontFamily: 'system-ui, sans-serif',
                        fontSize: '12px',
                        fontWeight: '500',
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                        color: '#1E3A5F',
                        marginBottom: '8px',
                      },
                      '.Tab': {
                        backgroundColor: '#FAF9F6',
                        border: '1px solid rgba(30, 58, 95, 0.15)',
                        borderRadius: '0px',
                      },
                      '.Tab--selected': {
                        backgroundColor: '#1E3A5F',
                        color: '#F5F1E8',
                        border: '1px solid #1E3A5F',
                      },
                      '.Tab:hover': {
                        backgroundColor: 'rgba(30, 58, 95, 0.05)',
                      },
                      '.Tab--selected:hover': {
                        backgroundColor: '#1E3A5F',
                      },
                      '.CheckboxInput': {
                        border: '1px solid rgba(30, 58, 95, 0.3)',
                        borderRadius: '0px',
                      },
                      '.CheckboxInput--checked': {
                        backgroundColor: '#1E3A5F',
                        border: '1px solid #1E3A5F',
                      },
                      '.Error': {
                        color: '#C53030',
                        fontSize: '13px',
                        marginTop: '8px',
                      },
                    },
                  },
                }}
              >
                <CheckoutForm plan={plan} onSuccess={onSuccess} onCancel={onClose} />
              </Elements>
            ) : null}
          </div>
        </CheckoutModal>
      )}
    </AnimatePresence>
  );
}

function CheckoutModal({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <>
      {/* Backdrop with blueprint tint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-blueprint-navy/40 z-50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal - Index Card Style */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: DURATION.fast, ease: EASING.entrance }}
        className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg md:max-h-[90vh] bg-paper-cream z-50 overflow-auto shadow-2xl border border-pencil-gray/20"
      >
        {/* Subtle index card lines effect */}
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 23px, rgba(30, 58, 95, 0.03) 23px, rgba(30, 58, 95, 0.03) 24px)',
            backgroundAttachment: 'local',
          }}
        />
        <div className="p-6 md:p-8 relative">
          {children}
        </div>
      </motion.div>
    </>
  );
}
