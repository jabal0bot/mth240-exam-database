import { motion } from 'framer-motion';
import { Award } from 'lucide-react';

interface MasteryStampProps {
  techniqueName: string;
  isAnimating: boolean;
}

export default function MasteryStamp({ techniqueName, isAnimating }: MasteryStampProps) {
  return (
    <div className="relative flex flex-col items-center">
      {/* Stamp Container */}
      <motion.div
        initial={isAnimating ? { y: -100, scale: 1.5, opacity: 0 } : {}}
        animate={
          isAnimating
            ? {
                y: 0,
                scale: [1.5, 0.9, 1.05, 1],
                opacity: 1,
              }
            : {}
        }
        transition={{
          duration: 0.8,
          ease: [0.22, 0.61, 0.36, 1],
          times: [0, 0.4, 0.6, 1],
        }}
        className="relative"
      >
        {/* Outer Ring */}
        <motion.div
          className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-gold-stamp flex items-center justify-center bg-gradient-to-br from-gold-stamp/10 to-gold-stamp/5"
          animate={
            isAnimating
              ? {
                  boxShadow: [
                    '0 0 0 0 rgba(214, 158, 46, 0)',
                    '0 0 0 20px rgba(214, 158, 46, 0.1)',
                    '0 0 0 40px rgba(214, 158, 46, 0)',
                  ],
                }
              : {}
          }
          transition={{
            duration: 1.5,
            delay: 0.5,
            repeat: Infinity,
          }}
        >
          {/* Inner Ring */}
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-2 border-dashed border-gold-stamp/60 flex items-center justify-center">
            {/* Center Content */}
            <div className="text-center">
              <motion.div
                initial={isAnimating ? { scale: 0, opacity: 0 } : {}}
                animate={isAnimating ? { scale: 1, opacity: 1 } : {}}
                transition={{ delay: 0.6, duration: 0.3 }}
              >
                <Award className="w-10 h-10 md:w-12 md:h-12 text-gold-stamp mx-auto mb-1" />
              </motion.div>
              <motion.span
                initial={isAnimating ? { opacity: 0 } : {}}
                animate={isAnimating ? { opacity: 1 } : {}}
                transition={{ delay: 0.8, duration: 0.3 }}
                className="font-condensed text-[10px] md:text-xs uppercase tracking-wider text-gold-stamp font-bold"
              >
                MASTERED
              </motion.span>
            </div>
          </div>
        </motion.div>

        {/* Decorative Stars */}
        {isAnimating && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-gold-stamp rounded-full"
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 1,
                  delay: 0.5 + i * 0.1,
                  repeat: Infinity,
                  repeatDelay: 2,
                }}
                style={{
                  top: `${20 + Math.random() * 60}%`,
                  left: `${20 + Math.random() * 60}%`,
                }}
              />
            ))}
          </>
        )}
      </motion.div>

      {/* Technique Name */}
      <motion.h2
        initial={isAnimating ? { opacity: 0, y: 20 } : {}}
        animate={isAnimating ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 0.9, duration: 0.4 }}
        className="font-serif text-xl md:text-2xl font-bold text-ink-black mt-6 text-center"
      >
        {techniqueName}
      </motion.h2>

      <motion.p
        initial={isAnimating ? { opacity: 0 } : {}}
        animate={isAnimating ? { opacity: 1 } : {}}
        transition={{ delay: 1, duration: 0.3 }}
        className="text-pencil-gray text-center mt-1"
      >
        Technique Certification Earned
      </motion.p>
    </div>
  );
}
