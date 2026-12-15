
import { useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { CalendarHeart, Heart } from 'lucide-react'
import { FREDOKA, GRADIENT, INK, ROSE } from '../data'

const COLORS = ['#fff5f8a', '#ffd6d6', '#ffb3c8', '#e64072', '#fff']

export default function Celebration({ data, onClose }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 4,
        dur: 5 + Math.random() * 4,
        size: 16 + Math.random() * 22,
        emoji: ['💕', '💗', '💓', '🌸', '✨'][i % 5],
      })),
    [],
  )

  useEffect(() => {
    const end = Date.now() + 1800
    let raf
    const frame = () => {
      confetti({ particleCount: 5, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors: COLORS, zIndex: 200 })
      confetti({ particleCount: 5, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors: COLORS, zIndex: 200 })
      if (Date.now() < end) raf = requestAnimationFrame(frame)
    }
    frame()
    return () => cancelAnimationFrame(raf)
  }, [])

  const name = data.recipientName?.trim()

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 grid place-items-center p-5 overflow-hidden"
      style={{
        zIndex: 140,
        fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif",
        background: 'radial-gradient(ellipse at 50% 40%, #fff0f4 0%, #ffe6eb 60%, #ffb3c8 100%)',
      }}
    >
      <style>{`
        @keyframes apoFloatUp {
          0% { transform: translateY(0) rotate(0); opacity: 0; }
          10% { opacity: .9; }
          100% { transform: translateY(-110vh) rotate(25deg); opacity: 0; }
        }
      `}</style>

      {hearts.map((h, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute select-none pointer-events-none"
          style={{
            left: `${h.left}%`,
            bottom: -40,
            fontSize: h.size,
            animation: `apoFloatUp ${h.dur}s linear ${h.delay}s infinite`,
          }}
        >
          {h.emoji}
        </span>
      ))}

      <motion.div
        initial={{ scale: 0.8, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.15 }}
        className="relative w-full max-w-lg text-center px-6 py-8 sm:px-10 sm:py-10"
        style={{
          background: 'rgba(255,255,255,.92)',
          borderRadius: 28,
          border: '1px solid #ffe4ea',
          boxShadow: '0 30px 70px -24px rgba(230,64,114,.55)',
        }}
      >
        <motion.div
          animate={{ scale: [1, 1.18, 1] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="text-5xl sm:text-6xl"
        >
          🥰
        </motion.div>

        <h2
          className="mt-3 text-3xl sm:text-4xl font-bold leading-tight"
          style={{ fontFamily: FREDOKA, color: INK }}
        >
          {name ? `Thank you, ${name}` : 'You forgave me'} 💗
        </h2>

        <p
          className="mt-3 leading-relaxed"
          style={{ color: 'rgba(58,34,51,.78)', fontSize: 'clamp(1rem, 2.3vw, 1.15rem)' }}
        >
          {data.yesMessage}
        </p>

        {data.datePlan?.trim() && (
          <div
            className="mt-5 text-left rounded-2xl px-4 py-3.5 flex gap-3 items-start"
            style={{ background: '#fff0f4', border: '1px solid #ffd6e2' }}
          >
            <CalendarHeart size={20} className="shrink-0 mt-0.5" style={{ color: ROSE }} />

            <div>
              <div
                className="text-[11px] font-bold tracking-widest"
                style={{ color: ROSE }}
              >
                OUR FIRST DATE AFTER THIS
              </div>

              <div
                className="mt-0.5 text-[15px] leading-snug"
                style={{ fontFamily: FREDOKA, color: INK }}
              >
                {data.datePlan}
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 text-lg" style={{ fontFamily: FREDOKA, color: ROSE }}>
          — {data.senderName || 'me'}, forever yours
        </div>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={onClose}
          className="mt-5 inline-flex items-center gap-2 text-white font-semibold"
          style={{
            background: GRADIENT,
            borderRadius: 9999,
            padding: '12px 26px',
            boxShadow: '0 14px 34px -12px rgba(230,64,114,.6)',
          }}
        >
          <Heart size={16} fill="#fff" /> Can't wait 💗
        </motion.button>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
