import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Gift } from 'lucide-react';
import { Logo } from '../components/Logo';

const PROMO_BANNER_HEIGHT_PX = 44;

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const rafId = useRef<number | undefined>(undefined);

  // Promo banner for signup bonus
  const PromoBanner = () => (
    <div className="fixed top-0 inset-x-0 z-[140] border-b border-blueprint-navy/30 bg-gradient-to-r from-blueprint-navy via-[#244a76] to-[#2d5a8f] text-paper-cream shadow-sm">
      <div className="mx-auto flex h-11 max-w-[1600px] items-center justify-center gap-2 px-3 text-center">
        <Gift className="h-3.5 w-3.5 shrink-0 text-highlighter-yellow" aria-hidden="true" />
        <span className="font-condensed text-[10px] uppercase tracking-[0.16em] text-highlighter-yellow">
          First week bonus
        </span>
        <span className="hidden font-sans text-sm text-paper-cream/95 sm:inline">
          Get 10 free credits and full solution analysis.
        </span>
        <span className="font-sans text-xs text-paper-cream/95 sm:hidden">
          10 free credits + full analysis.
        </span>
        <Link
          to="/signup"
          className="shrink-0 rounded-sm border border-highlighter-yellow/70 bg-highlighter-yellow px-2.5 py-1 font-condensed text-[10px] uppercase tracking-[0.14em] text-blueprint-navy transition-colors hover:bg-paper-cream"
        >
          Claim Offer
        </Link>
      </div>
    </div>
  );

  useEffect(() => {
    const handleScroll = () => {
      if (rafId.current) return;
      rafId.current = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 100);
        rafId.current = undefined;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setMobileOpen(false);
    }
  };

  return (
    <>
      <PromoBanner />
      <nav
      className={`fixed left-0 right-0 z-[130] transition-all duration-300 ${
        scrolled
          ? 'bg-paper-cream/95 border-b border-pencil-gray/20 shadow-sm'
          : 'bg-paper-cream/80 backdrop-blur-sm border-b border-pencil-gray/10'
      }`}
      style={{ top: `${PROMO_BANNER_HEIGHT_PX}px` }}
    >
      <div className="flex items-center justify-between px-6 lg:px-12 py-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Logo size="sm" variant="default" />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => scrollTo('archive')}
            className="font-condensed text-xs uppercase tracking-widest text-pencil-gray hover:text-blueprint-navy transition-colors px-3 py-2 min-touch-target"
          >
            Browse
          </button>
          <button
            onClick={() => scrollTo('topics')}
            className="font-condensed text-xs uppercase tracking-widest text-pencil-gray hover:text-blueprint-navy transition-colors px-3 py-2 min-touch-target"
          >
            Topics
          </button>
          <button
            onClick={() => scrollTo('about')}
            className="font-condensed text-xs uppercase tracking-widest text-pencil-gray hover:text-blueprint-navy transition-colors px-3 py-2 min-touch-target"
          >
            About
          </button>
          <button
            onClick={() => scrollTo('contact')}
            className="font-condensed text-xs uppercase tracking-widest text-pencil-gray hover:text-blueprint-navy transition-colors px-3 py-2 min-touch-target"
          >
            Contact
          </button>
          <div className="flex items-center gap-2 ml-4">
            <Link
              to="/login"
              className="font-condensed text-xs uppercase tracking-widest text-pencil-gray hover:text-blueprint-navy transition-colors px-3 py-2"
            >
              Sign In
            </Link>
            <Link to="/signup" className="btn-blueprint">
              Sign Up
            </Link>
          </div>
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden p-2 min-touch-target flex items-center justify-center"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
        >
          {mobileOpen ? (
            <X className="w-5 h-5 text-ink-black" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5 text-ink-black" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div id="mobile-menu" className="md:hidden bg-paper-cream border-t border-pencil-gray/20 px-6 py-4">
          <div className="flex flex-col gap-4">
            <button
              onClick={() => scrollTo('archive')}
              className="font-condensed text-xs uppercase tracking-widest text-ink-black text-left py-2"
            >
              Browse
            </button>
            <button
              onClick={() => scrollTo('topics')}
              className="font-condensed text-xs uppercase tracking-widest text-ink-black text-left py-2"
            >
              Topics
            </button>
            <button
              onClick={() => scrollTo('about')}
              className="font-condensed text-xs uppercase tracking-widest text-ink-black text-left py-2"
            >
              About
            </button>
            <button
              onClick={() => scrollTo('contact')}
              className="font-condensed text-xs uppercase tracking-widest text-ink-black text-left py-2"
            >
              Contact
            </button>
            <Link to="/signup" className="btn-blueprint w-full mt-2">
              Sign Up
            </Link>
            <Link
              to="/login"
              className="font-condensed text-xs uppercase tracking-widest text-ink-black text-left py-2"
            >
              Sign In
            </Link>
          </div>
        </div>
      )}
    </nav>
      <div aria-hidden="true" style={{ height: `${PROMO_BANNER_HEIGHT_PX + 64}px` }} />
    </>
  );
}
