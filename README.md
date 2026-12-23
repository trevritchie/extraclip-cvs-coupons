# ExtraClip for CVS Coupons

A minimal Manifest V3 browser extension (vanilla JavaScript, no build step) that adds a single toolbar button to clip every unclipped ExtraCare **"Send to card"** coupon on `https://www.cvs.com/extracare/home/` and CVS ExtraCare deals/coupons subpages.

## What It Does

- Runs **only** when you explicitly click the extension toolbar button (`activeTab` + `scripting` permissions only).
- Uses fast instant-jump scroll discovery with cached open shadow-root queries to trigger lazy-loaded coupons, and jumps directly to **"Load more"** / **"Show more"** buttons (`MutationObserver` settle) while ignoring `"Show more details"` toggles.
- Finds visible buttons whose text or `aria-label` matches **"Send to card"** (case-insensitive), excluding tab controls and already-clipped states like **"On card"** or **"Sent to card"**.
- Uses **confirmation-driven adaptive pacing (AIMD)**: waits for each button to actually leave `"Send to card"` (`MutationObserver` + fast polling), gently tightens the gap on clean streaks, and doubles the gap with a brief cooldown when a deal error occurs.
- Verifies every click outcome: unconfirmed or failed clicks (such as `"We're currently fixing an issue with this deal or reward."`) are counted as **Failed** instead of Clipped. Already-on-card coupons are ignored from **Failed** and recorded separately in telemetry.
- Stops cleanly after **3 consecutive** deal errors/unconfirmed clicks, or if CVS shows a **coupon limit banner**, **login redirect/prompt**, **CAPTCHA/security check**, or **error modal**.
- Displays a lightweight floating status toast in the bottom-right corner with live **Clipped / Remaining / Failed** counts and a final summary, plus a benchmark report (`[ExtraClip for CVS Coupons] Run benchmark`, also saved at `window.__cvsCouponClipperLastReport`) in DevTools Console.

## Permissions & Privacy

- **`activeTab`**: Grants temporary access to the active tab only after you click the toolbar icon.
- **`scripting`**: Injects `content.js` into that tab on demand.
- No `host_permissions`, no `storage`, no background credential handling, no auto-login, and no external network requests.

## Load Unpacked (Chrome / Brave)

1. Clone or download this repository:
   ```bash
   git clone https://github.com/trevritchie/extraclip-cvs-coupons.git
   ```
2. Open your browser's extensions page:
   - **Chrome**: `chrome://extensions`
   - **Brave**: `brave://extensions`
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked**.
5. Select the `extraclip-cvs-coupons` folder.
6. *(Optional)* Pin **ExtraClip for CVS Coupons** from the Extensions menu so it is one click away.

## Usage

1. Sign in to your CVS account and open `https://www.cvs.com/extracare/home/` (or any CVS ExtraCare deals/coupons subpage).
2. Click the **ExtraClip for CVS Coupons** toolbar icon.
3. Watch progress in the bottom-right toast.
4. To stop early, click **Stop** in the toast or click the toolbar icon again.

## Troubleshooting

> **403 / Access Denied on login or ExtraCare:** CVS frequently blocks VPN exit IPs. If logging in or loading `cvs.com` returns `403` / Access Denied, try **disabling your VPN** for `cvs.com` and reloading the page.

## Updating Selectors

All CSS selectors, URL patterns, regexes, and timing settings live in the single `SELECTORS` config object at the top of [`content.js`](content.js) so they can be inspected and updated easily if CVS changes its DOM.

## Project Files

- `manifest.json`: Manifest V3 extension definition (`activeTab` and `scripting` permissions only).
- `background.js`: Stateless MV3 service worker that injects `content.js` on toolbar click.
- `content.js`: Single-config discovery, adaptive clipping, safety checks, Shadow DOM toast, and telemetry.
- `icons/`: Toolbar and extension PNG icons (`16x16`, `48x48`, `128x128`).

## Disclaimer & License

This project is an independent utility and is not affiliated with or endorsed by CVS Health.

Licensed under the [MIT License](LICENSE).
