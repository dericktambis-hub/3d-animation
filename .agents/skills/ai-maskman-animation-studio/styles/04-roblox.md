# Style 04: Roblox

## Visual target
Immersive 3D game-style animation. This is an original production profile, not a claim about the reference creator’s software. Use original or licensed assets. User-specific overrides are permitted and recorded; do not silently mix styles.

## Character / subject assets
Original block-like articulated avatars with sculpted hair, textured clothes, shoes and accessories; original NPCs and creatures.

## Environment, color, lighting and materials
Bright saturated modular worlds, studded/checkerboard floors, platforms, fences, obstacles, collectibles, contextual architecture; plastic materials and game lighting.

## Animation and camera
Skeletal walking/running/jumping, collecting/carrying/dropping, independent NPC actions, contact and collision. Smooth third-person follow, side view, scale reveals; emissive particles where relevant.

## Typography and audio
Bold gaming prompts, arrows and relevant HUD; white outlined text, red warnings, green success indicators. Choose narration-led BGM, contextual ambience and synchronized action SFX; do not copy reference audio.

## Proposed technical route
Three.js, rigged GLB, modular assets, deterministic motion; physics only when needed. Verify actual tools and asset availability before committing. Use deterministic frame evaluation and the common render/QA contract.

## Acceptance criteria and targeted regression
Reject featureless cube avatars, Minecraft substitution, flat backgrounds and copied proprietary assets. Test follow camera, pickup contact, costume and collision.
Inspect actual artwork and rendered frames at intended output size, plus continuous motion. Record evidence and PASS/FAIL/BLOCKED; repair failures before preview. No visual quality downgrade without explicit user consent.
