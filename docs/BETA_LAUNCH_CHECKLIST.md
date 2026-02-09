# Beta Launch Checklist

**Project**: Arkived (Exam Prep Platform)
**Target Launch**: TBD
**Last Updated**: 2026-02-09

---

## 1. STRIPE PAYMENT INTEGRATION

### Setup Tasks
- [ ] Create Stripe account (if not done)
- [ ] Create product for "Unlimited Plan" ($12 one-time)
- [ ] Get Price ID for the product
- [ ] Set secrets via Wrangler:
  ```bash
  cd worker
  wrangler secret put STRIPE_SECRET_KEY
  wrangler secret put STRIPE_WEBHOOK_SECRET
  wrangler secret put STRIPE_PRICE_ID_UNLIMITED
  ```
- [ ] Uncomment Stripe integration code in `worker/src/index.ts`:
  - Lines 1009-1038: Create checkout session
  - Lines 1051-1084: Webhook handler
- [ ] Deploy and test checkout flow
- [ ] Configure Stripe webhook endpoint:
  ```
  https://arkived.clawdbotinstaller.workers.dev/api/stripe/webhook
  ```
- [ ] Test payment success/cancel flows
- [ ] Test account deletion with Stripe cancellation (line 848-855)

### Code Locations to Update
- `worker/src/index.ts:844-855` - Uncomment Stripe cancellation on account delete
- `worker/src/index.ts:1009-1049` - Uncomment create-checkout endpoint
- `worker/src/index.ts:1051-1087` - Uncomment webhook handler

---

## 2. RESEND EMAIL INTEGRATION

### Setup Tasks
- [ ] Create Resend account (resend.com)
- [ ] Verify domain (arkived.org)
- [ ] Get API key
- [ ] Set secrets via Wrangler:
  ```bash
  cd worker
  wrangler secret put RESEND_API_KEY
  wrangler secret put RESEND_FROM_EMAIL  # e.g., noreply@arkived.org
  ```
- [ ] Uncomment Resend email code in `worker/src/index.ts:908-916`
- [ ] Implement `sendPasswordChangeEmail()` helper function
- [ ] Deploy and test password change flow
- [ ] Verify emails are being sent and received

### Code Locations to Update
- `worker/src/index.ts:908-920` - Uncomment Resend API call and remove dev log

---

## 3. DATABASE MIGRATION

### Required Schema Updates
- [ ] Run `/init` endpoint to create new tables:
  ```
  POST https://arkived.clawdbotinstaller.workers.dev/init
  Header: x-admin-key: YOUR_ADMIN_KEY
  ```
- [ ] Verify `password_change_codes` table exists
- [ ] Verify `credit_transactions` table exists
- [ ] Verify `contact_submissions` table exists
- [ ] Test cascade delete on user deletion

### Data Verification
- [ ] Confirm all 36 questions imported
- [ ] Confirm 8 patterns imported
- [ ] Test question retrieval from all tables

---

## 4. USER AUTHENTICATION TESTING

### Account Management
- [ ] Test user registration
- [ ] Test user login
- [ ] Test password change flow (with email verification)
- [ ] Test account deletion (3-step verification)
- [ ] Test session persistence
- [ ] Test session expiration

### Edge Cases
- [ ] Try to change password with wrong verification code
- [ ] Try to change password with expired code
- [ ] Try to delete account with wrong name
- [ ] Try to access protected routes without auth

---

## 5. CREDIT SYSTEM TESTING

### Free Plan
- [ ] Verify new users get 5 credits
- [ ] Test credit deduction on:
  - [ ] Question view (-1 credit)
  - [ ] Analysis view (-2 credits)
  - [ ] Midterm generation (-2 to -4 credits)
- [ ] Test credit reset after 30 days

### Unlimited Plan
- [ ] Test upgrade flow (after Stripe integration)
- [ ] Verify unlimited indicator shows
- [ ] Verify no credits deducted for unlimited users
- [ ] Test downgrade/cancellation

---

## 6. CONTENT VERIFICATION

### Questions
- [ ] All 36 exam questions render correctly
- [ ] LaTeX renders properly (no errors)
- [ ] Solutions display with step-by-step format
- [ ] Partial fraction questions render properly
- [ ] Line breaks (`\n`) convert properly

### Topic Briefings
- [ ] All 7 topics have briefing content:
  - [ ] Integration by Parts
  - [ ] Improper Integrals
  - [ ] Trigonometric Substitution
  - [ ] Trigonometric Integrals
  - [ ] Partial Fractions
  - [ ] Separable DEs
  - [ ] First-Order Linear DEs
- [ ] All topic briefings render without errors

### Patterns
- [ ] All 8 patterns display correctly
- [ ] Pattern relationships shown

---

## 7. MIDTERM GENERATOR TESTING

### Presets
- [ ] Test all 6 presets:
  - [ ] Balanced
  - [ ] Cram
  - [ ] Weakness
  - [ ] Technique
  - [ ] Exam
  - [ ] Comprehensive
- [ ] Test custom configuration
- [ ] Verify credit costs (2-4 credits)
- [ ] Test question deduplication

### Session Persistence
- [ ] Generate midterm
- [ ] Navigate away and back
- [ ] Verify session restored

---

## 8. PRACTICE MODE TESTING

### Topic Selection
- [ ] Test index card UI
- [ ] Test topic selection
- [ ] Test question loading
- [ ] Test credit deduction

### Question Flow
- [ ] Previous/Next navigation
- [ ] Solution reveal
- [ ] LaTeX rendering in solutions

---

## 9. PERFORMANCE TESTING

### Load Testing
- [ ] Test with 10 concurrent users
- [ ] Verify D1 query performance
- [ ] Check Worker response times

### Frontend Performance
- [ ] Lighthouse score > 90
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3s

---

## 10. SECURITY CHECKLIST

### Authentication
- [ ] JWT tokens expire correctly
- [ ] Session cookies are httpOnly
- [ ] CSRF protection enabled
- [ ] Rate limiting on auth endpoints

### Data Protection
- [ ] Passwords hashed with bcrypt
- [ ] No sensitive data in localStorage
- [ ] API keys not exposed in frontend

### Input Validation
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (output encoding)
- [ ] Input sanitization on all endpoints

---

## 11. MONITORING & ANALYTICS

### Error Tracking
- [ ] Set up Sentry or similar
- [ ] Configure error alerts
- [ ] Test error reporting

### Analytics
- [ ] Set up Google Analytics or Plausible
- [ ] Track key metrics:
  - [ ] Signups
  - [ ] Question views
  - [ ] Midterm generations
  - [ ] Upgrades

---

## 12. LEGAL & COMPLIANCE

### Terms of Service
- [ ] Create Terms of Service page
- [ ] Link in footer
- [ ] Require acceptance on signup

### Privacy Policy
- [ ] Create Privacy Policy page
- [ ] GDPR compliance (if applicable)
- [ ] Data retention policy

### Cookie Consent
- [ ] Add cookie banner
- [ ] Allow users to manage preferences

---

## 13. PRE-LAUNCH CONTENT

### Landing Page
- [ ] Hero section complete
- [ ] Featured question displays
- [ ] Stats are accurate (36 questions, 5 exams, etc.)
- [ ] CTA buttons functional

### FAQ
- [ ] Create FAQ page
- [ ] Cover common questions about credits, pricing, etc.

### Contact
- [ ] Contact form functional
- [ ] Test email delivery

---

## 14. DEPLOYMENT CHECKLIST

### Pre-Deploy
- [ ] All tests passing
- [ ] Build successful (frontend)
- [ ] Type check successful (worker)
- [ ] Environment variables set

### Deploy
- [ ] Deploy worker: `cd worker && wrangler deploy`
- [ ] Deploy frontend: `git push` (triggers GitHub Actions)
- [ ] Verify deployment URLs:
  - [ ] https://arkived.org
  - [ ] https://arkived.clawdbotinstaller.workers.dev

### Post-Deploy
- [ ] Test production signup flow
- [ ] Test production payment flow
- [ ] Verify all API endpoints
- [ ] Check error logs

---

## 15. MARKETING PREP

### Announcement
- [ ] Write launch announcement
- [ ] Create social media posts
- [ ] Prepare email to existing users (if any)

### Beta Program
- [ ] Define beta tester criteria
- [ ] Create feedback form
- [ ] Set up support channel (Discord/Slack)

---

## CRITICAL PATH (Minimum for Launch)

The absolute minimum to launch:

1. **Stripe** - Uncomment code, set secrets, test payment
2. **Resend** - Uncomment code, set secrets, test email
3. **Database** - Run /init, verify tables
4. **Auth** - Test signup/login/password change
5. **Content** - Verify all 36 questions work
6. **Security** - Verify auth flow, no exposed keys
7. **Legal** - Add Terms and Privacy pages
8. **Deploy** - Deploy and smoke test

---

## ROLLOUT PLAN

### Phase 1: Private Beta (1 week)
- 10-20 invited users
- Collect feedback
- Fix critical bugs

### Phase 2: Public Beta (2-4 weeks)
- Open to all
- Monitor analytics
- Iterate based on usage

### Phase 3: Full Launch
- Marketing push
- Remove beta label
- Scale infrastructure

---

## POST-LAUNCH MONITORING

### Daily
- [ ] Check error logs
- [ ] Monitor credit transaction volume
- [ ] Check user signups

### Weekly
- [ ] Review analytics
- [ ] Check payment success rate
- [ ] User feedback review

### Monthly
- [ ] Performance review
- [ ] Cost analysis
- [ ] Feature prioritization

---

## CONTACTS & RESOURCES

- **Stripe Dashboard**: https://dashboard.stripe.com
- **Resend Dashboard**: https://resend.com
- **Cloudflare Dashboard**: https://dash.cloudflare.com
- **GitHub Repo**: https://github.com/clawdbotinstaller/exam-prep-platform

---

**Status Key:**
- ⬜ Not started
- 🔄 In progress
- ✅ Complete
- ⏸️ Blocked
- 🚫 Not needed for beta
