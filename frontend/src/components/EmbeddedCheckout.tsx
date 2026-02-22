import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { apiPost } from '../lib/api';

const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';
const STRIPE_CONFIGURED = STRIPE_PUBLISHABLE_KEY.length > 10;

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

interface EmbeddedCheckoutProps {
  plan: PlanId;
  isOpen: boolean;
  onClose: () => void;
}

export default function EmbeddedCheckout({ plan, isOpen, onClose }: EmbeddedCheckoutProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const planDetails = plans[plan];

  const createCheckoutSession = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiPost<{ checkout_url?: string; error?: string }>(
        '/api/stripe/create-checkout',
        { plan }
      );

      if (response.error) {
        throw new Error(response.error);
      }

      if (response.checkout_url) {
        // Redirect to Stripe Checkout
        window.location.href = response.checkout_url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err instanceof Error ? err.message : 'Failed to create checkout session');
    } finally {
      setIsLoading(false);
    }
  }, [plan]);

  // Create checkout session when modal opens
  useEffect(() => {
    if (isOpen && STRIPE_CONFIGURED) {
      createCheckoutSession();
    }
  }, [isOpen, createCheckoutSession]);

  // Reset state when closed
  useEffect(() => {
    if (!isOpen) {
      setCheckoutUrl(null);
      setError(null);
      setIsLoading(false);
    }
  }, [isOpen]);

  if (!STRIPE_CONFIGURED) {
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
                Stripe is not properly configured. Please contact support.
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-ink-black transition-colors"
              >
                Close
              </button>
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
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b-2 border-blueprint-navy/20">
              <div>
                <p className="font-condensed text-[10px] uppercase tracking-[0.18em] text-blueprint-navy/70 mb-1">
                  Secure Checkout
                </p>
                <h2 className="font-serif text-xl text-ink-black">
                  {planDetails.name} Plan - {planDetails.priceLabel}/mo
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-blueprint-navy/5 transition-colors"
                aria-label="Close checkout"
              >
                <X className="w-5 h-5 text-pencil-gray" />
              </button>
            </div>

            {/* Plan Summary */}
            <div className="bg-white border-l-4 border-blueprint-navy p-4 shadow-sm">
              <p className="font-sans text-sm text-pencil-gray">{planDetails.description}</p>
            </div>

            {/* Checkout Status */}
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="w-8 h-8 animate-spin text-blueprint-navy" />
                <p className="font-sans text-sm text-pencil-gray">Redirecting to secure payment...</p>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 border-2 border-stamp-red mx-auto mb-4 flex items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-stamp-red" />
                </div>
                <p className="font-serif text-lg text-ink-black mb-2">Something went wrong</p>
                <p className="font-sans text-sm text-pencil-gray mb-6">{error}</p>
                <button
                  onClick={createCheckoutSession}
                  className="px-6 py-2 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-ink-black transition-colors mr-3"
                >
                  Try Again
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2 border border-pencil-gray/30 text-pencil-gray font-condensed text-xs uppercase tracking-widest hover:border-pencil-gray/50 transition-colors"
                >
                  Close
                </button>
              </div>
            ) : checkoutUrl ? (
              <div className="text-center py-8">
                <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <p className="font-serif text-lg text-ink-black mb-4">Redirecting to Stripe...</p>
                <a
                  href={checkoutUrl}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-ink-black transition-colors"
                >
                  Continue to Payment
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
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
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-blueprint-navy/40 z-50 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg md:max-h-[90vh] bg-paper-cream z-50 overflow-auto shadow-2xl border border-pencil-gray/20"
      >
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
