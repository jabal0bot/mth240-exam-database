#!/usr/bin/env python3
"""Validate all LaTeX in exam questions before production."""

import json
import re
import sqlite3
import sys
from pathlib import Path

def validate_latex_delimiters(text: str, context: str = "") -> list[str]:
    """Check for balanced $ and $$ delimiters."""
    errors = []
    if not text:
        return errors

    # Remove escaped dollars first
    clean = text.replace(r'\$', '')

    # Count single dollars (not part of $$)
    # Replace $$ with placeholder to avoid counting them as two singles
    clean_no_double = clean.replace('$$', '##DOUBLE##')
    single_count = clean_no_double.count('$')

    if single_count % 2 != 0:
        errors.append(f"{context}: Unbalanced single $ delimiters ({single_count} found)")

    # Count double dollars
    double_count = clean.count('$$')
    if double_count % 2 != 0:
        errors.append(f"{context}: Unbalanced double $$ delimiters ({double_count} found)")

    return errors

def validate_math_functions(text: str, context: str = "") -> list[str]:
    """Check for unescaped math functions."""
    errors = []
    if not text:
        return errors

    # Only check inside math mode
    # Find all inline math sections
    math_sections = re.findall(r'\$(.*?)\$', text)

    # Functions that need \ prefix
    math_funcs = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'exp',
                  'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh']

    for section in math_sections:
        for func in math_funcs:
            # Find unescaped function (not preceded by \)
            pattern = rf'(?<!\\){func}\s*\('
            matches = re.findall(pattern, section)
            if matches:
                errors.append(f"{context}: Unescaped '{func}' found {len(matches)} time(s)")

    return errors

def validate_braces(text: str, context: str = "") -> list[str]:
    """Check for balanced braces in LaTeX."""
    errors = []
    if not text:
        return errors

    # Simple brace counting (not perfect but catches major issues)
    open_braces = text.count('{')
    close_braces = text.count('}')

    if open_braces != close_braces:
        errors.append(f"{context}: Unbalanced braces (open: {open_braces}, close: {close_braces})")

    return errors

def validate_question(question: dict) -> dict:
    """Validate a single question."""
    errors = {
        'id': question.get('id', 'unknown'),
        'errors': []
    }

    q_id = question.get('id', 'unknown')

    # Validate question_text
    q_text = question.get('question_text', '')
    errors['errors'].extend(validate_latex_delimiters(q_text, f"{q_id}.question_text"))
    errors['errors'].extend(validate_math_functions(q_text, f"{q_id}.question_text"))
    errors['errors'].extend(validate_braces(q_text, f"{q_id}.question_text"))

    # Validate solution_steps (string format in DB)
    solution = question.get('solution_steps', '')
    if isinstance(solution, str):
        errors['errors'].extend(validate_latex_delimiters(solution, f"{q_id}.solution_steps"))
        errors['errors'].extend(validate_math_functions(solution, f"{q_id}.solution_steps"))
        errors['errors'].extend(validate_braces(solution, f"{q_id}.solution_steps"))

    # Validate answer
    answer = question.get('answer', '')
    errors['errors'].extend(validate_latex_delimiters(answer, f"{q_id}.answer"))
    errors['errors'].extend(validate_math_functions(answer, f"{q_id}.answer"))
    errors['errors'].extend(validate_braces(answer, f"{q_id}.answer"))

    return errors

def fetch_questions_from_db():
    """Fetch questions from local D1 database."""
    # Look for D1 database in this repository's .wrangler/state directory.
    repo_root = Path(__file__).resolve().parent.parent.parent
    d1_dir = repo_root / '.wrangler' / 'state' / 'v3' / 'd1'
    db_paths = list(d1_dir.rglob('*.sqlite'))

    if not db_paths:
        print(f"No local D1 database found under {d1_dir}")
        return None

    # Use the first database found
    db_path = db_paths[0]
    print(f"Using database: {db_path}")

    try:
        conn = sqlite3.connect(str(db_path))
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, question_text, solution_steps, answer, section, topic_id
            FROM exam_questions
        """)
        rows = cursor.fetchall()
        conn.close()

        questions = []
        for row in rows:
            questions.append({
                'id': row[0],
                'question_text': row[1],
                'solution_steps': row[2],
                'answer': row[3],
                'section': row[4],
                'topic_id': row[5]
            })
        return questions
    except Exception as e:
        print(f"Error reading database: {e}")
        return None

def main():
    print("="*70)
    print("LATEX VALIDATION FOR PRODUCTION")
    print("="*70)

    # Try to fetch from database
    questions = fetch_questions_from_db()

    if questions is None:
        print("\n❌ Could not fetch questions from database")
        return False

    print(f"\nFound {len(questions)} questions to validate\n")

    all_errors = []
    for q in questions:
        result = validate_question(q)
        if result['errors']:
            all_errors.append(result)

    # Report results
    if all_errors:
        print(f"❌ Found {len(all_errors)} questions with LaTeX errors:\n")

        for err in all_errors:
            print(f"Question {err['id']}:")
            for e in err['errors']:
                print(f"  - {e}")
            print()

        print("="*70)
        print(f"VALIDATION FAILED: {len(all_errors)} questions have errors")
        print("="*70)
        return False
    else:
        print("="*70)
        print(f"✅ ALL {len(questions)} QUESTIONS HAVE VALID LATEX")
        print("="*70)

        # Print section summary
        sections = {}
        for q in questions:
            section = q.get('section', 'unknown')
            sections[section] = sections.get(section, 0) + 1

        print("\nSection distribution:")
        for section in sorted(sections.keys()):
            print(f"  Section {section}: {sections[section]} questions")

        return True

if __name__ == '__main__':
    success = main()
    sys.exit(0 if success else 1)
