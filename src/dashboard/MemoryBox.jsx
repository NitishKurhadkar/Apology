
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Heart, RotateCw } from 'lucide-react'
import { CHIP, FREDOKA, INK, ROSE, TALL_CARD } from '../data'

const PAPERS = [
  'linear-gradient(135deg,#ffe4ec,#ffc7d8)',
  'linear-gradient(135deg,#fff1d6,#ffd9b8)',
  'linear-gradient(135deg,#e6f7ee,#c9efdb)',
  'linear-gradient(135deg,#ece9ff,#d8d2ff)',
]

const TILTS = [-3, 2.5, -1.5, 3, -2.5, 1.5]

function Polaroid({ memory, index, open, onOpen }) {
  const face = {
    position: 'absolute',
    inset: 0,
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
  }

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={open ? memory.caption : `Open memory: ${memory.caption}`}
      initial={{ opacity: 0, y: 24, rotate: 0 }}
      whileInView={{ opacity: 1, y: 0, rotate: TILTS[index % TILTS.length] }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.5, delay: 0.08 * index, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.04, rotate: 0 }}
      className="relative w-full text-left"
      style={{ aspectRatio: '3 / 4', perspective: 1000 }}
    >
      <motion.div
        animate={{ rotateY: open ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 18 }}
        style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }}
      >
        <div
          className="flex flex-col p-2 pb-3 sm:p-2.5 sm:pb-4"
          style={{
            ...face,
            background: '#fff',
            borderRadius: 6,
            boxShadow: '0 14px 30px -14px rgba(82,38,57,.45), 0 2px 6px rgba(0,0,0,.06)',
          }}
        >
          <div
            className="flex-1 overflow-hidden grid place-items-center"
            style={{ borderRadius: 3, background: PAPERS[index % PAPERS.length] }}
          >
            {memory.photo ? (
              <img src={memory.photo} alt="" className="w-full h-full object-contain" />
            ) : (
              <span
                className="text-4xl sm:text-5xl"
                style={{ filter: 'drop-shadow(0 4px 6px rgba(82,38,57,.2))' }}
              >
                {memory.emoji || '💌'}
              </span>
            )}
          </div>

          <div className="pt-2 text-center leading-tight">
            <div
              className="text-[13px] sm:text-sm font-semibold truncate"
              style={{ fontFamily: FREDOKA, color: INK }}
            >
              {memory.caption}
            </div>

            {memory.date && (
              <div
                className="text-[10px] sm:text-[11px] truncate mt-0.5"
                style={{ color: 'rgba(58,34,51,.5)' }}
              >
                {memory.date}
              </div>
            )}
          </div>

          <span
            aria-hidden
            className="absolute text-[10px] font-semibold px-2 py-0.5 rounded-full"
            style={{ top: 12, right: 12, background: 'rgba(255,255,255,.85)', color: ROSE }}
          >
            tap ↗
          </span>
        </div>

        <div
          className="flex flex-col items-center justify-center text-center p-3 sm:p-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            ...face,
            transform: 'rotateY(180deg)',
            borderRadius: 6,
            background: '#fff6fa',
            backgroundImage: 'repeating-linear-gradient(0deg, rgba(230,64,114,.07) 0 1px, transparent 1px 22px)',
            border: '1px solid #ffe4ea',
            boxShadow: '0 14px 30px -14px rgba(82,38,57,.45)',
          }}
        >
          <span className="text-xl mb-1.5">{memory.emoji || '💗'}</span>
          <p
            className="text-[12.5px] sm:text-[13.5px] leading-relaxed"
            style={{ color: 'rgba(58,34,51,.85)' }}
          >
            {memory.note}
          </p>
        </div>
      </motion.div>
    </motion.button>
  )
}

export default function MemoryBox({ data, setMood, anger, toast }) {
  const memories = data.memories.filter((m) => m.caption.trim() || m.note.trim() || m.photo)
  const [opened, setOpened] = useState(() => memories.map(() => false))
  const [unlocked, setUnlocked] = useState(false)
  const angerRef = useRef(anger)

  angerRef.current = anger

  useEffect(() => {
    setOpened((o) => memories.map((_, i) => o[i] ?? false))
  }, [memories.length])

  const count = opened.filter(Boolean).length

  const open = (i) => {
    if (opened[i]) return

    const next = opened.map((v, j) => (j === i ? true : v))
    setOpened(next)

    if (next.every(Boolean) && !unlocked) {
      setUnlocked(true)
      setMood(angerRef.current - 20)
      toast('You read every one. I meant all of it 💗.', '💌')

      try {
        confetti({
          particleCount: 70,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#fff5f8', '#ffd6e2', '#ffb3c8', '#e64072', '#ffffff'],
        })
      } catch {
        /* confetti is decorative */
      }
    }
  }

  const replay = () => {
    setOpened(memories.map(() => false))
    setUnlocked(false)
  }

  const recipient = data.recipientName?.trim()

  return (
    <section className="px-5 py-8 sm:p-12" style={TALL_CARD}>
      <span
        aria-hidden
        className="absolute select-none"
        style={{ top: 20, right: 24, fontSize: 26, opacity: 0.45 }}
      >
        💌
      </span>

      <span
        aria-hidden
        className="absolute select-none"
        style={{ bottom: 22, left: 26, fontSize: 18, opacity: 0.3 }}
      >
        💗
      </span>

      <div className="w-full max-w-3xl mx-auto">
        <div className="flex items-start justify-between gap-3 flex-wrap mb-6 sm:mb-8">
          <div>
            <h2
              className="text-2xl sm:text-4xl font-bold leading-tight"
              style={{ fontFamily: FREDOKA, color: INK }}
            >
              Our Memory Box 📸
            </h2>

            <p
              className="text-sm sm:text-base mt-1.5"
              style={{ color: 'rgba(58,34,51,.6)' }}
            >
              Tap each polaroid — there's something on the back I never said out loud.
            </p>
          </div>

          <span
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold"
            style={CHIP}
          >
            <Heart size={13} fill={count === memories.length ? ROSE : 'none'} />
            {count}/{memories.length} opened
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
          {memories.map((m, i) => (
            <Polaroid
              key={i}
              memory={m}
              index={i}
              open={!!opened[i]}
              onOpen={() => open(i)}
            />
          ))}
        </div>

        <AnimatePresence>
          {unlocked && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="mt-7 sm:mt-9 rounded-3xl px-5 py-6 sm:px-8 sm:py-7 text-center relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg,#fff0f4,#ffe0ea)',
                border: '1px solid #ffd6e2',
                boxShadow: '0 16px 36px -18px rgba(230,64,114,.5)',
              }}
            >
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                className="text-3xl sm:text-4xl"
              >
                💗
              </motion.div>

              <div
                className="mt-2 text-lg sm:text-2xl font-semibold"
                style={{ fontFamily: FREDOKA, color: INK }}
              >
                {recipient ? `${recipient}, every memory has you in it` : 'Every memory has you in it'}
              </div>

              <p
                className="mt-2 leading-relaxed whitespace-pre-line max-w-xl mx-auto"
                style={{
                  color: 'rgba(58,34,51,.8)',
                  fontSize: 'clamp(.95rem, 2.1vw, 1.1rem)',
                }}
              >
                {data.memoriesFinale}
              </p>

              <button
                onClick={replay}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-transform hover:scale-105"
                style={{ ...CHIP, background: '#fff' }}
              >
                <RotateCw size={13} /> Relive them
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
