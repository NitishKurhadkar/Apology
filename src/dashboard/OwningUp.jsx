
import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, HeartHandshake } from 'lucide-react'
import { CHIP, FREDOKA, INK, ROSE, TALL_CARD } from '../data'

export default function OwningUp({ data, setMood, anger, toast }) {
  const items = data.mistakes.filter((m) => m.wrong.trim() || m.promise.trim())
  const [shown, setShown] = useState(() => items.map(() => false))
  const [heard, setHeard] = useState(false)
  const angerRef = useRef(anger)
  angerRef.current = anger
  const count = shown.filter(Boolean).length
  const all = items.length > 0 && count === items.length

  const reveal = (i) => setShown((s) => items.map((_, j) => (j === i ? true : !!s[j])))

  return (
    <section className="px-5 py-8 sm:p-12" style={TALL_CARD}>
      <span aria-hidden className="absolute select-none" style={{ top: 20, right: 24, fontSize: 24, opacity: 0.4 }}>
        🔔
      </span>

      <div className="w-full max-w-2xl mx-auto">
        <div className="flex items-start justify-between gap-3 flex-wrap mb-6">
          <div>
            <h2 className="text-2xl sm:text-4xl font-bold leading-tight" style={{ fontFamily: FREDOKA, color: INK }}>
              What I did wrong 🔔
            </h2>
            <p className="text-sm sm:text-base mt-1.5" style={{ color: 'rgba(58,34,51,.6)' }}>
              No excuses. Just the truth — and what I'll do differently. Tap each one.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold" style={CHIP}>
            <HeartHandshake size={14} /> {count}/{items.length} promises
          </span>
        </div>

        <div className="space-y-3">
          {items.map((m, i) => (
            <motion.button
              key={i}
              type="button"
              onClick={() => reveal(i)}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ delay: 0.08 * i, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="w-full text-left rounded-2xl p-4 sm:p-5 transition-colors"
              style={{
                border: `1.5px solid ${shown[i] ? '#ffb3c8' : '#fce7f0'}`,
                background: shown[i] ? '#fff7f9' : '#fff',
                cursor: shown[i] ? 'default' : 'pointer',
              }}
            >
              <div className="flex items-start gap-3">
                <span
                  className="grid place-items-center shrink-0 w-7 h-7 rounded-full text-xs font-bold text-white"
                  style={{ background: 'linear-gradient(135deg,#ff7aa8,#e64072)' }}
                >
                  {i + 1}
                </span>

                <div className="flex-1 min-w-0">
                  <p
                    className="text-[15px] sm:text-base font-medium"
                    style={{
                      color: shown[i] ? 'rgba(58,34,51,.45)' : INK,
                      textDecoration: shown[i] ? 'line-through' : 'none',
                      textDecorationColor: 'rgba(230,64,114,.5)',
                      transition: 'color .4s',
                    }}
                  >
                    {m.wrong}
                  </p>

                  <AnimatePresence initial={false}>
                    {shown[i] ? (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold" style={{ color: ROSE }}>
                          <ArrowDown size={12} /> what I'll do instead
                        </div>
                        <p
                          className="mt-1 text-[15px] sm:text-base leading-relaxed"
                          style={{ fontFamily: FREDOKA, color: INK }}
                        >
                          {m.promise}
                        </p>
                      </motion.div>
                    ) : (
                      <span className="block mt-1.5 text-xs font-semibold" style={{ color: ROSE }}>
                        tap to see my promise →
                      </span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        <AnimatePresence>
          {all && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 flex flex-col items-center text-center"
            >
              <p className="text-sm sm:text-base italic" style={{ color: 'rgba(58,34,51,.7)' }}>
                Hold me to every single one of these.
              </p>

              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                disabled={heard}
                onClick={() => {
                  setHeard(true)
                  setMood(angerRef.current - 10)
                  toast('Thank you for hearing me out 🙏.', '💗')
                }}
                className="mt-3 inline-flex items-center gap-2 text-white font-semibold disabled:opacity-70"
                style={{
                  background: 'linear-gradient(135deg,#ff7aa8,#e64072)',
                  borderRadius: 9999,
                  padding: '12px 24px',
                  boxShadow: '0 12px 30px -12px rgba(230,64,114,.6)',
                }}
              >
                <HeartHandshake size={16} /> {heard ? 'Promises noted 💗' : 'I hear you'}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
