import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatWeek, isOpenAt, regularHours } from '../src/businessHours.ts'

const at = (instant, hours = regularHours) => isOpenAt(new Date(instant), hours)

test('Chicago regular hours use local time throughout the year', () => {
  assert.equal(at('2026-12-15T13:59:59Z'), false)
  assert.equal(at('2026-12-15T14:00:00Z'), true)
  assert.equal(at('2026-12-15T21:00:00Z'), false)
  assert.equal(at('2026-07-14T13:00:00Z'), true)
  assert.equal(at('2026-07-14T20:00:00Z'), false)
  assert.equal(at('2026-12-14T18:00:00Z'), false)
})

test('overnight hours carry over across days and the week boundary', () => {
  const hours = { ...regularHours, Sat: [22 * 60, 2 * 60] }
  assert.equal(at('2026-12-13T06:00:00Z', hours), true)
  assert.equal(at('2026-12-13T08:00:00Z', hours), false)
})

test('overnight hours stay continuous through DST changes', () => {
  const hours = { ...regularHours, Sat: [22 * 60, 90] }
  assert.equal(at('2026-11-01T06:45:00Z', hours), true)
  assert.equal(at('2026-11-01T07:15:00Z', hours), true)
  assert.equal(at('2026-11-01T07:30:00Z', hours), false)

  const springHours = { ...regularHours, Sat: [22 * 60, 150] }
  assert.equal(at('2026-03-08T08:15:00Z', springHours), true)
  assert.equal(at('2026-03-08T08:30:00Z', springHours), false)
})

test('incomplete or invalid opening hours produce no status', () => {
  assert.equal(at('2026-12-15T18:00:00Z', { ...regularHours, Sun: undefined }), undefined)
  assert.equal(at('2026-12-15T18:00:00Z', { ...regularHours, Tue: [480, 480] }), undefined)
  assert.equal(at('2026-12-15T18:00:00Z', { ...regularHours, Wed: { opens: 480, closes: 900 } }), undefined)
})

test('the displayed schedule splits a day with different hours out of its range', () => {
  const hours = { ...regularHours, Thu: [540, 900] }
  assert.deepEqual(formatWeek(hours), [
    { days: 'Monday', hours: 'Closed' },
    { days: 'Tuesday–Wednesday', hours: '8 am–3 pm' },
    { days: 'Thursday', hours: '9 am–3 pm' },
    { days: 'Friday', hours: '8 am–3 pm' },
    { days: 'Saturday–Sunday', hours: '8 am–2 pm' },
  ])
})
