
import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Fingerprint } from 'lucide-react'
import { FREDOKA, INK, ROSE } from '../data'

const HOLD_MS = 3000

export default function ThumbScanner({ onComplete, onCancel }) {
  const [pct, setPct] = useState(0)
  const [holding, setHolding] = useState(false)
  const active = useRef(false)
  const completed = useRef(false)
  const raf = useRef(null)
  const startedAt = useRef(0)

  const tick = useCallback(() => {
    if (!active.current) return

    const p = Math.min(
      100,
      ((performance.now() - startedAt.current) / HOLD_MS) * 100
    )

    setPct(p)

    if (p >= 100) {
      completed.current = true
      active.current = false
      setHolding(false)
      onComplete()
      return
    }

    raf.current = requestAnimationFrame(tick)
  }, [onComplete])

  const release = () => {
    if (completed.current || !active.current) return

    active.current = false
    setHolding(false)

    if (raf.current) cancelAnimationFrame(raf.current)

    setPct(0)
  }

  useEffect(() => () => raf.current && cancelAnimationFrame(raf.current), [])

  return (
    <div
      className="fixed inset-0 grid place-items-center p-5"
      style={{
        background: 'rgba(70,16,32,.66)',
        zIndex: 90
      }}
      onClick={onCancel}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-xs text-center p-7 rounded-3xl"
        style={{
          background: '#fff',
          boxShadow: '0 30px 70px -20px rgba(230,64,114,.5)',
          border: '1px solid #ffe4ea'
        }}
      >
        <div
          className="font-semibold text-lg"
          style={{ fontFamily: FREDOKA, color: INK }}
        >
          Seal it with your thumb 💗
        </div>

        <div
          className="text-sm mt-1"
          style={{ color: 'rgba(58,34,51,.6)' }}
        >
          Press & hold for 3 seconds
        </div>

        <div
          onPointerDown={() => {
            if (completed.current) return

            active.current = true
            setHolding(true)
            startedAt.current = performance.now()
            raf.current = requestAnimationFrame(tick)
          }}
          onPointerUp={release}
          onPointerLeave={release}
          onContextMenu={(e) => e.preventDefault()}
          className="relative mx-auto my-6 grid place-items-center select-none"
          style={{
            width: 152,
            height: 152,
            borderRadius: '50%',
            cursor: 'pointer',
            background: `conic-gradient(#e64072 ${3.6 * pct}deg, #ffe0e9 0deg)`,
            touchAction: 'none'
          }}
        >
          <div
            className="grid place-items-center"
            style={{
              width: 126,
              height: 126,
              borderRadius: '50%',
              background: holding ? '#fff0f4' : '#fff',
              position: 'relative',
              overflow: 'hidden',
              transition: 'background .3s'
            }}
          >
            <Fingerprint
              size={66}
              color={ROSE}
              strokeWidth={1.4}
            />

            {holding && (
              <motion.div
                initial={{ y: -62 }}
                animate={{ y: 62 }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  ease: 'easeInOut'
                }}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  height: 3,
                  background:
                    'linear-gradient(90deg,transparent,#e64072,transparent)',
                  boxShadow: '0 0 8px #ff5f8a'
                }}
              />
            )}
          </div>
        </div>

        <div
          className="text-sm font-semibold"
          style={{ color: ROSE }}
        >
          {pct < 1
            ? 'Touch the scanner…'
            : pct < 100
              ? `Verifying… ${Math.round(pct)}%`
              : 'Verified 💗'}
        </div>

        <button
          onClick={onCancel}
          className="mt-4 text-xs font-medium"
          style={{ color: 'rgba(58,34,51,.5)' }}
        >
          ✕ Cancel
        </button>
      </motion.div>
    </div>
  )
}
