import * as fs from 'fs';
import * as path from 'path';

export interface StepMetadata {
  stepNumber: number;
  description: string;
  timestamp: string;
  viewport: 'desktop' | 'mobile';
  url?: string;
  screenshotPath: string;
}

export interface TestSession {
  testName: string;
  startTime: string;
  endTime?: string;
  viewport: 'desktop' | 'mobile';
  steps: StepMetadata[];
  status: 'running' | 'completed' | 'failed';
  error?: string;
}

export class StateRecorder {
  private session: TestSession;
  private outputDir: string;

  constructor(testName: string, viewport: 'desktop' | 'mobile', outputDir: string = 'test-results') {
    this.session = {
      testName,
      startTime: new Date().toISOString(),
      viewport,
      steps: [],
      status: 'running',
    };
    this.outputDir = outputDir;
  }

  /**
   * Record a step
   */
  recordStep(
    stepNumber: number,
    description: string,
    screenshotPath: string,
    url?: string
  ): void {
    const step: StepMetadata = {
      stepNumber,
      description,
      timestamp: new Date().toISOString(),
      viewport: this.session.viewport,
      url,
      screenshotPath,
    };

    this.session.steps.push(step);
    console.log(`[StateRecorder] Step ${stepNumber}: ${description}`);
  }

  /**
   * Mark session as completed
   */
  complete(): void {
    this.session.endTime = new Date().toISOString();
    this.session.status = 'completed';
    this.save();
  }

  /**
   * Mark session as failed
   */
  fail(error: string): void {
    this.session.endTime = new Date().toISOString();
    this.session.status = 'failed';
    this.session.error = error;
    this.save();
  }

  /**
   * Save session metadata to JSON
   */
  save(): void {
    const outputPath = path.join(
      this.outputDir,
      this.session.testName,
      this.session.viewport,
      'metadata.json'
    );

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(this.session, null, 2));

    console.log(`[StateRecorder] Saved metadata to ${outputPath}`);
  }

  /**
   * Get current session
   */
  getSession(): TestSession {
    return { ...this.session };
  }

  /**
   * Generate markdown summary
   */
  generateMarkdown(): string {
    const { testName, startTime, endTime, viewport, steps, status } = this.session;

    const duration = endTime
      ? new Date(endTime).getTime() - new Date(startTime).getTime()
      : 0;

    let markdown = `# ${testName} - Screenshot Session\n\n`;
    markdown += `**Viewport:** ${viewport}\n`;
    markdown += `**Status:** ${status}\n`;
    markdown += `**Started:** ${startTime}\n`;
    if (endTime) markdown += `**Completed:** ${endTime}\n`;
    markdown += `**Duration:** ${Math.round(duration / 1000)}s\n\n`;

    markdown += `## Steps\n\n`;
    markdown += `| Step | Description | Screenshot |\n`;
    markdown += `|------|-------------|------------|\n`;

    for (const step of steps) {
      const relativePath = path.relative(
        path.join(this.outputDir, testName, viewport),
        step.screenshotPath
      );
      markdown += `| ${step.stepNumber} | ${step.description} | [View](${relativePath}) |\n`;
    }

    return markdown;
  }

  /**
   * Save markdown summary
   */
  saveMarkdown(): void {
    const outputPath = path.join(
      this.outputDir,
      this.session.testName,
      this.session.viewport,
      'README.md'
    );

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, this.generateMarkdown());

    console.log(`[StateRecorder] Saved README to ${outputPath}`);
  }
}
