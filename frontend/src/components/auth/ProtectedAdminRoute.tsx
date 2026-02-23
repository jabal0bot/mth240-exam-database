import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiGet, ApiError, clearAdminAccessKey, setAdminAccessKey } from '../../lib/api';
import LoadingState from '../LoadingState';

interface ProtectedAdminRouteProps {
  children: React.ReactNode;
}

export function ProtectedAdminRoute({ children }: ProtectedAdminRouteProps): React.ReactElement {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const [adminGateReady, setAdminGateReady] = useState(false);
  const [adminGateDenied, setAdminGateDenied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const verifyAdminGate = async () => {
      if (!isAuthenticated || !isAdmin) {
        if (!cancelled) {
          setAdminGateReady(false);
          setAdminGateDenied(false);
        }
        return;
      }

      const tryVerify = async (): Promise<boolean> => {
        try {
          await apiGet('/api/admin/system/health');
          return true;
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            return false;
          }
          throw error;
        }
      };

      let verified = await tryVerify();
      if (!verified) {
        clearAdminAccessKey();
        const entered = window.prompt('Enter admin access code');
        if (!entered || !entered.trim()) {
          if (!cancelled) {
            setAdminGateDenied(true);
            setAdminGateReady(true);
          }
          return;
        }
        setAdminAccessKey(entered.trim());
        verified = await tryVerify();
      }

      if (!verified) {
        clearAdminAccessKey();
      }

      if (!cancelled) {
        setAdminGateDenied(!verified);
        setAdminGateReady(true);
      }
    };

    void verifyAdminGate();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isAdmin]);

  if (isLoading) {
    return <LoadingState message="Verifying access..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  if (!adminGateReady) {
    return <LoadingState message="Verifying admin access..." />;
  }

  if (adminGateDenied) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
