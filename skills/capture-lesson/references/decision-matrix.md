# Decision Matrix

Use this reference when choosing where and how to persist a lesson from a conversation.

## Escalation Ladder (L1 → L5)

Always pick the **highest** layer that reliably prevents recurrence.

| Layer | Mechanism | Best for | Avoid when |
| :--- | :--- | :--- | :--- |
| **L1** | Lint rules, custom AST rules, stricter compiler/type flags, CI/pre-commit validators | Banned APIs, import boundaries, naming/path conventions, missing fields, formatting, secret patterns, config invariants | The constraint requires runtime behavior or subjective architectural judgment |
| **L2** | Unit, integration, or regression tests | Logic bugs, edge cases, parser/serializer quirks, state transitions, API contracts | A static check can already reject the mistake before runtime |
| **L3** | Scripts, generators, templates | Multi-flag commands, setup steps, boilerplate where forgetting one step breaks things | A simple check or single default option already solves it |
| **L4** | Project instruction files (`AGENTS.md`, `CLAUDE.md`) or ADRs | Design trade-offs, cross-module intent, communication rules, conventions tools cannot inspect | The rule is mechanically checkable (move it up to L1/L2) |
| **L5** | Personal or project skill (`SKILL.md`) | Repeatable multi-step workflows (diagnosis, migration, review, release) | The lesson is just a single rule or fact |

## Scope Guide

- **Current repository**: Framework/library rules, repo-specific lint config, codebase architecture, CI checks.
- **Personal / cross-repo**: General coding habits, recurring cross-project workflows, reusable skills distributed via `magpie` or similar tools.

## Existing Guardrail Checklist

Before adding a new rule or note, check:

1. Does an equivalent lint/type/CI rule already exist?
   - If **yes** and it didn't catch the issue: inspect file globs, ignore lists, CI triggers, and exit codes. Fix the gap instead of duplicating.
2. Is there already a related entry in `AGENTS.md`, `CLAUDE.md`, or docs?
   - If **yes**: tighten or merge into the existing section.
3. Does the new rule contradict an existing convention?
   - If **yes**: stop and ask the user to resolve the conflict.

## L1 Lint Rollout Checklist

When adding a new lint or static check:

1. Detect the repository's existing linter/checker first (e.g., ESLint, Biome, oxlint, Ruff, `tsc`, custom validate script) — do not introduce a second toolchain unnecessarily.
2. Run the rule against the current codebase to measure blast radius.
   - Zero/few violations → enable as `error` and fix them in the same change (or keep minimal).
   - Many legacy violations → propose `warn`, scoped override (new/changed files), or a separate cleanup task.
3. Verify the rule **actually fails** on the bad pattern from the conversation (or a minimal reproduction) and **passes** on the fixed pattern.

## L5 Skill Design Checklist (Progressive Disclosure)

When a lesson escalates to **L5** (reusable skill):

1. **Invoke `skill-creator` first** if it is available in the current environment; do not duplicate its full guide here or use `../` cross-skill links.
2. If `skill-creator` is not installed, enforce the minimum three-layer split:
   - **Frontmatter (`name`, `description`)**: state what the skill does + when to trigger (+ key domain terms / non-triggers). No workflow steps in `description`.
   - **`SKILL.md` body**: keep lean (core workflow, decision rules, conditional pointers only; avoid long post-mortem prose).
   - **`references/` / `scripts/` / `assets/`**: move branch-specific details, long examples/tables, and deterministic commands here, linked 1 level deep with explicit "read when..." conditions.
3. **Updating an existing skill**: prefer adding or tightening a `references/` file over appending paragraphs to `SKILL.md`.
4. **Stay portable**: keep the skill directory self-contained (no `../`, no harness-private paths, no secrets) and run the repo validator if available.

## Proposal Template

Use this compact format when proposing lessons to the user:

```markdown
### Lesson 1: <short title>
- **Symptom**: <1 sentence>
- **Root cause**: <why it happened>
- **Layer**: L1 (`lint`) — <brief reason>
- **Scope**: Repository / Personal
- **Target**: `<path/to/file>`
- **Change**: <minimal summary>
- **Verification**: <exact command or reproduction check>
```
