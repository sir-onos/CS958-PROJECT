# Web app

One Next.js app for patients, reception and clinicians. It covers the first journey: a patient books an
appointment, reception sees it, and the clinician opens it and signs a note.

**Status:** a prototype on made-up data. The Java API does not implement these endpoints yet, there is no
real sign-in, and nothing here is ready for real patients.

## Run it

You need Node 22.18 or later. From `apps/web`:

```powershell
npm install
npm run dev
```

Open <http://localhost:3000> and choose who to be. Book as Amara, choose **Switch person**, then follow the
appointment as reception and as the GP. The data resets when you stop the command. The made-up clinic is
always at 10:08 in the morning, so there are always times left to book today.

One browser holds one person at a time. To see two people side by side, open the second in a private window.
Reception's screen checks for new bookings every 10 seconds.

## How it fits together

```
browser  ->  /api/v1/* in this app  ->  API_ORIGIN
             adds the session token     the mock today, the Java API later
```

| Part | Where |
|---|---|
| The API contract, which both sides follow | `packages/contracts/telemedicine-v1.yaml` |
| Client and response checks, generated from the contract | `src/api/generated` (never edit by hand) |
| Colours, type and spacing | `src/styles/tokens.css` |
| Screens | `src/app/patient`, `src/app/reception`, `src/app/clinician` |
| Stand-in API with made-up data | `mock-api` |
| Demo sign-in, to be deleted when a provider is chosen | `src/demo` |

**To change the look**, for example to match the Figma style guide, edit `src/styles/tokens.css`. Screens use
only the names in that file.

**To change the contract**, edit the YAML and run `npm run generate`. The mock checks every request and reply
against the contract, so it fails if the two disagree.

**To use the Java API**, once it implements the contract, set `API_ORIGIN=http://localhost:8080` in
`.env.local` and run `npm run dev:web`. It also needs a way to sign in, which is a separate decision.

## Check it

```powershell
npm run lint
npm run typecheck
npm test                # the mock's rules, and dates
npx playwright install chromium   # once
npm run build
npm run test:e2e        # the whole journey in a real browser
```

The mock's tests show the behaviour the Java API will need: clinic separation, reception never receiving the
patient's note, and no double booking. They do not test the Java API.

## Not built

- Video calls, reminders and messages. Reception is told to contact the patient after cancelling.
- Choosing between clinics, when a patient has several that take online bookings. The first one is used.
- Patients cancelling online, and reception making a booking.
- A clinical safety check of the 999 and 111 wording, which is for the UK only.
