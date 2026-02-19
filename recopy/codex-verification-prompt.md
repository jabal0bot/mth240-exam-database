# Verification Protocol for Codex

> **Objective**: Verify the Premium Content Upgrade features, specifically the **Feature Gating**, **Stripe Integration**, and the **Past Exam Archive** (Simulation Mode + Consolidation).

## 1. Feature Gating Verification (Free vs. Paid Limits)

**Goal**: Ensure strict enforcement of the "3 free items per month" limit for techniques/patterns.

### Test Steps:
1.  **Free User State (Standard)**:
    -   Log in as a new user (`plan: free`).
    -   Navigate to `/course/[slug]/archive`.
    -   Click on 3 different **Techniques**. Access should be granted and usage tracked.
    -   Click on a **4th Technique**.
    -   **Expected Result**: Access **BLOCKED**. Redirects to `/upgrade?reason=technique_limit`.
    -   Repeat test for **Patterns** (separate limit of 3).

2.  **Paid User State (Starter+)**:
    -   Upgrade user to `starter`.
    -   Access >3 Techniques and Patterns.
    -   **Expected Result**: **UNRESTRICTED**. No redirects or blocking.

## 2. Stripe Integration Verification

**Goal**: Ensure specific plans provision the correct database roles.

### Test Steps:
1.  **Purchase Flow**:
    -   Go to `/upgrade`. Select **Starter Plan**.
    -   Complete purchase with Stripe Test Card.
    -   **Expected Result**: Redirect -> Success Page -> App.
2.  **Provisioning Check**:
    -   Inspect User Profile (`/api/auth/me`).
    -   **Expected Result**: `user.plan` === `'starter'`.
3.  **Cancellation**:
    -   Trigger "Cancel Subscription" via API/Stripe Dashboard.
    -   **Expected Result**: User retains access until period end, then reverts to Free.

## 3. Midterm Archive Feature (The "Available Exams" Toggle)

**Goal**: Verify that users can simulate real past exams (e.g., Winter 2015) in a timed environment, subject to plan gating and display consolidation.

### Test Steps:
1.  **Gating (The Lock)**:
    -   **As Free User**:
        -   Go to `Exam Simulation` tab (or scroll to "Past Exams").
        -   Click any past exam (e.g., "Winter 2015").
        -   **Expected Result**: **BLOCKED**. Must show "Starter Required" lock screen or redirect to `/upgrade`.
    
2.  **Simulation Mode (The Feature)**:
    -   **As Starter User**:
        -   Click "Winter 2015".
        -   **Expected Result**:
            -   **Start Midterm Session**: Does **NOT** go to "Question Library" (browse mode). It must launch the **Timed Midterm Interface**.
            -   **Content**: The session contains **all** questions from that specific exam (Winter 2015).
            -   **Solutions**: Full solutions are available upon submission (standard generation style).

3.  **Consolidation (The View)**:
    -   **View "Available Exams" List**:
        -   Inspect the list of cards.
        -   **Expected Result**: Exams are consolidated by **Year + Semester** (e.g., "Winter 2015", "Fall 2016").
        -   **Anti-Pattern**: Ensure there are **NO fragmented entries** (e.g., separate cards for "Winter 2015 Q1-5" and "Winter 2015 Q6-10") and **NO duplicates**.
        -   **Labeling**: The cards should clearly state the Year/Term (e.g. "2015 Winter").

---

## Technical Checklist for Codex

- [ ] **Worker Gating**: `getMidtermFeatureRequirement` in `worker/src/index.ts` must return `'midterm_archive'` (Starter) for `past_exam` ID.
- [ ] **Frontend Defaults**: `CourseArchive.tsx` `onStartExam` must call `onStartPreset` with `id: 'past_exam'` and `creditCost: 0`.
- [ ] **Consolidation**: `PastExamsSection.tsx` should render a clean list of unique exams derived from `/api/courses/[id]/exams`.
