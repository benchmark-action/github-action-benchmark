Before opening a pull request, read and follow CONTRIBUTING.md. Its contribution rules, including linking an accepted issue, apply to AI-assisted work.

# Agent rules

- Each file exports one function and is named after it, e.g. `parseToolOptions()` lives in `parseToolOptions.ts`.
- Files belonging to one feature share a folder under `src/`, e.g. `src/toolOptions/`.
- `src/config.ts`, `extract.ts`, `write.ts` stay wiring: new logic goes in its own file.
- Top-down: entry point or main flow first, helpers below in the order they are called.
- `test/` mirrors `src/`, e.g. `src/toolOptions/parseToolOptions.ts` → `test/toolOptions/parseToolOptions.spec.ts`.
- No comments by default. Only a reason the code cannot show.
- Never `as unknown as T`.
- New dependencies, actions and tools: look up the current release, give an explicit version.
- PR descriptions tell the reviewer what they need to know: the change, why, trade-offs, risks. No stack info, no test counts.
