import { Link } from 'react-router-dom'
import { CLOSING_TIME, getEmployee, getService, OPENING_TIME } from '../data/business.js'
import { formatDay, formatTime, formatWeekday, toISODate } from '../utils/dates.js'
import { placeAppointments } from '../utils/layout.js'

const OPEN_MINUTES = CLOSING_TIME - OPENING_TIME
const HOURS = Array.from({ length: OPEN_MINUTES / 60 }, (_, index) => OPENING_TIME + index * 60)

const toPercent = (fraction) => `${fraction * 100}%`

export default function Calendar({
  days,
  activeDate,
  getDayLink,
  appointments,
  loading,
  onSelect,
}) {
  const today = toISODate(new Date())

  return (
    <div
      className={loading ? 'calendar loading' : 'calendar'}
      style={{ '--hour-count': HOURS.length }}
    >
      {/* Only visible on small screens, where one day fits at a time. */}
      <nav className="day-picker" aria-label="Días">
        {days.map((day) => {
          const date = toISODate(day)
          return (
            <Link
              key={date}
              to={getDayLink(day)}
              replace
              aria-current={date === activeDate ? 'date' : undefined}
              aria-label={formatDay(day)}
            >
              {formatWeekday(day)}
              <strong>{day.getDate()}</strong>
            </Link>
          )
        })}
      </nav>

      <div className="hours" aria-hidden="true">
        {HOURS.map((hour) => (
          <span key={hour}>{formatTime(hour)}</span>
        ))}
      </div>

      {days.map((day) => {
        const date = toISODate(day)
        const placed = placeAppointments(appointments.filter((item) => item.date === date))
        const classNames = ['day', date === activeDate && 'active', date === today && 'today']
        return (
          <section key={date} className={classNames.filter(Boolean).join(' ')}>
            <h2 aria-label={formatDay(day)}>
              {formatWeekday(day)} <strong>{day.getDate()}</strong>
            </h2>
            <div className="slots">
              {placed.map((appointment) => (
                <AppointmentBlock
                  key={appointment.id}
                  appointment={appointment}
                  onSelect={onSelect}
                />
              ))}
              {!loading && placed.length === 0 && <p>Sin citas</p>}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function AppointmentBlock({ appointment, onSelect }) {
  const { client, start, minutes, lane, lanes } = appointment
  const employee = getEmployee(appointment.employee)
  const service = getService(appointment.service)
  const time = formatTime(start)

  return (
    <button
      type="button"
      className={`appointment tone-${employee.tone}${minutes < 45 ? ' short' : ''}`}
      aria-label={`${time}, ${client}, ${service.name} con ${employee.name}`}
      style={{
        top: toPercent((start - OPENING_TIME) / OPEN_MINUTES),
        height: toPercent(minutes / OPEN_MINUTES),
        left: toPercent(lane / lanes),
        width: toPercent(1 / lanes),
      }}
      onClick={() => onSelect(appointment)}
    >
      <strong>{client}</strong>
      <span>{time}</span>
      {minutes >= 60 && <span>{employee.name}</span>}
    </button>
  )
}
