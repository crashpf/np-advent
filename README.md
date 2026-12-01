# Natty & Panos advent calendar

Twenty-four doors printed over our living room, plus a **Living room** view where you can add logs to the fire, brew coffee, switch the fairy lights, the lamp and the TV, and pet the beagle.

## Where things live

| File | What it does |
| --- | --- |
| `index.html` | Page markup and all the CSS (including how the room reacts to taps) |
| `src/days.js` | The 24 notes behind the doors — edit these freely |
| `src/config.js` | Hair, skin and jumper colours, initials on the stockings and mugs, storage keys |
| `src/layouts.js` | Where each object stands, once for wide screens and once for phones |
| `src/objects.js` | The drawings: fireplace, tree, coffee bar, sofa, beagle… |
| `src/scene.js` | Assembles the drawings into one SVG |
| `src/room.js` | Living-room interactions and their state |
| `src/calendar.js` | Doors, the letter panel and progress dots |
| `src/main.js` | Wires it all together and switches between the two views |

Plain ES modules with JSDoc types. VS Code type-checks them through `jsconfig.json` (no Node needed). Moving to TypeScript later is mostly renaming files to `.ts` and turning the JSDoc comments into type annotations.

## Running it locally

ES modules don't load from `file://`, so serve the folder instead of double-clicking `index.html`:

```sh
python -m http.server 8000
```

Then open http://localhost:8000. Add `#room` to the address to open straight into the living room.

## Hosting

The site is static: GitHub Pages serves this folder as it is (Settings → Pages → Deploy from a branch → `main` / root). `.nojekyll` tells Pages to skip its Jekyll build. The page asks search engines not to index it.
