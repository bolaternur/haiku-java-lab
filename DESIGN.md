---
name: Haiku Java Lab
description: "The established Haiku identity adapted for Java learning and FTC practice."
colors:
  paper: "#0d0c0a"
  paper2: "#1a1814"
  paper3: "#2a261f"
  ink: "#efe5d5"
  ink2: "#d3c6b1"
  ink3: "#b6a68e"
  accent: "#e5d3bc"
  accent2: "#cdb79a"
  line: "#efe5d529"
  positive: "#c6d5a7"
  negative: "#efb4a6"
  hero-paper: "#07080b"
  hero-ink: "#efe5d0"
  code-paper: "#11100e"
  button-ink: "#15120e"
  button-hover: "#f2e4ce"
  panel-ink: "#211d16"
  panel-muted: "#4f4434"
typography:
  display:
    fontFamily: "Montserrat, Geologica, Inter, sans-serif"
    fontSize: "clamp(120px, 24vw, 385px)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geologica, Inter, sans-serif"
    fontSize: "clamp(30px, 4vw, 48px)"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  section-title:
    fontFamily: "Geologica, Inter, sans-serif"
    fontSize: "28px"
    lineHeight: 1.3
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Geologica, Inter, sans-serif"
    fontSize: "20px"
    lineHeight: 1.4
  body:
    fontFamily: "Golos Text, Inter, sans-serif"
    fontSize: "16px"
    lineHeight: 1.85
  body-mobile:
    fontFamily: "Golos Text, Inter, sans-serif"
    fontSize: "15px"
    lineHeight: 1.85
  label:
    fontFamily: "Golos Text, Inter, sans-serif"
    fontSize: "13px"
    lineHeight: 1.5
  button:
    fontFamily: "Golos Text, Inter, sans-serif"
    fontSize: "14px"
    fontWeight: 650
    lineHeight: 1.4
  code:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "14px"
    lineHeight: 1.85
rounded:
  button: "5px"
  field: "6px"
  code-container: "8px"
  panel: "10px"
  dialog: "12px"
  round: "50%"
spacing:
  sm: "8px"
  control: "12px"
  md: "16px"
  inset: "20px"
  lg: "24px"
  xl: "32px"
  section: "48px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.button-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "13px 22px"
  button-primary-hover:
    backgroundColor: "{colors.button-hover}"
  button-secondary:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "13px 22px"
  button-secondary-hover:
    backgroundColor: "{colors.paper3}"
  search-field:
    backgroundColor: "{colors.paper2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "12px"
  module-card:
    backgroundColor: "{colors.paper2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "24px"
  learning-map:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.panel-ink}"
    rounded: "{rounded.panel}"
    padding: "34px 30px"
  editor:
    backgroundColor: "{colors.code-paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.code-container}"
  lesson-step-active:
    backgroundColor: "{colors.paper3}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.button}"
    padding: "10px"
---

# Design System: Haiku Java Lab

## Overview

**Creative North Star: "The Haiku learning workspace"**

Haiku Java Lab continues the user's established Haiku family: the original origami bird, warm near-black canvas, cream lettering, and restrained sand emphasis. Its visual authority is haikuftc.xyz, haikustudy.vercel.app, and poligon.haikuftc.xyz; this is an extension of that identity, not a replacement direction.

The landing retains the team site's bold HAIKU word and bird, while working screens use the quieter reading rhythm and left navigation of HaikuStudy. The editor takes a compact, clearly divided working form without importing Poligon's small professional-interface type. Flat surfaces and precise borders keep long Russian lessons and real program output legible.

**Key Characteristics:**

- Original Haiku bird geometry and warm black/cream identity.
- Montserrat for the HAIKU word, Geologica for headings, Golos Text for reading, JetBrains Mono for code.
- Flat tonal layers, thin warm borders, and modest control corners.
- A spacious public landing and denser, readable learning screens.

The approved initial direction is merged here with the shipped implementation. The frontmatter records the final reusable values from `src/java/haiku.css`; it supersedes the seed's provisional hex values and dimensions. Reference provenance is in `docs/hosting.md` and `docs/references/`. This document governs the separate Java Lab derivative and does not change the original StudyPy system.

## Colors

Warm dark neutrals carry the interface; cream text and sand controls connect it to the existing Haiku sites. Token names preserve the CSS custom properties used by the build.

### Primary

- **Sand action — accent:** primary buttons, current lesson markers, selection, and the light learning-map panel.
- **Weathered sand — accent2:** quieter rules, code scrollbars, and small contextual emphasis.
- **Action ink — button-ink:** dark lettering on filled sand buttons; **button-hover** lightens the same material on hover.

### Secondary

- **Sage result — positive:** successful checks and completed-task feedback, paired with a check icon and words.
- **Clay result — negative:** failed checks and storage warnings, paired with explicit text and an SVG failure icon where present.

### Neutral

- **Warm black — paper:** the main learning canvas and persistent shell.
- **Raised charcoal — paper2:** module cards, input fields, examples, and active rail entries.
- **Selected charcoal — paper3:** the active lesson step and secondary-control hover.
- **Cream — ink:** primary text. **ink2** is warm secondary reading text; **ink3** is quieter metadata and labels.
- **Translucent cream — line:** the shared fine border and divider. Preserve its alpha component rather than substituting an opaque grey.
- **Team black and cream — hero-paper / hero-ink:** the landing's inherited team-site brand scene.
- **Code charcoal — code-paper:** editable code and worked-example code blocks.
- **Panel ink — panel-ink / panel-muted:** dark text on the sand learning-map panel.

**The Haiku Continuity Rule.** Keep the original bird and the warm black, cream, and sand relationship when extending this derivative.

## Typography

**Display Font:** Montserrat, with the Geologica/Inter sans fallback chain.
**Heading Font:** Geologica, with Inter and sans-serif fallbacks.
**Body Font:** Golos Text, with Inter and sans-serif fallbacks.
**Code Font:** JetBrains Mono, with monospace fallback.

The fonts are locally served from `public/fonts/haiku/` and the existing code-font files. The Haiku families use variable weights, Cyrillic subsets, and `font-display: swap`; licensing and source records sit beside the files. Inter is a fallback, not the display identity. Onest is available among the recovered assets but is not assigned a Java Lab text role.

### Hierarchy

- **Display:** the frontmatter display role belongs to the HAIKU word, with a compact line box and tight tracking. At phone widths its size becomes `26vw` with tracking `-0.045em`; this is a brand-scene adaptation.
- **Headline:** the responsive Geologica page-title role. The landing's descriptive headline uses its own smaller `clamp(28px, 3vw, 40px)` treatment and line height (1.25). Page titles reduce to (30px) on phones; lesson titles reduce to (28px).
- **Section title:** default Geologica second-level headings. Landing section titles grow to `clamp(30px, 3.7vw, 48px)` with line height (1.18); theory headings use line height (1.35).
- **Title:** Geologica third-level headings. Worked-example titles use (20px), reducing to (18px) on phones.
- **Body:** Golos Text theory and task prose at the frontmatter body role, with a maximum measure (70ch). The phone reading role is (15px). General paragraphs use line height (1.75); lesson paragraphs use (1.85). Page introductions may reach (75ch).
- **Label:** compact Golos Text navigation and interface copy. Secondary metadata occupies the observed (11–13px) range; it is separate from lesson prose.
- **Code:** JetBrains Mono editing at the frontmatter code role, reducing to (13px) on phones. Worked code samples use (13px), reducing to (12px); general `pre` content uses line height (1.8).

**The Four Roles Rule.** Reserve Montserrat for the HAIKU display; use Geologica for headings, Golos Text for reading and controls, and JetBrains Mono for code.

## Layout

The public landing is full-width at the hero, with an interior brand scene capped at (1600px). Other landing sections center in a (1320px) container with desktop padding (80px 42px). Working pages center within a (1260px) container with padding (48px 46px 30px).

The desktop shell has a sticky header (76px) and fixed left navigation rail (96px). Working content offsets by the rail width. The course catalog uses two columns (`minmax(0, 1.1fr) minmax(280px, .9fr)`) with a (52px) gap and a sticky contextual panel. Lessons use a (220px) step column and a fluid reading column with a (38px) gap. Reading and code regions have containment and wrapping/overflow behavior for long content.

Spacing comes from a small recurring set of gaps and paddings captured in the frontmatter, with larger section-specific intervals. Module cards use padding (24px), edge-to-edge lesson-row dividers, and row padding (14px 24px) at desktop. These rows have minimum height (58px). The inset title and description remain aligned with the row contents.

- At **1100px and below**, working-page padding becomes (36px 28px 24px), the lesson step column becomes (190px), and several gaps contract.
- At **850px and below**, the header becomes (68px), the rail and desktop navigation disappear, and a named menu trigger opens a native modal dialog. The working-page offset clears. Lesson navigation moves above the content as wrapping outlined step controls; the practice workspace stacks.
- At **600px and below**, working-page padding becomes (28px 19px 20px), the catalog becomes one column, and the contextual panel follows the modules. Module padding becomes (20px) and row padding (13px 20px). Landing sections use (42px 22px); the hero action becomes a full-width phone control.
- At **1600px and above**, the landing brand scene becomes (620px) tall.

The shell supports a skip link. The native mobile dialog closes on Escape or backdrop click and returns focus to the trigger. Anchor and heading scroll offsets account for the persistent header. Phone screens keep the lesson title and bookmark in one row without forcing the heading beyond its available width.

## Elevation & Depth

The system is flat by default. Tonal layers, translucent borders, and text hierarchy distinguish the canvas, cards, selection, code, and output; there is no recurring card box-shadow vocabulary. The modal uses a dark translucent backdrop (`#000a`). The original bird alone carries a soft `drop-shadow(0 14px 16px #0006)` in the landing brand scene.

**The Flat Working Surface Rule.** Use tonal changes and thin borders to separate working regions; keep the bird's soft shadow specific to the brand scene.

The bird settles once over (1.1s), using `cubic-bezier(.16, 1, .3, 1)`, from a small translated and rotated position to rest. The loading ring rotates over (1s) linearly. Reduced-motion preference removes animation and transitions and restores immediate scrolling. Controls change color directly; no additional motion grammar is established.

## Shapes

Controls are gently squared rather than pill-shaped. The frontmatter records the recurring corner values: small action corners, slightly larger field/code corners, rounded panels, and the mobile dialog. Inputs may use the small action corner where the final search-field cascade does so. Thin borders are (1px) and use the shared line token. Current/completed lesson markers use the circular primitive; catalog markers are centered in a fixed (28px × 28px) grid. Ordinary lesson controls retain their small corners.

The origami bird keeps its supplied silhouette and transparent background. Its facets belong to the asset and are not a new set of interface decoration shapes.

## Components

### Buttons

Filled sand actions are quiet but unmistakable. The primary control uses the frontmatter color, type, padding, and corner values with minimum height (48px) and icon gap (14px). Hover uses the lighter sand token. The landing action grows to (56px), then (52px) on phones. Editor actions use the observed compact variant: minimum height (42px), padding (10px 14px), and text (12px).

The true secondary primitive is transparent with a shared thin border, cream text, and selected-charcoal hover. Quiet text actions use minimum height (44px) and secondary text; inline links use a thin sand underline. Icon buttons provide at least (44px) in each dimension. Disabled buttons retain their form at opacity (0.5). Keyboard focus uses a sand outline (2px) with offset (4px).

### Cards / Containers

Module cards use raised charcoal, a thin shared border, panel corners, and the final responsive padding described in Layout. Lesson rows remain separated with borders, and their last divider is omitted. The contextual learning-map panel reverses to sand with dark panel text and corners matching the module panels. It uses padding (34px 30px), reducing to (26px 24px) on phones. Code containers use their smaller dedicated corner token and no ambient shadow.

### Inputs / Fields

The search field is a vertical visible label and full-width input, capped at (650px). It uses raised charcoal, cream text, a thin shared border, the final small action corner, padding (12px), text (15px), and minimum height (44px). Placeholders use quiet metadata ink. Field focus uses a sand outline (2px) with offset (2px). Native selects share the dark field treatment; answer textareas use the code family and permit multi-line input. Checkboxes retain native operation with sand accent.

### Navigation

Desktop header links use (14px) Golos Text; current links use cream text and a sand underline offset (9px). The rail presents an SVG icon and (11px) label in an (80px) minimum row; hover/current state uses raised charcoal. The mobile menu uses the same destinations in a native dialog, with large separated rows and actual SVG icons.

Lesson step controls use secondary ink, left-aligned text, small corners, and minimum height (44px). The current step uses selected charcoal and primary ink. At the tablet breakpoint, steps become wrapping bordered controls above the lesson instead of a sticky side list. These controls express navigation state, not a new decorative tag system.

### Java Editor and Results

The editor is a bordered code-charcoal container with rounded code-container corners and a divided filename/action bar. The textarea is resizable, with padding (20px) and final minimum height (310px); phone padding becomes (15px). The code control keeps a focus outline inset by (3px). A compact lower strip communicates the local draft and keyboard shortcut.

Result content is a separate bordered region with a labelled header, padding (18px), minimum height (120px), and maximum height (360px) before scrolling; phone padding becomes (14px). Actual output and diagnostics wrap without expanding the page. Passed and failed checks pair the result colors with SVG check/cross icons and text. Status during loading, compiling, and running occupies the same live result region.

### Worked Examples and Feedback

Worked source and expected output are visibly distinct, using code charcoal and raised charcoal respectively, with thin shared borders. Feedback panels use field-sized corners and padding (16px 18px). The result color belongs to the message content, while the surrounding border stays neutral. Read-completion feedback sits beside its action when space allows and wraps naturally.

## Do's and Don'ts

### Do:

- **Do** reuse the original bird assets without redrawing their geometry.
- **Do** preserve the four font roles and the existing Cyrillic-capable local font files.
- **Do** use the root palette tokens for new learning surfaces and keep status messages explicit in words and SVG icons.
- **Do** keep reading text within its observed measure, and let navigation and editor controls reflow at the existing breakpoints.
- **Do** preserve visible focus, native controls, the skip link, and reduced-motion behavior.

### Don't:

- **Don't** introduce the former StudyPy green accent or neon gradients into this derivative.
- **Don't** apply the oversized landing display treatment to lesson prose or editor controls.
- **Don't** add decorative glass layers or hard offset shadows to the flat working surfaces.
- **Don't** replace the original bird with generated artwork or a new geometric interpretation.
