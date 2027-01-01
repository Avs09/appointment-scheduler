// Two appointments overlap when each one starts before the other ends, so one
// that starts at 10:00 does not clash with another that ends at 10:00.
const overlaps = (a, b) => a.start < b.start + b.minutes && b.start < a.start + a.minutes

// Finds an appointment of the same employee that overlaps the candidate.
export function findConflict(appointments, candidate) {
  return appointments.find(
    (appointment) =>
      appointment.employee === candidate.employee &&
      appointment.date === candidate.date &&
      overlaps(appointment, candidate),
  )
}
