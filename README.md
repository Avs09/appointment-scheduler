# Appointment scheduler

Weekly calendar for service businesses that book by chat and end up with two clients at the same time.

Built with React, React Router and CSS. The interface is in Spanish.

[Live demo](https://appointment-scheduler-69cu.vercel.app)

![Weekly view with the appointments of three employees](docs/screenshot.png)

## Features

- Full week on large screens and one day at a time on phones.
- Create appointments, with a warning when the employee is already booked.
- Cancel appointments after confirming.
- Appointments of different employees that overlap share the column width.
- Filter by employee. The day and the filter live in the URL, so any view can be shared.
- Loading, empty and error states. A checkbox simulates being offline.
- Full keyboard support.

## Getting started

```bash
npm install
npm run dev
```

| Command          | Description                      |
| ---------------- | -------------------------------- |
| `npm run build`  | Build for production into `dist` |
| `npm test`       | Run the unit tests               |
| `npm run lint`   | Check the code with ESLint       |
| `npm run format` | Format the code with Prettier    |

## Project structure

```text
src/components/  Calendar, form, detail and modal
src/data/        Business settings and sample appointments
src/hooks/       Data loading
src/pages/       Week page
src/services/    Fake API
src/utils/       Date, overlap and layout logic
```

## Technical decisions

- **Overlaps are checked in the API, not in the form.** The form only knows the week on screen, and someone else could take the slot while it is being filled in.
- **Late responses are ignored.** When switching weeks quickly, the first request can finish after the second one and show the wrong appointments.
- **Dates are handled in local time.** `toISOString()` uses UTC, so in Colombia it would return the next day from 7 p.m. onwards.

## Deployment

The project is ready for Vercel. `vercel.json` sends every route to `index.html`, so links such as `/week/2027-01-04` also work when opened directly.

## Limitations

The API is simulated. Changes live in memory and the sample data comes back on reload.

## Next steps

Move an appointment to another day or time.
