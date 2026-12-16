# Phase 14 — Responsive, Compatibility & Accessibility Coverage

## Scope (`ACC-001`..`ACC-016`)
- **Automated `axe-core` WCAG Audits:** Runs `axe-core` inside headless Chrome on `/login`, `/app/home`, `/app/diet`, `/app/reports/export`, and `/app/assistant` asserting zero **critical** accessibility violations (while logging minor/moderate contrast notices transparently).
- **Multi-Viewport Layout Checks:** Validates navigation visibility, horizontal overflow (`scrollWidth <= innerWidth + 2`), grid responsiveness, and table wrapping across `1920x1080`, `1440x900`, `1366x768`, `1024x768`, `768x1024`, `390x844`, `375x812`, and `360x800`.
- **Keyboard, Focus, Media & Android Inspection:** Verifies `Tab` keyboard traversal, `aria-label` / form `<label>` associations, dark/light theme contrast tokens, `@media print` & `prefers-reduced-motion`, and static inspection of Android Compose `contentDescription` / `sp` font-scaling units in `diawell123`.

> **Compliance Disclaimer:** Automated `axe-core` and DOM checks catch common structural/WCAG issues (~30–40% of barriers); they do **not** guarantee full WCAG 2.1 AA compliance without manual screen-reader (TalkBack/NVDA) verification.
