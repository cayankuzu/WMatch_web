# WMatch redesign QA

## Automated checks

This document is updated from the final local and production verification run before handoff.

| Check | Status |
| --- | --- |
| JavaScript syntax | Pass — `node --check` through UTF-8 stdin |
| Broken local routes and assets | Pass — 9 HTML files, local links and CSS URLs resolved |
| Local HTTP delivery | Pass — 16 route/asset requests returned HTTP 200 |
| Password validation | Pass — short, long, mismatch and valid cases |
| Root recovery redirect | Pass — project subpath, query and hash preserved |
| Verify/reset error states | Pass — title, panel, status and visibility contracts |
| Color contrast | Pass — minimum measured pair 4.51:1 |
| Desktop Figma structure | Pass — 1512/1320 spacing and component tokens mapped |
| Mobile Figma structure | Pass — 390/350 spacing and proportional mock mapped |
| 320–1440 px horizontal overflow | CSS stress rules implemented; runtime visual check unavailable in this session |
| Keyboard focus and navigation | Semantic/static pass; runtime tab-order check unavailable in this session |
| Reduced motion | Pass by implementation — autoplay omitted and transition duration suppressed |
| GitHub Pages production routes | Pass — build `1175343412` deployed commit `d7ee7b8`; all 11 route markers, 5 production assets and the custom 404 response passed |

## Required viewport matrix

- 320
- 360
- 390
- 430
- 768
- 1024
- 1280
- 1440
- 1512

## Manual account-dependent checks

- Supabase redirect allow-list
- Live verification email
- Live password recovery email and token
- Native application deep-link return
- App-store links when publication URLs exist

## Verification limitation

The in-app browser runtime had no connected browser and the standalone verification CLI was not installed. No Lighthouse score or browser screenshot is therefore claimed. Figma screenshots were used as the visual source of truth, while layout, route, state, contrast and network contracts were verified without a browser. Post-deploy HTTP verification passed on GitHub Pages.
