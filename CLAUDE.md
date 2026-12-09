# Remotion video project

Remotion 4.0.548. The project root is this folder.

- Skills are in `.claude/skills/` (copy of `.agents/skills/`). Start with `remotion-best-practices`.
- Compositions: `src/Composition.tsx`. Current ID: `MyComp` (1920x1080, 30fps, 10s).
- Preview: `npm run dev`, or the `studio` config in `.claude/launch.json` (port 3123).
- Render: `npx remotion render MyComp out/<new-name>.mp4`
- Check: `npm run lint`
- Fresh checkout or missing `node_modules`: `npm ci`
- Keep this folder's path short: Windows path limits break the bundled render browser in deeply nested folders.
- Several sessions may share this folder: do not overwrite another session's compositions or renders.
