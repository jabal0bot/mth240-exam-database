import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, AlertCircle, FileText, Calendar, CheckCircle, Ban } from 'lucide-react';
import { apiGet, apiPost, ApiError } from '../lib/api';
import { EASING, DURATION } from '../lib/animations';

const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';

let stripePromise: Promise<Stripe | null> | null = null;

const getStripe = () => {
  if (!stripePromise && STRIPE_PUBLISHABLE_KEY) {
    stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
  }
  return stripePromise;
};

interface Subscription {
  id: string;
  status: string;
  current_period_end: number;
  current_period_start: number;
  cancel_at_period_end: boolean;
  canceled_at?: number;
  plan_name?: string;
  price: number;
}

interface Invoice {
  id: string;
  number?: string;
  status: string;
  amount: number;
  amount_paid: number;
  currency: string;
  date: number;
  period_end: number;
  pdf_url?: string;
  hosted_url?: string;
}

type PortalView = 'overview' | 'payment-method' | 'invoices' | 'cancel-confirm';

// Payment Method Update Form
function PaymentMethodForm({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);
    setError(null);

    try {
      const { error: submitError } = await stripe.confirmSetup({
        elements,
        confirmParams: { return_url: window.location.href },
        redirect: 'if_required',
      });

      if (submitError) {
        throw new Error(submitError.message);
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update payment method');
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-3">
        <label className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy flex items-center gap-2">
          <CreditCard className="w-4 h-4" />
          New Payment Method
        </label>
        <div className="bg-white p-1">
          <PaymentElement
            onReady={() => setIsReady(true)}
            options={{ layout: 'tabs' }}
          />
        </div>
      </div>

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

      <div className="flex gap-3 pt-2">
        <motion.button
          type="button"
          onClick={onCancel}
          disabled={isProcessing}
          className="flex-1 py-3 border border-pencil-gray/30 bg-white font-condensed text-xs uppercase tracking-widest text-pencil-gray hover:border-pencil-gray/50 hover:bg-paper-cream transition-colors disabled:opacity-50"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Back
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
              Updating...
            </>
          ) : (
            'Update Payment Method'
          )}
        </motion.button>
      </div>
    </form>
  );
}

// Overview View
function OverviewView({
  subscription,
  onUpdatePayment,
  onViewInvoices,
  onCancel,
  canUpdatePayment,
}: {
  subscription: Subscription;
  onUpdatePayment: () => void;
  onViewInvoices: () => void;
  onCancel: () => void;
  canUpdatePayment: boolean;
}) {
  const renewalDate = new Date(subscription.current_period_end * 1000).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const isActive = subscription.status === 'active' && !subscription.cancel_at_period_end;
  const isCanceling = subscription.status === 'active' && subscription.cancel_at_period_end;

  return (
    <div className="space-y-6">
      {/* Status Card */}
      <div className={`border-l-4 p-4 ${isActive ? 'border-archive-green bg-archive-green/5' : isCanceling ? 'border-highlighter-yellow bg-highlighter-yellow/10' : 'border-stamp-red bg-stamp-red/5'}`}>
        <div className="flex items-center gap-2 mb-1">
          {isActive ? (
            <CheckCircle className="w-5 h-5 text-archive-green" />
          ) : isCanceling ? (
            <Calendar className="w-5 h-5 text-highlighter-yellow" />
          ) : (
            <Ban className="w-5 h-5 text-stamp-red" />
          )}
          <span className="font-serif text-lg text-ink-black">
            {isActive ? 'Active Subscription' : isCanceling ? 'Canceling Soon' : 'Inactive'}
          </span>
        </div>
        <p className="font-sans text-sm text-pencil-gray">
          {isActive
            ? `Your ${subscription.plan_name} plan renews on ${renewalDate}`
            : isCanceling
            ? `Your access ends on ${renewalDate}. You won't be charged again.`
            : 'Your subscription has ended.'}
        </p>
      </div>

      {/* Plan Details */}
      <div className="bg-white p-4 border border-pencil-gray/15">
        <div className="flex items-center justify-between mb-3">
          <span className="font-condensed text-[11px] uppercase tracking-[0.14em] text-pencil-gray">Plan</span>
          <span className="font-serif text-ink-black capitalize">{subscription.plan_name}</span>
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="font-condensed text-[11px] uppercase tracking-[0.14em] text-pencil-gray">Price</span>
          <span className="font-serif text-ink-black">${subscription.price}/month</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-condensed text-[11px] uppercase tracking-[0.14em] text-pencil-gray">Status</span>
          <span className={`font-mono text-xs uppercase ${isActive ? 'text-archive-green' : isCanceling ? 'text-highlighter-yellow' : 'text-stamp-red'}`}>
            {subscription.cancel_at_period_end ? 'Canceling' : subscription.status}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <motion.button
          onClick={onUpdatePayment}
          disabled={!isActive || !canUpdatePayment}
          className="w-full py-3 bg-white border border-blueprint-navy text-blueprint-navy font-condensed text-xs uppercase tracking-widest hover:bg-blueprint-navy/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          whileHover={isActive && canUpdatePayment ? { scale: 1.02 } : {}}
          whileTap={isActive && canUpdatePayment ? { scale: 0.98 } : {}}
        >
          <CreditCard className="w-4 h-4" />
          {canUpdatePayment ? 'Update Payment Method' : 'Payment Update Unavailable'}
        </motion.button>

        <motion.button
          onClick={onViewInvoices}
          className="w-full py-3 bg-white border border-pencil-gray/30 text-pencil-gray font-condensed text-xs uppercase tracking-widest hover:border-pencil-gray/50 hover:bg-paper-cream transition-colors flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <FileText className="w-4 h-4" />
          View Invoices
        </motion.button>

        {isActive && (
          <motion.button
            onClick={onCancel}
            className="w-full py-3 border border-stamp-red/30 text-stamp-red font-condensed text-xs uppercase tracking-widest hover:bg-stamp-red/5 transition-colors flex items-center justify-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Ban className="w-4 h-4" />
            Cancel Subscription
          </motion.button>
        )}

        {subscription.cancel_at_period_end && (
          <p className="text-center text-xs text-pencil-gray mt-4">
            Changed your mind? Contact support to reactivate.
          </p>
        )}
      </div>
    </div>
  );
}

// Invoices View
function InvoicesView({ invoices, onBack }: { invoices: Invoice[]; onBack: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-pencil-gray/10">
        <h3 className="font-serif text-lg text-ink-black">Invoice History</h3>
        <motion.button
          onClick={onBack}
          className="text-sm text-blueprint-navy hover:underline"
          whileHover={{ x: -2 }}
        >
          ← Back
        </motion.button>
      </div>

      {invoices.length === 0 ? (
        <div className="text-center py-8 text-pencil-gray">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No invoices yet</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-auto">
          {invoices.map((invoice) => (
            <motion.div
              key={invoice.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-3 border border-pencil-gray/10 flex items-center justify-between"
            >
              <div>
                <p className="font-mono text-xs text-pencil-gray">
                  {new Date(invoice.date * 1000).toLocaleDateString()}
                </p>
                <p className="font-serif text-ink-black">
                  ${invoice.amount.toFixed(2)}
                  {invoice.status === 'paid' && (
                    <span className="ml-2 text-xs text-archive-green font-mono uppercase">Paid</span>
                  )}
                </p>
              </div>
              {invoice.pdf_url && (
                <a
                  href={invoice.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 hover:bg-blueprint-navy/5 text-blueprint-navy transition-colors"
                >
                  <FileText className="w-4 h-4" />
                </a>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// Cancel Confirmation View
function CancelConfirmView({
  subscription,
  onConfirm,
  onCancel,
  isProcessing,
}: {
  subscription: Subscription;
  onConfirm: () => void;
  onCancel: () => void;
  isProcessing: boolean;
}) {
  return (
    <div className="space-y-5">
      <div className="text-center py-4">
        <div className="w-16 h-16 border-2 border-stamp-red mx-auto mb-4 flex items-center justify-center">
          <Ban className="w-8 h-8 text-stamp-red" />
        </div>
        <h3 className="font-serif text-xl text-ink-black mb-2">Cancel Subscription?</h3>
        <p className="font-sans text-sm text-pencil-gray">
          Your {subscription.plan_name} plan will remain active until{' '}
          {new Date(subscription.current_period_end * 1000).toLocaleDateString()}.
          After that, you'll be downgraded to the Free plan.
        </p>
      </div>

      <div className="flex gap-3">
        <motion.button
          onClick={onCancel}
          disabled={isProcessing}
          className="flex-1 py-3 border border-pencil-gray/30 bg-white font-condensed text-xs uppercase tracking-widest text-pencil-gray hover:border-pencil-gray/50 transition-colors disabled:opacity-50"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Keep Subscription
        </motion.button>
        <motion.button
          onClick={onConfirm}
          disabled={isProcessing}
          className="flex-1 py-3 bg-stamp-red text-white font-condensed text-xs uppercase tracking-widest hover:bg-stamp-red/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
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
              Canceling...
            </>
          ) : (
            'Yes, Cancel'
          )}
        </motion.button>
      </div>
    </div>
  );
}

function NoSubscriptionView({ onClose }: { onClose: () => void }) {
  return (
    <div className="space-y-5">
      <div className="border-l-4 border-highlighter-yellow bg-highlighter-yellow/10 p-4">
        <div className="mb-1 flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-highlighter-yellow" />
          <span className="font-serif text-lg text-ink-black">No Active Billing Subscription</span>
        </div>
        <p className="font-sans text-sm text-pencil-gray">
          Your account has no active Stripe subscription to manage right now.
        </p>
      </div>

      <div className="rounded-sm border border-pencil-gray/20 bg-white p-4">
        <p className="font-sans text-sm text-ink-black">
          If you recently upgraded, refresh in a few minutes. Otherwise, choose a plan to start premium billing.
        </p>
      </div>

      <div className="space-y-3">
        <Link
          to="/upgrade"
          className="flex w-full items-center justify-center gap-2 bg-blueprint-navy py-3 font-condensed text-xs uppercase tracking-widest text-paper-cream transition-colors hover:bg-ink-black"
        >
          View Plans
        </Link>
        <button
          onClick={onClose}
          className="w-full border border-pencil-gray/30 bg-white py-3 font-condensed text-xs uppercase tracking-widest text-pencil-gray transition-colors hover:border-pencil-gray/50"
        >
          Close
        </button>
      </div>
    </div>
  );
}

interface CustomerPortalProps {
  isOpen: boolean;
  onClose: () => void;
}


export default function CustomerPortal({ isOpen, onClose }: CustomerPortalProps) {
  const [view, setView] = useState<PortalView>('overview');
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [hasNoSubscription, setHasNoSubscription] = useState(false);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [hasLoadedSubscription, setHasLoadedSubscription] = useState(false);

  const loadSubscription = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiGet<Subscription>('/api/stripe/subscription');
      setSubscription(data);
      setHasNoSubscription(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setSubscription(null);
        setHasNoSubscription(true);
        setError(null);
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load subscription');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load subscription data
  useEffect(() => {
    if (isOpen && !hasLoadedSubscription && !isLoading) {
      setHasLoadedSubscription(true);
      void loadSubscription();
    }
  }, [hasLoadedSubscription, isLoading, isOpen, loadSubscription]);

  // Reset state when closed
  useEffect(() => {
    if (!isOpen) {
      setView('overview');
      setSubscription(null);
      setHasNoSubscription(false);
      setInvoices([]);
      setError(null);
      setClientSecret(null);
      setSuccessMessage(null);
      setHasLoadedSubscription(false);
    }
  }, [isOpen]);

  const handleUpdatePayment = async () => {
    setIsLoading(true);
    try {
      const data = await apiPost<{ client_secret: string }>('/api/stripe/update-payment-method', {});
      setClientSecret(data.client_secret);
      setView('payment-method');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewInvoices = async () => {
    setIsLoading(true);
    try {
      const data = await apiGet<{ invoices: Invoice[] }>('/api/stripe/invoices');
      setInvoices(data.invoices);
      setView('invoices');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load invoices');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    setIsProcessing(true);
    try {
      await apiPost('/api/stripe/cancel-subscription', {});
      setSuccessMessage('Subscription canceled successfully');
      await loadSubscription();
      setView('overview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel');
    } finally {
      setIsProcessing(false);
    }
  };

  const stripe = getStripe();
  const canUseEmbeddedPaymentForm = Boolean(STRIPE_PUBLISHABLE_KEY);

  return (
    <AnimatePresence>
      {isOpen && (
        <PortalModal onClose={onClose}>
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b-2 border-blueprint-navy/20">
              <div>
                <p className="font-condensed text-[10px] uppercase tracking-[0.18em] text-blueprint-navy/70 mb-1">
                  Account Management
                </p>
                <h2 className="font-serif text-xl text-ink-black">
                  {view === 'overview' && 'Subscription'}
                  {view === 'payment-method' && 'Update Payment'}
                  {view === 'invoices' && 'Invoice History'}
                  {view === 'cancel-confirm' && 'Cancel Subscription'}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-blueprint-navy/5 transition-colors"
                aria-label="Close portal"
              >
                <X className="w-5 h-5 text-pencil-gray" />
              </button>
            </div>

            {/* Success Message */}
            <AnimatePresence>
              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-archive-green/10 border-l-4 border-archive-green px-4 py-3 text-archive-green text-sm flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  {successMessage}
                </motion.div>
              )}
            </AnimatePresence>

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

            {/* Content */}
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="inline-block w-8 h-8 border-2 border-blueprint-navy border-t-transparent rounded-full"
                />
                <p className="font-sans text-sm text-pencil-gray">Loading...</p>
              </div>
            ) : view === 'overview' && subscription ? (
              <OverviewView
                subscription={subscription}
                onUpdatePayment={handleUpdatePayment}
                onViewInvoices={handleViewInvoices}
                onCancel={() => setView('cancel-confirm')}
                canUpdatePayment={canUseEmbeddedPaymentForm}
              />
            ) : view === 'overview' && hasNoSubscription ? (
              <NoSubscriptionView onClose={onClose} />
            ) : view === 'payment-method' && clientSecret && canUseEmbeddedPaymentForm ? (
              <Elements
                stripe={stripe}
                options={{
                  clientSecret,
                  appearance: {
                    theme: 'stripe',
                    variables: {
                      colorPrimary: '#1E3A5F',
                      colorBackground: '#FAF9F6',
                      colorText: '#1A1A1A',
                      colorDanger: '#C53030',
                      fontFamily: 'system-ui, sans-serif',
                      borderRadius: '0px',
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
                      '.Input:focus': { border: '2px solid #1E3A5F', outline: 'none' },
                      '.Label': {
                        fontSize: '12px',
                        fontWeight: '500',
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                        color: '#1E3A5F',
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
                    },
                  },
                }}
              >
                <PaymentMethodForm
                  onSuccess={() => {
                    setSuccessMessage('Payment method updated successfully');
                    setView('overview');
                    setClientSecret(null);
                  }}
                  onCancel={() => {
                    setView('overview');
                    setClientSecret(null);
                  }}
                />
              </Elements>
            ) : view === 'payment-method' && !canUseEmbeddedPaymentForm ? (
              <div className="text-center py-8 space-y-3">
                <div className="w-14 h-14 border-2 border-highlighter-yellow mx-auto flex items-center justify-center">
                  <AlertCircle className="w-7 h-7 text-highlighter-yellow" />
                </div>
                <p className="font-serif text-lg text-ink-black">Payment Update Unavailable</p>
                <p className="font-sans text-sm text-pencil-gray">
                  Embedded payment updates are not configured in this environment.
                </p>
                <button
                  onClick={() => setView('overview')}
                  className="px-5 py-2 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-ink-black transition-colors"
                >
                  Back to Subscription
                </button>
              </div>
            ) : view === 'invoices' ? (
              <InvoicesView invoices={invoices} onBack={() => setView('overview')} />
            ) : view === 'cancel-confirm' && subscription ? (
              <CancelConfirmView
                subscription={subscription}
                onConfirm={handleCancelSubscription}
                onCancel={() => setView('overview')}
                isProcessing={isProcessing}
              />
            ) : null}
          </div>
        </PortalModal>
      )}
    </AnimatePresence>
  );
}

function PortalModal({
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
        transition={{ duration: DURATION.fast, ease: EASING.entrance }}
        className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md md:max-h-[90vh] bg-paper-cream z-50 overflow-auto shadow-2xl border border-pencil-gray/20"
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 23px, rgba(30, 58, 95, 0.03) 23px, rgba(30, 58, 95, 0.03) 24px)',
            backgroundAttachment: 'local',
          }}
        />
        <div className="p-6 md:p-8 relative">{children}</div>
      </motion.div>
    </>
  );
}
