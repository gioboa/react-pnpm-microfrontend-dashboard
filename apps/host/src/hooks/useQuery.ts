import { useEffect, useState } from 'react';

interface QueryState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useQuery<T>(fetcher: () => Promise<T>): QueryState<T> {
  const [state, setState] = useState<QueryState<T>>({ data: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ data: null, loading: true, error: null });
    fetcher()
      .then((data) => !cancelled && setState({ data, loading: false, error: null }))
      .catch(
        (err: unknown) => !cancelled && setState({ data: null, loading: false, error: String(err) })
      );
    return () => {
      cancelled = true;
    };
  }, [fetcher]);

  return state;
}
