#!/usr/bin/env node
/**
 * LaTeX Audit Script for Technique JSON Files
 * Checks for common LaTeX malformations in technique content
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Issue {
  file: string;
  line: number;
  column: number;
  type: 'error' | 'warning';
  message: string;
  context: string;
  suggestedFix?: string;
}

interface FileResult {
  file: string;
  issueCount: number;
  errorCount: number;
  warningCount: number;
  issues: Issue[];
}

// Patterns to check for LaTeX malformations
// In JSON files, backslashes are escaped as \\ so \\frac appears as \\frac in the raw text
// We need to check for truly missing backslashes (e.g., "frac{" instead of "\\frac{")
const LATEX_PATTERNS = [
  // CRITICAL: These look for truly missing backslashes
  // In raw JSON: \\frac is correct, frac{ is wrong
  {
    name: 'Missing backslash on frac',
    pattern: /(?<!\\)frac\{/g,  // frac{ not preceded by \
    type: 'error' as const,
    message: 'Found "frac{" without backslash - should be "\\frac{"',
    fix: (match: string) => '\\' + match
  },
  {
    name: 'Missing backslash on sqrt',
    pattern: /(?<!\\)sqrt\{/g,
    type: 'error' as const,
    message: 'Found "sqrt{" without backslash - should be "\\sqrt{"',
    fix: (match: string) => '\\' + match
  },
  {
    name: 'Missing backslash on int',
    pattern: /(?<!\\)int(?=\s|_|\^|$)/g,  // int not preceded by \
    type: 'error' as const,
    message: 'Found "int" without backslash - should be "\\int"',
    fix: (match: string) => '\\' + match
  },

  // Warnings for trig/log functions without backslash
  {
    name: 'Missing backslash on sin',
    pattern: /(?<!\\)sin\s*\(/g,
    type: 'warning' as const,
    message: 'Found "sin(" without backslash - should be "\\sin(" in math mode',
    fix: (match: string) => match.replace('sin', '\\sin')
  },
  {
    name: 'Missing backslash on cos',
    pattern: /(?<!\\)cos\s*\(/g,
    type: 'warning' as const,
    message: 'Found "cos(" without backslash - should be "\\cos(" in math mode',
    fix: (match: string) => match.replace('cos', '\\cos')
  },
  {
    name: 'Missing backslash on tan',
    pattern: /(?<!\\)tan\s*\(/g,
    type: 'warning' as const,
    message: 'Found "tan(" without backslash - should be "\\tan(" in math mode',
    fix: (match: string) => match.replace('tan', '\\tan')
  },
  {
    name: 'Missing backslash on ln',
    pattern: /(?<!\\)ln\s*\(/g,
    type: 'warning' as const,
    message: 'Found "ln(" without backslash - should be "\\ln(" in math mode',
    fix: (match: string) => match.replace('ln', '\\ln')
  },
  {
    name: 'Missing backslash on log',
    pattern: /(?<!\\)log\s*\(/g,
    type: 'warning' as const,
    message: 'Found "log(" without backslash - should be "\\log(" in math mode',
    fix: (match: string) => match.replace('log', '\\log')
  },
  {
    name: 'Missing backslash on arctan',
    pattern: /(?<!\\)arctan/g,
    type: 'warning' as const,
    message: 'Found "arctan" without backslash - should be "\\arctan"',
    fix: (match: string) => '\\' + match
  },
  {
    name: 'Missing backslash on arcsin',
    pattern: /(?<!\\)arcsin/g,
    type: 'warning' as const,
    message: 'Found "arcsin" without backslash - should be "\\arcsin"',
    fix: (match: string) => '\\' + match
  },
  {
    name: 'Missing backslash on arccos',
    pattern: /(?<!\\)arccos/g,
    type: 'warning' as const,
    message: 'Found "arccos" without backslash - should be "\\arccos"',
    fix: (match: string) => '\\' + match
  },

  // Check for unclosed math delimiters (very long $...$ expressions)
  {
    name: 'Potential unclosed math delimiter',
    pattern: /\$[^$]{300,}\$/g,
    type: 'warning' as const,
    message: 'Very long math expression - check for unclosed delimiters',
    fix: undefined
  },

  // Check for LaTeX commands with empty arguments
  {
    name: 'Empty LaTeX argument (frac)',
    pattern: /\\frac\{\s*\}/g,
    type: 'error' as const,
    message: '\\frac{} has empty numerator',
    fix: undefined
  },
  {
    name: 'Empty LaTeX argument (sqrt)',
    pattern: /\\sqrt\{\s*\}/g,
    type: 'error' as const,
    message: '\\sqrt{} has empty argument',
    fix: undefined
  }
];

function findLineAndColumn(content: string, index: number): { line: number; column: number } {
  const lines = content.substring(0, index).split('\n');
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1
  };
}

function getContext(content: string, index: number, radius: number = 40): string {
  const start = Math.max(0, index - radius);
  const end = Math.min(content.length, index + radius);
  return content.substring(start, end).replace(/\n/g, ' ');
}

function auditFile(filePath: string): FileResult {
  const content = fs.readFileSync(filePath, 'utf-8');
  const fileName = path.basename(filePath);
  const issues: Issue[] = [];

  // Check each pattern
  for (const pattern of LATEX_PATTERNS) {
    const regex = new RegExp(pattern.pattern.source, 'g');
    let match;

    while ((match = regex.exec(content)) !== null) {
      const { line, column } = findLineAndColumn(content, match.index);
      const context = getContext(content, match.index);

      // Skip if this looks like it's inside a JSON escape sequence
      if (content.substring(Math.max(0, match.index - 2), match.index) === '\\"') {
        continue;
      }

      // Skip if this is part of a LaTeX command that already has backslash
      if (match[0].startsWith('\\')) {
        continue;
      }

      issues.push({
        file: fileName,
        line,
        column,
        type: pattern.type,
        message: pattern.message,
        context: `...${context}...`,
        suggestedFix: pattern.fix ? pattern.fix(match[0]) : undefined
      });
    }
  }

  // Additional structural checks
  // Check for unbalanced braces in math expressions
  const mathExpressions = content.match(/\$[^$]+\$/g) || [];
  for (const expr of mathExpressions) {
    const openBraces = (expr.match(/\{/g) || []).length;
    const closeBraces = (expr.match(/\}/g) || []).length;
    if (openBraces !== closeBraces) {
      const index = content.indexOf(expr);
      const { line, column } = findLineAndColumn(content, index);
      issues.push({
        file: fileName,
        line,
        column,
        type: 'error',
        message: `Unbalanced braces in math expression: ${openBraces} opening, ${closeBraces} closing`,
        context: getContext(content, index, 30)
      });
    }
  }

  // Check for common typos in LaTeX commands
  const typoPatterns = [
    { pattern: /\\int_{\s*}/g, message: 'Empty subscript on \\int' },
    { pattern: /\\frac{\s*}{/g, message: 'Empty numerator in \\frac' },
    { pattern: /\\frac{[^}]+}{\s*}/g, message: 'Empty denominator in \\frac' },
    { pattern: /\\sqrt{\s*}/g, message: 'Empty argument in \\sqrt' }
  ];

  for (const typo of typoPatterns) {
    const regex = new RegExp(typo.pattern.source, 'g');
    let match;
    while ((match = regex.exec(content)) !== null) {
      const { line, column } = findLineAndColumn(content, match.index);
      issues.push({
        file: fileName,
        line,
        column,
        type: 'warning',
        message: typo.message,
        context: getContext(content, match.index, 30)
      });
    }
  }

  const errorCount = issues.filter(i => i.type === 'error').length;
  const warningCount = issues.filter(i => i.type === 'warning').length;

  return {
    file: fileName,
    issueCount: issues.length,
    errorCount,
    warningCount,
    issues
  };
}

function generateReport(results: FileResult[]): string {
  const totalFiles = results.length;
  const filesWithIssues = results.filter(r => r.issueCount > 0);
  const totalIssues = results.reduce((sum, r) => sum + r.issueCount, 0);
  const totalErrors = results.reduce((sum, r) => sum + r.errorCount, 0);
  const totalWarnings = results.reduce((sum, r) => sum + r.warningCount, 0);

  let report = `# Technique JSON LaTeX Audit Report\n\n`;
  report += `**Generated:** ${new Date().toISOString()}\n\n`;

  // Executive Summary
  report += `## Executive Summary\n\n`;
  report += `| Metric | Count |\n`;
  report += `|--------|-------|\n`;
  report += `| Total Files Audited | ${totalFiles} |\n`;
  report += `| Files with Issues | ${filesWithIssues.length} |\n`;
  report += `| Total Issues Found | ${totalIssues} |\n`;
  report += `| Errors | ${totalErrors} |\n`;
  report += `| Warnings | ${totalWarnings} |\n\n`;

  // Severity Assessment
  if (totalErrors === 0 && totalWarnings === 0) {
    report += `## Status: PASSED\n\n`;
    report += `No LaTeX malformations detected in any technique JSON files.\n\n`;
  } else if (totalErrors === 0) {
    report += `## Status: PASSED (with warnings)\n\n`;
    report += `No critical LaTeX errors found. ${totalWarnings} warning(s) detected that may need review.\n\n`;
  } else {
    report += `## Status: FAILED\n\n`;
    report += `${totalErrors} error(s) found that require immediate attention.\n\n`;
  }

  // Summary Table by File
  report += `## File Summary\n\n`;
  report += `| File | Issues | Errors | Warnings | Status |\n`;
  report += `|------|--------|--------|----------|--------|\n`;

  for (const result of results.sort((a, b) => b.issueCount - a.issueCount)) {
    const status = result.issueCount === 0 ? 'OK' : (result.errorCount > 0 ? 'FAIL' : 'WARN');
    report += `| ${result.file} | ${result.issueCount} | ${result.errorCount} | ${result.warningCount} | ${status} |\n`;
  }

  report += `\n`;

  // Detailed Issues
  if (filesWithIssues.length > 0) {
    report += `## Detailed Findings\n\n`;

    for (const result of filesWithIssues) {
      report += `### ${result.file}\n\n`;

      if (result.issues.length === 0) {
        report += `No issues found.\n\n`;
        continue;
      }

      for (const issue of result.issues) {
        report += `**${issue.type.toUpperCase()}** (Line ${issue.line}, Col ${issue.column})\n\n`;
        report += `- **Message:** ${issue.message}\n`;
        report += `- **Context:** \`${issue.context}\`\n`;
        if (issue.suggestedFix) {
          report += `- **Suggested Fix:** Replace with \`${issue.suggestedFix}\`\n`;
        }
        report += `\n`;
      }
    }
  }

  // Recommendations
  if (totalIssues > 0) {
    report += `## Recommendations\n\n`;

    if (totalErrors > 0) {
      report += `### Critical Fixes Required\n\n`;
      report += `1. Fix all missing backslash errors (\\frac, \\sqrt, \\int) immediately\n`;
      report += `2. Check for unbalanced braces in math expressions\n`;
      report += `3. Verify all LaTeX commands have proper arguments\n\n`;
    }

    if (totalWarnings > 0) {
      report += `### Suggested Improvements\n\n`;
      report += `1. Add backslashes to trig functions (\\sin, \\cos, \\tan) for proper formatting\n`;
      report += `2. Add backslashes to logarithmic functions (\\ln, \\log)\n`;
      report += `3. Review long math expressions for potential delimiter issues\n\n`;
    }
  }

  // Common Patterns Section
  report += `## Audit Patterns Checked\n\n`;
  report += `The following patterns were checked during the audit:\n\n`;
  report += `### Critical Errors\n`;
  report += `- Missing backslash before: frac, sqrt, int\n`;
  report += `- LaTeX commands without required braces\n`;
  report += `- Unbalanced braces in math expressions\n\n`;
  report += `### Warnings\n`;
  report += `- Trig functions without backslash: sin, cos, tan\n`;
  report += `- Log functions without backslash: ln, log\n`;
  report += `- Inverse trig functions without backslash: arctan, arcsin, arccos\n`;
  report += `- Very long math expressions (possible unclosed delimiters)\n`;
  report += `- Empty arguments in LaTeX commands\n\n`;

  return report;
}

function main() {
  const techniquesDir = path.join(__dirname, '..', 'src', 'data', 'techniques');

  if (!fs.existsSync(techniquesDir)) {
    console.error(`Error: Techniques directory not found: ${techniquesDir}`);
    process.exit(1);
  }

  const files = fs.readdirSync(techniquesDir)
    .filter(f => f.startsWith('technique-') && f.endsWith('.json'))
    .sort();

  console.log(`Auditing ${files.length} technique JSON files...\n`);

  const results: FileResult[] = [];

  for (const file of files) {
    const filePath = path.join(techniquesDir, file);
    const result = auditFile(filePath);
    results.push(result);

    if (result.issueCount > 0) {
      console.log(`${file}: ${result.issueCount} issues (${result.errorCount} errors, ${result.warningCount} warnings)`);
    } else {
      console.log(`${file}: OK`);
    }
  }

  // Generate and save report
  const report = generateReport(results);

  const testResultsDir = path.join(__dirname, '..', '..', 'test-results');
  if (!fs.existsSync(testResultsDir)) {
    fs.mkdirSync(testResultsDir, { recursive: true });
  }

  const reportPath = path.join(testResultsDir, 'technique-audit-report.md');
  fs.writeFileSync(reportPath, report);

  console.log(`\nAudit complete!`);
  console.log(`Report saved to: ${reportPath}`);

  // Summary
  const totalErrors = results.reduce((sum, r) => sum + r.errorCount, 0);
  const totalWarnings = results.reduce((sum, r) => sum + r.warningCount, 0);

  console.log(`\nSummary:`);
  console.log(`- Files audited: ${results.length}`);
  console.log(`- Files with issues: ${results.filter(r => r.issueCount > 0).length}`);
  console.log(`- Total errors: ${totalErrors}`);
  console.log(`- Total warnings: ${totalWarnings}`);

  if (totalErrors > 0) {
    console.log(`\nStatus: FAILED - Errors found that require attention`);
    process.exit(1);
  } else if (totalWarnings > 0) {
    console.log(`\nStatus: PASSED with warnings`);
    process.exit(0);
  } else {
    console.log(`\nStatus: PASSED - No issues found`);
    process.exit(0);
  }
}

main();
