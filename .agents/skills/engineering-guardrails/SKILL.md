---
name: engineering-guardrails
description: Prevent recurring engineering failures with the smallest effective enforceable constraint.
---
# engineering-guardrails

Version: 0.3.0 (candidate)

## Activation
Prevent recurring engineering failures with the smallest effective enforceable constraint.

## Preconditions
Read project requirements, permissions and available tools; preserve production boundaries.

## Protocol
Start from observed failure and trace what permits recurrence. Prefer architecture or data invariants, then types, lint, compiler or CI checks, then concise judgment rules or skills. Inspect canonical helpers and existing patterns before adding alternatives. Scope changes to authorized work; propose broader changes separately. Test both forbidden and valid cases, assess false positives and maintenance cost, document exceptions and rollback. Do not impose universal project-specific bans or introduce tooling for trivial edits.

## Completion
Record failure, selected constraint, valid/invalid test evidence, residual risk and rollback.

## Upstream reference
[Lauren-inspired reference](../../upstream/lauren-poteto/SKILL.md).
