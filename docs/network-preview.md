# Network preview

`network.html` integrates the Blue Hour mixed-wall prototype into the standalone build. Landing navigation and the workspace Team section link to it. The Team link and return path preserve the draft scope and disposable walkthrough mode. Existing `q`, `type`, and `profile` links remain supported, including the previous six example profiles.

The 31 channels retain their geometry and assignments during search. CAM 09 and CAM 25 remain cobalt vacancies; the other 29 display fictional creator profiles. The directory is a keyboard-accessible alternative to panning the wall. Profile return restores focus and camera position. Reduced motion removes interpolation, and missing portraits retain the creator's name and selectable screen.

Screen enquiries are saved in sessionStorage for the current tab only. They are not sent, booked, or acknowledged by a receiver. Storage failures are shown in the form. The visible preview label applies to the entire roster.

## Source and release limits

The page, controller, styles, `blue-hour/profiles.js`, `blue-hour/wall.js`, and bundled media were imported from the existing Anima sandbox Network integration. They retain the accepted Blue Hour visual study. Only the named assets and source files are build inputs; no browser data or local provider configuration is copied.

The portraits and room details are supplied prototype reference media paired with fictional profile metadata. Their inclusion for this requested source integration does not establish approval to represent real creators or advertise availability. Public launch still requires an approved roster and media rights, a profile approval/withdrawal owner, a working enquiry receiver with a follow-up owner, and a confirmed publishing target. This merge configures no deployment or live provider connection.

## Integration verification — 2026-12-01

A clean checkout passed `npm ci`, `npm run build`, and all 231 tests, including resource packaging, fixed channel assignments, allowed portrait references, and encoded workspace return context. The responsive review harness includes a Creator wall option.

Browser checks covered desktop and 320/390px layouts (zero horizontal overflow), search without channel reordering, directory selection, Escape/focus return, both vacancies, required email/message fields, tab-local save/reopen, legacy profile links, and the exact workspace draft/walkthrough round trip. The normal Network route produced no console errors or warnings during these checks.

An isolated temporary response proxy forced the wall's reduced-motion media query, failed the Rin portrait request, and threw a quota error on tab-storage writes. Selection/return completed without interpolation, the failed portrait retained its labelled creator screen, and the enquiry displayed a save failure while retaining the entered values. These checks do not certify live enquiry delivery, public media rights, every browser, or full accessibility conformance.
