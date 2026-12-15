
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CHIP, FREDOKA, ROSE } from '../data'

const pad = (n) => String(n).padStart(2, '0')

function since(dateStr, now) {
  const start = new Date(`${dateStr}T00:00:00`)
  const ms = now - start.getTime()
  if (Number.isNaN(ms) || ms < 0) return null
  const s = Math.floor(ms / 1000)
  return {
    days: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  }
}

export default function TogetherCounter({ anniversary }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(iv)
  }, [])

  const t = anniversary ? since(anniversary, now) : null
  if (!t) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 py-2 rounded-2xl text-sm"
      style={{ ...CHIP, background: 'rgba(255,255,255,.75)' }}
    >
      <motion.span
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 1, repeat: Infinity }}
      >
        💕
      </motion.span>

      <span
        className="font-semibold"
        style={{ fontFamily: FREDOKA, color: ROSE }}
      >
        {t.days.toLocaleString()} days
      </span>

      <span
        className="tabular-nums"
        style={{ color: 'rgba(58,34,51,.65)' }}
      >
        {pad(t.h)}:{pad(t.m)}:{pad(t.s)}
      </span>

      <span style={{ color: 'rgba(58,34,51,.65)' }}>
        of loving you - and counting
      </span>
    </motion.div>
  )
}
