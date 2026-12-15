
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CHIP, FREDOKA, GRADIENT, INK, ROSE, TALL_CARD } from '../data'

const NOTE_COLORS = ['#ffd6e2', '#ffe9c7', '#d9f3e4', '#e3defe', '#ffddc2']

// Folded paper hearts resting inside the jar.
const PIECES = [
  [18, 78, -20], [38, 82, 15], [60, 80, -8], [78, 76, 25], [28, 66, 30],
  [50, 68, -25], [70, 63, 10], [22, 52, -12], [44, 55, 20], [64, 49, -30],
]

function shuffled(n) {
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function ReasonsJar({ data, setMood, anger, toast }) {
  const reasons = data.reasons.filter(r => r.trim())
  const order = useRef(shuffled(reasons.length))
  const [pulled, setPulled] = useState(0)
  const [current, setCurrent] = useState(null)
  const [shake, setShake] = useState(0)
  const angerRef = useRef(anger)
  angerRef.current = anger
  const rewarded = useRef(false)

  useEffect(() => {
    order.current = shuffled(reasons.length)
    setPulled(0)
    setCurrent(null)
  }, [reasons.length])

  const left = reasons.length - pulled
  const done = left === 0

  const pull = () => {
    if (done) {
      order.current = shuffled(reasons.length)
      setPulled(0)
      setCurrent(null)
      return
    }

    setShake(s => s + 1)
    const idx = order.current[pulled]
    const next = pulled + 1
    setCurrent({ idx, n: next })
    setPulled(next)

    if (next === reasons.length && !rewarded.current) {
      rewarded.current = true
      setMood(angerRef.current - 10)
      toast("That's every reason... and I'm still finding more 💗", '💌')
    }
  }

  return (
    <section className="px-5 py-8 sm:p-12" style={TALL_CARD}>
      <span
        aria-hidden
        className="absolute select-none"
        style={{ bottom: 22, right: 26, fontSize: 20, opacity: 0.35 }}
      >
        💌
      </span>

      <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center">
        <h2
          className="text-2xl sm:text-4xl font-bold leading-tight"
          style={{ fontFamily: FREDOKA, color: INK }}
        >
          Reasons I love you 🤍
        </h2>

        <p className="text-sm sm:text-base mt-1.5" style={{ color: 'rgba(58,34,51,.6)' }}>
          A whole jar of them. Tap it and pull one out.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center gap-6 sm:gap-10 w-full justify-center">
          <motion.button
            type="button"
            onClick={pull}
            aria-label="Pull a reason from the jar"
            key={shake}
            animate={shake ? { rotate: [0, -6, 6, -4, 4, 0] } : {}}
            transition={{ duration: 0.35 }}
            whileHover={{ scale: 1.04 }}
            className="relative shrink-0"
            style={{ width: 170, height: 210 }}
          >
            <div
              className="absolute left-1/2 -translate-x-1/2"
              style={{
                top: 0,
                width: 96,
                height: 22,
                borderRadius: 8,
                background: 'linear-gradient(180deg,#f9a8c3,#e64072)',
                zIndex: 3
              }}
            />

            <div
              className="absolute left-1/2 -translate-x-1/2"
              style={{
                top: 18,
                width: 108,
                height: 14,
                borderRadius: 6,
                background: 'rgba(255,255,255,.85)',
                border: '2px solid #ffd6e2',
                zIndex: 2
              }}
            />

            <div
              className="absolute inset-x-0 bottom-0 overflow-hidden"
              style={{
                top: 28,
                borderRadius: '36px 36px 40px 40px',
                background: 'linear-gradient(135deg, rgba(255,255,255,.75), rgba(255,228,236,.55))',
                border: '2.5px solid #ffd6e2',
                boxShadow: 'inset 0 -12px 24px rgba(230,64,114,.12), 0 16px 30px -16px rgba(230,64,114,.55)',
              }}
            >
              {PIECES.slice(0, Math.max(0, Math.min(PIECES.length, left))).map(([x, y, r], i) => (
                <span
                  key={i}
                  className="absolute text-lg"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: `translate(-50%,-50%) rotate(${r}deg)`
                  }}
                >
                  {i % 3 === 0 ? '💕' : i % 3 === 1 ? '💌' : '💗'}
                </span>
              ))}

              <span
                className="absolute"
                style={{
                  left: 18,
                  top: 14,
                  width: 10,
                  height: 70,
                  borderRadius: 8,
                  background: 'rgba(255,255,255,.7)'
                }}
              />
            </div>

            <span
              className="absolute left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap"
              style={{
                bottom: -12,
                background: '#fff',
                color: ROSE,
                border: '1px solid #ffd6e2',
                zIndex: 4
              }}
            >
              {done ? 'tap to refill' : `${left} left`}
            </span>
          </motion.button>

          <div className="w-full max-w-sm min-h-[150px] grid place-items-center">
            <AnimatePresence mode="wait">
              {current ? (
                <motion.div
                  key={current.n}
                  initial={{ opacity: 0, y: 40, rotate: -8, scale: 0.7 }}
                  animate={{ opacity: 1, y: 0, rotate: current.n % 2 ? -2 : 2, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  className="w-full px-5 py-5 text-left"
                  style={{
                    background: NOTE_COLORS[current.idx % NOTE_COLORS.length],
                    borderRadius: 6,
                    boxShadow: '0 14px 28px -14px rgba(82,38,57,.45)',
                  }}
                >
                  <div className="text-[11px] font-bold tracking-widest" style={{ color: ROSE }}>
                    REASON {current.n} OF {reasons.length}
                  </div>

                  <p
                    className="mt-1.5 text-base sm:text-lg leading-snug"
                    style={{ fontFamily: FREDOKA, color: INK }}
                  >
                    {reasons[current.idx]}
                  </p>
                </motion.div>
              ) : (
                <motion.p
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm italic"
                  style={{ color: 'rgba(58,34,51,.55)' }}
                >
                  <span className="sm:hidden">Tap the jar to begin</span>
                  <span className="hidden sm:inline">go on, reach in 💗</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>

        <button
          type="button"
          onClick={pull}
          className="mt-8 inline-flex items-center gap-2 text-white font-semibold transition-transform hover:scale-105"
          style={{
            background: GRADIENT,
            borderRadius: 9999,
            padding: '12px 24px',
            boxShadow: '0 12px 30px -12px rgba(230,64,114,.6)'
          }}
        >
          💌 {done ? 'Refill the jar' : current ? 'Pull another' : 'Pull a reason'}
        </button>

        <span
          className="mt-3 inline-flex px-3 py-1 rounded-full text-xs font-semibold"
          style={CHIP}
        >
          {pulled}/{reasons.length} read
        </span>
      </div>
    </section>
  )
}
