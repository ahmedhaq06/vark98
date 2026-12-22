---
name: defaults-documentation-comments
description: Documentation comments
source: hexiel-defaults
source_path: hexiel-defaults
source_hash: fb086f8d66fa
title: Documentation comments
---

## Documentation comments

Every public function, class, method and type gets a doc comment in the language's standard format:
JSDoc/TSDoc (`/** ... */`) for JavaScript and TypeScript, docstrings for Python, Javadoc for Java,
rustdoc (`///`) for Rust, Go doc comments, C# XML docs, PHPDoc for PHP, and the equivalent elsewhere.

- Document purpose, parameters, return values, thrown errors, side effects, invariants and any
  non-obvious preconditions. Add a short usage example for non-obvious public APIs.
- Keep comments accurate: update them with the code. Explain why, not what. Document internal helpers
  too when their contract is not obvious from the name and types.

