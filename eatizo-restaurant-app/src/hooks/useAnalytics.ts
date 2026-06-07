import { useState } from 'react';
import { useFetch } from './useFetch';
import { analyticsService } from '../services/analytics.service';

/**
 * useAnalytics - Analytics data with period filter
 *
 * Usage:
 *   const { stats, topItems, period, setPeriod } = useAnalytics();
 */
export function useAnalytics() {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');

  const { data: stats, loading: statsLoading, error, refetch } = useFetch(
    () => analyticsService.getStats(period),
    [period]
  );

  const { data: topItems, loading: itemsLoading } = useFetch(
    () => analyticsService.getTopItems()
  );

  return {
    stats,
    topItems: topItems ?? [],
    loading: statsLoading || itemsLoading,
    error,
    period,
    setPeriod,
    refetch,
  };
}
