# Minecraft Build Planner (Lifted Tacoma Build)

A single web page that turns a build into a **layer-by-layer, row-by-row plan** you can follow on the TV
while you build by hand in Minecraft Bedrock on the PS5 (it can't import structure files).

Live copy: the claude.ai artifact *Lifted Tacoma Build*. This folder is the source: edit `index.html`,
then republish the artifact from it.

## What's in it

| Build | What it is |
|---|---|
| **Lifted Tacoma** | Brian's truck, any size (1 block = 1 inch by default), with optional detail blocks and working lights. |
| **Built-in examples** | Impossible Triangle, Sliced Nautilus, Cherry Bonsai. |
| **From a picture** | Any PNG/JPG becomes a wall or floor of colored blocks. |
| **From a 3D file** | A Draft Studio STL/OBJ export, at the scale you pick. |
| **Kit builds** (new, Dec 2026) | Your own build made from ready-made pieces you drop on the grid. See below. |

Every build gets the same tools: a 3D view, a layer grid with blueprint dimensions, a row-by-row list,
**TV build mode** (one row at a time, full screen, Done / Back / Skip), block counts, and, once you enter the
starting block's game coordinates, a ready **/fill command** for every run of blocks.

## On the TV, with a controller (Dec 2026)

On the TV it lives in the **StudioView** app: **More ▸ → Minecraft build planner** (a copy served from the
Rhythm Shop site, `public/mc/index.html` there). It opens on a list of builds; pick one and it goes straight into
TV build mode: **✕** done / next row, **□ or ▲** back a row, **△ or ▼** skip, **L1 / R1** layer down / up,
**○** back to the list. Builds made in the Rhythm Shop copy on the phone show on the TV (saved on that server).
Any browser with a controller connected works the same way, and `?tv=1` on the address gives the TV layout.
After editing `index.html` here, copy it to Rhythm-Maker's `public/mc/index.html` and republish the artifact.

---

## Kit builds: the manual

### What it is

A box of building parts, like Lego or the game-asset tool Asset Forge: **arches, stair runs, roof slopes,
gable roofs, columns, walls, window frames, domes, half domes, quarter domes and spheres**. You drop pieces
onto the layer grid, then **move, turn 90°, flip and resize** them until the build looks right, and you can
save any group of pieces as **your own piece** to reuse. The page turns the result into the same plan as the
truck: layers, rows, TV mode and /fill commands.

**The result** is a finished build plan like this one (a gatehouse made from 13 pieces: walls, a pointed arch,
two quartz columns, arched windows, a spruce gable roof, a stair run up to the door and a prismarine dome):

![The finished build in 3D](docs/kit-result-3d.png)

…and, for building it, the layer grid and TV build mode:

![Layer grid with the arch picked (blue outline)](docs/kit-layer-grid.png)

![TV build mode: one row at a time, with game coordinates](docs/kit-tv-mode.png)

### How to use it

1. **Start one.** In *My builds*, tap **+ New kit build**. You get an empty build area (48 × 48, 32 layers) and
   the **Kit pieces** card just above the layer grid.
2. **Pick a piece** in the row of pictures. It turns yellow ("ready").
3. **Pick the layer** it should start on with the ▲ ▼ buttons (bottom right). Layer 1 is the ground.
4. **Tap the layer grid** where the piece's top-left corner goes. It drops in, picked (blue outline).
5. **Change it** with the buttons:
   - **⟳ Turn 90°**: a quarter turn, keeping its top-left corner where it is.
   - **⇔ Flip left-right / ⇕ Flip top-bottom**: mirror it as you see it on the grid.
   - **Move** ◀ ▲ ▼ ▶ and **Layer up / down**, or just **drag it** on the grid.
   - **Cols / Rows / Layers**: its size as it sits on the grid (− and +, or type a number).
   - **Block**: what it's made of. "(has stairs)" marks blocks that come in stairs.
   - **Style**: e.g. round / pointed / flat-top arch; solid or open stair run; dome shell or solid.
   - **Copy**, **Remove**, and **↶ Undo** (top of the card) for any mistake.
6. **Mirror copy** is the structure-block routine you already use: build a quarter, **Mirror copy →** makes the
   half, tick **Pick several**, pick both, **Mirror copy ↓** makes the whole. Tick
   **Mirror copies share the middle line** when the center column shouldn't be doubled.
   Example: a *Quarter dome* → Mirror copy → → pick both → Mirror copy ↓ = a full dome.
7. **Save your own piece.** Pick one or more pieces, type a name, **Save as my own piece**. It appears in the
   row with a ★ and drops into any kit build, and can be resized like the others.
8. **Build it.** Set the **Starting block** (stand on the corner in the game, type X Y Z), then open
   **TV build mode**. Each row shows its blocks and a /fill command to copy.

Other settings live under **Build area and settings** in the card: the build's name, the area's size
(it also grows by itself when a piece goes past the right, bottom or top), **Trim the area to the pieces**,
**Detail blocks**, and whether tapping the grid places pieces or measures (the tape).

On a keyboard: **R** turns, **Delete** removes, **Ctrl+Z** undoes, **Esc** lets go.

![The Kit pieces card on a phone](docs/kit-phone.png)

### Full blocks unless Detail blocks is on

By default every piece is full blocks only. With **Detail blocks** on, stair runs and roof slopes get stairs on
top and arches get upside-down stairs under the curve, for blocks that have stairs (stone bricks, planks,
quartz, bricks, sandstone, blackstone…). Stairs have no /fill command, so TV mode names each one by which way
its tall side faces on the grid and says **place by hand**.

### Where it's saved

Kit builds and your own pieces are saved in the browser, and on the vrlike server when the page is opened
from there, so they follow you between devices. The claude.ai artifact saves in that browser only.

---

## For whoever edits this next

- One file, no build step. three.js 0.128 comes from jsDelivr.
- A build is `vox` (a `Uint8Array`, X cols × Y layers × Z rows) of indexes into `CAT`, the block list. Everything
  after that (grid, TV mode, /fill, counts, 3D) reads `vox`, so a new kind of build only has to fill it.
- Kit builds: `KIT` holds each piece's generator (`gen(g, style)` fills a little grid with `'M'` = the piece's
  block, `'G'` = glass, `'S+x'` = a stair whose tall side faces +x, `'U-x'` = upside-down). A placed piece is
  `{p, x, y, z, w, d, h, m, b, o}`; `m` is a 2×2 turn/flip matrix, so stair facings turn with the piece.
  `composeKit()` writes all pieces into `vox`. Saved pieces (`mc-kitpieces-v1`) store full specs run-length coded.
- The grid holds at most 255 block kinds; stair kinds are only made when used, and past 250 they fall back to
  full blocks.
