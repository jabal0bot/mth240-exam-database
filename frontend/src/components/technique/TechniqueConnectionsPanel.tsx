import { ArrowRight, Link2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TechniqueConnectionsPanelProps {
  slug: string;
  connections: string[];
}

const PATTERN_ROUTE_MAP: Array<{ match: RegExp; patternId: string }> = [
  { match: /stealth improper/i, patternId: 'pattern_improper_stealth' },
  { match: /comparison test/i, patternId: 'pattern_improper_comparison' },
  { match: /form-only partial fraction/i, patternId: 'pattern_pfd_form_only' },
  { match: /first-order linear/i, patternId: 'pattern_de_hidden_linear' },
  { match: /separable|mixing problem/i, patternId: 'pattern_de_separable_grouping' },
  { match: /trig sub|completing the square/i, patternId: 'pattern_trig_sub_complete_square' },
  { match: /reduction|trig integrals/i, patternId: 'pattern_trig_reduction' },
  { match: /half-angle integration by parts/i, patternId: 'pattern_ibp_half_angle' },
  { match: /pre-sub|integration by parts|tabular integration/i, patternId: 'pattern_ibp_presub' },
];

function resolvePatternRoute(slug: string, connection: string): string | null {
  const entry = PATTERN_ROUTE_MAP.find((candidate) => candidate.match.test(connection));
  return entry ? `/course/${slug}/pattern/${entry.patternId}` : null;
}

export default function TechniqueConnectionsPanel({
  slug,
  connections,
}: TechniqueConnectionsPanelProps) {
  if (!slug || connections.length === 0) return null;

  return (
    <section className="index-card p-6">
      <h3 className="font-serif text-lg font-semibold text-ink-black mb-2 flex items-center gap-2">
        <Link2 className="w-5 h-5 text-blueprint-navy" />
        Continue Learning
      </h3>
      <p className="text-sm text-pencil-gray mb-4">
        Follow these linked patterns to reinforce this technique under real exam variants.
      </p>

      <div className="grid md:grid-cols-2 gap-3">
        {connections.map((connection, index) => {
          const patternRoute = resolvePatternRoute(slug, connection);

          return (
            <div
              key={`${connection}-${index}`}
              className="rounded-lg border border-pencil-gray/20 bg-paper-cream p-4"
            >
              <p className="text-sm font-medium text-ink-black mb-3">{connection}</p>
              <div className="flex flex-wrap gap-2">
                {patternRoute ? (
                  <Link
                    to={patternRoute}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-blueprint-navy/30 text-xs text-blueprint-navy hover:bg-blueprint-navy/10 transition-colors"
                  >
                    Pattern Workbench
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : null}
                <Link
                  to={`/course/${slug}/analysis`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-pencil-gray/40 text-xs text-pencil-gray hover:text-ink-black hover:border-pencil-gray/60 transition-colors"
                >
                  Topic Analysis
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
