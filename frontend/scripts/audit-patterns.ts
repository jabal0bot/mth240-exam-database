#!/usr/bin/env node
/**
 * Pattern LaTeX Audit Script
 *
 * Audits patterns.json for LaTeX malformations in:
 * - canonical_form_latex fields
 * - identification_signal fields
 * - Any other LaTeX content
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Types
interface Pattern {
  id: string;
  name: string;
  description?: string;
  canonical_form_latex?: string;
  identification_signal?: string;
  frequency?: string;
  strategy?: Record<string, string>;
  exam_references?: string[];
  related_techniques?: string[];
}

interface PatternsData {
  course_code: string;
  analysis_version: string;
  generated_date: string;
  patterns: Pattern[];
}

interface Issue {
  patternId: string;
  field: string;
  content: string;
  issue: string;
  severity: 'error' | 'warning' | 'info';
}

function findLaTeXIssues(pattern: Pattern): Issue[] {
  const issues: Issue[] = [];

  // Check canonical_form_latex
  if (pattern.canonical_form_latex) {
    const latex = pattern.canonical_form_latex;

    // Check for unclosed math mode
    const openDollars = (latex.match(/\$/g) || []).length;
    if (openDollars % 2 !== 0) {
      issues.push({
        patternId: pattern.id,
        field: 'canonical_form_latex',
        content: latex,
        issue: `Unclosed math mode: odd number of $ (${openDollars})`,
        severity: 'error'
      });
    }

    // Check for empty math mode
    if (latex.match(/\$\s*\$/)) {
      issues.push({
        patternId: pattern.id,
        field: 'canonical_form_latex',
        content: latex,
        issue: 'Empty math mode detected',
        severity: 'warning'
      });
    }

    // Check for mismatched braces (basic check)
    const openBraces = (latex.match(/\{/g) || []).length;
    const closeBraces = (latex.match(/\}/g) || []).length;
    if (openBraces !== closeBraces) {
      issues.push({
        patternId: pattern.id,
        field: 'canonical_form_latex',
        content: latex,
        issue: `Mismatched braces: ${openBraces} opening, ${closeBraces} closing`,
        severity: 'error'
      });
    }

    // Check for invalid command patterns
    const invalidCmds = latex.match(/\\[0-9]/g);
    if (invalidCmds) {
      issues.push({
        patternId: pattern.id,
        field: 'canonical_form_latex',
        content: latex,
        issue: `Invalid command pattern (backslash followed by number): ${invalidCmds.join(', ')}`,
        severity: 'error'
      });
    }

    // Check for potential frac issues
    const fracMatches = latex.match(new RegExp(String.raw`\\frac\\s*(?!\\{).`, 'g'));
    if (fracMatches) {
      issues.push({
        patternId: pattern.id,
        field: 'canonical_form_latex',
        content: latex,
        issue: `\\frac may be missing braces: ${fracMatches.join(', ')}`,
        severity: 'warning'
      });
    }

    // Check for potential sqrt issues
    const sqrtMatches = latex.match(new RegExp(String.raw`\\sqrt\\s+(?!\\{|\\[).`, 'g'));
    if (sqrtMatches) {
      issues.push({
        patternId: pattern.id,
        field: 'canonical_form_latex',
        content: latex,
        issue: `\\sqrt may be missing braces: ${sqrtMatches.join(', ')}`,
        severity: 'warning'
      });
    }

    // Check for double backslash issues (line breaks in math mode)
    if (latex.match(/\$[^$]*\\\\[^$]*\$/)) {
      issues.push({
        patternId: pattern.id,
        field: 'canonical_form_latex',
        content: latex,
        issue: 'Double backslash (\\\\) inside inline math mode may cause issues',
        severity: 'warning'
      });
    }

    // Check for commands without backslash (common typo)
    const commandsWithoutSlash = latex.match(/(?<!\\)(?:frac|sqrt|int|sum|prod|lim|sin|cos|tan)(?=\s|\{|$)/g);
    if (commandsWithoutSlash) {
      issues.push({
        patternId: pattern.id,
        field: 'canonical_form_latex',
        content: latex,
        issue: `Possible missing backslash before command: ${commandsWithoutSlash.join(', ')}`,
        severity: 'warning'
      });
    }

    // Check for unescaped special characters outside math mode
    const outsideMath = latex.split('$').filter((_, i) => i % 2 === 0).join('');
    if (outsideMath.match(/[_^&%#]/)) {
      issues.push({
        patternId: pattern.id,
        field: 'canonical_form_latex',
        content: latex,
        issue: 'Special LaTeX characters (_ ^ & % #) outside math mode may need escaping',
        severity: 'info'
      });
    }
  }

  // Check identification_signal
  if (pattern.identification_signal) {
    const signal = pattern.identification_signal;

    // Check for unclosed math mode in identification_signal
    const openDollars = (signal.match(/\$/g) || []).length;
    if (openDollars % 2 !== 0) {
      issues.push({
        patternId: pattern.id,
        field: 'identification_signal',
        content: signal,
        issue: `Unclosed math mode: odd number of $ (${openDollars})`,
        severity: 'error'
      });
    }

    // Check for mismatched braces
    const openBraces = (signal.match(/\{/g) || []).length;
    const closeBraces = (signal.match(/\}/g) || []).length;
    if (openBraces !== closeBraces) {
      issues.push({
        patternId: pattern.id,
        field: 'identification_signal',
        content: signal,
        issue: `Mismatched braces: ${openBraces} opening, ${closeBraces} closing`,
        severity: 'error'
      });
    }

    // Check for common typos in math mode
    const mathTypos = signal.match(/\$[^$]*(?:squrt|fract|intt|inftty|pii)[^$]*\$/gi);
    if (mathTypos) {
      issues.push({
        patternId: pattern.id,
        field: 'identification_signal',
        content: signal,
        issue: `Possible typo in math mode: ${mathTypos.join(', ')}`,
        severity: 'warning'
      });
    }
  }

  // Check strategy steps for LaTeX issues
  if (pattern.strategy) {
    Object.entries(pattern.strategy).forEach(([stepKey, stepValue]) => {
      const openDollars = (stepValue.match(/\$/g) || []).length;
      if (openDollars % 2 !== 0) {
        issues.push({
          patternId: pattern.id,
          field: `strategy.${stepKey}`,
          content: stepValue,
          issue: `Unclosed math mode: odd number of $ (${openDollars})`,
          severity: 'error'
        });
      }

      const openBraces = (stepValue.match(/\{/g) || []).length;
      const closeBraces = (stepValue.match(/\}/g) || []).length;
      if (openBraces !== closeBraces) {
        issues.push({
          patternId: pattern.id,
          field: `strategy.${stepKey}`,
          content: stepValue,
          issue: `Mismatched braces: ${openBraces} opening, ${closeBraces} closing`,
          severity: 'error'
        });
      }
    });
  }

  return issues;
}

function generateReport(issues: Issue[], patterns: Pattern[]): string {
  const timestamp = new Date().toISOString();
  const errorCount = issues.filter(i => i.severity === 'error').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;
  const infoCount = issues.filter(i => i.severity === 'info').length;

  let report = `# Pattern LaTeX Audit Report\n\n`;
  report += `**Generated:** ${timestamp}\n`;
  report += `**Patterns Audited:** ${patterns.length}\n\n`;

  report += `## Summary\n\n`;
  report += `- **Errors:** ${errorCount}\n`;
  report += `- **Warnings:** ${warningCount}\n`;
  report += `- **Info:** ${infoCount}\n`;
  report += `- **Total Issues:** ${issues.length}\n\n`;

  if (issues.length === 0) {
    report += `## Result: NO ISSUES FOUND\n\n`;
    report += `All LaTeX content in patterns.json passed validation.\n`;
    report += `All math modes are properly closed, braces are balanced, and no obvious malformations were detected.\n\n`;

    // List all patterns checked
    report += `### Patterns Checked\n\n`;
    patterns.forEach(pattern => {
      report += `- **${pattern.id}**: ${pattern.name}\n`;
      report += `  - canonical_form_latex: ${pattern.canonical_form_latex ? '✓ Present' : '✗ Missing'}\n`;
      report += `  - identification_signal: ${pattern.identification_signal ? '✓ Present' : '✗ Missing'}\n`;
    });

    return report;
  }

  // Group issues by severity
  report += `## Issues by Severity\n\n`;

  if (errorCount > 0) {
    report += `### Errors (${errorCount})\n\n`;
    issues.filter(i => i.severity === 'error').forEach(issue => {
      report += `#### ${issue.patternId} - ${issue.field}\n\n`;
      report += `- **Issue:** ${issue.issue}\n`;
      report += `- **Content:** \`${issue.content}\`\n\n`;
    });
  }

  if (warningCount > 0) {
    report += `### Warnings (${warningCount})\n\n`;
    issues.filter(i => i.severity === 'warning').forEach(issue => {
      report += `#### ${issue.patternId} - ${issue.field}\n\n`;
      report += `- **Issue:** ${issue.issue}\n`;
      report += `- **Content:** \`${issue.content}\`\n\n`;
    });
  }

  if (infoCount > 0) {
    report += `### Info (${infoCount})\n\n`;
    issues.filter(i => i.severity === 'info').forEach(issue => {
      report += `#### ${issue.patternId} - ${issue.field}\n\n`;
      report += `- **Issue:** ${issue.issue}\n`;
      report += `- **Content:** \`${issue.content}\`\n\n`;
    });
  }

  // Recommendations
  report += `## Recommended Fixes\n\n`;

  const patternsWithErrors = new Set(issues.filter(i => i.severity === 'error').map(i => i.patternId));
  if (patternsWithErrors.size > 0) {
    report += `### Critical Fixes Required\n\n`;
    report += `The following patterns have errors that must be fixed:\n\n`;
    patternsWithErrors.forEach(id => {
      report += `- \`${id}\`\n`;
    });
    report += `\n`;
  }

  report += `### Common Fix Patterns\n\n`;
  report += `1. **Unclosed math mode:** Ensure all \`$\` have matching pairs\n`;
  report += `2. **Mismatched braces:** Count opening \`{\` and closing \`}\` braces\n`;
  report += `3. **Missing backslash:** Commands like \`frac\`, \`sqrt\` need \\\\ prefix\n`;
  report += `4. **Empty math mode:** Remove \`$$\` or \`$ $\` with nothing inside\n\n`;

  return report;
}

function main() {
  const patternsPath = path.join(__dirname, '..', 'src', 'data', 'patterns.json');
  const outputPath = path.join(__dirname, '..', '..', 'test-results', 'pattern-audit-report.md');

  console.log('Reading patterns.json...');

  if (!fs.existsSync(patternsPath)) {
    console.error(`Error: Could not find patterns.json at ${patternsPath}`);
    process.exit(1);
  }

  const data: PatternsData = JSON.parse(fs.readFileSync(patternsPath, 'utf-8'));

  console.log(`Found ${data.patterns.length} patterns to audit`);

  const allIssues: Issue[] = [];

  data.patterns.forEach(pattern => {
    const issues = findLaTeXIssues(pattern);
    allIssues.push(...issues);
  });

  console.log(`Found ${allIssues.length} issues`);
  console.log(`  - Errors: ${allIssues.filter(i => i.severity === 'error').length}`);
  console.log(`  - Warnings: ${allIssues.filter(i => i.severity === 'warning').length}`);
  console.log(`  - Info: ${allIssues.filter(i => i.severity === 'info').length}`);

  const report = generateReport(allIssues, data.patterns);

  // Ensure output directory exists
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(outputPath, report);
  console.log(`\nReport written to: ${outputPath}`);

  // Exit with error code if there are errors
  const errorCount = allIssues.filter(i => i.severity === 'error').length;
  if (errorCount > 0) {
    console.log(`\n${errorCount} error(s) found. Please review the report.`);
    process.exit(1);
  }
}

main();
