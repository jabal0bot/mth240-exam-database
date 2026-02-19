import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');
const patternsDir = path.resolve(frontendRoot, 'src', 'features', 'pattern-tutor', 'content', 'db');

// Minimal schema for frontend pattern-tutor DB patterns.
const patternSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  canonical_form_latex: z.string(),
  identification_signal: z.string(),
  frequency: z.string().optional(),
  strategy: z.record(z.string(), z.string()).optional(),
  exam_references: z.array(z.string()).optional(),
}).passthrough();

function main() {
  if (!fs.existsSync(patternsDir)) {
    console.error(`Pattern DB directory not found: ${patternsDir}`);
    process.exit(1);
  }

  const files = fs.readdirSync(patternsDir).filter((f) => f.endsWith('.json'));
  let ok = true;

  for (const file of files) {
    const fullPath = path.join(patternsDir, file);
    try {
      const raw = fs.readFileSync(fullPath, 'utf8');
      const json = JSON.parse(raw);
      const arr = z.array(patternSchema).parse(json);
      console.log(`OK  ${file} (${arr.length} patterns)`);
    } catch (err) {
      ok = false;
      console.error(`ERR ${file}`);
      console.error(err);
    }
  }

  if (!ok) {
    process.exit(1);
  } else {
    console.log('All pattern JSON files validated successfully.');
  }
}

main();

