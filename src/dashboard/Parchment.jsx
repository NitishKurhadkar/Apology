
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { FREDOKA } from '../data'

export const THUMBPRINT = {
  borderRadius: '46% 46% 48% 48%',
  background: 'repeating-radial-gradient(circle at 50% 45%, #b83a5e 0 1.1px, transparent 1.1px 3px)',
  opacity: 0.6,
  margin: '0 auto',
}

export const SEAL = {
  width: 92,
  height: 92,
  borderRadius: '50%',
  display: 'grid',
  placeItems: 'center',
  textAlign: 'center',
  color: '#fff',
  background: 'radial-gradient(circle at 35% 30%, #ff7aa8, #c11e46)',
  border: '3px dashed rgba(255,255,255,.6)',
}

export const SECONDARY_BTN = {
  background: '#fff',
  color: '#b04a5e',
  border: '1.5px solid #d99',
  borderRadius: 9999,
  padding: '12px 20px',
  fontFamily: FREDOKA,
}

export const PRIMARY_BTN = {
  background: 'linear-gradient(135deg,#ff7aa8,#e64072)',
  borderRadius: 9999,
  padding: '12px 20px',
  fontFamily: FREDOKA,
  boxShadow: '0 12px 30px -12px rgba(230,64,114,.6)',
}

export const OVERLAY = {
  top: 58,
  bottom: 12,
  left: 0,
  right: 0,
  background: 'rgba(70,16,32,.62)',
  zIndex: 60,
}

// Cream "stamp paper" card shared by the certificate and the deed.
export function Parchment({
  paperRef,
  exporting,
  onClose,
  initial,
  exit,
  className,
  children,
}) {
  return (
    <motion.div
      ref={paperRef}
      onClick={(e) => e.stopPropagation()}
      initial={initial}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      exit={exit}
      transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      className={className}
      style={{
        maxHeight: exporting ? 'none' : '100%',
        overflowY: exporting ? 'visible' : 'auto',
        background: '#fbf7ec',
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(120,80,40,0.035) 0 1px, transparent 1px 26px)',
        borderRadius: 10,
        boxShadow: '0 30px 70px -20px rgba(60,20,30,.6)',
        padding: 0,
        fontFamily: '"Georgia", "Times New Roman", serif',
        color: '#4a2b1c',
      }}
    >
      {exporting && (
        <div style={{ position: 'sticky', top: 0, height: 0, zIndex: 20 }}>
          <button
            onClick={onClose}
            className="absolute w-8 h-8 rounded-full grid place-items-center"
            style={{
              top: 12,
              right: 12,
              color: '#9c7b4a',
              background: 'rgba(156,123,74,.16)',
              backdropFilter: 'blur(4px)',
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div
        style={{
          position: 'relative',
          margin: 8,
          border: '2px solid #9c7b4a',
          borderRadius: 6,
        }}
      >
        <div
          style={{
            position: 'relative',
            margin: 5,
            border: '1px solid #b89a63',
            borderRadius: 4,
            overflow: 'hidden',
          }}
        >
          <div
            aria-hidden
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              pointerEvents: 'none',
              fontSize: 220,
              opacity: 0.05,
            }}
          >
            ♥
          </div>

          <div className="relative px-5 sm:px-8 py-7">
            {children}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function StampHeader({ footer }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <div
          style={{
            fontSize: 10,
            letterSpacing: 2,
            color: '#8a6b3f',
            fontWeight: 700,
          }}
        >
          GOVERNMENT OF LOVE
        </div>

        <div
          style={{
            fontSize: 10,
            letterSpacing: 1,
            color: '#8a6b3f',
          }}
        >
          NON-JUDICIAL LOVE STAMP
        </div>
      </div>

      <div
        style={{
          border: '1.5px solid #b04a5e',
          borderRadius: 4,
          padding: '4px 8px',
          textAlign: 'center',
          color: '#b04a5e',
          transform: 'rotate(3deg)',
          background: 'rgba(176,74,94,.05)',
        }}
      >
        <div style={{ fontSize: 8, letterSpacing: 1 }}>
          LOVE STAMP
        </div>

        <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.1 }}>
          ₹100
        </div>

        <div style={{ fontSize: 7 }}>
          {footer}
        </div>
      </div>
    </div>
  )
}

export function DocTitle({ title, subtitle }) {
  return (
    <div className="text-center mt-4">
      <div
        style={{
          fontFamily: FREDOKA,
          fontSize: 'clamp(22px,5vw,30px)',
          fontWeight: 700,
          color: '#5a2f1e',
        }}
      >
        {title}
      </div>

      <div
        style={{
          fontSize: 12,
          fontStyle: 'italic',
          color: '#8a6b3f',
        }}
      >
        {subtitle}
      </div>

      <div
        style={{
          height: 2,
          width: 120,
          background: 'linear-gradient(90deg,transparent,#b89a63,transparent)',
          margin: '10px auto 0',
        }}
      />
    </div>
  )
}

export function newRef() {
  return 'IN-' + Math.random().toString(36).slice(2, 8).toUpperCase()
}
