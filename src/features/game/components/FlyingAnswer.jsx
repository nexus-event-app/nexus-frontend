import { useLayoutEffect, useRef } from 'react'
import { LogoMark } from '@/shared/components/Logo'
import { cx } from '@/shared/utils/classNames'

const FLIGHT_TIME = 700
const MAX_SQUARE = 7.5 * 16

function inPixels(frame) {
  return Object.fromEntries(
    Object.entries(frame).map(([key, value]) => [
      key,
      typeof value === 'number' && key !== 'offset' ? `${value}px` : value,
    ]),
  )
}

function flightFrames(from, to) {
  const square = Math.min(from.height, MAX_SQUARE)
  return [
    { left: from.left, top: from.top, width: from.width, height: from.height, transform: 'perspective(40rem)' },
    {
      offset: 0.3,
      left: from.left + from.width / 2 - square / 2,
      top: from.top + from.height / 2 - square / 2,
      width: square,
      height: square,
      transform: 'perspective(40rem) rotateX(-18deg) rotateY(24deg) translateZ(3rem)',
    },
    {
      left: to.left,
      top: to.top,
      width: to.width,
      height: to.height,
      transform: 'perspective(40rem) rotateX(36deg) rotateY(0) translateZ(0)',
    },
  ].map(inPixels)
}

export default function FlyingAnswer({ flight, onLanded }) {
  const elementRef = useRef(null)

  useLayoutEffect(() => {
    const element = elementRef.current
    if (!element) return undefined
    const animation = element.animate(flightFrames(flight.from, flight.to), {
      duration: FLIGHT_TIME,
      easing: 'cubic-bezier(0.55, 0, 0.25, 1)',
      fill: 'forwards',
    })
    animation.onfinish = () => onLanded(flight.index)
    return () => {
      animation.onfinish = null
      animation.cancel()
    }
  }, [flight, onLanded])

  return (
    <span
      ref={elementRef}
      aria-hidden="true"
      className={cx(
        'pointer-events-none fixed left-0 top-0 z-50 grid place-items-center overflow-hidden rounded-2xl p-2 text-center font-bold shadow-pop',
        flight.text ? 'border-2 border-accent-line bg-surface text-ink' : 'bg-transparent',
      )}
    >
      {flight.text ? (
        <span className="line-clamp-2 break-all">{flight.text}</span>
      ) : (
        <LogoMark className="h-full w-full" />
      )}
    </span>
  )
}
