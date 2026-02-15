import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, RotateCcw } from 'lucide-react';
import { LearningContract, PhaseCard } from '../shared';
import MasteryStamp from './MasteryStamp';
import StatsSummary from './StatsSummary';
import NextStepsPanel from './NextStepsPanel';

interface PhaseStat {
  name: string;
  score: number;
  color: string;
}

interface RelatedTechnique {
  id: string;
  name: string;
  description: string;
}

interface CertifiedPhaseProps {
  techniqueName: string;
  stats: PhaseStat[];
  overallScore: number;
  timeSpentMinutes?: number;
  relatedTechniques?: RelatedTechnique[];
  onDashboardClick?: () => void;
  onWorkbenchClick?: () => void;
  onShareClick?: () => void;
  onTechniqueClick?: (id: string) => void;
  onRestart?: () => void;
}

export default function CertifiedPhase({
  techniqueName,
  stats,
  overallScore,
  timeSpentMinutes,
  relatedTechniques = [],
  onDashboardClick,
  onWorkbenchClick,
  onShareClick,
  onTechniqueClick,
  onRestart,
}: CertifiedPhaseProps) {
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimating(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="tm-surface-soft inline-flex items-center gap-2 px-4 py-2 mb-4"
        >
          <Award className="w-4 h-4 text-gold-stamp" />
          <span className="font-condensed text-xs uppercase tracking-wider text-gold-stamp">
            Phase 4: Certified
          </span>
        </motion.div>
      </div>

      <LearningContract
        phaseLabel="certified"
        whatYouAreDoing={`You are reviewing your ${techniqueName} performance and locking in your next study move.`}
        whyItMatters="Reflection closes the loop and prevents this technique from decaying before exam day."
        successLooksLike="You can explain your score profile and choose the right next practice target."
        nextAction="Use the next-step actions below or restart this path for a deliberate second pass."
      />

      {/* Stamp */}
      <PhaseCard isActive={true} className="text-center py-8">
        <MasteryStamp techniqueName={techniqueName} isAnimating={isAnimating} />
      </PhaseCard>

      {/* Stats */}
      <StatsSummary
        stats={stats}
        overallScore={overallScore}
        timeSpentMinutes={timeSpentMinutes}
      />

      {/* Next Steps */}
      <NextStepsPanel
        relatedTechniques={relatedTechniques}
        onDashboardClick={onDashboardClick}
        onWorkbenchClick={onWorkbenchClick}
        onShareClick={onShareClick}
        onTechniqueClick={onTechniqueClick}
      />

      {/* Restart Option */}
      {onRestart && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 0.3 }}
          className="text-center"
        >
          <button
            onClick={onRestart}
            className="tm-btn-outline inline-flex items-center gap-2 px-4 py-2 text-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Restart Learning Path
          </button>
        </motion.div>
      )}
    </div>
  );
}
