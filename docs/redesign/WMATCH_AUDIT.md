# WMatch web audit

## Repository and deployment

- Stack: static HTML, CSS and browser JavaScript; no framework migration is necessary.
- Production repository: `cayankuzu/WMatch_web`.
- Default and deployment branch: `main`.
- Hosting: GitHub Pages from the repository root with HTTPS enabled.
- Production base URL: `https://cayankuzu.github.io/WMatch_web/`.
- The mobile application contract already points to this base URL and the `/auth/verify/` and `/auth/reset-password/` paths.

## Preserved functional routes

- `/`
- `/privacy.html`
- `/terms.html`
- `/child-safety.html`
- `/account-deletion.html`
- `/auth/verify/`
- `/auth/reset-password/`

## Completed missing routes

- `/support.html`
- `/404.html`

## Functional constraints

- `assets/app.js` retains the Supabase OTP/session exchange, verification and recovery flows.
- Password validation remains 8–72 characters with matching confirmation.
- Root-level auth query/hash fallback remains intact.
- Support, privacy and safety email addresses remain runtime-configurable.
- Store URLs are still not published; the landing therefore presents a truthful “Yakında” state without false store badges.
- No analytics implementation was present and none was invented.

## Source findings

- The previous landing was a policy/support dashboard rather than the approved product landing.
- The previous visual system was dark, gradient-heavy and unrelated to the final approved light Figma direction.
- Auth copy used ASCII Turkish; production copy now uses Turkish characters.
- The repository initially had no production image or font assets.
- `.codex/` contains local Figma execution state and is intentionally excluded from Git.

## External checks that remain account-dependent

- Supabase Dashboard redirect allow-list cannot be read from this repository. It must include the production verification and password-reset URLs.
- iOS universal links require a valid root-domain `apple-app-site-association` file if that flow is enabled; this is maintained outside this repository.
