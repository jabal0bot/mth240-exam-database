import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateTopicContent } from '../src/components/TopicBriefing/schemas';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');
const topicDir = path.resolve(frontendRoot, '..', 'topic analysis data');

function main() {
  if (!fs.existsSync(topicDir)) {
    console.error(`Topic directory not found: ${topicDir}`);
    process.exit(1);
  }

  const files = fs.readdirSync(topicDir).filter((f) => f.endsWith('.json'));
  let ok = true;

  for (const file of files) {
    const fullPath = path.join(topicDir, file);
    try {
      const raw = fs.readFileSync(fullPath, 'utf8');
      const json = JSON.parse(raw);
      validateTopicContent(json);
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
    console.log('All topic analysis JSON files validated successfully.');
  }
}

main();

