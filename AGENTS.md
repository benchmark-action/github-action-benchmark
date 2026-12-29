# Agent rules

- One exported function per file, named after it; a feature's files go in one folder (`src/toolOptions/`).
- `src/config.ts`, `extract.ts`, `write.ts` stay wiring: new logic goes in its own file.
- `test/` mirrors `src/`: `src/toolOptions/parseToolOptions.ts` → `test/toolOptions/parseToolOptions.spec.ts`.
- No comments by default. Only a reason the code cannot show.
- Never `as unknown as T`.
- New dependencies, actions and tools: look up the current release, give an explicit version.
- PR descriptions never mention the stack or sibling PRs.
