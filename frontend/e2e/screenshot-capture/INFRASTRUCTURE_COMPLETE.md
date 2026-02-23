# Screenshot Capture Infrastructure - Complete

**Status:** READY FOR TESTING
**Created:** 2026-02-23
**Infrastructure Agent:** infrastructure-agent

---

## Directory Structure Created

```
e2e/screenshot-capture/
├── auth-tests/                    # Auth flow tests
│   ├── landing.spec.ts
│   ├── login.spec.ts
│   ├── signup.spec.ts
│   └── password-reset.spec.ts
├── dashboard-tests/               # Dashboard/profile tests
│   └── dashboard-capture.spec.ts
├── course-tests/                  # Course home tests
│   └── course-screenshots.spec.ts
├── midterm-tests/                 # Midterm review tests
│   └── midterm-capture.spec.ts
├── technique-tests/               # Technique mastery tests
│   └── technique-capture.spec.ts
├── utils/
│   ├── index.ts                   # Utility exports
│   ├── screenshot-helper.ts       # ScreenshotHelper class
│   └── auth-helper.ts             # AuthHelper class
├── scripts/
│   └── setup-infrastructure.js    # Setup script
├── playwright.auth.config.ts      # Auth test config
├── playwright.dashboard.config.ts # Dashboard test config
├── playwright.course.config.ts    # Course test config
├── playwright.midterm.config.ts   # Midterm test config
├── playwright.technique.config.ts # Technique test config
└── INFRASTRUCTURE_COMPLETE.md     # This file
```

---

## Utility Classes

### ScreenshotHelper
- `capture(page, name, isMobile)` - Full page screenshots
- `captureElement(page, selector, name, isMobile)` - Element screenshots

### AuthHelper
- `login(page, email, password)` - Authenticate user
- `logout(page)` - Sign out

### waitForAnimations
- `waitForAnimations(page, timeout)` - Wait for Framer Motion animations

---

## Package.json Scripts Added

```bash
npm run screenshot:setup       # Run infrastructure setup
npm run screenshot:auth        # Capture auth screenshots
npm run screenshot:dashboard   # Capture dashboard screenshots
npm run screenshot:course      # Capture course screenshots
npm run screenshot:midterm     # Capture midterm screenshots
npm run screenshot:technique   # Capture technique screenshots
npm run screenshot:all         # Capture all screenshots
```

---

## Viewport Configurations

| Device | Width | Height |
|--------|-------|--------|
| Desktop | 1440px | 900px |
| Mobile | 393px | 852px (iPhone 14 Pro) |

---

## Running Tests

### Run specific category:
```bash
npx playwright test --config=e2e/screenshot-capture/playwright.auth.config.ts
npx playwright test --config=e2e/screenshot-capture/playwright.dashboard.config.ts
npx playwright test --config=e2e/screenshot-capture/playwright.course.config.ts
npx playwright test --config=e2e/screenshot-capture/playwright.midterm.config.ts
npx playwright test --config=e2e/screenshot-capture/playwright.technique.config.ts
```

### Run specific viewport only:
```bash
npx playwright test --config=e2e/screenshot-capture/playwright.auth.config.ts --project=chromium-auth-desktop
npx playwright test --config=e2e/screenshot-capture/playwright.auth.config.ts --project=chromium-auth-mobile
```

---

## Test Credentials

```
Email: test@example.com
Password: test123
```

---

## Screenshot Output Locations

Screenshots are saved to:
```
test-results/
├── 01-auth/desktop/              # Auth desktop screenshots
├── 01-auth/mobile/               # Auth mobile screenshots
├── 02-dashboard-profile/desktop/ # Dashboard desktop screenshots
├── 02-dashboard-profile/mobile/  # Dashboard mobile screenshots
├── 03-course-home/desktop/       # Course desktop screenshots
├── 03-course-home/mobile/        # Course mobile screenshots
├── 04-midterm-review/desktop/    # Midterm desktop screenshots
├── 04-midterm-review/mobile/     # Midterm mobile screenshots
├── 05-technique-mastery/desktop/ # Technique desktop screenshots
└── 05-technique-mastery/mobile/  # Technique mobile screenshots
```

---

## Verification

The infrastructure has been verified to work:

```bash
$ npx playwright test e2e/screenshot-capture/auth-tests/landing.spec.ts \
    --config=e2e/screenshot-capture/playwright.auth.config.ts \
    --project=chromium-auth-desktop

Running 3 tests using 1 worker
  3 passed (7.8s)

$ ls test-results/01-auth/desktop/
01-landing-features.png
01-landing-footer.png
01-landing-hero.png
```

---

## Notes

- All configs use `headless: true` for CI compatibility
- Tests target https://arkived.org (production site)
- Screenshots are stored in `test-results/` (gitignored)
- Tests use mocked API responses where needed
- Each test file includes a completion marker test
