// Auto-generated from premium Pattern Workbench JSON sources.
// Source of truth:
// - Exam database/patterns - workbench premium.json
// - Exam database/batch 2 patterns - workbench premium.json
export const PATTERN_WORKBENCH_SEED = [
  {
    "id": "pattern_demo",
    "name": "Demo Pattern",
    "description": "Pattern workbench demo - a simple pattern to demonstrate the 4-phase learning flow.",
    "canonical_form_latex": "\\int x^2 \\, dx",
    "identification_signal": "A simple polynomial integral for demonstration purposes.",
    "frequency": "High",
    "strategy": {
      "step_1": "Identify the power rule form.",
      "step_2": "Apply the power rule: increase exponent by 1, divide by new exponent."
    },
    "exam_references": [],
    "related_techniques": [
      "power_rule"
    ],
    "workbench": {
      "generated_content_notice": "Generated content notice.",
      "phase_1_recognition": {
        "purpose": "Recognize this pattern quickly.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Simple polynomial with power term."
            },
            "back": {
              "title": "Power rule applies",
              "explanation": "Use the standard power rule for integration."
            }
          }
        ],
        "spot_it": {
          "instructions": "Spot the match.",
          "items": [
            {
              "prompt_latex": "\\int x^2 \\, dx",
              "is_match": true,
              "key_cue": "Simple power rule form.",
              "explanation": "This is a match."
            },
            {
              "prompt_latex": "\\int e^x \\, dx",
              "is_match": false,
              "key_cue": "Not a power rule.",
              "explanation": "This is not a match."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose best answer.",
          "items": [
            {
              "question": "Best first move?",
              "choices": ["power rule", "substitution"],
              "answer_index": 0,
              "explanation": "Apply power rule first."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Follow strategy steps.",
        "steps": [
          {
            "title": "Step One",
            "instruction": "Identify the exponent.",
            "why": "It determines the new exponent and divisor.",
            "how_to": ["Look at the power of x"],
            "common_errors": ["Forgetting to add 1 to exponent"],
            "checkpoint": {
              "question": "What is the checkpoint answer?",
              "answer": "identify",
              "explanation": "Always identify first."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice confidently.",
        "pass_rule": { "correct_required": 1, "unlock_progressive": true },
        "difficulty_order": ["Easy"],
        "problem_cards": [
          {
            "id": "demo-1",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute",
            "prompt_latex": "\\int x^2 \\, dx",
            "solution": {
              "steps": ["Use power rule."],
              "final_answer_latex": "\\frac{x^3}{3}+C",
              "verification": "Differentiate result."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Awarded after practice pass.",
        "mastery_stamp": { "title": "Demo Mastery", "pattern_id": "pattern_demo" },
        "what_mastery_means": ["You can recognize and solve this pattern."],
        "stats_shown_to_student": ["recognition_score_percent", "practice_correct_count"]
      }
    },
    "variant_drills": [
      {
        "id": "variant-demo",
        "type": "structural_twin",
        "question_variant_1": "x^3",
        "question_variant_2": "x^4",
        "significance": "Method is identical.",
        "action_item": "Practice both.",
        "workbench_drill_plan": {
          "use_in_phase_3_practice": "Include both twin forms.",
          "student_check": "Verify by differentiation."
        }
      }
    ]
  },
  {
    "id": "pattern_ibp_presub",
    "name": "The 'Pre-Sub' Integration by Parts",
    "description": "An integral that looks like IBP but requires a u-substitution first to remove a radical.",
    "canonical_form_latex": "\\int \\frac{e^{a\\sqrt{x}} \\cdot \\text{trig}(b\\sqrt{x})}{\\sqrt{x}} \\, dx",
    "identification_signal": "A transcendental function (exponential or trig) with \\sqrt{x} inside, explicitly divided by \\sqrt{x}.",
    "frequency": "High",
    "strategy": {
      "step_1": "Ignore Integration by Parts initially.",
      "step_2": "Perform the substitution w = \\sqrt{x} immediately (dw = 1/(2\\sqrt{x}) dx).",
      "step_3": "The integral transforms into a standard Type 3 Cyclic integral (e.g., \\int e^{aw} \\sin(bw) dw).",
      "step_4": "Apply IBP twice to solve the cyclic form."
    },
    "exam_references": [
      "Winter 2025 Midterm, Q1",
      "Winter 2015 Midterm 1, Q3"
    ],
    "related_techniques": [
      "integration_by_parts",
      "cyclic_integration",
      "u_substitution"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize when a substitution is required before Integration by Parts becomes effective.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Inside the trig/exponential you see \\sqrt{x}. Outside you see a factor like 1/\\sqrt{x}."
            },
            "back": {
              "title": "Substitution cancels the radical",
              "explanation": "Let w=\\sqrt{x}. Then dx=2w\\,dw cancels the 1/\\sqrt{x} factor."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int \\frac{e^{a\\sqrt{x}}\\sin(b\\sqrt{x})}{\\sqrt{x}}\\,dx"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "After w=√x, this becomes a standard cyclic integral ∫ e^{aw} sin(bw) dw."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "w=\\sqrt{x}\\quad\\Rightarrow\\quad dx=2w\\,dw"
            },
            "back": {
              "title": "Key substitution",
              "explanation": "This is the move that turns the problem into a familiar IBP cycle."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "The inside is √x but there is no 1/√x (or w) factor to balance dx."
            },
            "back": {
              "title": "Near miss",
              "explanation": "Without the balancing factor, the substitution may still work, but it will not simplify into the clean cyclic form."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "The inside is x (not √x)."
            },
            "back": {
              "title": "Different pattern",
              "explanation": "Then you have the standard cyclic integral directly; no pre-sub is needed."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int \\frac{e^{2\\sqrt{x}}\\sin(3\\sqrt{x})}{\\sqrt{x}}\\,dx",
              "is_match": true,
              "key_cue": "√x inside and 1/√x outside.",
              "explanation": "w=√x makes dx=2w dw, which cancels 1/√x and yields 2∫ e^{2w} sin(3w) dw."
            },
            {
              "prompt_latex": "\\int e^{2x}\\sin(3x)\\,dx",
              "is_match": false,
              "key_cue": "No √x inside.",
              "explanation": "Already a cyclic IBP integral; the pre-sub step is not required."
            },
            {
              "prompt_latex": "\\int \\frac{e^{\\sqrt{x}}\\cos(\\sqrt{x})}{2\\sqrt{x}}\\,dx",
              "is_match": true,
              "key_cue": "Exact dw factor present.",
              "explanation": "The factor 1/(2√x) matches dw exactly, making the substitution especially clean."
            },
            {
              "prompt_latex": "\\int \\frac{e^{\\sqrt{x}}\\sin(\\sqrt{x})}{x}\\,dx",
              "is_match": false,
              "key_cue": "Outside factor does not match dx transform.",
              "explanation": "The outside factor is 1/x, not 1/√x, so w=√x does not produce the clean cyclic form."
            },
            {
              "prompt_latex": "\\int_1^9 \\frac{e^{\\sqrt{x}}\\cos(2\\sqrt{x})}{\\sqrt{x}}\\,dx",
              "is_match": true,
              "key_cue": "Same cue with a definite integral.",
              "explanation": "Same structure with bounds; w=√x changes bounds to 1→1 and 9→3."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "Why is w=√x the first move?",
              "choices": [
                "It removes √x from inside the trig/exponential and cancels the outside 1/√x factor",
                "It avoids Integration by Parts entirely",
                "It turns the integral into a geometric series",
                "It always makes the integral equal 0"
              ],
              "answer_index": 0,
              "explanation": "This substitution converts the integral into a standard cyclic form that IBP can solve."
            },
            {
              "question": "After substituting w=√x, what type of integral do you typically get?",
              "choices": [
                "\\int e^{aw}\\sin(bw)\\,dw or \\int e^{aw}\\cos(bw)\\,dw",
                "\\int \\frac{1}{w}\\,dw",
                "\\int w^w\\,dw",
                "\\int \\sec^2(w)\\,dw"
              ],
              "answer_index": 0,
              "explanation": "These are the classic cyclic IBP integrals."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Execute: pre-sub → cyclic integral → IBP twice → substitute back.",
        "steps": [
          {
            "title": "Do the pre-substitution immediately",
            "instruction": "Perform the substitution w = \\sqrt{x} immediately (dw = 1/(2\\sqrt{x}) dx).",
            "why": "It transforms the problem into a clean standard form. Waiting and starting IBP in x creates unnecessary mess.",
            "how_to": [
              "Let w=\\sqrt{x}\\Rightarrow x=w^2.",
              "Then dx=2w\\,dw.",
              "Replace every √x with w, and replace dx using 2w dw. The outside 1/√x becomes 1/w and cancels."
            ],
            "common_errors": [
              "Forgetting to convert dx",
              "Substituting √x=w but leaving some x terms unconverted"
            ],
            "checkpoint": {
              "question": "If w=√x, what is dx in terms of w?",
              "answer": "dx=2w\\,dw",
              "explanation": "Differentiate x=w^2 to get dx=2w dw."
            }
          },
          {
            "title": "Recognize the cyclic integral in w",
            "instruction": "The integral transforms into a standard Type 3 Cyclic integral (e.g., \\int e^{aw} \\sin(bw) dw).",
            "why": "Once in w, the integral becomes a standard exponential-trig product. This is where IBP becomes effective.",
            "how_to": [
              "You should reach an integral like 2\\int e^{aw}\\sin(bw)\\,dw or 2\\int e^{aw}\\cos(bw)\\,dw.",
              "At this point, you can use the standard cyclic IBP method (IBP twice) to solve."
            ],
            "common_errors": [
              "Thinking the problem is done after substitution",
              "Not factoring out the constant 2 from dx"
            ],
            "checkpoint": {
              "question": "What is the goal form after substitution?",
              "answer": "\\int e^{aw}\\sin(bw)\\,dw or \\int e^{aw}\\cos(bw)\\,dw",
              "explanation": "That form is solvable by cyclic IBP."
            }
          },
          {
            "title": "Solve the cyclic integral using IBP twice",
            "instruction": "Apply IBP twice to solve the cyclic form.",
            "why": "These integrals repeat after two IBP applications, allowing you to solve for the original integral algebraically.",
            "how_to": [
              "For I=\\int e^{aw}\\sin(bw)\\,dw:",
              "1) Let u=\\sin(bw), dv=e^{aw}dw → v=\\frac{1}{a}e^{aw}.",
              "2) After the first IBP, you will get an integral involving \\int e^{aw}\\cos(bw)\\,dw.",
              "3) Apply IBP again to that cosine integral, then substitute back to solve for I.",
              "Final standard result (can be verified by differentiation):",
              "\\int e^{aw}\\sin(bw)\\,dw=\\frac{e^{aw}(a\\sin(bw)-b\\cos(bw))}{a^2+b^2}+C.",
              "\\int e^{aw}\\cos(bw)\\,dw=\\frac{e^{aw}(a\\cos(bw)+b\\sin(bw))}{a^2+b^2}+C."
            ],
            "common_errors": [
              "Losing track of signs between sine and cosine",
              "Forgetting to solve algebraically for the original integral"
            ],
            "checkpoint": {
              "question": "What is a reliable way to confirm the final formula?",
              "answer": "Differentiate the final expression to see if you recover the integrand.",
              "explanation": "Differentiation is the fastest correctness check here."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice transforming √x integrals into solvable cyclic integrals.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "presub_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{e^{2\\sqrt{x}}\\sin(3\\sqrt{x})}{\\sqrt{x}}\\,dx",
            "solution": {
              "steps": [
                "Let w=\\sqrt{x}\\Rightarrow dx=2w\\,dw and \\frac{1}{\\sqrt{x}}=\\frac{1}{w}.",
                "The w cancels: \\int \\frac{e^{2w}\\sin(3w)}{w}\\,2w\\,dw = 2\\int e^{2w}\\sin(3w)\\,dw.",
                "Use the standard cyclic result: \\int e^{aw}\\sin(bw)\\,dw=\\frac{e^{aw}(a\\sin(bw)-b\\cos(bw))}{a^2+b^2}+C.",
                "Here a=2, b=3: 2\\cdot \\frac{e^{2w}(2\\sin(3w)-3\\cos(3w))}{2^2+3^2}+C.",
                "Substitute w=\\sqrt{x}."
              ],
              "final_answer_latex": "\\frac{2e^{2\\sqrt{x}}\\left(2\\sin(3\\sqrt{x})-3\\cos(3\\sqrt{x})\\right)}{13}+C",
              "verification": "Differentiate the final expression (chain rule with √x) to confirm it returns the original integrand."
            }
          },
          {
            "id": "presub_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{e^{\\sqrt{x}}\\cos(\\sqrt{x})}{2\\sqrt{x}}\\,dx",
            "solution": {
              "steps": [
                "Let w=\\sqrt{x}. Then dw=\\frac{1}{2\\sqrt{x}}dx, which matches the outside factor exactly.",
                "So the integral becomes \\int e^{w}\\cos(w)\\,dw.",
                "Use: \\int e^{aw}\\cos(bw)\\,dw=\\frac{e^{aw}(a\\cos(bw)+b\\sin(bw))}{a^2+b^2}+C.",
                "Here a=1, b=1: \\frac{e^{w}(\\cos w+\\sin w)}{2}+C.",
                "Substitute w=\\sqrt{x}."
              ],
              "final_answer_latex": "\\frac{e^{\\sqrt{x}}\\left(\\cos(\\sqrt{x})+\\sin(\\sqrt{x})\\right)}{2}+C",
              "verification": "Differentiate to verify: use dw/dx=1/(2√x)."
            }
          },
          {
            "id": "presub_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{e^{4\\sqrt{x}}\\cos(2\\sqrt{x})}{\\sqrt{x}}\\,dx",
            "solution": {
              "steps": [
                "Let w=\\sqrt{x}\\Rightarrow dx=2w\\,dw and 1/\\sqrt{x}=1/w.",
                "Integral becomes 2\\int e^{4w}\\cos(2w)\\,dw.",
                "Use the cosine formula with a=4, b=2: \\int e^{4w}\\cos(2w)\\,dw=\\frac{e^{4w}(4\\cos(2w)+2\\sin(2w))}{4^2+2^2}+C.",
                "Multiply by 2 and substitute w=\\sqrt{x}."
              ],
              "final_answer_latex": "\\frac{2e^{4\\sqrt{x}}\\left(4\\cos(2\\sqrt{x})+2\\sin(2\\sqrt{x})\\right)}{20}+C=\\frac{e^{4\\sqrt{x}}\\left(4\\cos(2\\sqrt{x})+2\\sin(2\\sqrt{x})\\right)}{10}+C",
              "verification": "Differentiate and simplify to confirm the integrand."
            }
          },
          {
            "id": "presub_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Evaluate the definite integral exactly.",
            "prompt_latex": "\\int_1^9 \\frac{e^{\\sqrt{x}}\\sin(2\\sqrt{x})}{\\sqrt{x}}\\,dx",
            "solution": {
              "steps": [
                "Let w=\\sqrt{x}\\Rightarrow x=w^2, dx=2w\\,dw, 1/\\sqrt{x}=1/w.",
                "Bounds: x=1→w=1, x=9→w=3.",
                "Integral becomes 2\\int_{1}^{3} e^{w}\\sin(2w)\\,dw.",
                "Use \\int e^{w}\\sin(2w)\\,dw=\\frac{e^{w}(1\\cdot\\sin(2w)-2\\cos(2w))}{1^2+2^2}+C=\\frac{e^{w}(\\sin(2w)-2\\cos(2w))}{5}+C.",
                "Multiply by 2 and evaluate from 1 to 3."
              ],
              "final_answer_latex": "\\frac{2}{5}\\left[e^{w}\\left(\\sin(2w)-2\\cos(2w)\\right)\\right]_{1}^{3}",
              "verification": "Differentiate the antiderivative in w to confirm, then evaluate the definite integral."
            }
          },
          {
            "id": "presub_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether the pre-sub-to-cyclic pattern applies cleanly. Explain your decision.",
            "prompt_latex": "\\int \\frac{e^{\\sqrt{x}}\\sin(\\sqrt{x})}{x}\\,dx",
            "solution": {
              "steps": [
                "Let w=\\sqrt{x}. Then x=w^2 and dx=2w\\,dw.",
                "The outside factor is 1/x = 1/w^2, so the transformed integrand includes (2w)/(w^2)=2/w.",
                "You get 2\\int \\frac{e^{w}\\sin(w)}{w}\\,dw, which is not the standard cyclic IBP form.",
                "Conclusion: the pattern cue is close (√x inside), but the required balancing 1/√x factor is missing. This becomes a different, non-elementary style integral."
              ],
              "final_answer_latex": "\\text{Pattern does not apply cleanly (substitution leaves a }1/w\\text{ factor).}",
              "verification": "Your check: after w=√x, the integral should become a plain ∫ e^{aw}sin(bw) dw or cos, with no extra 1/w."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Pre-Sub + Cyclic IBP Mastered",
          "pattern_id": "pattern_ibp_presub"
        },
        "what_mastery_means": [
          "You spot the √x + 1/√x pairing instantly.",
          "You substitute w=√x correctly and transform bounds when needed.",
          "You can solve the resulting cyclic integral and verify by differentiation."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_improper_log_power",
    "name": "The 'Log-Power' Improper Integral",
    "description": "A specific convergence test combining Improper Integrals, IBP, and L'Hopital's Rule.",
    "canonical_form_latex": "\\int_1^{\\infty} \\frac{\\ln(x)}{x^p} \\, dx \\quad (p > 1)",
    "identification_signal": "Infinite upper bound, ln(x) in numerator, power of x in denominator.",
    "frequency": "Very High (Exact Duplicate)",
    "strategy": {
      "step_1": "Set up the limit: \\lim_{t \\to \\infty} \\int_1^t ...",
      "step_2": "Use IBP with u = \\ln(x) and dv = x^{-p} dx.",
      "step_3": "Evaluate the limit using L'Hopital's Rule for the term \\frac{\\ln t}{t^{p-1}} (which goes to 0)."
    },
    "exam_references": [
      "Spring 2024 Midterm, Q1",
      "Summer 2025 Midterm, Q1"
    ],
    "related_techniques": [
      "improper_integral_limit",
      "integration_by_parts",
      "l_hopitals_rule"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize the ln(x)/x^p improper integral family and predict convergence.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Upper limit is ∞ and the integrand contains ln(x) over a power of x."
            },
            "back": {
              "title": "Convergence depends on p",
              "explanation": "This is a standard improper integral family where p controls convergence and the value can be computed by IBP."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^p}\\,dx"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "Set up a limit, then use IBP with u=ln(x)."
            }
          },
          {
            "front": {
              "type": "cue",
              "text": "After IBP, you must evaluate a limit like ln(t)/t^{p-1}."
            },
            "back": {
              "title": "Key limit",
              "explanation": "For p>1, ln(t) grows slower than any positive power t^{p-1}, so the ratio goes to 0."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "No ln(x) term, just 1/x^p."
            },
            "back": {
              "title": "Different but related",
              "explanation": "That is the basic p-test integral. This pattern is specifically for the extra ln(x) factor."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Bounds are finite and there is no discontinuity."
            },
            "back": {
              "title": "Not improper",
              "explanation": "If the integral is proper, you don’t need limit analysis."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^2}\\,dx",
              "is_match": true,
              "key_cue": "ln(x)/x^p with ∞ bound.",
              "explanation": "Matches the canonical form with p=2 (>1), so it converges and is computable by IBP."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x}\\,dx",
              "is_match": true,
              "key_cue": "Same structure; p controls convergence.",
              "explanation": "Matches the form with p=1, but this one diverges (growth is too slow in denominator)."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{1}{x^2}\\,dx",
              "is_match": false,
              "key_cue": "Missing ln(x).",
              "explanation": "No ln(x). This is the simpler p-test, not the log-power pattern."
            },
            {
              "prompt_latex": "\\int_0^{1}\\frac{\\ln(x)}{x^p}\\,dx",
              "is_match": false,
              "key_cue": "Improper at 0, not ∞.",
              "explanation": "Different improper behavior (near 0) and requires a different analysis."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^{3/2}}\\,dx",
              "is_match": true,
              "key_cue": "p>1 implies convergence.",
              "explanation": "Same family with p=3/2 (>1), so it converges."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "For ∫_1^∞ ln(x)/x^p dx, which values of p give convergence?",
              "choices": [
                "p>1",
                "p=1 only",
                "p<1 only",
                "All real p"
              ],
              "answer_index": 0,
              "explanation": "The integral converges exactly when p>1."
            },
            {
              "question": "What is the recommended technique to compute the value when it converges?",
              "choices": [
                "Set up the limit and use Integration by Parts with u=ln(x)",
                "Trig substitution",
                "Partial fractions",
                "Taylor series"
              ],
              "answer_index": 0,
              "explanation": "IBP reduces the log factor and produces a manageable limit."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Compute: limit setup → IBP → limit evaluation (L'Hôpital) → final value.",
        "steps": [
          {
            "title": "Rewrite the improper integral as a limit",
            "instruction": "Set up the limit: \\lim_{t \\to \\infty} \\int_1^t ...",
            "why": "Improper integrals are defined via limits. This makes the “infinite bound” precise and testable.",
            "how_to": [
              "Replace \\infty with t: \\int_1^{\\infty} = \\lim_{t\\to\\infty}\\int_1^t.",
              "Do not evaluate at ∞ directly."
            ],
            "common_errors": [
              "Forgetting to write the limit",
              "Evaluating at ∞ as if it were a number"
            ],
            "checkpoint": {
              "question": "How do you rewrite the integral with an infinite upper bound?",
              "answer": "\\lim_{t\\to\\infty}\\int_1^t \\frac{\\ln(x)}{x^p}\\,dx",
              "explanation": "That is the definition of the improper integral."
            }
          },
          {
            "title": "Use Integration by Parts to reduce the logarithm",
            "instruction": "Use IBP with u = \\ln(x) and dv = x^{-p} dx.",
            "why": "ln(x) becomes simpler when differentiated (1/x), and x^{-p} integrates cleanly when p≠1.",
            "how_to": [
              "Choose u=\\ln(x)\\Rightarrow du=\\frac{1}{x}dx.",
              "Choose dv=x^{-p}dx\\Rightarrow v=\\frac{x^{1-p}}{1-p}\\quad (p\\ne 1).",
              "Apply IBP: ∫u dv = uv - ∫v du."
            ],
            "common_errors": [
              "Using u=x^{-p} and dv=ln(x)dx (harder)",
              "Losing the sign from 1/(1-p)"
            ],
            "checkpoint": {
              "question": "What is v if dv=x^{-p}dx (p≠1)?",
              "answer": "v=\\frac{x^{1-p}}{1-p}",
              "explanation": "Because ∫x^{-p}dx = x^{1-p}/(1-p)."
            }
          },
          {
            "title": "Evaluate the limit carefully (including the key ratio)",
            "instruction": "Evaluate the limit using L'Hopital's Rule for the term \\frac{\\ln t}{t^{p-1}} (which goes to 0).",
            "why": "The boundary term involves ln(t)/t^{p-1}. You must show this goes to 0 for p>1.",
            "how_to": [
              "After IBP, a boundary term looks like \\frac{\\ln(t)}{t^{p-1}} (up to constants).",
              "For p>1, apply L'Hôpital to \\frac{\\ln t}{t^{p-1}}: derivative gives \\frac{1/t}{(p-1)t^{p-2}}=\\frac{1}{(p-1)t^{p-1}}\\to 0.",
              "The remaining integral becomes a p-test type integral and converges for p>1.",
              "Final value (for p>1): \\int_1^{\\infty}\\frac{\\ln(x)}{x^p}dx=\\frac{1}{(p-1)^2}."
            ],
            "common_errors": [
              "Not proving the boundary term goes to 0",
              "Forgetting that p must be >1"
            ],
            "checkpoint": {
              "question": "What does ln(t)/t^{p-1} approach when p>1?",
              "answer": "0",
              "explanation": "Logarithms grow slower than any positive power of t."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice convergence decisions and exact evaluations.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "logpow_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Determine convergence and compute the value.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^2}\\,dx",
            "solution": {
              "steps": [
                "Here p=2>1, so the integral converges.",
                "Use the known result: \\int_1^{\\infty}\\frac{\\ln(x)}{x^p}dx=\\frac{1}{(p-1)^2} for p>1.",
                "Plug p=2: value = \\frac{1}{(2-1)^2}=1."
              ],
              "final_answer_latex": "1",
              "verification": "You can verify by doing IBP directly and checking the limit term ln(t)/t → 0."
            }
          },
          {
            "id": "logpow_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the value.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^3}\\,dx",
            "solution": {
              "steps": [
                "p=3>1 so it converges.",
                "Value = \\frac{1}{(3-1)^2}=\\frac{1}{4}."
              ],
              "final_answer_latex": "\\frac{1}{4}",
              "verification": "Optional: confirm with IBP and show ln(t)/t^2→0."
            }
          },
          {
            "id": "logpow_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Determine convergence and compute the value.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^{3/2}}\\,dx",
            "solution": {
              "steps": [
                "p=\\frac{3}{2}>1 so it converges.",
                "Value = \\frac{1}{(p-1)^2}=\\frac{1}{(\\frac{1}{2})^2}=4."
              ],
              "final_answer_latex": "4",
              "verification": "Check: IBP leads to a boundary term ln(t)/t^{1/2}→0 and a convergent tail integral."
            }
          },
          {
            "id": "logpow_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "State the convergence condition and the value in terms of p.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x^p}\\,dx",
            "solution": {
              "steps": [
                "The integral converges exactly when p>1.",
                "For p>1, \\int_1^{\\infty}\\frac{\\ln(x)}{x^p}\\,dx=\\frac{1}{(p-1)^2}.",
                "For p=1, it diverges since ∫ ln(x)/x dx = (1/2)(ln x)^2 grows without bound.",
                "For p<1, it diverges because the denominator is too weak (it behaves like 1/x^{p} with p≤1)."
              ],
              "final_answer_latex": "\\text{Converges iff }p>1,\\quad \\text{value}=\\frac{1}{(p-1)^2}",
              "verification": "A standard check is to do IBP once and confirm the boundary term ln(t)/t^{p-1}→0 exactly when p>1."
            }
          },
          {
            "id": "logpow_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Determine whether it converges.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{\\ln(x)}{x}\\,dx",
            "solution": {
              "steps": [
                "This is the same family with p=1.",
                "Compute the antiderivative: \\int \\frac{\\ln(x)}{x}dx=\\frac{1}{2}(\\ln x)^2 + C.",
                "Evaluate from 1 to t: \\frac{1}{2}(\\ln t)^2 - 0.",
                "As t→∞, (\\ln t)^2→∞, so the integral diverges."
              ],
              "final_answer_latex": "\\text{Diverges}",
              "verification": "The quick check: when p=1, the integral reduces to a square-log growth at infinity."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Log-Power Improper Integral Mastered",
          "pattern_id": "pattern_improper_log_power"
        },
        "what_mastery_means": [
          "You can decide convergence using p>1 immediately.",
          "You can compute the value using IBP and the key limit.",
          "You can justify the boundary term going to 0 (or not)."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_pfd_form_only",
    "name": "The 'Form-Only' Partial Fraction",
    "description": "A massive rational function decomposition where solving for constants is explicitly forbidden.",
    "canonical_form_latex": "\\frac{P(x)}{(x-a)^n (x^2+bx+c)^m}",
    "identification_signal": "Denominator has high powers (e.g., cubed terms). Question text says 'Do NOT evaluate constants'.",
    "frequency": "High",
    "strategy": {
      "step_1": "Identify factors. Linear factors get constant numerators (A). Quadratic factors get linear numerators (Bx+C).",
      "step_2": "Handle repeated factors by incrementing powers (e.g., (x-1)^2 becomes A/(x-1) + B/(x-1)^2).",
      "step_3": "Write the sum of fractions. Do not perform any arithmetic to find coefficients."
    },
    "exam_references": [
      "Spring 2024 Midterm, Q4",
      "Summer 2025 Midterm, Q4",
      "Winter 2015 Midterm 1, Q2"
    ],
    "related_techniques": [
      "partial_fractions",
      "repeated_roots",
      "irreducible_quadratics"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize when the task is to write the partial fraction form (template) only.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Problem explicitly says: 'Do NOT evaluate constants' or 'Find the form only'."
            },
            "back": {
              "title": "Form-only instruction",
              "explanation": "Your job is to write the correct decomposition structure, not solve for coefficients."
            }
          },
          {
            "front": {
              "type": "cue",
              "text": "Denominator factors with repeats: (x-a)^n or (quadratic)^m."
            },
            "back": {
              "title": "Repeated factors",
              "explanation": "Each repeated factor generates a ladder of terms up to that power."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\frac{P(x)}{(x-a)^n(x^2+bx+c)^m}"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "Linear factors get constant numerators; irreducible quadratics get linear numerators."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Denominator is already a simple product with no repeats and the question asks for A,B values."
            },
            "back": {
              "title": "Different task",
              "explanation": "That is a full partial fraction problem, not a form-only setup task."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Expression is not rational (contains trig/log)."
            },
            "back": {
              "title": "Not PFD",
              "explanation": "Partial fractions are for rational functions."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\frac{5x+1}{x(x-1)^2}",
              "is_match": true,
              "key_cue": "Repeated linear factor.",
              "explanation": "Factors include x and a repeated linear factor (x-1)^2, so you must include A/x + B/(x-1) + C/(x-1)^2."
            },
            {
              "prompt_latex": "\\frac{x^2+3}{(x^2+1)^3}",
              "is_match": true,
              "key_cue": "Repeated quadratic factor.",
              "explanation": "Repeated irreducible quadratic: you need (Ax+B)/(x^2+1) + (Cx+D)/(x^2+1)^2 + (Ex+F)/(x^2+1)^3."
            },
            {
              "prompt_latex": "\\frac{1}{x^2+1}",
              "is_match": false,
              "key_cue": "No product to decompose.",
              "explanation": "This is already a single irreducible quadratic term; decomposition is unnecessary."
            },
            {
              "prompt_latex": "\\frac{x}{(x-2)(x^2+4)}",
              "is_match": true,
              "key_cue": "Mixed linear/quadratic factors.",
              "explanation": "One linear and one irreducible quadratic: A/(x-2) + (Bx+C)/(x^2+4)."
            },
            {
              "prompt_latex": "\\frac{x^2+1}{(x^2-1)^2}",
              "is_match": true,
              "key_cue": "Repeated linear factors after factoring.",
              "explanation": "Factor x^2-1=(x-1)(x+1), then repeat each: terms for (x-1) and (x+1) up to power 2."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "What numerator form do you use over an irreducible quadratic (x^2+bx+c)?",
              "choices": [
                "Bx+C",
                "A",
                "Ax^2+Bx+C",
                "No numerator"
              ],
              "answer_index": 0,
              "explanation": "A linear numerator is required because the quadratic is degree 2."
            },
            {
              "question": "If the denominator includes (x-1)^3, which terms must appear?",
              "choices": [
                "\\frac{A}{x-1}+\\frac{B}{(x-1)^2}+\\frac{C}{(x-1)^3}",
                "\\frac{A}{(x-1)^3}",
                "\\frac{Ax+B}{(x-1)^3}",
                "\\frac{A}{x-1}+\\frac{B}{(x-1)^3}"
              ],
              "answer_index": 0,
              "explanation": "Repeated linear factors produce a ladder of constant numerators for each power."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Factor → assign correct term types → stop (form only).",
        "steps": [
          {
            "title": "Factor the denominator completely (over the reals)",
            "instruction": "Identify factors. Linear factors get constant numerators (A). Quadratic factors get linear numerators (Bx+C).",
            "why": "You cannot write the correct PFD form until you know every linear/quadratic factor and its multiplicity.",
            "how_to": [
              "Pull out any common factors like x^k first.",
              "Factor differences of squares: x^2-1=(x-1)(x+1).",
              "Keep irreducible quadratics (like x^2+1) as quadratic factors."
            ],
            "common_errors": [
              "Forgetting to factor x^2-1",
              "Missing repeated factors",
              "Treating x^2+1 as factorable over reals"
            ],
            "checkpoint": {
              "question": "Why must you factor first?",
              "answer": "Because each factor determines a specific term (or ladder of terms) in the decomposition.",
              "explanation": "Without the factor list, you cannot write the correct form."
            }
          },
          {
            "title": "Write the correct term structure for each factor and repetition",
            "instruction": "Handle repeated factors by incrementing powers (e.g., (x-1)^2 becomes A/(x-1) + B/(x-1)^2).",
            "why": "Repeated factors require separate terms for each power, and quadratics require linear numerators.",
            "how_to": [
              "For (x-a)^n: include A1/(x-a) + A2/(x-a)^2 + ... + An/(x-a)^n.",
              "For (x^2+bx+c)^m: include (B1x+C1)/(x^2+bx+c) + ... + (Bmx+Cm)/(x^2+bx+c)^m."
            ],
            "common_errors": [
              "Using Ax+B over a linear factor",
              "Skipping a power in the repeated ladder"
            ],
            "checkpoint": {
              "question": "What numerator do you place over a linear factor?",
              "answer": "A constant (like A).",
              "explanation": "Degree 0 numerator matches a degree 1 denominator factor."
            }
          },
          {
            "title": "Stop: do not solve for coefficients",
            "instruction": "Write the sum of fractions. Do not perform any arithmetic to find coefficients.",
            "why": "The task is only to produce the correct template. Solving coefficients is a different question.",
            "how_to": [
              "Write the sum of terms using distinct constants (A, B, C, ...).",
              "Do not combine terms or cross-multiply.",
              "Your final answer is the decomposition form."
            ],
            "common_errors": [
              "Accidentally starting to solve constants",
              "Combining terms into one fraction"
            ],
            "checkpoint": {
              "question": "What is the final deliverable for a 'form-only' question?",
              "answer": "A correctly structured sum of partial fractions with unknown constants.",
              "explanation": "No coefficient solving is required."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice writing correct decomposition templates for increasingly complex denominators.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "pfd_form_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Write the partial fraction decomposition form only.",
            "prompt_latex": "\\frac{5x+1}{x(x-1)^2}",
            "solution": {
              "steps": [
                "Denominator factors: x and (x-1)^2 (repeated linear).",
                "Form: \\frac{A}{x}+\\frac{B}{x-1}+\\frac{C}{(x-1)^2}."
              ],
              "final_answer_latex": "\\frac{A}{x}+\\frac{B}{x-1}+\\frac{C}{(x-1)^2}",
              "verification": "Check: you included one term for x and a full ladder for (x-1)^2."
            }
          },
          {
            "id": "pfd_form_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Write the form only.",
            "prompt_latex": "\\frac{x}{(x-2)(x^2+4)}",
            "solution": {
              "steps": [
                "Factors: (x-2) linear, (x^2+4) irreducible quadratic.",
                "Form: \\frac{A}{x-2}+\\frac{Bx+C}{x^2+4}."
              ],
              "final_answer_latex": "\\frac{A}{x-2}+\\frac{Bx+C}{x^2+4}",
              "verification": "Check: constant numerator over linear factor, linear numerator over quadratic factor."
            }
          },
          {
            "id": "pfd_form_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Write the form only.",
            "prompt_latex": "\\frac{x^2+3}{(x^2+1)^3}",
            "solution": {
              "steps": [
                "Single irreducible quadratic repeated 3 times: (x^2+1)^3.",
                "Form: \\frac{Ax+B}{x^2+1}+\\frac{Cx+D}{(x^2+1)^2}+\\frac{Ex+F}{(x^2+1)^3}."
              ],
              "final_answer_latex": "\\frac{Ax+B}{x^2+1}+\\frac{Cx+D}{(x^2+1)^2}+\\frac{Ex+F}{(x^2+1)^3}",
              "verification": "Check: you included a linear numerator for each power from 1 to 3."
            }
          },
          {
            "id": "pfd_form_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Factor completely and write the form only.",
            "prompt_latex": "\\frac{x^3-x+2}{x^6-x^2}",
            "solution": {
              "steps": [
                "Factor denominator: x^6-x^2=x^2(x^4-1)=x^2(x^2-1)(x^2+1)=x^2(x-1)(x+1)(x^2+1).",
                "Factors: x^2 gives A/x + B/x^2 ladder. (x-1) and (x+1) give constants. (x^2+1) gives linear numerator.",
                "Form: \\frac{A}{x}+\\frac{B}{x^2}+\\frac{C}{x-1}+\\frac{D}{x+1}+\\frac{Ex+F}{x^2+1}."
              ],
              "final_answer_latex": "\\frac{A}{x}+\\frac{B}{x^2}+\\frac{C}{x-1}+\\frac{D}{x+1}+\\frac{Ex+F}{x^2+1}",
              "verification": "Check: you included the ladder for x^2 and used Ex+F over x^2+1."
            }
          },
          {
            "id": "pfd_form_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Write the form only (be careful: factor first).",
            "prompt_latex": "\\frac{x^2+1}{(x^2-1)^2}",
            "solution": {
              "steps": [
                "Factor x^2-1=(x-1)(x+1). Then (x^2-1)^2=(x-1)^2(x+1)^2.",
                "Each repeated linear factor needs a ladder up to power 2:",
                "Form: \\frac{A}{x-1}+\\frac{B}{(x-1)^2}+\\frac{C}{x+1}+\\frac{D}{(x+1)^2}."
              ],
              "final_answer_latex": "\\frac{A}{x-1}+\\frac{B}{(x-1)^2}+\\frac{C}{x+1}+\\frac{D}{(x+1)^2}",
              "verification": "Check: the key is factoring first so you see both repeated linear factors."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "PFD Form-Only Mastered",
          "pattern_id": "pattern_pfd_form_only"
        },
        "what_mastery_means": [
          "You factor denominators correctly and quickly.",
          "You write the correct ladder for repeated factors every time.",
          "You choose the correct numerator degree (constant vs linear) based on factor type."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": [
      {
        "id": "dup_pfd_form_massive",
        "type": "structural_twin",
        "question_variant_1": "\\frac{x^3-x+2}{x^6-x^2} (Winter 2014 M1, Q2)",
        "question_variant_2": "\\frac{4x^2...}{(x+1)(x^2-1)^2...} (Spring 2024, Q4)",
        "significance": "Reconfirms that 'Form Only' PFD questions rely on factoring denominators with x^2(x^4-1) or similar high-degree polynomials.",
        "action_item": "Ensure students can factor x^6 - x^2 completely.",
        "workbench_drill_plan": {
          "use_in_phase_1_spot_it": [
            {
              "prompt": "\\frac{x^3-x+2}{x^6-x^2} (Winter 2014 M1, Q2)",
              "label": "match",
              "note": "Variant A"
            },
            {
              "prompt": "\\frac{4x^2...}{(x+1)(x^2-1)^2...} (Spring 2024, Q4)",
              "label": "match",
              "note": "Variant B"
            }
          ],
          "use_in_phase_2_strategy": "Students should confirm the same rearrangement step applies to both variants before solving.",
          "use_in_phase_3_practice": "Assign one practice attempt for each variant family; correctness requires the same method plus a verification step.",
          "student_check": "After solving, substitute the solution back into the original DE to confirm it satisfies the equation."
        }
      }
    ]
  },
  {
    "id": "pattern_de_hidden_linear",
    "name": "The 'Hidden' First-Order Linear DE",
    "description": "A Linear Differential Equation disguised by a leading coefficient that must be divided out.",
    "canonical_form_latex": "x^n y' + a x^{n-1} y = f(x)",
    "identification_signal": "y' is multiplied by x or x^2. It is NOT in the standard form y' + P(x)y = Q(x).",
    "frequency": "High",
    "strategy": {
      "step_1": "Divide the entire equation by the coefficient of y' (e.g., divide by x^2).",
      "step_2": "Identify P(x) (usually simplifies to a/x).",
      "step_3": "Compute Integrating Factor I(x) = e^{\\int P(x) dx}.",
      "step_4": "Multiply standard form by I(x) and integrate."
    },
    "exam_references": [
      "Winter 2025 Midterm, Q7",
      "Summer 2025 Midterm, Q3",
      "Winter 2015 Midterm 2, Q6"
    ],
    "related_techniques": [
      "integrating_factor",
      "standard_form",
      "first_order_linear_de"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize linear first-order DEs that need division before the integrating factor method applies.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "y' is multiplied by x or x^2, so the DE is not in standard form yet."
            },
            "back": {
              "title": "Hidden linear",
              "explanation": "Divide through by the coefficient of y' to reveal y' + P(x)y = Q(x)."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "x\\,y' = y + x^2\\cos x"
            },
            "back": {
              "title": "Classic disguise",
              "explanation": "Divide by x: y' - \\frac{1}{x}y = x\\cos x (linear)."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "I(x)=e^{\\int P(x)\\,dx}"
            },
            "back": {
              "title": "Integrating factor",
              "explanation": "Once in standard form, compute the integrating factor and integrate."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Equation is y' = g(x)h(y) already."
            },
            "back": {
              "title": "Separable",
              "explanation": "If it is already a product of x-only and y-only, use separation, not integrating factor."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Second-order equation appears (y'')."
            },
            "back": {
              "title": "Not first-order linear",
              "explanation": "This pattern is first-order only."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "x\\,y' = y + x^2\\cos x",
              "is_match": true,
              "key_cue": "Need to divide out coefficient of y'.",
              "explanation": "Divide by x to get y' - (1/x)y = x\\cos x, which is linear."
            },
            {
              "prompt_latex": "x^2y' + 3xy = x^2",
              "is_match": true,
              "key_cue": "Standard form after division.",
              "explanation": "Divide by x^2: y' + (3/x)y = 1. Linear with P(x)=3/x."
            },
            {
              "prompt_latex": "y' = xy^2",
              "is_match": false,
              "key_cue": "Already separable.",
              "explanation": "Separable (dy/y^2 = x dx). Not a linear integrating factor problem."
            },
            {
              "prompt_latex": "x y' - y = x^2\\sin x",
              "is_match": true,
              "key_cue": "Hidden linear structure.",
              "explanation": "Divide by x: y' - (1/x)y = x\\sin x. Linear."
            },
            {
              "prompt_latex": "y' + y = \\sin x",
              "is_match": false,
              "key_cue": "Not disguised.",
              "explanation": "This is already in standard linear form; it's not 'hidden' by a leading coefficient."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "What is the first step when y' has a coefficient like x^n?",
              "choices": [
                "Divide the entire equation by that coefficient to isolate y'",
                "Differentiate both sides",
                "Separate variables immediately",
                "Use trig identities"
              ],
              "answer_index": 0,
              "explanation": "You must rewrite the DE in standard linear form before you can compute the integrating factor."
            },
            {
              "question": "In standard linear form y' + P(x)y = Q(x), what is the integrating factor?",
              "choices": [
                "I(x)=e^{\\int P(x)\\,dx}",
                "I(x)=\\int P(x)\\,dx",
                "I(x)=P(x)Q(x)",
                "I(x)=e^{\\int Q(x)\\,dx}"
              ],
              "answer_index": 0,
              "explanation": "This is the standard formula for the integrating factor."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Divide → identify P(x) → integrating factor → product derivative → integrate.",
        "steps": [
          {
            "title": "Divide to isolate y'",
            "instruction": "Divide the entire equation by the coefficient of y' (e.g., divide by x^2).",
            "why": "The integrating factor method requires the standard form y' + P(x)y = Q(x). You can’t identify P(x) correctly until y' stands alone.",
            "how_to": [
              "Identify the coefficient multiplying y' (often x or x^2).",
              "Divide every term in the equation by that coefficient.",
              "Simplify to the standard linear form."
            ],
            "common_errors": [
              "Dividing only one term instead of all terms",
              "Forgetting that dividing by x assumes x≠0 (note domain)"
            ],
            "checkpoint": {
              "question": "What is the standard form you want after dividing?",
              "answer": "y'+P(x)y=Q(x)",
              "explanation": "That is the form needed to apply integrating factors."
            }
          },
          {
            "title": "Identify P(x) and Q(x)",
            "instruction": "Identify P(x) (usually simplifies to a/x).",
            "why": "Correctly identifying P(x) is the difference between an easy problem and a wrong solution.",
            "how_to": [
              "Rewrite the equation as y' + P(x)y = Q(x) exactly.",
              "P(x) is the coefficient of y. Q(x) is everything else."
            ],
            "common_errors": [
              "Mixing up signs (e.g., y' - (1/x)y)",
              "Leaving the equation in a non-standard arrangement"
            ],
            "checkpoint": {
              "question": "Where do you read P(x) from?",
              "answer": "It is the coefficient multiplying y in the standard form.",
              "explanation": "Once y' is isolated, P(x) is visible."
            }
          },
          {
            "title": "Compute the integrating factor",
            "instruction": "Compute Integrating Factor I(x) = e^{\\int P(x) dx}.",
            "why": "The integrating factor turns the left-hand side into the derivative of a product.",
            "how_to": [
              "Compute I(x)=e^{\\int P(x)\\,dx}.",
              "If P(x)=a/x, then I(x)=e^{a\\ln|x|}=|x|^a (often written x^a on x>0)."
            ],
            "common_errors": [
              "Forgetting absolute value in ln|x|",
              "Integrating P(x) incorrectly"
            ],
            "checkpoint": {
              "question": "If P(x)=3/x, what is I(x)?",
              "answer": "I(x)=|x|^3",
              "explanation": "Because e^{\\int 3/x dx}=e^{3\\ln|x|}=|x|^3."
            }
          },
          {
            "title": "Multiply, integrate, and solve for y",
            "instruction": "Multiply standard form by I(x) and integrate.",
            "why": "After multiplying by I(x), the left side becomes (I(x)y)'. Integrate both sides to solve.",
            "how_to": [
              "Multiply: I(x)y' + I(x)P(x)y = I(x)Q(x).",
              "Recognize: (I(x)y)' = I(x)Q(x).",
              "Integrate: I(x)y = \\int I(x)Q(x)\\,dx + C.",
              "Solve: y = \\frac{1}{I(x)}\\left(\\int I(x)Q(x)\\,dx + C\\right)."
            ],
            "common_errors": [
              "Not recognizing the product derivative",
              "Forgetting to divide by I(x) at the end"
            ],
            "checkpoint": {
              "question": "What does the left-hand side become after multiplying by I(x)?",
              "answer": "(I(x)y)'",
              "explanation": "That is the key trick behind integrating factors."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice solving disguised linear DEs cleanly and checking the result.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "linhide_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Solve for y.",
            "prompt_latex": "x\\,y' = y + x^2\\cos x",
            "solution": {
              "steps": [
                "Divide by x (x\\ne 0): y' - \\frac{1}{x}y = x\\cos x.",
                "P(x)=-\\frac{1}{x}, so I(x)=e^{\\int -1/x\\,dx}=e^{-\\ln|x|}=\\frac{1}{|x|}. On x>0, I(x)=\\frac{1}{x}.",
                "Multiply by 1/x: \\frac{1}{x}y' - \\frac{1}{x^2}y = \\cos x.",
                "Left side is (y/x)'. So (y/x)'=\\cos x.",
                "Integrate: y/x=\\sin x + C.",
                "Final: y=x(\\sin x + C)."
              ],
              "final_answer_latex": "y=x(\\sin x + C)\\quad (x>0\\text{ assumed for }I(x)=1/x)",
              "verification": "Differentiate y/x and verify it equals cos x."
            }
          },
          {
            "id": "linhide_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Solve for y.",
            "prompt_latex": "x^2y' + 3xy = x^2",
            "solution": {
              "steps": [
                "Divide by x^2 (x\\ne 0): y' + \\frac{3}{x}y = 1.",
                "I(x)=e^{\\int 3/x\\,dx}=e^{3\\ln|x|}=|x|^3. On x>0, I(x)=x^3.",
                "Multiply: x^3 y' + 3x^2 y = x^3.",
                "Left side is (x^3 y)'. So (x^3 y)'=x^3.",
                "Integrate: x^3 y = \\int x^3 dx + C = \\frac{x^4}{4}+C.",
                "Final: y=\\frac{x}{4}+\\frac{C}{x^3}."
              ],
              "final_answer_latex": "y=\\frac{x}{4}+\\frac{C}{x^3}",
              "verification": "Differentiate and substitute back to confirm x^2y' + 3xy = x^2."
            }
          },
          {
            "id": "linhide_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Solve for y.",
            "prompt_latex": "2x\\,y' - 2y = x^2,\\quad x>0",
            "solution": {
              "steps": [
                "Divide by 2x: y' - \\frac{1}{x}y = \\frac{x}{2}.",
                "I(x)=e^{\\int -1/x\\,dx}=1/x.",
                "Multiply by 1/x: (y/x)' = \\frac{1}{2}.",
                "Integrate: y/x = \\frac{x}{2} + C.",
                "Final: y=\\frac{x^2}{2}+Cx."
              ],
              "final_answer_latex": "y=\\frac{x^2}{2}+Cx",
              "verification": "Differentiate y/x and verify it equals 1/2."
            }
          },
          {
            "id": "linhide_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Solve for y.",
            "prompt_latex": "x^3y' + 2x^2y = x^5,\\quad x>0",
            "solution": {
              "steps": [
                "Divide by x^3: y' + \\frac{2}{x}y = x^2.",
                "I(x)=e^{\\int 2/x\\,dx}=x^2.",
                "Multiply by x^2: x^2y' + 2xy = x^4.",
                "Left side is (x^2y)'. So (x^2y)'=x^4.",
                "Integrate: x^2y=\\int x^4 dx + C = \\frac{x^5}{5}+C.",
                "Final: y=\\frac{x^3}{5}+\\frac{C}{x^2}."
              ],
              "final_answer_latex": "y=\\frac{x^3}{5}+\\frac{C}{x^2}",
              "verification": "Differentiate and substitute back into the original DE."
            }
          },
          {
            "id": "linhide_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether the 'hidden' linear pattern applies.",
            "prompt_latex": "y' + \\frac{2}{x}y = x^2",
            "solution": {
              "steps": [
                "This is already in standard linear form y' + P(x)y = Q(x).",
                "The equation is linear, but it is not hidden by a leading coefficient.",
                "You can solve immediately with integrating factor I(x)=e^{∫ 2/x dx}=x^2."
              ],
              "final_answer_latex": "\\text{Not hidden (already standard linear form).}",
              "verification": "Quick check: is y' already isolated with coefficient 1? If yes, it is not disguised."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Hidden Linear DE Mastered",
          "pattern_id": "pattern_de_hidden_linear"
        },
        "what_mastery_means": [
          "You can rewrite the DE into standard linear form reliably.",
          "You compute integrating factors correctly (especially for P(x)=a/x).",
          "You verify by differentiating the product (I(x)y)."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": [
      {
        "id": "twin_hidden_linear_de_trig",
        "type": "structural_twin",
        "question_variant_1": "xy' = y + x^2 \\cos x (Winter 2016 M2, Q6)",
        "question_variant_2": "xy' = y + x^2 \\sin x (Summer 2025, Q3)",
        "significance": "The professor loves this exact structure: xy' - y = x^2 * Trig. The solution method is identical (divide by x, I(x) = 1/x).",
        "action_item": "Create a practice set toggling between sin/cos to test robustness.",
        "workbench_drill_plan": {
          "use_in_phase_1_spot_it": [
            {
              "prompt": "xy' = y + x^2 \\cos x (Winter 2016 M2, Q6)",
              "label": "match",
              "note": "Variant A"
            },
            {
              "prompt": "xy' = y + x^2 \\sin x (Summer 2025, Q3)",
              "label": "match",
              "note": "Variant B"
            }
          ],
          "use_in_phase_2_strategy": "Students should confirm the same rearrangement step applies to both variants before solving.",
          "use_in_phase_3_practice": "Assign one practice attempt for each variant family; correctness requires the same method plus a verification step.",
          "student_check": "After solving, substitute the solution back into the original DE to confirm it satisfies the equation."
        }
      }
    ]
  },
  {
    "id": "pattern_improper_stealth",
    "name": "The 'Stealth' Improper Integral",
    "description": "A definite integral with finite bounds where one bound (or a middle point) causes division by zero.",
    "canonical_form_latex": "\\int_a^b \\frac{1}{(x-c)^p} \\, dx \\quad (a \\le c \\le b)",
    "identification_signal": "Finite bounds (e.g., 0 to 2). Function is undefined at a bound or in between.",
    "frequency": "Medium",
    "strategy": {
      "step_1": "Check Domain: Plug in bounds to denominator. If 0, it is Improper.",
      "step_2": "Split the integral at the singularity c.",
      "step_3": "Replace singularity with a limit variable (t -> c) and integrate."
    },
    "exam_references": [
      "Spring 2024 Midterm, Q6",
      "Summer 2025 Midterm, Q6",
      "Winter 2015 Midterm 1, Q6"
    ],
    "related_techniques": [
      "improper_integral_limit",
      "limit_evaluation"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize improper integrals hidden inside finite bounds by domain issues (division by zero, etc.).",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Bounds are finite, but the denominator becomes 0 at an endpoint or inside the interval."
            },
            "back": {
              "title": "Hidden singularity",
              "explanation": "Even with finite bounds, division by zero makes the integral improper."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int_a^b \\frac{1}{(x-c)^p}\\,dx\\ (a\\le c\\le b)"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "You must split at x=c and use limits."
            }
          },
          {
            "front": {
              "type": "cue",
              "text": "Always check the domain before integrating."
            },
            "back": {
              "title": "Domain-first habit",
              "explanation": "Plug endpoints into the denominator and also check for interior zeros."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Integrand is continuous on [a,b]."
            },
            "back": {
              "title": "Proper integral",
              "explanation": "No discontinuity means no improper setup is needed."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "The only issue is at infinity."
            },
            "back": {
              "title": "Different improper type",
              "explanation": "That is an infinite bound improper integral, not a stealth finite-bound one."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int_0^2 \\frac{1}{(x-1)^2}\\,dx",
              "is_match": true,
              "key_cue": "Interior singularity at x=1.",
              "explanation": "Denominator is 0 at x=1 inside the interval. Must split at 1 and use limits."
            },
            {
              "prompt_latex": "\\int_0^1 \\frac{1}{\\sqrt{x}}\\,dx",
              "is_match": true,
              "key_cue": "Endpoint singularity.",
              "explanation": "Denominator is 0 at x=0 endpoint. Improper at the lower bound."
            },
            {
              "prompt_latex": "\\int_0^1 (x^2+1)\\,dx",
              "is_match": false,
              "key_cue": "No singularity.",
              "explanation": "Integrand is continuous on [0,1]. Proper integral."
            },
            {
              "prompt_latex": "\\int_{-1}^{1} \\frac{1}{x}\\,dx",
              "is_match": true,
              "key_cue": "Interior singularity at 0.",
              "explanation": "Singularity at x=0 inside the interval. Must split and treat as two limits."
            },
            {
              "prompt_latex": "\\int_0^2 \\frac{1}{x+1}\\,dx",
              "is_match": false,
              "key_cue": "No zero in denominator on the interval.",
              "explanation": "Denominator never hits 0 on [0,2]. Proper integral."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "What is the first thing you should do for a definite integral with a rational-looking integrand?",
              "choices": [
                "Check where the integrand is undefined on the interval",
                "Immediately apply the power rule",
                "Cancel terms at x=0 automatically",
                "Assume it is proper because bounds are finite"
              ],
              "answer_index": 0,
              "explanation": "Improperness comes from discontinuities, not from whether bounds look finite."
            },
            {
              "question": "If the integrand has a singularity at x=c inside [a,b], what must you do?",
              "choices": [
                "Split the integral at c and use limits on both sides",
                "Ignore it if it is in the middle",
                "Replace c with 0",
                "Differentiate instead"
              ],
              "answer_index": 0,
              "explanation": "That is the definition of handling an interior improper integral."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Domain check → split → limits → evaluate and test convergence.",
        "steps": [
          {
            "title": "Check the domain (find where the integrand is undefined)",
            "instruction": "Check Domain: Plug in bounds to denominator. If 0, it is Improper.",
            "why": "You must locate singularities before you can write the correct improper setup.",
            "how_to": [
              "Look for zeros of denominators and invalid inputs for roots/logs.",
              "Test endpoints and solve for interior points where the denominator is 0."
            ],
            "common_errors": [
              "Only checking endpoints and missing an interior singularity",
              "Assuming cancellation without justification"
            ],
            "checkpoint": {
              "question": "Why is domain checking required?",
              "answer": "Because a single discontinuity turns a finite-bound integral into an improper one.",
              "explanation": "Improper integrals are about discontinuities."
            }
          },
          {
            "title": "Split at the singularity",
            "instruction": "Split the integral at the singularity c.",
            "why": "An interior discontinuity requires two separate integrals, each with its own limit.",
            "how_to": [
              "If c is inside (a,b), write \\int_a^b = \\int_a^c + \\int_c^b.",
              "Each piece is evaluated with a one-sided limit."
            ],
            "common_errors": [
              "Forgetting one side of the split",
              "Using a two-sided limit (incorrect for integrals)"
            ],
            "checkpoint": {
              "question": "How do you split ∫_a^b f(x) dx at x=c?",
              "answer": "\\int_a^c f(x)\\,dx+\\int_c^b f(x)\\,dx",
              "explanation": "Then each piece gets its own one-sided limit."
            }
          },
          {
            "title": "Replace the singular bound with a limit and evaluate",
            "instruction": "Replace singularity with a limit variable (t -> c) and integrate.",
            "why": "Improper integrals are defined by limits. Convergence depends on whether the limit exists (finite).",
            "how_to": [
              "For \\int_a^c: use \\lim_{t\\to c^-}\\int_a^t f(x)\\,dx.",
              "For \\int_c^b: use \\lim_{t\\to c^+}\\int_t^b f(x)\\,dx.",
              "Compute antiderivatives normally, then take the limits."
            ],
            "common_errors": [
              "Plugging in x=c directly",
              "Assuming convergence without checking the limit"
            ],
            "checkpoint": {
              "question": "What does it mean if one of the limits is infinite?",
              "answer": "The improper integral diverges.",
              "explanation": "Both one-sided limits must exist and be finite for convergence."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice spotting hidden singularities and handling limits correctly.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "stealth_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Determine convergence and evaluate if it converges.",
            "prompt_latex": "\\int_0^1 \\frac{1}{\\sqrt{x}}\\,dx",
            "solution": {
              "steps": [
                "The integrand is undefined at x=0, so the integral is improper.",
                "Rewrite as a limit: \\lim_{t\\to 0^+}\\int_t^1 x^{-1/2}\\,dx.",
                "Antiderivative: \\int x^{-1/2}dx = 2x^{1/2}.",
                "Evaluate: \\lim_{t\\to 0^+}\\left(2\\sqrt{1}-2\\sqrt{t}\\right)=2."
              ],
              "final_answer_latex": "2",
              "verification": "Check: the limit exists (finite), so it converges."
            }
          },
          {
            "id": "stealth_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Determine convergence.",
            "prompt_latex": "\\int_0^1 \\frac{1}{x}\\,dx",
            "solution": {
              "steps": [
                "Improper at x=0.",
                "Limit form: \\lim_{t\\to 0^+}\\int_t^1 \\frac{1}{x}\\,dx = \\lim_{t\\to 0^+}[\\ln x]_t^1.",
                "= \\lim_{t\\to 0^+}(0-\\ln t)=\\infty.",
                "Therefore the integral diverges."
              ],
              "final_answer_latex": "\\text{Diverges}",
              "verification": "The log term blows up as t→0+."
            }
          },
          {
            "id": "stealth_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Determine convergence and evaluate.",
            "prompt_latex": "\\int_0^2 \\frac{1}{(x-1)^{1/2}}\\,dx",
            "solution": {
              "steps": [
                "Singularity at x=1 inside the interval, so split: ∫_0^1 + ∫_1^2.",
                "\\int_0^1 \\frac{1}{(x-1)^{1/2}}dx is not real-valued because (x-1)<0 on (0,1).",
                "Conclusion: as a real improper integral on [0,2], this integral is not defined (the integrand is not real on part of the interval)."
              ],
              "final_answer_latex": "\\text{Not defined as a real integral on }[0,2]\\text{ (integrand not real on }(0,1)\\text{).}",
              "verification": "Domain check: (x-1) must be ≥0 for a real square root, which fails for x<1."
            }
          },
          {
            "id": "stealth_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Determine for which p the integral converges (real-valued), and explain.",
            "prompt_latex": "\\int_0^2 \\frac{1}{(x-1)^p}\\,dx\\quad (p>0)",
            "solution": {
              "steps": [
                "The singularity is at x=1 (interior). Split: ∫_0^1 + ∫_1^2.",
                "Near x=1, the integrand behaves like 1/|x-1|^p.",
                "A standard result: ∫ 1/|x-c|^p converges near x=c iff p<1.",
                "So this integral converges (as an improper integral) exactly when 0<p<1.",
                "If p≥1, at least one one-sided limit diverges to infinity."
              ],
              "final_answer_latex": "\\text{Converges iff }0<p<1",
              "verification": "Key check: p<1 gives an integrable singularity; p≥1 gives a non-integrable blow-up."
            }
          },
          {
            "id": "stealth_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Explain why this integral is improper and what happens when you evaluate the limits.",
            "prompt_latex": "\\int_{-1}^{1} \\frac{1}{x}\\,dx",
            "solution": {
              "steps": [
                "There is a singularity at x=0 inside the interval, so you must split: ∫_{-1}^0 + ∫_0^1, each as a one-sided limit.",
                "Left side: \\lim_{t\\to 0^-}\\int_{-1}^{t}\\frac{1}{x}dx=\\lim_{t\\to 0^-}(\\ln|t|-\\ln 1)=-\\infty.",
                "Right side: \\lim_{t\\to 0^+}\\int_{t}^{1}\\frac{1}{x}dx=\\lim_{t\\to 0^+}(0-\\ln t)=+\\infty.",
                "Since the one-sided integrals diverge, the improper integral diverges."
              ],
              "final_answer_latex": "\\text{Diverges (one-sided limits are infinite).}",
              "verification": "Correct method check: you must split and use one-sided limits, not a single symmetric limit."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Stealth Improper Integral Mastered",
          "pattern_id": "pattern_improper_stealth"
        },
        "what_mastery_means": [
          "You always domain-check before integrating.",
          "You split correctly at interior singularities and use one-sided limits.",
          "You can decide convergence by analyzing the blow-up power."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_trig_reduction",
    "name": "The 'Reduction' Trig Integral",
    "description": "Integrals of high powers of tangent or secant requiring identity manipulation.",
    "canonical_form_latex": "\\int \\tan^4(x) \\, dx",
    "identification_signal": "Even power of tangent (tan^4) or odd tangent with secant.",
    "frequency": "Medium",
    "strategy": {
      "step_1": "Peel off a \\tan^2(x) factor.",
      "step_2": "Convert it using identity: \\tan^2(x) = \\sec^2(x) - 1.",
      "step_3": "Distribute and integrate. The \\sec^2 part is easy (u-sub). The remaining \\tan^2 part repeats the process."
    },
    "exam_references": [
      "Winter 2016 Midterm 1, Q1",
      "Winter 2025 Midterm, Q2"
    ],
    "related_techniques": [
      "trig_identity",
      "power_reduction",
      "u_substitution"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize integrals of tan/sec powers that require reduction via tan^2=sec^2-1.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "High even powers of tan(x) (e.g., tan^4, tan^6)."
            },
            "back": {
              "title": "Use tan^2 = sec^2 - 1",
              "explanation": "Peel off tan^2 and rewrite it using sec^2-1 so you can integrate via u=tan x."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\tan^2(x)=\\sec^2(x)-1"
            },
            "back": {
              "title": "Key identity",
              "explanation": "This identity is the engine of the reduction method."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int \\tan^{2n}(x)\\,dx"
            },
            "back": {
              "title": "Canonical family",
              "explanation": "Rewrite in sec^2 and use u=tan x for the sec^2 dx pieces."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Integral is sin^m(x)cos^n(x)."
            },
            "back": {
              "title": "Different trig power pattern",
              "explanation": "Those are handled by parity rules and Pythagorean identities, not tan reduction."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Integral is just tan(x)."
            },
            "back": {
              "title": "Too simple",
              "explanation": "Use ln|sec x| directly; no reduction needed."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int \\tan^4(x)\\,dx",
              "is_match": true,
              "key_cue": "Even tan power.",
              "explanation": "Even power of tan. Use tan^2=sec^2-1 and reduce."
            },
            {
              "prompt_latex": "\\int \\tan^3(x)\\sec^2(x)\\,dx",
              "is_match": true,
              "key_cue": "u-sub with tan.",
              "explanation": "Odd tan with a sec^2 factor suggests u=tan x directly."
            },
            {
              "prompt_latex": "\\int \\sin^4(x)\\,dx",
              "is_match": false,
              "key_cue": "Not tan/sec structure.",
              "explanation": "This is a sin power integral; use half-angle identities."
            },
            {
              "prompt_latex": "\\int \\tan(x)\\,dx",
              "is_match": false,
              "key_cue": "No high power.",
              "explanation": "Too simple; use -ln|cos x| or ln|sec x|, not a reduction loop."
            },
            {
              "prompt_latex": "\\int \\tan^6(x)\\,dx",
              "is_match": true,
              "key_cue": "Even tan power.",
              "explanation": "High even power of tan; rewrite (sec^2-1)^3 and integrate."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "What identity drives the tan reduction method?",
              "choices": [
                "\\tan^2(x)=\\sec^2(x)-1",
                "\\sin^2(x)+\\cos^2(x)=2",
                "\\sec^2(x)=\\sin^2(x)",
                "\\tan(x)=\\sin(x)+\\cos(x)"
              ],
              "answer_index": 0,
              "explanation": "Replacing tan^2 with sec^2-1 creates integrals with sec^2 dx, which is perfect for u=tan x."
            },
            {
              "question": "Why is sec^2(x) useful here?",
              "choices": [
                "Because d/dx[tan(x)] = sec^2(x), enabling u-substitution",
                "Because it always equals 1",
                "Because it cancels all trig functions",
                "Because it makes the integral improper"
              ],
              "answer_index": 0,
              "explanation": "If you can create a sec^2(x)dx factor, u=tan(x) becomes automatic."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Peel tan^2 → use identity → create sec^2 dx → u=tan substitution.",
        "steps": [
          {
            "title": "Peel off a tan^2 factor",
            "instruction": "Peel off a \\tan^2(x) factor.",
            "why": "Separating one tan^2 lets you apply the identity and create a sec^2 factor for substitution.",
            "how_to": [
              "Example: \\tan^4 x = \\tan^2 x \\cdot \\tan^2 x.",
              "Keep one tan^2 aside and convert the other using tan^2=sec^2-1."
            ],
            "common_errors": [
              "Peeling off the wrong power (losing track of exponents)",
              "Converting tan^2 incorrectly"
            ],
            "checkpoint": {
              "question": "What is the main goal of peeling off tan^2?",
              "answer": "To convert it to sec^2-1 and create a sec^2 dx factor.",
              "explanation": "That sets up a u=tan substitution."
            }
          },
          {
            "title": "Convert tan^2 using tan^2 = sec^2 - 1",
            "instruction": "Convert it using identity: \\tan^2(x) = \\sec^2(x) - 1.",
            "why": "This replacement reduces the power and creates integrals with sec^2(x).",
            "how_to": [
              "Replace \\tan^2(x) with \\sec^2(x)-1.",
              "Distribute and simplify; you will get terms like tan^{k}(x)sec^2(x) and tan^{k}(x)."
            ],
            "common_errors": [
              "Forgetting parentheses when expanding",
              "Dropping the '-1' term"
            ],
            "checkpoint": {
              "question": "What does tan^2 become?",
              "answer": "\\sec^2(x)-1",
              "explanation": "That is the Pythagorean identity in tan/sec form."
            }
          },
          {
            "title": "Distribute and integrate (use u=tan x for sec^2 dx terms)",
            "instruction": "Distribute and integrate. The \\sec^2 part is easy (u-sub). The remaining \\tan^2 part repeats the process.",
            "why": "Every time you see tan^n(x)sec^2(x)dx, u=tan x turns it into a polynomial integral.",
            "how_to": [
              "When you have \\int \\tan^n(x)\\sec^2(x)\\,dx, let u=\\tan(x), du=\\sec^2(x)\\,dx.",
              "Integrate the resulting polynomial in u, then substitute back.",
              "For remaining tan^n terms, repeat the reduction as needed."
            ],
            "common_errors": [
              "Not using u=tan x when sec^2 dx is present",
              "Integrating tan^n directly without reduction"
            ],
            "checkpoint": {
              "question": "What substitution matches sec^2(x)dx?",
              "answer": "u=\\tan(x)",
              "explanation": "Because du = sec^2(x) dx."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice reduction and u-sub until it becomes routine.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "tanred_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\tan^4(x)\\,dx",
            "solution": {
              "steps": [
                "\\tan^4 x = (\\tan^2 x)^2 = (\\sec^2 x - 1)^2.",
                "Expand: (\\sec^2 x - 1)^2 = \\sec^4 x - 2\\sec^2 x + 1.",
                "Integrate term-by-term: \\int \\sec^4 x\\,dx - 2\\int \\sec^2 x\\,dx + \\int 1\\,dx.",
                "For \\int \\sec^4 x dx: write \\sec^4 x = (1+\\tan^2 x)\\sec^2 x. Let u=\\tan x, du=\\sec^2 x dx.",
                "\\int (1+u^2)\\,du = u + \\frac{u^3}{3} = \\tan x + \\frac{\\tan^3 x}{3}.",
                "\\int \\sec^2 x dx = \\tan x. So final: x + \\frac{\\tan^3 x}{3} - \\tan x + C."
              ],
              "final_answer_latex": "x+\\frac{\\tan^3 x}{3}-\\tan x + C",
              "verification": "Differentiate and simplify; you should get tan^4 x."
            }
          },
          {
            "id": "tanred_02",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\tan^6(x)\\,dx",
            "solution": {
              "steps": [
                "\\tan^6 x = (\\sec^2 x - 1)^3 = \\sec^6 x - 3\\sec^4 x + 3\\sec^2 x - 1.",
                "Integrate each term.",
                "\\int \\sec^6 x dx = \\int (1+\\tan^2 x)^2 \\sec^2 x dx. Let u=\\tan x.",
                "Then \\int (1+2u^2+u^4)du = u + \\frac{2u^3}{3} + \\frac{u^5}{5}.",
                "\\int \\sec^4 x dx = \\tan x + \\frac{\\tan^3 x}{3} (from the previous idea).",
                "\\int \\sec^2 x dx = \\tan x, \\int 1 dx = x.",
                "Combine: (\\tan x + \\frac{2}{3}\\tan^3 x + \\frac{1}{5}\\tan^5 x) - 3(\\tan x + \\frac{1}{3}\\tan^3 x) + 3\\tan x - x + C.",
                "Simplify: \\frac{1}{5}\\tan^5 x - \\frac{1}{3}\\tan^3 x + \\tan x - x + C."
              ],
              "final_answer_latex": "\\frac{\\tan^5 x}{5}-\\frac{\\tan^3 x}{3}+\\tan x - x + C",
              "verification": "Differentiate to confirm the integrand tan^6 x."
            }
          },
          {
            "id": "tanred_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\tan^3(x)\\sec^2(x)\\,dx",
            "solution": {
              "steps": [
                "Let u=\\tan x. Then du=\\sec^2 x\\,dx.",
                "Integral becomes \\int u^3\\,du = \\frac{u^4}{4}+C.",
                "Substitute back: \\frac{\\tan^4 x}{4}+C."
              ],
              "final_answer_latex": "\\frac{\\tan^4 x}{4}+C",
              "verification": "Differentiate: d/dx[tan^4 x /4] = tan^3 x·sec^2 x."
            }
          },
          {
            "id": "tanred_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\tan^4(x)\\sec^2(x)\\,dx",
            "solution": {
              "steps": [
                "Let u=\\tan x, du=\\sec^2 x\\,dx.",
                "Integral becomes \\int u^4 du = \\frac{u^5}{5}+C.",
                "Substitute back: \\frac{\\tan^5 x}{5}+C."
              ],
              "final_answer_latex": "\\frac{\\tan^5 x}{5}+C",
              "verification": "Differentiate to check."
            }
          },
          {
            "id": "tanred_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether the tan-reduction pattern applies.",
            "prompt_latex": "\\int \\sin^4(x)\\,dx",
            "solution": {
              "steps": [
                "This is a sine power integral, not a tan power integral.",
                "Use power-reduction (half-angle) identities for sin^4 instead.",
                "Conclusion: tan-reduction pattern does not apply."
              ],
              "final_answer_latex": "\\text{Pattern does not apply (not a tan/sec power integral).}",
              "verification": "Quick check: the method is triggered by tan and sec powers, especially tan^{even}."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Tangent Reduction Mastered",
          "pattern_id": "pattern_trig_reduction"
        },
        "what_mastery_means": [
          "You can rewrite tan^{even} using (sec^2-1) cleanly.",
          "You recognize when u=tan x is immediate because sec^2 x dx appears.",
          "You can verify answers by differentiation quickly."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_improper_comparison",
    "name": "Comparison Test with Sine Squared",
    "description": "An improper integral testing convergence using the bounds of sine.",
    "canonical_form_latex": "\\int_1^{\\infty} \\frac{\\dots + \\sin^2(x)}{x^p} \\, dx",
    "identification_signal": "Improper integral with sin^2(x) or cos^2(x) added to a polynomial.",
    "frequency": "Medium",
    "strategy": {
      "step_1": "State the bounds: 0 \\le \\sin^2(x) \\le 1.",
      "step_2": "Build inequality: numerator \\le constant + 1.",
      "step_3": "Compare to a p-integral (1/x^p). If p > 1, it converges."
    },
    "exam_references": [
      "Spring 2024 Midterm, Q5",
      "Summer 2025 Midterm, Q5"
    ],
    "related_techniques": [
      "comparison_test",
      "p_integrals",
      "sine_bounds"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize when a bounded trig term can be replaced by constants to run a comparison test.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Improper integral to ∞ with sin^2(x) or cos^2(x) added to a bounded expression."
            },
            "back": {
              "title": "Bounded oscillation",
              "explanation": "Use 0 ≤ sin^2(x) ≤ 1 to compare the integrand to a simpler p-integral."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "0\\le \\sin^2(x)\\le 1"
            },
            "back": {
              "title": "Key inequality",
              "explanation": "This bound lets you squeeze the integrand between two p-integrals."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int_1^{\\infty}\\frac{c+\\sin^2(x)}{x^p}\\,dx"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "Replace the numerator with constants using bounds, then apply the p-test."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "The oscillation is sin(1/x) near 0."
            },
            "back": {
              "title": "Different improper location",
              "explanation": "That requires a near-0 analysis, not a tail comparison at infinity."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "The integral is proper (finite bounds, continuous integrand)."
            },
            "back": {
              "title": "Not needed",
              "explanation": "No comparison test is required if it is proper."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{3+\\sin^2(x)}{x^2}\\,dx",
              "is_match": true,
              "key_cue": "Tail integral with bounded numerator.",
              "explanation": "Bound numerator between 3 and 4; compare to 1/x^2 (convergent)."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{1+\\cos^2(x)}{x}\\,dx",
              "is_match": true,
              "key_cue": "Lower bound causes divergence.",
              "explanation": "Numerator ≥1, so integrand ≥ 1/x; diverges like the harmonic integral."
            },
            {
              "prompt_latex": "\\int_0^{1}\\frac{3+\\sin^2(x)}{x^2}\\,dx",
              "is_match": false,
              "key_cue": "Improper at 0, not ∞.",
              "explanation": "Improper at 0 with 1/x^2 blow-up; different analysis."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\sin^2(x)\\,dx",
              "is_match": false,
              "key_cue": "Missing decay factor.",
              "explanation": "No 1/x^p decay. This does not converge (the area does not shrink)."
            },
            {
              "prompt_latex": "\\int_1^{\\infty}\\frac{\\sin^2(x)}{x^{3/2}}\\,dx",
              "is_match": true,
              "key_cue": "Use upper bound and p-test.",
              "explanation": "0≤sin^2≤1, compare to 1/x^{3/2} which converges."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "Which inequality is most useful for sin^2(x) in comparison tests?",
              "choices": [
                "0\\le \\sin^2(x)\\le 1",
                "\\sin^2(x)\\ge 1",
                "\\sin^2(x)=x^2",
                "\\sin^2(x)\\le 0"
              ],
              "answer_index": 0,
              "explanation": "sin^2 is always between 0 and 1."
            },
            {
              "question": "For ∫_1^∞ (c+\\sin^2 x)/x^p dx with c>0, what determines convergence?",
              "choices": [
                "The value of p via the p-test",
                "The frequency of the sine wave",
                "Whether sin^2 is periodic",
                "Whether c is an integer"
              ],
              "answer_index": 0,
              "explanation": "Because the numerator is bounded above and below by constants, the behavior is controlled by 1/x^p."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Bound trig term → bound integrand → compare to p-integral.",
        "steps": [
          {
            "title": "Write the bounding inequality for the trig term",
            "instruction": "State the bounds: 0 \\le \\sin^2(x) \\le 1.",
            "why": "Bounds convert the complicated numerator into constants you can compare against.",
            "how_to": [
              "Use 0\\le \\sin^2(x)\\le 1 (or 0\\le \\cos^2(x)\\le 1)."
            ],
            "common_errors": [
              "Using -1 ≤ sin ≤ 1 instead of bounds on sin^2",
              "Forgetting that sin^2 is nonnegative"
            ],
            "checkpoint": {
              "question": "What is the tight basic bound for sin^2(x)?",
              "answer": "0\\le \\sin^2(x)\\le 1",
              "explanation": "Squaring makes it nonnegative and at most 1."
            }
          },
          {
            "title": "Build an inequality for the whole integrand",
            "instruction": "Build inequality: numerator \\le constant + 1.",
            "why": "Once the numerator is bounded by constants, you can compare to a p-integral.",
            "how_to": [
              "If numerator is c+\\sin^2(x), then c \\le c+\\sin^2(x)\\le c+1.",
              "Divide by x^p (positive for x≥1): \\frac{c}{x^p}\\le \\frac{c+\\sin^2(x)}{x^p}\\le \\frac{c+1}{x^p}."
            ],
            "common_errors": [
              "Bounding incorrectly (e.g., using c-1)",
              "Forgetting x^p>0 on [1,∞)"
            ],
            "checkpoint": {
              "question": "Why can you divide the inequality by x^p?",
              "answer": "Because x^p>0 for x≥1, so inequality direction is preserved.",
              "explanation": "Positivity matters in inequality manipulations."
            }
          },
          {
            "title": "Compare to the p-integral and conclude",
            "instruction": "Compare to a p-integral (1/x^p). If p > 1, it converges.",
            "why": "The p-test decides convergence of ∫_1^∞ 1/x^p dx.",
            "how_to": [
              "\\int_1^{\\infty}\\frac{1}{x^p}dx converges iff p>1.",
              "If the integrand is squeezed between constant multiples of 1/x^p, it has the same convergence behavior."
            ],
            "common_errors": [
              "Mixing up the p-test threshold",
              "Using comparison without a valid inequality"
            ],
            "checkpoint": {
              "question": "When does ∫_1^∞ 1/x^p dx converge?",
              "answer": "p>1",
              "explanation": "That is the standard p-test result."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice convergence decisions using clean inequalities and the p-test.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "comp_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Decide whether it converges.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{3+\\sin^2(x)}{x^2}\\,dx",
            "solution": {
              "steps": [
                "Use 0\\le\\sin^2(x)\\le 1, so 3\\le 3+\\sin^2(x)\\le 4.",
                "Then \\frac{3}{x^2}\\le \\frac{3+\\sin^2(x)}{x^2}\\le \\frac{4}{x^2}.",
                "Since \\int_1^\\infty 1/x^2 dx converges (p=2>1), the given integral converges by comparison."
              ],
              "final_answer_latex": "\\text{Converges}",
              "verification": "Squeeze between constant multiples of 1/x^2."
            }
          },
          {
            "id": "comp_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Decide whether it converges.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{1+\\cos^2(x)}{x}\\,dx",
            "solution": {
              "steps": [
                "0\\le \\cos^2(x)\\le 1, so 1\\le 1+\\cos^2(x)\\le 2.",
                "Then \\frac{1}{x}\\le \\frac{1+\\cos^2(x)}{x}\\le \\frac{2}{x}.",
                "Since \\int_1^\\infty 1/x dx diverges, the given integral diverges by comparison."
              ],
              "final_answer_latex": "\\text{Diverges}",
              "verification": "Lower bound by 1/x is enough to force divergence."
            }
          },
          {
            "id": "comp_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Decide whether it converges.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{5+\\sin^2(x)}{x^{3/2}}\\,dx",
            "solution": {
              "steps": [
                "5\\le 5+\\sin^2(x)\\le 6.",
                "Thus \\frac{5}{x^{3/2}}\\le \\frac{5+\\sin^2(x)}{x^{3/2}}\\le \\frac{6}{x^{3/2}}.",
                "Since p=\\frac{3}{2}>1, \\int_1^\\infty 1/x^{3/2} dx converges, so the given integral converges."
              ],
              "final_answer_latex": "\\text{Converges}",
              "verification": "Compare to 1/x^{3/2} (p>1)."
            }
          },
          {
            "id": "comp_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Find for which p the integral converges.",
            "prompt_latex": "\\int_1^{\\infty}\\frac{x^2+\\sin^2(x)}{x^p}\\,dx",
            "solution": {
              "steps": [
                "Note that 0\\le \\sin^2(x)\\le 1, so x^2 \\le x^2+\\sin^2(x)\\le x^2+1.",
                "Divide by x^p: x^{2-p}\\le \\frac{x^2+\\sin^2(x)}{x^p}\\le x^{2-p}+\\frac{1}{x^p}.",
                "The dominant term for large x is x^{2-p}.",
                "\\int_1^\\infty x^{2-p} dx converges iff 2-p < -1, i.e., p>3.",
                "Therefore the integral converges iff p>3."
              ],
              "final_answer_latex": "\\text{Converges iff }p>3",
              "verification": "Check the leading power: (x^2)/x^p = x^{2-p} behaves like a p-test with threshold p>3."
            }
          },
          {
            "id": "comp_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether it converges and explain briefly.",
            "prompt_latex": "\\int_1^{\\infty}\\sin^2(x)\\,dx",
            "solution": {
              "steps": [
                "Since 0\\le \\sin^2(x)\\le 1, the integrand does not go to 0 fast enough to have a finite total area.",
                "In fact, \\sin^2(x) has average value 1/2, so the integral grows roughly like \\int_1^T 1/2\\,dx ~ T/2.",
                "Therefore it diverges."
              ],
              "final_answer_latex": "\\text{Diverges}",
              "verification": "A necessary condition for convergence is that the integrand tends to 0; sin^2(x) does not shrink and the area accumulates without bound."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Improper Comparison with sin^2/cos^2 Mastered",
          "pattern_id": "pattern_improper_comparison"
        },
        "what_mastery_means": [
          "You apply 0≤sin^2,cos^2≤1 instantly.",
          "You build correct inequalities for the entire integrand.",
          "You apply the p-test and handle polynomial terms cleanly."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_trig_sub_complete_square",
    "name": "Completing the Square Trig Sub",
    "description": "Trig substitution required on a quadratic that is not a standard difference of squares.",
    "canonical_form_latex": "\\int \\frac{1}{\\sqrt{Ax^2+Bx+C}} \\, dx",
    "identification_signal": "Radical contains a quadratic with a middle 'x' term (e.g., 4x^2 + 4x + 5).",
    "frequency": "Low (but tricky)",
    "strategy": {
      "step_1": "Complete the square inside the radical to get \\sqrt{(ax+b)^2 + k}.",
      "step_2": "Perform substitution u = ax+b.",
      "step_3": "Identify standard Trig Sub form (e.g., \\sqrt{u^2+a^2} -> tan sub)."
    },
    "exam_references": [
      "Winter 2016 Midterm 1, Q2"
    ],
    "related_techniques": [
      "completing_the_square",
      "trig_substitution",
      "u_substitution"
    ],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize when completing the square is required before a trig-sub/standard radical integral method applies.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Square root contains a quadratic with a middle term (Bx)."
            },
            "back": {
              "title": "Complete the square first",
              "explanation": "The middle term prevents direct trig substitution until you rewrite Ax^2+Bx+C as A(x+h)^2+k."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "Ax^2+Bx+C = A\\left(x+\\frac{B}{2A}\\right)^2 + \\left(C-\\frac{B^2}{4A}\\right)"
            },
            "back": {
              "title": "Completing the square formula",
              "explanation": "This rewrite converts the quadratic into a standard u^2±a^2 form."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int \\frac{dx}{\\sqrt{(x+h)^2+a^2}}"
            },
            "back": {
              "title": "Standard form after substitution",
              "explanation": "Let x+h=a\\tan\\theta (or use asinh/ln equivalent)."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Inside the root is already a^2 - x^2."
            },
            "back": {
              "title": "Standard trig-sub already",
              "explanation": "No completing the square is needed; use x=a\\sin\theta directly."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "No square root present."
            },
            "back": {
              "title": "Not trig substitution",
              "explanation": "This pattern is specifically for radicals of quadratics."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int \\frac{dx}{\\sqrt{4x^2+4x+5}}",
              "is_match": true,
              "key_cue": "Middle term inside root.",
              "explanation": "Quadratic with middle term inside a square root. Complete the square then substitute."
            },
            {
              "prompt_latex": "\\int \\frac{dx}{\\sqrt{9-x^2}}",
              "is_match": false,
              "key_cue": "No middle term.",
              "explanation": "Already standard a^2-x^2 form; no completing square required."
            },
            {
              "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2+6x+10}}",
              "is_match": true,
              "key_cue": "Middle term present.",
              "explanation": "Complete square: (x+3)^2+1. Then use standard ∫ du/√(u^2+1)."
            },
            {
              "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2+1}}",
              "is_match": false,
              "key_cue": "No middle term.",
              "explanation": "Already standard u^2+1 (no completing square). This is a simpler case."
            },
            {
              "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2-4x+4}}",
              "is_match": true,
              "key_cue": "Perfect square after completing square.",
              "explanation": "Complete square: (x-2)^2. Be careful: sqrt((x-2)^2)=|x-2|, which changes the behavior."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "Why do we complete the square first?",
              "choices": [
                "To turn Ax^2+Bx+C into a shifted square plus/minus a constant, matching a standard radical form",
                "To remove dx",
                "To avoid constants of integration",
                "To make every integral equal arcsin"
              ],
              "answer_index": 0,
              "explanation": "Completing the square is what converts a messy quadratic into a standard substitution-friendly expression."
            },
            {
              "question": "After completing the square and substituting u=ax+b, what kind of standard integrals can appear?",
              "choices": [
                "\\int \\frac{du}{\\sqrt{u^2+a^2}} or \\int \\frac{du}{\\sqrt{a^2-u^2}}",
                "\\int u^u\\,du",
                "\\int \\sec u\\,du only",
                "\\int \\frac{1}{u}\\,du always"
              ],
              "answer_index": 0,
              "explanation": "Depending on the sign, you get u^2+a^2 or a^2-u^2."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Complete square → substitute to remove shift → match standard form → integrate.",
        "steps": [
          {
            "title": "Complete the square inside the radical",
            "instruction": "Complete the square inside the radical to get \\sqrt{(ax+b)^2 + k}.",
            "why": "Completing the square rewrites the quadratic into a form that matches standard trig substitution patterns.",
            "how_to": [
              "Rewrite Ax^2+Bx+C as A\\left(x+\\frac{B}{2A}\\right)^2 + \\left(C-\\frac{B^2}{4A}\\right).",
              "Factor A if needed to isolate a clean square."
            ],
            "common_errors": [
              "Incorrectly halving B",
              "Forgetting to add/subtract the same quantity when completing the square"
            ],
            "checkpoint": {
              "question": "What shift is used when completing the square for Ax^2+Bx+C?",
              "answer": "x+\\frac{B}{2A}",
              "explanation": "That is the center of the square term."
            }
          },
          {
            "title": "Substitute to remove the shift",
            "instruction": "Perform substitution u = ax+b.",
            "why": "The substitution u=ax+b converts the expression into a standard root in u.",
            "how_to": [
              "Let u=ax+b (typically the inner linear expression after completing the square).",
              "Convert dx to du: dx=du/a.",
              "Rewrite the integral fully in terms of u."
            ],
            "common_errors": [
              "Substituting u but forgetting dx",
              "Leaving x terms after substitution"
            ],
            "checkpoint": {
              "question": "After u=ax+b, what must you do to dx?",
              "answer": "Replace dx with du/a.",
              "explanation": "That is required to complete the substitution."
            }
          },
          {
            "title": "Match a standard form and integrate",
            "instruction": "Identify standard Trig Sub form (e.g., \\sqrt{u^2+a^2} -> tan sub).",
            "why": "Once in u, the integral matches known forms like ∫du/√(u^2+a^2) (log/asinh) or ∫du/√(a^2-u^2) (arcsin).",
            "how_to": [
              "If you have \\sqrt{u^2+a^2}, you can use u=a\\tan\\theta or use the known result: \\int \\frac{du}{\\sqrt{u^2+a^2}}=\\ln|u+\\sqrt{u^2+a^2}|+C.",
              "If you have \\sqrt{a^2-u^2}, use u=a\\sin\\theta and arcsin."
            ],
            "common_errors": [
              "Choosing the wrong trig substitution for the sign",
              "Dropping absolute values in ln expressions"
            ],
            "checkpoint": {
              "question": "What is ∫ du/√(u^2+a^2)?",
              "answer": "\\ln|u+\\sqrt{u^2+a^2}|+C",
              "explanation": "That is the standard antiderivative (equivalent to asinh(u/a))."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice completing the square and finishing the integral cleanly.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "cs_trig_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{dx}{\\sqrt{4x^2+4x+5}}",
            "solution": {
              "steps": [
                "Complete the square: 4x^2+4x+5 = 4(x^2+x)+5 = 4\\left((x+\\frac{1}{2})^2-\\frac{1}{4}\\right)+5.",
                "=4(x+\\frac{1}{2})^2-1+5 = 4(x+\\frac{1}{2})^2+4 = 4\\left((x+\\frac{1}{2})^2+1\\right).",
                "So \\sqrt{4x^2+4x+5}=2\\sqrt{(x+\\frac{1}{2})^2+1}.",
                "Integral becomes \\int \\frac{dx}{2\\sqrt{(x+\\frac{1}{2})^2+1}} = \\frac{1}{2}\\int \\frac{dx}{\\sqrt{(x+\\frac{1}{2})^2+1}}.",
                "Let u=x+\\frac{1}{2}, du=dx: \\frac{1}{2}\\int \\frac{du}{\\sqrt{u^2+1}}.",
                "Use \\int \\frac{du}{\\sqrt{u^2+1}}=\\ln|u+\\sqrt{u^2+1}|+C.",
                "Substitute back."
              ],
              "final_answer_latex": "\\frac{1}{2}\\ln\\left|x+\\frac{1}{2}+\\sqrt{\\left(x+\\frac{1}{2}\\right)^2+1}\\right|+C",
              "verification": "Differentiate the final log expression and simplify to confirm the original integrand."
            }
          },
          {
            "id": "cs_trig_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2+6x+10}}",
            "solution": {
              "steps": [
                "Complete the square: x^2+6x+10=(x+3)^2+1.",
                "Let u=x+3, du=dx. Integral becomes \\int \\frac{du}{\\sqrt{u^2+1}}.",
                "Antiderivative: \\ln|u+\\sqrt{u^2+1}|+C.",
                "Substitute back: u=x+3."
              ],
              "final_answer_latex": "\\ln\\left|x+3+\\sqrt{(x+3)^2+1}\\right|+C",
              "verification": "Differentiate to verify."
            }
          },
          {
            "id": "cs_trig_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2-4x+8}}",
            "solution": {
              "steps": [
                "Complete the square: x^2-4x+8=(x-2)^2+4.",
                "Let u=x-2, du=dx: \\int \\frac{du}{\\sqrt{u^2+4}}.",
                "Use \\int \\frac{du}{\\sqrt{u^2+a^2}}=\\ln|u+\\sqrt{u^2+a^2}|+C with a=2.",
                "Result: \\ln|u+\\sqrt{u^2+4}|+C, then substitute back."
              ],
              "final_answer_latex": "\\ln\\left|x-2+\\sqrt{(x-2)^2+4}\\right|+C",
              "verification": "Differentiate and simplify to confirm."
            }
          },
          {
            "id": "cs_trig_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Compute the integral (this becomes an a^2-u^2 form after completing the square).",
            "prompt_latex": "\\int \\frac{dx}{\\sqrt{9+6x-x^2}}",
            "solution": {
              "steps": [
                "Rewrite: 9+6x-x^2 = -(x^2-6x-9).",
                "Complete the square inside: x^2-6x-9=(x-3)^2-18.",
                "So 9+6x-x^2 = -\\left((x-3)^2-18\\right)=18-(x-3)^2.",
                "Integral becomes \\int \\frac{dx}{\\sqrt{18-(x-3)^2}}.",
                "Let u=x-3, du=dx: \\int \\frac{du}{\\sqrt{18-u^2}}.",
                "Use \\int \\frac{du}{\\sqrt{a^2-u^2}}=\\arcsin(u/a)+C with a=\\sqrt{18}=3\\sqrt{2}.",
                "Substitute back."
              ],
              "final_answer_latex": "\\arcsin\\left(\\frac{x-3}{3\\sqrt{2}}\\right)+C",
              "verification": "Differentiate arcsin(u/a): d/dx = 1/√(a^2-u^2)·du/dx."
            }
          },
          {
            "id": "cs_trig_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Compute the integral and explain the absolute value that appears.",
            "prompt_latex": "\\int \\frac{dx}{\\sqrt{x^2-4x+4}}",
            "solution": {
              "steps": [
                "Complete the square: x^2-4x+4=(x-2)^2.",
                "\\sqrt{(x-2)^2}=|x-2|.",
                "So the integral is \\int \\frac{dx}{|x-2|}.",
                "This depends on whether x>2 or x<2:",
                "If x>2, |x-2|=x-2, so integral = \\ln|x-2|+C.",
                "If x<2, |x-2|=-(x-2), so integral = -\\ln|x-2|+C.",
                "A single expression can be written piecewise; the key point is the absolute value."
              ],
              "final_answer_latex": "\\text{Piecewise: }\\ln|x-2|+C\\ (x>2),\\quad -\\ln|x-2|+C\\ (x<2)",
              "verification": "Differentiate the piecewise result on each interval (x>2 and x<2) to confirm."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Complete-the-Square Trig Sub Mastered",
          "pattern_id": "pattern_trig_sub_complete_square"
        },
        "what_mastery_means": [
          "You can complete the square without algebra mistakes.",
          "You choose the correct standard form (u^2+a^2 vs a^2-u^2).",
          "You produce a correct final antiderivative and can verify by differentiation."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_de_separable_grouping",
    "name": "Separable DE via Grouping",
    "description": "A Differential Equation that looks impossible until you factor by grouping.",
    "canonical_form_latex": "\\frac{dy}{dx} = xy^2 + ay^2 + bx + ab = y^2(x+a) + b(x+a)",
    "identification_signal": "Four terms on the RHS involving mixed x and y, usually with squared terms.",
    "frequency": "Medium",
    "strategy": {
      "step_1": "Group the y terms and the constant terms.",
      "step_2": "Factor out common terms to reveal a shared binomial factor (e.g., (x+3)).",
      "step_3": "Rewrite as product (y^2+b)(x+a) and separate variables."
    },
    "exam_references": [
      "Winter 2016 Midterm 2, Q5"
    ],
    "related_techniques": [],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Learn to recognize when factor-by-grouping turns a DE into a separable product.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "Two terms contain y^2 and share the same x-expression after factoring."
            },
            "back": {
              "title": "Look for a common binomial in x",
              "explanation": "If both the y^2-terms and the non-y terms can produce the same (x+a), you can factor by grouping."
            }
          },
          {
            "front": {
              "type": "cue",
              "text": "Exactly four RHS terms that can be grouped into (y^2 terms) + (non-y terms)."
            },
            "back": {
              "title": "Four-term structure",
              "explanation": "This pattern is usually a 4-term RHS that becomes (x+a)(y^2+b)."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "xy^2 + ay^2 + bx + ab"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "Group as y^2(x+a) + b(x+a)."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "RHS has four terms, but the non-y pair does NOT share the same (x+a)."
            },
            "back": {
              "title": "Near miss",
              "explanation": "If the x-factor does not match in both groups, forcing the factorization will fail."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "RHS contains y (not y^2) in some terms."
            },
            "back": {
              "title": "Different pattern",
              "explanation": "If the dependence on y is not consistent (y^2 vs y), the grouping-to-separable trick often doesn’t apply."
            }
          }
        ],
        "spot_it": {
          "instructions": "For each prompt, decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+3y^2+2x+6",
              "is_match": true,
              "key_cue": "Both groups share (x+3).",
              "explanation": "Group: y^2(x+3)+2(x+3)=(x+3)(y^2+2). Then it is separable."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+2y^2+5x+10",
              "is_match": true,
              "key_cue": "Both groups share (x+2).",
              "explanation": "Group: y^2(x+2)+5(x+2)=(x+2)(y^2+5)."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+2y^2+5x+9",
              "is_match": false,
              "key_cue": "Non-y terms don’t match the x-shift.",
              "explanation": "Non-y terms: 5x+9 do not factor as 5(x+2). The shared binomial fails."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+3y+2x+6",
              "is_match": false,
              "key_cue": "Mismatch in y structure.",
              "explanation": "The y-dependence is mixed (y^2 vs y). Grouping will not create (y^2+b)."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=x(y^2+2)+3(y^2+2)",
              "is_match": true,
              "key_cue": "Already in product form.",
              "explanation": "Already factored: (x+3)(y^2+2)."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=(x+1)(y^2-4)",
              "is_match": true,
              "key_cue": "Product of x-only and y-only factors.",
              "explanation": "It is already separable after expanding or directly separating."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+ay^2+bx+ab",
              "is_match": true,
              "key_cue": "Exact canonical match.",
              "explanation": "This is the canonical form. It factors to (x+a)(y^2+b)."
            },
            {
              "prompt_latex": "\\frac{dy}{dx}=xy^2+ay^2+bx+a b^2",
              "is_match": false,
              "key_cue": "Constant term breaks grouping.",
              "explanation": "The constant term does not match ab, so the shared factor is not (x+a)."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations are provided after each question.",
          "items": [
            {
              "question": "What is the defining move in this pattern?",
              "choices": [
                "Factor by grouping to reveal a shared binomial in x",
                "Use an integrating factor",
                "Differentiate both sides",
                "Apply trigonometric identities"
              ],
              "answer_index": 0,
              "explanation": "This pattern is about rearranging the RHS into (x+a)(y^2+b) so you can separate variables."
            },
            {
              "question": "After grouping, what form are you trying to reach?",
              "choices": [
                "\\frac{dy}{dx}=(x+a)(y^2+b)",
                "\\frac{dy}{dx}=y+P(x)",
                "y''+P(x)y'=0",
                "\\int u\\,dv=uv-\\int v\\,du"
              ],
              "answer_index": 0,
              "explanation": "Once you have a product of an x-only factor and a y-only factor, separation is immediate."
            },
            {
              "question": "Which quick check tells you grouping will work?",
              "choices": [
                "Both grouped pairs produce the same (x+a) factor",
                "There are four terms",
                "There is a fraction",
                "There is a y'"
              ],
              "answer_index": 0,
              "explanation": "Four terms is common, but the real check is a shared binomial factor in x."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Follow the correct decision sequence to factor, separate, and integrate reliably.",
        "steps": [
          {
            "title": "Group the RHS into two logical pairs",
            "instruction": "Group the y terms and the constant terms.",
            "why": "Grouping lets you factor a common binomial in x from both pairs.",
            "how_to": [
              "Put the terms containing y^2 together.",
              "Put the remaining terms (no y) together.",
              "Do not expand anything yet; you want to see common factors."
            ],
            "common_errors": [
              "Grouping the wrong pairs of terms",
              "Changing signs when regrouping terms"
            ],
            "checkpoint": {
              "question": "Which terms should you group together first?",
              "answer": "The y^2 terms together, and the non-y terms together.",
              "explanation": "That is what makes the shared x-binomial visible."
            }
          },
          {
            "title": "Factor each group to reveal the shared binomial",
            "instruction": "Factor out common terms to reveal a shared binomial factor (e.g., (x+3)).",
            "why": "If both groups contain the same binomial (x+a), you can factor it out and create a product.",
            "how_to": [
              "Factor y^2 from the first group.",
              "Factor the constant b from the second group (or the common numerical factor).",
              "Check whether the remaining binomial is identical in both groups."
            ],
            "common_errors": [
              "Factoring incorrectly (dropping terms)",
              "Missing a negative sign when factoring"
            ],
            "checkpoint": {
              "question": "What exact thing must match after factoring both groups?",
              "answer": "The binomial in x, such as (x+a).",
              "explanation": "If the binomial does not match, the pattern does not apply."
            }
          },
          {
            "title": "Separate variables and integrate",
            "instruction": "Rewrite as product (y^2+b)(x+a) and separate variables.",
            "why": "Once written as (x+a)(y^2+b), you can move all y terms to one side and all x terms to the other.",
            "how_to": [
              "Rewrite as dy/dx = (x+a)(y^2+b).",
              "Divide by (y^2+b): dy/(y^2+b) = (x+a) dx.",
              "Integrate both sides and include a constant of integration.",
              "Optionally solve for y if requested."
            ],
            "common_errors": [
              "Forgetting the constant of integration",
              "Dividing by y^2+b without noting it cannot be zero"
            ],
            "checkpoint": {
              "question": "What is the separated form?",
              "answer": "\\frac{dy}{y^2+b}=(x+a)\\,dx",
              "explanation": "That is the standard separation step after factoring."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Practice full solutions until the method is automatic and error-free.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "de_group_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Factor by grouping, separate variables, and solve for y.",
            "prompt_latex": "\\frac{dy}{dx}=xy^2+2y^2+3x+6",
            "solution": {
              "steps": [
                "Group: (xy^2+2y^2) + (3x+6).",
                "Factor each group: y^2(x+2) + 3(x+2).",
                "Factor the shared binomial: (x+2)(y^2+3).",
                "Separate: \\frac{dy}{y^2+3}=(x+2)\\,dx.",
                "Integrate: \\int \\frac{dy}{y^2+3}=\\int (x+2)\\,dx.",
                "Left: \\frac{1}{\\sqrt{3}}\\arctan\\!\\left(\\frac{y}{\\sqrt{3}}\\right). Right: \\frac{x^2}{2}+2x+C.",
                "Final: \\arctan\\!\\left(\\frac{y}{\\sqrt{3}}\\right)=\\sqrt{3}\\left(\\frac{x^2}{2}+2x+C\\right).",
                "Optional solve: y=\\sqrt{3}\\tan\\!\\Big(\\sqrt{3}\\big(\\frac{x^2}{2}+2x+C\\big)\\Big)."
              ],
              "final_answer_latex": "\\arctan\\!\\left(\\frac{y}{\\sqrt{3}}\\right)=\\sqrt{3}\\left(\\frac{x^2}{2}+2x+C\\right)",
              "verification": "Differentiate your implicit solution to confirm it satisfies dy/dx=(x+2)(y^2+3)."
            }
          },
          {
            "id": "de_group_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Factor by grouping and separate variables (you may leave y implicit).",
            "prompt_latex": "\\frac{dy}{dx}=xy^2+5y^2+4x+20",
            "solution": {
              "steps": [
                "Group: (xy^2+5y^2)+(4x+20).",
                "Factor: y^2(x+5)+4(x+5)=(x+5)(y^2+4).",
                "Separate: \\frac{dy}{y^2+4}=(x+5)\\,dx.",
                "Integrate: \\frac{1}{2}\\arctan\\!\\left(\\frac{y}{2}\\right)=\\frac{x^2}{2}+5x+C.",
                "Final (implicit): \\arctan\\!\\left(\\frac{y}{2}\\right)=x^2+10x+C."
              ],
              "final_answer_latex": "\\arctan\\!\\left(\\frac{y}{2}\\right)=x^2+10x+C",
              "verification": "Differentiate implicitly and simplify to recover dy/dx=(x+5)(y^2+4)."
            }
          },
          {
            "id": "de_group_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Solve the separable DE (hint: it factors into (x-3)(y^2+2)).",
            "prompt_latex": "\\frac{dy}{dx}=xy^2-3y^2+2x-6",
            "solution": {
              "steps": [
                "Group: (xy^2-3y^2) + (2x-6).",
                "Factor: y^2(x-3)+2(x-3)=(x-3)(y^2+2).",
                "Separate: \\frac{dy}{y^2+2}=(x-3)\\,dx.",
                "Integrate: \\frac{1}{\\sqrt{2}}\\arctan\\!\\left(\\frac{y}{\\sqrt{2}}\\right)=\\frac{x^2}{2}-3x+C.",
                "Final: \\arctan\\!\\left(\\frac{y}{\\sqrt{2}}\\right)=\\sqrt{2}\\left(\\frac{x^2}{2}-3x+C\\right)."
              ],
              "final_answer_latex": "\\arctan\\!\\left(\\frac{y}{\\sqrt{2}}\\right)=\\sqrt{2}\\left(\\frac{x^2}{2}-3x+C\\right)",
              "verification": "Differentiate the implicit relation; use d/dx[arctan(y/√2)]=(y'/(y^2+2))."
            }
          },
          {
            "id": "de_group_04",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Solve the IVP.",
            "prompt_latex": "\\frac{dy}{dx}=xy^2+4y^2-3x-12,\\quad y(0)=1",
            "solution": {
              "steps": [
                "Group: (xy^2+4y^2)+(-3x-12).",
                "Factor: y^2(x+4)-3(x+4)=(x+4)(y^2-3).",
                "Separate: \\frac{dy}{y^2-3}=(x+4)\\,dx.",
                "Integrate: \\int\\frac{dy}{y^2-3}=\\int (x+4)\\,dx.",
                "Use \\int \\frac{dy}{y^2-a^2}=\\frac{1}{2a}\\ln\\left|\\frac{y-a}{y+a}\\right|.",
                "Here a=\\sqrt{3}: \\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{y-\\sqrt{3}}{y+\\sqrt{3}}\\right|=\\frac{x^2}{2}+4x+C.",
                "Apply y(0)=1 to find C:",
                "\\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{1-\\sqrt{3}}{1+\\sqrt{3}}\\right|=C.",
                "Final (implicit):",
                "\\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{y-\\sqrt{3}}{y+\\sqrt{3}}\\right|=\\frac{x^2}{2}+4x+\\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{1-\\sqrt{3}}{1+\\sqrt{3}}\\right|."
              ],
              "final_answer_latex": "\\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{y-\\sqrt{3}}{y+\\sqrt{3}}\\right|=\\frac{x^2}{2}+4x+\\frac{1}{2\\sqrt{3}}\\ln\\left|\\frac{1-\\sqrt{3}}{1+\\sqrt{3}}\\right|",
              "verification": "Differentiate and simplify to confirm dy/dx=(x+4)(y^2-3)."
            }
          },
          {
            "id": "de_group_05",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Solve in general form (in terms of a and b).",
            "prompt_latex": "\\frac{dy}{dx}=xy^2+ay^2+bx+ab",
            "solution": {
              "steps": [
                "Group: (xy^2+ay^2) + (bx+ab).",
                "Factor each group: y^2(x+a)+b(x+a).",
                "Factor shared binomial: (x+a)(y^2+b).",
                "Separate: \\frac{dy}{y^2+b}=(x+a)\\,dx.",
                "Integrate RHS: \\int (x+a)\\,dx=\\frac{x^2}{2}+ax+C.",
                "Integrate LHS depends on sign of b:",
                "If b>0: \\int \\frac{dy}{y^2+b}=\\frac{1}{\\sqrt{b}}\\arctan\\!\\left(\\frac{y}{\\sqrt{b}}\\right).",
                "If b<0: write b=-a^2 and use \\int \\frac{dy}{y^2-a^2}=\\frac{1}{2a}\\ln\\left|\\frac{y-a}{y+a}\\right|."
              ],
              "final_answer_latex": "\\int \\frac{dy}{y^2+b}=\\frac{x^2}{2}+ax+C",
              "verification": "Check by differentiating the implicit relationship and recovering dy/dx=(x+a)(y^2+b)."
            }
          },
          {
            "id": "de_group_06",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether the grouping-to-separable pattern applies. If not, explain why.",
            "prompt_latex": "\\frac{dy}{dx}=xy^2+2y^2+3x+5",
            "solution": {
              "steps": [
                "Try grouping: (xy^2+2y^2)+(3x+5)=y^2(x+2)+(3x+5).",
                "For the pattern to apply, the second group must factor as 3(x+2)=3x+6.",
                "But 3x+5 is not 3x+6, so there is no shared (x+2).",
                "Conclusion: this is a near miss; do not force the pattern."
              ],
              "final_answer_latex": "\\text{Pattern does not apply (no shared binomial after grouping).}",
              "verification": "A quick check is to factor each group and see whether the same (x+a) appears in both."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Pattern Mastered",
          "pattern_id": "pattern_de_separable_grouping"
        },
        "what_mastery_means": [
          "You can recognize the grouping structure quickly.",
          "You can factor to (x+a)(y^2+b) without sign errors.",
          "You can separate and integrate with the correct antiderivative form."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  },
  {
    "id": "pattern_ibp_half_angle",
    "name": "Half-Angle Integration by Parts",
    "description": "An integral of x multiplied by sin^2 or cos^2, requiring a double-angle identity before IBP.",
    "canonical_form_latex": "\\int x \\sin^2(ax) \\, dx",
    "identification_signal": "Polynomial x times an even power of sine or cosine.",
    "frequency": "Medium",
    "strategy": {
      "step_1": "Apply identity: \\sin^2(ax) = \\frac{1-\\cos(2ax)}{2}.",
      "step_2": "Split into two integrals: \\int x/2 and \\int (x/2)\\cos(2ax).",
      "step_3": "Integrate the first term directly (Power Rule).",
      "step_4": "Use IBP on the second term."
    },
    "exam_references": [
      "Winter 2014 Midterm 1, Q3"
    ],
    "related_techniques": [],
    "workbench": {
      "flow_alignment": {
        "phase_1": {
          "name": "Recognition",
          "pass_threshold": "60% overall (40% spot-it + 60% quiz)",
          "spot_it_gate_to_quiz": ">= 50%"
        },
        "phase_2": {
          "name": "Strategy",
          "pass_threshold": "All checkpoints passed"
        },
        "phase_3": {
          "name": "Practice",
          "pass_threshold": "6 correct answers required"
        },
        "phase_4": {
          "name": "Mastery",
          "pass_threshold": "Automatic after practice"
        }
      },
      "phase_1_recognition": {
        "purpose": "Recognize when a squared trig term should be rewritten before applying Integration by Parts.",
        "gating": {
          "spot_it_min_percent_to_unlock_quiz": 50,
          "spot_it_weight_percent": 40,
          "quiz_weight_percent": 60,
          "pass_min_percent": 60
        },
        "flashcards": [
          {
            "front": {
              "type": "cue",
              "text": "An x (or polynomial) multiplying sin^2(ax) or cos^2(ax)."
            },
            "back": {
              "title": "Product: polynomial × even-power trig",
              "explanation": "The even power signals a half-angle identity before Integration by Parts."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\int x\\sin^2(ax)\\,dx"
            },
            "back": {
              "title": "Canonical structure",
              "explanation": "Rewrite \\sin^2(ax)=\\frac{1-\\cos(2ax)}{2} to split the integral."
            }
          },
          {
            "front": {
              "type": "cue",
              "latex": "\\sin^2(ax)=\\frac{1-\\cos(2ax)}{2}"
            },
            "back": {
              "title": "Key identity",
              "explanation": "This identity turns the integral into a simple polynomial integral plus an IBP-friendly trig product."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Integral is sin(ax) or cos(ax) (no square)."
            },
            "back": {
              "title": "Too simple",
              "explanation": "Without an even power, you usually do a basic substitution, not half-angle then IBP."
            }
          },
          {
            "front": {
              "type": "non_cue",
              "text": "Integral is sin^m(ax)cos^n(ax) with large m,n."
            },
            "back": {
              "title": "Different trig pattern",
              "explanation": "Those are typically handled by trig-power strategies (parity rules), not x·sin^2(ax)."
            }
          }
        ],
        "spot_it": {
          "instructions": "Decide match / not-match. Then read the explanation.",
          "items": [
            {
              "prompt_latex": "\\int x\\sin^2(3x)\\,dx",
              "is_match": true,
              "key_cue": "x·sin^2(ax)",
              "explanation": "Even power trig with a polynomial factor. Use half-angle identity then split; IBP on the cos term."
            },
            {
              "prompt_latex": "\\int x\\cos^2(2x)\\,dx",
              "is_match": true,
              "key_cue": "x·cos^2(ax)",
              "explanation": "Same pattern with cos^2. Use cos^2(ax)=(1+cos(2ax))/2, then IBP on x cos(2ax)."
            },
            {
              "prompt_latex": "\\int x\\sin(3x)\\,dx",
              "is_match": false,
              "key_cue": "Missing even power trig.",
              "explanation": "No square. This is direct IBP without half-angle identity."
            },
            {
              "prompt_latex": "\\int \\sin^2(3x)\\,dx",
              "is_match": false,
              "key_cue": "No polynomial multiplier.",
              "explanation": "No polynomial factor. You can use the identity, but the specific 'half-angle then IBP' pattern is not needed."
            },
            {
              "prompt_latex": "\\int x^2\\sin^2(x)\\,dx",
              "is_match": true,
              "key_cue": "Polynomial × sin^2.",
              "explanation": "Still polynomial × sin^2. Half-angle identity first; IBP will be needed (possibly twice)."
            }
          ]
        },
        "recognition_quiz": {
          "instructions": "Choose the best answer. Explanations appear after each question.",
          "items": [
            {
              "question": "Why do we use a half-angle identity first?",
              "choices": [
                "It removes the square and creates a term like x·cos(2ax) that is ideal for IBP",
                "It always makes trig integrals disappear",
                "It turns every integral into a p-test",
                "It avoids constants of integration"
              ],
              "answer_index": 0,
              "explanation": "Half-angle identities convert sin^2 or cos^2 into a constant term plus a single cosine term."
            },
            {
              "question": "After rewriting sin^2(ax), what do you typically do next?",
              "choices": [
                "Split the integral into two pieces",
                "Differentiate both sides",
                "Multiply everything out into a single fraction",
                "Choose u=x^2 immediately"
              ],
              "answer_index": 0,
              "explanation": "Splitting isolates the easy polynomial integral from the IBP integral."
            }
          ]
        }
      },
      "phase_2_strategy": {
        "purpose": "Follow the correct sequence: identity → split → power rule → IBP.",
        "steps": [
          {
            "title": "Rewrite the squared trig using a half-angle identity",
            "instruction": "Apply identity: \\sin^2(ax) = \\frac{1-\\cos(2ax)}{2}.",
            "why": "This removes the square so the integral becomes a sum of simpler integrals.",
            "how_to": [
              "For sine: \\sin^2(ax)=\\frac{1-\\cos(2ax)}{2}.",
              "For cosine: \\cos^2(ax)=\\frac{1+\\cos(2ax)}{2}."
            ],
            "common_errors": [
              "Using the wrong sign (mixing sine and cosine identities)",
              "Forgetting the factor of 1/2"
            ],
            "checkpoint": {
              "question": "What identity should you use for sin^2(ax)?",
              "answer": "\\sin^2(ax)=\\frac{1-\\cos(2ax)}{2}",
              "explanation": "That is the standard half-angle identity for sine squared."
            }
          },
          {
            "title": "Split into two integrals",
            "instruction": "Split into two integrals: \\int x/2 and \\int (x/2)\\cos(2ax).",
            "why": "Once expanded, one integral is purely polynomial and the other is polynomial × cosine, which is IBP-friendly.",
            "how_to": [
              "Distribute the 1/2 carefully.",
              "Write the result as (1/2)∫x dx ± (1/2)∫x cos(2ax) dx."
            ],
            "common_errors": [
              "Dropping the 1/2 factor on one term",
              "Forgetting the sign on the cosine term"
            ],
            "checkpoint": {
              "question": "Why do we split?",
              "answer": "So we can do the polynomial part directly and use IBP only on the trig-product part.",
              "explanation": "Splitting isolates the different techniques."
            }
          },
          {
            "title": "Integrate the polynomial piece directly",
            "instruction": "Integrate the first term directly (Power Rule).",
            "why": "This part is a standard power-rule integral and should be quick and error-free.",
            "how_to": [
              "(1/2)\\int x\\,dx = \\frac{x^2}{4}.",
              "Keep the constant factor outside while integrating."
            ],
            "common_errors": [
              "Integrating x as ln x",
              "Forgetting the constant factor"
            ],
            "checkpoint": {
              "question": "What is (1/2)∫x dx?",
              "answer": "\\frac{x^2}{4}",
              "explanation": "Use the power rule: ∫x dx = x^2/2, then multiply by 1/2."
            }
          },
          {
            "title": "Use Integration by Parts on the trig-product piece",
            "instruction": "Use IBP on the second term.",
            "why": "IBP is the standard tool for polynomial × trig products.",
            "how_to": [
              "Let u = x so du = dx.",
              "Let dv = \\cos(2ax)\\,dx so v=\\frac{1}{2a}\\sin(2ax).",
              "Then \\int x\\cos(2ax)\\,dx = \\frac{x}{2a}\\sin(2ax) + \\frac{1}{(2a)^2}\\cos(2ax) + C."
            ],
            "common_errors": [
              "Forgetting the minus sign in IBP",
              "Incorrect antiderivative of cos(2ax)"
            ],
            "checkpoint": {
              "question": "If dv=cos(2ax)dx, what is v?",
              "answer": "\\frac{1}{2a}\\sin(2ax)",
              "explanation": "Because ∫cos(kx)dx = (1/k)sin(kx)."
            }
          }
        ]
      },
      "phase_3_practice": {
        "purpose": "Build speed and accuracy on half-angle + IBP integrals.",
        "pass_rule": {
          "correct_required": 6,
          "unlock_progressive": true
        },
        "difficulty_order": [
          "Easy",
          "Medium",
          "Hard",
          "Tricky",
          "Exam-Style"
        ],
        "problem_cards": [
          {
            "id": "ibp_ha_01",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int x\\sin^2(3x)\\,dx",
            "solution": {
              "steps": [
                "Use \\sin^2(3x)=\\frac{1-\\cos(6x)}{2}.",
                "I=\\frac{1}{2}\\int x\\,dx-\\frac{1}{2}\\int x\\cos(6x)\\,dx.",
                "\\frac{1}{2}\\int x\\,dx=\\frac{x^2}{4}.",
                "For J=\\int x\\cos(6x)\\,dx: let u=x, dv=\\cos(6x)\\,dx.",
                "Then v=\\frac{1}{6}\\sin(6x), so J=\\frac{x}{6}\\sin(6x)-\\int \\frac{1}{6}\\sin(6x)\\,dx.",
                "\\int \\sin(6x)\\,dx=-\\frac{1}{6}\\cos(6x), so J=\\frac{x}{6}\\sin(6x)+\\frac{1}{36}\\cos(6x).",
                "I=\\frac{x^2}{4}-\\frac{1}{2}\\left(\\frac{x}{6}\\sin(6x)+\\frac{1}{36}\\cos(6x)\\right)+C."
              ],
              "final_answer_latex": "\\frac{x^2}{4}-\\frac{x}{12}\\sin(6x)-\\frac{1}{72}\\cos(6x)+C",
              "verification": "Differentiate your final answer and simplify to recover x·sin^2(3x)."
            }
          },
          {
            "id": "ibp_ha_02",
            "difficulty": "Easy",
            "source": "generated_study_material",
            "task": "Compute the integral.",
            "prompt_latex": "\\int x\\cos^2(2x)\\,dx",
            "solution": {
              "steps": [
                "Use \\cos^2(2x)=\\frac{1+\\cos(4x)}{2}.",
                "I=\\frac{1}{2}\\int x\\,dx+\\frac{1}{2}\\int x\\cos(4x)\\,dx.",
                "\\frac{1}{2}\\int x\\,dx=\\frac{x^2}{4}.",
                "For J=\\int x\\cos(4x)\\,dx: u=x, dv=\\cos(4x)\\,dx, v=\\frac{1}{4}\\sin(4x).",
                "J=\\frac{x}{4}\\sin(4x)-\\int \\frac{1}{4}\\sin(4x)\\,dx=\\frac{x}{4}\\sin(4x)+\\frac{1}{16}\\cos(4x).",
                "I=\\frac{x^2}{4}+\\frac{1}{2}\\left(\\frac{x}{4}\\sin(4x)+\\frac{1}{16}\\cos(4x)\\right)+C."
              ],
              "final_answer_latex": "\\frac{x^2}{4}+\\frac{x}{8}\\sin(4x)+\\frac{1}{32}\\cos(4x)+C",
              "verification": "Differentiate to check you get x·cos^2(2x)."
            }
          },
          {
            "id": "ibp_ha_03",
            "difficulty": "Medium",
            "source": "generated_study_material",
            "task": "Find a general formula in terms of a.",
            "prompt_latex": "\\int x\\sin^2(ax)\\,dx\\quad (a\\ne 0)",
            "solution": {
              "steps": [
                "\\sin^2(ax)=\\frac{1-\\cos(2ax)}{2}.",
                "I=\\frac{1}{2}\\int x\\,dx-\\frac{1}{2}\\int x\\cos(2ax)\\,dx.",
                "\\frac{1}{2}\\int x\\,dx=\\frac{x^2}{4}.",
                "For J=\\int x\\cos(2ax)\\,dx: u=x, dv=\\cos(2ax)\\,dx, v=\\frac{1}{2a}\\sin(2ax).",
                "J=\\frac{x}{2a}\\sin(2ax)-\\int \\frac{1}{2a}\\sin(2ax)\\,dx.",
                "\\int \\sin(2ax)\\,dx=-\\frac{1}{2a}\\cos(2ax), so J=\\frac{x}{2a}\\sin(2ax)+\\frac{1}{4a^2}\\cos(2ax).",
                "I=\\frac{x^2}{4}-\\frac{1}{2}\\left(\\frac{x}{2a}\\sin(2ax)+\\frac{1}{4a^2}\\cos(2ax)\\right)+C."
              ],
              "final_answer_latex": "\\frac{x^2}{4}-\\frac{x}{4a}\\sin(2ax)-\\frac{1}{8a^2}\\cos(2ax)+C",
              "verification": "Differentiate and use trig identities to confirm."
            }
          },
          {
            "id": "ibp_ha_04",
            "difficulty": "Hard",
            "source": "generated_study_material",
            "task": "Compute the integral (you will need half-angle plus IBP twice).",
            "prompt_latex": "\\int x^2\\sin^2(x)\\,dx",
            "solution": {
              "steps": [
                "\\sin^2(x)=\\frac{1-\\cos(2x)}{2}. So I=\\frac{1}{2}\\int x^2\\,dx-\\frac{1}{2}\\int x^2\\cos(2x)\\,dx.",
                "\\frac{1}{2}\\int x^2 dx=\\frac{x^3}{6}.",
                "For J=∫ x^2 cos(2x) dx, use IBP with u=x^2, dv=cos(2x)dx.",
                "Then du=2x dx and v=\\frac{1}{2}\\sin(2x). So J=\\frac{x^2}{2}\\sin(2x)-\\int x\\sin(2x)\\,dx.",
                "For K=∫ x sin(2x) dx, use IBP again: u=x, dv=sin(2x)dx.",
                "Then v=-\\frac{1}{2}\\cos(2x), so K=-\\frac{x}{2}\\cos(2x)+\\frac{1}{2}\\int \\cos(2x)\\,dx.",
                "\\int \\cos(2x)dx=\\frac{1}{2}\\sin(2x). So K=-\\frac{x}{2}\\cos(2x)+\\frac{1}{4}\\sin(2x).",
                "Thus J=\\frac{x^2}{2}\\sin(2x)-K=\\frac{x^2}{2}\\sin(2x)+\\frac{x}{2}\\cos(2x)-\\frac{1}{4}\\sin(2x).",
                "I=\\frac{x^3}{6}-\\frac{1}{2}J+C."
              ],
              "final_answer_latex": "\\frac{x^3}{6}-\\frac{x^2}{4}\\sin(2x)-\\frac{x}{4}\\cos(2x)+\\frac{1}{8}\\sin(2x)+C",
              "verification": "Differentiate to confirm the integrand x^2 sin^2(x)."
            }
          },
          {
            "id": "ibp_ha_05",
            "difficulty": "Tricky",
            "source": "generated_study_material",
            "task": "Decide whether the half-angle-then-IBP pattern applies.",
            "prompt_latex": "\\int x\\sin(2x)\\,dx",
            "solution": {
              "steps": [
                "There is no squared trig term, so the half-angle identity is unnecessary.",
                "This is a standard polynomial × trig IBP problem: choose u=x, dv=sin(2x)dx.",
                "Conclusion: pattern does not apply; use regular IBP instead."
              ],
              "final_answer_latex": "\\text{Pattern does not apply (no }\\sin^2\\text{ or }\\cos^2\\text{ term).}",
              "verification": "Check the integrand: half-angle identities are triggered by sin^2 or cos^2."
            }
          }
        ]
      },
      "phase_4_mastery": {
        "unlock": "Automatically awarded after the Practice pass rule is met.",
        "mastery_stamp": {
          "title": "Half-Angle + IBP Mastered",
          "pattern_id": "pattern_ibp_half_angle"
        },
        "what_mastery_means": [
          "You rewrite sin^2/cos^2 correctly every time.",
          "You split the integral cleanly and keep constants/factors consistent.",
          "You execute IBP on x·cos(2ax) without sign or constant mistakes."
        ],
        "stats_shown_to_student": [
          "recognition_score_percent",
          "strategy_checkpoint_pass_rate",
          "practice_correct_count",
          "time_spent_seconds"
        ]
      },
      "generated_content_notice": "Practice problems and solutions in the workbench are generated study material designed to match the pattern. They are not claimed to be past exam questions."
    },
    "variant_drills": []
  }
];
