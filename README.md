# PortalTab

Multi-window ball physics using BroadcastChannel.

[Official challenge brief](https://geekhaven-scriptwars-2026.vercel.app/tasks/portal-tab)

## Working application

**[Open live demo](https://portaltab-nu.vercel.app)**

![PortalTab real Chromium screenshot](screenshot.jpg)

![Sender window after acknowledged handoff](screenshot-sender.jpg)

The two screenshots are separate real Chromium pages with controlled screen coordinates in the test harness.

[Passing browser and engine verification run](https://github.com/Gaushik2008/PortalTab/actions/runs/50660456288).

## Run locally
Open an HTTP server in the repository:
```sh
python3 -m http.server 8000
```
Visit http://localhost:8000. All application code is vanilla HTML, CSS and JavaScript; no runtime dependencies.

## Features and implementation
- Open the same origin in two separate browser windows. Move them side by side; keep their vertical viewports overlapping. Click Reset / Spawn Ball, then drag and release for velocity.
- Glowing edges indicate neighboring windows. Heartbeats every 250 ms expire after 1.5 s (plus next heartbeat interval). Left/right, top/bottom and multiple peers are supported.
- The animation uses requestAnimationFrame delta time, wall collision and browser geometry.

### Technical answers
1. The handoff message contains type, sender ID, intended peer ID, unique token and ball {x,y,vx,vy}. `Engine.transfer()` converts source local coordinates to shared screen coordinates and into destination coordinates. A destination 20 px lower receives y − 20. Handoff only happens when the receiving edge can fit the ball.
2. In `loop()`, after a collision and valid destination are detected, the source clears ball ownership before posting the message. The receiver checks target ID and a bounded deduplication set. A reset creates a globally ordered generation, rejects stale messages and clears peer ownership. Handoffs carry a unique token and retry until acknowledgement or a bounded timeout; duplicates are acknowledged without spawning again. `beforeunload` sends bye and tears down listeners and timers.

### Limitations
Browser chrome offsets are estimates; browser zoom, OS window scaling, background throttling and unusual multi-monitor layouts may affect alignment. Distributed handoff is best-effort; a peer that closes during delivery may lose the ball. Reset recovers it. Real Chromium horizontal and vertical cross-tab transfers and peer close were tested with controlled, simulated window geometry. Actual desktop window chrome and OS placement still require manual testing.

## Challenge acceptance evidence

| Area | Implementation |
|---|---|
| Physics | Delta-time canvas animation and click-and-flick |
| Peer discovery | BroadcastChannel heartbeats and geometry |
| Handoff | Coordinates and velocity preserved; acknowledgement plus deduplication |
| Peer loss | Heartbeat expiry and manual reset |
| Optional stories | Vertical handoff and multiple peers |

The passing verification run covers engine regressions, simulated DOM interactions, actual Chromium smoke tests and 390px layout overflow checks. See Limitations for remaining edge cases.

## Tests
```sh
node --check engine.js
node --check app.js
node test.js
```
Expanded engine tests, simulated DOM integration and real Chromium smoke checks passed on GitHub Actions. Browser smoke exercised the primary workflow, checked JavaScript console/page errors, and checked horizontal overflow at 390px. This is targeted verification, not proof of every possible browser/device combination.

## Judge demo (60 seconds)
Open peer window, arrange the windows side by side, wait for the overlapping edge to glow, then drag and release a ball toward it. The sent counter advances upon acknowledgement. Try vertical alignment and close the peer to observe timeout. Reset recovers an uncertain transfer.

## Verified regression coverage
376 vertical overlap offsets, generation ordering, invalid payload handling, simulated DOM handoff with acknowledgement and preserved velocity.

Run the optional DOM integration smoke test with Node.js and jsdom installed in the testing environment: `node dom_smoke.cjs`. This dependency is used only for tests, never by the application.

## Deployment
Import this repository into Vercel. Select **Other**, leave build command empty and serve the repository root. No environment variables. Alternatively deploy as any static HTTPS site. Current production URL: [https://portaltab-nu.vercel.app](https://portaltab-nu.vercel.app). Open it and verify the user stories after each deployment.

## Submission status
Source implementation, local tests, Chromium CI and screenshot evidence completed. Public Vercel application opened successfully in Chromium on 20 December 2026. Live page availability was verified; the detailed browser acceptance suite ran against the candidate source, not every production interaction. Verify organizer AI-assistance/disclosure rules before submitting. Implementation was AI-assisted.

Optional browser smoke script: install Playwright for Python and Chromium in your test environment (not application dependencies), start the local server, and run `python browser_smoke.py`. It captures a screenshot after interaction checks. The script passed in GitHub Actions; local execution requires a supported Chromium installation.

## Quality sprint changes

Handoffs use a generation-scoped monotonic transfer sequence so delayed duplicates cannot resurrect a ball. If multiple peers are eligible, the closest aligned edge wins deterministically. All peer windows must load the same release (channel v3). Added delayed transfer replay regression.

New browser regression checks are included in the verification workflow. Test results for these changes should be confirmed against the associated commit before submission.
