import { useEffect, useState } from 'react'
import { deadline } from './data.js'

// Mock clock: counts down from the deadline offset in the mock data.
export function useCountdown() {
  const [left, setLeft] = useState(((deadline.days * 24 + deadline.hours) * 60 + 12) * 60 + 37)
  useEffect(() => {
    const id = setInterval(() => setLeft((seconds) => Math.max(0, seconds - 1)), 1000)
    return () => clearInterval(id)
  }, [])
  return { days: Math.floor(left / 86400), hours: Math.floor((left % 86400) / 3600), minutes: Math.floor((left % 3600) / 60) }
}
