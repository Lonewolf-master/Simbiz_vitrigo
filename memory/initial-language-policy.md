---
name: initial-language-policy
description: Policy for initial platform languages and future translation expansion
metadata:
  type: project
---

# Initial Language Policy (ODP-0001)

[[ODP-0001]] recommends:
- Build i18n infrastructure (CON-0015) from start.
- Launch with English active.
- Enable French via feature flag post-pilot.
- Support additional languages via future config/flags.

**Why:** Avoids re-engineering infrastructure while supporting market needs in Cameroon.
**How to apply:** Use `react-i18next` or similar, store strings in JSON, keep language/locale as a configurable parameter (DEC-0006 principles).
