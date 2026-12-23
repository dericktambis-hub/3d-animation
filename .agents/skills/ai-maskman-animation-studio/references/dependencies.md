# Upstream dependency registry

This is an original orchestration skill. No third-party source is vendored or rebranded. Use the following upstream resources as optional external dependencies. They retain their own licenses and terms. Before installation inspect README, actual skill path, LICENSE, required runtimes, external calls, scripts and current release; obtain user authorization. Prefer existing installed versions; select only relevant capabilities. Record exact versions/commit and license in project manifest. No automatic paid API calls, secret disclosure, external uploads or untrusted remote commands. If an upstream skill is absent, use original workflow instructions and supported tools where possible. Do not claim all dependencies installed just because this file exists.

| Resource | Upstream | Use |
|---|---|---|
| Three.js Skills | https://github.com/CloudAI-X/threejs-skills | 3D scene and animation guidance; MIT license page checked 2026-12-09 |
| Watch | https://github.com/bradautomates/claude-video/tree/main/skills/watch | reference video evidence; prefer local engine; confirm transcription dependencies and cloud consent |
| REA Video | https://github.com/JuneYaooo/rea-video | reference shot breakdown; inspect installation and license |
| Shot Director | https://github.com/AustinZ21/cinematic-skills | camera and shot planning; locate actual skill directory; repository lists MIT |
| Webapp Testing | https://github.com/anthropics/skills/tree/main/skills/webapp-testing | browser tests; upstream path provided, direct page verification was unavailable during package creation |
| HyperFrames | https://github.com/heygen-com/hyperframes | browser timeline and render; inspect current CLI and Node requirements |
| Three.js | https://github.com/mrdoob/three.js | browser 3D runtime |
| GSAP | https://github.com/greensock/GSAP | timeline and motion; verify current license and redistribution conditions |
| Blender | https://docs.blender.org/api/current/ | optional local offline 3D renderer and Python API |
| FFmpeg | https://ffmpeg.org/ | encode, mix and media inspection; verify build/license |
| Playwright | https://playwright.dev/ | local browser automation and frame capture |

## Setup strategy
Antigravity recognizes workspace `.agents/skills/<skill-name>/SKILL.md` (legacy `.agent/skills` also supported per official docs); consult https://antigravity.google/docs/skills/ for current host-specific paths. Use a single user-facing controller skill; external tools may still need installation. The skills package manager can discover/install upstream skill folders; check `npx skills --help` and current official instructions before use. Do not run an all-skills install blindly. Select Antigravity and workspace scope when available. Alternatively fetch the verified repo at a pinned revision into a temporary directory, inspect it, and copy only the relevant skill directory with its required supporting files and license into workspace skills. Never overwrite existing skills without permission. Restart/reload if necessary and verify the host can actually read the installed skill. HyperFrames current docs describe `npx skills add heygen-com/hyperframes` and individual skill selection; check actual local requirements and CLI help. Installing an instruction skill is not equivalent to installing a rendering runtime.
