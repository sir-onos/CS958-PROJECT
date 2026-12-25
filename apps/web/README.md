# Web app

One Next.js app for patients, reception and clinicians. It covers the first journey: a patient books an
appointment, reception sees it, and the clinician opens it and signs a note.

**Status:** a prototype on made-up data. It runs on a mock API, or on the Java API and its database. There is
no real sign-in, and nothing here is ready for real patients.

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
             adds the session token     the mock, or the Java API
```

| Part | Where |
|---|---|
| The API contract, which both sides follow | `packages/contracts/telemedicine-v1.yaml` |
| Client and response checks, generated from the contract | `src/api/generated` (never edit by hand) |
| Colours, type and spacing | `src/styles/tokens.css` |
| Screens | `src/app/patient`, `src/app/reception`, `src/app/clinician` |
| Video calls, and one adapter for each supplier | `src/video`, `mock-api/calls.ts`, `mock-api/video` |
| Stand-in API with made-up data | `mock-api` |
| Demo sign-in, to be deleted when a provider is chosen | `src/demo` |

**To change the look**, for example to match the Figma style guide, edit `src/styles/tokens.css`. Screens use
only the names in that file.

**To change the contract**, edit the YAML and run `npm run generate`. The mock checks every request and reply
against the contract, so it fails if the two disagree.

## Use the Java API

This saves what you do in PostgreSQL. You need Docker and Java 25, set up as in `apps/api/README.md`. Use one
window for the API and one for the web app:

```powershell
docker compose -f infrastructure/compose/compose.yaml up -d --wait   # from the repository root
cd apps/api
..\..\mvnw.cmd spring-boot:test-run
```

```powershell
cd apps/web
npm run dev:java
```

Everything works as with the mock except video calls, which say they aren't available. To test it in a browser,
start the API with `$env:DEMO_TODAY = "2027-01-07"`, then run `npm run build` and `npm run test:e2e:java`. The
tests add new made-up clinics and leave your own demo alone, unless you use the demo on that same date.

## Video calls

Book a video appointment as Amara, open **Go to video call**, then start the consultation and the call as Dr Shah
in a private window. With no video service running you get a practice call, which connects to nobody.

For real calls between two windows, download `livekit-server` from
<https://github.com/livekit/livekit/releases>, run it beside the app, and start the call again:

```powershell
.\livekit-server.exe --dev --bind 0.0.0.0
```

This uses LiveKit's public test keys and accepts connections from your whole network, so run it only on a
network you trust, and stop it when you finish. Browsers allow the camera only on `localhost` or over HTTPS.

No screen depends on one supplier. The API picks the first one that is working and tells the browser which kind
it is. If a call fails, the clinician chooses **Try another video service** or **Phone instead**, and the patient's
page follows. To try a failure, run two servers and stop the first during a call:

```powershell
.\livekit-server.exe --dev --bind 0.0.0.0 --port 7980 --udp-port 7983 --rtc.tcp_port 8083   # second window
$env:LIVEKIT_URLS = "http://127.0.0.1:7880,http://127.0.0.1:7980"; npm run dev
```

**To add a supplier**, add its connection to `CallConnection` in the contract, its server half beside
`mock-api/video/livekit.ts` and its browser half beside `src/video/livekit.ts`. The Java API will need the same
server half behind ADR-003's `VideoProvider`.

LiveKit calls are encrypted end to end, and a browser that cannot do that is refused. The API makes the key, so it
is hidden from the video supplier but not from this platform. There is no recording. This is a demonstration
using made-up data. It has not been assessed for real patients.

## Check it

```powershell
npm run lint
npm run typecheck
npm test                # the mock's rules, and dates
npx playwright install chromium   # once
npm run build
npm run test:e2e        # the whole journey in a real browser
```

The mock's tests do not test the Java API. It has its own tests in `apps/api`, which check every reply against
the same contract.

## Not built

- Reminders and messages. Reception is told to contact the patient after cancelling.
- Choosing between clinics, when a patient has several that take online bookings. The first one is used.
- An audit record of who joined a call, which belongs in the Java API. Captions, and a test on real phones.
- Patients cancelling online, and reception making a booking.
- A clinical safety check of the 999 and 111 wording, which is for the UK only.
