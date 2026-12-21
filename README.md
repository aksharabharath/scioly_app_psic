# Pip — Science Olympiad Learning Coach

Browser + Node app for **Science Olympiad Division B** practice, with an interactive **Series Circuits** lab (deterministic meter math) and guided lessons across official-style events. Circuit math follows [OpenStax Physics](https://openstax.org/books/physics/pages/19-2-series-circuits).

## Run locally

Use **Node.js 22.13 or newer**. The browser frontend, Node HTTP server, and SQLite accounts run without installing dependencies.

```sh
cd scioly_app_psic
node server.mjs
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317). **Signed-out visitors can browse the Division B lesson catalog** and use **Try Circuit Lab (guest)** (or `/#guest/circuit`) without an account. Sign in on the full local server to open lessons, save progress, and use optional Deepgram/Fireworks features. Progress is stored in `.data/circuit-lab.sqlite` unless you set `CIRCUIT_LAB_DB`. Set `PORT` to change the port. The server listens on loopback.

## Vercel guest preview

Vercel can host the static UI plus two guest APIs (`/api/guest/config` and `/api/guest/diagnose`) without deploying the SQLite account server. In this **guest-only deployment**:

- Visitors can browse the public Division B catalog and use the **Series Circuits** guest demo.
- Guest tutoring is text-first. Guest mode does not use the hosted Deepgram voice features.
- Meter readings are calculated by Pip's code. Explanation checking uses local rules unless a server-side `FIREWORKS_API_KEY` is configured.
- Sign-in, registration, authenticated lessons, and saved progress are **not available**.

The other lesson cards remain browseable, but starting those lessons requires the full local Node server and an account. See [docs/process/VERCEL_GUEST_DEPLOY.md](docs/process/VERCEL_GUEST_DEPLOY.md) for deployment configuration and verification steps. Vercel Preview deployments may be protected by Deployment Protection; a browser or authenticated CLI request may be required to test them.

## Progress and practice

The public catalog and authenticated dashboard list **25 lessons across the [23 official 2027 Division B events](https://www.soinc.org/events/2027-division-b-events)**. Each event has a starter problem and a second case. Circuit Lab also has two interactive investigations on the full local server. Completion records practice, not mastery or tournament readiness. Follow an event's official link for its full scope.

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

With Fireworks configured, the app sends the visible context and up to four recent exploration turns with a follow-up. The last eight visuals stay in memory during exploration. The server accepts a limited set of shapes, connections and labels. The browser draws them locally. Generated sketches are approximate and can contain mistakes. Diagram exploration and authenticated coach routes are not part of the Vercel guest-only deployment.

## Optional DeepSeek via Fireworks

Copy `.env.example` to `.env`, set `FIREWORKS_API_KEY` in that local file, then run:

```sh
node --env-file=.env server.mjs
```

On the full local server, Circuit Lab uses DeepSeek via Fireworks automatically when the key is configured. The Vercel guest API can also use Fireworks if `FIREWORKS_API_KEY` is configured in the Vercel project's server-side environment variables. Fireworks hosts DeepSeek V4.1 Flash for this app and receives the student's input, lesson stage, and current circuit. It can return a lesson classification along with a title, learner instructions, Pip's reply, a component to point to, and changes to valid circuit parameters. For example, after revealing the meters, try **Show me a 9 volt battery with two 30 ohm resistors.** The renderer owns the wiring and meter calculations. The built-in classifier handles the lesson without a key and takes over if the provider is unavailable. [Fireworks model card](https://fireworks.ai/models/deepseek-ai/deepseek-v4p1-flash-1017)

## Deepgram voice (authenticated local sessions)

Set `DEEPGRAM_API_KEY` in the same local `.env` file and restart with the command above. For Tailscale Serve, set `CIRCUIT_LAB_HTTPS_ORIGIN` to the HTTPS origin. The server sends each recorded clip to [Nova-3](https://developers.deepgram.com/reference/speech-to-text/listen-pre-recorded) and Pip's lines to [Aura-2 Helena](https://developers.deepgram.com/reference/text-to-speech/speak-request) (`aura-2-helena-en`). The server streams 24 kHz mono PCM to Web Audio. Playback begins as samples arrive, while the browser queues later sentences. The tutor still waits for a complete Fireworks JSON response before synthesizing generated replies. Pip uses the returned waveform and estimated speech sounds to animate the mouth. Browser speech synthesis is a fallback if hosted playback fails. These hosted voice features are not enabled in guest mode or on the Vercel guest-only deployment.

[Deepgram pay-as-you-go prices](https://deepgram.com/pricing) checked December 12, 2026 were $0.0043 per submitted minute for prerecorded Nova-3 English and published per-character rates for Aura-2 TTS (model `aura-2-helena-en`). Recent speech clips (up to 12) stay in tab memory for replay until eviction, account change or reload.

## Account and voice data (local server)

Create a local username and password in **Sign in → Create account** when registration is open. The server stores salted password hashes, hashed session tokens, and per-account lesson completions in SQLite. The app does not persist predictions, transcripts, or recordings in that database. Browser speech recognition may process audio through the browser's speech service. DeepSeek via Fireworks and Deepgram send lesson input to their respective providers while those features are enabled. API keys and the database are excluded from Git. The Vercel guest-only deployment does not provide account creation or saved progress.

Open **Privacy & Safety** in the header anytime. Before your first **Start session** in a visit, the app shows the same notice (in memory only—not stored as consent). See [docs/safety/PRIVACY_AND_SAFETY.md](docs/safety/PRIVACY_AND_SAFETY.md) for data flows, demo risks, and safe-use guidance.

## Files

- `server.mjs` serves the frontend and handles answer interpretation.
- `accounts.mjs` manages the SQLite database, sign-in, and progress.
- `transcribe.mjs` forwards speech detected during active authenticated lessons to Deepgram.
- `public/app.js` runs the lesson, and `public/diagram.js` renders the circuit.
- `public/character.js` animates Pip and `public/voice.js` handles speech.
- `api/guest/` contains the Vercel guest-only API entry points; shared handler logic lives in `lib/`.

## Temporary full-server demo (Cloudflare Quick Tunnel)

Run `cloudflared tunnel --url http://127.0.0.1:4328 --no-autoupdate --protocol http2 --edge-ip-version 4`. In a second terminal inside this folder, replace the sample origin below with the exact HTTPS origin printed by cloudflared.

```sh
PORT=4328 CIRCUIT_LAB_HTTPS_ORIGIN=https://example.trycloudflare.com node --env-file=.env server.mjs
```

Keep both processes running. This instance shares the default SQLite database with the local app. Anyone with the public URL can browse lesson previews. **Registration is closed by default** on a public HTTPS origin; existing accounts can still sign in. Set `CIRCUIT_LAB_REGISTRATION=open` only if you intentionally want new signups during the demo. Stop the tunnel after the demo. Restarting the Quick Tunnel changes its URL, so update the origin and restart the demo server too.

## Access boundaries

The browser loads static files from `public/`. It renders the exercises and has the answer keys, so scores are for practice. On the full local server, Node handles sign-in, account-scoped progress and provider calls on loopback. The server keeps API keys and SQLite outside the static directory. The Vercel guest-only deployment exposes only the two guest API routes and does not deploy the SQLite account server.

**Registration:** On local loopback (no public HTTPS origin), signup stays **open** by default. On a public HTTPS full-server demo (`CIRCUIT_LAB_HTTPS_ORIGIN` such as `*.trycloudflare.com`), signup is **closed** by default. Override with `CIRCUIT_LAB_REGISTRATION=open` or `closed` in any environment. Login always works for existing accounts when credentials are valid on a full-server deployment.

Keep the Tailnet instance private and never publish it using Funnel. Each full server limits combined login and signup attempts to 8 per client and 60 total per minute, and paid provider routes to 60 per signed-in account and 180 total per minute. These in-memory limits reset when the server restarts. **They throttle request rate only; they do not cap Fireworks or Deepgram spending.** Set provider-side budgets and alerts for demos. Run `node --test access.test.mjs` to check the account and limit policies.

To restrict even the preview to named visitors, use a managed hostname with [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/).

## PSIC research and evidence

For the 2027 Presidential Super Intelligence Challenge (Standard Track):

| Topic | Document |
|-------|----------|
| Research question | [docs/research/objective/research_question.md](docs/research/objective/research_question.md) |
| Why the problem matters (evidence chains) | [docs/research/objective/OBJECTIVE_AND_EVIDENCE.md](docs/research/objective/OBJECTIVE_AND_EVIDENCE.md) |
| Interview records and findings | [docs/evidence/interview_record_index.md](docs/evidence/interview_record_index.md) |
| Synthetic grading benchmarks | [docs/evidence/accuracy_benchmark.md](docs/evidence/accuracy_benchmark.md) |
| Submission documentation audit | [docs/submission/FINAL_DOCUMENTATION_AND_RUBRIC_AUDIT.md](docs/submission/FINAL_DOCUMENTATION_AND_RUBRIC_AUDIT.md) |

Qualitative work in this repository is based on **two** retained interviews (one coach paraphrase, one student post-use on 2026-12-14). It does **not** establish measured learning gains or representative Division B behavior.
