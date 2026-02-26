// TopicHero.tsx - Document header with stamps, formula display - Engineering Binder aesthetic
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import type { TopicMeta } from './types';
import { LatexDisplay } from '../LatexRenderer';
import Stamp from '../IBP/components/Stamp';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';

interface TopicHeroProps {
  meta: TopicMeta;
  courseId: string;
  topicId: string;
}

export default function TopicHero({ meta, courseId, topicId }: TopicHeroProps) {
  const docId = `${topicId.toUpperCase()}-${courseId.toUpperCase()}-2024-001`;
  const coreFormulaTex = meta.core_formula.includes('$')
    ? meta.core_formula
    : `$$${meta.core_formula}$$`;

  return (
    <div className="relative bg-paper-cream border-b border-pencil-gray/20 overflow-hidden">
      {/* Graph paper background */}
      <div
        className="absolute inset-0 graph-paper-bg pointer-events-none"
        style={{ '--graph-line-color': 'rgba(30, 58, 95, 0.04)' } as React.CSSProperties}
      />

      {/* Left border accent - like a binder divider */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-blueprint-navy" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-10">
        {/* Document Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-pencil-gray/10">
          {/* Doc ID */}
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-pencil-gray" />
            <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
              DOC-ID: {docId}
            </span>
          </div>

          {/* Stamps */}
          <div className="flex items-center gap-3">
            <Stamp variant="reviewed" size="sm" rotation={-2} />
            <Stamp variant="critical" size="sm" rotation={2} />
          </div>
        </div>

        {/* Back button */}
        <Link
          to={`/course/${courseId}/analysis`}
          className="inline-flex items-center gap-2 text-pencil-gray hover:text-ink-black mb-6 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span className="font-condensed text-xs uppercase tracking-wider">Back to Course</span>
        </Link>

        {/* Title Area */}
        <div className="mb-8">
          <h1 className="font-serif font-bold text-3xl md:text-4xl text-ink-black mb-3 leading-tight">
            {meta.display_name}
          </h1>
          <div className="font-sans text-pencil-gray max-w-2xl leading-relaxed">
            <WorkbenchTextBlock text={meta.description} />
          </div>
        </div>

        {/* Formula + Context Row */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Core Formula Box */}
          <div className="lg:w-2/5 bg-white border border-pencil-gray/20 rounded-sm p-5 relative overflow-hidden">
            {/* Corner marks */}
            <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-blueprint-navy/30" />
            <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-blueprint-navy/30" />
            <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-blueprint-navy/30" />
            <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-blueprint-navy/30" />

            <div className="text-center">
              <span className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy/70 block mb-3">
                Core Formula
              </span>
              <div className="py-4">
                <LatexDisplay tex={coreFormulaTex} />
              </div>
              <p className="font-sans text-xs text-pencil-gray mt-2">
                The foundation of all {meta.display_name.split('(')[0].trim().toLowerCase()} problems
              </p>
            </div>

            {/* Left accent border */}
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-blueprint-navy" />
          </div>

          {/* Context Cards */}
          <div className="lg:w-3/5 flex flex-col gap-4">
            {/* Professor's Methodology */}
            <div className="bg-paper-aged/50 border border-pencil-gray/10 rounded-sm p-4 flex-1">
              <span className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy/70 block mb-2">
                Professor's Methodology
              </span>
              <div className="font-sans text-sm text-ink-black leading-relaxed">
                <WorkbenchTextBlock text={meta.professor_methodology} />
              </div>
            </div>

            {/* Course Context */}
            <div className="bg-paper-aged/50 border border-pencil-gray/10 rounded-sm p-4 flex-1">
              <span className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy/70 block mb-2">
                Course Context
              </span>
              <div className="font-sans text-sm text-ink-black leading-relaxed">
                <WorkbenchTextBlock text={meta.course_context} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
