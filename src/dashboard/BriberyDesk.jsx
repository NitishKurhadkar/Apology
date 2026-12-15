
import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Download, Lock } from 'lucide-react'
import { FREDOKA, INK, PINK, RISE, STAGGER, TALL_CARD } from '../data'
import {
  DocTitle,
  OVERLAY,
  Parchment,
  PRIMARY_BTN,
  SEAL,
  SECONDARY_BTN,
  StampHeader,
  THUMBPRINT,
  newRef
} from './Parchment'

const nextFrame = () =>
  new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))))

function Certificate({ data, promises, onClose }) {
  const sender = data.senderName || 'The Apologiser'
  const recipient = data.recipientName || 'Bhuvi'
  const refNo = useMemo(newRef, [])
  const [busy, setBusy] = useState(false)
  const [exporting, setExporting] = useState(false)
  const paperRef = useRef(null)

  const download = async () => {
    if (busy) return
    setBusy(true)
    setExporting(true)
    await nextFrame()
    try {
      if (paperRef.current) {
        const { downloadAgreementPdf } = await import('../lib/pdf')
        await downloadAgreementPdf(paperRef.current, refNo)
      }
    } catch {
      /* ignore export failures */
    } finally {
      setExporting(false)
      setBusy(false)
    }
  }

  const thumb = { ...THUMBPRINT, width: 46, height: 58 }

  return (
    <motion.div
      className="fixed flex items-center justify-center p-3 sm:p-5"
      style={OVERLAY}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <Parchment
        paperRef={paperRef}
        exporting={exporting}
        onClose={onClose}
        initial={{ scale: 0.82, rotate: -2, opacity: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-lg"
      >
        <StampHeader footer="AGREEMENT • ∞" />
        <DocTitle title="Certificate of Forgiveness" subtitle="A solemn, adorable pledge" />

        <p className="mt-5 text-sm sm:text-[15px] leading-relaxed">
          This agreement is executed with full sincerity between{' '}
          <b style={{ color: '#b04a5e' }}>{sender}</b> (hereinafter{' '}
          <i>"the Apologiser"</i>) and{' '}
          <b style={{ color: '#b04a5e' }}>{recipient}</b> (hereinafter{' '}
          <i>"the Beloved &amp; Honourable"</i>), who hereby lovingly binds the Apologiser to the following:
        </p>

        <ol className="mt-4 space-y-2.5">
          {promises.map((p, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + 0.08 * i }}
              className="flex gap-2 text-sm sm:text-[15px]"
            >
              <span style={{ fontWeight: 700, color: '#b04a5e' }}>
                {i + 1}.
              </span>
              <span>
                <b>WHEREAS</b> the Apologiser shall provide - {p}.
              </span>
            </motion.li>
          ))}
        </ol>

        <p className="mt-4 text-xs sm:text-sm" style={{ color: '#7a5a3a' }}>
          Executed on this fine day, valid for eternity ∞. Breach of clauses punishable by extra cuddles. Jurisdiction: matters of the heart. Ref No. {refNo}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 items-end">
          <div className="text-center">
            <div style={thumb} />
            <div style={{ borderTop: '1px solid #9c7b4a', marginTop: 6, paddingTop: 3, fontSize: 11 }}>
              {sender}
            </div>
            <div style={{ fontSize: 9, color: '#8a6b3f' }}>
              Apologiser (thumb)
            </div>
          </div>

          <div className="grid place-items-center">
            <motion.div
              initial={{ scale: 2.2, opacity: 0, rotate: -30 }}
              animate={{ scale: 1, opacity: 1, rotate: -12 }}
              transition={{ delay: 0.4, type: 'spring', stiffness: 260, damping: 12 }}
              style={{
                ...SEAL,
                boxShadow: '0 6px 16px -4px rgba(193,30,70,.6), inset 0 0 0 6px rgba(255,255,255,.12)',
              }}
            >
              <div>
                <div style={{ fontSize: 22, lineHeight: 1 }}>💗</div>
                <div style={{ fontSize: 8, fontWeight: 800, letterSpacing: 1, marginTop: 2 }}>
                  SEALED WITH
                  <br />
                  LOVE ∞
                </div>
              </div>
            </motion.div>
          </div>

          <div className="text-center">
            <div style={thumb} />
            <div style={{ borderTop: '1px solid #9c7b4a', marginTop: 6, paddingTop: 3, fontSize: 11 }}>
              {recipient}
            </div>
            <div style={{ fontSize: 9, color: '#8a6b3f' }}>
              Beloved (thumb)
            </div>
          </div>
        </div>

        {!exporting && (
          <div className="mt-7 flex flex-col sm:flex-row gap-2.5">
            <button
              onClick={download}
              disabled={busy}
              className="flex-1 inline-flex items-center justify-center gap-2 font-semibold disabled:opacity-60"
              style={SECONDARY_BTN}
            >
              <Download size={16} /> {busy ? 'Preparing...' : 'Download PDF'}
            </button>

            <button
              onClick={onClose}
              className="flex-1 inline-flex items-center justify-center gap-2 text-white font-semibold"
              style={PRIMARY_BTN}
            >
              <Check size={16} /> Accepted with all my heart
            </button>
          </div>
        )}
      </Parchment>
    </motion.div>
  )
}

export default function BriberyDesk({ data, setMood, anger, toast, onLock }) {
  const [checked, setChecked] = useState(() => data.briberyItems.map(() => false))
  const [locked, setLocked] = useState(null)
  const angerRef = useRef(anger)
  angerRef.current = anger

  const lock = () => {
    const chosen = data.briberyItems.filter((_, i) => checked[i])
    if (!chosen.length) {
      toast('Pick at least one, I insist! 🥺', '🧡')
      return
    }

    setMood(angerRef.current - 30)
    toast('Sealed & stamped - Legally binding in my heart 💌', '✅')
    const list = chosen.map((b) => `${b.icon} ${b.label}`)
    setLocked(list)
    onLock?.(list)
  }

  return (
    <section className="p-6 sm:p-10" style={TALL_CARD}>
      <span
        aria-hidden
        className="absolute select-none"
        style={{ top: 18, right: 24, fontSize: 24, opacity: 0.4 }}
      >
        🎁
      </span>

      <div className="w-full max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.5 }}
        >
          <div
            className="text-2xl sm:text-3xl font-bold"
            style={{ fontFamily: FREDOKA, color: INK }}
          >
            Sweet Bribery Desk 🎁
          </div>

          <div
            className="text-sm sm:text-base mt-1 mb-5"
            style={{ color: 'rgba(58,34,51,.6)' }}
          >
            Tick the promises - then make them official.
          </div>
        </motion.div>

        <motion.div
          variants={STAGGER}
          initial="hidden"
          whileInView="show"
          viewport={{ once: false, amount: 'some' }}
          className="space-y-2.5"
        >
          {data.briberyItems.map((item, i) => {
            const on = checked[i] ?? false
            return (
              <motion.label
                key={i}
                variants={RISE}
                className="flex items-center gap-3 p-3 sm:p-3.5 rounded-2xl cursor-pointer transition-colors"
                style={{
                  border: `1.5px solid ${on ? PINK : '#fce7f0'}`,
                  background: on ? '#fff0f4' : '#fff',
                }}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    setChecked((c) => c.map((v, j) => (j === i ? !v : v)))
                  }
                  className="w-5 h-5"
                  style={{ accentColor: PINK }}
                />

                <span className="text-xl">{item.icon}</span>
                <span className="flex-1 font-medium text-sm sm:text-base">
                  {item.label}
                </span>
              </motion.label>
            )
          })}
        </motion.div>

        <motion.button
          onClick={lock}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-5 inline-flex items-center justify-center gap-2 text-white font-semibold"
          style={{
            background: 'linear-gradient(135deg,#ff7aa8,#e64072)',
            borderRadius: 9999,
            padding: '14px 28px',
            boxShadow: '0 12px 30px -10px rgba(230,64,114,.6)',
          }}
        >
          <Lock size={16} /> Lock it in (-30% anger)
        </motion.button>
      </div>

      <AnimatePresence>
        {locked && (
          <Certificate
            data={data}
            promises={locked}
            onClose={() => setLocked(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
