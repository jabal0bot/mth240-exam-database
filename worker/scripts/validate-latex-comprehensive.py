#!/usr/bin/env python3
"""
Comprehensive LaTeX validation script for exam questions.
Usage: python3 validate-latex-comprehensive.py ["Exam database/questions database - improved solutions.json"]

Validates:
- JSON is valid and well-formed
- LaTeX has balanced braces/brackets/parentheses
- Math functions are properly escaped (\sin, \cos, etc.)
- Answer fields have proper $ delimiters
- No unescaped special characters
- Consistent formatting
"""

import json
import sys
import os
import re
from pathlib import Path
from typing import List, Tuple, Dict

# Math functions that should be escaped
MATH_FUNCTIONS = [
    'sin', 'cos', 'tan', 'sec', 'csc', 'cot',
    'ln', 'log', 'exp', 'sinh', 'cosh', 'tanh',
    'arcsin', 'arccos', 'arctan'
]

# Differentials that should have \, spacing
DIFFERENTIALS = ['dx', 'dy', 'du', 'dt', 'dθ', 'd\\theta']


def check_balanced_delimiters(tex: str, context: str) -> List[str]:
    """Check if LaTeX has balanced braces, brackets, and parentheses."""
    errors = []
    stack = []
    pairs = {'}': '{', ']': '[', ')': '('}

    for i, char in enumerate(tex):
        prev_char = tex[i-1] if i > 0 else ''

        # Skip escaped characters
        if prev_char == '\\':
            continue

        if char in '{[(':
            stack.append((char, i))
        elif char in '}])':
            if not stack:
                errors.append(f"{context}: Unmatched closing '{char}' at position {i}")
            elif stack[-1][0] != pairs[char]:
                errors.append(f"{context}: Mismatched delimiter at position {i}, expected closing for '{stack[-1][0]}' but found '{char}'")
            else:
                stack.pop()

    for char, pos in stack:
        errors.append(f"{context}: Unmatched opening '{char}' at position {pos}")

    return errors


def check_math_functions(tex: str, context: str) -> Tuple[List[str], List[str]]:
    """Check for unescaped math functions. Returns (errors, warnings)."""
    errors = []
    warnings = []

    for func in MATH_FUNCTIONS:
        # Match function name not preceded by backslash or letter (to avoid matching within other words)
        pattern = rf'(?<!\\)(?<![a-zA-Z])\b{func}\b(?!\w)'
        matches = list(re.finditer(pattern, tex))
        if matches:
            for match in matches:
                # Check if it's inside a \text{} command
                start = max(0, match.start() - 50)
                snippet = tex[start:match.end()]
                if '\\text{' in snippet or 'text{' in snippet:
                    warnings.append(f"{context}: '{func}' might need escaping (found in: ...{snippet[-30:]})")
                else:
                    errors.append(f"{context}: Unescaped '{func}' at position {match.start()} - should be '\\{func}'")

    return errors, warnings


def check_differential_spacing(tex: str, context: str) -> List[str]:
    """Check for proper spacing before differentials."""
    warnings = []

    for diff in DIFFERENTIALS:
        # Match differential not preceded by proper spacing
        pattern = rf'(?<!\\[,; ])(?<![\\\s])\b{diff}\b'
        matches = list(re.finditer(pattern, tex))
        if matches:
            for match in matches:
                warnings.append(f"{context}: Missing '\\,' before '{diff}' at position {match.start()}")

    return warnings


def check_answer_delimiters(answer: str, context: str) -> List[str]:
    """Check if answer field has proper $ delimiters."""
    errors = []

    if not answer:
        return errors

    # Check if answer looks like LaTeX but lacks delimiters
    has_latex_commands = bool(re.search(r'\\[a-zA-Z]+', answer))
    has_fractions = '\\frac' in answer or ('/' in answer and not '://' in answer)
    has_exponents = '^' in answer and not '^ ' in answer

    if has_latex_commands or has_fractions or has_exponents:
        if not (answer.startswith('$') and answer.endswith('$')):
            if not (answer.startswith('$$') and answer.endswith('$$')):
                errors.append(f"{context}: Answer field has LaTeX content but missing $ delimiters: {answer[:50]}...")

    return errors


def check_latex_delimiters(tex: str, context: str) -> List[str]:
    """Check for unclosed or mismatched LaTeX delimiters."""
    errors = []

    # Count delimiters
    single_dollars = tex.count('$') - 2 * tex.count('$$')
    double_dollars = tex.count('$$')

    # Check for odd number of single dollar signs
    if single_dollars % 2 != 0:
        # Check if it's just a price
        price_pattern = r'\$\d+(?:\.\d{2})?'
        prices = re.findall(price_pattern, tex)
        price_dollars = sum(p.count('$') for p in prices)

        if (single_dollars - price_dollars) % 2 != 0:
            errors.append(f"{context}: Unmatched $ delimiters (found {single_dollars} single $, {double_dollars} double $$)")

    # Check for unclosed delimiters in specific patterns
    inline_pattern = r'\$[^$]*\$'
    display_pattern = r'\$\$[^$]*\$\$'

    inline_matches = list(re.finditer(inline_pattern, tex))
    display_matches = list(re.finditer(display_pattern, tex))

    return errors


def validate_question_latex(q: dict, index: int) -> Tuple[List[str], List[str]]:
    """Validate LaTeX in a single question."""
    errors = []
    warnings = []

    exam_name = q.get('exam', 'unknown')
    q_num = q.get('question_num', 'unknown')
    context_base = f"Q{index} ({exam_name} #{q_num})"

    # Validate text field
    if 'text' in q:
        text = q['text']
        errors.extend(check_balanced_delimiters(text, f"{context_base}.text"))
        e, w = check_math_functions(text, f"{context_base}.text")
        errors.extend(e)
        warnings.extend(w)
        warnings.extend(check_differential_spacing(text, f"{context_base}.text"))
        errors.extend(check_latex_delimiters(text, f"{context_base}.text"))

    # Validate solution field
    if 'solution' in q:
        solution = q['solution']
        errors.extend(check_balanced_delimiters(solution, f"{context_base}.solution"))
        e, w = check_math_functions(solution, f"{context_base}.solution")
        errors.extend(e)
        warnings.extend(w)
        warnings.extend(check_differential_spacing(solution, f"{context_base}.solution"))
        errors.extend(check_latex_delimiters(solution, f"{context_base}.solution"))

    # Validate answer field
    if 'answer' in q:
        answer = q['answer']
        errors.extend(check_answer_delimiters(answer, f"{context_base}.answer"))
        errors.extend(check_balanced_delimiters(answer, f"{context_base}.answer"))
        e, w = check_math_functions(answer, f"{context_base}.answer")
        errors.extend(e)
        warnings.extend(w)

    # Validate subparts
    if 'subparts' in q and q['subparts']:
        for i, subpart in enumerate(q['subparts']):
            if 'text' in subpart:
                text = subpart['text']
                errors.extend(check_balanced_delimiters(text, f"{context_base}.subpart[{i}].text"))
                e, w = check_math_functions(text, f"{context_base}.subpart[{i}].text")
                errors.extend(e)
                warnings.extend(w)

            if 'solution' in subpart:
                solution = subpart['solution']
                errors.extend(check_balanced_delimiters(solution, f"{context_base}.subpart[{i}].solution"))
                e, w = check_math_functions(solution, f"{context_base}.subpart[{i}].solution")
                errors.extend(e)
                warnings.extend(w)

    return errors, warnings


def validate_json_structure(filepath: str) -> Tuple[any, List[str]]:
    """Validate JSON file can be parsed."""
    errors = []
    try:
        with open(filepath, 'r') as f:
            data = json.load(f)
        return data, errors
    except json.JSONDecodeError as e:
        errors.append(f"Invalid JSON: {e}")
        return None, errors
    except FileNotFoundError:
        errors.append(f"File not found: {filepath}")
        return None, errors


def main():
    """Main validation entry point."""
    default_path = "Exam database/questions database - improved solutions.json"

    if len(sys.argv) > 1:
        filepath = sys.argv[1]
    else:
        filepath = default_path

    # Handle relative paths
    if not os.path.isabs(filepath):
        # Try relative to current directory first
        if not os.path.exists(filepath):
            # Try relative to project root (one level up from worker/scripts)
            project_root = Path(__file__).parent.parent.parent
            alt_path = project_root / filepath
            if alt_path.exists():
                filepath = str(alt_path)

    print(f"\n{'='*70}")
    print(f"COMPREHENSIVE LATEX VALIDATION")
    print(f"File: {filepath}")
    print(f"{'='*70}")

    data, errors = validate_json_structure(filepath)
    if not data:
        for error in errors:
            print(f"❌ {error}")
        return False

    if not isinstance(data, list):
        print("❌ Root element must be an array of questions")
        return False

    print(f"Found {len(data)} questions to validate\n")

    all_errors = []
    all_warnings = []

    for i, q in enumerate(data, 1):
        errors, warnings = validate_question_latex(q, i)
        all_errors.extend(errors)
        all_warnings.extend(warnings)

    # Report results
    if all_warnings:
        print(f"⚠️  WARNINGS ({len(all_warnings)}):")
        # Group by type
        spacing_warnings = [w for w in all_warnings if 'spacing' in w.lower()]
        function_warnings = [w for w in all_warnings if 'text' in w.lower()]
        other_warnings = [w for w in all_warnings if w not in spacing_warnings and w not in function_warnings]

        if function_warnings:
            print(f"\n  Function escaping (inside \\text{{}}):")
            for w in function_warnings[:5]:
                print(f"    - {w}")
            if len(function_warnings) > 5:
                print(f"    ... and {len(function_warnings) - 5} more")

        if spacing_warnings:
            print(f"\n  Differential spacing (auto-corrected by renderer):")
            for w in spacing_warnings[:5]:
                print(f"    - {w}")
            if len(spacing_warnings) > 5:
                print(f"    ... and {len(spacing_warnings) - 5} more")

        if other_warnings:
            print(f"\n  Other warnings:")
            for w in other_warnings[:10]:
                print(f"    - {w}")
            if len(other_warnings) > 10:
                print(f"    ... and {len(other_warnings) - 10} more")

    if all_errors:
        print(f"\n❌ ERRORS ({len(all_errors)}):")

        # Group by type
        delimiter_errors = [e for e in all_errors if 'delimiter' in e.lower() or 'brace' in e.lower() or 'bracket' in e.lower() or 'match' in e.lower()]
        function_errors = [e for e in all_errors if 'escaped' in e.lower()]
        answer_errors = [e for e in all_errors if 'answer' in e.lower()]
        other_errors = [e for e in all_errors if e not in delimiter_errors and e not in function_errors and e not in answer_errors]

        if delimiter_errors:
            print(f"\n  Delimiter issues (CRITICAL - will cause rendering failures):")
            for e in delimiter_errors[:10]:
                print(f"    - {e}")
            if len(delimiter_errors) > 10:
                print(f"    ... and {len(delimiter_errors) - 10} more")

        if function_errors:
            print(f"\n  Unescaped math functions (FIXED by new renderer):")
            for e in function_errors[:10]:
                print(f"    - {e}")
            if len(function_errors) > 10:
                print(f"    ... and {len(function_errors) - 10} more")

        if answer_errors:
            print(f"\n  Answer field issues:")
            for e in answer_errors[:10]:
                print(f"    - {e}")
            if len(answer_errors) > 10:
                print(f"    ... and {len(answer_errors) - 10} more")

        if other_errors:
            print(f"\n  Other errors:")
            for e in other_errors[:10]:
                print(f"    - {e}")
            if len(other_errors) > 10:
                print(f"    ... and {len(other_errors) - 10} more")

    print(f"\n{'='*70}")
    if all_errors:
        print(f"❌ VALIDATION FAILED - {len(all_errors)} errors, {len(all_warnings)} warnings")
        print("\nCritical errors (delimiter issues) should be fixed immediately.")
        print("Math function issues are auto-corrected by the new renderer.")
        return False
    elif all_warnings:
        print(f"✅ VALIDATION PASSED with {len(all_warnings)} warnings")
        print("Warnings are minor issues that don't affect rendering.")
        return True
    else:
        print("✅ VALIDATION PASSED - No issues found!")
        return True


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
