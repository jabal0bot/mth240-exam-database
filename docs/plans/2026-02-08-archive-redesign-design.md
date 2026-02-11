---
title: "archive redesign design"
description: "Implementation plan for archive redesign design"
category: plan
status: current
created: 2026-02-08
updated: 2026-02-08
version: "1.0"
---

# Archive Page Redesign - Three-Mode Unified Experience

**Date:** 2026-02-08
**Status:** Design Approved, Ready for Implementation
**Goal:** Create a premium, unified experience worth "infinite amounts of money" by consolidating Practice and Archive into 3 focused, fully-functional modes.

---

## Problem Statement

Current issues:
1. **Weight system unclear** - Users don't understand how weight sliders affect question selection
2. **Too many preset options** - 6 midterm presets overwhelm users
3. **Filter UI is dated** - Basic search + dropdown doesn't match engineering aesthetic
4. **Non-clickable cards** - Browse mode shows questions but they're not actually clickable to view
5. **Feature overlap** - Practice and Archive pages compete
6. **Missing technique focus** - Users want technique mastery mode

**What works and should be preserved:**
- Custom midterm generation with weights (valuable power-user feature)
- Saved configurations table (personalization is premium)
- Weight factors do affect scoring algorithm (just needs clearer UX)

---

## Solution: Three Distinct Modes

### Mode 1: Technique Mastery
**Purpose:** Targeted practice on specific problem-solving methods
**Replaces:** Topic Bundle mode + CoursePractice page functionality

**How it works:**
- User selects a technique from a visual grid (IBP, Trig Integrals, Partial Fractions, etc.)
- System generates 5 questions focused on that technique
- 1 credit per question (5 credits total)
- Each question includes technique hints/tips

**UI Design:**
- Technique cards with icons, question counts, mastery progress
- Grid layout with hover animations
- "Start Mastery Session" primary CTA
- Progress tracking: "You've mastered 3 of 7 techniques"

**Data needed:**
- Techniques per question (already in DB)
- User progress per technique (can track via question attempts)

---

### Mode 2: Exam Simulation (Enhanced)
**Purpose:** Realistic exam experience with smart defaults + full customization
**Simplifies:** 6 presets → 3 smart presets + preserved custom config

**Three smart presets:**
1. **Quick Review** (5 questions, 45 min, 2 credits)
   - Recent exam questions, quick session
   - Default weights: recency 60%, coverage 20%, difficulty 20%

2. **Standard Exam** (7 questions, 90 min, 3 credits)
   - Balanced coverage across all topics
   - Default weights: recency 25%, coverage 50%, difficulty 25%

3. **Deep Dive** (10 questions, 120 min, 4 credits)
   - Comprehensive coverage, harder questions
   - Default weights: recency 15%, coverage 40%, difficulty 45%

**Custom Configuration (Preserved & Enhanced):**
- "Create Custom Exam" button opens customization panel
- Visual weight sliders with real-time impact preview
- Save configurations to user account
- Load saved configs from dropdown
- Clear explanation of what each weight does

**Weight Factor Explanations (Visible UI):**
- **Recency:** "Prefer questions from recent exams (2024-2025)"
- **Coverage:** "Ensure balanced representation across all 7 topics"
- **Difficulty:** "Match your target difficulty level"
- **Variety:** "Avoid similar question patterns"

**UI Design:**
- Three preset cards prominently displayed
- "Customize" option below presets
- Saved configs dropdown (if any exist)
- Visual preview of what each preset generates

---

### Mode 3: Question Library
**Purpose:** Browse, search, and discover specific questions
**Replaces:** Current Browse mode with improvements

**Features:**
- **Clickable question cards** - Opens question in viewer
- **Pill-based topic filters** - Visual, multi-select
- **Technique filters** - Filter by specific methods
- **Difficulty indicators** - Visual badges
- **Year/source tags** - Exam context
- **Search** - Full-text search

**UI Design:**
- Engineering card catalog aesthetic
- Questions as "blueprint drawings"
- Filter pills with active states
- Sort options (newest, difficulty, topic)

---

## Navigation & Layout

### Header Section
```
[Engineering Stamp Icon]  EXAM ARCHIVE
"Master every technique, simulate real exams, browse the complete library"
```

### Mode Selector (Tab-like, but premium)
Three large buttons with icons:
1. [Target Icon] Technique Mastery
2. [Clipboard Icon] Exam Simulation
3. [BookOpen Icon] Question Library

Visual state shows active mode with blueprint styling.

### Mode Content Area
Each mode has its own layout optimized for its purpose.

---

## Custom Midterm Configuration (Detailed)

### What We're Preserving
The weight system IS functional - it just needs better UX. Here's how it actually works:

```typescript
// Current scoring algorithm (in worker/src/index.ts)
const computeScore = (q: any) => {
  let score = 0;
  // Recency weight: newer exams score higher
  score += (weights.recency / 100) * ((q.source_exam_year - 2015) / 10);
  // Repetition weight: questions appearing in multiple exams
  score += (weights.repetition / 100) * (q.frequency_score || 0);
  // Coverage weight: underrepresented topics
  score += (weights.coverage / 100) * sectionBalanceScore;
  // Difficulty weight: match target distribution
  score += (weights.difficulty / 100) * difficultyMatchScore;
  return score;
}
```

### Enhanced UX for Custom Config

**Step 1: Question Count & Duration**
- Slider: 5-15 questions
- Auto-calculated duration: questions × 12 minutes

**Step 2: Weight Distribution (Visual)**
Instead of 4 independent sliders (confusing), use:
- **Preset weight profiles:**
  - "Recent Exams Focus" (recency 50%, coverage 30%, difficulty 20%)
  - "Balanced Coverage" (recency 20%, coverage 50%, difficulty 30%)
  - "Challenge Mode" (recency 10%, coverage 20%, difficulty 70%)
- **Fine-tune toggle:** Opens individual sliders for power users

**Step 3: Difficulty Mix**
- Visual bar showing easy/medium/hard distribution
- Preset buttons: "Easy Start", "Balanced", "Challenge"

**Step 4: Topic Focus (Optional)**
- "All Topics" (default)
- "Focus on:" multi-select dropdown

**Step 5: Save & Name**
- Input: Configuration name
- Save to user account
- Or generate without saving

---

## Visual Design System

### Color Usage by Mode
- **Technique Mastery:** Blue (blueprint-navy) - learning focused
- **Exam Simulation:** Red (stamp-red) - serious assessment
- **Question Library:** Neutral (ink-black/pencil-gray) - browsing

### Card Styling
- Index card aesthetic with subtle shadows
- Corner marks on hover
- Rotation for organic feel (-0.5deg to 0.5deg)
- Layered depth with pseudo-element shadows

### Typography
- Mode titles: font-serif, 2xl
- Card titles: font-serif, lg
- Labels: font-condensed, uppercase, tracking-widest
- Body: font-sans

### Animations
- Card hover: translateY(-4px), rotate(0deg), shadow expand
- Mode switch: fade + slide transition
- Filter selection: checkmark draw animation

---

## Technical Implementation

### Files to Modify
1. `CourseArchive.tsx` - Complete rewrite for 3-mode layout
2. `MidtermSelector.tsx` - Redesign for 3 presets + custom flow
3. `MidtermCustomizer.tsx` - Simplify UX, add weight presets
4. `CoursePractice.tsx` - DELETE (merged into Technique Mastery)
5. `midtermPresets.ts` - Reduce to 3 presets
6. `App.tsx` - Remove Practice route
7. `CourseLayout.tsx` - Update navigation

### New Components Needed
1. `TechniqueGrid.tsx` - Technique selection cards
2. `TechniqueCard.tsx` - Individual technique display
3. `ExamOptionCard.tsx` - Quick/Standard/Deep Dive cards
4. `QuestionLibrary.tsx` - Browse with filters
5. `QuestionCard.tsx` - Clickable question preview
6. `FilterPills.tsx` - Multi-select pill filters
7. `ModeSelector.tsx` - Tab navigation for modes
8. `WeightProfileSelector.tsx` - Preset weight profiles
9. `SavedConfigDropdown.tsx` - Load saved custom configs

### Database Schema (Already Exists)
```sql
-- user_midterms table already stores custom configs
CREATE TABLE user_midterms (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  name TEXT,
  config JSON,  -- stores weights, difficulty, etc.
  created_at TEXT
);
```

### API Endpoints (Reuse Existing)
- `/api/midterm/generate` - For Exam Simulation (already supports config param)
- `/api/midterm/presets` - Returns preset definitions
- `/api/questions/bundle` - For Technique Mastery
- `/api/questions` - For Question Library
- `/api/user/midterms` - Load/save custom configs (if not exists, will add)

---

## User Flow Examples

### Flow 1: Quick Exam (Most Common)
1. User selects "Exam Simulation" mode
2. Sees three preset cards
3. Clicks "Standard Exam"
4. Confirmation modal shows: 7 questions, 90 min, 3 credits
5. Clicks "Start" → API call → QuestionPage

### Flow 2: Custom Configuration (Power User)
1. User selects "Exam Simulation" mode
2. Clicks "Create Custom Exam"
3. Selects: 8 questions, "Balanced Coverage" weight profile
4. Difficulty: "Challenge" (70% hard)
5. Names config: "My Challenge Setup"
6. Clicks "Save & Generate"
7. Config saved to account, exam generated

### Flow 3: Load Saved Config
1. User selects "Exam Simulation" mode
2. Opens "Load Saved" dropdown
3. Sees their saved configs: "My Challenge Setup"
4. Clicks it → loads settings → can edit or generate

### Flow 4: Technique Mastery
1. User selects "Technique Mastery" mode
2. Sees grid of 7 techniques
3. IBP card shows: "12 questions available, 80% mastered"
4. Clicks IBP → opens technique briefing
5. Clicks "Start 5-Question Session"
6. API call → QuestionPage with IBP-focused questions

### Flow 5: Question Library
1. User selects "Question Library" mode
2. Sees search bar + filter pills
3. Clicks "Integration by Parts" pill + "Hard" difficulty
4. Sees filtered list
5. Clicks question → Opens QuestionPage

---

## Deleted Features (YAGNI)

1. **CoursePractice page** - Merged into Technique Mastery
2. **6 preset system** - Reduced to 3 smart presets
3. **Old Browse mode** - Replaced by Question Library
4. **Independent weight sliders as default** - Replaced by weight profiles

---

## Success Metrics

- **Clarity:** User can explain what each mode does after 10 seconds
- **Functionality:** Every button works, weights visibly affect question selection
- **Performance:** < 1s load time for each mode
- **Engagement:** Users try all 3 modes within first session
- **Retention:** Power users save custom configs

---

## Future Enhancements (Out of Scope)

- Technique mastery progress tracking with charts
- Time tracking for Exam Simulation
- Bookmarking questions in Library
- "Recommended next" based on weak areas
- Compare different weight profiles side-by-side
