import { FileText, Upload, Database, BookOpen } from 'lucide-react';
import { Button } from '../../components/ui/button';

export default function ContentManagement() {
  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-forest-green" />
          <span className="font-mono text-[10px] font-bold text-forest-green uppercase tracking-[0.2em]">Content</span>
        </div>
        <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-ink-black">Content Management</h1>
        <p className="font-sans text-ink-muted mt-2">Manage courses, questions, and platform content</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-paper-surface border border-ink-black/10 p-6">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-6 h-6 text-blueprint-navy" />
            <h2 className="font-serif text-xl font-semibold">Courses</h2>
          </div>
          <p className="font-sans text-sm text-ink-muted mb-4">Manage course metadata and settings</p>
          <Button variant="outline">Manage Courses</Button>
        </div>

        <div className="bg-paper-surface border border-ink-black/10 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Database className="w-6 h-6 text-blueprint-navy" />
            <h2 className="font-serif text-xl font-semibold">Questions</h2>
          </div>
          <p className="font-sans text-sm text-ink-muted mb-4">Browse and manage exam questions</p>
          <Button variant="outline">Browse Questions</Button>
        </div>

        <div className="bg-paper-surface border border-ink-black/10 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Upload className="w-6 h-6 text-blueprint-navy" />
            <h2 className="font-serif text-xl font-semibold">Import</h2>
          </div>
          <p className="font-sans text-sm text-ink-muted mb-4">Import exams and questions from files</p>
          <Button variant="outline">Import Content</Button>
        </div>

        <div className="bg-paper-surface border border-ink-black/10 p-6">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-6 h-6 text-blueprint-navy" />
            <h2 className="font-serif text-xl font-semibold">Patterns</h2>
          </div>
          <p className="font-sans text-sm text-ink-muted mb-4">Manage pattern workbench content</p>
          <Button variant="outline">Manage Patterns</Button>
        </div>
      </div>

      <div className="mt-8 p-6 bg-gold/5 border border-gold/20">
        <h3 className="font-serif text-lg font-semibold text-ink-black mb-2">Coming Soon</h3>
        <p className="font-sans text-sm text-ink-muted">
          Advanced content management features including bulk imports, question editing, and exam generation are coming in a future update.
        </p>
      </div>
    </div>
  );
}
