// Fake API. It returns promises, like fetch, so the UI would not change with a
// real server. Changes live in memory and are lost on reload.
import { getService } from '../data/business.js'
import { SAMPLE_APPOINTMENTS } from '../data/sampleAppointments.js'
import { findConflict } from '../utils/conflicts.js'
import { addDays, parseTime, startOfWeek, toISODate } from '../utils/dates.js'

const RESPONSE_DELAY = 500

export class ConflictError extends Error {
  constructor(conflict) {
    super('The employee is already booked')
    this.name = 'ConflictError'
    this.conflict = conflict
  }
}

const currentWeek = startOfWeek(new Date())
let appointments = SAMPLE_APPOINTMENTS.map(({ week, day, time, ...details }, index) => ({
  ...details,
  id: index + 1,
  date: toISODate(addDays(currentWeek, week * 7 + day)),
  start: parseTime(time),
  minutes: getService(details.service).minutes,
}))
let nextId = appointments.length + 1
let offline = false

export const isOffline = () => offline
export function setOffline(value) {
  offline = value
}

async function request(handler) {
  await new Promise((resolve) => setTimeout(resolve, RESPONSE_DELAY))
  if (offline) throw new Error('Network error')
  return handler()
}

export function getAppointments(from, to) {
  return request(() => appointments.filter(({ date }) => date >= from && date <= to))
}

export function createAppointment(data) {
  return request(() => {
    const conflict = findConflict(appointments, data)
    if (conflict) throw new ConflictError(conflict)

    const created = { ...data, id: nextId++ }
    appointments = [...appointments, created]
    return created
  })
}

export function cancelAppointment(id) {
  return request(() => {
    appointments = appointments.filter((appointment) => appointment.id !== id)
  })
}
