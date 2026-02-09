import { useRef, useLayoutEffect, lazy, Suspense } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Navigation from '../sections/Navigation';
import HeroSection from '../sections/HeroSection';
import ErrorBoundary from '../components/ErrorBoundary';

// Lazy load below-fold sections for better initial bundle size
const ArchiveBrowse = lazy(() => import('../sections/ArchiveBrowse'));
const TopicBreakdown = lazy(() => import('../sections/TopicBreakdown'));
const QuestionSpotlight = lazy(() => import('../sections/QuestionSpotlight'));
const TopicDeepDive = lazy(() => import('../sections/TopicDeepDive'));
const StudyFlow = lazy(() => import('../sections/StudyFlow'));
const ContactSection = lazy(() => import('../sections/ContactSection'));

// Simple fallback that matches section styling
const SectionSkeleton = () => (
  <div className="min-h-[50vh] bg-paper-cream flex items-center justify-center">
    <div className="w-8 h-8 border-2 border-blueprint-navy/20 border-t-blueprint-navy rounded-full animate-spin" />
  </div>
);

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage() {
  const mainRef = useRef<HTMLDivElement>(null);
  const snapTriggerRef = useRef<ScrollTrigger | null>(null);
  const pinnedRangesRef = useRef<Array<{ start: number; end: number; center: number }>>([]);

  useLayoutEffect(() => {
    const timer = setTimeout(() => {
      const pinned = ScrollTrigger.getAll()
        .filter(st => st.vars.pin)
        .sort((a, b) => a.start - b.start);

      const maxScroll = ScrollTrigger.maxScroll(window);

      if (!maxScroll || pinned.length === 0) return;

      // Pre-calculate pinned ranges for faster snapTo lookup
      pinnedRangesRef.current = pinned.map(st => {
        const start = st.start / maxScroll;
        const end = (st.end ?? st.start) / maxScroll;
        return {
          start,
          end,
          center: start + (end - start) * 0.5,
        };
      });

      const ranges = pinnedRangesRef.current;
      const firstCenter = ranges[0]?.center ?? 0;

      snapTriggerRef.current = ScrollTrigger.create({
        snap: {
          snapTo: (value: number) => {
            // Fast path: check if outside all pinned ranges
            let inPinned = false;
            for (let i = 0; i < ranges.length; i++) {
              const r = ranges[i];
              if (value >= r.start - 0.02 && value <= r.end + 0.02) {
                inPinned = true;
                break;
              }
            }
            if (!inPinned) return value;

            // Find closest center using simple loop for better performance
            let closest = firstCenter;
            let minDiff = Math.abs(firstCenter - value);
            for (let i = 1; i < ranges.length; i++) {
              const diff = Math.abs(ranges[i].center - value);
              if (diff < minDiff) {
                minDiff = diff;
                closest = ranges[i].center;
              }
            }
            return closest;
          },
          duration: { min: 0.15, max: 0.35 },
          delay: 0,
          ease: 'power2.out',
        },
      });
    }, 500);

    return () => {
      clearTimeout(timer);
      snapTriggerRef.current?.kill();
      snapTriggerRef.current = null;
      pinnedRangesRef.current = [];
    };
  }, []);

  return (
    <div ref={mainRef} className="relative">
      <div className="paper-texture" />

      <Navigation />

      <main className="relative">
        <ErrorBoundary>
          <HeroSection className="z-10" />
        </ErrorBoundary>
        <Suspense fallback={<SectionSkeleton />}>
          <ErrorBoundary>
            <ArchiveBrowse className="z-20" />
          </ErrorBoundary>
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <ErrorBoundary>
            <TopicBreakdown className="z-30" />
          </ErrorBoundary>
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <ErrorBoundary>
            <QuestionSpotlight className="z-40" />
          </ErrorBoundary>
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <ErrorBoundary>
            <TopicDeepDive className="z-50" />
          </ErrorBoundary>
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <ErrorBoundary>
            <StudyFlow className="z-60" />
          </ErrorBoundary>
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <ErrorBoundary>
            <ContactSection className="z-70" />
          </ErrorBoundary>
        </Suspense>
      </main>
    </div>
  );
}
