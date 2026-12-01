---
version: alpha
name: iSellForYou Growth Dark
description: A high-contrast dark growth-marketing system with neon lime emphasis and crisp editorial typography.
colors:
  primary: "#CBF68B"
  secondary: "#F4F5F0"
  tertiary: "#172010"
  neutral: "#090B09"
  surface: "#11150F"
  on-surface: "#F4F5F0"
  error: "#FF6B6B"
  border-subtle: "#E1EFD421"
  glow-soft: "#CBF68B55"
typography:
  headline-display:
    fontFamily: Geist
    fontSize: 98px
    fontWeight: 500
    lineHeight: 100.45px
    letterSpacing: -6.468px
  headline-lg:
    fontFamily: Geist
    fontSize: 63px
    fontWeight: 500
    lineHeight: 65.72px
    letterSpacing: -3.41px
  headline-md:
    fontFamily: Geist
    fontSize: 41px
    fontWeight: 500
    lineHeight: 49px
    letterSpacing: -0.45px
  headline-sm:
    fontFamily: Geist
    fontSize: 26px
    fontWeight: 500
    lineHeight: 31px
    letterSpacing: 0px
  body-lg:
    fontFamily: Geist
    fontSize: 17px
    fontWeight: 400
    lineHeight: 29.75px
    letterSpacing: -0.255px
  body-md:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: -0.16px
  body-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: Geist
    fontSize: 17px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  label-md:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.12em
  overline-sm:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.16em
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
rounded:
  none: 0px
  sm: 8px
  md: 14px
  lg: 24px
  xl: 32px
  full: 9999px
spacing:
  xs: 2px
  sm: 10px
  md: 18px
  lg: 22px
  xl: 72px
  gutter: 26px
  section: 96px
components:
  button-primary:
    backgroundColor: "transparent"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "19px 22px"
    height: "50px"
  button-primary-hover:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "19px 22px"
    height: "50px"
  button-secondary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.tertiary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "19px 22px"
    height: "50px"
  button-link:
    backgroundColor: "transparent"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.none}"
    padding: "0px"
  card:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: "23px 26px 0px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "14px 16px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "6px 10px"
  tab-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "14px 20px"
  tab-inactive:
    backgroundColor: "transparent"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: "14px 20px"
---

# iSellForYou Growth Dark

## Overview
This is a dark, high-energy B2B growth system with a premium sales-forward tone. The experience feels confident and conversion-focused rather than playful, using sharp contrast, neon lime accents, and generous negative space to keep dense information readable. Typography and glow treatments create a futuristic editorial mood suited to performance marketing and revenue tooling.

## Colors
- **Primary (#CBF68B):** A vivid lime accent used for CTAs, active states, highlights, and subtle glow effects. It signals momentum and optimism without feeling overly playful.
- **Secondary (#F4F5F0):** The main light text color on dark backgrounds. It reads as soft off-white rather than pure white, helping reduce glare while preserving contrast.
- **Tertiary (#172010):** A deep olive-black used for text on lime buttons and for darker internal UI details. It keeps contrast stable inside bright accent surfaces.
- **Neutral (#090B09):** The page background and card base color. It is nearly black, with a green cast that supports the brand’s moody, organic feel.
- **Surface (#11150F):** A slightly lifted dark surface for layered UI such as tabs, inputs, or inset panels. It provides subtle separation without introducing grayness.
- **On-surface (#F4F5F0):** The default foreground color for content placed on dark panels. Use it for body copy, labels, and icons when no accent is intended.
- **Error (#FF6B6B):** Reserved for destructive or invalid states. It should stay rare so the core palette remains calm and premium.
- **Border-subtle (#E1EFD421):** A translucent border tone for hairlines, button outlines, and dividers. It maintains structure without breaking the dark atmosphere.
- **Glow-soft (#CBF68B55):** A translucent version of the accent used for ambient halos, focus rings, and luminous shadows.

## Typography
Geist is the primary brand typeface across headings, body, and labels. The system uses a restrained weight range: 500 for display headlines, 400 for body copy, and 600 for strong labels and buttons. JetBrains Mono is used sparingly for overlines, small metadata, and technical-feeling tags to add structure and precision.

Headlines are large, tight, and highly optical, with negative letter spacing that becomes more pronounced at display sizes. This creates the bold, compressed hero presence visible in the screenshot. Body copy stays compact and readable with moderate line height, while labels and buttons remain crisp and utility-driven.

Uppercase micro-labels and section kicker text use wide letter spacing to reinforce the system’s B2B/editorial tone. Avoid decorative typography; the style relies on scale, spacing, and contrast rather than flourish.

## Layout
The layout is centered and structured around a wide desktop container with strong horizontal breathing room. Large hero text sits above a card-like content block, and supporting logo rows and section starts are spaced apart to avoid visual crowding. The composition feels spacious, but the dark background and dense modules keep it grounded and efficient.

Use a simple, mostly fixed-max-width grid with generous outer gutters and clear section separation. Spacing follows a rhythm of small internal gaps for labels and metadata, medium gaps for grouped controls, and large section breaks for major page transitions. Cards and panels should favor consistent internal padding, with the provided `spacing.gutter` and `spacing.section` values acting as the main rhythm anchors.

## Elevation & Depth
The interface is mostly flat, but depth is created through layered tonal surfaces, subtle borders, and soft glow shadows rather than heavy drop shadows. Dark cards sit on a near-black background, and accent highlights use luminous lime halos to signal focus and interactivity. The result is premium and controlled, not glossy or material-heavy.

Borders are important for separation, especially on containers, buttons, and tabs. Use faint greenish outlines and inset highlights to define edges. When elevation is needed, prefer a low-contrast inner shadow and ambient glow over pronounced vertical shadow stacks.

## Shapes
The shape language is rounded but disciplined. Buttons use medium rounding, cards use noticeably softer corners, and pills or chips may go fully rounded. This creates a friendly, modern feel without losing the system’s technical precision.

The overall silhouette should feel streamlined and composed: no exaggerated squircle corners, no sharp geometry on core interactive elements. Larger containers should use `rounded.lg`, while actionable pills and tags can move to `rounded.full`.

## Components
Buttons are the clearest expression of the system. `button-secondary` is the primary CTA style: lime fill, dark text, medium rounding, and a subtle glow/shadow that gives it prominence. `button-primary` is the dark outlined alternative, used for secondary actions; it should remain transparent with a subtle border and light text. `button-link` is reserved for low-emphasis navigation and footer actions, with no box styling and understated underlining.

Button sizing is compact but touch-friendly: approximately 50px tall with tight horizontal padding. Keep label text semibold and concise. Hover states should brighten the text or reinforce the accent, but never introduce a new hue.

Cards use the `card` style: dark background, faint border, soft large radius, and restrained inset depth. They should feel like contained modules rather than floating tiles. Internal padding should be generous at the top and sides, with content aligned cleanly and separators kept subtle.

Inputs should mirror the card language with dark surfaces, soft borders, and light text. Focus states should use the primary accent or a soft glow ring instead of a stark outline. Keep placeholder text muted and avoid strong shadows inside form fields.

Tabs and segmented navigation should use clear active/inactive contrast. `tab-active` can borrow the surface treatment and accent text, while `tab-inactive` stays transparent and quieter. Chips and small metadata pills should rely on uppercase or mono styling with modest padding and full rounding where needed.

Lists, checkmarks, arrows, and iconography should be minimal and thin, using the accent sparingly to direct attention. Icons are part of the navigation language, not decoration, so they should stay consistent in stroke weight and size.

## Do's and Don'ts
- Do keep the dark background dominant and use lime as an accent, not a fill everywhere.
- Do preserve the tight, editorial headline spacing and large typographic scale.
- Do use subtle borders and soft glows to define hierarchy instead of heavy shadows.
- Do keep UI labels compact, high-contrast, and semibold for clarity.
- Don't introduce bright secondary colors that compete with the lime accent.
- Don't use overly rounded or bubbly shapes on primary layout containers.
- Don't make body copy too loose; the system is intended to feel dense but readable.
- Don't rely on decorative gradients or glassmorphism; the brand works best with disciplined tonal layers.