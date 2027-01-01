import { useState } from 'react'
import {
  CLOSING_TIME,
  EMPLOYEES,
  getEmployee,
  getService,
  OPENING_TIME,
  SERVICES,
} from '../data/business.js'
import { ConflictError, createAppointment } from '../services/api.js'
import { formatTime, parseISODate } from '../utils/dates.js'
import Modal from './Modal.jsx'

const START_INTERVAL = 15
const DEFAULT_START = OPENING_TIME + 60

function validate({ client, date }) {
  if (!client.trim()) return { field: 'client', message: 'Escribe el nombre del cliente.' }
  const day = parseISODate(date)
  if (!day) return { field: 'date', message: 'Elige un día.' }
  if (day.getDay() === 0) {
    return { field: 'date', message: 'El negocio no abre los domingos. Elige otro día.' }
  }
  return null
}

function describeFailure(failure) {
  if (!(failure instanceof ConflictError)) {
    return { message: 'No pudimos guardar la cita. Revisa tu conexión e inténtalo otra vez.' }
  }
  const { employee, client, start, minutes } = failure.conflict
  const { name } = getEmployee(employee)
  const range = `de ${formatTime(start)} a ${formatTime(start + minutes)}`
  return {
    field: 'start',
    message: `${name} ya tiene una cita con ${client} ${range}. Elige otra hora u otro empleado.`,
  }
}

export default function AppointmentForm({ initialDate, initialEmployee, onClose, onCreated }) {
  const [values, setValues] = useState({
    client: '',
    service: SERVICES[0].id,
    employee: initialEmployee ?? EMPLOYEES[0].id,
    date: initialDate,
    start: DEFAULT_START,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  // A longer service has to start earlier to end by closing time.
  const { minutes } = getService(values.service)
  const lastStart = CLOSING_TIME - minutes
  const start = Math.min(values.start, lastStart)
  const startTimes = Array.from(
    { length: (lastStart - OPENING_TIME) / START_INTERVAL + 1 },
    (_, index) => OPENING_TIME + index * START_INTERVAL,
  )

  function handleChange({ target: { name, value } }) {
    setValues({ ...values, [name]: name === 'start' ? Number(value) : value })
    setError(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return

    const invalid = validate(values)
    setError(invalid)
    if (invalid) {
      event.currentTarget.elements[invalid.field].focus()
      return
    }

    setSaving(true)
    let created
    try {
      created = await createAppointment({
        ...values,
        client: values.client.trim(),
        start,
        minutes,
      })
    } catch (failure) {
      setError(describeFailure(failure))
      setSaving(false)
      return
    }
    onCreated(created)
  }

  const fieldProps = (name) => ({
    id: name,
    name,
    onChange: handleChange,
    'aria-invalid': error?.field === name || undefined,
    'aria-describedby': error?.field === name ? 'form-error' : undefined,
  })

  return (
    <Modal title="Nueva cita" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <label className="wide">
          Cliente
          <input
            {...fieldProps('client')}
            value={values.client}
            maxLength={60}
            autoComplete="off"
          />
        </label>
        <label>
          Servicio
          <select {...fieldProps('service')} value={values.service}>
            {SERVICES.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Empleado
          <select {...fieldProps('employee')} value={values.employee}>
            {EMPLOYEES.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Día
          <input {...fieldProps('date')} type="date" value={values.date} />
        </label>
        <label>
          Hora
          <select {...fieldProps('start')} value={start}>
            {startTimes.map((time) => (
              <option key={time} value={time}>
                {formatTime(time)}
              </option>
            ))}
          </select>
        </label>
        <p className="wide hint">
          Dura {minutes} minutos y termina a las {formatTime(start + minutes)}.
        </p>
        <p id="form-error" className="wide error" role="alert">
          {error?.message}
        </p>
        <button className="primary wide" aria-disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar cita'}
        </button>
      </form>
    </Modal>
  )
}
