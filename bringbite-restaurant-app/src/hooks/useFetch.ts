import { useState, useEffect, useCallback } from 'react';

/**
 * useFetch - Auto-fetch on mount + refetch support
 *
 * Kaise use karein:
 *   const { data, loading, error, refetch } = useFetch(() => ordersApi.getAll());
 *
 * Yeh hook automatically mount pe data fetch karta hai.
 * Refetch button pe dobara fetch karo.
 */
export function useFetch<T>(
  fetchFunc: () => Promise<T>,
  deps: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchFunc();
      setData(result);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to load data';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
}
