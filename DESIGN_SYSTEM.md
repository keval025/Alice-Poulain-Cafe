# Alice Poulain Cafe design system

The site pairs expressive serif type and close-up editorial photographs with practical information for a café on South First Street.

## Foundations

The shared tokens and responsive rules live in [`src/styles.css`](src/styles.css). Shared brand and interface elements live in [`src/ui.tsx`](src/ui.tsx). [`src/editorial.css`](src/editorial.css) styles the spreads below the cinematic opening, which has its own component and styles in [`src/Hero.tsx`](src/Hero.tsx) and [`src/hero.css`](src/hero.css).

| Token | Value | Role |
| --- | --- | --- |
| `--ivory` | `#F6F0E5` | Main page and masthead |
| `--cream` | `#FFFBF3` | Menu sheet, dialogs, and controls on dark surfaces |
| `--espresso` | `#281C17` | Primary ink and dark sections |
| `--burgundy` | `#681F34` | Wordmark, editorial italics, primary action, links, and light-surface focus |
| `--antique-gold` | `#B79A65` | Footer and lightbox rules |

Cream rules define the open menu spread. The café photo essay shifts through warm brown, espresso, burgundy, and deep olive. Parchment frames the visit guide, and espresso anchors the footer. Muted ink `#65534B` supports descriptions, and `--control-rule` defines the edges of fields and unselected filters.

### Typography and marks

- **Cormorant Garamond** is the display face for headings, menu names, prices, photo captions, and the wordmark. Its roman and italic faces provide emphasis and variation.
- **DM Sans** is the body face for copy, links, labels, form controls, and practical details such as hours and dietary information.
- The scale uses `clamp()` and rem-based bounds. The wide desktop hero ranges from 4 to 9 rem, with separate bounds for compact screens. Shared section headings range from 2.75 to 5.35 rem. Body copy starts at 1 rem, and supporting text starts at .875 rem. Short labels use .75 rem.
- `Wordmark` renders live text. The upright **Alice**, italic *Poulain*, and ruled **Café** line form the masthead and footer marks. The accessible link name follows the visible text and adds its home destination.
- `Monogram` places overlapping A and P letterforms in a thin circular rule. Use it at small scale, as in the postcard stamp and mobile navigation. It is decorative and hidden from assistive technology.

### Layout, space, and photos

- The spacing scale runs from `--space-1` through `--space-7` at 6, 10, 16, 24, 32, 48, and 64 px with a 16 px root. Section spacing, page gutters, and grid gaps are fluid.
- `.wrap` caps content at 85 rem. `.editorial-grid` provides 12 columns with spans that suit each composition. At 630 px and below the story, menu rows, favorites, and visit guide stack. Gallery spreads open with a wide photograph and continue in offset paper prints. On narrow screens the prints move into a tighter six-column composition. A short Instagram link follows the essay or the gallery.
- The masthead, menu, and visit information use hairline rules. The production menu displays its Toast handoff in an open two-column spread.
- The hero and story use credited editorial photographs with square edges and generous space around the type. The gallery pairs a wide photograph with smaller offset images. The Austin postcard keeps its skyline illustration, handwritten lettering, and monogram stamp.
- `.paper` blends the existing 130 × 130 WebP grain into selected surfaces. The café essay and development gallery retain their illustrative labels, and sample menu pricing remains labeled.

### Components and states

| Pattern | Treatment |
| --- | --- |
| Solid action | Burgundy fill and cream text for primary actions, with espresso on hover |
| Outline action | Burgundy border and ink on paper for supporting actions, with a filled hover state |
| Text action | Underlined burgundy label with a direction icon |
| Filters and search | Visible field and chip boundaries, a cream-on-burgundy active filter, a separate clear button, and persistent labels for assistive technology |
| Photo controls | Cream-backed action icons over images, with a burgundy hover state where appropriate |
| Dialogs | Native top layer, cream menu details and navigation, espresso lightbox, and a consistent close control |
| Keyboard focus | A 2 px burgundy outline on paper and light-gold on dark surfaces. The cream close button uses an inset burgundy outline. |

Primary controls use the 2.75 rem touch token or larger. The visit section lays out hours in a day-and-time grid. Favorites are visible in the mobile flow without a horizontal scrolling gesture.

### Motion and stacking

Use `--motion-fast` at 160 ms for control feedback, `--motion-ui` at 260 ms for dialogs and small transitions, and `--motion-scene` at 420 ms for photo treatments and entry reveals. `--ease` supplies the shared deceleration curve. Reduced motion suppresses prolonged CSS movement, parallax, and JavaScript reveals.

The hero paints immediately. On fine-pointer desktops, the headline settles over 380 ms and the image drifts slightly over 1.2 seconds. Compact layouts display the settled composition. The hero preloads its matching AVIF or WebP source.

[`src/motion.ts`](src/motion.ts) owns motion preferences, scroll position, reveals, and the shared pointer hook. [`src/motion.css`](src/motion.css) defines visual feedback and the navigation and dialog transitions. The homepage uses native anchors and browser history with CSS smooth scrolling. One passive scroll listener schedules active navigation and desktop hero parallax. Resize observation keeps section and page bounds current. [MDN scroll behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-behavior)

The reveal observer runs one time per eligible element, including gallery images rendered after a data response. It uses clipped line wrappers for staggered headings, a light mask on selected photographs, and an opacity and position change for supporting copy. CSS handles control feedback and the native dialog transitions. [MDN Intersection Observer](https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver)

The café photo essay loads a Web Animations timeline as it approaches a desktop viewport of at least 900 × 580 CSS pixels. CSS holds the stage in view as scroll changes the photograph, copy, and chapter progress. Keyboard-operable chapter buttons seek to complete frames and announce the current step. The four chapters remain in document order on mobile, with reduced motion, and with Data Saver. A native anchor skips to the gallery when available or to the visit information.

Fine-pointer desktops get a subtle postcard tilt and a small ring on gallery images, which retain the native zoom cursor. The native mobile dialog enters and leaves as one surface. Links navigate immediately. Reduced motion shows the final composition immediately. Data Saver and devices that report at most two cores or 2 GB of memory use the lighter mode, which skips scroll reveals, parallax, and pointer effects. [MDN top-layer transitions](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overlay)

Layer tokens place local decorations at 1, sticky navigation at 10, and the skip link at 20. Native dialogs sit in the browser’s top layer.

## Contrast and verification

Representative contrast ratios use the solid base colors. Normal text targets at least 4.5:1. Essential control boundaries and visible state indicators target at least 3:1 against their adjacent surfaces. [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [WCAG non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

| Pair | Ratio |
| --- | ---: |
| Espresso on ivory | 14.59:1 |
| Muted ink on ivory | 6.40:1 |
| Muted ink on warm paper | 5.67:1 |
| Burgundy on ivory | 10.09:1 |
| Cream on burgundy | 11.09:1 |
| Light ink on espresso | 12.73:1 |
| Light-gold focus on espresso | 12.19:1 |
| Control rule on cream | 4.34:1 |

Run `npm run lint`, `npm run build`, and `npm test` from the project root. The browser suite captures desktop and mobile renders, scans both with axe, checks ten widths from 320 to 1920 CSS px, and exercises navigation, keyboard focus, menu controls, featured items, gallery, directions, and the read-only Supabase fixtures. These checks cover the local demo in Chromium. Real-device and assistive-technology coverage is separate from the automated results.
