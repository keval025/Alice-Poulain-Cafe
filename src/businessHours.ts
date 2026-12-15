export const timeZone = 'America/Chicago'

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
type Weekday = typeof weekdays[number]
type Hours = readonly [opens: number, closes: number]
type Week = Partial<Record<Weekday, Hours | null>>
const minutesPerDay = 24 * 60
const minuteMs = 60_000
const dayMs = minutesPerDay * minuteMs

// The café's Toast listing publishes the full regular week.
const weekdayHours = [8 * 60, 15 * 60] as const
const weekendHours = [8 * 60, 14 * 60] as const
export const regularHours = {
  Sun: weekendHours, Mon: null, Tue: weekdayHours, Wed: weekdayHours,
  Thu: weekdayHours, Fri: weekdayHours, Sat: weekendHours,
} satisfies Record<Weekday, Hours | null>

const localTime = new Intl.DateTimeFormat('en-US', {
  timeZone, year: 'numeric', month: 'numeric', day: 'numeric',
  hourCycle: 'h23', hour: 'numeric', minute: 'numeric',
})
const hourLabel = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', hour: 'numeric', minute: '2-digit',
})

export function formatHours(hours: Hours | null) {
  const format = (minute: number) => hourLabel.format(minute * minuteMs).replace(':00', '').toLowerCase()
  return hours ? format(hours[0]) + '–' + format(hours[1]) : 'Closed'
}

export function formatWeek(week: Record<Weekday, Hours | null>) {
  const days = [
    ['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'], ['Thu', 'Thursday'],
    ['Fri', 'Friday'], ['Sat', 'Saturday'], ['Sun', 'Sunday'],
  ] as const
  const groups: { first: string; last: string; hours: string }[] = []
  for (const [key, day] of days) {
    const hours = formatHours(week[key])
    const previous = groups.at(-1)
    if (previous?.hours === hours) previous.last = day
    else groups.push({ first: day, last: day, hours })
  }
  return groups.map(({ first, last, hours }) => ({ days: first === last ? first : first + '–' + last, hours }))
}

// Encode Chicago wall-clock fields as a UTC value for civil-date arithmetic.
function wallTime(instant: number) {
  const parts = localTime.formatToParts(instant)
  const field = (name: Intl.DateTimeFormatPartTypes) => Number(parts.find(({ type }) => type === name)?.value)
  return Date.UTC(field('year'), field('month') - 1, field('day'), field('hour'), field('minute'))
}

function wallTimeToInstant(wall: number, closes: boolean) {
  // Offsets on either side capture both versions of a repeated or skipped hour.
  const offsets = new Set([wall - dayMs, wall + dayMs].map((around) => wallTime(around) - around))
  const candidates = [...offsets].map((offset) => wall - offset).sort((a, b) => a - b)
  const matches = candidates.filter((instant) => wallTime(instant) === wall)
  // Keep a shift continuous through a repeated hour. Move skipped times forward by the gap.
  return (closes ? matches.at(-1) : matches[0]) ?? Math.max(...candidates)
}

export function isOpenAt(now: Date, week: Week): boolean | undefined {
  if (!Number.isFinite(now.getTime()) || !weekdays.every((day) => {
    const hours = week[day]
    if (hours === null) return true
    if (!Array.isArray(hours) || hours.length !== 2) return false
    const [opens, closes] = hours
    return Number.isInteger(opens) && Number.isInteger(closes) &&
      opens >= 0 && opens < minutesPerDay && closes >= 0 && closes <= minutesPerDay && opens !== closes
  })) return undefined

  const instant = now.getTime()
  const today = Math.floor(wallTime(instant) / dayMs) * dayMs
  return [today, today - dayMs].some((day) => {
    const hours = week[weekdays[new Date(day).getUTCDay()]]
    if (!hours) return false
    const [opens, closes] = hours
    const closeDay = closes < opens ? day + dayMs : day
    const openInstant = wallTimeToInstant(day + opens * minuteMs, false)
    const closeInstant = wallTimeToInstant(closeDay + closes * minuteMs, true)
    return instant >= openInstant && instant < closeInstant
  })
}
