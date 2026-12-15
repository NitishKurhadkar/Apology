
import { motion } from 'framer-motion'
import { Smile, Sprout, Star } from 'lucide-react'
import { FREDOKA, INK, INTER, ROSE, TALL_CARD } from '../data'

const BADGES = [
  'linear-gradient(135deg,#f99a8d,#f4315e)',
  'linear-gradient(135deg,#fde047,#fb923c)',
  'linear-gradient(135deg,#6ee7b7,#14b8a6)',
  'linear-gradient(135deg,#a5b4fc,#818cf8)',
]

const LINE_CSS = `
.apo-tl-line{left:20.5px;top:48px!important;bottom:-24px!important}
@media (min-width:640px){.apo-tl-line{left:26.5px;top:62px!important;bottom:-36px!important}}
`

function fallbackIcon(i) {
  if (i === 0) return <Star size={20} />
  if (i === 1) return <Smile size={20} />
  return <Sprout size={20} />
}

export default function Timeline({ data }) {
  const items = data.timeline

  return (
    <section
      className="px-5 py-8 sm:p-12"
      style={{ ...TALL_CARD, overflow: 'visible' }}
    >
      <span
        aria-hidden
        className="absolute select-none"
        style={{ top: 22, right: 24, fontSize: 26, opacity: 0.4 }}
      >
        🌸
      </span>

      <span
        aria-hidden
        className="absolute select-none"
        style={{ bottom: 24, right: 44, fontSize: 18, opacity: 0.3 }}
      >
        ✨
      </span>

      <div className="w-full max-w-2xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: -12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.5 }}
          className="text-2xl sm:text-4xl font-bold mb-6 sm:mb-10"
          style={{ fontFamily: FREDOKA, color: INK }}
        >
          Memory Lane 🌸
          {items.length > 4 && (
            <span
              className="block text-xs sm:text-sm font-semibold mt-1.5"
              style={{
                fontFamily: INTER,
                color: ROSE,
                opacity: 0.75
              }}
            >
              {items.length} little moments of us
            </span>
          )}
        </motion.h2>

        <div className="space-y-6 sm:space-y-10">
          {items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{
                once: true,
                amount: 'some',
                margin: '0px 0px -8% 0px'
              }}
              transition={{
                duration: 0.45,
                ease: [0.22, 1, 0.36, 1]
              }}
              className="relative flex gap-3.5 sm:gap-5 items-start"
            >
              {i < items.length - 1 && (
                <span
                  aria-hidden
                  className="apo-tl-line"
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    width: 3,
                    background: 'linear-gradient(#ffb3c8,#ffd6d6)',
                    borderRadius: 2,
                  }}
                />
              )}

              <motion.div
                whileHover={{ scale: 1.08, rotate: -4 }}
                className="w-11 h-11 sm:w-14 sm:h-14 rounded-full text-white grid place-items-center shrink-0 text-xl sm:text-2xl relative"
                style={{
                  background: BADGES[i % BADGES.length],
                  boxShadow: '0 10px 22px -8px rgba(230,64,114,.45)',
                  zIndex: i
                }}
              >
                {item.icon || fallbackIcon(i)}
              </motion.div>

              <div className="pt-0.5 sm:pt-1 min-w-0 flex-1">
                <div
                  className="text-base sm:text-xl font-semibold"
                  style={{
                    fontFamily: FREDOKA,
                    color: INK,
                    overflowWrap: 'anywhere'
                  }}
                >
                  {item.title}
                </div>

                <p
                  className="text-[13.5px] leading-relaxed sm:text-base mt-1"
                  style={{
                    color: 'rgba(58,34,51,.72)',
                    overflowWrap: 'anywhere',
                    whiteSpace: 'pre-line'
                  }}
                >
                  {item.text}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <style>{LINE_CSS}</style>
    </section>
  )
}
