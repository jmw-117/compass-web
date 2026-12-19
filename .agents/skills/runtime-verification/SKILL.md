---
name: runtime-verification
description: Verify actual user-facing behavior when a task changes or claims runtime functionality.
---
# runtime-verification

Version: 0.3.0 (candidate)

## Activation
Verify actual user-facing behavior when a task changes or claims runtime functionality.

## Preconditions
Read project requirements, permissions and available tools; preserve production boundaries.

## Protocol
Identify the affected interface and observable acceptance criteria. Discover actual setup and test commands; use representative synthetic inputs and authorized environments. Reproduce the relevant flow before changes where applicable; repeat after changes. Capture interaction sequence, expected and actual outcomes, revision and evidence location. Use comparable traces for performance claims. A build or screenshot alone cannot prove interaction. Record verified feature routes and cleanup when reusable. For a typo or static edit, inspect the diff and relevant links instead of launching the app. If runtime access is blocked, report the unverified claim.

## Completion
Report observed behavior, checks, evidence, limitations and reproducible procedure.

## Upstream reference
[Lauren-inspired reference](../../upstream/lauren-poteto/SKILL.md).
