export function scoreRecognitionAnswer(
  currentScore: number,
  selectedIndex: number,
  correctIndex: number
): number {
  return selectedIndex === correctIndex ? currentScore + 1 : currentScore;
}

export function scoreExecutionAssessment(currentScore: number, isCorrect: boolean): number {
  return isCorrect ? currentScore + 1 : currentScore;
}

export function finalizeDrillScore(currentScore: number): number {
  return currentScore;
}
