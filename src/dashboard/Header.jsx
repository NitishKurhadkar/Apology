import { FREDOKA, INK } from '../data'

export default function Header() {
  return (
    <div className="pt-3.5 pb-2 flex flex-col items-center text-center leading-tight" style={{ zIndex: 10 }}>
      <div className="font-semibold text-base sm:text-lg" style={{ fontFamily: FREDOKA, color: INK }}>
        To My Love Bhuvi 💕
      </div>
      <div className="text-[10px] sm:text-[11px]" style={{ color: 'rgba(255,95,138,.85)' }}>
        an apology, wrapped in hearts
      </div>
    </div>
  )
}