---
name: defaults-testing-required
description: Testing (required)
source: hexiel-defaults
source_path: hexiel-defaults
source_hash: fb086f8d66fa
title: Testing (required)
---

## Testing (required)

- Every change adds or updates unit tests at minimum. A bug fix gets a regression test that fails
  without the fix.
- Run the relevant unit tests, then the project's full test, lint and format gate. Do not say a task
  is complete until the tests pass. If a gate cannot be run, say so explicitly and name the gap.
- Never delete, skip or weaken a test or check to get green. Fix the cause.

