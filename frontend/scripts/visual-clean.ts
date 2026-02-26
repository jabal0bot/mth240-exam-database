import * as fs from 'fs';
import * as path from 'path';
import { getVisualOutputRoot } from '../automated-tests/visual/utils/manifest';

const root = getVisualOutputRoot();
const authFile = path.join(process.cwd(), 'playwright', '.auth', 'seeded-user.json');
const artifacts = path.join(process.cwd(), 'test-results', 'visual', '.playwright-artifacts');

fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(root, { recursive: true });
fs.rmSync(authFile, { force: true });
fs.rmSync(artifacts, { recursive: true, force: true });

console.log(`Cleaned visual output root: ${root}`);
