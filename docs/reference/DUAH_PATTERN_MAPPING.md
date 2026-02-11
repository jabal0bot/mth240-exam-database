# Duah Pattern Mapping

This reference documents which Duah lectures anchor each premium Pattern Workbench tutor pattern.

## Policy

- Primary source: `/Users/muadhsambul/exam-prep-platform/Duah/*.pdf`
- Supplemental web sources are validation/examples only.
- If conflict occurs, Duah procedure wins.

## Pattern Map

| Pattern ID | Pattern Name | Duah Lecture Anchor | Core Procedural Focus |
|---|---|---|---|
| `pattern_ibp_presub` | Pre-Sub Integration by Parts | Lecture 01 + Lecture 02 | Simplify structure first, then LIATE/IBP sequence |
| `pattern_improper_log_power` | Log-Power Improper Integral | Lecture 07 + Lecture 01 | Limit setup first, then IBP with logarithm priority |
| `pattern_pfd_form_only` | Form-Only Partial Fraction | Lecture 05 + Lecture 06 | Proper/improper classification, decomposition template by factor type |
| `pattern_de_hidden_linear` | Hidden First-Order Linear DE | Lecture 09 | Standard form, integrating factor, product-derivative conversion |
| `pattern_improper_stealth` | Stealth Improper Integral | Lecture 07 | Detect interior/endpoint singularity, split + one-sided limits |
| `pattern_trig_reduction` | Reduction Trig Integral | Lecture 03 | Odd/even trig power strategy, identity reduction before substitution |
| `pattern_improper_comparison` | Comparison Test with Sine Squared | Lecture 07 + Lecture 03 | Trig bounding then p-integral comparison for convergence |
| `pattern_trig_sub_complete_square` | Completing-the-Square Trig Sub | Lecture 04 | Complete square first, shift variable, then map trig-sub family |
| `pattern_de_separable_grouping` | Separable DE via Grouping | Lecture 08 | Regroup/factor to reveal separability before integration |
| `pattern_ibp_half_angle` | Half-Angle Integration by Parts | Lecture 03 + Lecture 01 | Identity reduction first, then IBP on oscillatory remainder |

## Data Files

- Duah-first canonical content:
  - `/Users/muadhsambul/exam-prep-platform/frontend/src/features/pattern-tutor/content/duah/patternTutor.duah.json`
- Supplemental, non-overriding examples:
  - `/Users/muadhsambul/exam-prep-platform/frontend/src/features/pattern-tutor/content/supplemental/patternTutor.supplemental.json`
- Course-pack provider:
  - `/Users/muadhsambul/exam-prep-platform/frontend/src/features/pattern-tutor/content/coursePacks.ts`
