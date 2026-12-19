---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/styles.css","src/editorHud.css","src/EditorSidePanel.tsx","src/mapVisualStyle.ts","src/labelLayout.ts","src/mapThemes.ts","src/MapThemeLayers.tsx","src/mapThemeLayers.css","src/MapThemeSelector.tsx","src/mapThemeSelector.css","src/main.tsx","src/MapChangeOverlay.tsx","src/mapChange.ts","src/boundaryEdges.ts"]
---

# World map

Mode: Operate. Scope: map appearance and its theme control. Keep editor identity, map geometry, scenario links, and editing tools intact. The user approved two game-inspired map themes on 2026-10-12, with thinner HOI4 borders.

## Direction contract

The user selected Field with the Borders map. This replaces the earlier HOI4 styling and fixed panel tab placement. Keep EU4 and scenario data intact. In the first viewport use a blue-black editor, gold active controls, a compact right panel, a bottom mode dock on wide screens and a bottom sheet on phones. Strong country colors, quieter relief, solid national borders and dashed regional borders separate territory at editing scale. A gold fill and continuous outline identify the regions to transfer. Keep Undo and the existing transfer motion.

The approved reference is B2 in design/editor-concepts/field.html. The editor keeps the two theme radio buttons accessible on the map. Search moves into the header above 1100px. The desktop dock uses the same keyboard controls as the phone tabs. In HOI4, the first selection limits region labels to selected regions. EU4 keeps its original labeling rules.

## Previous map direction, October 2026

THESIS: Two visibly distinct political maps let a person choose between the dark terrain of HOI4 and the bright political colors of EU4.

OWN-WORLD: HOI4 uses dark blue water, muted country colors, strong terrain relief, thin borders, and outlined Barlow names. EU4 uses brighter colors, light coastal water, fine borders, subtle relief, and spaced Cinzel names. The existing dark and gold editor remains unchanged.

STORY: Choose HOI4 or EU4, edit countries and regions, and share the chosen appearance. Custom colors remain explicit. Switching themes does not change ownership, geometry, or names.

FIRST VIEWPORT: The map fills the existing canvas. A compact two-choice theme control sits above the zoom controls on desktop and phone, including shared and presentation views. Country fills and map labels change together. Terrain follows the map projection and current land paths. HOI4 country borders use a fixed 0.95px non-scaling stroke; EU4 uses 0.8px. HOI4 borders are thinner than the approved mockup, without its wide dark bands. Editing feedback stays above all theme layers.

FORM: Explicit user-pinned HOI4 and EU4 directions, approved from revised code-rendered mockups. Build path: code. Approved reference: output/theme-study/comparison-v2.png; user correction: thinner HOI4 borders. Existing direction seed key: 19df7bdf; the user's two named themes replace its single-theme choice.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Transfer motion refinement

Focal moment: destination color crosses the transferred land from its shared border, with a thin gold front and natural deceleration. Keep terrain visible. Continuity: finished country shapes and custom edges share one ownership state; only changed borders crossfade at the handoff. Feedback: retain the existing completion message and reversible edits. Budget: one bounded SVG sweep below the terrain, no new library or raster assets, and no recalculation of unrelated countries for a native transfer. Reduced motion uses a short color fade and border handoff. Rapid transfers must retain earlier destination colors until the current geometry is ready.

Reviewed 2026-10-14 in the production build: HOI4 at 1280×800 and EU4 at 390×844. Checked slow geometry, rapid native transfers, divided-region transfers, reduced motion, and Undo/Redo. Fill and border effects have distinct keys and finish together. The design scan found no primary issues. Verdict: ready. No new raster assets.

## Map theme polish

Reviewed 2026-11-02 in the production build at 1280×800, 768×1024, 390×844, and 844×390. EU4 coastal shelves now scale with the rendered map, up to their existing regional widths, so small islands remain clear in the world view. Both themes show country labels only when their fitted size reaches 7px on screen. Names retain their geometry fitting and appear as the user zooms in. Palettes, fonts, terrain, and country borders remain unchanged.

Checked world and regional views, keyboard theme selection, Undo/Redo, presentation, shared viewers, reduced motion, and forced colors. Theme controls remain visible at all checked sizes. Build, lint, and 454 tests passed; the design scan found no issues. Verdict: ready. No new assets.

The follow-up pass used separate agents for theme controls and texture loading. Country and region names now stay complete at map edges after zoom and pan. The theme radios expose full names as accessible descriptions, and their keyboard focus remains distinct from selection in forced-colors mode. Delayed and failed detail requests retain the overview; rapid theme changes showed no stale textures, so the loading code needed no change. The combined production build passed four headless viewport checks, lint, and 455 tests. The design scan found no issues. Verdict: ready.

The next optimization pass checks projection seams while D3 writes each path, removing a second parse of the SVG text. All 7,545 fixture geometries retained identical paths and bounds. Median base-country path generation fell from 26.84ms to 21.71ms over ten measured local runs; full-page timings varied and did not show a consistent gain. Build, lint, 457 tests, and four headless viewport checks passed. The visual review and design scan found no new issues. Verdict: ready. No visual rules or assets changed.
