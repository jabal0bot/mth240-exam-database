import { motion } from 'framer-motion';
import { LayoutDashboard, Wrench, Share2, ArrowRight } from 'lucide-react';

interface RelatedTechnique {
  id: string;
  name: string;
  description: string;
}

interface NextStepsPanelProps {
  relatedTechniques?: RelatedTechnique[];
  onDashboardClick?: () => void;
  onWorkbenchClick?: () => void;
  onShareClick?: () => void;
  onTechniqueClick?: (id: string) => void;
}

export default function NextStepsPanel({
  relatedTechniques = [],
  onDashboardClick,
  onWorkbenchClick,
  onShareClick,
  onTechniqueClick,
}: NextStepsPanelProps) {
  return (
    <div className="w-full space-y-6">
      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.3 }}
          onClick={onDashboardClick}
          className="p-4 bg-white border border-pencil-gray/20 rounded-sm hover:border-blueprint-navy/40 hover:bg-blueprint-light/10 transition-colors text-left"
        >
          <LayoutDashboard className="w-5 h-5 text-blueprint-navy mb-2" />
          <h4 className="font-condensed text-xs uppercase tracking-wider text-ink-black">
            View in Dashboard
          </h4>
          <p className="text-xs text-pencil-gray mt-1">
            Track all your mastered techniques
          </p>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 0.3 }}
          onClick={onWorkbenchClick}
          className="p-4 bg-white border border-pencil-gray/20 rounded-sm hover:border-forest-green/40 hover:bg-forest-green/5 transition-colors text-left"
        >
          <Wrench className="w-5 h-5 text-forest-green mb-2" />
          <h4 className="font-condensed text-xs uppercase tracking-wider text-ink-black">
            Pattern Workbench
          </h4>
          <p className="text-xs text-pencil-gray mt-1">
            Practice with more patterns
          </p>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.3 }}
          onClick={onShareClick}
          className="p-4 bg-white border border-pencil-gray/20 rounded-sm hover:border-gold-stamp/40 hover:bg-gold-stamp/5 transition-colors text-left"
        >
          <Share2 className="w-5 h-5 text-gold-stamp mb-2" />
          <h4 className="font-condensed text-xs uppercase tracking-wider text-ink-black">
            Share Achievement
          </h4>
          <p className="text-xs text-pencil-gray mt-1">
            Share your certification
          </p>
        </motion.button>
      </div>

      {/* Related Techniques */}
      {relatedTechniques.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.3 }}
          className="bg-paper-aged border border-pencil-gray/20 rounded-sm p-4"
        >
          <h4 className="font-condensed text-xs uppercase tracking-wider text-pencil-gray mb-3">
            Related Techniques Unlocked
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedTechniques.map((technique, index) => (
              <motion.button
                key={technique.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.6 + index * 0.1, duration: 0.2 }}
                onClick={() => onTechniqueClick?.(technique.id)}
                className="flex items-center justify-between p-3 bg-white rounded-sm border border-pencil-gray/10 hover:border-blueprint-navy/30 transition-colors text-left"
              >
                <div>
                  <h5 className="font-medium text-sm text-ink-black">
                    {technique.name}
                  </h5>
                  <p className="text-xs text-pencil-gray">
                    {technique.description}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-pencil-gray/50" />
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
