import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');
const techniquesDir = path.resolve(frontendRoot, 'src', 'data', 'techniques');

// Minimal structural schema: ensures top-level keys and basic types exist.
const techniqueSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  recognition: z.unknown(),
  algorithm: z.unknown(),
  workedExamples: z.array(z.unknown()),
  // Allow additional fields without restriction, but we still want these anchors present.
}).passthrough();

function main() {
  if (!fs.existsSync(techniquesDir)) {
    console.error(`Techniques directory not found: ${techniquesDir}`);
    process.exit(1);
  }

  const files = fs.readdirSync(techniquesDir).filter((f) => f.endsWith('.json'));
  let ok = true;

  for (const file of files) {
    const fullPath = path.join(techniquesDir, file);
    try {
      const raw = fs.readFileSync(fullPath, 'utf8');
      const json = JSON.parse(raw);
      techniqueSchema.parse(json);
      console.log(`OK  ${file}`);
    } catch (err) {
      ok = false;
      console.error(`ERR ${file}`);
      console.error(err);
    }
  }

  if (!ok) {
    process.exit(1);
  } else {
    console.log('All technique JSON files validated successfully.');
  }
}

main();

