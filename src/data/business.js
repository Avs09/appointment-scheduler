// Opening hours, in minutes from midnight.
export const OPENING_TIME = 8 * 60
export const CLOSING_TIME = 19 * 60

// "tone" maps to a .tone-* class in styles.css.
export const EMPLOYEES = [
  { id: 'camila', name: 'Camila', tone: 'coral' },
  { id: 'andres', name: 'Andrés', tone: 'teal' },
  { id: 'julian', name: 'Julián', tone: 'blue' },
]

export const SERVICES = [
  { id: 'haircut', name: 'Corte', minutes: 45 },
  { id: 'beard', name: 'Barba', minutes: 30 },
  { id: 'haircut-beard', name: 'Corte y barba', minutes: 75 },
  { id: 'color', name: 'Tinte', minutes: 90 },
]

export const getEmployee = (id) => EMPLOYEES.find((employee) => employee.id === id)
export const getService = (id) => SERVICES.find((service) => service.id === id)
