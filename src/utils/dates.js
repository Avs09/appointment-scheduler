const LOCALE = 'es'
const shortWeekday = new Intl.DateTimeFormat(LOCALE, { weekday: 'short' })
const longDay = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' })
const fullDate = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })

// Dates are always local. toISOString() is UTC, so in Colombia it would return
// the next day from 7 p.m. onwards.
export function toISODate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Returns null when the text is not a real date, such as 2027-02-31.
export function parseISODate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null
  const [year, month, day] = text.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return toISODate(date) === text ? date : null
}

export function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

// getDay() starts on Sunday, while the calendar starts on Monday.
export function startOfWeek(date) {
  return addDays(date, -((date.getDay() + 6) % 7))
}

// "9:30" -> 570
export function parseTime(text) {
  const [hours, minutes] = text.split(':').map(Number)
  return hours * 60 + minutes
}

// 570 -> "9:30"
export function formatTime(minutes) {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`
}

export const formatWeekday = (date) => shortWeekday.format(date)
export const formatDay = (date) => longDay.format(date).replace(',', '')
export const formatRange = (from, to) => fullDate.formatRange(from, to)
