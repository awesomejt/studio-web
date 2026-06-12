import { useCallback, useEffect, useReducer, useRef } from 'react';

interface State<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

type Action<T> =
  | { type: 'loading' }
  | { type: 'success'; data: T }
  | { type: 'error'; error: Error };

function reducer<T>(state: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case 'loading': return { data: state.data, loading: true, error: null };
    case 'success': return { data: action.data, loading: false, error: null };
    case 'error':   return { data: null, loading: false, error: action.error };
  }
}

/**
 * Simple fetch hook. Runs `fetcher` once on mount.
 * Call `reload()` to re-run. The fetcher is captured at call time — wrap in
 * `useCallback` if it closes over changing values.
 */
export function useFetch<T>(fetcher: () => Promise<T>) {
  const [state, dispatch] = useReducer(reducer<T>, { data: null, loading: true, error: null });
  const savedFetcher = useRef(fetcher);

  useEffect(() => {
    savedFetcher.current = fetcher;
  });

  const run = useCallback((fn: () => Promise<T>) => {
    let cancelled = false;
    dispatch({ type: 'loading' });
    fn()
      .then((data) => { if (!cancelled) dispatch({ type: 'success', data }); })
      .catch((err: unknown) => {
        if (!cancelled) dispatch({ type: 'error', error: err instanceof Error ? err : new Error(String(err)) });
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => run(savedFetcher.current), [run]);

  const reload = useCallback(() => { run(savedFetcher.current); }, [run]);

  return { ...state, reload };
}

/**
 * Like useFetch but re-runs whenever `deps` changes.
 * Pass stable references (or primitives) in deps.
 */
export function useFetchDeps<T>(fetcher: () => Promise<T>, deps: unknown[]) {
  const [state, dispatch] = useReducer(reducer<T>, { data: null, loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    dispatch({ type: 'loading' });
    fetcher()
      .then((data) => { if (!cancelled) dispatch({ type: 'success', data }); })
      .catch((err: unknown) => {
        if (!cancelled) dispatch({ type: 'error', error: err instanceof Error ? err : new Error(String(err)) });
      });
    return () => { cancelled = true; };
    // deps deliberately passed through
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
