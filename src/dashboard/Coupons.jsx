
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Scissors } from 'lucide-react'
import { CHIP, FREDOKA, INK, ROSE, TALL_CARD } from '../data'

const TINTS = ['#ffe4ec', '#fff1d6', '#e6f7ee', '#ece9ff']

function Coupon({ coupon, index, redeemed, onRedeem }) {
  const tint = TINTS[index % TINTS.length]

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ delay: 0.08 * index, duration: 0.45 }}
      className="relative flex items-stretch"
      style={{ filter: 'drop-shadow(0 10px 18px rgba(230,64,114,.18))' }}
    >
      <div
        className="flex-1 flex items-center gap-3 p-4 relative overflow-hidden"
        style={{ background: tint, borderRadius: '16px 0 0 16px' }}
      >
        <span className="text-3xl shrink-0">{coupon.emoji}</span>

        <div className="min-w-0">
          <div
            className="text-[10px] font-bold tracking-widest"
            style={{ color: ROSE }}
          >
            LOVE COUPON
          </div>

          <div
            className="text-base sm:text-lg font-semibold leading-tight"
            style={{ fontFamily: FREDOKA, color: INK }}
          >
            {coupon.title}
          </div>

          <div
            className="text-xs sm:text-[13px] mt-0.5 leading-snug"
            style={{ color: 'rgba(58,34,51,.65)' }}
          >
            {coupon.detail}
          </div>
        </div>

        {redeemed && (
          <motion.div
            initial={{ scale: 2, opacity: 0, rotate: -25 }}
            animate={{ scale: 1, opacity: 1, rotate: -12 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            className="absolute right-3 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md text-[11px] font-extrabold tracking-wider"
            style={{
              border: `2px solid ${ROSE}`,
              color: ROSE,
              background: 'rgba(255,255,255,.75)'
            }}
          >
            REDEEMED 💗
          </motion.div>
        )}
      </div>

      <div
        style={{
          width: 0,
          borderLeft: '2px dashed rgba(230,64,114,.35)',
          background: tint
        }}
      />

      <motion.button
        type="button"
        onClick={onRedeem}
        disabled={redeemed}
        animate={
          redeemed
            ? { x: 24, y: 40, rotate: 28, opacity: 0 }
            : { x: 0, y: 0, rotate: 0, opacity: 1 }
        }
        transition={{ duration: 0.7, ease: [0.4, 0, 0.6, 1] }}
        className="w-[74px] sm:w-[86px] shrink-0 flex flex-col items-center justify-center gap-1 text-xs font-semibold"
        style={{
          background: tint,
          borderRadius: '0 16px 16px 0',
          color: ROSE,
          transformOrigin: 'top left'
        }}
      >
        <Scissors size={16} />
        Redeem
      </motion.button>
    </motion.div>
  )
}

export default function Coupons({ data, setMood, anger, toast }) {
  const items = data.coupons.filter((c) => c.title.trim())
  const [redeemed, setRedeemed] = useState(() => items.map(() => false))
  const angerRef = useRef(anger)
  angerRef.current = anger

  const redeem = (i) => {
    setRedeemed((r) => items.map((_, j) => (j === i ? true : !!r[j])))
    setMood(angerRef.current - 5)
    toast(`${items[i].title} redeemed - I'll make it happen 💗, "🧸"`)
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
              Love Coupons 💌
            </h2>

            <p
              className="text-sm sm:text-base mt-1.5"
              style={{ color: 'rgba(58,34,51,.6)' }}
            >
              No expiry date. Tear one off whenever you want - I'm bound to honour it.
            </p>
          </div>

          <span
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold"
            style={CHIP}
          >
            {redeemed.filter(Boolean).length}/{items.length} redeemed
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {items.map((c, i) => (
            <Coupon
              key={i}
              coupon={c}
              index={i}
              redeemed={!!redeemed[i]}
              onRedeem={() => redeem(i)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
