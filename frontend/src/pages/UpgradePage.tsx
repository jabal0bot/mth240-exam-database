import { useEffect, useMemo, useState, type ElementType } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Crown, Library, Shield, Sparkles, Zap } from 'lucide-react';
import Navbar from '../components/Navbar';
import { EASING } from '../lib/animations';
import { ApiError, apiGet, apiPost } from '../lib/api';

type PlanId = 'free' | 'starter' | 'unlimited';

interface PricingTier {
  readonly id: PlanId;
  readonly name: string;
  readonly price: number;
  readonly creditsLabel: string;
  readonly description: string;
  readonly features: readonly string[];
  readonly popular?: boolean;
  readonly icon: ElementType;
}

interface CreditBalance {
  readonly credits: number;
  readonly plan: PlanId;
}

const tiers: readonly PricingTier[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    creditsLabel: '5 credits / month',
    description: 'A focused trial path for light weekly review.',
    features: [
      '5 credits each month',
      'Topic briefings + pattern study',
      'Perfect for setup and onboarding',
    ],
    icon: Library,
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 10,
    creditsLabel: '25 credits / month',
    description: 'Designed for consistent prep with room to practice deeply.',
    features: [
      '25 credits each month',
      'About 8 balanced midterms monthly',
      'Full archive workflow access',
      'Midterm analysis module remains locked',
    ],
    popular: true,
    icon: Zap,
  },
  {
    id: 'unlimited',
    name: 'Unlimited',
    price: 20,
    creditsLabel: 'Unlimited credits',
    description: 'No cap. Keep drilling until your timing and recall are locked.',
    features: [
      'Unlimited questions, analysis, and midterms',
      'Midterm analysis module unlocked',
      'All courses as they launch',
      'Best for high-intensity exam windows',
    ],
    icon: Crown,
  },
] as const;

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EASING.entrance },
  },
};

export default function UpgradePage() {
  const [searchParams] = useSearchParams();
  const [selectedTier, setSelectedTier] = useState<PlanId | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [balance, setBalance] = useState<CreditBalance>({ credits: 0, plan: 'free' });

  const paymentCancelled = searchParams.get('payment') === 'cancelled';

  useEffect(() => {
    const load = async () => {
      try {
        const result = await apiGet<CreditBalance>('/api/credits/balance');
        setBalance(result);
      } catch {
        setBalance({ credits: 0, plan: 'free' });
      }
    };

    void load();
  }, []);

  const starterStudyProjection = useMemo(() => {
    const starterCredits = 25;
    return {
      balancedMidterms: Math.floor(starterCredits / 3),
      analysisSessions: Math.floor(starterCredits / 2),
      questionBursts: starterCredits,
    };
  }, []);

  const handlePurchase = async (tierId: PlanId) => {
    if (tierId === 'free') return;

    setSelectedTier(tierId);
    setIsProcessing(true);
    setError(null);

    try {
      const response = await apiPost<{ checkout_url: string }>('/api/stripe/create-checkout', {
        plan: tierId,
      });

      if (!response.checkout_url) {
        throw new Error('Checkout URL missing from server response');
      }

      window.location.assign(response.checkout_url);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Could not start checkout. Please try again.');
      }
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper-cream paper-texture">
      <Navbar credits={balance.credits} plan={balance.plan} userName="" />

      <main className="px-4 sm:px-8 lg:px-[8vw] py-10 max-w-6xl mx-auto space-y-8">
        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <p className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/75">
                  Plans & Credits
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl text-ink-black mt-1">Choose Your Study Pace</h1>
                <p className="font-sans text-pencil-gray mt-3 max-w-3xl">
                  Free gets you started, Starter keeps weekly prep moving, and Unlimited removes all friction when
                  exam pressure ramps up.
                </p>
              </div>
              <span className="date-stamp">ARKIVED</span>
            </div>

            <div className="mt-5 border border-pencil-gray/20 bg-paper-aged px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Current Plan</p>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-blueprint-navy">{balance.plan}</p>
              <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Available Credits</p>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-blueprint-navy">
                {balance.plan === 'unlimited' ? 'UNLIMITED' : balance.credits}
              </p>
            </div>
          </article>
        </motion.section>

        {paymentCancelled && (
          <div className="border border-blueprint-navy/25 bg-highlighter-yellow px-4 py-3 font-sans text-sm text-ink-black">
            Checkout was cancelled. Your plan has not changed.
          </div>
        )}

        {error && (
          <div className="border border-stamp-red/30 bg-stamp-red/10 px-4 py-3 font-sans text-sm text-stamp-red">
            {error}
          </div>
        )}

        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {tiers.map((tier) => {
              const Icon = tier.icon;
              const isCurrent = balance.plan === tier.id;
              const isPaidPlan = tier.id !== 'free';
              const isSelected = selectedTier === tier.id;

              return (
                <article
                  key={tier.id}
                  className={`border p-6 flex flex-col ${
                    tier.popular
                      ? 'border-blueprint-navy bg-paper-aged'
                      : 'border-pencil-gray/20 bg-paper-cream'
                  } ${isSelected ? 'ring-1 ring-blueprint-navy/35' : ''}`}
                >
                  {tier.popular && (
                    <span className="inline-flex items-center gap-1.5 border border-blueprint-navy/30 bg-blueprint-navy/10 px-2 py-1 text-blueprint-navy self-start mb-4">
                      <Sparkles className="w-3 h-3" />
                      <span className="font-condensed text-[10px] uppercase tracking-[0.14em]">Best Value</span>
                    </span>
                  )}

                  <div className="w-11 h-11 border border-blueprint-navy/30 bg-blueprint-navy/10 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-blueprint-navy" />
                  </div>

                  <h2 className="font-serif text-2xl text-ink-black">{tier.name}</h2>
                  <p className="font-sans text-sm text-pencil-gray mt-1">{tier.description}</p>

                  <div className="mt-5 flex items-end gap-2">
                    <span className="font-serif text-4xl text-ink-black">${tier.price}</span>
                    <span className="font-sans text-sm text-pencil-gray mb-1">/month</span>
                  </div>

                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-blueprint-navy">
                    {tier.creditsLabel}
                  </p>

                  <ul className="mt-5 space-y-2 flex-1">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-blueprint-navy mt-0.5" />
                        <span className="font-sans text-sm text-ink-black">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handlePurchase(tier.id)}
                    disabled={isProcessing || isCurrent || !isPaidPlan}
                    className={`mt-6 w-full py-3 border transition-colors ${
                      isCurrent
                        ? 'border-pencil-gray/20 bg-paper-aged text-pencil-gray cursor-not-allowed'
                        : tier.id === 'unlimited'
                          ? 'border-stamp-red/40 bg-stamp-red/10 text-stamp-red hover:bg-stamp-red hover:text-paper-cream'
                          : tier.id === 'starter'
                            ? 'border-blueprint-navy/35 bg-blueprint-navy text-paper-cream hover:bg-ink-black'
                            : 'border-pencil-gray/20 bg-paper-aged text-pencil-gray cursor-not-allowed'
                    }`}
                  >
                    <span className="font-condensed text-xs uppercase tracking-widest">
                      {isCurrent
                        ? 'Current Plan'
                        : !isPaidPlan
                          ? 'Included Plan'
                          : isProcessing && selectedTier === tier.id
                            ? 'Processing...'
                            : `Choose ${tier.name}`}
                    </span>
                  </button>
                </article>
              );
            })}
          </div>
        </motion.section>

        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="font-serif text-2xl text-ink-black">Starter Capacity Snapshot</h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-pencil-gray/70">25 CREDITS</span>
            </div>
            <p className="font-sans text-sm text-pencil-gray mb-5">
              Starter is intentionally usable for weekly study, but it still nudges heavy users to Unlimited.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="border border-pencil-gray/20 bg-paper-aged px-4 py-3">
                <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Balanced Midterms</p>
                <p className="font-serif text-2xl text-ink-black mt-1">{starterStudyProjection.balancedMidterms}</p>
                <p className="font-sans text-xs text-pencil-gray">At 3 credits each</p>
              </div>
              <div className="border border-pencil-gray/20 bg-paper-aged px-4 py-3">
                <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Analysis Sessions</p>
                <p className="font-serif text-2xl text-ink-black mt-1">{starterStudyProjection.analysisSessions}</p>
                <p className="font-sans text-xs text-pencil-gray">At 2 credits each</p>
              </div>
              <div className="border border-pencil-gray/20 bg-paper-aged px-4 py-3">
                <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Question Views</p>
                <p className="font-serif text-2xl text-ink-black mt-1">{starterStudyProjection.questionBursts}</p>
                <p className="font-sans text-xs text-pencil-gray">At 1 credit each</p>
              </div>
            </div>
          </article>
        </motion.section>

        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-serif text-xl text-ink-black">Common Questions</h3>
              <Shield className="w-4 h-4 text-blueprint-navy" />
            </div>
            <div className="space-y-4">
              <div>
                <p className="font-sans text-sm font-semibold text-ink-black">Do credits expire?</p>
                <p className="font-sans text-sm text-pencil-gray">Credits reset monthly by plan. Your study progress and history stay saved.</p>
              </div>
              <div>
                <p className="font-sans text-sm font-semibold text-ink-black">Can I cancel anytime?</p>
                <p className="font-sans text-sm text-pencil-gray">Yes. You can cancel directly from your account without contacting support.</p>
              </div>
              <div>
                <p className="font-sans text-sm font-semibold text-ink-black">How are payments handled?</p>
                <p className="font-sans text-sm text-pencil-gray">Stripe handles billing securely. Arkived does not store card details.</p>
              </div>
            </div>
          </article>
        </motion.section>
      </main>
    </div>
  );
}
