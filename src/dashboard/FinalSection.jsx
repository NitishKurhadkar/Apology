
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Heart } from 'lucide-react'
import { FREDOKA, GRADIENT, INK, NO_MESSAGES, ROSE, TALL_CARD } from '../data'
import Deed from './Deed'
import Celebration from './Celebration'

const COLORS = ['#fff5f8', '#ffd6d6', '#ffb3c8', '#e64072', '#fff']

function celebrate() {
  const end = Date.now() + 1400
  ;(function frame() {
    confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0 }, colors: COLORS })
    confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1 }, colors: COLORS })
    if (Date.now() < end) requestAnimationFrame(frame)
  })()
  confetti({ particleCount: 120, spread: 100, origin: { y: 0.6 }, colors: COLORS })
}

export default function FinalSection({ data, mode, setMood, toast, acceptedPromises }) {
  const [noPos, setNoPos] = useState({ x: 0, y: 0 })
  const [dodges, setDodges] = useState(0)
  const [deedOpen, setDeedOpen] = useState(false)
  const [celebrating, setCelebrating] = useState(false)
  const signedRef = useRef(false)
  const arenaRef = useRef(null)
  const noRef = useRef(null)
  const yesRef = useRef(null)

  // Moves "No" somewhere inside the arena that doesn't overlap the "Yes" button.
  const placeNo = useCallback((random) => {
    const arena = arenaRef.current?.getBoundingClientRect()
    const no = noRef.current?.getBoundingClientRect()
    if (!arena || !no) return

    const yes = yesRef.current?.getBoundingClientRect()
    const maxX = Math.max(0, arena.width - no.width - 6)
    const maxY = Math.max(0, arena.height - no.height - 6)
    const cx = arena.width / 2
    const cy = arena.height / 2
    const keepW = (yes ? yes.width : Math.min(0.7 * arena.width, 260)) + no.width + 16
    const keepH = (yes ? yes.height : 96) + no.height + 12
    const clear = (x, y) =>
      Math.abs(x + no.width / 2 - cx) > keepW / 2 ||
      Math.abs(y + no.height / 2 - cy) > keepH / 2

    let x = maxX
    let y = maxY

    if (random) {
      for (let i = 0; i < 30; i++) {
        const rx = Math.random() * maxX
        const ry = Math.random() * maxY
        if (clear(rx, ry)) {
          x = rx
          y = ry
          break
        }
      }
    } else if (!clear(x, y)) {
      y = maxY
      x = maxX
    }

    setNoPos({ x, y })
  }, [])

  useEffect(() => {
    const raf = requestAnimationFrame(() => placeNo(false))
    const onResize = () => placeNo(false)
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [placeNo])

  const dodge = () => {
    placeNo(true)
    setDodges((d) => d + 1)
    toast(NO_MESSAGES[Math.floor(Math.random() * NO_MESSAGES.length)], '💗')
  }

  const yesScale = Math.min(1 + 0.05 * dodges, 1.35)
  const noScale = Math.max(1 - 0.07 * dodges, 0.5)
  const subKey = dodges < 4 ? (dodges === 0 ? 'a' : 'b') : 'c'
  const subText =
    dodges === 0
      ? "There's a right answer... and a running one🙂"
      : dodges < 4
      ? "See? The 'no' can't even stay still 💕"
      : "You've almost caught it - but your heart already knows 💗"

  return (
    <section className="p-6 sm:p-12 text-center" style={TALL_CARD}>
      <span aria-hidden className="absolute select-none" style={{ top: 18, left: 22, fontSize: 22, opacity: 0.4 }}>
        💗
      </span>
      <span aria-hidden className="absolute select-none" style={{ top: 34, right: 26, fontSize: 18, opacity: 0.35 }}>
        💕
      </span>
      <span aria-hidden className="absolute select-none" style={{ bottom: 22, left: 38, fontSize: 16, opacity: 0.3 }}>
        💗
      </span>

      <div className="w-full max-w-xl mx-auto flex flex-col items-center">
        <motion.div
          initial={{ scale: 0, rotate: -25 }}
          whileInView={{ scale: 1, rotate: 0 }}
          viewport={{ once: false, amount: 0.5 }}
          transition={{ type: 'spring', stiffness: 200, damping: 13 }}
          className="text-4xl sm:text-6xl mb-2 sm:mb-3"
        >
          😊
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.5 }}
          className="text-[1.6rem] sm:text-6xl font-bold leading-tight"
          style={{ fontFamily: FREDOKA, color: INK }}
        >
          So... will you forgive me?
        </motion.h2>

        <motion.p
          key={subKey}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 sm:mt-3 text-sm sm:text-lg px-2"
          style={{ color: 'rgba(58,34,51,.72)' }}
        >
          {subText}
        </motion.p>

        <div ref={arenaRef} className="relative w-full mt-6 sm:mt-8" style={{ height: 'clamp(180px, 30vh, 240px)' }}>
          <motion.button
            ref={yesRef}
            onClick={() => {
              setMood(0)
              setDeedOpen(true)
            }}
            animate={{ scale: [yesScale, 1.045 * yesScale, yesScale] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            whileHover={{ scale: 1.07 * yesScale }}
            whileTap={{ scale: 0.95 * yesScale }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-2 text-white font-bold whitespace-nowrap"
            style={{
              background: GRADIENT,
              borderRadius: 9999,
              padding: '14px 26px',
              fontSize: 'clamp(.9rem,3.6vw,1.2rem)',
              boxShadow: '0 16px 40px -12px rgba(230,64,114,.7)',
              zIndex: 2,
              x: '-50%',
              y: '-50%',
              transformOrigin: 'center',
            }}
          >
            <Heart size={18} fill="#fff" /> Yes, I forgive you!
          </motion.button>

          <motion.button
            ref={noRef}
            onMouseEnter={dodge}
            onFocus={dodge}
            onTouchStart={(e) => {
              e.preventDefault()
              dodge()
            }}
            onClick={(e) => {
              e.preventDefault()
              dodge()
            }}
            initial={false}
            animate={{ x: noPos.x, y: noPos.y, scale: noScale }}
            transition={{ type: 'spring', stiffness: 520, damping: 30 }}
            className="font-semibold text-sm sm:text-base"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              background: '#fff',
              color: ROSE,
              border: '2px solid #ffd0dc',
              borderRadius: 9999,
              padding: '10px 18px',
              zIndex: 1,
            }}
          >
            No 😶
          </motion.button>
        </div>

        {deedOpen && (
          <Deed
            data={data}
            mode={mode}
            onClose={() => {
              setDeedOpen(false)
              if (signedRef.current) setCelebrating(true)
            }}
            onSigned={() => {
              signedRef.current = true
              celebrate()
            }}
            toast={toast}
            acceptedPromises={acceptedPromises}
          />
        )}

        <AnimatePresence>
          {celebrating && (
            <Celebration data={data} onClose={() => setCelebrating(false)} />
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
