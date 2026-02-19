/**
 * useFeatureUsage — Manages free-tier feature usage limits.
 *
 * Fetches usage data from GET /api/usage/limits and provides:
 * - canAccess(featureType, featureId) — whether the user can access the feature
 * - trackUsage(featureType, featureId) — records a session start
 * - usageSummary(featureType) — { used, limit, remaining }
 */

import { useState, useEffect, useCallback } from 'react';
import { apiGet, apiPost, ApiError } from '../lib/api';

interface FeatureLimits {
    used: number;
    limit: number;
    remaining: number;
    featureIds: string[];
}

interface UsageLimitsResponse {
    isPaid: boolean;
    techniques: FeatureLimits;
    patterns: FeatureLimits;
}

type FeatureType = 'technique' | 'pattern';

export function useFeatureUsage() {
    const [limits, setLimits] = useState<UsageLimitsResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchLimits = useCallback(async () => {
        try {
            const resp = await apiGet<UsageLimitsResponse>('/api/usage/limits');
            setLimits(resp);
        } catch (err) {
            // If not authenticated or error, assume free with no usage
            console.error('Failed to fetch usage limits:', err);
            setLimits(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLimits();
    }, [fetchLimits]);

    const canAccess = useCallback(
        (type: FeatureType, featureId: string): boolean => {
            if (!limits) return true; // Allow access if limits couldn't be fetched
            if (limits.isPaid) return true;
            const bucket = type === 'technique' ? limits.techniques : limits.patterns;
            // Already accessed this feature = can revisit
            if (bucket.featureIds.includes(featureId)) return true;
            // Still has remaining capacity
            return bucket.remaining > 0;
        },
        [limits]
    );

    const isFeatureUsed = useCallback(
        (type: FeatureType, featureId: string): boolean => {
            if (!limits) return false;
            const bucket = type === 'technique' ? limits.techniques : limits.patterns;
            return bucket.featureIds.includes(featureId);
        },
        [limits]
    );

    const trackUsage = useCallback(
        async (type: FeatureType, featureId: string): Promise<boolean> => {
            try {
                await apiPost('/api/usage/track', { featureType: type, featureId });
                await fetchLimits(); // Refresh limits after tracking
                return true;
            } catch (err) {
                if (err instanceof ApiError && err.status === 403) {
                    return false; // Limit reached
                }
                console.error('Usage tracking failed:', err);
                return true; // Don't block on tracking errors
            }
        },
        [fetchLimits]
    );

    const usageSummary = useCallback(
        (type: FeatureType): { used: number; limit: number; remaining: number } | null => {
            if (!limits || limits.isPaid) return null;
            const bucket = type === 'technique' ? limits.techniques : limits.patterns;
            return { used: bucket.used, limit: bucket.limit, remaining: bucket.remaining };
        },
        [limits]
    );

    return {
        limits,
        isLoading,
        canAccess,
        isFeatureUsed,
        trackUsage,
        usageSummary,
        isPaid: limits?.isPaid ?? true,
        refetch: fetchLimits,
    };
}
