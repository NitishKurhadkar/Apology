
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { CHIP, FREDOKA, INK, ROSE, TALL_CARD } from '../data'

const ENVELOPE = `linear-gradient(160deg,#ffd6e2,#ffb3c8)`

function Envelope({ item, index, read, onOpen }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ delay: 0.08 * index, duration: 0.45 }}
      whileHover={{ y: -4, rotate: index % 2 ? 1.5 : -1.5 }}
      className="relative w-full text-center"
      style={{ aspectRatio: '4 / 3' }}
    >
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          borderRadius: 14,
          background: ENVELOPE,
          boxShadow: '0 14px 28px -16px rgba(230,64,114,.6)'
        }}
      >
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: '58%',
            background: 'linear-gradient(180deg,#ffc2d3,#ffa6bf)',
            clipPath: 'polygon(0 0,100% 0,50% 100%)'
          }}
        />

        <div
          className="absolute inset-x-0 bottom-0"
          style={{
            height: '62%',
            background: 'linear-gradient(0deg,#ffcb d9,#ffd9e4)',
            clipPath: 'polygon(0 100%,50% 18%,100% 100%)'
          }}
        />

        <span
          className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 grid place-items-center w-9 h-9 rounded-full text-lg"
          style={{
            background: read ? '#fff' : ROSE,
            boxShadow: '0 4px 10px rgba(193,30,70,.35)'
          }}
        >
          {read ? '💌' : item.emoji}
        </span>

        <div className="absolute inset-x-2 bottom-2.5 sm:bottom-3">
          <div
            className="text-[10px] font-bold tracking-widest"
            style={{ color: 'rgba(122,26,58,.6)' }}
          >
            OPEN WHEN
          </div>

          <div
            className="text-sm sm:text-base font-semibold leading-tight"
            style={{ fontFamily: FREDOKA, color: INK }}
          >
            {item.label}
          </div>
        </div>
      </div>
    </motion.button>
  )
}

function Letter({ item, onClose }) {
  return (
    <motion.div
      className="fixed inset-0 grid place-items-center p-5"
      style={{
        background: 'rgba(70,16,32,.55)',
        zIndex: 130,
        backdropFilter: 'blur(3px)',
        fontFamily: "var(--font-inter), 'Inter', system-ui, sans-serif"
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 60, scale: 0.9, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
        className="relative w-full max-w-md"
        style={{ perspective: 900 }}
      >
        <motion.div
          initial={{ rotateX: 0 }}
          animate={{ rotateX: 180 }}
          transition={{ delay: 0.25, duration: 0.6, ease: 'easeInOut' }}
          className="absolute inset-x-0 -top-px mx-auto"
          style={{
            height: 70,
            background: 'linear-gradient(180deg,#ffc2d3,#ffa6bf)',
            clipPath: 'polygon(0 0,100% 0,50% 100%)',
            transformOrigin: 'top',
            zIndex: 0
          }}
        />

        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, type: 'spring', stiffness: 180, damping: 18 }}
          className="relative px-6 py-7 sm:px-8 sm:py-8 text-center"
          style={{
            zIndex: 1,
            borderRadius: 18,
            background: '#fffaf6',
            backgroundImage: 'repeating-linear-gradient(0deg, rgba(230,64,114,.07) 0 1px, transparent 1px 26px)',
            boxShadow: '0 30px 70px -20px rgba(60,20,30,.6)'
          }}
        >
          <button
            onClick={onClose}
            aria-label="Close letter"
            className="absolute w-8 h-8 rounded-full grid place-items-center"
            style={{
              top: 10,
              right: 10,
              color: ROSE,
              background: 'rgba(230,64,114,.1)'
            }}
          >
            <X size={16} />
          </button>

          <div className="text-4xl">{item.emoji}</div>

          <div
            className="mt-2 text-xs font-bold tracking-widest"
            style={{ color: ROSE }}
          >
            OPEN WHEN {item.label.toUpperCase()}
          </div>

          <p
            className="mt-3 leading-relaxed whitespace-pre-line"
            style={{
              fontFamily: FREDOKA,
              color: INK,
              fontSize: 'clamp(1rem, 2.4vw, 1.2rem)'
            }}
          >
            {item.message}
          </p>

          <div
            className="mt-4 text-sm"
            style={{ color: ROSE, fontFamily: FREDOKA }}
          >
            - always yours 💗
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export default function OpenWhen({ data }) {
  const items = data.openWhen.filter((o) => o.label.trim() || o.message.trim())
  const [openIdx, setOpenIdx] = useState(null)
  const [read, setRead] = useState(() => new Set())

  const open = (i) => {
    setOpenIdx(i)
    setRead((r) => new Set(r).add(i))
  }

  return (
    <section className="px-5 py-8 sm:p-12" style={TALL_CARD}>
      <span
        aria-hidden
        className="absolute select-none"
        style={{ top: 20, right: 24, fontSize: 24, opacity: 0.4 }}
      >
        💌
      </span>

      <div className="w-full max-w-2xl mx-auto">
        <div className="flex items-start justify-between gap-3 flex-wrap mb-6">
          <div>
            <h2
              className="text-2xl sm:text-4xl font-bold leading-tight"
              style={{ fontFamily: FREDOKA, color: INK }}
            >
              Open when... 💌
            </h2>

            <p
              className="text-sm sm:text-base mt-1.5"
              style={{ color: 'rgba(58,34,51,.6)' }}
            >
              Little letters for the moments I can't be right there.
              Keep them for later - or peek now.
            </p>
          </div>

          <span
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold"
            style={CHIP}
          >
            {read.size}/{items.length} opened
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {items.map((item, i) => (
            <Envelope
              key={i}
              item={item}
              index={i}
              read={read.has(i)}
              onOpen={() => open(i)}
            />
          ))}
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {openIdx !== null && items[openIdx] && (
            <Letter
              item={items[openIdx]}
              onClose={() => setOpenIdx(null)}
            />
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  )
}
