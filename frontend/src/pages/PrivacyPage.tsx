import { Link } from 'react-router-dom';
import { Lock, Eye, Database, UserX, Cookie, Mail, Shield } from 'lucide-react';
import Stamp from '../components/IBP/components/Stamp';

export default function PrivacyPage() {
  const dataPractices = [
    {
      icon: Database,
      title: 'What We Collect',
      items: [
        { label: 'Account info', text: 'Email and password (hashed) when you sign up.' },
        { label: 'Usage data', text: 'Which questions you view, midterms you generate, and credits you use.' },
        { label: 'Payment info', text: "We use Stripe for payments. We don't store your credit card details." }
      ]
    },
    {
      icon: Eye,
      title: 'How We Use It',
      items: [
        { text: 'To provide the service (track credits, save your progress).' },
        { text: 'To improve the platform (see which features are used).' },
        { text: 'To process payments.' },
        { text: 'To send important account notifications (rarely).' }
      ]
    },
    {
      icon: Shield,
      title: 'What We Don\'t Do',
      items: [
        { text: "We don't sell your data." },
        { text: "We don't use your data for advertising." },
        { text: "We don't share your info with third parties except Stripe (for payments)." }
      ]
    }
  ];

  const rights = [
    { icon: UserX, text: 'You can delete your account anytime from your profile.' },
    { icon: Database, text: 'You can request a copy of your data by contacting us.' },
    { icon: Lock, text: 'You can update your email/password in your profile.' }
  ];

  return (
    <div className="min-h-screen bg-paper-cream relative overflow-hidden">
      {/* Graph paper background */}
      <div
        className="absolute inset-0 graph-paper-bg pointer-events-none"
        style={{ '--graph-line-color': 'rgba(30, 58, 95, 0.04)' } as React.CSSProperties}
      />

      {/* Left border accent - like a binder divider */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-blueprint-navy" />

      {/* Technical border marks */}
      <div className="absolute top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-blueprint-navy/20" />
      <div className="absolute top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-blueprint-navy/20" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-blueprint-navy/20" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-blueprint-navy/20" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-16">
        {/* Document Header */}
        <div className="mb-12 pb-8 border-b-2 border-pencil-gray/10">
          {/* Header bar with doc ID and stamps */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-pencil-gray/10">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-pencil-gray" />
              <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                DOC-PRIV-2026-001
              </span>
            </div>

            {/* Stamps */}
            <div className="flex items-center gap-3">
              <Stamp variant="reviewed" size="sm" rotation={-2} />
              <Stamp variant="custom" text="SECURE" size="sm" rotation={2} color="#1E3A5F" />
            </div>
          </div>

          <h1 className="font-serif font-bold text-4xl md:text-5xl text-ink-black mb-4 leading-tight">
            Privacy Policy
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="font-mono text-pencil-gray">Effective Date: February 9, 2026</span>
            <span className="hidden md:inline text-pencil-gray/30">|</span>
            <span className="font-mono text-stamp-red">CLASSIFIED: PUBLIC</span>
          </div>
        </div>

        {/* Introduction */}
        <div className="bg-white border border-pencil-gray/20 p-6 mb-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-blueprint-navy" />
          <div className="absolute top-2 right-2 w-8 h-8 border-t border-r border-blueprint-navy/20" />
          <div className="absolute bottom-2 right-2 w-8 h-8 border-b border-r border-blueprint-navy/20" />

          <p className="font-sans text-ink-black leading-relaxed text-lg">
            We collect minimal data and use it responsibly. This policy explains what we collect,
            how we use it, and your rights. We built this for students, not data brokers.
          </p>
        </div>

        {/* Data Practices Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {dataPractices.map((section, index) => (
            <div
              key={section.title}
              className="bg-white border border-pencil-gray/10 p-6 relative group hover:border-blueprint-navy/30 transition-colors"
            >
              {/* Section badge */}
              <div className="absolute -top-3 left-4 bg-paper-aged border border-pencil-gray/20 px-2 py-1">
                <span className="font-mono text-xs text-blueprint-navy font-bold">
                  0{index + 1}
                </span>
              </div>

              <div className="w-12 h-12 bg-paper-aged border border-pencil-gray/20 flex items-center justify-center mb-4">
                <section.icon className="w-6 h-6 text-blueprint-navy" />
              </div>

              <h2 className="font-serif font-semibold text-lg text-ink-black mb-4">
                {section.title}
              </h2>

              <ul className="space-y-3">
                {section.items.map((item, i) => (
                  <li key={i} className="font-sans text-sm text-pencil-gray leading-relaxed">
                    {'label' in item && item.label && (
                      <span className="font-semibold text-ink-black">{item.label}:</span>
                    )}{' '}
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Security Section */}
        <div className="bg-blueprint-navy text-paper-cream p-8 relative overflow-hidden mb-12">
          {/* Technical pattern overlay */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-4 left-4 w-8 h-8 border border-paper-cream" />
            <div className="absolute top-4 right-4 w-8 h-8 border border-paper-cream" />
            <div className="absolute bottom-4 left-4 w-8 h-8 border border-paper-cream" />
            <div className="absolute bottom-4 right-4 w-8 h-8 border border-paper-cream" />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6" />
              <h2 className="font-serif font-semibold text-xl">Data Security</h2>
            </div>

            <p className="font-sans leading-relaxed opacity-90">
              Your data is stored on Cloudflare's infrastructure. Passwords are hashed with PBKDF2.
              We use industry-standard security practices. We don't store credit card information—
              Stripe handles all payment processing.
            </p>
          </div>
        </div>

        {/* Your Rights */}
        <div className="mb-12">
          <h2 className="font-serif font-semibold text-2xl text-ink-black mb-6 flex items-center gap-3">
            <span className="w-8 h-8 bg-paper-aged border border-pencil-gray/20 flex items-center justify-center font-mono text-sm text-blueprint-navy">
              04
            </span>
            Your Rights
          </h2>

          <div className="grid md:grid-cols-3 gap-4">
            {rights.map((right, index) => (
              <div
                key={index}
                className="bg-white border border-pencil-gray/10 p-4 flex items-start gap-3 hover:border-blueprint-navy/30 transition-colors"
              >
                <div className="w-8 h-8 bg-paper-aged border border-pencil-gray/20 flex items-center justify-center flex-shrink-0">
                  <right.icon className="w-4 h-4 text-blueprint-navy" />
                </div>
                <p className="font-sans text-sm text-pencil-gray leading-relaxed">
                  {right.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Cookies Section */}
        <div className="bg-paper-aged/50 border border-pencil-gray/10 p-6 mb-12">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-white border border-pencil-gray/20 flex items-center justify-center flex-shrink-0">
              <Cookie className="w-5 h-5 text-blueprint-navy" />
            </div>

            <div>
              <h2 className="font-serif font-semibold text-lg text-ink-black mb-2">
                Cookies
              </h2>
              <p className="font-sans text-pencil-gray leading-relaxed">
                We use essential cookies for authentication. No tracking cookies for ads or analytics
                (we're not there yet). Just the basics to keep you logged in.
              </p>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="bg-white border-2 border-blueprint-navy/20 p-6 relative">
          <div className="absolute -top-3 left-6 bg-paper-cream px-3">
            <span className="font-condensed text-xs uppercase tracking-wider text-blueprint-navy font-bold">
              Contact
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Mail className="w-6 h-6 text-blueprint-navy" />
            <p className="font-sans text-ink-black">
              Questions about privacy? Use the contact form on the site.
            </p>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="mt-16 pt-8 border-t border-pencil-gray/10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <Link
                to="/terms"
                className="font-sans text-sm text-blueprint-navy hover:text-ink-black transition-colors underline underline-offset-4"
              >
                Terms of Service
              </Link>
              <Link
                to="/"
                className="font-sans text-sm text-pencil-gray hover:text-ink-black transition-colors"
              >
                Back to Home
              </Link>
            </div>

            <span className="font-mono text-xs text-pencil-gray/50">
              ARKIVED © 2026
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
