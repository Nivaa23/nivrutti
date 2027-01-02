# Design

Light, open and quiet, so one thing can be loud: Nivrutti's face at full size,
and a helmet that runs over it like liquid wherever the pointer goes.

The hero follows landonorris.com closely, at Nivrutti's request: the large colour
portrait, the scanned helmet mesh, the liquid reveal and the scroll
that closes the hero down to a small picture. The background is our own: streaks
of wind-tunnel air. Do not use contour lines or drifting blobs, which are theirs. Storytelling follows
sergioaoun.com, and the work grid follows gavalian.com.

Tokens live in `src/components/Home.module.css`. Use the names, not values.

## Color

| Token | Value | Role |
|---|---|---|
| `--paper` | #f2f4f7 | Hero, work index and contact background |
| `--ink` | #10131f | Text on light, header once scrolled |
| `--navy` | #0d1230 | Behind the closing hero, and the statement |
| `--red` | #dd0a2c | Say hello button, role row in the hero, Toolkit section |

White text on navy and red. Each project keeps its own background colour. There
is no dark mode.

## Typography

Geist only, on every page. Headings: weight 600, tight tracking, line height 0.94
to 1.02. Body: 19px (18px on small screens). Hero text stays small;
the face is the headline. Sentence case everywhere.

## Spacing and shape

Side padding is `--pad`. Full-screen sections fill the viewport; the others use
about 140px above and below. Buttons and small pictures have a 6px radius. No
shadows, except under the helmet.

## Components

- Order of the homepage: hero, tagline, About, Toolkit, project cards, contact, footer. People meet Nivrutti before the work.
- Roles: only the titles in `src/lib/profile.ts`, spelled that way.
- Button: red, one per view, for contact only.
- Links: underlined, 2px. Focus: 3px outline.
- Navigation: the full name on one line, and a round button that opens a full-screen menu. Five large links, each with its own colour and picture: Home (paper, helmet on), About (light blue, suit), Skills (yellow, the seven roles), Projects (near-black, screens), Contact (red, the helmet in 3D, which follows the cursor and can be dragged). It opens on the link for what is on screen. After the first screen only the button stays. Same on every page.
- Toolkit: three cards held like a hand. Hover or the button deals them out; on phones they stack.
- Footer: the full name on one line across the page.
- Projects page: big title, filter pills with counts, then a two-column grid. An odd count opens with a full-width project. Filtering glides cards to their new place. Apps show three phone screens, everything else shows one browser screen; nothing sits on top of the work.
- Case study: the project's own colour carries the page. Order: name and facts over the main screens, problem, why it matters (full-width colour), goals, early screens, finished screens with captions, result, next project. Colours, screens and order live in `src/data/work.ts`, words in `src/data/projects.ts`. Full-length pages scroll inside their frame.
- Project image: a screen on a solid colour field, name and type underneath. Mock-ups sit on white, never purple.

## Imagery and motion

- Portrait: real photo of the head on a black T-shirt, in colour, enlarged from the original photo without reshaping the face, never covered by text on desktop.
- Helmet: the supplied photo, unaltered. About 1.35 times as wide as the head,
  hair included.
- Mesh: a wireframe of that helmet. A curved slice scans it from crown to chin
  every 2.1 seconds, red at the edge, and the lines fade out. Never leave it on.
- Air: short pale streaks, straight in the open, parting around the head and the
  pointer.
- `FluidReveal` draws it all. The hero opens with the helmet on and it runs off.
  The contact section does the reverse.
- The face itself never bends or turns. Following the pointer was tried and
  removed: it made the face look unnatural.
- A Motion switch in the hero stops the hero and contact portraits. It starts
  from the system setting. When off, the helmet stays partly on. Without WebGL
  the plain portrait shows.

## Replacing images

A tab opened before an update still asks for the old file. When an image is
replaced under a new name, keep the old name in place with the new picture:
`portrait-hd.webp` and `portrait-clean.webp` are copies of `portrait-smile.webp`
for that reason.
