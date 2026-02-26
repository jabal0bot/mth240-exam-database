import { useEffect, useState, type ElementType } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Crown,
  HelpCircle,
  Library,
  Lock,
  Shield,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';
import DashboardNavbar from '../components/DashboardNavbar';
import { EASING, DURATION } from '../lib/animations';
import { apiGet, apiPost } from '../lib/api';

type PlanId = 'free' | 'starter' | 'unlimited';

interface Plan {
  readonly id: PlanId;
  readonly name: string;
  readonly price: number;
  readonly priceLabel: string;
  readonly description: string;
  readonly icon: ElementType;
  readonly borderColor: string;
  readonly features: readonly {
    readonly text: string;
    readonly included: boolean;
    readonly highlight?: boolean;
  }[];
  readonly cta: {
    readonly text: string;
    readonly primary: boolean;
  };
  readonly popular?: boolean;
}

interface UserPlan {
  readonly plan?: PlanId;
  readonly user?: {
    readonly plan?: PlanId;
    readonly has_unlimited?: number;
    readonly unlimited_until?: number | null;
    readonly has_stripe_subscription?: boolean;
  };
}

const plans: readonly Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    priceLabel: '$0',
    description: 'Get started with essential access',
    icon: Library,
    borderColor: 'border-pencil-gray/30',
    features: [
      { text: '3 technique modules', included: true },
      { text: '3 pattern mastery exercises', included: true },
      { text: 'Sample midterm (preset only)', included: true },
      { text: 'No midterm customization', included: false },
      { text: 'No solution viewing', included: false },
      { text: 'No midterm analysis', included: false },
      { text: 'No guided walkthroughs', included: false },
    ],
    cta: { text: 'Current Plan', primary: false },
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 5,
    priceLabel: '$5',
    description: 'Full library access for weekly prep',
    icon: Star,
    borderColor: 'border-blueprint-navy',
    popular: true,
    features: [
      { text: 'Full technique library', included: true, highlight: true },
      { text: 'Full pattern mastery', included: true, highlight: true },
      { text: 'Full question library', included: true },
      { text: 'Full midterm generator', included: true },
      { text: 'No midterm customization', included: false },
      { text: 'No tips & guided walkthroughs', included: false },
      { text: 'No midterm analysis', included: false },
    ],
    cta: { text: 'Choose Starter', primary: true },
  },
  {
    id: 'unlimited',
    name: 'Unlimited',
    price: 10,
    priceLabel: '$10',
    description: 'Everything. No restrictions. First month promo!',
    icon: Crown,
    borderColor: 'border-stamp-red',
    features: [
      { text: 'Everything in Starter', included: true },
      { text: 'Midterm analysis unlocked', included: true, highlight: true },
      { text: 'Full customization access', included: true, highlight: true },
      { text: 'Discord community access', included: true },
      { text: 'Request courses & features', included: true },
      { text: 'Priority access to new courses', included: true },
      { text: 'All tips & guided walkthroughs', included: true },
    ],
    cta: { text: 'Choose Unlimited', primary: true },
  },
] as const;

const faqs = [
  {
    question: 'What happens when I upgrade?',
    answer:
      'Your account is immediately upgraded and you get access to all features in your new plan. You\'ll be billed monthly starting today.',
  },
  {
    question: 'Can I cancel anytime?',
    answer:
      'Yes, you can cancel your subscription at any time from your profile page. You\'ll keep access until the end of your billing period.',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'We accept all major credit cards through our secure Stripe integration. Payments are processed securely and we never store your card details.',
  },
  {
    question: 'Is there a student discount?',
    answer:
      'The Starter plan is already priced for students at just $10/month. If you\'re facing financial hardship, contact us to discuss options.',
  },
] as const;

// Animation variants
const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.slow, ease: EASING.entrance },
  },
};

const cardStagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const cardItem = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.normal, ease: EASING.entrance },
  },
};

const featureStagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.3,
    },
  },
};

const featureItem = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: DURATION.fast, ease: EASING.entrance },
  },
};

const pulseAnimation = {
  scale: [1, 1.05, 1],
  transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' as const },
};

export default function UpgradePage() {
  const [currentPlan, setCurrentPlan] = useState<PlanId>('free');
  const [selectedTier, setSelectedTier] = useState<PlanId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [promoTrialActive, setPromoTrialActive] = useState(false);
  const [promoTrialEndsAt, setPromoTrialEndsAt] = useState<number | null>(null);
  const [showPromoModal, setShowPromoModal] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await apiGet<UserPlan>('/api/auth/me');
        setCurrentPlan(result.user?.plan ?? result.plan ?? 'free');
        const unlimitedUntil = Number(result.user?.unlimited_until ?? 0);
        const trialActive =
          result.user?.has_unlimited === 1 &&
          !result.user?.has_stripe_subscription &&
          unlimitedUntil > Math.floor(Date.now() / 1000);
        setPromoTrialActive(trialActive);
        setPromoTrialEndsAt(trialActive ? unlimitedUntil : null);
      } catch {
        setCurrentPlan('free');
        setPromoTrialActive(false);
        setPromoTrialEndsAt(null);
      }
    };

    void load();
  }, []);

  const handleSubscribe = async (tierId: PlanId) => {
    if (tierId === 'free') return;
    if (promoTrialActive) {
      setShowPromoModal(true);
      return;
    }
    if (tierId === currentPlan) return;

    setSelectedTier(tierId);
    setError(null);
    try {
      const response = await apiPost<{ checkout_url?: string; error?: string }>(
        '/api/stripe/create-checkout',
        { plan: tierId }
      );
      if (!response.checkout_url) {
        throw new Error(response.error || 'No checkout URL received');
      }
      window.location.assign(response.checkout_url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout.');
      setSelectedTier(null);
    }
  };

  return (
    <div className="min-h-screen bg-paper-cream">
      <DashboardNavbar plan={currentPlan} />

      <main className="lg:ml-[var(--dashboard-sidebar-width)] px-4 sm:px-8 lg:px-[8vw] py-10 space-y-10 transition-[margin] duration-300">
        {/* Header - Ledger Style */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
        >
          <article className="index-card bg-white p-6 sm:p-8 shadow-md">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <motion.div
                    initial={{ rotate: 0 }}
                    animate={{ rotate: [0, 15, -15, 0] }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                  >
                    <Sparkles className="w-5 h-5 text-blueprint-navy" />
                  </motion.div>
                  <p className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/75">
                    Subscription Ledger
                  </p>
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl text-ink-black">
                  Study at Your Pace
                </h1>
                <p className="font-sans text-pencil-gray mt-2 max-w-xl">
                  Choose your access level. Paid plans unlock the full library, and billing runs monthly through Stripe.
                </p>
                <p className="font-sans text-xs text-blueprint-navy/70 italic mt-2">
                  Starter costs less than a shawarma and saves hours of exam-prep grind.
                </p>
              </div>
              <div className="flex flex-col items-start md:items-end gap-2">
                <span className="date-stamp">ARKIVED</span>
                {currentPlan !== 'free' && (
                  <span className="inline-flex items-center gap-1 bg-blueprint-navy/10 text-blueprint-navy px-3 py-1 font-condensed text-[10px] uppercase tracking-widest">
                    <Zap className="w-3 h-3" />
                    {plans.find((p) => p.id === currentPlan)?.name} Plan Active
                  </span>
                )}
              </div>
            </div>

          </article>
        </motion.section>

        {/* Launch Promo Banner */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
        >
          <div className="bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 border border-amber-200 p-4 sm:p-6 relative overflow-hidden">
            {/* Decorative corner marks */}
            <span className="absolute top-2 left-2 w-2 h-2 border-t border-l border-amber-400"></span>
            <span className="absolute top-2 right-2 w-2 h-2 border-t border-r border-amber-400"></span>
            <span className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-amber-400"></span>
            <span className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-amber-400"></span>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-ink-black text-lg">
                    Launch Special: First 30 Students Get Unlimited FREE
                  </h3>
                  <p className="font-sans text-sm text-pencil-gray">
                    Be among the first 30 to sign up and get Unlimited access at no cost. After that, Unlimited is just $10 for your first month (normally $20).
                  </p>
                </div>
              </div>
              <div className="shrink-0">
                <span className="inline-flex items-center gap-1.5 bg-amber-600 text-white px-4 py-2 font-mono text-xs uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  Limited Spots
                </span>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-l-4 border-stamp-red bg-stamp-red/10 px-4 py-3 font-sans text-sm text-stamp-red"
          >
            {error}
          </motion.div>
        )}

        {/* Pricing Cards - Enhanced */}
        <motion.section
          variants={cardStagger}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isCurrent = currentPlan === plan.id && !promoTrialActive;

            return (
              <motion.article
                key={plan.id}
                variants={cardItem}
                className={`relative index-card bg-white p-6 shadow-md h-full flex flex-col ${plan.borderColor} ${
                  plan.popular ? 'border-2' : 'border'
                } ${isCurrent ? 'bg-paper-aged' : ''}`}
                whileHover={{ y: -4, boxShadow: '0 12px 24px rgba(0,0,0,0.08)' }}
                transition={{ duration: 0.2 }}
              >
                {/* Popular Badge */}
                {plan.popular && (
                  <motion.div
                    className="absolute -top-3 left-1/2 -translate-x-1/2"
                    animate={pulseAnimation}
                  >
                    <span className="inline-flex items-center gap-1 bg-blueprint-navy text-paper-cream px-3 py-1 font-condensed text-[10px] uppercase tracking-widest shadow-md">
                      <Star className="w-3 h-3" />
                      Popular
                    </span>
                  </motion.div>
                )}

                {/* Current Plan Badge */}
                {isCurrent && (
                  <div className="absolute -top-3 right-4">
                    <span className="inline-flex items-center gap-1 border border-blueprint-navy/30 bg-blueprint-navy/5 text-blueprint-navy px-3 py-1 font-condensed text-[10px] uppercase tracking-widest">
                      Current
                    </span>
                  </div>
                )}

                {/* Plan Header */}
                <div className="flex items-start justify-between mb-4">
                  <motion.div
                    className={`w-10 h-10 border border-current flex items-center justify-center ${
                      plan.popular ? 'border-blueprint-navy' : 'border-pencil-gray/40'
                    }`}
                    whileHover={{ scale: 1.05 }}
                  >
                    <Icon
                      className={`w-5 h-5 ${plan.popular ? 'text-blueprint-navy' : 'text-pencil-gray'}`}
                    />
                  </motion.div>
                  <div className="text-right">
                    <p className="font-serif text-3xl text-ink-black">{plan.priceLabel}</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil-gray">
                      /month
                    </p>
                  </div>
                </div>

                <h2 className="font-serif text-xl text-ink-black mb-1">{plan.name}</h2>
                <p className="font-sans text-sm text-pencil-gray mb-6">{plan.description}</p>

                {/* Features List - Animated */}
                <motion.ul
                  className="space-y-2.5 mb-6 flex-1"
                  variants={featureStagger}
                  initial="hidden"
                  animate="visible"
                >
                  {plan.features.map((feature, idx) => (
                    <motion.li
                      key={idx}
                      variants={featureItem}
                      className="flex items-start gap-2"
                    >
                      {feature.included ? (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.4 + idx * 0.05, type: 'spring', stiffness: 300 }}
                        >
                          <Check
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              feature.highlight ? 'text-blueprint-navy' : 'text-pencil-gray'
                            }`}
                          />
                        </motion.div>
                      ) : (
                        <X className="w-4 h-4 mt-0.5 shrink-0 text-pencil-gray/40" />
                      )}
                      <span
                        className={`font-sans text-sm ${
                          feature.included
                            ? feature.highlight
                              ? 'text-ink-black font-medium'
                              : 'text-pencil-gray'
                            : 'text-pencil-gray/50'
                        }`}
                      >
                        {feature.text}
                      </span>
                      {!feature.included && (
                        <Lock className="w-3 h-3 mt-1 ml-auto text-pencil-gray/30" />
                      )}
                    </motion.li>
                  ))}
                </motion.ul>

                {/* CTA Button - Enhanced */}
                <motion.button
                  onClick={() => plan.id !== 'free' && handleSubscribe(plan.id)}
                  disabled={isCurrent || selectedTier !== null || plan.id === 'free'}
                  className={`w-full mt-auto py-3 font-condensed text-xs uppercase tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group ${
                    plan.cta.primary
                      ? 'bg-blueprint-navy text-paper-cream hover:bg-ink-black'
                      : isCurrent
                        ? 'border border-blueprint-navy/30 bg-blueprint-navy/5 text-blueprint-navy'
                        : 'border border-blueprint-navy/40 text-blueprint-navy hover:bg-blueprint-navy hover:text-paper-cream'
                  }`}
                  whileHover={!isCurrent && selectedTier === null && plan.id !== 'free' ? { scale: 1.02 } : {}}
                  whileTap={!isCurrent && selectedTier === null && plan.id !== 'free' ? { scale: 0.98 } : {}}
                >
                  {selectedTier === plan.id ? (
                    <>
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full"
                      />
                      Opening...
                    </>
                  ) : isCurrent ? (
                    'Current Plan'
                  ) : (
                    <>
                      {plan.cta.text}
                      <motion.span
                        className="inline-block"
                        initial={{ x: 0 }}
                        whileHover={{ x: 4 }}
                        transition={{ duration: 0.2 }}
                      >
                        →
                      </motion.span>
                    </>
                  )}
                </motion.button>
              </motion.article>
            );
          })}
        </motion.section>

        {showPromoModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-ink-black/50 px-4">
            <div className="w-full max-w-md border border-gold/40 bg-paper-cream p-6 shadow-xl">
              <h3 className="font-serif text-2xl text-ink-black mb-2">No Need To Upgrade Yet</h3>
              <p className="font-sans text-sm text-pencil-gray mb-4">
                You already have free unlimited access for one month.
              </p>
              {promoTrialEndsAt && (
                <p className="font-mono text-xs text-blueprint-navy mb-5">
                  Trial ends: {new Date(promoTrialEndsAt * 1000).toLocaleString()}
                </p>
              )}
              <button
                type="button"
                onClick={() => setShowPromoModal(false)}
                className="w-full bg-blueprint-navy py-2.5 font-condensed text-xs uppercase tracking-widest text-paper-cream hover:bg-ink-black transition-colors"
              >
                Got It
              </button>
            </div>
          </div>
        )}

        {/* Feature Comparison - Ledger Style */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
        >
          <article className="index-card bg-white p-6 sm:p-8 shadow-md">
            <div className="flex items-center gap-3 mb-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                <Library className="w-5 h-5 text-blueprint-navy" />
              </motion.div>
              <h2 className="font-serif text-2xl text-ink-black">Feature Comparison</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-pencil-gray/20">
                    <th className="text-left py-3 px-4 font-condensed text-[11px] uppercase tracking-[0.14em] text-pencil-gray">
                      Feature
                    </th>
                    <th className="text-center py-3 px-4 font-condensed text-[11px] uppercase tracking-[0.14em] text-pencil-gray">
                      Free
                    </th>
                    <th className="text-center py-3 px-4 font-condensed text-[11px] uppercase tracking-[0.14em] text-blueprint-navy">
                      Starter
                    </th>
                    <th className="text-center py-3 px-4 font-condensed text-[11px] uppercase tracking-[0.14em] text-stamp-red">
                      Unlimited
                    </th>
                  </tr>
                </thead>
                <tbody className="font-sans text-sm">
                  {[
                    ['Technique Modules', '3 only', 'Full library', 'Full library'],
                    ['Pattern Mastery', '3 exercises', 'Full access', 'Full access'],
                    ['Question Library', 'Sample only', 'Full access', 'Full access'],
                    ['Midterm Generator', 'Preset only', 'No customization', 'Full customization'],
                    ['Solution Viewing', '—', '✓', '✓'],
                    ['Tips & Walkthroughs', '—', '—', '✓'],
                    ['Midterm Analysis', '—', '—', '✓'],
                    ['Discord Access', '—', '—', '✓'],
                    ['Request Courses', '—', '—', '✓'],
                  ].map(([feature, free, starter, unlimited], idx) => (
                    <motion.tr
                      key={idx}
                      className="border-b border-pencil-gray/10"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + idx * 0.05 }}
                    >
                      <td className="py-3 px-4 text-ink-black">{feature}</td>
                      <td className="py-3 px-4 text-center text-pencil-gray">{free}</td>
                      <td className="py-3 px-4 text-center text-blueprint-navy font-medium">
                        {starter}
                      </td>
                      <td className="py-3 px-4 text-center text-stamp-red font-medium">
                        {unlimited}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </motion.section>

        {/* FAQ - Enhanced Accordion */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
        >
          <article className="index-card bg-white p-6 sm:p-8 shadow-md">
            <div className="flex items-center gap-3 mb-6">
              <HelpCircle className="w-5 h-5 text-blueprint-navy" />
              <h2 className="font-serif text-2xl text-ink-black">Common Questions</h2>
            </div>
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <motion.div
                  key={idx}
                  className="border border-pencil-gray/15 bg-paper-cream/30"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + idx * 0.1 }}
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-paper-cream transition-colors"
                  >
                    <span className="font-sans text-sm text-ink-black font-medium">
                      {faq.question}
                    </span>
                    <motion.span
                      animate={{ rotate: openFaq === idx ? 45 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-pencil-gray text-xl leading-none"
                    >
                      +
                    </motion.span>
                  </button>
                  <motion.div
                    initial={false}
                    animate={{
                      height: openFaq === idx ? 'auto' : 0,
                      opacity: openFaq === idx ? 1 : 0,
                    }}
                    transition={{ duration: 0.3, ease: EASING.entrance }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 pb-4 font-sans text-sm text-pencil-gray">{faq.answer}</p>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </article>
        </motion.section>

        {/* Security Note */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
        >
          <article className="index-card bg-white p-6 shadow-sm">
            <div className="flex items-center justify-center gap-3 text-pencil-gray/70">
              <Shield className="w-4 h-4" />
              <p className="font-sans text-sm">
                Payments secured by Stripe. We never store your card details.
              </p>
            </div>
          </article>
        </motion.section>

        {/* Back Link */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
          className="text-center"
        >
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 font-condensed text-[11px] uppercase tracking-widest text-pencil-gray hover:text-blueprint-navy transition-colors group"
          >
            <motion.span
              className="inline-block"
              whileHover={{ x: -4 }}
              transition={{ duration: 0.2 }}
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
            </motion.span>
            Back to Dashboard
          </Link>
        </motion.div>
      </main>
    </div>
  );
}
