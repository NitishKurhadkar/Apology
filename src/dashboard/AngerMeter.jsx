
import { Flame, Heart } from 'lucide-react'
import { CARD, CHIP, FREDOKA, PINK } from '../data'

const FADE = { transition: 'opacity .3s' }
const MORPH = { transition: 'd .3s' }

// The little bear whose expression follows the anger level.
function MoodFace({ anger }) {
  let mouth, browL, browR, tears, blush

  if (anger > 70) {
    mouth = 'M85 155 q15 12 30 0'
    tears = 1
    blush = 0
    browL = 'M75 100 q0 -10 10 -10 q10 0 10 10'
    browR = 'M105 100 q0 -10 10 -10 q10 0 10 10'
  } else if (anger > 40) {
    mouth = 'M85 152 L115 152'
    tears = 0
    blush = 0
    browL = 'M75 98 q10 -6 20 0'
    browR = 'M105 98 q10 -6 20 0'
  } else if (anger > 15) {
    mouth = 'M85 148 q15 8 30 0'
    tears = 0
    blush = 0.7
    browL = 'M75 98 q10 -6 20 0'
    browR = 'M105 98 q10 -6 20 0'
  } else {
    mouth = 'M80 145 q20 22 40 0'
    tears = 0
    blush = 0.9
    browL = 'M75 100 q10 -14 20 0'
    browR = 'M105 100 q10 -14 20 0'
  }

  const line = {
    stroke: '#2b1b24',
    strokeWidth: '4',
    fill: 'none',
    strokeLinecap: 'round',
    style: MORPH
  }

  return (
    <svg viewBox="0 0 200 200" className="w-32 h-32 sm:w-44 sm:h-44">
      <circle cx="55" cy="55" r="22" fill="#b57a5e" />
      <circle cx="55" cy="55" r="12" fill="#e6b393" />
      <circle cx="145" cy="55" r="22" fill="#b57a5e" />
      <circle cx="145" cy="55" r="12" fill="#e6b393" />
      <ellipse cx="100" cy="110" rx="70" ry="65" fill="#c98d6e" />
      <ellipse cx="100" cy="125" rx="42" ry="35" fill="#f2d3b8" />
      <circle cx="60" cy="130" r="9" fill="#ff7aa8" opacity={blush} style={FADE} />
      <circle cx="140" cy="130" r="9" fill="#ff7aa8" opacity={blush} style={FADE} />
      <path d={browL} {...line} />
      <path d={browR} {...line} />
      <g opacity={tears} style={FADE}>
        <path d="M82 108 q-4 12 0 20 q4 -8 0 -20z" fill="#5ac8fa" />
        <path d="M118 108 q-4 12 0 20 q4 -8 0 -20z" fill="#5ac8fa" />
      </g>
      <ellipse cx="100" cy="128" rx="6" ry="4" fill="#2b1b24" />
      <path d={mouth} {...line} />
    </svg>
  )
}

export default function AngerMeter({ anger, setMood, hint }) {
  return (
    <section className="p-7 sm:p-10 lg:p-14 relative overflow-hidden" style={CARD}>
      <span aria-hidden className="absolute text-2xl select-none" style={{ top: 16, right: 22, opacity: 0.5 }}>
        🌸
      </span>

      <span aria-hidden className="absolute text-xl select-none" style={{ bottom: 18, left: 22, opacity: 0.4 }}>
        💗
      </span>

      <div className="flex flex-col sm:flex-row items-center gap-7 lg:gap-10">
        <div
          className="w-44 h-44 sm:w-52 sm:h-52 lg:w-64 lg:h-64 rounded-full grid place-items-center shrink-0"
          style={{
            background: 'linear-gradient(135deg,#fce7f3,#fecdd3)',
            boxShadow: 'inset 0 4px 12px rgba(0,0,0,.06), 0 18px 40px -18px rgba(230,64,114,.5)',
          }}
        >
          <div style={{ transform: 'scale(1.15)' }}>
            <MoodFace anger={anger} />
          </div>
        </div>

        <div className="flex-1 w-full">
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <div className="text-2xl lg:text-3xl font-semibold flex items-center gap-2" style={{ fontFamily: FREDOKA }}>
              Anger-o-Meter <Heart size={18} fill={PINK} color={PINK} />
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold" style={CHIP}>
              <Flame size={14} /> {hint.chip}
            </div>
          </div>

          <div
            className="mb-3.5"
            style={{
              height: 26,
              borderRadius: 9999,
              background: '#ffe4ea',
              overflow: 'hidden',
              boxShadow: 'inset 0 2px 5px rgba(230,64,114,.12)',
            }}
          >
            <div
              style={{
                height: '100%',
                width: '100%',
                background: 'linear-gradient(90deg,#8ee6a8,#ffe082,#ff5f8a,#e64072)',
                clipPath: `inset(0 0 0 ${100 - anger}%)`,
                transition: 'clip-path .3s ease',
              }}
            />
          </div>

          <input
            className="apo-mood"
            type="range"
            min={0}
            max={100}
            value={anger}
            onChange={(e) => setMood(+e.target.value)}
          />

          <div
            className="flex justify-between text-xs sm:text-sm mt-2.5 font-medium"
            style={{ color: 'rgba(58,34,51,.6)' }}
          >
            <span>💚 Perfect love</span>
            <span>💥 Fuming</span>
          </div>

          <p
            className="mt-5 italic text-base lg:text-lg leading-relaxed"
            style={{ color: 'rgba(58,34,51,.72)' }}
          >
            {hint.txt}
          </p>
        </div>
      </div>
    </section>
  )
}
