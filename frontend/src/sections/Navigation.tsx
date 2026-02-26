import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Gift } from 'lucide-react';
import { Logo } from '../components/Logo';

const PROMO_BANNER_HEIGHT_PX = 48;
const PROMO_DISMISS_KEY = 'arkived:promo-banner-dismissed:v2';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [promoVisible, setPromoVisible] = useState(() => localStorage.getItem(PROMO_DISMISS_KEY) !== '1');
  const [hasSession, setHasSession] = useState<boolean>(() => Boolean(localStorage.getItem('session')));
  const rafId = useRef<number | undefined>(undefined);

  useEffect(() => {
    const syncSession = () => setHasSession(Boolean(localStorage.getItem('session')));
    syncSession();
    window.addEventListener('storage', syncSession);
    return () => {
      window.removeEventListener('storage', syncSession);
    };
  }, []);

  // Promo banner for launch special
  const PromoBanner = () => (
    <div className="fixed top-0 inset-x-0 z-[140] border-b border-amber-500/30 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 text-blueprint-navy shadow-sm">
      <div className="mx-auto flex h-12 max-w-[1600px] items-center justify-center gap-2 px-3 text-center sm:gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-sm border border-amber-400 bg-white px-2 py-1">
          <Gift className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
          <span className="font-condensed text-[10px] uppercase tracking-[0.16em] text-amber-800">
            Launch Special
          </span>
        </span>
        <span className="hidden font-sans text-sm text-ink-black sm:inline">
          First 30 students get <strong>Unlimited FREE</strong> — then just $10 first month!
        </span>
        <span className="font-sans text-xs text-ink-black sm:hidden">
          First 30: Unlimited FREE!
        </span>
        <Link
          to={hasSession ? '/upgrade' : '/signup'}
          className="shrink-0 rounded-sm border border-amber-600 bg-amber-600 px-3 py-1 font-condensed text-[10px] uppercase tracking-[0.14em] text-white transition-all hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50"
        >
          {hasSession ? 'View Plans' : 'Claim Spot'}
        </Link>
        <button
          type="button"
          onClick={() => {
            localStorage.setItem(PROMO_DISMISS_KEY, '1');
            setPromoVisible(false);
          }}
          className="shrink-0 rounded-sm border border-blueprint-navy/20 bg-white/80 p-1 text-blueprint-navy hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blueprint-navy/40"
          aria-label="Dismiss promotion banner"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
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
      {promoVisible && <PromoBanner />}
      <nav
      className={`fixed left-0 right-0 z-[130] transition-all duration-300 ${
        scrolled
          ? 'bg-paper-cream/95 border-b border-pencil-gray/20 shadow-sm'
          : 'bg-paper-cream/80 backdrop-blur-sm border-b border-pencil-gray/10'
      }`}
      style={{ top: `${promoVisible ? PROMO_BANNER_HEIGHT_PX : 0}px` }}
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
      <div aria-hidden="true" style={{ height: `${(promoVisible ? PROMO_BANNER_HEIGHT_PX : 0) + 64}px` }} />
    </>
  );
}
