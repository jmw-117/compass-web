---
name: systematic-diagnostics
description: Investigate failures or regressions.
---
# systematic-diagnostics

Version: 0.3.0 (candidate)

## Activation
Investigate failures or regressions.

## Preconditions
Read applicable project requirements, governance and available tools. Confirm authority before consequential external actions.

## Protocol
Reproduce failure with a minimal observable test. Record expected and actual behavior. Rank falsifiable hypotheses and test one variable at a time. Fix root cause, run regression and related tests, remove temporary instrumentation. If reproduction is unavailable, report uncertainty rather than claiming a fix.

## Completion
Reproduction, root cause evidence, patch and test results. Report missing capabilities and unverified results explicitly.

## Operational refinements
Establish a red-capable feedback loop before modifying code. Minimize the failing case, rank three to five falsifiable hypotheses when useful, instrument selectively, then remove instrumentation after regression passes.

## Upstream reference
[Reference snapshot](../../upstream/mattpocock/skills/engineering/diagnosing-bugs/SKILL.md), pinned in upstream manifest.

## Evidence and reliability refinement
Trace actual calls and data flow before naming a cause. Exercise the same affected interface before and after a fix; label blocked reproduction and untested hypotheses.
See [Lauren-inspired reference](../../upstream/lauren-poteto/SKILL.md).
