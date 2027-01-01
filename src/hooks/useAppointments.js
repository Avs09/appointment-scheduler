import { useEffect, useState } from 'react'
import { getAppointments } from '../services/api.js'

const LOADING = { status: 'loading', appointments: [] }

export function useAppointments(from, to) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)
  const requestKey = `${from}/${to}/${attempt}`

  useEffect(() => {
    // A slow response must not replace the one of a week opened later.
    let ignore = false
    const save = (status, appointments) => {
      if (!ignore) setResult({ requestKey, status, appointments })
    }
    getAppointments(from, to).then(
      (appointments) => save('ready', appointments),
      () => save('error', []),
    )
    return () => {
      ignore = true
    }
  }, [from, to, requestKey])

  // Until the current request answers, the previous result is out of date.
  const { status, appointments } = result?.requestKey === requestKey ? result : LOADING

  const updateList = (update) =>
    setResult(
      (previous) => previous && { ...previous, appointments: update(previous.appointments) },
    )

  return {
    status,
    appointments,
    reload: () => setAttempt((count) => count + 1),
    addAppointment: (created) => updateList((list) => [...list, created]),
    removeAppointment: (id) => updateList((list) => list.filter((item) => item.id !== id)),
  }
}
