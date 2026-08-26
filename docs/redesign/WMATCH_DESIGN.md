# WMatch final web design

## Approved direction

The implemented direction follows the final approved Figma redesign: a minimal, airy product-proof landing with a real clickable application mock. Earlier dark and highly cinematic explorations were intentionally superseded after direct feedback that the website felt crowded and difficult to understand.

The final hierarchy is deliberately short:

1. Minimal navigation
2. One clear product statement
3. A real, interactive application mock
4. Three factual product steps
5. Legal and source attribution footer

## Figma references

- Desktop landing: node `98:11`, 1512 px target.
- Mobile landing: node `99:11`, 390 px target.
- Web utility system: page `141:2`.
- Privacy frame: node `142:2`.
- Password reset ready state: node `142:220`.

## Tokens

- Canvas: `#FAFAF8`
- Surface: `#FFFFFF`
- Subtle surface: `#F3F3EF`
- Muted control: `#E7E7E1`
- Primary text: `#111211`
- Secondary text: `#6D6F69`
- Border: `#D6D7D1`
- Primary action: `#D90416`
- Typeface: Inter, 400–800
- Desktop content width: 1320 px
- Utility content width: 1272 px

CSS custom properties map these Figma tokens into the native static-site styling system. The landing and utility pages share the same brand lockup, buttons, focus treatment, typography and responsive rules.

## Interaction

- The real Watch capture transitions to the real Match empty-state capture.
- Hover and keyboard focus reveal the alternate screen immediately.
- Hover and keyboard focus provide a video-like two-screen transition without an autoplay loop.
- The mock opens the supplied WMatch Figma Make URL.
- `prefers-reduced-motion` disables automatic cycling and effectively removes animation duration.

## Responsive behavior

- Desktop reproduces the 1512 px Figma spacing and 1320 px stage.
- Mobile reproduces the 390 px frame with 20 px gutters and stacked product steps.
- Intermediate and 320 px stress widths scale the mock proportionally instead of causing horizontal overflow.
