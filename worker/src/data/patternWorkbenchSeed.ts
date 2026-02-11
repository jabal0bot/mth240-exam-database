// Auto-generated seed for pattern workbench unified catalog
export const PATTERN_WORKBENCH_SEED = [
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_de_hidden_linear",
      "duah_source": {
        "lecture": "Lecture 09",
        "section": "First-Order Linear Differential Equations",
        "notes": "Put in standard linear form y' + P(x)y = Q(x), then integrating factor."
      },
      "exam_cues": [
        "y' has a coefficient not equal to 1",
        "Equation is not in standard linear form"
      ],
      "decision_steps": [
        {
          "id": "standard_form",
          "prompt": "What must be done before integrating factor?",
          "examCue": "Leading coefficient multiplies y'.",
          "duahAnchor": "L9 Step 1: write equation in standard first-order linear form.",
          "options": [
            {
              "id": "a",
              "text": "Divide through by coefficient of y' to get y' + P(x)y = Q(x)",
              "isCorrect": true,
              "whyCorrect": "Integrating factor formula assumes standard form.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Separate variables immediately",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not all linear equations are separable in original form."
            },
            {
              "id": "c",
              "text": "Differentiate both sides",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This increases order and is not the taught path."
            }
          ]
        },
        {
          "id": "integrating_factor",
          "prompt": "How is the integrating factor defined?",
          "examCue": "You have identified P(x).",
          "duahAnchor": "L9: I(x) = e^(integral P(x) dx).",
          "options": [
            {
              "id": "a",
              "text": "I(x) = exp(integral P(x) dx)",
              "isCorrect": true,
              "whyCorrect": "This is the canonical integrating-factor formula.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "I(x) = integral Q(x) dx",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Integrating factor depends on P(x), not Q(x)."
            },
            {
              "id": "c",
              "text": "I(x) = P(x) * Q(x)",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "No such product rule exists for this method."
            }
          ]
        },
        {
          "id": "product_derivative",
          "prompt": "After multiplying by I(x), what structure should appear?",
          "examCue": "Left-hand side combines y and y' terms.",
          "duahAnchor": "L9 product-rule conversion to exact derivative.",
          "options": [
            {
              "id": "a",
              "text": "d/dx[I(x)y] equals transformed right-hand side",
              "isCorrect": true,
              "whyCorrect": "That exact derivative is the point of integrating factor.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "d/dx[y/I(x)]",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is not the standard transformed derivative."
            },
            {
              "id": "c",
              "text": "Second derivative y'' appears",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Method should keep equation first order."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Forgetting to put equation in standard form first",
        "Using Q(x) instead of P(x) in integrating factor",
        "Not recognizing product derivative after multiplying"
      ],
      "fast_checks": [
        "Standard form first",
        "I(x) always built from P(x)"
      ]
    }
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
    "related_techniques": [
      "separable_de",
      "factoring_by_grouping"
    ],
    "source_meta": {
      "from_db_patterns": false,
      "from_db_batch2": true,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "batch2:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_de_separable_grouping",
      "duah_source": {
        "lecture": "Lecture 08",
        "section": "Directly Integrable and Separable Differential Equations",
        "notes": "Look for hidden separability via algebraic grouping and common-factor extraction before solving."
      },
      "exam_cues": [
        "RHS has four mixed terms in x and y",
        "Terms can be grouped to expose a common x-binomial"
      ],
      "decision_steps": [
        {
          "id": "group_terms",
          "prompt": "What first move reveals hidden structure?",
          "examCue": "Equation appears non-separable at first glance.",
          "duahAnchor": "L8 pattern recognition: regroup before deciding method.",
          "options": [
            {
              "id": "a",
              "text": "Group y-dependent terms together and constant/algebraic terms together",
              "isCorrect": true,
              "whyCorrect": "Grouping exposes latent common factors.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Convert to linear DE immediately",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This form is usually solved by revealing separability first."
            },
            {
              "id": "c",
              "text": "Differentiate again to simplify",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Raising order is unnecessary and error-prone."
            }
          ]
        },
        {
          "id": "common_binomial",
          "prompt": "After grouping, what algebraic signal confirms the pattern?",
          "examCue": "Both grouped chunks contain the same x-expression.",
          "duahAnchor": "L8: extract shared binomial to factor product form.",
          "options": [
            {
              "id": "a",
              "text": "A shared factor like (x+a) appears in both grouped parts",
              "isCorrect": true,
              "whyCorrect": "This is the key to rewriting as product of x-part and y-part.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Only y can be factored",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "You need cross-group common structure, not just local factoring."
            },
            {
              "id": "c",
              "text": "No factoring is needed",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Skipping factoring misses the separable form entirely."
            }
          ]
        },
        {
          "id": "separate_integrate",
          "prompt": "Once rewritten as (y^2+b)(x+a), what is the next valid step?",
          "examCue": "Product structure in x and y is explicit.",
          "duahAnchor": "L8 separable DE workflow.",
          "options": [
            {
              "id": "a",
              "text": "Separate variables and integrate both sides",
              "isCorrect": true,
              "whyCorrect": "That is the canonical solution path for separable equations.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Apply integrating factor",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Integrating factor is for linear first-order form, not required here."
            },
            {
              "id": "c",
              "text": "Use power series",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Series methods are not the intended path for this exam pattern."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Misclassifying as non-separable too early",
        "Failing to extract shared binomial factor",
        "Switching methods before algebraic simplification"
      ],
      "fast_checks": [
        "Try grouping before method selection",
        "If product x-part * y-part appears, separate variables"
      ]
    }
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
    "related_techniques": [
      "integration_by_parts",
      "trig_identities",
      "power_reduction"
    ],
    "source_meta": {
      "from_db_patterns": false,
      "from_db_batch2": true,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "batch2:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_ibp_half_angle",
      "duah_source": {
        "lecture": "Lecture 03 + Lecture 01",
        "section": "Trig Identities + Integration by Parts",
        "notes": "For x*sin^2(ax) or x*cos^2(ax), reduce trig power with identity first, then run IBP on the oscillatory term."
      },
      "exam_cues": [
        "x multiplied by an even trig power (sin^2 or cos^2)",
        "Expression becomes split into polynomial and oscillatory pieces after identity"
      ],
      "decision_steps": [
        {
          "id": "identity_first",
          "prompt": "What should happen before IBP when you see x*sin^2(ax)?",
          "examCue": "Even trig power is present.",
          "duahAnchor": "L3 trig reduction precedes calculus machinery.",
          "options": [
            {
              "id": "a",
              "text": "Apply half-angle identity to remove squared trig power",
              "isCorrect": true,
              "whyCorrect": "This creates solvable component integrals and avoids messy IBP setup.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Run IBP directly on x*sin^2(ax)",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Direct IBP on squared trig usually creates avoidable complexity."
            },
            {
              "id": "c",
              "text": "Use trig substitution",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is a trig-identity reduction pattern, not trig-substitution."
            }
          ]
        },
        {
          "id": "split_integrals",
          "prompt": "After identity conversion, what structure should you expect?",
          "examCue": "sin^2(ax) rewritten via double-angle.",
          "duahAnchor": "L3-L1 workflow: decompose first, then choose method per part.",
          "options": [
            {
              "id": "a",
              "text": "A direct polynomial integral plus one oscillatory integral needing IBP",
              "isCorrect": true,
              "whyCorrect": "This is the efficient two-part solve path.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "One single integral solved by one substitution",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "The decomposition intentionally creates two different method tracks."
            },
            {
              "id": "c",
              "text": "A partial fractions decomposition",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not a rational-function pattern."
            }
          ]
        },
        {
          "id": "ibp_setup",
          "prompt": "For the oscillatory part x*cos(2ax), what IBP setup is standard?",
          "examCue": "Linear polynomial times trig function.",
          "duahAnchor": "L1 LIATE: polynomial as u, trig term as dv in this product type.",
          "options": [
            {
              "id": "a",
              "text": "Choose u=x and dv=cos(2ax)dx",
              "isCorrect": true,
              "whyCorrect": "Differentiating x simplifies while trig integrates cleanly.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Choose u=cos(2ax) and dv=x dx",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This increases complexity and is opposite of the preferred setup."
            },
            {
              "id": "c",
              "text": "No IBP needed after split",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "The oscillatory x*trig term still requires IBP."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Skipping half-angle identity",
        "Using IBP before reducing trig power",
        "Choosing unstable u/dv assignment for x*trig products"
      ],
      "fast_checks": [
        "Even trig power -> identity first",
        "For x*trig after split, use u=x"
      ]
    }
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex",
        "db:identification_signal"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_ibp_presub",
      "duah_source": {
        "lecture": "Lecture 01 + Lecture 02",
        "section": "IBP (Vol 2 Sec 3.1)",
        "notes": "Choose u/dv using LIATE, but perform simplification substitutions first when structure demands it."
      },
      "exam_cues": [
        "Transcendental expression contains sqrt(x)",
        "A visible 1/sqrt(x) factor can cancel under substitution"
      ],
      "decision_steps": [
        {
          "id": "pre_sub_detect",
          "prompt": "What is the first move before selecting u and dv?",
          "examCue": "The integrand has sqrt(x) inside exponent or trig and a 1/sqrt(x) factor.",
          "duahAnchor": "L2 strategy: simplify/transform to an easier integral before applying IBP.",
          "options": [
            {
              "id": "a",
              "text": "Set w = sqrt(x) first",
              "isCorrect": true,
              "whyCorrect": "This removes the radical structure and converts to a standard form.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Apply LIATE immediately with u = trig part",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Choosing u/dv before simplifying can make v hard to integrate."
            },
            {
              "id": "c",
              "text": "Expand the exponential as a series",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Series expansion is unnecessary and not the taught method here."
            }
          ]
        },
        {
          "id": "ibp_classify",
          "prompt": "After substitution, what pattern is most likely?",
          "examCue": "You now see e^(aw) times sin(bw) or cos(bw).",
          "duahAnchor": "L2 repeated IBP and cyclic structure handling.",
          "options": [
            {
              "id": "a",
              "text": "Cyclic IBP requiring two rounds then solve for I",
              "isCorrect": true,
              "whyCorrect": "This product typically returns to the original integral after two IBPs.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Direct u-sub only",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "No single substitution completes this integral."
            },
            {
              "id": "c",
              "text": "Partial fractions",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is not a rational-function decomposition case."
            }
          ]
        },
        {
          "id": "finish_step",
          "prompt": "What closes the solution correctly?",
          "examCue": "Original integral reappears after algebra.",
          "duahAnchor": "L2: isolate original integral when cyclic repetition occurs.",
          "options": [
            {
              "id": "a",
              "text": "Collect I terms and isolate I explicitly",
              "isCorrect": true,
              "whyCorrect": "Cyclic IBP requires algebraic isolation of the original integral.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Stop after second IBP",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Stopping early leaves an unsolved occurrence of I."
            },
            {
              "id": "c",
              "text": "Differentiate both sides to check only",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Checking is useful, but not a completion method."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Applying LIATE before simplifying the radical structure",
        "Failing to isolate the original integral in cyclic cases"
      ],
      "fast_checks": [
        "If substitution removes sqrt(x), do it first",
        "If I reappears, solve algebraically for I"
      ]
    }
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex",
        "db:identification_signal"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_improper_comparison",
      "duah_source": {
        "lecture": "Lecture 07 + Lecture 03",
        "section": "Improper Integrals + Trig Bounds",
        "notes": "For improper integrals with bounded trig terms, use 0<=sin^2(x),cos^2(x)<=1 to compare against a p-integral."
      },
      "exam_cues": [
        "Improper integral from 1 to infinity",
        "Numerator includes sin^2(x) or cos^2(x) mixed with algebraic terms"
      ],
      "decision_steps": [
        {
          "id": "bounds_first",
          "prompt": "What inequality should be written first for the trig term?",
          "examCue": "You see sin^2(x) or cos^2(x) in the numerator.",
          "duahAnchor": "L7 convergence via comparison begins with a valid bound.",
          "options": [
            {
              "id": "a",
              "text": "Use 0 <= sin^2(x) <= 1 (or 0 <= cos^2(x) <= 1)",
              "isCorrect": true,
              "whyCorrect": "This creates a clean upper bound usable in comparison.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Use -1 <= sin^2(x) <= 1",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "sin^2(x) is never negative, so this is loose and unnecessary."
            },
            {
              "id": "c",
              "text": "Use sin^2(x) <= x",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is not the standard bounded-trig comparison used in this pattern."
            }
          ]
        },
        {
          "id": "comparison_build",
          "prompt": "After applying bounds, what should the integrand be compared to?",
          "examCue": "Numerator becomes bounded by a constant.",
          "duahAnchor": "L7: reduce to a known benchmark integral whenever possible.",
          "options": [
            {
              "id": "a",
              "text": "A constant multiple of 1/x^p",
              "isCorrect": true,
              "whyCorrect": "p-integrals give immediate convergence/divergence criteria.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "A trig substitution template",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is a convergence test problem, not a trig-sub antiderivative problem."
            },
            {
              "id": "c",
              "text": "Integration by parts directly",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "IBP is not the efficient or expected first method here."
            }
          ]
        },
        {
          "id": "p_test_decision",
          "prompt": "What final rule decides convergence for the comparison target?",
          "examCue": "Your comparison target is 1/x^p on [1, infinity).",
          "duahAnchor": "L7 p-integral criterion.",
          "options": [
            {
              "id": "a",
              "text": "Converges when p > 1, diverges when p <= 1",
              "isCorrect": true,
              "whyCorrect": "This is the standard p-integral result.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Converges for all p > 0",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "p <= 1 diverges on [1, infinity)."
            },
            {
              "id": "c",
              "text": "Need l'Hopital to decide every case",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "The p-integral test is sufficient once comparison is valid."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Skipping the trig bound statement",
        "Comparing with an incorrect benchmark integral",
        "Misremembering the p-integral threshold"
      ],
      "fast_checks": [
        "Write bounded-trig inequality first",
        "Reduce to constant/x^p and apply p>1 rule"
      ]
    }
  },
  {
    "id": "pattern_improper_log_power",
    "name": "The 'Log-Power' Improper Integral",
    "description": "A specific convergence test combining Improper Integrals, IBP, and L'Hopital's Rule.",
    "canonical_form_latex": "\\int_1^{\\infty} \\frac{\\ln(x)}{x^p} \\, dx \\quad \\text{(where } p > 1 \\text{)}",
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex",
        "db:identification_signal"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_improper_log_power",
      "duah_source": {
        "lecture": "Lecture 07 + Lecture 01",
        "section": "Improper Integrals + IBP",
        "notes": "Define as a limit first, then use IBP with LIATE preference for logarithms."
      },
      "exam_cues": [
        "Upper bound is infinity",
        "ln(x) appears with power in denominator"
      ],
      "decision_steps": [
        {
          "id": "limit_setup",
          "prompt": "What is the first required rewrite?",
          "examCue": "Integral has infinite interval.",
          "duahAnchor": "L7 definitions: improper integral over infinite interval must be a limit.",
          "options": [
            {
              "id": "a",
              "text": "Rewrite as lim(t->infinity) integral from 1 to t",
              "isCorrect": true,
              "whyCorrect": "Improper integrals must be evaluated by limit definitions.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Compute antiderivative and plug infinity directly",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Direct substitution at infinity is invalid without a limit."
            },
            {
              "id": "c",
              "text": "Use comparison test immediately",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Comparison may help for convergence, but this pattern is solved directly."
            }
          ]
        },
        {
          "id": "ibp_choice",
          "prompt": "Which IBP choice follows Duah LIATE guidance?",
          "examCue": "Integrand includes ln(x).",
          "duahAnchor": "L1 LIATE places logarithmic functions first for u.",
          "options": [
            {
              "id": "a",
              "text": "u = ln(x), dv = x^(-p) dx",
              "isCorrect": true,
              "whyCorrect": "This differentiates ln(x) to 1/x and simplifies the integral.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "u = x^(-p), dv = ln(x) dx",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Integrating ln(x) as dv creates a harder expression."
            },
            {
              "id": "c",
              "text": "u = 1/x, dv = x^(1-p) dx",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is not the structured IBP setup taught for this form."
            }
          ]
        },
        {
          "id": "limit_finish",
          "prompt": "How do you finish the boundary term with ln(t)/t^(p-1)?",
          "examCue": "You have an indeterminate infinity/infinity-type ratio.",
          "duahAnchor": "L7: use l'Hopital where appropriate on limit terms.",
          "options": [
            {
              "id": "a",
              "text": "Apply l'Hopital to show it tends to 0 for p>1",
              "isCorrect": true,
              "whyCorrect": "This proves the boundary contribution vanishes.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Assume it is 0 without proof",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "The convergence argument requires explicit limit evaluation."
            },
            {
              "id": "c",
              "text": "Use trig substitution",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not relevant to logarithmic improper limits."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Skipping limit definition for improper integral",
        "Wrong LIATE choice for u",
        "Dropping boundary limit justification"
      ],
      "fast_checks": [
        "Always write the limit first",
        "ln(x) should usually be u in IBP"
      ]
    }
  },
  {
    "id": "pattern_improper_stealth",
    "name": "The 'Stealth' Improper Integral",
    "description": "A definite integral with finite bounds where one bound (or a middle point) causes division by zero.",
    "canonical_form_latex": "\\int_a^b \\frac{1}{(x-c)^p} \\, dx \\quad \\text{(where } a \\le c \\le b \\text{)}",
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_improper_stealth",
      "duah_source": {
        "lecture": "Lecture 07",
        "section": "Improper Integrals",
        "notes": "Finite bounds can still be improper if integrand is undefined or infinite at boundary/interior point."
      },
      "exam_cues": [
        "Bounds are finite",
        "Denominator becomes zero at endpoint or interior point"
      ],
      "decision_steps": [
        {
          "id": "domain_check",
          "prompt": "What reveals this is improper despite finite bounds?",
          "examCue": "Function is undefined at c in [a,b].",
          "duahAnchor": "L7: FTC fails when function is not defined / has infinite discontinuity.",
          "options": [
            {
              "id": "a",
              "text": "Check denominator/definition at all critical points in interval",
              "isCorrect": true,
              "whyCorrect": "Improper status comes from discontinuity, not only infinite interval.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Assume finite interval means proper integral",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Finite intervals can still contain infinite discontinuities."
            },
            {
              "id": "c",
              "text": "Only check endpoints",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Interior singularities also make the integral improper."
            }
          ]
        },
        {
          "id": "split_rule",
          "prompt": "What is the required setup when singularity c lies inside [a,b]?",
          "examCue": "c is interior point of discontinuity.",
          "duahAnchor": "L7: split integral into two limits at c.",
          "options": [
            {
              "id": "a",
              "text": "Split into [a,c) and (c,b] and evaluate both limits",
              "isCorrect": true,
              "whyCorrect": "Convergence requires both one-sided improper integrals.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Use one two-sided limit only",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "One-sided behaviors can differ; both must be checked."
            },
            {
              "id": "c",
              "text": "Principal value is enough",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Course method is standard convergence definition, not principal value."
            }
          ]
        },
        {
          "id": "convergence_decision",
          "prompt": "When is the original integral convergent?",
          "examCue": "You computed both one-sided limits.",
          "duahAnchor": "L7 convergence criterion for split improper integrals.",
          "options": [
            {
              "id": "a",
              "text": "Only if both one-sided improper integrals converge",
              "isCorrect": true,
              "whyCorrect": "Both pieces must exist as real finite values.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "If at least one side converges",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Any divergent side makes the full integral divergent."
            },
            {
              "id": "c",
              "text": "If antiderivative exists symbolically",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Symbolic antiderivative does not bypass improper limit criteria."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Treating finite-bound integrals as automatically proper",
        "Not splitting at interior singularities",
        "Declaring convergence from one side only"
      ],
      "fast_checks": [
        "Check domain on whole interval",
        "Split and test each side"
      ]
    }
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
      "partial_fractions_linear",
      "repeated_roots",
      "irreducible_quadratics",
      "partial_fractions"
    ],
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_pfd_form_only",
      "duah_source": {
        "lecture": "Lecture 05 + Lecture 06",
        "section": "Partial Fraction Decomposition",
        "notes": "Set up decomposition template correctly by factor type and multiplicity."
      },
      "exam_cues": [
        "Rational function with factorized denominator",
        "Prompt asks for setup/form only"
      ],
      "decision_steps": [
        {
          "id": "precheck",
          "prompt": "What check comes before decomposition?",
          "examCue": "Numerator and denominator degrees are visible.",
          "duahAnchor": "L5-L6: classify proper vs improper first.",
          "options": [
            {
              "id": "a",
              "text": "Determine if rational function is proper or improper",
              "isCorrect": true,
              "whyCorrect": "Improper forms need division before PFD.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Immediately assign constants to all factors",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This skips a required classification step."
            },
            {
              "id": "c",
              "text": "Integrate denominator first",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "PFD is algebraic decomposition, not direct integration."
            }
          ]
        },
        {
          "id": "factor_templates",
          "prompt": "Which template is correct for repeated linear and irreducible quadratic factors?",
          "examCue": "Denominator contains (x-a)^n and (x^2+bx+c)^m.",
          "duahAnchor": "L5: linear factors use constants; irreducible quadratics use linear numerators.",
          "options": [
            {
              "id": "a",
              "text": "Use A/(x-a)^k sequence and (Bx+C)/(x^2+bx+c)^j sequence",
              "isCorrect": true,
              "whyCorrect": "Matches Duah setup by factor type and multiplicity.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Use only constants over every quadratic factor",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Quadratic irreducible factors require linear numerators."
            },
            {
              "id": "c",
              "text": "Use one term per factor regardless of repetition",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Repeated factors require a full power ladder."
            }
          ]
        },
        {
          "id": "form_only_finish",
          "prompt": "If asked for form only, what is the correct endpoint?",
          "examCue": "Question explicitly says not to solve constants.",
          "duahAnchor": "L5-L6 assessment style: set correct decomposition form.",
          "options": [
            {
              "id": "a",
              "text": "Stop after writing the full decomposition template",
              "isCorrect": true,
              "whyCorrect": "You satisfy the requested output without unnecessary algebra.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Solve all constants anyway",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This wastes time and ignores instruction scope."
            },
            {
              "id": "c",
              "text": "Convert to decimal approximation",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not part of PFD setup tasks."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Not checking proper vs improper first",
        "Wrong numerator type above irreducible quadratics",
        "Omitting repeated-factor ladders"
      ],
      "fast_checks": [
        "Linear factor -> constant numerator",
        "Irreducible quadratic -> linear numerator"
      ]
    }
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
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex",
        "db:identification_signal"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_trig_reduction",
      "duah_source": {
        "lecture": "Lecture 03",
        "section": "Trigonometric Integrals (Vol 2 Sec 3.2)",
        "notes": "Use odd/even power strategies and identity conversions before integration."
      },
      "exam_cues": [
        "Power of tan/sec appears",
        "Need identity conversion before direct integration"
      ],
      "decision_steps": [
        {
          "id": "power_case",
          "prompt": "For tan^4(x), which strategy case applies first?",
          "examCue": "Even power of tangent.",
          "duahAnchor": "L3 even-power strategy: convert using identities.",
          "options": [
            {
              "id": "a",
              "text": "Peel tan^2 and convert tan^2 = sec^2 - 1",
              "isCorrect": true,
              "whyCorrect": "This turns integrand into terms manageable by substitution and repetition.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Apply half-angle to tan directly",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Half-angle is not the primary taught path for pure tan powers."
            },
            {
              "id": "c",
              "text": "Use integration by parts first",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Identity reduction is the intended first step."
            }
          ]
        },
        {
          "id": "sub_choice",
          "prompt": "After conversion, what substitution typically appears?",
          "examCue": "You now have tan terms with sec^2 factor.",
          "duahAnchor": "L3: u-sub with u = tan(x) when sec^2(x)dx appears.",
          "options": [
            {
              "id": "a",
              "text": "u = tan(x)",
              "isCorrect": true,
              "whyCorrect": "du = sec^2(x)dx matches the converted structure.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "u = sec(x)",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "This is possible in other cases but not the direct match here."
            },
            {
              "id": "c",
              "text": "u = x",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "No simplification from identity structure."
            }
          ]
        },
        {
          "id": "repeat_cycle",
          "prompt": "If a lower tan power remains, what do you do?",
          "examCue": "Residual tan^2 pattern still visible.",
          "duahAnchor": "L3 strategy repeats until basic antiderivative forms appear.",
          "options": [
            {
              "id": "a",
              "text": "Repeat identity reduction on remaining tan^2 term",
              "isCorrect": true,
              "whyCorrect": "Reduction is iterative for higher powers.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Stop and leave integral unsimplified",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Incomplete solution under exam standards."
            },
            {
              "id": "c",
              "text": "Switch to partial fractions",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not a rational decomposition problem in x."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Not classifying odd/even trig-power case first",
        "Missing the identity conversion before substitution"
      ],
      "fast_checks": [
        "Even tan powers: convert with tan^2 = sec^2 - 1",
        "Look for sec^2 dx to trigger u = tan(x)"
      ]
    }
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
      "trigonometric_substitution",
      "u_substitution",
      "trig_substitution"
    ],
    "source_meta": {
      "from_db_patterns": true,
      "from_db_batch2": false,
      "from_frontend_legacy": true,
      "duah_mapped": true,
      "conflicts": [
        "db:canonical_form_latex"
      ]
    },
    "tutor": {
      "pattern_id": "pattern_trig_sub_complete_square",
      "duah_source": {
        "lecture": "Lecture 04",
        "section": "Trigonometric Substitution",
        "notes": "When the quadratic is not standard, complete the square first, then map to the correct trig-sub form."
      },
      "exam_cues": [
        "Radical contains Ax^2 + Bx + C with nonzero middle term",
        "Expression is not immediately in x^2 +/- a^2 form"
      ],
      "decision_steps": [
        {
          "id": "square_complete",
          "prompt": "What is the required algebra step before substitution?",
          "examCue": "Middle x-term prevents direct trig-sub identification.",
          "duahAnchor": "L4: complete the square before choosing trig substitution.",
          "options": [
            {
              "id": "a",
              "text": "Complete the square inside the radical",
              "isCorrect": true,
              "whyCorrect": "This reveals the true substitution form.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Start with x = a tan(theta) immediately",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Choosing substitution before form recognition often gives wrong identities."
            },
            {
              "id": "c",
              "text": "Apply integration by parts first",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "IBP does not resolve the radical-form mismatch."
            }
          ]
        },
        {
          "id": "shift_sub",
          "prompt": "After completing the square to (ax+b)^2 + k, what follows?",
          "examCue": "Shifted variable appears naturally.",
          "duahAnchor": "L4 preprocessing: isolate a clean u before trig substitution.",
          "options": [
            {
              "id": "a",
              "text": "Set u = ax + b, then rewrite integral in u",
              "isCorrect": true,
              "whyCorrect": "This normalizes the expression for standard trig-sub cases.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Keep x and substitute trig directly",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Skipping the shift keeps extra algebra clutter and increases mistakes."
            },
            {
              "id": "c",
              "text": "Use partial fractions",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Not a rational decomposition structure."
            }
          ]
        },
        {
          "id": "form_map",
          "prompt": "How do you choose the trig substitution family?",
          "examCue": "You now have sqrt(u^2 + a^2) or sqrt(a^2 - u^2) or sqrt(u^2 - a^2).",
          "duahAnchor": "L4 mapping rules by radical form.",
          "options": [
            {
              "id": "a",
              "text": "Match substitution to radical form (+ uses tan, a^2-u^2 uses sin, u^2-a^2 uses sec)",
              "isCorrect": true,
              "whyCorrect": "Correct mapping keeps the radical simplification exact.",
              "whyWrong": ""
            },
            {
              "id": "b",
              "text": "Always use u = a tan(theta)",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "One substitution does not fit all radical forms."
            },
            {
              "id": "c",
              "text": "Always use half-angle identities",
              "isCorrect": false,
              "whyCorrect": "",
              "whyWrong": "Half-angle is unrelated to this radical classification step."
            }
          ]
        }
      ],
      "common_mistakes": [
        "Skipping complete-the-square",
        "Choosing trig substitution before form normalization",
        "Using the wrong trig family for the radical form"
      ],
      "fast_checks": [
        "Complete the square first",
        "Map trig-sub by radical type, not by habit"
      ]
    }
  }
] as const;
