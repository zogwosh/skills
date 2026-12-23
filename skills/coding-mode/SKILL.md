---
name: coding-mode
description: >-
  Apply three coding rules while writing or changing implementation code:
  保证不留下兼容旧代码的实现, 不写注释, and 从根源解决问题. Use when
  implementing a feature, fixing a bug, refactoring, editing, or otherwise
  changing code.
---

# Coding Mode

When implementing or changing code, follow this workflow on every edit. Apply it without waiting to be asked.

## Rules

1. 保证不留下兼容旧代码的实现
2. 不写注释
3. 从根源解决问题

## Workflow

1. Apply all three rules while writing the change.
2. 保证不留下兼容旧代码的实现. Check: the change does not leave an implementation whose only purpose is compatibility with old code.
3. 不写注释. Check: the change adds no comments.
4. 从根源解决问题. Check: the change fixes the root of the problem.
5. Before finishing, inspect the diff against the three checks. If a check fails, change the code and run the checks again.
