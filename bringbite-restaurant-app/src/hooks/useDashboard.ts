import { useState } from 'react';
import { useFetch } from './useFetch';
import { dashboardService } from '../services/dashboard.service';

/**
 * useDashboard - Home screen stats
 *
 * Usage:
 *   const { stats, loading } = useDashboard();
 */
export function useDashboard() {
  const { data: stats, loading, error, refetch } = useFetch(
    () => dashboardService.getStats()
  );

  return { stats, loading, error, refetch };
}

/**
 * useEarnings - Earnings with period filter
 *
 * Usage:
 *   const { earnings, period, setPeriod } = useEarnings();
 */
export function useEarnings() {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');

  const { data: earnings, loading, error, refetch } = useFetch(
    () => dashboardService.getEarnings(period),
    [period] // period change hone pe auto-refetch
  );

  return { earnings, loading, error, period, setPeriod, refetch };
}
