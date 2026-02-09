#!/usr/bin/env node
/**
 * Fix LaTeX in patterns.json
 *
 * Properly wraps math expressions in $...$ delimiters
 * while correctly escaping backslashes for JSON.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const patternsPath = path.join(__dirname, '..', 'src', 'data', 'patterns.json');

// Read the current file
const content = fs.readFileSync(patternsPath, 'utf8');
const data = JSON.parse(content);

// Function to escape LaTeX commands in text
function wrapLatex(text) {
  // Don't wrap if already wrapped
  if (text.includes('$')) {
    return text;
  }

  // Replace standalone LaTeX commands with wrapped versions
  // Match \command{...} or \command(...)
  let result = text;

  // List of LaTeX commands to wrap
  const commands = ['sqrt', 'ln', 'log', 'int', 'lim', 'frac', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot'];

  for (const cmd of commands) {
    // Match \cmd{...} or \cmd(
    const regex = new RegExp(`\\\\${cmd}(?={|\\()`, 'g');
    result = result.replace(regex, `$$\\\\${cmd}$1`);
  }

  return result;
}

// Fix each pattern
for (const pattern of data.patterns) {
  // Fix identification_signal
  if (pattern.identification_signal) {
    // For now, just keep as-is since it has \sqrt{x} which is meant to be rendered
    // The issue is these need $...$ delimiters
    const text = pattern.identification_signal;

    // Replace \sqrt{x} with $\\sqrt{x}$ (properly escaped for JSON)
    pattern.identification_signal = text
      .replace(/\\sqrt\{([^}]+)\}/g, '$\\\\sqrt{$1}$')
      .replace(/\\ln\(([^)]+)\)/g, '$\\\\ln($1)$')
      .replace(/\bln\(([^)]+)\)/g, '$\\\\ln($1)$');
  }

  // Fix strategy steps
  if (pattern.strategy) {
    for (const [key, value] of Object.entries(pattern.strategy)) {
      let newValue = value;

      // Replace common LaTeX patterns with properly delimited versions
      newValue = newValue
        // Integrals: \int ... dx -> $\int ... \, dx$
        .replace(/\\int\s+([^\s]+)\s+([^\s]+)\s+(?:d[xyt])/g, '$\\\\int $1 $2 $3$')
        // Limits: \lim_{...} -> $\lim_{...}$
        .replace(/\\lim_\{([^}]+)\}/g, '$\\\\lim_{$1}$')
        // Square roots: \sqrt{...} -> $\sqrt{...}$
        .replace(/\\sqrt\{([^}]+)\}/g, '$\\\\sqrt{$1}$')
        // Trig with powers: \tan^2(x) -> $\tan^2(x)$
        .replace(/\\(tan|sin|cos|sec|csc|cot)\^?(\d*)\(([^)]+)\)/g, '$$$$\\\\$1^$2($3)$$')
        // Simple trig without parens but followed by content
        .replace(/\\(tan|sin|cos|sec|csc|cot)\^?\d*\b/g, '$$$$\\\\$&$$')
        // Log functions: \ln(x) -> $\ln(x)$
        .replace(/\\ln\(([^)]+)\)/g, '$\\\\ln($1)$')
        // Fractions: \frac{...}{...} -> $\frac{...}{...}$
        .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$\\\\frac{$1}{$2}$')
        // Differentials: dx, dy, etc preceded by space
        .replace(/\s(dx|dy|dt|du)\b/g, ' $\\\\,$1$');

      pattern.strategy[key] = newValue;
    }
  }
}

// Write back with proper formatting
fs.writeFileSync(patternsPath, JSON.stringify(data, null, 2));
console.log('Fixed patterns.json LaTeX formatting');
