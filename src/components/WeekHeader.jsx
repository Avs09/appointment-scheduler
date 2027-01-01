import { Link } from 'react-router-dom'
import { EMPLOYEES } from '../data/business.js'
import { addDays, formatRange } from '../utils/dates.js'

const FILTERS = [{ id: '', name: 'Todos' }, ...EMPLOYEES]

export default function WeekHeader({
  monday,
  saturday,
  summary,
  employeeId,
  getDayLink,
  onEmployeeChange,
  onCreate,
}) {
  return (
    <header>
      <div className="band top">
        <div>
          <h1>Agenda de la barbería</h1>
          <p className="range">{formatRange(monday, saturday)}</p>
        </div>
        <div className="tools">
          <nav aria-label="Semanas">
            <Link to={getDayLink(addDays(monday, -7))}>Anterior</Link>
            <Link to={getDayLink(new Date())}>Hoy</Link>
            <Link to={getDayLink(addDays(monday, 7))}>Siguiente</Link>
          </nav>
          <button type="button" className="primary" onClick={onCreate}>
            Nueva cita
          </button>
        </div>
        <fieldset className="filter">
          <legend>Empleado</legend>
          {FILTERS.map(({ id, name, tone }) => (
            <label key={id} className={tone && `tone-${tone}`}>
              <input
                type="radio"
                name="employee-filter"
                value={id}
                checked={employeeId === id}
                onChange={() => onEmployeeChange(id)}
              />
              {name}
            </label>
          ))}
        </fieldset>
        <p className="summary" role="status">
          {summary}
        </p>
      </div>
    </header>
  )
}
