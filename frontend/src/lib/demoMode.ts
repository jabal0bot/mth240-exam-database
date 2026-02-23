// Production safety: Demo mode is completely disabled in production
const isProduction = import.meta.env.PROD ||
                     (typeof window !== 'undefined' && window.location.hostname === 'arkived.org');

// Demo mode is always disabled in production, regardless of query params
const DEMO_MODE_ENABLED = !isProduction && import.meta.env.VITE_DEMO_MODE === 'true';

export const DEMO_MODE_KEY = 'arkived:demo-mode';

/**
 * @deprecated Demo mode is being removed. This function always returns false in production.
 * Use real authentication via useAuth() hook instead.
 */
export function isDemoModeEnabled(search?: string): boolean {
  // Production safety: Demo mode is completely disabled
  if (isProduction || !DEMO_MODE_ENABLED) {
    return false;
  }

  if (typeof window === 'undefined') return false;

  const rawSearch = search ?? window.location.search;
  const queryHasDemo = new URLSearchParams(rawSearch).get('demo') === 'true';
  const hasAuthSession = Boolean(localStorage.getItem('session'));

  if (queryHasDemo) {
    sessionStorage.setItem(DEMO_MODE_KEY, '1');
    return true;
  }

  // Prevent sticky demo mode from leaking into authenticated sessions.
  if (hasAuthSession) {
    sessionStorage.removeItem(DEMO_MODE_KEY);
    return false;
  }

  return sessionStorage.getItem(DEMO_MODE_KEY) === '1';
}

/**
 * @deprecated Demo mode is being removed. This function now returns the path unchanged.
 * Query params are no longer needed for authentication.
 */
export function withDemoQuery(path: string, _demoEnabled?: boolean): string {
  void _demoEnabled;
  // Demo mode is disabled - return path unchanged
  return path;
}
