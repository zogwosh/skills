---
name: skill-creator
description: Design, create, refactor, or review reusable Agent Skills using progressive disclosure (sharp trigger metadata, concise SKILL.md core workflow, and on-demand references/, scripts/, and assets/). Use when creating a new skill, updating or splitting an existing bloated skill, or when another skill (such as capture-lesson) escalates a workflow to L5.
---

# Skill Creator

Create and refactor Agent Skills so they load cheaply, trigger reliably, and stay easy to maintain across coding harnesses.

Read [references/progressive-disclosure.md](references/progressive-disclosure.md) when splitting content across layers, writing `description` triggers, or auditing an existing skill for bloat.

## When to Create vs. Update

- **Create** a new skill only for a repeatable, multi-step workflow that carries across tasks or repos.
- **Update** an existing skill when a new lesson extends its workflow or edge cases—prefer adding/updating `references/` over growing `SKILL.md`.
- **Do not create a skill** for a single rule, fact, or statically enforceable invariant; put those in lint/types/CI, tests, scripts, or project instructions (`AGENTS.md`/`CLAUDE.md`) instead.

## Workflow

1. **Check for overlap and define scope**
   - Search existing skills first; merge into an existing skill rather than creating a near-duplicate.
   - Keep the skill directory **self-contained**: no `../` links outside the skill directory, no hardcoded harness-private paths (like `~/.claude/` or `~/.codex/`), and no secrets or private URLs.
   - Name the directory and frontmatter `name` identically in lowercase `kebab-case` (2–50 chars).

2. **Write trigger-focused frontmatter (Layer 1 — always loaded)**
   - Keep `description` compact and specific: **what it does + when to trigger + key domain terms** (and explicit non-triggers if easily confused with another skill).
   - Do not put workflow steps, examples, or history in `description`.

3. **Structure with progressive disclosure (Layers 2 & 3)**
   - **`SKILL.md` (Layer 2 — loaded on trigger)**: keep concise (target ~50–150 lines; hard smell test >200 lines). Include only the core workflow, decision rules, constraints, and relative links telling the agent **when** to read each resource.
   - **`references/` (Layer 3 — loaded on demand)**: move decision matrices, edge-case catalogs, long examples, API schemas, and checklists here. Keep references 1 level deep from `SKILL.md` and link them explicitly with a loading condition.
   - **`scripts/` (Layer 3 — executed, not stuffed into context)**: move repeated deterministic commands, parsers, or validators into self-contained scripts.
   - **`assets/` (Layer 3 — copied/rendered on demand)**: store reusable templates or static fixtures.
   - Never dump session post-mortems, narrative backstory, or duplicate instructions across `SKILL.md` and `references/`.

4. **Draft the minimal files**
   - Write `SKILL.md` in direct, imperative steps.
   - For updates to an existing skill: if adding content pushes `SKILL.md` past ~150–200 lines or introduces branch-specific detail, extract that branch into `references/<topic>.md` and leave a 1-line conditional link in `SKILL.md`.

5. **Verify before finishing**
   - Run the repository's validator/checks if present (e.g., `npm run validate`, `npm run typecheck`) to confirm frontmatter, naming, relative links, and secret scanning pass.
   - Sanity-check 2–3 realistic prompts:
     - **Should trigger**: matches `description` cleanly without guessing.
     - **Should not trigger**: adjacent tasks do not falsely match.
     - **Context budget**: a typical run only needs `SKILL.md` plus the single relevant `references/` file.
