#!/usr/bin/env python3
"""
Generate SQL INSERT statements from Gemini-extracted exam questions JSON.
Usage: python3 generate-sql-from-json.py <questions.json> [--output <file.sql>]

This script is additive - it uses INSERT OR IGNORE so existing data is preserved.
"""

import json
import sys
import os
import argparse
import re

# Math functions that should be escaped in LaTeX
MATH_FUNCTIONS = [
    'sin', 'cos', 'tan', 'sec', 'csc', 'cot',
    'ln', 'log', 'exp', 'sinh', 'cosh', 'tanh',
    'arcsin', 'arccos', 'arctan'
]


def escape_sql(s):
    """Escape string for SQL - double single quotes"""
    if s is None:
        return 'NULL'
    return "'" + str(s).replace("'", "''") + "'"


def fix_answer_delimiters(answer):
    """Add $ delimiters to answer field if it contains LaTeX."""
    if not answer:
        return answer

    # Check if it looks like LaTeX
    has_latex = bool(re.search(r'\\[a-zA-Z]+', answer))
    has_math = '^' in answer or '_' in answer or ('/' in answer and '://' not in answer)

    if (has_latex or has_math) and not answer.startswith('$'):
        return f'${answer}$'

    return answer


def fix_math_functions(text):
    """Escape unescaped math functions in LaTeX content."""
    if not text:
        return text

    result = text
    for func in MATH_FUNCTIONS:
        # Match function name not preceded by backslash
        pattern = rf'(?<!\\)(?<![a-zA-Z])\b{func}\b(?!\w)'
        result = re.sub(pattern, rf'\\{func}', result)

    return result


def preprocess_question_latex(q):
    """Apply LaTeX fixes to a question before SQL generation."""
    # Fix answer field
    if 'answer' in q and q['answer']:
        q['answer'] = fix_answer_delimiters(q['answer'])
        q['answer'] = fix_math_functions(q['answer'])

    # Fix text field - unescaped functions
    if 'text' in q and q['text']:
        q['text'] = fix_math_functions(q['text'])

    # Fix solution field - unescaped functions
    if 'solution' in q and q['solution']:
        q['solution'] = fix_math_functions(q['solution'])

    # Fix subparts
    if 'subparts' in q and q['subparts']:
        for subpart in q['subparts']:
            if 'text' in subpart and subpart['text']:
                subpart['text'] = fix_math_functions(subpart['text'])
            if 'solution' in subpart and subpart['solution']:
                subpart['solution'] = fix_math_functions(subpart['solution'])

    return q

def json_to_sql(obj):
    """Convert Python object to SQL JSON string"""
    if obj is None:
        return 'NULL'
    return escape_sql(json.dumps(obj, ensure_ascii=False))

def generate_exam_sql(exam_name, exam_mapping):
    """Generate exam INSERT for a single exam"""
    exam_id, exam_type, year, semester = exam_mapping[exam_name]
    return f"INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES ({escape_sql(exam_id)}, 'calc2', 'MTH240', {year}, {escape_sql(semester)}, {escape_sql(exam_type)}, 50, {year * 31536000}, 'medium', 1);"

def generate_question_sql(q, exam_mapping):
    """Generate question INSERT for a single question"""
    exam_name = q['exam']
    exam_id, exam_type, exam_year, semester = exam_mapping[exam_name]
    q_num = q['question_num']
    q_id = f"q_{exam_id}_{q_num}"

    has_subparts = 1 if q.get('subparts') else 0
    subparts_sql = json_to_sql(q.get('subparts')) if has_subparts else 'NULL'

    techniques_sql = json_to_sql(q.get('techniques', []))
    similar_sql = json_to_sql(q.get('similar_to', []))
    tricky = 1 if q.get('tricky', False) else 0

    sql = f"""INSERT OR IGNORE INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
({escape_sql(q_id)}, {escape_sql(exam_id)}, 'calc2', {escape_sql(q_num)}, {escape_sql(q['text'])}, {escape_sql(q['solution'])}, {escape_sql(q['answer'])}, {escape_sql(q['topic'])}, {escape_sql(q['section'])}, {techniques_sql}, {q['points']}, {q['difficulty']}, {tricky}, {q.get('minutes', 10)}, {has_subparts}, {subparts_sql}, {escape_sql(q.get('canonical_form', ''))}, {similar_sql}, {exam_year}, {escape_sql(exam_type)}, {q['points']}, 'exam_archive', 0);"""

    return sql

def process_questions(json_path, output_path=None):
    """Process questions JSON and generate SQL"""

    if not os.path.exists(json_path):
        print(f"Error: File not found: {json_path}")
        return False

    with open(json_path, 'r') as f:
        questions = json.load(f)

    # Apply LaTeX fixes to all questions
    print("Applying LaTeX auto-fixes...")
    fixed_count = 0
    for q in questions:
        original = json.dumps(q)
        preprocess_question_latex(q)
        if json.dumps(q) != original:
            fixed_count += 1
    if fixed_count > 0:
        print(f"  Fixed LaTeX in {fixed_count} questions")

    # Build exam mapping
    exam_mapping = {}
    seen_exams = set()

    for q in questions:
        exam_name = q['exam']
        seen_exams.add(exam_name)

    for exam_name in sorted(seen_exams):
        parts = exam_name.split()
        if len(parts) >= 3:
            semester = parts[0]
            year = parts[1]
            exam_type = ' '.join(parts[2:])

            semester_code = semester.lower()[:6]
            exam_type_code = exam_type.lower().replace(' ', '_')
            exam_id = f"{year}_{semester_code}_{exam_type_code}"

            exam_mapping[exam_name] = (exam_id, exam_type, int(year), semester)

    # Generate SQL
    sql_lines = ["-- Auto-generated from JSON", "-- INSERT OR IGNORE ensures additive behavior", ""]

    # Exams first (so FK constraints work)
    sql_lines.append("-- Exams")
    for exam_name in sorted(seen_exams):
        sql_lines.append(generate_exam_sql(exam_name, exam_mapping))

    sql_lines.append("")
    sql_lines.append("-- Questions")

    for q in questions:
        sql_lines.append(generate_question_sql(q, exam_mapping))
        sql_lines.append("")

    # Determine output path
    if output_path is None:
        base_name = os.path.splitext(os.path.basename(json_path))[0]
        output_path = f"worker/scripts/{base_name}-generated.sql"

    # Write output
    with open(output_path, 'w') as f:
        f.write('\n'.join(sql_lines))

    print(f"Generated: {output_path}")
    print(f"  Exams: {len(seen_exams)}")
    print(f"  Questions: {len(questions)}")

    return output_path

def process_patterns(json_path, output_path=None):
    """Process patterns JSON and generate SQL"""

    if not os.path.exists(json_path):
        print(f"Error: File not found: {json_path}")
        return False

    with open(json_path, 'r') as f:
        data = json.load(f)

    patterns = data.get('patterns', [])

    sql_lines = ["-- Auto-generated patterns from JSON", "-- INSERT OR REPLACE updates existing patterns", ""]

    for p in patterns:
        pid = escape_sql(p['id'])
        canonical = escape_sql(p.get('canonical_form_latex', ''))
        course = "'calc2'"

        # Map topic
        name_lower = p.get('name', '').lower()
        if 'ibp' in name_lower or 'integration by parts' in name_lower:
            topic = escape_sql('integration_by_parts')
        elif 'log-power' in name_lower or 'log power' in name_lower:
            topic = escape_sql('improper_integrals')
        elif 'partial fraction' in name_lower or 'pfd' in name_lower:
            topic = escape_sql('partial_fractions')
        elif 'linear de' in name_lower:
            topic = escape_sql('first_order_linear_de')
        elif 'stealth' in name_lower:
            topic = escape_sql('improper_integrals')
        elif 'trig' in name_lower and 'reduction' in name_lower:
            topic = escape_sql('trig_integrals')
        elif 'comparison' in name_lower:
            topic = escape_sql('improper_integrals')
        elif 'trig sub' in name_lower:
            topic = escape_sql('trig_substitution')
        else:
            topic = escape_sql('integration_by_parts')

        pname = escape_sql(p.get('name', ''))

        # Build techniques
        desc = p.get('description', '').lower()
        tech_list = []
        if 'integration by parts' in desc or 'ibp' in desc:
            tech_list.append('integration_by_parts')
        if 'substitution' in desc:
            tech_list.append('u_substitution')
        if 'partial fraction' in desc:
            tech_list.append('partial_fractions')
        if 'improper' in desc:
            tech_list.append('improper_integration')
        if 'separable' in desc:
            tech_list.append('separation_of_variables')
        if 'trig' in desc and 'integral' in desc:
            tech_list.append('trig_integrals')
        if 'linear' in desc and 'differential' in desc:
            tech_list.append('integrating_factor')
        if 'comparison' in desc:
            tech_list.append('comparison_test')
        if not tech_list:
            tech_list = ['integration']
        techniques = json_to_sql(tech_list)

        # Years from exam references
        exam_refs = p.get('exam_references', [])
        appearance_count = len(exam_refs) if exam_refs else 1

        years = []
        for ref in exam_refs:
            if '2015' in ref: years.append(2015)
            elif '2016' in ref: years.append(2016)
            elif '2019' in ref: years.append(2019)
            elif '2024' in ref: years.append(2024)
            elif '2025' in ref: years.append(2025)

        first_year = min(years) if years else 2020
        last_year = max(years) if years else 2025

        example_q = escape_sql(f"q_{first_year}w_1")

        sql_lines.append(f"INSERT OR REPLACE INTO question_patterns (id, canonical_form, course_id, topic_id, name, techniques, appearance_count, appearance_rate, first_seen_year, last_seen_year, example_question_id) VALUES")
        sql_lines.append(f"({pid}, {canonical}, {course}, {topic}, {pname}, {techniques}, {appearance_count}, 0.0, {first_year}, {last_year}, {example_q});")
        sql_lines.append("")

    # Determine output path
    if output_path is None:
        base_name = os.path.splitext(os.path.basename(json_path))[0]
        output_path = f"worker/scripts/{base_name}-patterns-generated.sql"

    # Write output
    with open(output_path, 'w') as f:
        f.write('\n'.join(sql_lines))

    print(f"Generated: {output_path}")
    print(f"  Patterns: {len(patterns)}")

    return output_path

def main():
    parser = argparse.ArgumentParser(description='Generate SQL from JSON exam data')
    parser.add_argument('input', help='Input JSON file')
    parser.add_argument('--output', '-o', help='Output SQL file (optional)')
    parser.add_argument('--type', '-t', choices=['questions', 'patterns'], default='questions',
                        help='Type of data in JSON (default: questions)')

    args = parser.parse_args()

    if args.type == 'patterns':
        process_patterns(args.input, args.output)
    else:
        process_questions(args.input, args.output)

if __name__ == "__main__":
    main()
