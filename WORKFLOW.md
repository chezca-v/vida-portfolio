# FE-03 Workflow Comparison

Two builds of the same settings form (`/vida-console/settings`): a one-sentence prompt (`feat/fe03-settings-vague`) and a spec-driven prompt (`feat/fe03-settings-spec`).

## Correctness
- **Vague:** typecheck, lint, 7 `node:test` cases and `npm run build` pass. There is no `availabilityMode`; availability is free text, so the badge cannot reflect open, limited or closed. The booking link is optional in every case. Settings live in an in-memory store, so nothing persists.
- **Spec:** 45 vitest cases pass. Mode drives the badge, and an empty link is valid only when closed. Persistence is still missing there too, so it keeps a localStorage draft only.
- **Vague, production:** `next start` returned HTTP 200 with a "not found" body (a soft 404). `isOwner()` is a placeholder returning `NODE_ENV !== "production"`.

## Accessibility
Round 1 was better than I expected: labels linked by `htmlFor`, `aria-invalid`, `aria-describedby`, and `FieldError` renders `role="alert"`. Both rounds meet the same checks. The difference is that Round 2 validates on the client (`onTouched`), while Round 1 shows errors only after a server round trip, and its page has no robots metadata of its own.

## Edge Cases
- **Vague:** no cross-field rule, so a closed or open state cannot require a link; blank availability is allowed.
- **Spec:** whitespace-only text, `http://`, hostless URLs, an empty email and an invalid email are all tested.

## Review Effort & End-to-End Time
- **Vague:** 14 files and 912 inserted lines (lockfile excluded), including five generated shadcn primitives. End-to-end: 32 minutes, as timed by the repository owner.
- **Spec:** six files changed plus tests. End-to-end: 5 minutes, as timed by the repository owner.
- **Caveat:** Round 1 ran in a fresh session that still loaded `CLAUDE.md`. Round 2 ran inside a long session, so the timings are not a clean comparison.

## AI Mistake Caught
Round 2's first version of `siteConfigForm.tsx` used `watch("availabilityMode")`. `npm run lint` flagged `react-hooks/incompatible-library`; I replaced it with `useWatch({ control, name })`. A second slip: `vitest.config.ts` produced a CJS/ESM warning, so I renamed it to `.mts`. A third was my own false positive: an HTML check reported the submit button as disabled because it matched the Tailwind `disabled:` class. Inspecting the real attributes showed it was not disabled.

## Verdict
The vague prompt produced a working, accessible server-validated form quickly, but it skipped the domain rule (availability mode). The spec prompt encoded that rule, so it could be tested.
