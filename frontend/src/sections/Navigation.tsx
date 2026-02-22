import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Gift } from 'lucide-react';
import { Logo } from '../components/Logo';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const rafId = useRef<number | undefined>(undefined);

  // Promo banner for signup bonus
  const PromoBanner = () => (
    <div className="bg-gradient-to-r from-green-600 to-green-700 text-white py-2 px-4 text-center">
      <p className="font-sans text-sm">
        <Gift className="w-4 h-4 inline mr-2" />
        <span className="font-medium">First week special:</span> Get 10 free credits & free analysis! 
        <Link to="/signup" className="underline ml-2 font-bold hover:text-green-100">Sign up now</Link>
      </p>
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
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
        scrolled
          ? 'bg-paper-cream/95 border-b border-pencil-gray/20 shadow-sm'
          : 'bg-paper-cream/80 backdrop-blur-sm border-b border-pencil-gray/10'
      }`}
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
    </>
  );
}
