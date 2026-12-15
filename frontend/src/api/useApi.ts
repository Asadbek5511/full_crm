import { useCallback, useEffect, useState } from 'react'
import { apiErrorMessage } from './client'

type State<T> = {
  data: T | null
  loading: boolean
  error: string | null
}

/**
 * Bitta so'rovni yuklab, holatini kuzatadi.
 *
 * `deps` o'zgarganda qayta so'raladi. `fetcher` ni useCallback ichida bering,
 * aks holda har renderda yangi funksiya bo'lib, cheksiz sikl hosil bo'ladi —
 * shuning uchun qayta yuklash `deps` ga bog'langan.
 */
export function useApi<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<State<T>>({ data: null, loading: true, error: null })
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let cancelled = false
    setState((s) => ({ ...s, loading: true, error: null }))

    fetcher()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null })
      })
      .catch((err) => {
        if (!cancelled) setState({ data: null, loading: false, error: apiErrorMessage(err) })
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce])

  const reload = useCallback(() => setNonce((n) => n + 1), [])

  return { ...state, reload }
}

/** Yaratish/o'zgartirish/o'chirish kabi amallar uchun. */
export function useAction<Args extends unknown[], R>(action: (...args: Args) => Promise<R>) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(
    async (...args: Args): Promise<R | null> => {
      setLoading(true)
      setError(null)
      try {
        return await action(...args)
      } catch (err) {
        setError(apiErrorMessage(err))
        return null
      } finally {
        setLoading(false)
      }
    },
    [action],
  )

  return { run, loading, error }
}
