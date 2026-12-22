---
name: defaults-coding-rules-nasa-power-of-10
description: Coding rules (NASA Power of 10)
source: hexiel-defaults
source_path: hexiel-defaults
source_hash: fb086f8d66fa
title: Coding rules (NASA Power of 10)
---

# Hexiel default project instructions

## Coding rules (NASA Power of 10)

Apply these rules to every language and code change:

1. Simple control flow: shallow nesting, no clever jumps; recursion only when bounded and needed.
2. Every loop, retry and wait has a fixed upper bound.
3. Acquire resources up front and release them; nothing grows without limit (memory, files, connections, queues).
4. Functions fit on one screen (about 60 lines) and do one thing.
5. Assert what must be true (preconditions, invariants); fail loudly.
6. Keep data in the smallest scope; avoid globals and shared mutable state.
7. Check every return value and error; validate input at boundaries; never swallow an error.
8. Avoid metaprogramming, macros and dynamic magic; write what the code does.
9. Limit indirection: no deep callback chains, hidden aliasing, or layers that only forward calls.
10. Zero warnings: compiler, linter and type checker clean, every analyzer on.

Also follow DRY: one source of truth. Before writing code, search for what already does it and reuse or
extend it. Keep changes small and focused, and preserve unrelated behaviour.

