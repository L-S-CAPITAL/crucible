import { useState, useEffect, useCallback } from 'react'
import { fetchLMELatest, fetchLMEDaily } from '../utils/api'

export function useLMELive(enabled = true) {
  const [latest, setLatest] = useState(null)
  const [daily, setDaily] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [usingFallback, setUsingFallback] = useState(false)

  const refresh = useCallback(async () => {
    if (!enabled) return
    setLoading(true)
    setError(null)
    try {
      const [latestData, dailyData] = await Promise.all([
        fetchLMELatest(),
        fetchLMEDaily(30),
      ])
      setLatest(latestData)
      setDaily(dailyData)
      setUsingFallback(false)
    } catch (err) {
      console.warn('[LME] API unavailable, using fallback:', err.message)
      setError(err.message)
      setUsingFallback(true)
    } finally {
      setLoading(false)
    }
  }, [enabled])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, 300000) // every 5 min
    return () => clearInterval(interval)
  }, [refresh])

  return { latest, daily, loading, error, usingFallback, refresh }
}
