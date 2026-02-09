# Archive Redesign Implementation Plan

**Date:** 2026-02-08
**Status:** Ready for Implementation
**Visual Design:** `docs/plans/2026-02-08-archive-visual-design-spec.md`

---

## Implementation Strategy

This plan uses **parallel agent execution** to implement the archive redesign efficiently. Each wave can be executed by separate agents working concurrently.

---

## Wave 1: Foundation (Foundation Agent)

**Goal:** Set up data layer and base components

### Task 1.1: Simplify Presets Data Layer
**Files:** `frontend/src/data/midtermPresets.ts`
**Changes:**
- Reduce PRESETS from 6 to 3 (quick, standard, deep)
- Merge PRESET_METADATA into preset objects
- Update all imports across codebase
- Add visual properties (color, icon, description)

**Validation:**
- TypeScript compiles without errors
- All importing files updated
- 3 presets export with complete metadata

### Task 1.2: Extend Technique Metadata
**Files:** `frontend/src/data/techniqueMetadata.ts`
**Changes:**
- Add icon property to each technique
- Add questionCount (placeholder, will be populated from API)
- Add masteryProgress (placeholder for future)
- Create getTechniquesForMastery() helper

**Validation:**
- Existing techniqueMetadata still works
- New properties accessible
- Helper function returns correct format

### Task 1.3: Create ModeSelector Component
**Files:** `frontend/src/components/archive/ModeSelector.tsx` (new)
**Design Spec:** Section 1, 2 from visual design doc
**Features:**
- Three mode buttons with icons
- Active/inactive states with mode-specific colors
- localStorage persistence (`epp_archive_mode`)
- Smooth transitions between states

**Props:**
```typescript
interface ModeSelectorProps {
  activeMode: 'technique' | 'exam' | 'library';
  onModeChange: (mode: string) => void;
}
```

**Validation:**
- Renders all three modes
- Active state styling correct per mode
- localStorage save/restore works
- Transitions smooth (300ms)

### Task 1.4: Create Loading Skeletons
**Files:** `frontend/src/components/archive/ArchiveSkeleton.tsx`
**Features:**
- Shimmer loading effect for cards
- Mode-specific skeleton layouts
- Error boundary with retry

**Validation:**
- Skeletons animate correctly
- Error boundary catches errors
- Retry functionality works

---

## Wave 2: Mode Components (3 Parallel Agents)

### Agent A: Technique Mastery Mode

**Task 2A.1: TechniqueCard Component**
**Files:** `frontend/src/components/archive/TechniqueCard.tsx`
**Design Spec:** Section 3 from visual design doc
**Features:**
- Card with icon, name, question count
- Progress bar for mastery
- Hover animation (lift + rotate reset)
- Click handler

**Props:**
```typescript
interface TechniqueCardProps {
  technique: TechniqueMetadata;
  progress: number; // 0-100
  onClick: () => void;
}
```

**Task 2A.2: TechniqueGrid Component**
**Files:** `frontend/src/components/archive/TechniqueGrid.tsx`
**Features:**
- Grid layout (3 columns desktop, 2 tablet, 1 mobile)
- Random card rotations (-0.5 to 0.5 deg)
- Staggered entrance animations
- "Start Session" CTA

**Validation:**
- All 7 techniques render
- Cards have varied rotations
- Hover effects work
- Click navigates to technique briefing

### Agent B: Exam Simulation Mode

**Task 2B.1: ExamOptionCard Component**
**Files:** `frontend/src/components/archive/ExamOptionCard.tsx`
**Design Spec:** Section 3 from visual design doc
**Features:**
- Icon, title, credit cost
- Question count, duration
- Difficulty visualization (horizontal bars)
- "Start" button with credit check
- "Customize" button

**Props:**
```typescript
interface ExamOptionCardProps {
  preset: PresetConfig;
  userCredits: number;
  onStart: () => void;
  onCustomize: () => void;
}
```

**Task 2B.2: WeightProfileSelector Component**
**Files:** `frontend/src/components/archive/WeightProfileSelector.tsx`
**Design Spec:** Section 6 from visual design doc
**Features:**
- Three profile options (Recent Focus, Balanced, Challenge)
- Visual bar representation of weights
- Radio button selection
- "Fine-tune" toggle for raw sliders

**Profiles:**
```typescript
const WEIGHT_PROFILES = {
  recent: { recency: 50, coverage: 30, difficulty: 20 },
  balanced: { recency: 20, coverage: 50, difficulty: 30 },
  challenge: { recency: 10, coverage: 20, difficulty: 70 }
};
```

**Task 2B.3: SavedConfigDropdown Component**
**Files:** `frontend/src/components/archive/SavedConfigDropdown.tsx`
**Features:**
- Dropdown trigger (hidden if no configs)
- List of saved configs with delete option
- Config validation on load
- Empty state handling

**Validation:**
- Dropdown opens/closes
- Configs load from localStorage
- Delete removes config
- Invalid configs rejected gracefully

### Agent C: Question Library Mode

**Task 2C.1: FilterPills Component**
**Files:** `frontend/src/components/archive/FilterPills.tsx`
**Design Spec:** Section 5 from visual design doc
**Features:**
- Multi-select pill buttons
- Active/inactive states
- "Clear all" option
- Horizontal scroll on mobile

**Props:**
```typescript
interface FilterPillsProps {
  options: { id: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
}
```

**Task 2C.2: QuestionCard Component**
**Files:** `frontend/src/components/archive/QuestionCard.tsx`
**Design Spec:** Section 3 from visual design doc
**Features:**
- LaTeX preview (lazy rendered)
- Topic and difficulty badges
- Year/source tag
- Click to navigate to QuestionPage
- Hover slide effect

**Props:**
```typescript
interface QuestionCardProps {
  question: Question;
  onClick: () => void;
}
```

**Task 2C.3: QuestionLibrary Section**
**Files:** `frontend/src/components/archive/QuestionLibrary.tsx`
**Features:**
- Search bar with debounce
- Filter pills for topics, techniques, difficulty
- Sort dropdown (newest, difficulty, topic)
- Question grid with virtualized list
- Responsive layout

**Validation:**
- Search filters questions
- Pills filter correctly
- Sort works
- Cards clickable and navigate
- Mobile responsive

---

## Wave 3: Customizer Integration (1 Agent)

**Task 3.1: TopicSelector Component**
**Files:** `frontend/src/components/archive/TopicSelector.tsx`
**Features:**
- Multi-select checkboxes for 7 topics
- "Select All" / "Clear" buttons
- Visual feedback for selected count

**Task 3.2: Enhanced MidtermCustomizer**
**Files:** `frontend/src/components/MidtermCustomizer.tsx`
**Changes:**
- Step-by-step flow:
  1. Question Count (slider 5-15)
  2. Weight Profile (use 2B.2 component)
  3. Difficulty Mix (preset buttons + visual bar)
  4. Topic Focus (use 3.1 component)
  5. Save & Generate
- Integrate SavedConfigDropdown
- Add config migration for old formats

**Validation:**
- All 5 steps work
- Config generates correctly
- Can save/load configs
- Old configs migrate successfully

---

## Wave 4: Main Page Assembly (1 Agent)

**Task 4.1: Rewrite CourseArchive Page**
**Files:** `frontend/src/pages/course/CourseArchive.tsx`
**Architecture:**
```typescript
// State
const [activeMode, setActiveMode] = useState<'technique' | 'exam' | 'library'>('technique');
const [userCredits, setUserCredits] = useState(0);

// Render
<ArchiveHeader />
<ModeSelector activeMode={activeMode} onModeChange={setActiveMode} />
<ModeContent mode={activeMode} />

// ModeContent switch
switch (mode) {
  case 'technique': return <TechniqueGrid />;
  case 'exam': return <ExamSimulationSection />;
  case 'library': return <QuestionLibrary />;
}
```

**Features:**
- Mode persistence to localStorage
- Loading skeletons while data loads
- Error boundaries for each mode
- Mobile responsive layout
- Background grid pattern

**Task 4.2: Update MidtermSelector**
**Files:** `frontend/src/components/MidtermSelector.tsx`
**Changes:**
- Use ExamOptionCard for 3 presets
- Add "Create Custom Exam" button
- Integrate SavedConfigDropdown
- Remove old 6-preset grid

**Validation:**
- Renders 3 preset cards
- Custom button opens customizer
- Saved configs load

---

## Wave 5: Cleanup (1 Agent)

**Task 5.1: Remove CoursePractice**
**Files:**
- `frontend/src/pages/course/CoursePractice.tsx` (delete)
- `frontend/src/App.tsx` (remove route)
- `frontend/src/layouts/CourseLayout.tsx` (remove nav link)

**Changes:**
- Add redirect: `/course/:slug/practice` → `/course/:slug/archive`
- Remove Practice from navigation
- Delete CoursePractice.tsx

**Validation:**
- /practice redirects to /archive
- No broken navigation links
- No console errors

**Task 5.2: Final Integration Testing**
**Test Flows:**
1. Switch between all 3 modes
2. Start technique mastery session
3. Start exam from preset
4. Create and save custom exam
5. Load saved config
6. Browse question library with filters
7. Click question to view
8. Verify mobile responsive

---

## Parallel Execution Summary

| Wave | Tasks | Agents | Est. Time |
|------|-------|--------|-----------|
| 1 | Foundation | 1 | 2-3 hrs |
| 2 | Mode Components | 3 (A, B, C) | 3-4 hrs |
| 3 | Customizer | 1 | 2-3 hrs |
| 4 | Main Page | 1 | 2-3 hrs |
| 5 | Cleanup | 1 | 1-2 hrs |

**Total Parallel Time:** ~8-10 hours (vs 20+ sequential)

---

## Agent Assignment

### Agent: Foundation
- Task 1.1, 1.2, 1.3, 1.4
- Skills: Data layer, component architecture

### Agent: TechniqueMastery
- Task 2A.1, 2A.2
- Skills: Grid layouts, animations, progress bars

### Agent: ExamSimulation
- Task 2B.1, 2B.2, 2B.3
- Skills: Forms, sliders, dropdowns, data visualization

### Agent: QuestionLibrary
- Task 2C.1, 2C.2, 2C.3
- Skills: Search, filters, virtualized lists, LaTeX

### Agent: Customizer
- Task 3.1, 3.2
- Skills: Multi-step forms, state management

### Agent: Assembly
- Task 4.1, 4.2, 5.1, 5.2
- Skills: Integration, routing, testing

---

## Communication Between Agents

### Shared Types
All agents use types from:
- `frontend/src/types/midterm.ts`
- `frontend/src/data/techniqueMetadata.ts`

### Component Dependencies
```
Agent A (Technique) → uses data from Agent Foundation
Agent B (Exam) → uses data from Agent Foundation
Agent C (Library) → uses FilterPills from own tasks
Agent Customizer → uses WeightProfile from Agent B
Agent Assembly → imports all components
```

### Data Contracts

**ModeSelector → Parent:**
```typescript
onModeChange: (mode: 'technique' | 'exam' | 'library') => void
```

**TechniqueGrid → Parent:**
```typescript
onSelectTechnique: (techniqueId: string) => void
```

**ExamOptionCard → Parent:**
```typescript
onStart: () => void
onCustomize: () => void
```

**QuestionLibrary → Parent:**
```typescript
onSelectQuestion: (questionId: string) => void
```

---

## Quality Checklist

### Visual
- [ ] Matches engineering aesthetic
- [ ] All animations smooth (300ms)
- [ ] Mobile responsive
- [ ] Dark mode compatible (if applicable)

### Functional
- [ ] All buttons work
- [ ] Mode switching preserves state
- [ ] Credit checks prevent over-spending
- [ ] Configs save/load correctly
- [ ] Filters apply correctly

### Performance
- [ ] Initial load < 2s
- [ ] Mode switch < 300ms
- [ ] Question library scrolls smoothly
- [ ] No unnecessary re-renders

### Accessibility
- [ ] Keyboard navigation works
- [ ] ARIA labels present
- [ ] Color contrast sufficient
- [ ] Focus states visible
