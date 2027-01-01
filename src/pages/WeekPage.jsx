import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import AppointmentDetail from '../components/AppointmentDetail.jsx'
import AppointmentForm from '../components/AppointmentForm.jsx'
import Calendar from '../components/Calendar.jsx'
import WeekHeader from '../components/WeekHeader.jsx'
import { getEmployee } from '../data/business.js'
import { useAppointments } from '../hooks/useAppointments.js'
import { isOffline, setOffline } from '../services/api.js'
import {
  addDays,
  formatDay,
  formatTime,
  parseISODate,
  startOfWeek,
  toISODate,
} from '../utils/dates.js'

const OPEN_DAYS = 6 // Monday to Saturday

export default function WeekPage() {
  const date = parseISODate(useParams().date)
  return date ? <Week date={date} /> : <Navigate to="/" replace />
}

function getSummary(status, count, employee) {
  if (status === 'loading') return 'Cargando citas…'
  if (status === 'error') return 'No se pudieron cargar las citas'
  const total = count === 1 ? '1 cita' : `${count || 'Sin'} citas`
  return `${total} esta semana${employee ? ` para ${employee.name}` : ''}`
}

const describe = ({ client, date, start }) =>
  `${client}, ${formatDay(parseISODate(date))} a las ${formatTime(start)}.`

function Week({ date }) {
  const days = Array.from({ length: OPEN_DAYS }, (_, index) => addDays(startOfWeek(date), index))
  const from = toISODate(days[0])
  const to = toISODate(days.at(-1))
  // Small screens show a single day. Sundays are closed, so Saturday is used.
  const activeDate = toISODate(date) > to ? to : toISODate(date)

  // Day and filter live in the URL, so a view survives a reload and can be shared.
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.toString()
  const employee = getEmployee(searchParams.get('employee'))
  const getDayLink = (day) => ({ pathname: `/week/${toISODate(day)}`, search })

  const { status, appointments, reload, addAppointment, removeAppointment } = useAppointments(
    from,
    to,
  )
  const visible = employee
    ? appointments.filter((appointment) => appointment.employee === employee.id)
    : appointments

  const [selected, setSelected] = useState(null)
  const [creating, setCreating] = useState(false)
  const [notice, setNotice] = useState('')
  const [simulateOffline, setSimulateOffline] = useState(isOffline)
  const contentRef = useRef(null)

  // Runs after the modal is gone, since the page cannot get focus behind it.
  useEffect(() => {
    if (notice) contentRef.current.focus()
  }, [notice])

  function handleEmployeeChange(id) {
    setSearchParams(id ? { employee: id } : {}, { replace: true })
  }

  function handleRetry() {
    reload()
    // The pressed button disappears, so the focus needs a new place.
    contentRef.current.focus()
  }

  function handleCreated(created) {
    setCreating(false)
    setNotice(`Cita creada: ${describe(created)}`)
    if (created.date >= from && created.date <= to) addAppointment(created)

    // Opens the day of the new appointment, without a filter that would hide it.
    const isHidden = employee && employee.id !== created.employee
    navigate({ pathname: `/week/${created.date}`, search: isHidden ? '' : search })
  }

  function handleCancelled(cancelled) {
    setSelected(null)
    setNotice(`Cita cancelada: ${describe(cancelled)}`)
    removeAppointment(cancelled.id)
  }

  function handleOfflineChange(event) {
    setOffline(event.target.checked)
    setSimulateOffline(event.target.checked)
  }

  return (
    <>
      <WeekHeader
        monday={days[0]}
        saturday={days.at(-1)}
        summary={getSummary(status, visible.length, employee)}
        employeeId={employee?.id ?? ''}
        getDayLink={getDayLink}
        onEmployeeChange={handleEmployeeChange}
        onCreate={() => {
          setNotice('')
          setCreating(true)
        }}
      />

      <main className="band" ref={contentRef} tabIndex={-1} aria-busy={status === 'loading'}>
        <p className="notice" role="status">
          {notice}
        </p>
        {status === 'error' ? (
          <div className="message">
            <h2>No pudimos cargar las citas</h2>
            <p>Revisa tu conexión e inténtalo otra vez.</p>
            <button type="button" className="primary" onClick={handleRetry}>
              Reintentar
            </button>
          </div>
        ) : (
          <Calendar
            days={days}
            activeDate={activeDate}
            getDayLink={getDayLink}
            appointments={visible}
            loading={status === 'loading'}
            onSelect={(appointment) => {
              setNotice('')
              setSelected(appointment)
            }}
          />
        )}
        <div className="note">
          <p>Datos de ejemplo. Al recargar la página vuelven las citas iniciales.</p>
          <label>
            <input
              id="offline"
              type="checkbox"
              checked={simulateOffline}
              onChange={handleOfflineChange}
            />
            Simular que no hay conexión
          </label>
        </div>
      </main>

      {creating && (
        <AppointmentForm
          initialDate={activeDate}
          initialEmployee={employee?.id}
          onClose={() => setCreating(false)}
          onCreated={handleCreated}
        />
      )}
      {selected && (
        <AppointmentDetail
          appointment={selected}
          onClose={() => setSelected(null)}
          onCancelled={handleCancelled}
        />
      )}
    </>
  )
}
