# Design

A printed race poster. Nivrutti is in two inks; the helmet is the only thing in
full colour. Everything around that one moment stays flat and quiet.

Direction taken from three sites Nivrutti chose: landonorris.com (the helmet
reveal), sergioaoun.com (scale and storytelling) and gavalian.com (work on solid
colour). Their look and assets are not copied.

Tokens live in `src/app/concept/concept.module.css`. Use the names, not values.

## Color

| Token | Value | Role |
|---|---|---|
| `--red` | #c8102e | Opening and closing sections |
| `--navy` | #141c44 | Statement section |
| `--gold` | #f4b73b | About section, one stripe |
| `--ink-navy` | #0f122e | Dark ink of the portrait, one stripe |
| `--ink` | #16121a | Text on light, scrolled header |
| `--paper` | #e8eaf0 | Page and work index background |

White text on red, navy and ink. `--ink` text on gold and paper. Each project
keeps its own background colour. There is no dark mode.

## Typography

Archivo only. Headings: 75% width, weight 900, line height 0.84 to 0.9. Body:
normal width, 19px (18px on small screens), line height about 1.3, weight 500 to
600 for lead text. Sentence case everywhere.

## Spacing and shape

Side padding is `--pad`. Full-screen sections fill the viewport; the others use
about 140px above and below. Flat colour: no shadows or gradients, except the
helmet's contact shadow and the scrim behind the name on small screens. Only
product screens have rounded corners.

## Components

- Links: underlined, 2px. Focus: 3px outline in the text colour.
- Header: clear at the top, hides on scroll down, returns on `--ink` on scroll up.
- Project image: a screen on a solid colour field, name and type underneath.

## Imagery and motion

- Portraits: navy and white halftone, cut out. Never the plain colour photo.
- Helmet: the supplied photo, unaltered. Opening puts it on, closing takes it off.
- Stripes: navy, white, gold, in that order, only behind the opening portrait.
- The helmet is the one special effect. With reduced motion it stays still.
