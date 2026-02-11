/**
 * usePatternProgress - Track pattern learning progress in localStorage
 *
 * Tracks which phases are complete, quiz scores, and time spent
 * per pattern for the Pattern Workbench.
 */

import { useState, useEffect, useCallback } from 'react';

export type PatternPhase = 'recognition' | 'strategy' | 'practice' | 'mastery';

export interface PatternProgress {
  patternId: string;
  currentPhase: PatternPhase;
  recognitionComplete: boolean;
  strategyStepsCompleted: number[];
  practiceScore: number;
  practiceQuestionsAnswered: number;
  masteryAchieved: boolean;
  startedAt: string;
  completedAt?: string;
  timeSpentSeconds: number;
}

const STORAGE_KEY = 'arkived_pattern_progress';

function getStoredProgress(): Record<string, PatternProgress> {
  if (typeof window === 'undefined') return {};
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : {};
}

function setStoredProgress(progress: Record<string, PatternProgress>): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function usePatternProgress(patternId: string) {
  const [progress, setProgress] = useState<PatternProgress>(() => {
    const stored = getStoredProgress();
    return (
      stored[patternId] || {
        patternId,
        currentPhase: 'recognition',
        recognitionComplete: false,
        strategyStepsCompleted: [],
        practiceScore: 0,
        practiceQuestionsAnswered: 0,
        masteryAchieved: false,
        startedAt: new Date().toISOString(),
        timeSpentSeconds: 0,
      }
    );
  });

  // Save to localStorage whenever progress changes
  useEffect(() => {
    const stored = getStoredProgress();
    stored[patternId] = progress;
    setStoredProgress(stored);
  }, [progress, patternId]);

  // Track time spent
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => ({
        ...prev,
        timeSpentSeconds: prev.timeSpentSeconds + 1,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const completeRecognition = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      recognitionComplete: true,
      currentPhase: 'strategy',
    }));
  }, []);

  const completeStrategyStep = useCallback((stepNumber: number) => {
    setProgress((prev) => ({
      ...prev,
      strategyStepsCompleted: prev.strategyStepsCompleted.includes(stepNumber)
        ? prev.strategyStepsCompleted
        : [...prev.strategyStepsCompleted, stepNumber],
    }));
  }, []);

  const completeStrategy = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      currentPhase: 'practice',
    }));
  }, []);

  const recordPracticeAnswer = useCallback((isCorrect: boolean) => {
    setProgress((prev) => ({
      ...prev,
      practiceQuestionsAnswered: prev.practiceQuestionsAnswered + 1,
      practiceScore: isCorrect ? prev.practiceScore + 1 : prev.practiceScore,
    }));
  }, []);

  const completePractice = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      currentPhase: 'mastery',
    }));
  }, []);

  const completeMastery = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      masteryAchieved: true,
      completedAt: new Date().toISOString(),
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({
      patternId,
      currentPhase: 'recognition',
      recognitionComplete: false,
      strategyStepsCompleted: [],
      practiceScore: 0,
      practiceQuestionsAnswered: 0,
      masteryAchieved: false,
      startedAt: new Date().toISOString(),
      timeSpentSeconds: 0,
    });
  }, [patternId]);

  const resetPractice = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      currentPhase: 'practice',
      practiceScore: 0,
      practiceQuestionsAnswered: 0,
    }));
  }, []);

  const setPhase = useCallback((phase: PatternPhase) => {
    setProgress((prev) => ({
      ...prev,
      currentPhase: phase,
    }));
  }, []);

  return {
    progress,
    completeRecognition,
    completeStrategyStep,
    completeStrategy,
    recordPracticeAnswer,
    completePractice,
    completeMastery,
    resetProgress,
    resetPractice,
    setPhase,
  };
}

export function getAllPatternProgress(): Record<string, PatternProgress> {
  return getStoredProgress();
}

export function clearAllPatternProgress(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}
