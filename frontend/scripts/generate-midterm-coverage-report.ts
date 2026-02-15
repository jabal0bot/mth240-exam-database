import fs from 'node:fs';
import path from 'node:path';
import {
  MIDTERM_CONTENT_COVERAGE_MAP,
  REQUIRED_MIDTERM_BLOCK_PATHS,
} from '../src/data/midtermContentCoverageMap';

const outputPath = path.resolve(process.cwd(), 'coverageReport.json');

const report = {
  generatedAt: new Date().toISOString(),
  requiredBlockCount: REQUIRED_MIDTERM_BLOCK_PATHS.length,
  mappedBlockCount: MIDTERM_CONTENT_COVERAGE_MAP.length,
  requiredBlocks: REQUIRED_MIDTERM_BLOCK_PATHS,
  mappedBlocks: MIDTERM_CONTENT_COVERAGE_MAP,
};

fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
console.log(`coverage report written to ${outputPath}`);
