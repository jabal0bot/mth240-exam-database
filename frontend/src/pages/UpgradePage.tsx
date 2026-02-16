import { useEffect, useState, type ElementType } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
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
import Navbar from '../components/Navbar';
import { EASING } from '../lib/animations';
import { ApiError, apiGet, apiPost } from '../lib/api';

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
    price: 10,
    priceLabel: '$10',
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
    price: 20,
    priceLabel: '$20',
    description: 'Everything. No restrictions.',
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

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: EASING.entrance },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: EASING.entrance, delay: i * 0.08 },
  }),
};

export default function UpgradePage() {
  const [searchParams] = useSearchParams();
  const [currentPlan, setCurrentPlan] = useState<PlanId>('free');
  const [selectedTier, setSelectedTier] = useState<PlanId | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const paymentCancelled = searchParams.get('payment') === 'cancelled';

  useEffect(() => {
    const load = async () => {
      try {
        const result = await apiGet<UserPlan>('/api/auth/me');
        setCurrentPlan(result.user?.plan ?? result.plan ?? 'free');
      } catch {
        setCurrentPlan('free');
      }
    };

    void load();
  }, []);

  const handleSubscribe = async (tierId: PlanId) => {
    if (tierId === 'free' || tierId === currentPlan) return;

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
      <Navbar plan={currentPlan} userName="" />

      <main className="px-4 sm:px-8 lg:px-[8vw] py-10 space-y-10">
        {/* Header */}
        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Sparkles className="w-5 h-5 text-blueprint-navy" />
                  <p className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/75">
                    Choose Your Access Level
                  </p>
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl text-ink-black">
                  Study at Your Pace
                </h1>
                <p className="font-sans text-pencil-gray mt-2 max-w-xl">
                  Free gets you started. Starter unlocks the full library. Unlimited removes all
                  friction with analysis tools and community access.
                </p>
              </div>
              <span className="date-stamp self-start md:self-center">ARKIVED</span>
            </div>

            {paymentCancelled && (
              <div className="mt-5 border border-blueprint-navy/25 bg-highlighter-yellow px-4 py-3 font-sans text-sm text-ink-black">
                Checkout was cancelled. Your plan has not changed.
              </div>
            )}

            {currentPlan !== 'free' && (
              <div className="mt-5 border border-blueprint-navy/20 bg-blueprint-navy/5 px-4 py-3 flex items-center gap-3">
                <Zap className="w-4 h-4 text-blueprint-navy" />
                <p className="font-sans text-sm text-blueprint-navy">
                  You are currently on the <strong>{plans.find((p) => p.id === currentPlan)?.name}</strong> plan.
                </p>
              </div>
            )}
          </article>
        </motion.section>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-stamp-red/30 bg-stamp-red/10 px-4 py-3 font-sans text-sm text-stamp-red"
          >
            {error}
          </motion.div>
        )}

        {/* Pricing Cards */}
        <motion.section
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {plans.map((plan, i) => {
            const Icon = plan.icon;
            const isCurrent = currentPlan === plan.id;
            const isLoading = isProcessing && selectedTier === plan.id;

            return (
              <motion.article
                key={plan.id}
                custom={i}
                variants={cardVariants}
                className={`relative index-card p-6 ${plan.borderColor} ${
                  plan.popular ? 'border-2' : 'border'
                } ${isCurrent ? 'bg-paper-aged' : ''}`}
              >
                {/* Popular Badge */}
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 bg-blueprint-navy text-paper-cream px-3 py-1 font-condensed text-[10px] uppercase tracking-widest">
                      <Star className="w-3 h-3" />
                      Best Value
                    </span>
                  </div>
                )}

                {/* Current Plan Badge */}
                {isCurrent && (
                  <div className="absolute -top-3 right-4">
                    <span className="inline-flex items-center gap-1 border border-pencil-gray/30 bg-paper-cream px-3 py-1 font-condensed text-[10px] uppercase tracking-widest text-pencil-gray">
                      Current
                    </span>
                  </div>
                )}

                {/* Plan Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 border border-current flex items-center justify-center">
                    <Icon
                      className={`w-5 h-5 ${plan.popular ? 'text-blueprint-navy' : 'text-pencil-gray'}`}
                    />
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-3xl text-ink-black">{plan.priceLabel}</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil-gray">
                      /month
                    </p>
                  </div>
                </div>

                <h2 className="font-serif text-xl text-ink-black mb-1">{plan.name}</h2>
                <p className="font-sans text-sm text-pencil-gray mb-6">{plan.description}</p>

                {/* Features List */}
                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      {feature.included ? (
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            feature.highlight ? 'text-blueprint-navy' : 'text-pencil-gray'
                          }`}
                        />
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
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <button
                  onClick={() => plan.id !== 'free' && handleSubscribe(plan.id)}
                  disabled={isCurrent || isLoading || plan.id === 'free'}
                  className={`w-full py-3 font-condensed text-xs uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    plan.cta.primary
                      ? 'bg-blueprint-navy text-paper-cream hover:bg-ink-black'
                      : isCurrent
                        ? 'border border-pencil-gray/30 text-pencil-gray'
                        : 'border border-pencil-gray/30 hover:border-blueprint-navy/40 hover:text-blueprint-navy'
                  }`}
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="inline-block w-4 h-4 border-2 border-current border-t-transparent"
                      />
                      Processing...
                    </span>
                  ) : isCurrent ? (
                    'Current Plan'
                  ) : (
                    plan.cta.text
                  )}
                </button>
              </motion.article>
            );
          })}
        </motion.section>

        {/* Feature Comparison */}
        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <h2 className="font-serif text-2xl text-ink-black mb-6">Feature Comparison</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-pencil-gray/20">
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
                    <tr key={idx} className="border-b border-pencil-gray/10">
                      <td className="py-3 px-4 text-ink-black">{feature}</td>
                      <td className="py-3 px-4 text-center text-pencil-gray">{free}</td>
                      <td className="py-3 px-4 text-center text-blueprint-navy font-medium">
                        {starter}
                      </td>
                      <td className="py-3 px-4 text-center text-stamp-red font-medium">
                        {unlimited}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </motion.section>

        {/* FAQ */}
        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <HelpCircle className="w-5 h-5 text-blueprint-navy" />
              <h2 className="font-serif text-2xl text-ink-black">Common Questions</h2>
            </div>
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div key={idx} className="border border-pencil-gray/15">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-paper-aged transition-colors"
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
                    transition={{ duration: 0.2, ease: EASING.entrance }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 pb-4 font-sans text-sm text-pencil-gray">{faq.answer}</p>
                  </motion.div>
                </div>
              ))}
            </div>
          </article>
        </motion.section>

        {/* Security Note */}
        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <article className="index-card p-6">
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
            className="inline-flex items-center gap-2 font-condensed text-[11px] uppercase tracking-widest text-pencil-gray hover:text-blueprint-navy transition-colors"
          >
            <ArrowRight className="w-4 h-4 rotate-180" />
            Back to Dashboard
          </Link>
        </motion.div>
      </main>
    </div>
  );
}
