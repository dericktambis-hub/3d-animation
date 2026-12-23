# Style 01: Ricks Clips

## Visual target
Hybrid expressive 2D characters in detailed game-like 3D worlds. This is an original production profile, not a claim about the reference creator’s software. Use original or licensed assets. User-specific overrides are permitted and recorded; do not silently mix styles.

## Character / subject assets
Oversized round off-white heads, dark organic outlines, compact clothed torso, thin articulated dark limbs, simple eyes, eyebrows, mouth and illustrated hair. Author front, profile, rear and three-quarter views.

## Environment, color, lighting and materials
Fully developed spatial locations: textured architecture, streets, vehicles with interiors, furniture, vegetation, contextual props. Bright natural lighting, directional shadows, glass and metal highlights.

## Animation and camera
World-space articulated layered sprites or textured meshes, angle-specific pose swaps, depth testing, contact shadows and correct occlusion. Animate expressions, walking, sitting, gestures and independent object activity. Aerial, street-level, interior close-ups, tracking.

## Typography and audio
White heavy sans-serif with black outline, short lower-middle phrases. Choose narration-led BGM, contextual ambience and synchronized action SFX; do not copy reference audio.

## Proposed technical route
Three.js + layered SVG/raster or textured meshes + GLB assets. Verify actual tools and asset availability before committing. Use deterministic frame evaluation and the common render/QA contract.

## Acceptance criteria and targeted regression
Reject featureless stick figures, primitive-only rooms, floating overlays, flat backdrop substitutions. Test character blink and walk, prop contact, camera parallax and depth occlusion in a populated location.
Inspect actual artwork and rendered frames at intended output size, plus continuous motion. Record evidence and PASS/FAIL/BLOCKED; repair failures before preview. No visual quality downgrade without explicit user consent.
