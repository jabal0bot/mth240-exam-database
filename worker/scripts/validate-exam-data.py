#!/usr/bin/env python3
"""
Validation script for exam questions and patterns JSON.
Usage: python3 validate-exam-data.py ["Exam database/questions database - improved solutions.json"]

Validates:
- JSON is valid and well-formed
- Required fields are present
- Section/topic combinations are valid
- Question IDs will be unique
- LaTeX formatting is consistent (delimiters balanced, functions escaped)
"""

import json
import sys
import os
import re
from pathlib import Path

# Valid sections and topics
VALID_SECTIONS = {'3.1', '3.2', '3.3', '3.4', '3.7', '4.1', '4.2', '4.5'}
VALID_TOPICS = {
    'integration_by_parts', 'trig_integrals', 'trig_substitution',
    'partial_fractions', 'improper_integrals', 'directly_integrable_de',
    'separable_de', 'first_order_linear_de', 'integral_test'
}

# Required fields for questions
QUESTION_REQUIRED_FIELDS = ['exam', 'question_num', 'text', 'solution', 'answer',
                           'section', 'topic', 'techniques', 'points', 'difficulty']

# Required fields for patterns
PATTERN_REQUIRED_FIELDS = ['id', 'name', 'canonical_form_latex', 'description']

# Math functions that should be escaped
MATH_FUNCTIONS = [
    'sin', 'cos', 'tan', 'sec', 'csc', 'cot',
    'ln', 'log', 'exp', 'sinh', 'cosh', 'tanh',
    'arcsin', 'arccos', 'arctan'
]


def check_balanced_delimiters(tex, context):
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
                errors.append(f"{context}: Mismatched delimiter at position {i}")
            else:
                stack.pop()

    for char, pos in stack:
        errors.append(f"{context}: Unmatched opening '{char}' at position {pos}")

    return errors


def check_math_functions(tex, context):
    """Check for unescaped math functions. Returns list of errors."""
    errors = []

    for func in MATH_FUNCTIONS:
        # Match function name not preceded by backslash or letter
        pattern = rf'(?<!\\)(?<![a-zA-Z])\b{func}\b(?!\w)'
        matches = list(re.finditer(pattern, tex))
        if matches:
            for match in matches:
                errors.append(f"{context}: Unescaped '{func}' at position {match.start()} - should be '\\{func}'")

    return errors


def check_answer_delimiters(answer, context):
    """Check if answer field has proper $ delimiters."""
    errors = []

    if not answer:
        return errors

    # Check if answer looks like LaTeX but lacks delimiters
    has_latex_commands = bool(re.search(r'\\[a-zA-Z]+', answer))
    has_fractions = '\\frac' in answer or ('/' in answer and '://' not in answer)
    has_exponents = '^' in answer and not '^ ' in answer
    has_integrals = '\\int' in answer or '\\sum' in answer

    if has_latex_commands or has_fractions or has_exponents or has_integrals:
        if not (answer.startswith('$') and answer.endswith('$')):
            if not (answer.startswith('$$') and answer.endswith('$$')):
                errors.append(f"{context}: Answer field has LaTeX content but missing $ delimiters: '{answer[:50]}...'")

    return errors


def validate_latex_in_question(q, index):
    """Validate LaTeX in a single question. Returns (errors, warnings)."""
    errors = []
    warnings = []

    exam_name = q.get('exam', 'unknown')
    q_num = q.get('question_num', 'unknown')
    context_base = f"Q{index} ({exam_name} #{q_num})"

    # Validate text field
    if 'text' in q and q['text']:
        text = q['text']
        errors.extend(check_balanced_delimiters(text, f"{context_base}.text"))
        errors.extend(check_math_functions(text, f"{context_base}.text"))

        # Check for unescaped backslashes without delimiters
        if '\\' in text and '$' not in text:
            warnings.append(f"{context_base}: Backslashes found but no LaTeX delimiters. Did you mean to use $...$?")

    # Validate solution field
    if 'solution' in q and q['solution']:
        solution = q['solution']
        errors.extend(check_balanced_delimiters(solution, f"{context_base}.solution"))
        errors.extend(check_math_functions(solution, f"{context_base}.solution"))

    # Validate answer field
    if 'answer' in q and q['answer']:
        answer = q['answer']
        errors.extend(check_answer_delimiters(answer, f"{context_base}.answer"))
        errors.extend(check_balanced_delimiters(answer, f"{context_base}.answer"))
        errors.extend(check_math_functions(answer, f"{context_base}.answer"))

    # Validate subparts
    if 'subparts' in q and q['subparts']:
        for i, subpart in enumerate(q['subparts']):
            if 'text' in subpart and subpart['text']:
                text = subpart['text']
                errors.extend(check_balanced_delimiters(text, f"{context_base}.subpart[{i}].text"))
                errors.extend(check_math_functions(text, f"{context_base}.subpart[{i}].text"))

            if 'solution' in subpart and subpart['solution']:
                solution = subpart['solution']
                errors.extend(check_balanced_delimiters(solution, f"{context_base}.subpart[{i}].solution"))
                errors.extend(check_math_functions(solution, f"{context_base}.subpart[{i}].solution"))

    return errors, warnings


def validate_json_structure(filepath, data_type='questions'):
    """Validate JSON file can be parsed"""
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


def validate_question(q, index):
    """Validate a single question"""
    errors = []
    warnings = []

    # Check required fields
    for field in QUESTION_REQUIRED_FIELDS:
        if field not in q:
            errors.append(f"Question {index}: Missing required field '{field}'")

    # Validate section
    if 'section' in q:
        if q['section'] not in VALID_SECTIONS:
            errors.append(f"Question {index}: Invalid section '{q['section']}'. Must be one of: {VALID_SECTIONS}")

    # Validate topic
    if 'topic' in q:
        if q['topic'] not in VALID_TOPICS:
            errors.append(f"Question {index}: Invalid topic '{q['topic']}'. Must be one of: {VALID_TOPICS}")


    # Check difficulty range
    if 'difficulty' in q:
        if not 1 <= q['difficulty'] <= 5:
            errors.append(f"Question {index}: Difficulty must be 1-5, got {q['difficulty']}")

    # Check points is positive
    if 'points' in q:
        if q['points'] <= 0:
            errors.append(f"Question {index}: Points must be positive, got {q['points']}")

    # Check techniques is a list
    if 'techniques' in q:
        if not isinstance(q['techniques'], list):
            errors.append(f"Question {index}: 'techniques' must be an array")

    # Check subparts structure if present
    if 'subparts' in q and q['subparts']:
        if not isinstance(q['subparts'], list):
            errors.append(f"Question {index}: 'subparts' must be an array")
        else:
            for i, subpart in enumerate(q['subparts']):
                if 'num' not in subpart:
                    errors.append(f"Question {index}, subpart {i}: Missing 'num' field")
                if 'points' not in subpart:
                    errors.append(f"Question {index}, subpart {i}: Missing 'points' field")

    # Validate LaTeX formatting
    latex_errors, latex_warnings = validate_latex_in_question(q, index)
    errors.extend(latex_errors)
    warnings.extend(latex_warnings)

    return errors, warnings


def validate_questions(filepath):
    """Validate questions JSON"""
    print(f"\n{'='*60}")
    print(f"Validating: {filepath}")
    print(f"{'='*60}")

    data, errors = validate_json_structure(filepath, 'questions')
    if not data:
        for error in errors:
            print(f"❌ {error}")
        return False

    if not isinstance(data, list):
        print("❌ Root element must be an array of questions")
        return False

    print(f"Found {len(data)} questions")

    all_errors = []
    all_warnings = []
    question_ids = set()

    for i, q in enumerate(data, 1):
        errors, warnings = validate_question(q, i)
        all_errors.extend(errors)
        all_warnings.extend(warnings)

        # Check for duplicate IDs
        exam_name = q.get('exam', 'unknown')
        q_num = q.get('question_num', 'unknown')
        if exam_name != 'unknown' and q_num != 'unknown':
            # Build exam_id like the SQL generator does
            parts = exam_name.split()
            if len(parts) >= 3:
                semester = parts[0].lower()[:6]
                year = parts[1]
                exam_type = '_'.join(parts[2:]).lower().replace(' ', '_')
                exam_id = f"{year}_{semester}_{exam_type}"
                q_id = f"q_{exam_id}_{q_num}"

                if q_id in question_ids:
                    all_errors.append(f"Question {i}: Duplicate question ID '{q_id}'")
                question_ids.add(q_id)

    # Report results
    if all_warnings:
        print(f"\n⚠️  Warnings ({len(all_warnings)}):")
        for warning in all_warnings[:10]:  # Show first 10
            print(f"  - {warning}")
        if len(all_warnings) > 10:
            print(f"  ... and {len(all_warnings) - 10} more")

    if all_errors:
        print(f"\n❌ Errors ({len(all_errors)}):")
        for error in all_errors[:20]:  # Show first 20
            print(f"  - {error}")
        if len(all_errors) > 20:
            print(f"  ... and {len(all_errors) - 20} more")
        return False

    print(f"\n✅ All {len(data)} questions validated successfully!")
    print(f"   Unique question IDs: {len(question_ids)}")
    return True


def validate_patterns(filepath):
    """Validate patterns JSON"""
    print(f"\n{'='*60}")
    print(f"Validating: {filepath}")
    print(f"{'='*60}")

    data, errors = validate_json_structure(filepath, 'patterns')
    if not data:
        for error in errors:
            print(f"❌ {error}")
        return False

    if not isinstance(data, dict) or 'patterns' not in data:
        print("❌ Root must be an object with 'patterns' array")
        return False

    patterns = data['patterns']
    print(f"Found {len(patterns)} patterns")

    all_errors = []
    pattern_ids = set()

    for i, p in enumerate(patterns, 1):
        # Check required fields
        for field in PATTERN_REQUIRED_FIELDS:
            if field not in p:
                all_errors.append(f"Pattern {i}: Missing required field '{field}'")

        # Check for duplicate IDs
        if 'id' in p:
            if p['id'] in pattern_ids:
                all_errors.append(f"Pattern {i}: Duplicate pattern ID '{p['id']}'")
            pattern_ids.add(p['id'])

        # Check canonical form has valid LaTeX
        if 'canonical_form_latex' in p:
            latex = p['canonical_form_latex']
            if latex.count('\\') != latex.count('\\'):
                pass  # Can't easily check this

    if all_errors:
        print(f"\n❌ Errors ({len(all_errors)}):")
        for error in all_errors[:20]:
            print(f"  - {error}")
        return False

    print(f"\n✅ All {len(patterns)} patterns validated successfully!")
    return True


def main():
    """Main validation entry point"""

    # Default paths
    default_questions = "Exam database/questions database - improved solutions.json"
    default_patterns = "Exam database/patterns.json"

    # Parse args
    if len(sys.argv) > 1:
        filepath = sys.argv[1]
        if 'pattern' in filepath.lower():
            success = validate_patterns(filepath)
        else:
            success = validate_questions(filepath)
    else:
        # Validate both default files
        q_success = True
        p_success = True

        if os.path.exists(default_questions):
            q_success = validate_questions(default_questions)
        else:
            print(f"⚠️  Questions file not found: {default_questions}")

        if os.path.exists(default_patterns):
            p_success = validate_patterns(default_patterns)
        else:
            print(f"⚠️  Patterns file not found: {default_patterns}")

        success = q_success and p_success

    print(f"\n{'='*60}")
    if success:
        print("✅ VALIDATION PASSED")
        print("You can now generate SQL and import to database.")
        sys.exit(0)
    else:
        print("❌ VALIDATION FAILED")
        print("Please fix errors before importing to database.")
        sys.exit(1)


if __name__ == "__main__":
    main()
