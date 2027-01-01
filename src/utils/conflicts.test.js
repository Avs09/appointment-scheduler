import assert from 'node:assert/strict'
import test from 'node:test'
import { findConflict } from './conflicts.js'

const booked = { id: 1, employee: 'andres', date: '2027-01-04', start: 600, minutes: 45 }

test('finds an overlap for the same employee and day', () => {
  for (const start of [570, 600, 615, 644]) {
    assert.equal(findConflict([booked], { ...booked, start }), booked)
  }
})

test('allows appointments right before and right after', () => {
  assert.equal(findConflict([booked], { ...booked, start: 555 }), undefined)
  assert.equal(findConflict([booked], { ...booked, start: 645 }), undefined)
})

test('ignores other employees and other days', () => {
  assert.equal(findConflict([booked], { ...booked, employee: 'camila' }), undefined)
  assert.equal(findConflict([booked], { ...booked, date: '2027-01-05' }), undefined)
})
