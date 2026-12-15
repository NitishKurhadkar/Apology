
import { useEffect, useRef, useState } from 'react'
import { RotateCw, Trophy } from 'lucide-react'
import { CARD, CHIP, FREDOKA, ROSE, WHACK_EMOJIS, WHACK_FACES, WHACK_MESSAGES } from '../data'

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export default function WhackGame({ data, setMood, anger, toast }) {
  const target =
    data.relationship === 'boyfriend' ? 'Girlfriend' :
    data.relationship === 'partner' ? 'Sweetheart' : 'Boyfriend'

  const hasPhotos = data.whackFaces.length > 0
  const [holes, setHolesState] = useState(() =>
    Array.from({ length: 9 }, () => ({ up: false, face: 0 }))
  )
  const [hits, setHits] = useState(0)
  const [pops, setPops] = useState([])
  const holesRef = useRef(holes)
  const hitsRef = useRef(0)
  const over = useRef(false)
  const angerRef = useRef(anger)
  const popId = useRef(0)

  useEffect(() => {
    angerRef.current = anger
  }, [anger])

  const setHoles = (h) => {
    holesRef.current = h
    setHolesState(h)
  }

  useEffect(() => {
    const iv = setInterval(() => {
      if (over.current) return

      const cell = Math.floor(9 * Math.random())
      const face = Math.floor(
        Math.random() * (hasPhotos ? data.whackFaces.length : WHACK_FACES.length)
      )

      setHoles(
        holesRef.current.map((h, i) =>
          i === cell ? { up: true, face } : h
        )
      )

      setTimeout(() =>
        setHoles(
          holesRef.current.map((h, i) =>
            i === cell ? { ...h, up: false } : h
          )
        ), 900
      )
    }, 1100)

    return () => clearInterval(iv)
  }, [hasPhotos, data.whackFaces.length])

  const whack = (cell) => {
    if (over.current || !holesRef.current[cell]?.up) return

    setHoles(
      holesRef.current.map((h, i) =>
        i === cell ? { ...h, up: false } : h
      )
    )

    const id = ++popId.current
    setPops((p) => [...p, { id, cell }])
    setTimeout(() =>
      setPops((p) => p.filter((x) => x.id !== id)), 650
    )

    hitsRef.current += 1
    setHits(hitsRef.current)
    setMood(angerRef.current - 10)
    toast(pick(WHACK_MESSAGES), pick(WHACK_EMOJIS))

    if (hitsRef.current >= 10) {
      over.current = true
      toast("Okay okay - you win, I'm truly sorry. 💗", '🏆')
    }
  }

  return (
    <section className="p-6 sm:p-8 relative overflow-hidden" style={CARD}>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <div
            className="text-xl lg:text-2xl font-semibold"
            style={{ fontFamily: FREDOKA }}
          >
            Whack-a-{target} ✨
          </div>

          <div className="text-sm" style={{ color: 'rgba(58,34,51,.6)' }}>
            Every hit takes 10% off the anger meter - with a satisfying
            <b style={{ color: ROSE }}> dishoom!</b> 💥
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold"
            style={CHIP}
          >
            <Trophy size={13} /> Hits: {hits}/10
          </span>

          <button
            onClick={() => {
              hitsRef.current = 0
              setHits(0)
              over.current = false
              toast('Round two - let it all out on me. ✨', '💗')
            }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-transform hover:scale-105"
            style={CHIP}
          >
            <RotateCw size={13} /> Reset
          </button>
        </div>
      </div>

      <div
        className="grid grid-cols-3 gap-3 sm:gap-4 mx-auto"
        style={{ maxWidth: 380 }}
      >
        {holes.map((h, cell) => {
          const popped = pops.some((p) => p.cell === cell)

          return (
            <div
              key={cell}
              className="relative"
              style={{ aspectRatio: '1/1' }}
            >
              <div
                className="absolute inset-0"
                style={{
                  overflow: 'hidden',
                  borderRadius: 20,
                  background: '#fff5f8',
                  boxShadow: 'inset 0 1px 3px rgba(230,64,114,.08)',
                }}
              >
                <div
                  className="absolute inset-x-[7%] bottom-[2%]"
                  style={{
                    height: '80%',
                    borderRadius: '50%',
                    background: 'radial-gradient(ellipse at 50% 30%, #a85c78 0%, #6d3850 60%, #522639 100%)',
                    boxShadow: 'inset 0 10px 18px rgba(0,0,0,.3)',
                  }}
                />

                <button
                  onClick={() => whack(cell)}
                  aria-label="whack"
                  className="absolute left-0 right-0 flex items-end justify-center"
                  style={{
                    bottom: h.up ? '24%' : '-18%',
                    height: '72%',
                    transition: 'bottom .17s cubic-bezier(.2,1.5,.4,1)',
                    cursor: h.up ? 'pointer' : 'default',
                    zIndex: 1,
                  }}
                >
                  {hasPhotos ? (
                    <img
                      src={data.whackFaces[h.face]}
                      alt=""
                      className="rounded-full object-cover"
                      style={{
                        width: '62%',
                        aspectRatio: '1/1',
                        border: '3px solid #fff',
                        boxShadow: '0 5px 12px rgba(82,38,57,.35)',
                        pointerEvents: 'none',
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        fontSize: 'clamp(30px,9vw,50px)',
                        pointerEvents: 'none',
                        filter: 'drop-shadow(0 4px 6px rgba(82,38,57,.3))',
                      }}
                    >
                      {WHACK_FACES[h.face]}
                    </span>
                  )}
                </button>

                <div
                  className="absolute inset-x-0 bottom-0"
                  style={{
                    height: '40%',
                    borderRadius: '48% 48% 40% 40% / 78% 78% 22% 22%',
                    background: 'linear-gradient(180deg,#ffc7d8 0%,#ff9fb9 58%,#f987a6 100%)',
                    boxShadow: 'inset 0 3px 5px rgba(255,255,255,.6), 0 4px 10px -4px rgba(230,64,114,.5)',
                    zIndex: 2,
                  }}
                />

                <span
                  aria-hidden
                  style={{
                    position: 'absolute',
                    bottom: '5%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 3,
                    fontSize: 12,
                    opacity: 0.9,
                  }}
                >
                  🌸
                </span>

                {popped && (
                  <span
                    className="absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 font-bold whitespace-nowrap"
                    style={{
                      zIndex: 6,
                      fontFamily: FREDOKA,
                      color: '#e64072',
                      fontSize: 'clamp(15px,4.5vw,22px)',
                      textShadow: '0 2px 0 #fff, 0 0 10px rgba(255,255,255,.8)',
                      animation: 'apoPop .32s cubic-bezier(.2,1.6,.4,1)',
                      pointerEvents: 'none',
                    }}
                  >
                    💥 DISHOOM!
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
