import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, FileText } from 'lucide-react';

interface ManilaFolderCardProps {
  slug: string;
  className?: string;
  path?: string;
  title?: string;
  description?: string;
  activityCountLabel?: string;
  stampLabel?: string;
  footerRef?: string;
}

// Coffee ring watermark SVG component
const CoffeeRingWatermark = () => (
  <svg
    className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.08]"
    viewBox="0 0 400 300"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Outer coffee ring */}
    <ellipse
      cx="280"
      cy="100"
      rx="70"
      ry="55"
      stroke="#8B4513"
      strokeWidth="3"
      fill="none"
      opacity="0.6"
    />
    {/* Inner coffee ring */}
    <ellipse
      cx="280"
      cy="100"
      rx="55"
      ry="42"
      stroke="#8B4513"
      strokeWidth="2"
      fill="none"
      opacity="0.4"
    />
    {/* Coffee stain spots */}
    <circle cx="340" cy="80" r="4" fill="#8B4513" opacity="0.3" />
    <circle cx="230" cy="120" r="3" fill="#8B4513" opacity="0.25" />
    <circle cx="300" cy="140" r="2" fill="#8B4513" opacity="0.2" />
    <circle cx="260" cy="70" r="2.5" fill="#8B4513" opacity="0.2" />
  </svg>
);

// Folder tab SVG shape
const FolderTabShape = () => (
  <svg
    className="absolute -top-6 left-8 w-32 h-8"
    viewBox="0 0 128 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="none"
  >
    <path
      d="M0 32 L0 12 Q0 0 12 0 L116 0 Q128 0 128 12 L128 32 Z"
      fill="#C4A77D"
    />
  </svg>
);

export default function ManilaFolderCard({
  slug,
  className = '',
  path = 'midterm-review',
  title = 'Lecture Midterm Review',
  description = 'Comprehensive study materials and practice activities for exam preparation.',
  activityCountLabel = '11 Activities',
  stampLabel = 'CLASSIFIED',
  footerRef = 'Ref. MIDTERM-2025',
}: ManilaFolderCardProps) {
  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <Link
        to={`/course/${slug}/${path}`}
        className="group block relative"
        aria-label={`Access ${title} materials`}
      >
        {/* Shadow layer */}
        <div
          className="absolute inset-0 bg-ink-black/15 transition-all duration-300 rounded-sm"
          style={{
            transform: 'translate(6px, 6px)',
          }}
        />

        {/* Folder tab (sticking up) */}
        <FolderTabShape />

        {/* Main folder body */}
        <div
          className="relative rounded-sm overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #D4A574 0%, #C9A070 50%, #D4A574 100%)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.1)',
          }}
        >
          {/* Subtle texture overlay */}
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Coffee ring watermark */}
          <CoffeeRingWatermark />

          {/* Content container */}
          <div className="relative p-8 lg:p-10">
            {/* CLASSIFIED stamp */}
            <div
              className="absolute top-6 right-6 px-3 py-1.5 border-2 border-stamp-red bg-stamp-red/5"
              style={{
                transform: 'rotate(-12deg)',
              }}
            >
              <span className="font-mono text-xs font-bold text-stamp-red uppercase tracking-widest">
                {stampLabel}
              </span>
            </div>

            {/* Main content */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              {/* Left side: Icon and title */}
              <div className="flex items-start gap-5">
                {/* Folder icon */}
                <div
                  className="flex-shrink-0 w-16 h-16 rounded flex items-center justify-center"
                  style={{
                    background: 'rgba(255,255,255,0.15)',
                    boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)',
                  }}
                >
                  <FileText className="w-8 h-8 text-blueprint-navy/70" strokeWidth={1.5} />
                </div>

                {/* Title section */}
                <div>
                  <h2 className="font-serif text-3xl lg:text-4xl text-ink-black leading-tight mb-2">
                    {title}
                  </h2>
                  <p className="font-sans text-sm text-ink-black/60 max-w-md leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>

              {/* Right side: Activity count and CTA */}
              <div className="flex items-center gap-6">
                {/* 11 Activities badge */}
                <div
                  className="px-4 py-2 rounded font-mono text-sm"
                  style={{
                    background: 'rgba(30, 58, 95, 0.1)',
                    border: '1px solid rgba(30, 58, 95, 0.2)',
                  }}
                >
                  <span className="text-blueprint-navy font-semibold">{activityCountLabel.split(' ')[0]}</span>
                  <span className="text-blueprint-navy/70 ml-1.5">{activityCountLabel.split(' ').slice(1).join(' ')}</span>
                </div>

                {/* Arrow CTA */}
                <motion.div
                  className="flex items-center justify-center w-12 h-12 rounded-full bg-blueprint-navy text-paper-cream transition-colors group-hover:bg-ink-black"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5" />
                </motion.div>
              </div>
            </div>

            {/* Bottom border decoration */}
            <div className="mt-8 pt-6 border-t border-ink-black/10 flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-ink-black/40">
                Confidential Study Materials
              </span>
              <span className="font-mono text-xs text-ink-black/40">
                {footerRef}
              </span>
            </div>
          </div>
        </div>
      </Link>

      {/* Focus styles */}
      <style>{`
        .group:focus-visible {
          outline: none;
        }
        .group:focus-visible > div:last-child {
          outline: 2px solid #1E3A5F;
          outline-offset: 4px;
        }
      `}</style>
    </motion.div>
  );
}
