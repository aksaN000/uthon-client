# Uthon

[![CI](https://github.com/aksaN000/uthon-client/actions/workflows/ci.yml/badge.svg)](https://github.com/aksaN000/uthon-client/actions/workflows/ci.yml)

**Uthon** (উঠোন, the courtyard where neighbours gather) is a community service platform for Bangladesh. People create local social-service events such as winter clothes drives, cleanups, tree planting and flood relief, others join them, and everyone can see where help is already going and where it is not.

**Live site:** https://uthon-client.vercel.app

**Server repository:** https://github.com/aksaN000/uthon-server

<p align="center">
  <img src="docs/screenshots/home.webp" width="100%" alt="Home page with the live coverage note" />
</p>

| Coverage map | An event you joined |
|---|---|
| ![Coverage map of Bangladesh shaded by upcoming events, with the busiest and empty districts](docs/screenshots/coverage.webp) | ![Event page with photo, organiser, spots left and the meeting point shown to people going](docs/screenshots/event.webp) |
| **Dashboard** | **Verified certificate** |
| ![Dashboard overview with what needs you, hours, sign-ups and upcoming events](docs/screenshots/dashboard.webp) | ![Certificate of service with a QR code that anyone can scan to verify it](docs/screenshots/certificate.webp) |

<details>
<summary>More screenshots</summary>

| Past events and their impact | Creating an event |
|---|---|
| ![Past events with totals from the impact reports](docs/screenshots/past.webp) | ![Create an event form with type, description and photo](docs/screenshots/create.webp) |
| **Managing your events** | **My impact** |
| ![Manage events with an on-now event ready for check-in](docs/screenshots/manage.webp) | ![My impact with verified hours, hours by cause and milestones](docs/screenshots/impact.webp) |

</details>

**Try it without signing up:** the login page has two demo buttons, one for a volunteer and one for an organiser.

| Demo account | Email | Password |
|---|---|---|
| Volunteer | demo.volunteer@uthon.app | Volunteer123 |
| Organiser | demo.organiser@uthon.app | Organiser123 |

## The problem

Volunteer drives in Bangladesh are full of good intentions but poorly coordinated:

- Project Kombol (The Daily Star, 2013) found that "it is not uncommon to see several teams distributing in the same area while neighbouring areas are left out."
- During the 2024 floods in Feni, villages along the highway received several relief trucks while remote villages received little or none (Prothom Alo, Dhaka Tribune).
- Youth groups organise on Facebook, WhatsApp and Google Forms, which cannot see other groups' plans, cannot cap sign-ups, and keep no record of who actually showed up.
- Free events lose a median of 28% of the people who sign up (PheedLoop Event Data Lab, vendor figures).

Uthon tackles these three problems: duplicated effort, no-shows, and no proof of service.

## Features

- **Coverage map.** A map of all 64 districts shaded by upcoming events, filterable by event type and time window, listing the busiest districts and the ones with nothing planned.
- **Duplicate warning.** While creating an event, Uthon checks for events of the same type within 5 km in the same week and suggests nearby districts with no coverage.
- **Waitlist that fills itself.** Events can have a volunteer limit. When full, people join a waitlist and are promoted automatically, and safely, when someone drops out.
- **Commitment loop against no-shows.** Volunteers plan how and when they will travel, add the event to their phone calendar with built-in reminders, and confirm they are still coming 48 hours before. Unconfirmed spots go to the waitlist.
- **QR check-in.** Organisers show a QR code that changes every 30 seconds. Volunteers scan it with their phone camera to check in, so attendance is real.
- **Verified certificates.** Every attended event earns verified hours and a printable certificate with a public verification link and QR code. Organisers earn them too, once volunteers have checked in at their event. Certificates are private unless their owner shares them.
- **Impact reports and organiser profiles.** After an event, organisers publish what it achieved (items distributed, people reached, photos only with consent). Organiser profiles show attendance and reporting rates, not star ratings.
- **Past events and their impact.** Ended events move to a searchable Past Events page that shows how many volunteers actually checked in and what each event achieved, with totals across all events.
- **One dashboard for both roles.** A sidebar groups volunteering and organising, with badges for things waiting on you and a Ctrl K jump-to search. The overview lists what needs you now (confirm a spot, open check-in, write a report, waitlist position), your hours and certificates, sign-ups for your events and their show-up rate.
- **Any kind of event.** Besides the eight common types, organisers can choose Other and name their own, such as Animal Welfare or Elderly Care.
- **Event basics done well.** Search and filters, list and map views, countdowns, spots left, items to bring, a hidden meeting point until you have a spot, editing and deleting your own events, joined events sorted by date, and light and dark themes.
- **Fast where it counts.** The site and API run in Mumbai, next to the database. Public pages reuse API answers for a minute, the login is kept in a short-lived cookie, every main route shows a skeleton the moment it is clicked, and the QR reader and maps load only when they are needed.

## Tech stack

- Next.js 16 (App Router) with TypeScript
- Tailwind CSS v4 and shadcn/ui (Radix)
- react-hook-form and zod for validation
- BetterAuth with the MongoDB adapter, Google login and the JWT plugin
- Leaflet and react-leaflet with OpenStreetMap
- next-themes, sonner, qrcode.react
- Express API (separate repository) secured with JWT

## Architecture

```mermaid
flowchart LR
  user([Browser]) --> site["Next.js site<br/>Vercel, Mumbai"]
  site -- "Better Auth sessions<br/>and Google sign-in" --> db[("MongoDB Atlas<br/>2dsphere index")]
  site -- "REST with a short-lived JWT" --> api["Express API<br/>Vercel, Mumbai"]
  api -- "verifies the JWT with<br/>the site's public keys" --> site
  api --> db
  user -- "map tiles" --> osm["OpenStreetMap"]
  phone([Volunteer's phone]) -- "scans the 60 second<br/>check-in QR code" --> api
  cron["Vercel cron, 3 am Dhaka"] -- "refreshes the sample events" --> api
```

BetterAuth stores users and sessions in MongoDB and signs short-lived JWTs. The client sends the token to the Express API, which verifies it against BetterAuth's public keys and takes the user's identity from the token, never from the request body. Owner-only actions like editing or deleting an event are enforced on the server.

## Tests

`npm test` runs the unit tests in `tests/` with Node's built-in test runner: countdown labels, Dhaka time conversion, the event search filters, the password rule, custom event types and the calendar invite builder. CI runs them, along with the typecheck and lint, on every push.

## Running locally

1. Start the server from the `uthon-server` repository first.
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Install and run:

```bash
npm install
npm run demo-users
npm run dev
```

4. Open http://localhost:3000.

## About the data

- **Events are samples.** The events you see when you first open the site are invented so the platform can be tried out. Their places, district names and coordinates are real, but the organiser groups, volunteers and numbers are not. Sample events are labelled on every card and event page. Events created by real users are never touched, but sign-ups, check-ins and certificates on sample events are cleared when the samples refresh.
- **Sample events refresh every day.** A Vercel cron job calls the API at 3:00 am Bangladesh time and rebuilds the sample events relative to that day. This keeps around 30 upcoming events and a few past ones with impact reports. One sample event, the Tejgaon community kitchen, is always happening now: the demo volunteer already has a spot, so the demo organiser can show the QR code, the volunteer can scan it, and the organiser can mark attendance and publish a report at any time of day. It starts a fresh session every three hours.
- **Districts are real.** The 64 districts, their divisions and boundaries come from geoBoundaries (BBS and OCHA). Each district's default map pin is checked to fall inside its own boundary.
- **Problem statistics are from published sources:** the PheedLoop Event Data Lab (median no-show rate of 28% for free events), Prothom Alo and Dhaka Tribune reporting on uneven flood relief in Feni in 2024, and The Daily Star on Project Kombol.

## Photo credits

Photos are openly licensed from Wikimedia Commons and credited on the home page gallery. District boundaries are from geoBoundaries (BBS and OCHA, CC BY 3.0 IGO). Map tiles are from OpenStreetMap contributors.

## License

[MIT](LICENSE)
