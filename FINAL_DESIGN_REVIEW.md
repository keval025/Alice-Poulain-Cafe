# Alice Poulain Cafe — Final design review

## Independent assessment

The site’s strongest idea is the Austin postcard. Its handwritten type, skyline illustration, and reverse make a small interaction feel specific to this café. The espresso, ivory, and burgundy palette gives the rest of the site a coherent voice. The initial homepage diluted that identity with repeated imagery and effects, and its production menu and gallery felt less finished than its editorial sections.

These are independent creative-direction scores out of 10.

| Category | Initial | Final | Judgment |
| --- | ---: | ---: | --- |
| Design | 6.5 | 7.5 | The type, spacing, and crops now establish clearer priorities. The heavily styled illustrations still set a limit on how distinctive the site feels. |
| Creativity | 6.0 | 7.0 | The postcard and photo essay have room to register. The editorial format is familiar, and the story would benefit from details specific to the people and place. |
| Usability | 5.5 | 7.5 | Menu and Find Us stay visible on phones. The visit details come before the optional postcard, and the gallery no longer opens an empty production section. The current menu still lives on Toast. |
| Development | 7.5 | 8.0 | The production page is smaller and simpler. Responsive layouts, keyboard interactions, and fixture-backed states were exercised. Live Supabase data and device-level animation performance remain unverified. |

## Initial weaknesses and improvements

| What I observed | Concrete improvement and outcome |
| --- | --- |
| The hero had a strong warm composition, then competed with an animated divider, a reading progress line, a moving button, and a decorative greeting. Several effects repeated the promise of a leisurely experience. | Removed the marquee, global progress line, magnetic buttons, hero ornament, and shutter. Kept a short headline settle, slight image movement, and the more purposeful photo essay and postcard. |
| The tablet hero’s italic phrase left “Lovely.” on its own line. Large display sizes and uneven text scales made several sections compete for attention. | Scaled the split hero separately at tablet widths, reduced the section and footer display sizes, and used more readable body type for the story. The 820 px review shows the intended two-line headline. |
| Story and the essay reused the same café-window and coffee images. The overlapping print introduced a second frame without adding a new moment. The recurring amber lighting and exceptionally polished interiors read as generated editorial imagery. | Replaced the story collage with one arched photograph focused on the hands and cups already in the asset library. Adjusted the mobile crop to keep both cups in view. The image remains labeled illustrative. Approved café photography is the next substantive upgrade. |
| The production menu was an oversized cream panel containing one inconspicuous text link. Menu also disappeared from the mobile masthead during scrolling. | Made the Toast link a clear primary action in a compact panel, with a short explanation of what it opens. Kept Menu and Find Us in the mobile masthead with keyboard-operable targets. The full menu, filters, item details, and error states remain available when the data source is configured. |
| Gallery opened to an unavailable message followed by a second large heading and an Instagram handle. In the demo, a separate Instagram strip showed more of the same images. | Linked to The Café and the photo essay in production. Kept the gallery and lightbox for configured data, and condensed Instagram into a single row. The old gallery fragment still leads to that row when the gallery source is unavailable. |
| The essay’s strong four-part sequence was slowed by a long desktop runway. Heavy grain competed with the imagery, and the mobile drawer added a second staggered reveal after opening. | Shortened the runway, softened the grain, adjusted the stage crop, and brought the drawer in as one surface. Chapter progression, reverse scroll, the skip link, and the stacked reduced-motion layout preserve access to the story. |
| On desktop, the postcard appeared before directions. The visit section repeated directions and added a simulated street map that required another click to reach a real map. On phones, bordered address and hours panels made the section feel like a settings screen. | Grouped address, price and regular hours into a single editorial layout. Moved the one primary directions link ahead of postcard controls, removed the simulated map and iframe, and kept the postcard’s copy and share actions. The postcard flip is shorter and its tilt is subtler. |
| The frontend had defensible fallbacks, yet the default navigation exposed a section without data. The gallery, menu and optional discovery features still depend on content that can be late, empty, or unavailable. | Made the unsupported production gallery state quiet at the navigation level and retained loading, empty, retry and image-error states for the configured experience. Continued to verify those paths with read-only fixtures. |

## Rendered review

The initial and final production builds were rendered in Microsoft Edge at 1440 × 900, 820 × 1024, and 390 × 844 CSS pixels. The captures show the same key stops with reduced motion for consistent comparison. The production build, ESLint, and the full browser suite passed. The suite exercises normal motion, the sticky four-chapter essay, gallery zoom, keyboard focus, dialogs, and axe checks. [Desktop essay in motion](test-results/story-desktop.png) · [Mobile menu details with fixture data](test-results/menu-mobile-details.png)

1. **Arrival and story.** The art and wordmark still set the mood, with a cleaner transition into the story and a less cramped tablet headline. [Desktop before](test-results/final-review/before/desktop-review.webp) · [Desktop after](test-results/final-review/after/desktop-review.webp)
2. **Navigation and menu.** The masthead offers direct paths on phones and the compact Toast panel states what visitors will find. [Mobile before](test-results/final-review/before/mobile-review.webp) · [Mobile after](test-results/final-review/after/mobile-review.webp)
3. **Essay and photography.** The crop on the shared table preserves both cups, and the darker essay surface no longer competes as strongly with its photographs. [Tablet before](test-results/final-review/before/tablet-review.webp) · [Tablet after](test-results/final-review/after/tablet-review.webp)
4. **Visit and postcard.** Address and hours have clear priority, with one directions action inside the Visit section. The postcard remains an optional closing gesture. See the Visit and postcard frames in the comparison captures above.

The production review recorded zero page errors or horizontal overflow at the three review widths. At 390 px, the reduced-motion page shortened from 6,216 px to 5,304 px. The production build’s initial JavaScript fell from 75.40 to 74.63 kB gzipped, and initial CSS from 13.13 to 11.54 kB gzipped. These are build and browser observations. No new field timing or Lighthouse score is attributed to this design pass.

## Remaining limitations

- The approved content gap is the largest constraint. Replace the hero and essay illustrations with photographs of the actual counter, street frontage, and service. Add one owner-verified detail about the cafe to make the story more specific to South First.
- The production menu still hands off to Toast and the in-site gallery has no configured source. Publish approved menu and gallery data to exercise the in-site experience with real content.
- Desktop choreography and mobile reflow were reviewed in Edge. Test the postcard, full-screen gallery, and keyboard or screen-reader flows on Safari, Firefox, and physical phones before treating accessibility and animation quality as established across devices.
