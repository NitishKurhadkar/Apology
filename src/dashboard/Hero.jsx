import { Heart, Sparkles } from 'lucide-react'
import { CHIP, FREDOKA, GRADIENT, ROSE } from '../data'
import TogetherCounter from './TogetherCounter'

export default function Hero({ data, onBegin }) {
  return (
    <section className="mx-auto px-4 sm:px-6 relative text-center" style={{ zIndex: 10 }}>
      {data.senderPhoto ? (
        <img
          src={data.senderPhoto}
          alt={data.senderName}
          className="w-24 h-24 rounded-full object-cover mx-auto mb-4 shadow-lg"
          style={{ border: '3px solid #fff' }}
        />
      ) : null}

      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-semibold text-sm" style={CHIP}>
        <Sparkles size={14} /> a tiny apology dashboard
      </span>

      <h1 className="text-4xl sm:text-6xl font-bold mt-4 leading-tight" style={{ fontFamily: FREDOKA }}>
        {data.headline || "I'm really, really sorry 🥺"}
      </h1>

      <p className="max-w-xl mx-auto mt-3 text-base sm:text-lg" style={{ color: 'rgba(58,34,51,.7)' }}>
        {data.subMessage}
      </p>

      {data.recipientName ? (
        <p className="mt-2 font-semibold" style={{ color: ROSE, fontFamily: FREDOKA }}>
          For {data.recipientName} 💗
        </p>
      ) : null}

      <div>
        <TogetherCounter anniversary={data.anniversary} />
      </div>

      {onBegin ? (
        <button
          onClick={onBegin}
          className="mt-7 inline-flex items-center gap-2 text-white font-semibold transition-transform hover:scale-105"
          style={{
            background: GRADIENT,
            borderRadius: 9999,
            padding: '14px 30px',
            boxShadow: '0 14px 34px -12px rgba(230,64,114,.6)',
          }}
        >
          <Heart size={17} fill="#fff" /> Take my hand, let's begin
        </button>
      ) : null}
    </section>
  )
}