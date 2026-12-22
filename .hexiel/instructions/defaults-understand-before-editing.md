---
name: defaults-understand-before-editing
description: Understand before editing
source: hexiel-defaults
source_path: hexiel-defaults
source_hash: fb086f8d66fa
title: Understand before editing
---

## Understand before editing

Before changing a function, discover its full context:

- Read the complete function and its surrounding module, not a partial snippet.
- Find every caller, reference, override and usage (grep, where_is, lsp references); check what
  depends on its signature, return value, errors and side effects.
- Check types, contracts, invariants, existing tests and related code paths.
- Confirm exactly what the function does and how it is used before editing; never guess at behaviour.
  Preserve unrelated behaviour and keep the public contract stable unless the task asks to change it.

