-- ==========================================
-- QUESTION PATTERNS IMPORT

DELETE FROM question_patterns WHERE 1=1;

INSERT OR REPLACE INTO question_patterns (id, canonical_form, course_id, topic_id, name, techniques, appearance_count, appearance_rate, first_seen_year, last_seen_year, example_question_id) VALUES
('pattern_ibp_presub', '\int \frac{e^{a\sqrt{x}} \cdot \text{trig}(b\sqrt{x})}{\sqrt{x}} \, dx', 'calc2', 'integration_by_parts', 'The ''Pre-Sub'' Integration by Parts', '["integration_by_parts", "u_substitution"]', 2, 0.0, 2015, 2025, 'q_2015w_1');
INSERT OR REPLACE INTO question_patterns (id, canonical_form, course_id, topic_id, name, techniques, appearance_count, appearance_rate, first_seen_year, last_seen_year, example_question_id) VALUES
('pattern_improper_log_power', '\int_1^{\infty} \frac{\ln(x)}{x^p} \, dx \quad \text{(where } p > 1 \text{)}', 'calc2', 'improper_integrals', 'The ''Log-Power'' Improper Integral', '["integration_by_parts", "improper_integration"]', 2, 0.0, 2024, 2025, 'q_2024w_1');
INSERT OR REPLACE INTO question_patterns (id, canonical_form, course_id, topic_id, name, techniques, appearance_count, appearance_rate, first_seen_year, last_seen_year, example_question_id) VALUES
('pattern_pfd_form_only', '\frac{P(x)}{(x-a)^n (x^2+bx+c)^m}', 'calc2', 'partial_fractions', 'The ''Form-Only'' Partial Fraction', '["integration"]', 3, 0.0, 2015, 2025, 'q_2015w_1');
INSERT OR REPLACE INTO question_patterns (id, canonical_form, course_id, topic_id, name, techniques, appearance_count, appearance_rate, first_seen_year, last_seen_year, example_question_id) VALUES
('pattern_de_hidden_linear', 'x^n y'' + a x^{n-1} y = f(x)', 'calc2', 'first_order_linear_de', 'The ''Hidden'' First-Order Linear DE', '["integrating_factor"]', 3, 0.0, 2015, 2025, 'q_2015w_1');
INSERT OR REPLACE INTO question_patterns (id, canonical_form, course_id, topic_id, name, techniques, appearance_count, appearance_rate, first_seen_year, last_seen_year, example_question_id) VALUES
('pattern_improper_stealth', '\int_a^b \frac{1}{(x-c)^p} \, dx \quad \text{(where } a \le c \le b \text{)}', 'calc2', 'improper_integrals', 'The ''Stealth'' Improper Integral', '["integration"]', 3, 0.0, 2015, 2025, 'q_2015w_1');
INSERT OR REPLACE INTO question_patterns (id, canonical_form, course_id, topic_id, name, techniques, appearance_count, appearance_rate, first_seen_year, last_seen_year, example_question_id) VALUES
('pattern_trig_reduction', '\int \tan^4(x) \, dx', 'calc2', 'trig_integrals', 'The ''Reduction'' Trig Integral', '["integration"]', 2, 0.0, 2016, 2025, 'q_2016w_1');
INSERT OR REPLACE INTO question_patterns (id, canonical_form, course_id, topic_id, name, techniques, appearance_count, appearance_rate, first_seen_year, last_seen_year, example_question_id) VALUES
('pattern_improper_comparison', '\int_1^{\infty} \frac{\dots + \sin^2(x)}{x^p} \, dx', 'calc2', 'improper_integrals', 'Comparison Test with Sine Squared', '["improper_integration"]', 2, 0.0, 2024, 2025, 'q_2024w_1');
INSERT OR REPLACE INTO question_patterns (id, canonical_form, course_id, topic_id, name, techniques, appearance_count, appearance_rate, first_seen_year, last_seen_year, example_question_id) VALUES
('pattern_trig_sub_complete_square', '\int \frac{1}{\sqrt{Ax^2+Bx+C}} \, dx', 'calc2', 'trig_substitution', 'Completing the Square Trig Sub', '["u_substitution"]', 1, 0.0, 2016, 2016, 'q_2016w_1');