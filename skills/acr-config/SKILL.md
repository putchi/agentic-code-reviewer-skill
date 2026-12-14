---
name: acr-config
description: >
  Configure the Agentic Code Reviewer for this repo by creating or updating
  .acr.json, or change the user-wide default for when reviews start. Use when the user asks to configure code review, create or edit
  .acr.json, stop or pause reviews while they are still working, disable or
  re-enable the review gate, skip code reviews for this repo, exclude files or
  folders from review, or change review models. Also use proactively when the
  user has repeatedly declined the review-gate prompt.
---

# Configure Agentic Code Reviewer (.acr.json)

Create or update the repo-level `.acr.json` that controls the Agentic Code
Reviewer's Stop-hook gate, model choices, and review scope.

## Recognized `.acr.json` keys

Only these keys are read — never write anything else:

| Key | Type | Effect |
|---|---|---|
| `disableStopHook` | boolean | `true` fully disables the session-exit review gate for this repo |
| `stopHookMode` | `"disabled"` \| `"prompt"` \| `"auto"` | Gate behavior: review only on request (default), ask before reviewing, or review automatically |
| `models` | object | Per-role model overrides: `{ "balanced": "...", "fast": "...", "judge": "..." }`. Values must be **full model IDs** (e.g. `claude-haiku-4-5-20251001`), not aliases |
| `outOfScope` | string[] | Glob patterns for changed files reviewers should treat as out of scope (only CRITICAL security findings are kept for them) |

## User-wide default (all repos)

The same `stopHookMode` key in `~/.claude/agentic-code-reviewer/settings.json`
(or `$ACR_SETTINGS_DIR/settings.json`) sets the default for every repo. It is
the same value the review UI settings drawer writes.

- Resolution order: `ACR_STOP_HOOK_MODE` env, user settings, repo `.acr.json`,
  then the built-in default `"disabled"`.
- A user-wide value overrides the repo value. Before you write a repo
  `stopHookMode`, read the user settings file. If it holds a different
  `stopHookMode`, tell the user that the repo value has no effect until that
  key is changed or removed.
- A repo value of `"auto"` runs as `"prompt"` unless the user settings (or the
  env variable) also say `auto`. For "review automatically", set `auto` in the
  user settings file. Tell the user that this applies to all repos.
- When the user says "for all repos", "everywhere", or "by default", edit the
  user settings file. Change only the `stopHookMode` key and keep the other
  keys. Delete the key to return to the built-in default.
- When the user does not state a scope, ask once: this repo or all repos.

Related: a repo-level `.acrignore` file (gitignore-style patterns, no `!`
negation) excludes files from the review diff entirely.

## Steps

1. **Read existing config.** Check the working tree `.acr.json` first, then
   `git show HEAD:.acr.json`. Also check `.acrignore`. Preserve any existing
   keys you are not changing.

2. **Map the user's intent:**
   - *"Stop reviewing, I'm still working" / "pause reviews"* → set
     `"stopHookMode": "disabled"`. Mention the session-only alternative
     (`export ACR_STOP_HOOK_MODE=disabled`) and how to re-enable
     (`"stopHookMode": "prompt"`). `"disabled"` is already the built-in
     default, so first find where `prompt` or `auto` is set (user settings or
     `.acr.json`) and change it there.
   - *"Never review this repo"* → set `"disableStopHook": true`.
   - *"Only review when I ask"* → set `"stopHookMode": "disabled"` and note
     `/code-review` still works manually.
   - *"Ask me before reviewing"* → `"stopHookMode": "prompt"`.
   - *"Review automatically"* → `"stopHookMode": "auto"`.
   - *"Reviews are too slow"* → suggest faster `models` overrides and pruning
     scope with `outOfScope` / `.acrignore`.
   - *"Don't review X"* → add glob(s) to `outOfScope` (kept but deprioritized)
     or `.acrignore` (excluded from the diff entirely). Prefer `outOfScope`
     unless the user explicitly wants files invisible to reviewers.

3. **Propose scope exclusions when creating a new file.** Inspect the project
   and suggest `outOfScope` globs for: generated code, vendored dirs,
   migrations, snapshots/fixtures (e.g. `**/__snapshots__/**`,
   `migrations/**`, `vendor/**`, `**/*.generated.*`). Lockfiles, minified
   assets, images, and build dirs are already excluded from the diff by
   default — do not add them. Show the proposed JSON and ask the user to
   confirm before writing.

4. **Write the file.** Valid JSON, 2-space indent, only recognized keys.
   `.acr.json` takes effect immediately — no commit needed (the gate reads
   HEAD first, then falls back to the working tree). Suggest committing it if
   the team should share the config.

5. **Confirm.** Summarize what changed and what behavior to expect at the next
   session exit.

## Proactive suggestion

The review gate records consecutive `no`/`skip` answers per repo in
`~/.claude/agentic-code-reviewer/skip-counts.json` (or `$ACR_SETTINGS_DIR`).
When the user has skipped 3+ prompts in a row, or their messages indicate they
are mid-work and don't want reviews yet, offer once — do not nag:

> You've skipped the last N review prompts. Want me to create `.acr.json` with
> `"stopHookMode": "disabled"` so the gate stays quiet while you work? You can
> re-enable it later or keep using `/code-review` manually.

Only write the file after the user agrees.
