# Progressive Disclosure Guide

Load this reference when designing a new skill, refactoring a long `SKILL.md`, or reviewing whether a skill obeys progressive disclosure.

## The Three-Layer Model

| Layer | File | When Loaded | What Belongs Here | Target Budget |
| :--- | :--- | :--- | :--- | :--- |
| **L1 — Metadata** | `SKILL.md` frontmatter (`name`, `description`) | Always in context | Routing signal: what the skill does, when to trigger, key nouns/verbs, boundary vs. sibling skills | 1–3 concise sentences |
| **L2 — Core Body** | `SKILL.md` markdown body | When the skill triggers | Core workflow, decision gates, non-negotiable constraints, conditional pointers to L3 files | ~50–150 lines (review if >200) |
| **L3 — Resources** | `references/`, `scripts/`, `assets/` | Only when a specific step needs them | Long examples, schemas, checklists, platform-specific branches, deterministic helper scripts, templates | Focused, single-topic files |

## Writing Effective `description` (Layer 1)

Use this formula:

> `<Verb + capability>. Use when <trigger scenarios / user intents / artifact types>. <Optional: Do not use for ...>`

- **Weak**: `Helps with skills and best practices.` (Too vague—false positives or never triggered.)
- **Strong**: `Design, create, refactor, or review reusable Agent Skills using progressive disclosure. Use when creating a new skill, splitting a bloated SKILL.md, or when another skill escalates a workflow to L5.`

## Splitting Rules (Layer 2 → Layer 3)

Extract content out of `SKILL.md` when any of these holds:

- A section is only needed on **one branch** of the workflow (e.g., L1 rollout vs. L5 skill design, or framework A vs. framework B).
- A table, checklist, template, or example block exceeds ~20–25 lines and is only consulted at a specific step.
- Steps are deterministic and error-prone when typed by hand → move into `scripts/` instead of describing them in prose.
- You are appending a "lesson learned" or edge case to an existing skill → put it in the matching `references/*.md` file unless it changes the top-level workflow.

Keep links **flat and conditional** inside `SKILL.md`:

- **Good**: `Read [references/edge-cases.md](references/edge-cases.md) when migrating legacy configs.`
- **Bad**: `See references/edge-cases.md for more info.` (Agent does not know whether to load it now.)
- **Bad**: Deep chains like `SKILL.md → references/a.md → references/b.md` (Agents may stop before reading the second hop.)

## Common Anti-Patterns

- **Monolithic `SKILL.md`**: cramming every rule, example, and FAQ into one file, wasting context on every trigger.
- **Post-mortem dump**: copying conversation transcripts or "we tried X and it failed because Y" narratives instead of crisp rules.
- **Duplicated instructions**: repeating the full contents of a `references/` file inside `SKILL.md`.
- **Cross-skill relative links**: linking `../other-skill/...`, which breaks standalone distribution. Reference sibling skills by name (e.g., `skill-creator`) instead.
- **Harness lock-in**: hardcoding tool-private paths like `~/.claude/skills/` or assuming a harness-specific internal API.

## Quick Review Checklist

- [ ] `name` matches directory name (`kebab-case`, 2–50 chars).
- [ ] `description` clearly states capability + trigger conditions (+ boundaries if needed).
- [ ] `SKILL.md` contains only core workflow, decision rules, and conditional links (~50–150 lines).
- [ ] Branch-specific details, templates, and long checklists live in `references/` (1 hop from `SKILL.md`).
- [ ] Deterministic repeatable operations live in `scripts/` where helpful.
- [ ] All markdown links are relative and stay inside the skill directory.
- [ ] No secrets, private URLs, or harness-private paths.
