import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cafe } from './content'
import { formatHours, isOpenAt, regularHours, timeZone } from './businessHours'

export function OpeningHours() {
  const [open, setOpen] = useState(() => isOpenAt(new Date(), regularHours))

  useEffect(() => {
    let timer: number
    function update() {
      window.clearTimeout(timer)
      const now = Date.now()
      setOpen(isOpenAt(new Date(now), regularHours))
      timer = window.setTimeout(update, 60_000 - (now % 60_000))
    }
    update()
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return <div className="visit-hours" data-time-zone={timeZone}>
    <h3>Opening hours</h3>
    <p role="status" className="hours-status">{open === undefined ? 'Current hours unavailable' : open ? 'Open Now' : 'Closed'}</p>
    <dl>
      <div><dt>Monday</dt><dd>{formatHours(regularHours.Mon)}</dd></div>
      <div><dt>Tuesday–Friday</dt><dd>{formatHours(regularHours.Tue)}</dd></div>
      <div><dt>Saturday–Sunday</dt><dd>{formatHours(regularHours.Sat)}</dd></div>
    </dl>
    <small>Status follows regular hours in Austin. Holiday hours may vary.</small>
    <a className="text-link" href={cafe.hoursSource} target="_blank" rel="noreferrer">Published hours <ArrowUpRight size={14} /></a>
  </div>
}
