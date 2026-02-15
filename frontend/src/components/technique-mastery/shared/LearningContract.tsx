interface LearningContractProps {
  whatYouAreDoing: string;
  whyItMatters: string;
  successLooksLike: string;
  nextAction: string;
  phaseLabel: string;
}

export default function LearningContract({
  whatYouAreDoing,
  whyItMatters,
  successLooksLike,
  nextAction,
  phaseLabel,
}: LearningContractProps) {
  return (
    <section
      className="tm-surface-soft tm-frame mx-auto mb-6 max-w-3xl p-5 text-left"
      data-testid={`tm-learning-contract-${phaseLabel.toLowerCase()}`}
    >
      <h3 className="mb-3 font-condensed text-xs uppercase tracking-[0.14em] text-blueprint-navy">
        Learning Contract
      </h3>
      <p className="mb-2 text-sm text-ink-black">
        <span className="font-semibold text-blueprint-navy">What you&apos;re doing:</span> {whatYouAreDoing}
      </p>
      <p className="mb-2 text-sm text-ink-black">
        <span className="font-semibold text-blueprint-navy">Why it matters:</span> {whyItMatters}
      </p>
      <p className="mb-2 text-sm text-ink-black">
        <span className="font-semibold text-blueprint-navy">Success looks like:</span> {successLooksLike}
      </p>
      <p className="text-sm text-ink-black">
        <span className="font-semibold text-blueprint-navy">Next action:</span> {nextAction}
      </p>
    </section>
  );
}
