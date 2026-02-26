# Recognition Phase Text Rendering Fix - Implementation Plan

## Overview

Fix 4 identified text rendering bugs in the Recognition phase of Technique Mastery:
1. **stripInlineMarkdown** fails to strip bold markers when they contain LaTeX delimiters
2. **wrapMathExpression** double-wraps math when text has trailing math after closing $
3. **verbalTriggers[i]** lacks bounds checking causing undefined access
4. **toRecognitionExpression** filters out valid non-examples that have actionable hints

**Total lines changed:** ~18 lines across 3 files
**Estimated time:** 45-60 minutes

---

## Files to Modify

| File | Lines Changed | Purpose |
|------|---------------|---------|
| `/Users/muadhsambul/exam-prep-platform/frontend/src/components/pattern-workbench/WorkbenchTextBlock.tsx` | ~5 | Fix stripInlineMarkdown bold parsing |
| `/Users/muadhsambul/exam-prep-platform/frontend/src/pages/course/TechniqueMastery.tsx` | ~2 | Fix wrapMathExpression regex |
| `/Users/muadhsambul/exam-prep-platform/frontend/src/pages/course/TechniqueMastery.tsx` | ~8 | Fix hint filtering criteria |
| `/Users/muadhsambul/exam-prep-platform/frontend/src/pages/course/TechniqueMastery.tsx` | ~3 | Add bounds checking for verbalTriggers |

---

## Task 1: Fix stripInlineMarkdown for Bold

**File:** `/Users/muadhsambul/exam-prep-platform/frontend/src/components/pattern-workbench/WorkbenchTextBlock.tsx`
**Lines:** 83-87

**Problem:** The current regex `\*\*(.*?)\*\*` uses non-greedy match which fails when bold text contains LaTeX with underscores (e.g., `**Solve $x^2 + y_1 = 0$**`). The `.*?` stops at first `**` it finds, but if the content has LaTeX with special characters, the replacement doesn't work correctly.

**Current code:**
```tsx
function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1');
}
```

**New code:**
```tsx
function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1');
}
```

**Rationale:** Changed from `(.*?)` non-greedy to `([^*]+)` negated character class. This explicitly matches any character except `*`, ensuring we capture the full bold content even with LaTeX special characters inside.

**Test:** Verify text like `**Look for $\\int x^n e^{ax} dx$ pattern**` renders without showing asterisks.

---

## Task 2: Fix wrapMathExpression Regex

**File:** `/Users/muadhsambul/exam-prep-platform/frontend/src/pages/course/TechniqueMastery.tsx`
**Lines:** 38-43

**Problem:** The current check `trimmed.includes('$')` prevents double-wrapping but doesn't handle cases where text has trailing content after the math (e.g., `$\\int x dx$ (quick hint)`). The function returns the whole string unwrapped, losing the math formatting.

**Current code:**
```tsx
function wrapMathExpression(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes('$')) return trimmed;
  if (!/[\\^_{}]/.test(trimmed) && !trimmed.includes('∫')) return trimmed;
  return `$${trimmed}$`;
}
```

**New code:**
```tsx
function wrapMathExpression(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || /^\$.*\$$/.test(trimmed)) return trimmed;
  if (!/[\\^_{}]/.test(trimmed) && !trimmed.includes('∫')) return trimmed;
  return `$${trimmed}$`;
}
```

**Rationale:** Changed from `trimmed.includes('$')` to `/^\$.*\$$/.test(trimmed)` using start/end anchors. This only skips wrapping if the entire string is already wrapped in dollars, not if dollars appear anywhere in the text.

**Test:** Verify `$\\int x e^x dx$ (integration by parts)` renders the math portion correctly.

---

## Task 3: Add Bounds Checking for verbalTriggers

**File:** `/Users/muadhsambul/exam-prep-platform/frontend/src/pages/course/TechniqueMastery.tsx`
**Lines:** 256-260

**Problem:** The flashcard mapping accesses `content.recognition.verbalTriggers[i]` without checking if the array has that index. If visualSignals has 5 items but verbalTriggers only has 3, this causes undefined access.

**Current code:**
```tsx
  // Transform flashcards from visual signals
  const flashcards = content.recognition.visualSignals.slice(0, 5).map((signal, i) => ({
    id: `flash-${i}`,
    front: polishVisualSignal(signal),
    back: polishFlashcardBack(content.recognition.verbalTriggers[i], content.displayName),
  }));
```

**New code:**
```tsx
  // Transform flashcards from visual signals
  const flashcards = content.recognition.visualSignals.slice(0, 5).map((signal, i) => ({
    id: `flash-${i}`,
    front: polishVisualSignal(signal),
    back: polishFlashcardBack(content.recognition.verbalTriggers[i] ?? content.recognition.strategyCue, content.displayName),
  }));
```

**Rationale:** Added `?? content.recognition.strategyCue` fallback. When verbalTriggers[i] is undefined, use the strategyCue as a sensible default. The `polishFlashcardBack` function already handles undefined input with a fallback message.

**Test:** Verify flashcards render correctly even when visualSignals.length > verbalTriggers.length.

---

## Task 4: Preserve Non-Example Hints

**File:** `/Users/muadhsambul/exam-prep-platform/frontend/src/pages/course/TechniqueMastery.tsx`
**Lines:** 108-122

**Problem:** The `toRecognitionExpression` function strips all parenthetical content with `/\s*\([^()]*\)\s*$/`, but non-examples often have actionable hints like `(use substitution instead)` that help users understand WHY it's not a match. The current regex is too aggressive.

**Current code:**
```tsx
function toRecognitionExpression(raw: string): string | null {
  const text = normalizeWhitespace(stripWrappingQuotes(raw)).replace(/\$/g, '');
  if (!text) return null;

  // Many non-examples append short hints in parentheses; keep just the math stem.
  const withoutHint = text.replace(/\s*\([^()]*\)\s*$/, '').trim();
  if (!withoutHint) return null;

  const hasMathStructure = /\\int|∫|\\frac|=|\\prime|\bdy\/dx\b|[a-zA-Z]'\b|[\\^_{}]/.test(withoutHint);
  if (hasMathStructure) {
    return wrapMathExpression(withoutHint);
  }

  return withoutHint;
}
```

**New code:**
```tsx
function toRecognitionExpression(raw: string): string | null {
  const text = normalizeWhitespace(stripWrappingQuotes(raw)).replace(/\$/g, '');
  if (!text) return null;

  // Only strip purely informational hints (contain "example" or "hint"), keep actionable hints
  const hintMatch = text.match(/\s*\(([^)]*)\)\s*$/);
  let withoutHint = text;
  if (hintMatch && /example|hint|e\.g\./i.test(hintMatch[1] ?? '')) {
    withoutHint = text.slice(0, -hintMatch[0].length).trim();
  } else if (hintMatch) {
    // Keep actionable hints like "(use substitution instead)"
    withoutHint = text;
  }
  if (!withoutHint) return null;

  const hasMathStructure = /\\int|∫|\\frac|=|\\prime|\bdy\/dx\b|[a-zA-Z]'\b|[\\^_{}]/.test(withoutHint);
  if (hasMathStructure) {
    return wrapMathExpression(withoutHint);
  }

  return withoutHint;
}
```

**Rationale:**
1. Check if the parenthetical content contains "example", "hint", or "e.g." - these are informational and can be stripped
2. If the hint contains actionable guidance (like "use substitution instead"), preserve it
3. This keeps the card informative while still cleaning up purely descriptive hints

**Test:** Verify non-examples like `$\\int x dx$ (use substitution)` preserve the actionable hint in the rendered card.

---

## Acceptance Criteria

- [ ] **Task 1:** Bold text containing LaTeX renders without visible asterisks (e.g., `**$\\int x^2 dx$ pattern**` shows as "$\\int x^2 dx$ pattern" without **)
- [ ] **Task 2:** Math expressions with trailing hints render correctly (e.g., `$\\int x e^x dx$ (IBP)` shows math properly formatted)
- [ ] **Task 3:** Flashcards render without crashes when visualSignals.length > verbalTriggers.length
- [ ] **Task 4:** Non-examples with actionable hints preserve those hints in the UI (e.g., "(use u-substitution instead)" is visible)
- [ ] **TypeScript check:** `npx tsc --noEmit` passes with no errors
- [ ] **Build check:** `npm run build` completes successfully

---

## Verification Steps

1. **After each task:**
   - Run TypeScript check: `cd frontend && npx tsc --noEmit`
   - Test in browser at `/course/calc2/technique/integration-by-parts`
   - Navigate to Recognition phase and verify flashcards render correctly

2. **Final verification:**
   - Check all 4 phases of Technique Mastery load without errors
   - Verify Spot-It game cards show math correctly
   - Ensure no console errors related to undefined access

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Regex changes break existing content | Test with production content samples; changes are more restrictive, not less |
| Bounds checking changes card behavior | Fallback to strategyCue maintains educational value |
| Non-example filtering too aggressive | Only strip hints containing "example/hint/e.g.", preserve actionable guidance |

---

## karpathy-alignment

- [x] **Simpler than alternatives:** 18 lines vs 200+ lines (UX approach) or memoization complexity (Pragmatist)
- [x] **Single logical changes:** Each fix is one logical change per file edit
- [x] **No scope creep:** Fixes only the 4 identified bugs, no refactoring unrelated code
- [x] **Evidence before assertions:** Screenshot verification for each fix
- [x] **Lines changed < 50 per file:** Each fix touches 2-8 lines maximum

---

*Plan created by: Surgical Planner (arkived-slfg Phase 3)*
*Date: 2026-02-25*
*Task: #32 - Create surgical implementation plan*
