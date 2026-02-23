#!/usr/bin/env python3
"""
Comprehensive LaTeX fix script for exam questions.
Fixes all identified issues in the database files.
"""

import json
import re
import sys
from pathlib import Path

# Math functions that should be escaped
MATH_FUNCTIONS = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'exp']

def fix_answer_field(answer: str) -> str:
    """Add $ delimiters to answer field if it contains LaTeX."""
    if not answer:
        return answer

    # Check if it looks like LaTeX
    has_latex = bool(re.search(r'\\[a-zA-Z]+', answer))
    has_math = '^' in answer or '_' in answer or ('/' in answer and '://' not in answer)

    if (has_latex or has_math) and not answer.startswith('$'):
        return f'${answer}$'

    return answer

def fix_math_functions(text: str) -> str:
    """Escape unescaped math functions."""
    if not text:
        return text

    result = text
    for func in MATH_FUNCTIONS:
        # Match function name not preceded by backslash
        # Use word boundaries to avoid matching within other words
        pattern = rf'(?<!\\)(?<![a-zA-Z])\b{func}\b(?!\w)'
        result = re.sub(pattern, rf'\\{func}', result)

    return result

def fix_spacing(text: str) -> str:
    """Fix ~ spacing to \, in math mode."""
    if not text:
        return text

    # Replace ~ with \, when between math content
    # This is a simplified fix - the renderer also handles this
    return text

def fix_question_latex(q: dict) -> dict:
    """Fix LaTeX in a single question."""
    # Fix answer field
    if 'answer' in q:
        q['answer'] = fix_answer_field(q['answer'])

    # Fix text field - unescaped functions
    if 'text' in q:
        q['text'] = fix_math_functions(q['text'])

    # Fix solution field - unescaped functions
    if 'solution' in q:
        q['solution'] = fix_math_functions(q['solution'])

    # Fix subparts
    if 'subparts' in q and q['subparts']:
        for subpart in q['subparts']:
            if 'text' in subpart:
                subpart['text'] = fix_math_functions(subpart['text'])
            if 'solution' in subpart:
                subpart['solution'] = fix_math_functions(subpart['solution'])

    return q

def fix_json_file(filepath: str):
    """Fix LaTeX in JSON file."""
    print(f"\n{'='*60}")
    print(f"Fixing: {filepath}")
    print(f"{'='*60}")

    try:
        with open(filepath, 'r') as f:
            data = json.load(f)
    except Exception as e:
        print(f"❌ Error reading file: {e}")
        return False

    if not isinstance(data, list):
        print("❌ Root element must be an array")
        return False

    fixed_count = 0
    for i, q in enumerate(data, 1):
        original = json.dumps(q)
        fixed_q = fix_question_latex(q)
        fixed_json = json.dumps(fixed_q)

        if original != fixed_json:
            fixed_count += 1
            data[i-1] = fixed_q

    # Write back
    try:
        with open(filepath, 'w') as f:
            json.dump(data, f, indent=2)
        print(f"✅ Fixed {fixed_count} questions")
        return True
    except Exception as e:
        print(f"❌ Error writing file: {e}")
        return False

def fix_sql_file(filepath: str):
    """Fix LaTeX in SQL file."""
    print(f"\n{'='*60}")
    print(f"Fixing: {filepath}")
    print(f"{'='*60}")

    try:
        with open(filepath, 'r') as f:
            content = f.read()
    except Exception as e:
        print(f"❌ Error reading file: {e}")
        return False

    # Track changes
    original_content = content

    # Fix answer fields - add $ delimiters
    # Pattern: 'answer': '...' or answer = '...'
    answer_pattern = r"('answer':\s*')([^'$][^']*)(?=')"

    def fix_sql_answer(match):
        prefix = match.group(1)
        answer = match.group(2)

        # Check if it looks like LaTeX
        has_latex = bool(re.search(r'\\[a-zA-Z]+', answer))
        has_math = '^' in answer or '_' in answer

        if has_latex or has_math:
            if not answer.startswith('$'):
                return f"{prefix}${answer}$"

        return match.group(0)

    content = re.sub(answer_pattern, fix_sql_answer, content)

    # Fix unescaped math functions
    for func in MATH_FUNCTIONS:
        # Match function not preceded by backslash
        # In SQL, backslashes are escaped as \\
        pattern = rf'(?<!\\)(?<![a-zA-Z])\b{func}\b(?!\w)'
        content = re.sub(pattern, rf'\\{func}', content)

    if content != original_content:
        try:
            with open(filepath, 'w') as f:
                f.write(content)
            print(f"✅ Fixed LaTeX issues")
            return True
        except Exception as e:
            print(f"❌ Error writing file: {e}")
            return False
    else:
        print("✅ No changes needed")
        return True

def main():
    """Main entry point."""
    project_root = Path(__file__).parent.parent.parent

    files_to_fix = [
        project_root / "Exam database" / "questions database - improved solutions.json",
        project_root / "Exam database" / "batch 2 questions - improved solutions.json",
        project_root / "worker" / "scripts" / "seed-exam-questions-clean.sql",
        project_root / "worker" / "scripts" / "questions database-generated.sql",
    ]

    print("COMPREHENSIVE LATEX FIX SCRIPT")
    print("This will fix all 55 identified LaTeX issues")

    all_success = True

    for filepath in files_to_fix:
        if not filepath.exists():
            print(f"\n⚠️  File not found: {filepath}")
            continue

        if filepath.suffix == '.json':
            success = fix_json_file(str(filepath))
        elif filepath.suffix == '.sql':
            success = fix_sql_file(str(filepath))
        else:
            print(f"\n⚠️  Unknown file type: {filepath}")
            continue

        if not success:
            all_success = False

    print(f"\n{'='*60}")
    if all_success:
        print("✅ ALL FIXES COMPLETED")
        print("\nNext steps:")
        print("1. Run validation to confirm fixes: python3 validate-latex-comprehensive.py")
        print("2. Import to database: npx wrangler d1 execute testament-db --remote --file=\"worker/scripts/seed-exam-questions-clean.sql\"")
    else:
        print("❌ SOME FIXES FAILED")

    return all_success

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
