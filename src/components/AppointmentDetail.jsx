import { useEffect, useRef, useState } from 'react'
import { getEmployee, getService } from '../data/business.js'
import { cancelAppointment } from '../services/api.js'
import { formatDay, formatTime, parseISODate } from '../utils/dates.js'
import Modal from './Modal.jsx'

export default function AppointmentDetail({ appointment, onClose, onCancelled }) {
  const { id, client, service, date, start, minutes, employee } = appointment
  const [step, setStep] = useState('view') // 'view' | 'confirm' | 'saving'
  const [error, setError] = useState('')
  const keepButtonRef = useRef(null)

  // The safe option gets the focus when asking for confirmation.
  useEffect(() => {
    if (step === 'confirm') keepButtonRef.current.focus()
  }, [step])

  async function handleCancel() {
    if (step === 'saving') return
    setStep('saving')
    setError('')
    try {
      await cancelAppointment(id)
    } catch {
      setError('No pudimos cancelar la cita. Revisa tu conexión e inténtalo otra vez.')
      setStep('confirm')
      return
    }
    onCancelled(appointment)
  }

  return (
    <Modal title={client} onClose={onClose}>
      <dl>
        <dt>Servicio</dt>
        <dd>{getService(service).name}</dd>
        <dt>Día</dt>
        <dd>{formatDay(parseISODate(date))}</dd>
        <dt>Hora</dt>
        <dd>
          {formatTime(start)} a {formatTime(start + minutes)}
        </dd>
        <dt>Empleado</dt>
        <dd>{getEmployee(employee).name}</dd>
      </dl>
      <p className="error" role="alert">
        {error}
      </p>
      {step === 'view' ? (
        <button type="button" className="secondary" onClick={() => setStep('confirm')}>
          Cancelar cita
        </button>
      ) : (
        <>
          <p>¿Seguro que quieres cancelar esta cita? No se puede deshacer.</p>
          <div className="actions">
            <button
              type="button"
              className="danger"
              aria-disabled={step === 'saving'}
              onClick={handleCancel}
            >
              {step === 'saving' ? 'Cancelando…' : 'Sí, cancelar'}
            </button>
            <button
              type="button"
              className="secondary"
              ref={keepButtonRef}
              onClick={(event) => event.currentTarget.closest('dialog').close()}
            >
              No, mantenerla
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
