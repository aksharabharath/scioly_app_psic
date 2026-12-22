# Pip — Science Olympiad Learning Coach

Browser + Node app for **Science Olympiad Division B** practice, with an interactive **Series Circuits** lab (deterministic meter math) and guided lessons across official-style events. Circuit math follows [OpenStax Physics](https://openstax.org/books/physics/pages/19-2-series-circuits).

## Run locally

Use **Node.js 22.13 or newer**. The browser frontend, Node HTTP server, and SQLite accounts run without installing dependencies.

```sh
cd scioly_app_psic
node server.mjs
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317). **Signed-out visitors can browse the Division B lesson catalog** and use **Try Circuit Lab (guest)** (or `/#guest/circuit`) without an account. Sign in on the full local server to open lessons, save progress, and use optional hosted voice or external AI when explicitly enabled (see **Privacy feature gates** below). Progress is stored in `.data/circuit-lab.sqlite` unless you set `CIRCUIT_LAB_DB`. Set `PORT` to change the port. The server listens on loopback.

**Guest Circuit Lab with external AI off (recommended for demos):** run `node server.mjs` with no `PIP_EXTERNAL_AI` and no `FIREWORKS_API_KEY`. Guest explanation checking uses **local rules** (`grading.mjs`); meters always use Pip’s simulation code.

## Vercel guest preview

Vercel can host the static UI plus guest APIs (`/api/guest/config`, `/api/guest/diagnose`) and, when configured, account routes on the same origin. On the audited public host (**pipscioly.vercel.app**, 2026-12-21):

- Visitors can browse the Division B catalog and use the **Series Circuits** guest demo without an account.
- Guest tutoring is **text-only** on the guest path. Guest mode does not use hosted Deepgram voice features (`aiAvailable: false` on spot-check).
- Meter readings are calculated in the browser. Guest explanations are sent to **`POST /api/guest/diagnose`** for classification; **`local` rules** apply when external AI is off (default on audited production).
- **Sign-in** may appear on the combined host; **`GET /api/account`** can return `registrationOpen: false`. Guest diagnoses are **not** stored in the account database.

The other lesson cards remain browseable; **interactive guest access is Series Circuits only**. Full interactives (e.g. Switches), saved progress, and optional voice require the full local server and/or signed-in accounts. See [docs/process/VERCEL_GUEST_DEPLOY.md](docs/process/VERCEL_GUEST_DEPLOY.md) for deployment configuration and verification steps. Vercel Preview deployments may be protected by Deployment Protection; a browser or authenticated CLI request may be required to test them.

## Progress and practice

The catalog covers **[23 official 2027 Division B events](https://www.soinc.org/events/2027-division-b-events)** (`tests/catalog-lessons.test.mjs`): each event has a guided multiple-choice lesson with a starter problem and a transfer case. Circuit Lab adds **two interactive investigations** (Series and Switches) on the full local server—**23 event lessons + 2 interactives**, not 25 separate event slots. Completion records practice, not mastery or tournament readiness. Follow an event's official link for its full scope.

## Local full-server walkthrough: Series Circuits

The following walkthrough describes the **full local server** experience. The Vercel guest preview supports the Series Circuits guest demo only; it does not provide accounts, saved progress, hosted voice, or the other authenticated investigations.

1. Enter **A, because the resistor uses up some current.** Pip adds meters on both sides of the resistor. Both read **0.20 A**.
2. Enter **Make the second resistor 30 ohms.** The switch to 40 Ω total lowers both readings to **0.15 A**. You can make the same change with the 30 Ω button.
3. Select **Try a fresh circuit**. Enter **Same at both because there is one path.** Open your review card from the recap.
4. On the full local server, start the next session. Enter **Neither point has current because the open switch breaks the path.** Toggle the switch to compare the open and closed readings.
5. To see the other teaching path, restart and enter **A because it is closer to the battery.** Pip swaps the resistors to test your reasoning. A bare **A** gets a follow-up question.

In authenticated local sessions, Pip can speak first. Wait for **Listening**, then talk normally. After about 0.7 seconds of silence the browser sends the utterance to Deepgram when configured. **You said** shows the transcript. The mic pauses during playback, while waiting for an answer and when the page is hidden. **Mute** discards unfinished speech. The speaker on Pip controls playback independently. **End session** releases the mic. Guest sessions are text-only.

## Guided help (full local server)

Try **What is an alveolus?** and **What surrounds it?** in Anatomy and Physiology. The diagram follows the [NIH explanation of gas exchange](https://www.nhlbi.nih.gov/health/lungs/respiratory-system). Say **I have no clue** or use **I don’t know this at all** to open a tutorial. Say **next**, **back** or **repeat**. Only answers count toward completion. Other event tutorials use three short steps generated from lesson content, with local explanations when the model is unavailable.

## Explore a question (full local server)

During an authenticated lesson say **Draw a cross section of a leaf** or choose **Draw this for me**. Tap a numbered part or a diagram node for details. Try **How does that work differently in cacti?** and then **Return to lesson**. While exploring, **Previous** revisits the prior visual. During a tutorial, **Move on to the next thing** advances one step. Exploring does not earn credit or replace a saved answer.

When external AI is enabled and configured, the app sends the visible context and up to four recent exploration turns with a follow-up. The last eight visuals stay in memory during exploration. The server accepts a limited set of shapes, connections and labels. The browser draws them locally. Generated sketches are approximate and can contain mistakes. Diagram exploration and authenticated coach routes are not part of the Vercel guest-only deployment.

## Privacy feature gates (default off)

External processing is **disabled unless an operator explicitly enables it** (`lib/privacy-features.mjs`). Setting an API key alone does **not** turn features on.

| Gate | Also requires | What it controls |
|------|----------------|------------------|
| `PIP_EXTERNAL_AI=enabled` | `FIREWORKS_API_KEY` | Fireworks/DeepSeek for `/api/coach`, `/api/diagnose`, `/api/guest/diagnose` when the client requests AI |
| `PIP_HOSTED_VOICE=enabled` | `DEEPGRAM_API_KEY` | Server `/api/transcribe` and `/api/speech` (Deepgram Nova-3 STT, Aura-2 Helena TTS) |
| `PIP_BROWSER_SPEECH=enabled` | (browser support) | Client Web Speech API recognition (`/api/config` exposes availability) |

Copy `.env.example` to `.env`, uncomment only what you need, then:

```sh
node --env-file=.env server.mjs
```

With gates unset or `disabled`, Pip uses **authored keys**, **local Circuit Lab rules**, and authored fallbacks for coach routes. See [docs/safety/PRIVACY_AND_SAFETY.md](docs/safety/PRIVACY_AND_SAFETY.md).

## Optional DeepSeek via Fireworks

When **`PIP_EXTERNAL_AI=enabled`** and **`FIREWORKS_API_KEY`** are both set, authenticated Circuit Lab and coach routes may call Fireworks (**DeepSeek V4.1 Flash**). The Vercel guest API uses the same gate plus key. Fireworks receives lesson stage, student text, and circuit context for JSON classification or tutoring. The renderer still owns wiring and meter math; local `grading.mjs` remains the fallback. [Fireworks model card](https://fireworks.ai/models/deepseek-ai/deepseek-v4p1-flash-1017)

## Deepgram voice (authenticated local sessions)

When **`PIP_HOSTED_VOICE=enabled`** and **`DEEPGRAM_API_KEY`** are both set, signed-in sessions can use hosted transcription and TTS ([Nova-3](https://developers.deepgram.com/reference/speech-to-text/listen-pre-recorded), [Aura-2 Helena](https://developers.deepgram.com/reference/text-to-speech/speak-request)). For Tailscale Serve, set `CIRCUIT_LAB_HTTPS_ORIGIN` to the HTTPS origin. Browser `speechSynthesis` is a separate fallback if hosted playback fails. **Guest mode and Vercel guest preview do not use hosted voice.**

[Deepgram pay-as-you-go prices](https://deepgram.com/pricing) checked December 12, 2026 were $0.0043 per submitted minute for prerecorded Nova-3 English and published per-character rates for Aura-2 TTS (model `aura-2-helena-en`). Recent speech clips (up to 12) stay in tab memory for replay until eviction, account change or reload.

## Account and voice data (local server)

Create a local username and password in **Sign in → Create account** when registration is open. The server stores salted password hashes, hashed session tokens, and per-account lesson completions in SQLite. The app does not persist predictions, transcripts, or recordings in that database. Browser speech recognition (when `PIP_BROWSER_SPEECH=enabled`) may process audio through the browser vendor. DeepSeek via Fireworks and Deepgram send lesson input only when their respective gates and keys are enabled. API keys and the database are excluded from Git. The Vercel guest-only deployment does not provide account creation or saved progress.

Open **Privacy & Safety** in the header anytime. Before your first **Start session** in a visit, the app shows the same notice (in memory only—not stored as consent). See [docs/safety/PRIVACY_AND_SAFETY.md](docs/safety/PRIVACY_AND_SAFETY.md) for data flows, demo risks, and safe-use guidance.

## Testing and validation

There is **no separate production build**—the app runs directly with Node 22.13+.

```sh
npm test                              # unit/integration tests under tests/ (node --test)
npm run benchmark                     # 44-case Circuit Lab classifier (development suite)
npm run benchmark:holdout             # 16-case diagnostic/regression suite

# Browser E2E (requires `npm install` for Playwright once; server on 127.0.0.1:4317)
npm run test:guest-nav
npm run test:circuit-lab-ui
```

Playwright tests are **not** part of `npm test` so CI/local runs stay fast without a browser.

## Repository layout

| Path | Role |
|------|------|
| `server.mjs` | Local HTTP server (static `public/` + API); excluded from Vercel |
| `accounts.mjs`, `access.mjs`, `grading.mjs`, `exploration.mjs`, `transcribe.mjs` | Shared backend modules also used by `lib/` and Vercel serverless |
| `public/` | Browser assets and frontend modules |
| `lib/` | Shared server handler logic (guest, coach, diagnose, voice) |
| `api/` | Vercel serverless entry points |
| `tests/` | `node --test` suites; `tests/browser/` Playwright E2E |
| `scripts/` | Standalone grading benchmarks (`npm run benchmark`) |
| `docs/` | Safety, validation, public technical evidence (`docs/evidence/*.md`), deployment runbooks |

Key frontend files: `public/app.js`, `public/diagram.js`, `public/character.js`, `public/voice.js`.

## Temporary full-server demo (Cloudflare Quick Tunnel)

Run `cloudflared tunnel --url http://127.0.0.1:4328 --no-autoupdate --protocol http2 --edge-ip-version 4`. In a second terminal inside this folder, replace the sample origin below with the exact HTTPS origin printed by cloudflared.

```sh
PORT=4328 CIRCUIT_LAB_HTTPS_ORIGIN=https://example.trycloudflare.com node --env-file=.env server.mjs
```

Keep both processes running. This instance shares the default SQLite database with the local app. Anyone with the public URL can browse lesson previews. **Registration is closed by default** on a public HTTPS origin; existing accounts can still sign in. Set `CIRCUIT_LAB_REGISTRATION=open` only if you intentionally want new signups during the demo. Stop the tunnel after the demo. Restarting the Quick Tunnel changes its URL, so update the origin and restart the demo server too.

## Access boundaries

The browser loads static files from `public/`. It renders the exercises and has the answer keys, so scores are for practice. On the full local server, Node handles sign-in, account-scoped progress and provider calls on loopback. The server keeps API keys and SQLite outside the static directory. The Vercel guest-only deployment exposes only the two guest API routes and does not deploy the SQLite account server.

**Registration:** On local loopback (no public HTTPS origin), signup stays **open** by default. On a public HTTPS full-server demo (`CIRCUIT_LAB_HTTPS_ORIGIN` such as `*.trycloudflare.com`), signup is **closed** by default. Override with `CIRCUIT_LAB_REGISTRATION=open` or `closed` in any environment. Login always works for existing accounts when credentials are valid on a full-server deployment.

Keep the Tailnet instance private and never publish it using Funnel. Each full server limits combined login and signup attempts to 8 per client and 60 total per minute, and paid provider routes to 60 per signed-in account and 180 total per minute. These in-memory limits reset when the server restarts. **They throttle request rate only; they do not cap Fireworks or Deepgram spending.** Set provider-side budgets and alerts for demos. Run `node --test tests/access.test.mjs` to check the account and limit policies.

To restrict even the preview to named visitors, use a managed hostname with [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/).

## Documentation and limitations

| Topic | Document |
|-------|----------|
| Privacy and data flows | [docs/safety/PRIVACY_AND_SAFETY.md](docs/safety/PRIVACY_AND_SAFETY.md) |
| Synthetic grading benchmarks | [docs/evidence/accuracy_benchmark.md](docs/evidence/accuracy_benchmark.md) |
| Benchmark methodology | [docs/validation/GRADING_BENCHMARK.md](docs/validation/GRADING_BENCHMARK.md) |
| Independent synthetic evaluation | [docs/validation/independent_evaluation/](docs/validation/independent_evaluation/) |
| Automated test summary | [docs/evidence/testing_summary.md](docs/evidence/testing_summary.md) |
| Private research policy | [docs/research/PRIVATE_RESEARCH_GUIDE.md](docs/research/PRIVATE_RESEARCH_GUIDE.md) |

**Limits:** Circuit Lab explanation checking is validated with **developer-written synthetic** answer suites and automated tests—not on real student responses in production. Lesson completion flags record that a practice path was finished; they do **not** measure mastery, competition readiness, or learning gains. Optional external AI and voice require explicit operator configuration (`lib/privacy-features.mjs`, `.env.example`).
