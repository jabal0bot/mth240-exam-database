import { Link } from 'react-router-dom';
import { FileText, Scale, Shield, BookOpen, AlertCircle, Mail } from 'lucide-react';
import Stamp from '../components/IBP/components/Stamp';

export default function TermsPage() {
  const sections = [
    {
      icon: BookOpen,
      title: '1. The Service',
      content: 'Arkived provides exam preparation materials for MTH240 (Calculus 2). We offer free and paid access to practice questions, solutions, and study tools.'
    },
    {
      icon: Shield,
      title: '2. Accounts',
      content: "You need an account to access most features. You're responsible for keeping your password secure. Don't share your account."
    },
    {
      icon: Scale,
      title: '3. Payments',
      content: 'The "Unlimited" plan is a one-time payment of $12. It grants unlimited access to all current features. We don\'t offer refunds, but if you have issues, contact us and we\'ll try to help.'
    },
    {
      icon: FileText,
      title: '4. Content',
      content: 'All content is for your personal use only. Don\'t redistribute, sell, or share our questions and solutions. The exam questions are based on publicly available past exams.'
    },
    {
      icon: AlertCircle,
      title: '5. Termination',
      content: 'We can suspend or terminate your account if you violate these terms. You can delete your account anytime from your profile page.'
    },
    {
      icon: Mail,
      title: '6. Contact',
      content: 'Questions? Reach us through the contact form on the site.'
    }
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
              <Scale className="w-4 h-4 text-pencil-gray" />
              <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                DOC-TOS-2026-001
              </span>
            </div>

            {/* Stamps */}
            <div className="flex items-center gap-3">
              <Stamp variant="reviewed" size="sm" rotation={-2} />
              <Stamp variant="custom" text="LEGAL" size="sm" rotation={2} color="#1E3A5F" />
            </div>
          </div>

          <h1 className="font-serif font-bold text-4xl md:text-5xl text-ink-black mb-4 leading-tight">
            Terms of Service
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="font-mono text-pencil-gray">Effective Date: February 9, 2026</span>
            <span className="hidden md:inline text-pencil-gray/30">|</span>
            <span className="font-mono text-stamp-red">REVISION A</span>
          </div>
        </div>

        {/* Introduction Card */}
        <div className="bg-white border border-pencil-gray/20 p-6 mb-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-blueprint-navy" />
          <div className="absolute top-2 right-2 w-8 h-8 border-t border-r border-blueprint-navy/20" />
          <div className="absolute bottom-2 right-2 w-8 h-8 border-b border-r border-blueprint-navy/20" />

          <p className="font-sans text-ink-black leading-relaxed text-lg">
            These terms govern your use of Arkived. By using the platform, you agree to these terms.
            We built this for students, so we kept it straightforward.
          </p>
        </div>

        {/* Terms Sections */}
        <div className="space-y-8">
          {sections.map((section, index) => (
            <div
              key={section.title}
              className="bg-white border border-pencil-gray/10 p-6 relative group hover:border-blueprint-navy/30 transition-colors"
            >
              {/* Corner accent */}
              <div className="absolute top-0 right-0 w-0 h-0 border-t-[40px] border-t-blueprint-navy/5 border-l-[40px] border-l-transparent" />

              {/* Section number stamp */}
              <div className="absolute -top-3 -left-3 w-8 h-8 bg-paper-aged border border-pencil-gray/20 flex items-center justify-center font-mono text-xs text-blueprint-navy font-bold">
                §{index + 1}
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-paper-aged border border-pencil-gray/20 flex items-center justify-center flex-shrink-0">
                  <section.icon className="w-5 h-5 text-blueprint-navy" />
                </div>

                <div className="flex-1">
                  <h2 className="font-serif font-semibold text-xl text-ink-black mb-3">
                    {section.title}
                  </h2>
                  <p className="font-sans text-pencil-gray leading-relaxed">
                    {section.content}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Disclaimer Section */}
        <div className="mt-12 bg-stamp-red/5 border-2 border-stamp-red/20 p-6 relative">
          <div className="absolute -top-3 left-6 bg-paper-cream px-3">
            <span className="font-condensed text-xs uppercase tracking-wider text-stamp-red font-bold">
              Important Notice
            </span>
          </div>

          <p className="font-sans text-ink-black leading-relaxed">
            <strong>Disclaimer:</strong> We do our best to provide accurate content, but we're not perfect.
            Use the materials as a study aid, not as your sole source of learning.
            We don't guarantee any specific exam results.
          </p>
        </div>

        {/* Footer Navigation */}
        <div className="mt-16 pt-8 border-t border-pencil-gray/10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <Link
                to="/privacy"
                className="font-sans text-sm text-blueprint-navy hover:text-ink-black transition-colors underline underline-offset-4"
              >
                Privacy Policy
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
