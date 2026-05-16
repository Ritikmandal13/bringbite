import { useState, useCallback } from 'react';

/**
 * useApi - Generic hook for any API call
 *
 * Kaise use karein:
 *   const { data, loading, error, execute } = useApi(myApiFunction);
 *   execute(params);  // call karo jab chahiye
 */
export function useApi<TData, TParams = void>(
  apiFunc: (params: TParams) => Promise<TData>
) {
  const [data, setData] = useState<TData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (params: TParams) => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiFunc(params);
        setData(result);
        return result;
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Something went wrong';
        setError(msg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiFunc]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, execute, reset };
}
