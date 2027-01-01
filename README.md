# Janavi’s World

A playable portfolio about building AI tools for food innovation. Explore the island as Momo, talk to its keepers and collect six seals to bring back the northern lights.

[Play the game](https://janvi618.github.io/)

## Play

Walk with WASD or the arrow keys. Drag to look around, hold Shift to run and press Space to jump. Press E near a character, object or door to interact. M opens the map and J opens the quest log. On touchscreens, use the joystick or tap a destination.

[Set sail for The Lost Atlas](https://janvi618.github.io/#trail-quest) from the Harbor. Explore each region as Momo, discover two clues, speak to the keeper and complete the local challenge. A recovered page opens the next region and a bonus trail. The mission button routes Momo to the next objective. The round Atlas map lets you revisit unlocked chapters and equip scarves.

## Science trips

Open [Momo’s field journal](https://janvi618.github.io/#fieldwork) from The Lost Atlas on the intro or Science trips in the menu. Earn one stamp per location in any order. Each trip includes a source note under **The science**. Readings and effects are simulated.

- [Minneapolis](https://janvi618.github.io/#owl) — use two radio bearings to locate a tagged owl.
- [Scotland](https://janvi618.github.io/#loch) — compare environmental DNA readings, flag two bays and report the evidence at the beacon.
- [Mexico City](https://janvi618.github.io/#market) — pack an order for Inés. Hide the total to test your price estimate.
- [Bengaluru](https://janvi618.github.io/#canopy) — grow a canopy over four patches of granite and compare surface temperatures.
- [Patagonia](https://janvi618.github.io/#ice) — predict which surface melts fastest, then check three gauges and collect runoff.

The shortcut earns a page only if both locks are open for the current story chapter. Other trips have separate saves, so you can try them without skipping chapters. Replay the earlier radio, tower, irrigation and route puzzles from **Original puzzle** on a restored chapter’s reward screen.

During a challenge, walk up and press E, tap an object or use the round map to walk to a named stop. Click a mission title to fold its instructions. Number keys select actions and Escape returns to exploration. The Atlas, trails and all island activities share the same Three.js scene, camera and render loop. The older illustrated activities are the fallback when WebGL 2 is unavailable.

Progress is saved in the browser for this website. The 3D world uses WebGL 2. An illustrated map is available for browsers without WebGL 2.

## Run locally

From the repository root, run `python3 -m http.server 8000` and open [the local game](http://localhost:8000/). The site uses native JavaScript modules and static assets. No build step is required.

## Publish

GitHub Pages serves the root of the main branch. Keep the `.nojekyll` file in place. The Three.js and font licenses are included in the respective asset directories.
