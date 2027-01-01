import assert from 'node:assert/strict'
import test from 'node:test'
import { placeAppointments } from './layout.js'

const getLanes = (appointments) =>
  placeAppointments(appointments).map(({ id, lane, lanes }) => [id, lane, lanes])

test('an appointment alone takes the full width', () => {
  assert.deepEqual(getLanes([{ id: 'a', start: 540, minutes: 45 }]), [['a', 0, 1]])
})

test('overlapping appointments share the width', () => {
  const appointments = [
    { id: 'b', start: 570, minutes: 90 },
    { id: 'a', start: 540, minutes: 45 },
  ]
  assert.deepEqual(getLanes(appointments), [
    ['a', 0, 2],
    ['b', 1, 2],
  ])
})

test('a free lane is reused and a later appointment starts a new group', () => {
  const appointments = [
    { id: 'a', start: 540, minutes: 30 },
    { id: 'b', start: 540, minutes: 90 },
    { id: 'c', start: 570, minutes: 30 },
    { id: 'd', start: 630, minutes: 30 },
  ]
  assert.deepEqual(getLanes(appointments), [
    ['b', 0, 2],
    ['a', 1, 2],
    ['c', 1, 2],
    ['d', 0, 1],
  ])
})
