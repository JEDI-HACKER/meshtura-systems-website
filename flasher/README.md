# Meshtura Flasher — published page

Built 2026-12-05 as a preview for Jay's approval, then published to the live
site the same day on his word, at
https://jedi-hacker.github.io/meshtura-systems-website/flasher/
(page version `flasher-1`). The untouched preview remains in
`../flasher-preview/`. `quiet.html` was not changed.

## What it is

`index.html` — a single self-contained page that flashes Meshtura firmware to
an ESP board from Chrome on a laptop, using the Web Serial API and the
open-source **esptool-js 0.5.7** library, vendored locally in `vendor/`
(`esptool-js.bundle.js`, fetched from the npm registry, Apache-2.0 — licence
in `vendor/esptool-js-LICENSE.txt`). No CDN is used at runtime.

Flow: pick a build → Connect (reads chip model + MAC) → "Erase and flash"
(full chip erase, full image written at 0x0, every block checksummed by the
loader as it writes, then a hard reset). The firmware file's SHA-256 is
re-checked in the browser against the on-page manifest before anything is
written, and the page warns if the connected chip does not match the build
chosen. A plain-words status line, progress bar and a visible log console
cover every step.

After any attempt (success or fail) the page builds a **flash report**:
date/time, page version (`flasher-1`), browser, chip + MAC, build,
file name, size, SHA-256, result, and the full log. "Download report" saves a
.txt; "Email report to Meshtura" opens the visitor's own mail app via
`mailto:meshturasystems@gmail.com` with subject
`Flasher report — <build> — <success/failed>`. If the log is too long for a
mailto link (>1500 chars of report), the email carries a summary and the page
tells the user to attach the downloaded report file. **Nothing is sent
silently** — the page says so in plain words.

## Firmware included (copies in `firmware/`, originals unmoved)

**How the firmware reaches the site:** the GitHub publishing route used for
this website only carries UTF-8 text — it refuses binary files outright (the
same reason the homepage itself is shipped as text parts). So in the repo,
each firmware file travels as base64 text parts named
`<file>.b64-<i>.txt` (2,100,000-character chunks) alongside nothing else;
the `.bin` files in this local folder are the masters the parts were made
from. The published page fetches the parts, joins and decodes them, and
checks the result against the build's size and SHA-256 fingerprint before
anything is flashed — so what reaches the board is byte-for-byte the master
file, verified in the browser.

| Build | Source project |
|---|---|
| Meshtura Star v0.1.3 (Heltec V3) | meshtura-star/heltec-v3 |
| Meshtura Star v0.1.1 (XIAO ESP32-S3) | meshtura-star/xiao-esp32s3 |
| Meshtura Duo MC v0.3 | meshtura-combined-node/package |
| Meshtura Duo MT v0.1 (full merged image) | meshtura-duo-mt/package |
| Meshtura Bot Duo v0.3 | meshtura-bot-duo/package |
| Meshtura CYD Messenger v0.1 (ILI9341 + ST7789) | meshtura-cyd-messenger/release |
| Meshtura CYD Bot v0.1 (ILI9341 + ST7789 combined) | meshtura-cyd-bot/release |
| Meshtura Tab5 full app v0.4 | meshtura-tab5 |
| Meshtura Core v1.0 | meshtura-tab5-basic |
| Meshtura-tastic v1.0 | meshtura-tastic-tab5 |
| Meshtura C6L Dual v0.2 | meshtura-c6l-dual/package |

Notes on choices:
- **Duo MT**: the `.factory.bin` name only matters to the Meshtastic flasher;
  our own flasher writes at 0x0 itself, so the full merged image
  (`meshtura-duo-mt-v0.1-merged.bin`, same build) is used.
- **Star XIAO**: v0.1.3 was a Heltec-only rebuild; the latest XIAO file is
  v0.1.1-merged (which already carries the merged/boot-note fixes), so that
  is what is included.
- **Bot Duo** lives in `~/workspace/meshtura-bot-duo/` (not `meshtura-bot-node/`).
- Nothing was ambiguous enough to need a "coming soon" entry — all 13 picker
  entries map to real files, verified below.

Sizes and SHA-256 for every file are in the manifest table on the page itself
and were machine-checked against the copied files (all match).

## Verification done (2026-12-05)

- Page served locally over HTTP: page, vendor bundle and firmware files all
  load (HTTP 200); firmware bytes served hash identically to the manifest.
- Inline script passes `node --check`; the vendored bundle imports cleanly
  and exports `ESPLoader` / `Transport`.
- All 13 manifest entries machine-checked against the copied files: size and
  SHA-256 all match.
- Report builder dry-run in Node with sample data produced the correct
  report text (all fields + log).

## Honest limits

- **No real flash was performed** — there is no board attached to this
  machine. The first real test is Jay flashing a board with the preview open
  in Chrome.
- Chrome (or another Chromium browser with Web Serial) on a laptop/desktop
  only. Phones and other browsers get a plain "use Chrome on a laptop"
  message and the Connect button is disabled.
- The page must be served over HTTPS (or localhost) for Web Serial to be
  available — fine once it sits on the GitHub Pages site.
- Writing uses esptool-js `writeFlash` with flash size/mode/frequency set to
  "keep", so the merged images are written byte-for-byte as built; erase is a
  full-chip erase (`eraseAll`), which for the C6L's 16 MB full-chip image is
  exactly what that package expects.
- The email report needs the visitor's own tap on send in their mail app;
  there is no silent sending, and long logs need the downloaded .txt attached.
