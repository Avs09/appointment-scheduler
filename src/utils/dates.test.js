import assert from 'node:assert/strict'
import test from 'node:test'
import { addDays, formatTime, parseISODate, parseTime, startOfWeek, toISODate } from './dates.js'

test('toISODate keeps the local day late at night', () => {
  assert.equal(toISODate(new Date(2027, 0, 1, 23, 30)), '2027-01-01')
})

test('parseISODate rejects text that is not a real date', () => {
  for (const text of ['2027-02-31', '2027-13-01', '2027-1-1', 'hello', '', undefined]) {
    assert.equal(parseISODate(text), null)
  }
})

test('startOfWeek always returns the previous or same Monday', () => {
  for (let offset = 0; offset < 400; offset++) {
    const date = addDays(new Date(2026, 0, 1), offset)
    const monday = startOfWeek(date)
    assert.equal(monday.getDay(), 1)
    assert.ok(monday <= date && addDays(monday, 7) > date)
  }
})

test('times convert to minutes and back', () => {
  assert.equal(parseTime('9:30'), 570)
  assert.equal(formatTime(570), '9:30')
  assert.equal(formatTime(480), '8:00')
})
