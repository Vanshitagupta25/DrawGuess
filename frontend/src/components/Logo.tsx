import { Pencil, Underline } from './Doodles'

const LETTERS = 'DrawGuess'.split('')
const COLORS = ['#ffd23f', '#ff6b6b', '#ffffff', '#ffd23f', '#ff6b6b', '#ffffff', '#ffd23f', '#ff6b6b', '#ffffff']
const TILT = [-4, 3, -2, 4, -3, 2, -4, 3, -2]

export default function Logo({ size = 76 }: { size?: number }) {
  return (
    <div className="relative inline-flex flex-col items-center">
      <h1 className="flex font-hand leading-none" style={{ fontSize: size }} aria-label="DrawGuess">
        {LETTERS.map((ch, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="inline-block"
            style={{
              color: COLORS[i],
              transform: `rotate(${TILT[i]}deg) translateY(${i % 2 ? 4 : -3}px)`,
              WebkitTextStroke: '3px #2e1065',
              paintOrder: 'stroke fill',
              textShadow: '3px 4px 0 #2e1065',
            }}
          >
            {ch}
          </span>
        ))}
      </h1>
      <Underline className="-mt-1" width={Math.round(size * 3)} />
      <Pencil className="absolute -right-3 -top-9 rotate-[35deg] drop-shadow-md" size={size * 0.75} />
    </div>
  )
}
