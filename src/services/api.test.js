import assert from 'node:assert/strict'
import test from 'node:test'
import { CLOSING_TIME, EMPLOYEES, OPENING_TIME } from '../data/business.js'
import { findConflict } from '../utils/conflicts.js'
import {
  cancelAppointment,
  ConflictError,
  createAppointment,
  getAppointments,
  setOffline,
} from './api.js'

const draft = {
  client: 'Ana',
  service: 'haircut',
  employee: 'andres',
  date: '2030-05-06',
  start: 600,
  minutes: 45,
}

test('sample data is valid', async () => {
  const appointments = await getAppointments('0000-01-01', '9999-12-31')
  for (const appointment of appointments) {
    const others = appointments.filter(({ id }) => id !== appointment.id)
    assert.equal(findConflict(others, appointment), undefined, appointment.client)
    assert.ok(EMPLOYEES.some(({ id }) => id === appointment.employee))
    assert.ok(appointment.start >= OPENING_TIME)
    assert.ok(appointment.start + appointment.minutes <= CLOSING_TIME)
  }
})

test('a booked time is rejected until it is cancelled', async () => {
  const created = await createAppointment(draft)
  await assert.rejects(createAppointment(draft), (error) => {
    assert.ok(error instanceof ConflictError)
    assert.equal(error.conflict.id, created.id)
    return true
  })
  await cancelAppointment(created.id)
  await createAppointment(draft)
})

test('nothing changes while offline', async (t) => {
  t.after(() => setOffline(false))
  const before = await getAppointments('0000-01-01', '9999-12-31')
  setOffline(true)
  await assert.rejects(createAppointment({ ...draft, date: '2030-05-07' }), /Network error/)
  await assert.rejects(cancelAppointment(before[0].id), /Network error/)
  setOffline(false)
  assert.deepEqual(await getAppointments('0000-01-01', '9999-12-31'), before)
})
