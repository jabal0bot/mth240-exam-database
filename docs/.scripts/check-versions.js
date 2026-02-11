const fs = require('fs');

const packageJson = JSON.parse(fs.readFileSync('frontend/package.json', 'utf8'));
const techStack = fs.readFileSync('docs/TECH_STACK.md', 'utf8');

const deps = ['gsap', 'lucide-react', 'framer-motion'];
let errors = 0;

deps.forEach(dep => {
  const pkgVersion = packageJson.dependencies[dep];
  // Match the dependency name followed by optional characters and a version pattern
  const techMatch = techStack.match(new RegExp(`${dep}[^0-9]*\\^?([0-9]+\\.[0-9]+\\.[0-9]+)`));
  if (techMatch) {
    const techVersion = techMatch[1];
    const pkgVersionClean = pkgVersion.replace('^', '');
    if (!techVersion.startsWith(pkgVersionClean)) {
      console.error(`Version mismatch: ${dep} - package.json: ${pkgVersionClean}, TECH_STACK.md: ${techVersion}`);
      errors++;
    }
  } else {
    console.error(`Could not find version for ${dep} in TECH_STACK.md`);
    errors++;
  }
});

process.exit(errors > 0 ? 1 : 0);
