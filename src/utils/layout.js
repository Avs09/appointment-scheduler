// Places the appointments of one day. Overlapping ones form a group and share
// its width: "lane" is the column of each one and "lanes" the group total.
export function placeAppointments(appointments) {
  const sorted = [...appointments].sort((a, b) => a.start - b.start || b.minutes - a.minutes)
  const placed = []
  let group = []
  let laneEnds = [] // When each lane becomes free

  function closeGroup() {
    placed.push(...group.map((appointment) => ({ ...appointment, lanes: laneEnds.length })))
    group = []
    laneEnds = []
  }

  for (const appointment of sorted) {
    if (laneEnds.every((end) => end <= appointment.start)) closeGroup()

    const freeLane = laneEnds.findIndex((end) => end <= appointment.start)
    const lane = freeLane === -1 ? laneEnds.length : freeLane
    laneEnds[lane] = appointment.start + appointment.minutes
    group.push({ ...appointment, lane })
  }
  closeGroup()

  return placed
}
