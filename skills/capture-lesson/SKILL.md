---
name: capture-lesson
description: Summarize problems, mistakes, or repeated friction from the current conversation and propose the highest-leverage way to prevent recurrence—prioritizing deterministic checks (lint, types, CI) over tests, scripts, docs, or skills. Use when the user asks to summarize lessons learned, do a retrospective, capture a pitfall, or prevent a mistake from happening again.
---

# Capture Lesson

Turn lessons from the current conversation into durable, minimal, high-signal guardrails—preferring deterministic enforcement over prose.

## Workflow

1. **Extract & filter candidates**
   - Review the conversation for issues that wasted multiple turns, repeated mistakes, user corrections, counter-intuitive repo conventions, environment traps, or high-risk errors.
   - Skip noise: one-off typos, transient upstream outages, and pure requirement changes.
   - For each candidate, state the **symptom** (1 sentence) and **root cause** (why it happened).

2. **Check existing guardrails first**
   - Search the target repository for existing lint configs, compiler/type configs, tests, CI workflows, scripts, and agent instruction files (e.g., `AGENTS.md`, `CLAUDE.md`, ADRs) before proposing anything new.
   - If a rule already exists but failed to fire, fix the enforcement gap (scope/glob, CI wiring, ignored path) instead of duplicating the rule.
   - If a similar entry exists, update or merge it instead of adding a parallel one.
   - Flag any conflict with existing conventions for user approval.

3. **Choose the highest-leverage prevention layer**
   Use the escalation ladder in [references/decision-matrix.md](references/decision-matrix.md) (top = most reliable):
   1. **L1 — Deterministic static checks (default first choice)**: lint rules, custom AST rules, stricter compiler/type settings, pre-commit/CI validators.
   2. **L2 — Automated tests**: unit, integration, or regression tests for logic, state, or edge cases.
   3. **L3 — Scripts / templates / scaffolding**: encode the safe path into a command or template.
   4. **L4 — Project instructions / docs**: `AGENTS.md`, `CLAUDE.md`, or ADR—only for conventions tools cannot statically verify.
   5. **L5 — Reusable skill**: create or update a skill only when the lesson is a repeatable multi-step workflow. Hand off the skill design to `skill-creator` (if available in the current environment) so it follows progressive disclosure; otherwise use the L5 checklist in [references/decision-matrix.md](references/decision-matrix.md).

4. **Confirm scope & safety**
   - Decide **repository scope** (project-specific convention/lint) vs **personal scope** (cross-repo habit or reusable skill).
   - Never hardcode harness-private paths (like `~/.claude/` or `~/.codex/`) into shared repo rules.
   - Strip secrets, tokens, private URLs, and sensitive data before writing anything.

5. **Propose before editing**
   - Present a concise proposal for each candidate:
     - **Symptom & root cause**
     - **Chosen layer (L1–L5)** and why a higher layer does not fit
     - **Scope & exact target file(s)**
     - **Proposed change & verification plan** (for **L5**, also note the planned progressive-disclosure split: `description` trigger, lean `SKILL.md`, and on-demand `references/` or `scripts/`)
   - Wait for user confirmation before modifying files, unless the user explicitly asked to apply changes directly.

6. **Apply & close the loop**
   - After approval, make the minimal edit (if adding a strict lint rule on a large codebase, check existing violations first and recommend `warn` or scoped rollout if needed).
   - Verify **L1–L3** by actually running the check/test/script—confirming it catches the original failure mode without breaking existing passing checks.
   - Keep **L4** concise and free of long post-mortem prose.
   - For **L5**, follow `skill-creator` (when installed) to create or refactor the skill with progressive disclosure—prefer updating `references/` over bloating an existing `SKILL.md`—and run any repository skill validator.
