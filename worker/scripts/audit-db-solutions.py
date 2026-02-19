#!/usr/bin/env python3
"""Audit exam_questions table for poorly formatted solutions and errors."""

import json
import re
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
DB_PATHS = [
    ROOT / ".wrangler/state/v3/d1/miniflare-D1DatabaseObject/d89bbde8ac0e0751e5abfa98a9cbd8a133e054e784860c3cb4421ec81f66635b.sqlite",
    ROOT / ".wrangler/state/v3/d1",
]
# Fallback: any sqlite in d1 folder
def find_db():
    for p in DB_PATHS:
        if p.is_file():
            return str(p)
        if p.is_dir():
            for f in p.rglob("*.sqlite"):
                return str(f)
    return None

def validate_latex_delimiters(text: str, context: str) -> list[str]:
    errors = []
    if not text:
        return errors
    clean = text.replace(r'\$', '')
    clean_no_double = clean.replace('$$', '##DOUBLE##')
    single_count = clean_no_double.count('$')
    if single_count % 2 != 0:
        errors.append(f"{context}: Unbalanced single $ delimiters ({single_count} found)")
    double_count = clean.count('$$')
    if double_count % 2 != 0:
        errors.append(f"{context}: Unbalanced double $$ delimiters ({double_count} found)")
    return errors

def validate_braces(text: str, context: str) -> list[str]:
    errors = []
    if not text:
        return errors
    open_braces = text.count('{')
    close_braces = text.count('}')
    if open_braces != close_braces:
        errors.append(f"{context}: Unbalanced braces ({{: {open_braces}, }}: {close_braces})")
    return errors

def validate_math_functions(text: str, context: str) -> list[str]:
    errors = []
    if not text:
        return errors
    math_sections = re.findall(r'\$(.*?)\$', text)
    math_funcs = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'exp',
                  'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh']
    for section in math_sections:
        for func in math_funcs:
            pattern = rf'(?<!\\){func}\s*\('
            if re.search(pattern, section):
                errors.append(f"{context}: Unescaped '{func}' in math mode")
                break  # one per section
    return errors

def main():
    db_path = find_db()
    if not db_path:
        print("No D1 database found")
        return

    print("="*70)
    print("DATABASE SOLUTION AUDIT")
    print(f"Database: {db_path}")
    print("="*70)

    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    cur.execute("""
        SELECT id, question_text, solution_steps, answer, techniques, subparts_json,
               topic_id, section, source_exam_year, source_exam_type
        FROM exam_questions
    """)
    rows = cur.fetchall()
    conn.close()

    total = len(rows)
    issues = []
    placeholder_texts = ["parent with subparts", "see solution", "n/a", "[placeholder]", "todo", "tbd"]

    for row in rows:
        qid = row["id"]
        solution = row["solution_steps"] or ""
        answer = row["answer"] or ""
        techniques = row["techniques"] or ""
        subparts = row["subparts_json"]

        # 1. Empty or very short solution
        if len(solution.strip()) < 20:
            issues.append({
                "id": qid,
                "field": "solution_steps",
                "issue": "Empty or very short solution",
                "snippet": repr(solution[:80]) if solution else "(empty)"
            })

        # 2. Placeholder text
        sol_lower = solution.lower()
        for ph in placeholder_texts:
            if ph in sol_lower:
                issues.append({
                    "id": qid,
                    "field": "solution_steps",
                    "issue": f"Placeholder text '{ph}' detected",
                    "snippet": solution[:120] + "..." if len(solution) > 120 else solution
                })
                break

        # 3. LaTeX validation
        for text, field in [(solution, "solution_steps"), (answer, "answer")]:
            if not text:
                continue
            for err in validate_latex_delimiters(text, f"{qid}.{field}"):
                issues.append({"id": qid, "field": field, "issue": err, "snippet": ""})
            for err in validate_braces(text, f"{qid}.{field}"):
                issues.append({"id": qid, "field": field, "issue": err, "snippet": ""})
            for err in validate_math_functions(text, f"{qid}.{field}"):
                issues.append({"id": qid, "field": field, "issue": err, "snippet": ""})

        # 4. Empty answer (skip single-digit numeric answers like "6")
        if len(answer.strip()) < 2 and not answer.strip().isdigit():
            issues.append({
                "id": qid,
                "field": "answer",
                "issue": "Empty or trivial answer",
                "snippet": repr(answer)
            })

        # 4b. Placeholder answer
        ans_lower = answer.lower()
        if any(p in ans_lower for p in ["see solution", "n/a", "tbd", "[placeholder]"]):
            issues.append({
                "id": qid,
                "field": "answer",
                "issue": "Placeholder answer (not actual solution)",
                "snippet": answer[:80]
            })

        # 5. techniques JSON
        if techniques:
            try:
                parsed = json.loads(techniques)
                if not isinstance(parsed, list):
                    issues.append({"id": qid, "field": "techniques", "issue": "techniques should be JSON array", "snippet": techniques[:80]})
            except json.JSONDecodeError as e:
                issues.append({"id": qid, "field": "techniques", "issue": f"Invalid JSON: {e}", "snippet": techniques[:80]})

        # 6. subparts_json
        if subparts:
            try:
                parsed = json.loads(subparts)
                if not isinstance(parsed, list):
                    issues.append({"id": qid, "field": "subparts_json", "issue": "subparts_json should be JSON array", "snippet": str(subparts)[:80]})
            except json.JSONDecodeError as e:
                issues.append({"id": qid, "field": "subparts_json", "issue": f"Invalid JSON: {e}", "snippet": str(subparts)[:80]})

        # 7. Orphan $ (likely typo)
        if solution and solution.count("$") == 1:
            issues.append({"id": qid, "field": "solution_steps", "issue": "Single unpaired $ in solution", "snippet": ""})

        # 8. Plain Unicode √ instead of LaTeX \sqrt{}
        if "√" in solution or "√" in answer:
            issues.append({
                "id": qid,
                "field": "solution_steps" if "√" in solution else "answer",
                "issue": "Plain √ used - use \\sqrt{} for LaTeX",
                "snippet": ""
            })

    # Report
    print(f"\nTotal questions: {total}")
    print(f"Issues found: {len(issues)}\n")

    if not issues:
        print("No issues found.")
        return

    by_id = {}
    for i in issues:
        key = i["id"]
        if key not in by_id:
            by_id[key] = []
        by_id[key].append(i)

    print("ISSUES BY QUESTION:\n")
    for qid in sorted(by_id.keys()):
        items = by_id[qid]
        print(f"  {qid} ({len(items)} issue(s))")
        for item in items:
            print(f"    - {item['field']}: {item['issue']}")
            if item.get("snippet"):
                snip = item["snippet"][:100]
                print(f"      Snippet: {snip}")
        print()

def audit_table_counts(db_path: str) -> None:
    """Check table row counts and referential integrity."""
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()

    tables = [
        "courses", "exams", "topics", "exam_questions",
        "question_patterns", "pattern_workbench_patterns",
        "users", "sessions", "credit_transactions",
    ]
    print("\n" + "=" * 70)
    print("TABLE ROW COUNTS")
    print("=" * 70)
    issues = []
    for t in tables:
        try:
            cur.execute(f"SELECT COUNT(*) FROM {t}")
            cnt = cur.fetchone()[0]
            flag = ""
            if t == "question_patterns" and cnt == 0:
                flag = " ⚠️  EMPTY (run seed-question-patterns-clean.sql)"
                issues.append(f"{t}: 0 rows")
            elif t == "exams" and cnt < 5:
                flag = " ⚠️  Low count"
            elif t == "exam_questions" and cnt < 20:
                flag = " ⚠️  Low count"
            print(f"  {t}: {cnt}{flag}")
        except sqlite3.OperationalError as e:
            print(f"  {t}: table missing? {e}")
            issues.append(f"{t}: {e}")
    conn.close()

    # FK orphan check
    print("\n" + "=" * 70)
    print("REFERENTIAL INTEGRITY (orphaned rows)")
    print("=" * 70)
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    try:
        cur.execute("""
            SELECT eq.id, eq.exam_id FROM exam_questions eq
            LEFT JOIN exams e ON eq.exam_id = e.id WHERE e.id IS NULL
        """)
        orphans = cur.fetchall()
        if orphans:
            for r in orphans:
                print(f"  exam_questions {r[0]} references missing exam {r[1]}")
            issues.append("orphaned exam_questions (bad exam_id)")
        else:
            print("  exam_questions → exams: OK")
        cur.execute("""
            SELECT eq.id, eq.topic_id FROM exam_questions eq
            LEFT JOIN topics t ON eq.topic_id = t.id WHERE t.id IS NULL
        """)
        orphans = cur.fetchall()
        if orphans:
            for r in orphans:
                print(f"  exam_questions {r[0]} references missing topic {r[1]}")
            issues.append("orphaned exam_questions (bad topic_id)")
        else:
            print("  exam_questions → topics: OK")
    except sqlite3.OperationalError as e:
        print(f"  Error: {e}")
    conn.close()

    if issues:
        print("\n⚠️  Issues found:", issues)
    else:
        print("\n✅ No referential integrity issues")


if __name__ == "__main__":
    main()
    db_path = find_db()
    if db_path:
        audit_table_counts(db_path)
