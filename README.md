# PortalTab

Multi-window ball physics using BroadcastChannel.

[Official challenge brief](https://geekhaven-scriptwars-2026.vercel.app/tasks/portal-tab)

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
2. In `loop()`, after a collision and valid destination are detected, the source clears ball ownership before posting the message. The receiver checks target ID and a bounded deduplication set. Reset broadcasts a request to clear peer balls. `beforeunload` sends bye and tears down listeners and timers.

### Limitations
Browser chrome offsets are estimates; browser zoom, OS window scaling, background throttling and unusual multi-monitor layouts may affect alignment. Distributed handoff is best-effort; a peer that closes during delivery may lose the ball. Reset recovers it. Physical cross-window transfer and heartbeat timing still require manual Chromium testing.

## Tests
```sh
node --check engine.js
node --check app.js
node test.js
```
Engine tests and DOM integration smoke checks passed in the development environment. A real Chromium executable was unavailable; physical pointer workflows, visual layout, browser console, and deployed behavior are not certified. DOM smoke checks use a simulated DOM, not a browser.

## Deployment
Import this repository into Vercel. Select **Other**, leave build command empty and serve the repository root. No environment variables. Alternatively deploy as any static HTTPS site. Open the deployed URL and manually verify the user stories; add a real screenshot or short recording and the deployed URL to this README.

## Submission status
Source implementation and local tests completed. Live deployment URL and actual screenshots are pending; no claim of final judging readiness. Verify organizer AI-assistance/disclosure rules before submitting. Implementation was AI-assisted.

Optional browser smoke script: install Playwright for Python and Chromium in your test environment (not application dependencies), start the local server, and run `python browser_smoke.py`. It captures a screenshot after interaction checks. This script is supplied but has not run successfully here because Chromium is missing.
