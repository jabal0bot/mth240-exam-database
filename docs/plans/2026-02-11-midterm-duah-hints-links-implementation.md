# Midterm Duah Hints + Learning Links Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Integrate professor-note-based hint content into midterm question flow and add contextual links to pattern workbench/topic analysis to improve exam decision training.

**Architecture:** Add a lightweight hint bank mapped by `topic_id` + section; surface staged hints in `CourseMidterm`; include contextual deep links to `PatternWorkbench` and `TopicAnalysisDetail`; preserve existing generation flow.

**Tech Stack:** React 19, TypeScript, React Router, existing midterm data/sessionStorage flow

---

### Task 1: Build Duah hint bank
- Create `frontend/src/data/duahHintBank.ts`
- Add per-topic staged hints: recognition, first-move, trap-check, exam-tip
- Add references to source lecture PDF names

### Task 2: Add hint resolver utilities
- Create `frontend/src/lib/midtermHinting.ts`
- Resolve hints by `topic_id` then fallback by section mapping
- Expose helper for suggested learning links

### Task 3: Upgrade midterm question UX
- Modify `frontend/src/pages/course/CourseMidterm.tsx`
- Add staged hint panel with step toggles
- Add “Study Linkouts” panel to Topic Analysis and Pattern Workbench routes
- Keep current flow and animations functional

### Task 4: Fix upgrade redirect error handling
- Modify `frontend/src/lib/api.ts`
- Return structured HTTP error with status code so `402` can trigger upgrade route
- Update `CourseArchive` handling to use status directly

### Task 5: Verify
- Run `npm run build` in `frontend`
- Spot-check type safety and route links

