---
name: initial-language-policy
description: Approved launch languages and unresolved translation operations
metadata:
  type: project
---

# Initial Language Policy (ODP-0001 / DEC-0020)

## Approved
- English and French are both required in the initial launch experience.
- Provide locale-ready UI resources and an explicit user-selectable language choice.
- Do not defer French behind a post-pilot feature flag.

## Still unresolved
- Translation owner and review process.
- How user-generated product/store text is represented across locales.
- Missing-translation fallback behavior.
- Automatic translation is not authorized by the launch-language decision.

**Authority:** Product Owner direction, 2026-12-11.
**How to apply:** Build UI localization support for English and French. Keep user-authored text in its original form unless a separate approved content-translation policy is recorded. Do not claim TODO-0007 complete until the remaining policy and implementation are complete.
