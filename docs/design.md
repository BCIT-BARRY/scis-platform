# Design system

This file is the reference for the platform look and feel. It supersedes issue #43.

## Rules

- Style with tokens from `app/globals.css`. Never write raw hex in components.
- Shared classes live in `app/globals.css`. Component specific styles use CSS modules.
- Shell and UI components live in `components/site` and `components/ui`.
- Respect `prefers-reduced-motion` in every animation.

## Colour tokens

| Token                                         | Value                           | Use                                               |
| --------------------------------------------- | ------------------------------- | ------------------------------------------------- |
| `--paper`                                     | `#f4f0e5`                       | Page background                                   |
| `--sand`                                      | `#eae4d3`                       | Alternate section background                      |
| `--card`                                      | `#ffffff`                       | Card surface                                      |
| `--ink`                                       | `#14261d`                       | Body text                                         |
| `--ink-soft`, `--ink-faint`                   | `#45564b`                       | Secondary text                                    |
| `--line`, `--line-soft`                       | ink at 20% and 10%              | Borders and dividers                              |
| `--pine`, `--leaf-mid`                        | `#497e64`                       | Brand green                                       |
| `--pine-deep`, `--focus`                      | `#1b3428`                       | Footer, focus ring                                |
| `--leaf`                                      | `#d6e59a`                       | Light green accent                                |
| `--leaf-shadow`                               | `#a0af64`                       | Green hard shadow                                 |
| `--clay`                                      | `#e8722c`                       | Primary action                                    |
| `--clay-hover`                                | `#cf610c`                       | Primary action hover                              |
| `--clay-shadow`, `--clay-deep`, `--clay-soft` | `#b26e45`, `#7e3a1e`, `#f9d8c0` | Clay shades                                       |
| `--amber`, `--amber-soft`, `--amber-deep`     | `#ba9275`, `#f9d8c0`, `#14261d` | Early Interest stage and amber tint               |
| `--blue`, `--blue-soft`, `--blue-deep`        | `#5488b2`, `#c9e0f2`, `#14261d` | Secure Location and Fundraise stage and blue tint |
| `--violet`, `--violet-soft`, `--violet-deep`  | `#be8fa9`, `#f6d7e8`, `#14261d` | Active and Operating stage and violet tint        |
| `--star`                                      | `#ffdc64`                       | Star decoration                                   |
| `--warn-soft`, `--warn-deep`, `--error-soft`  | `#fff3cd`, `#7a5b00`, `#fdf3ef` | Alerts                                            |
| `--map-water`, `--map-land`                   | `#eae4d3`, `#d6e59a`            | Schematic map                                     |

## Type

- Display font: Bricolage Grotesque, token `--font-display`. Used for headings.
- Body font: Instrument Sans, token `--font-body`. Body size is 16px, line height 1.4.
- Fonts load in `app/layout.tsx` through `next/font/local` from `app/fonts/`.

| Token            | 1200px and up | 810 to 1199px | Under 810px |
| ---------------- | ------------- | ------------- | ----------- |
| `--fs-display`   | 98px          | 56px          | 42px        |
| `--fs-h1`        | 103px         | 62px          | 50px        |
| `--fs-h2`        | 82px          | 50px          | 40px        |
| `--fs-stat`      | 62px          | 42px          | 36px        |
| `--fs-statement` | 46px          | 32px          | 30px        |
| `--fs-fig`       | 46px          | 32px          | 30px        |
| `--fs-h4`        | 30px          | 24px          | 22px        |
| `--fs-h5`        | 24px          | 22px          | 20px        |
| `--fs-h6`        | 20px          | 20px          | 18px        |

## Spacing and radius

| Token                      | Value                                         |
| -------------------------- | --------------------------------------------- |
| `--space-1` to `--space-8` | 4, 8, 12, 16, 24, 32, 48, 72px                |
| `--gutter`                 | 30px, 20px under 810px                        |
| `--section`                | 150px, 100px under 1200px, 80px under 810px   |
| `--maxw`, `--maxw-narrow`  | 1460px, 1080px                                |
| `--header-h`               | 86.4px, 66.4px under 1200px, 58px under 810px |
| `--hero-top`               | 146px, 130px under 1200px, 100px under 810px  |
| `--radius`                 | 20px                                          |
| `--radius-md`              | 16px                                          |
| `--radius-sm`              | 10px                                          |
| `--radius-pill`            | 100px                                         |
| `--shadow`                 | Soft card shadow                              |
| `--ease`                   | `cubic-bezier(0.44, 0, 0.56, 1)`              |

## Breakpoints

| Name    | Range         | Notes                                   |
| ------- | ------------- | --------------------------------------- |
| Phone   | under 810px   | Smallest gutter, section and type steps |
| Tablet  | 810 to 1199px | Header collapses to the mobile menu     |
| Desktop | 1200px and up | Full header, eased wheel scrolling      |

- Layout queries use `809.98px` and `1199.98px`. Type queries use `809px` and `1199px`.
- Check layouts at 390, 768 and 1440px.

## Layout classes

| Class                                                                                                                           | Purpose                      |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `container`, `container narrow`                                                                                                 | Centred column with gutter   |
| `section`, `section-sand`, `section-leaf`, `section-amber`, `section-blue`, `section-violet`                                    | Page band with tone          |
| `stack`, `stack-lg`, `row`                                                                                                      | Vertical and horizontal flow |
| `grid-2` to `grid-5`                                                                                                            | Responsive card grids        |
| `card`, `card-tint`, `card-dark`                                                                                                | Surfaces                     |
| `btn` with `btn-primary`, `btn-outline`, `btn-ghost`, `btn-dark`, `btn-pine`, `btn-sand`, `btn-accent`, `btn-danger`, `btn-nav` | Buttons                      |
| `btn-sm`, `btn-xs`, `btn-block`                                                                                                 | Button sizes                 |
| `pill` with `pill-interest`, `pill-forming`, `pill-active`, `pill-funded`, `pill-soon`                                          | Status tags                  |
| `alert` with `alert-info`, `alert-success`, `alert-warn`, `alert-error`                                                         | Messages                     |
| `eyebrow`, `lede`, `muted`                                                                                                      | Text roles                   |
| `visually-hidden`, `skip-link`                                                                                                  | Accessibility helpers        |

## Shell components

All live in `components/site`. `app/layout.tsx` assembles them around `main`.

| Component       | Kind   | Purpose                                                                   |
| --------------- | ------ | ------------------------------------------------------------------------- |
| `SiteHeader`    | Server | Brand, main nav, log in or log out, and the account call to action        |
| `MobileMenu`    | Client | Menu panel below 1200px. Closes on route change, Escape and overlay click |
| `NavLink`       | Client | Link that sets `aria-current` on the active route                         |
| `SiteFooter`    | Server | Address, page links, get involved block and policy links                  |
| `PreviewBanner` | Server | "Under active development" strip with the app version                     |
| `PageMotion`    | Client | Entry motion for blocks inside `main`                                     |
| `ScrollManager` | Client | Scroll reset on route change and eased wheel scrolling on desktop         |
| `Reveal`        | Client | Fade and rise wrapper                                                     |
| `Heading`       | Server | Heading built from word boxes                                             |
| `Decor`         | Server | `Hl`, `ArrowIcon`, `Icon` and `CloudEdge`                                 |
| `Faq`           | Client | Accordion. Not exclusive, first item open                                 |
| `FaqSection`    | Server | Section with heading and `Faq`                                            |
| `CtaBand`       | Server | Closing call to action band                                               |

### Props

- `NavLink`: `href`, `exact?`, `className?`, `children`. `exact` limits the match to the same path.
- `Reveal`: `delay?` in seconds, `className?`, `as?` (`div`, `section`, `article`, `li`), `appear?` (`true` or `"fade"`).
- `Heading`: `as?` (`h1` to `h3`, default `h2`), `id?`, `align?` (`start` or `center`), `className?`.
- `Hl`: `size?` (`hero` or `tall`). Wraps the highlighted word in a display heading.
- `CloudEdge`: `tone` (`sand`, `paper`, `pine`, `leaf`), `overlay?`.
- `Faq`: `items` as `{ q, a }[]`.
- `FaqSection`: `title?`, `faqs?`. Defaults to the shared questions.
- `CtaBand`: `eyebrow?`, `title?`, `lede?`, `primary?`, `secondary?` (or `null`), `tone?` (`sand`, `amber`, `violet`).

### Banner

- `PreviewBanner` shows while any production service is not connected.
- It hides once every service in `lib/services.ts` reports ready.

### Routes

- Header links to `/`, `/initiatives`, `/start`, `/resources`, `/events`, `/about`, `/contact`, `/login`, `/signup`.
- Footer adds `/incubator`, `/membership`, `/how-it-works` and the policy pages.
- Pages for these routes arrive in later changes.

## UI components

All live in `components/ui`.

| Component      | File          | Purpose and props                                                                                                                                                     |
| -------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PageHeader`   | `display.tsx` | Inner page hero. `title`, `eyebrow?`, `lede?`, `actions?`, `media?`, `decor?`, `cloud?` (`paper`, `sand`), `align?` (`center`, `left`), `size?` (`lg`, `md`), `soon?` |
| `StagePill`    | `display.tsx` | Stage tag. `stage`                                                                                                                                                    |
| `ProgressBar`  | `display.tsx` | Accessible progress bar. `percent`, `stage`, `label`                                                                                                                  |
| `EmptyState`   | `display.tsx` | Empty list message. `title`, `children?`, `action?`                                                                                                                   |
| `ActionForm`   | `form.tsx`    | Server action form with error and success alerts. `action`, `success?`, `className?`, `aria-label?`                                                                   |
| `TextField`    | `form.tsx`    | Input with label, hint and error. `name`, `label`, `hint?`, `defaultValue?`, `required?` plus input props                                                             |
| `TextArea`     | `form.tsx`    | Same as `TextField` for multi line text                                                                                                                               |
| `SelectField`  | `form.tsx`    | Select. Adds `placeholder` and `options`                                                                                                                              |
| `Checkbox`     | `form.tsx`    | `name`, `children`, `defaultChecked?`                                                                                                                                 |
| `ChoiceChips`  | `form.tsx`    | Radio group as chips. `name`, `legend`, `options`, `defaultValue`                                                                                                     |
| `SubmitButton` | `form.tsx`    | Disables while pending. `children`, `pendingLabel?`, `variant?`, `className?`                                                                                         |

- Fields read errors and submitted values from the nearest `ActionForm`.
- Each field sets `aria-invalid`, `aria-describedby` and `aria-required`.
- On error the form focuses the first invalid field.

## Motion rules

- Easing is `--ease`. Entry motion is a 30px rise and fade, once, 0.4s.
- `PageMotion` animates blocks in `main` when they enter the viewport. Delay grows with position, up to 0.9s.
- Wrap a block in `Reveal`, or add `data-motion="manual"` to its section, to opt out of `PageMotion`.
- `Reveal` with `appear` plays on mount for content above the fold. Otherwise it plays on first view.
- `ScrollManager` eases wheel scrolling on pointer devices wider than 767px. Phones keep native scrolling.
- Reduced motion turns off entry motion, eased scrolling and the accordion tween. Content stays visible.
- Without JavaScript the `noscript` style in the layout shows all content.
- `lib/motion.ts` holds the selector shared by `PageMotion` and `globals.css`. A unit test keeps them in sync.
