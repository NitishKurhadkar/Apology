
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Download, HandHeart } from 'lucide-react'
import { FREDOKA } from '../data'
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
import ThumbScanner from './ThumbsScanner'

const nextFrame = () =>
  new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null))))

const THUMB = { ...THUMBPRINT, width: 48, height: 60 }

export default function Deed({
  data,
  mode,
  onClose,
  onSigned,
  toast,
  acceptedPromises
}) {
  const sender = data.senderName || 'The Apologiser'
  const recipient = data.recipientName || 'Bhuvi'

  const promises =
    acceptedPromises && acceptedPromises.length
      ? acceptedPromises
      : data.briberyItems.map((b) => `${b.icon} ${b.label}`)

  const [signed, setSigned] = useState(false)
  const [refNo] = useState(newRef())
  const [busy, setBusy] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [scanning, setScanning] = useState(false)
  const paperRef = useRef(null)

  const sign = () => {
    if (mode === 'preview') {
      setSigned(true)
      onSigned()
      toast('Preview — publish to make it real 💌', '💌')
      return
    }
    toast('Please publish first ⚠️', '⚠️')
  }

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

  return (
    <div
      className="fixed flex items-center justify-center p-3 sm:p-5"
      style={OVERLAY}
      onClick={onClose}
    >
      <Parchment
        paperRef={paperRef}
        exporting={exporting}
        onClose={onClose}
        initial={{ scale: 0.85, rotate: -2, opacity: 0 }}
        className="relative w-full max-w-lg text-left"
      >
        <StampHeader footer="RECONCILIATION • ∞" />

        <DocTitle
          title="Deed of Reconciliation"
          subtitle="forgiveness, granted on loving conditions"
        />

        <p className="mt-5 text-sm sm:text-[15px]">
          <b style={{ color: '#b04a5e' }}>{recipient}</b>
          (<i>“the Forgiver”</i>) hereby grants heartfelt forgiveness to
          <b style={{ color: '#b04a5e' }}> {sender} </b>
          (<i>“the Apologiser”</i>), <b>strictly on the loving condition</b>
          that the Apologiser faithfully fulfils each promise set out below:
        </p>

        {promises.length > 0 && (
          <ol className="mt-3 space-y-2 sm:space-y-3 text-sm sm:text-[15px]">
            {promises.map((p, i) => (
              <li key={i} className="flex gap-2">
                <span style={{ fontWeight: 700, color: '#b04a5e' }}>
                  {i + 1}.
                </span>
                <span>
                  <b>{p}.</b>
                </span>
              </li>
            ))}
          </ol>
        )}

        <p
          className="mt-4 text-xs sm:text-sm"
          style={{ color: '#7a5a3a' }}
        >
          Upon these conditions the said misunderstanding stands forgiven;
          all grudges are released, effective immediately. Any breach is
          remediable by extra cuddles. Valid for eternity ∞. Ref No. {refNo}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-2 items-end">
          <div className="text-center">
            <div style={THUMB} />
            <div
              style={{
                borderTop: '1px solid #9c7b4a',
                marginTop: 6,
                paddingTop: 3,
                fontSize: 12,
                fontWeight: 700
              }}
            >
              {sender}
            </div>
            <div style={{ fontSize: 8.5, color: '#8a6b3f' }}>
              Apologiser · seeks forgiveness
            </div>
          </div>

          <div className="grid place-items-center">
            {signed ? (
              <motion.div
                initial={{ scale: 2.2, opacity: 0, rotate: -30 }}
                animate={{ scale: 1, opacity: 1, rotate: -12 }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 12
                }}
                style={{
                  ...SEAL,
                  boxShadow: '0 6px 16px -4px rgba(193,30,70,.6)'
                }}
              >
                <div>
                  <div style={{ fontSize: 20, lineHeight: 1 }}>💗</div>
                  <div
                    style={{
                      fontSize: 7.5,
                      fontWeight: 800,
                      letterSpacing: 1,
                      marginTop: 2
                    }}
                  >
                    FORGIVEN
                    <br />
                    WITH LOVE • ∞
                  </div>
                </div>
              </motion.div>
            ) : (
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: '50%',
                  border: '2px dashed #d9b3c0',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#c99',
                  fontSize: 26
                }}
              >
                💗
              </div>
            )}
          </div>

          <div className="text-center">
            <div style={THUMB} />
            <div
              style={{
                borderTop: '1px solid #9c7b4a',
                marginTop: 6,
                paddingTop: 3,
                fontSize: 12,
                fontWeight: 700
              }}
            >
              {recipient}
            </div>
            <div style={{ fontSize: 8.5, color: '#8a6b3f' }}>
              Forgiver · grants forgiveness
            </div>
          </div>
        </div>

        {signed ? (
            <>
              <p
                className="mt-4 text-center text-xs"
                style={{ color: '#8a6b3f' }}
              >
                {mode === 'preview'
                  ? 'Preview — publish to send this for real.'
                  : `A signed copy is on its way to ${sender}'s inbox 💌`}
              </p>

              <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={download}
                  disabled={busy}
                  className="flex-1 inline-flex items-center justify-center gap-2 font-semibold disabled:opacity-60"
                  style={SECONDARY_BTN}
                >
                  <Download size={16} />
                  {busy ? 'Preparing...' : 'Download PDF'}
                </button>

                <button
                  onClick={onClose}
                  className="flex-1 inline-flex items-center justify-center gap-2 text-white font-semibold"
                  style={PRIMARY_BTN}
                >
                  <Check size={16} /> Aww, thank you
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={() => setScanning(true)}
              className="w-full mt-6 inline-flex items-center justify-center gap-2 text-white font-semibold disabled:opacity-60"
              style={{
                background: 'linear-gradient(135deg,#ff7aa8,#e64072)',
                borderRadius: 9999,
                padding: '14px 28px',
                fontFamily: FREDOKA,
                boxShadow: '0 12px 30px -10px rgba(230,64,114,.6)'
              }}
            >
              <HandHeart size={16} /> Seal my forgiveness
            </button>
        )}
      </Parchment>

      {scanning && !signed && (
        <ThumbScanner
          onComplete={() => {
            setScanning(false)
            sign()
          }}
          onCancel={() => setScanning(false)}
        />
      )}
    </div>
  )
}
