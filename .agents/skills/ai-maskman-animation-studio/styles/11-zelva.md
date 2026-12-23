# Style 11: Zelva

## Visual target
Hand-drawn graphic novel characters in cinematic 2.5D environments. This is an original production profile, not a claim about the reference creator’s software. Use original or licensed assets. User-specific overrides are permitted and recorded; do not silently mix styles.

## Character / subject assets
Semi-realistic angular faces, expressive illustrated eyes, defined nose, organic variable-width black ink outlines, fine hatching, detailed hair strokes, skin shading, fabric folds, anatomically coherent hands. Original detailed raster or custom vector artwork, not primitive SVG.

## Environment, color, lighting and materials
Detailed textured illustrated scenery or stylized spatial sets: grass, trees, architecture, props, foreground/midground/background, warm highlights and cool shadows, selective depth of field, smoke/haze. Earthy olive, tan, muted pink and sunset orange are indicative not fixed.

## Animation and camera
Asset-first: author separate front/profile/rear/three-quarter artwork, facial variants, pose-specific hands and layered limbs/hair/clothes. Mesh deformation or articulated joints for suitable shots, authored keyframes for turns and complex actions. Never rotate a frontal sprite to fake rear view or billboard toward camera during rear tracking. Lock torso/head forward, match rear costume, foot plant and stride, camera follows behind; inspect start/mid/end and moving sequence. Use close-up, overhead, POV, over-shoulder, purposeful whip-pan and parallax; no exposed layer edges.

## Typography and audio
Golden yellow bold rounded sans-serif with thick black outline, short lower-middle narration phrases. Choose narration-led BGM, contextual ambience and synchronized action SFX; do not copy reference audio.

## Proposed technical route
PixiJS or equivalent layered mesh animation; Three.js for spatial environment as appropriate; depth masks, contact shadows, deterministic timeline, frame capture. Verify actual tools and asset availability before committing. Use deterministic frame evaluation and the common render/QA contract.

## Acceptance criteria and targeted regression
Reject generic smooth corporate cartoons, missing ink marks, rear-facing errors, broken joints, costume drift, flat slideshows. Mandatory regression: rear walking shot with camera following, stable identity/outfit, correct head and feet; plus close-up to validate ink texture and expressive face.
Inspect actual artwork and rendered frames at intended output size, plus continuous motion. Record evidence and PASS/FAIL/BLOCKED; repair failures before preview. No visual quality downgrade without explicit user consent.
