---
name: remind-typescript-check
enabled: true
event: stop
pattern: .*
---

✅ **Before completing - TypeScript check reminder**

You're about to finish work. For Arkived code quality:

**Required checks:**
- [ ] Run `cd frontend && npx tsc --noEmit` - TypeScript strict mode passes?
- [ ] Run `cd worker && npx tsc --noEmit` - Backend types correct?
- [ ] No `console.log` statements left in code
- [ ] Components follow Engineering Library design system
- [ ] Error boundaries in place for new components

**If you haven't run these:**
Run them now before marking complete.

**Design system quick check:**
- Using correct color tokens (paper-cream, blueprint-navy, stamp-red)?
- Sharp corners (2px border-radius) for technical feel?
- Proper font hierarchy (font-serif, font-condensed, font-mono)?

Only mark complete if all checks pass.
