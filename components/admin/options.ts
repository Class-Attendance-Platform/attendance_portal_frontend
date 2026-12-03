import type { SelectOption } from '@/components/ui';
import type { AppConfig, Level, SemesterNumber } from '@/lib/api';
import { formatCredits, levelLabel, levelNumber } from '@/lib/format';

export const levelOptions = (config: AppConfig): SelectOption<Level>[] =>
  config.levels.map((level) => ({ label: levelLabel(level), value: level }));

export const semesterNumberOptions = (config: AppConfig): SelectOption<SemesterNumber>[] =>
  config.semesters.map((semester) => ({ label: `Semester ${semester}`, value: semester }));

export const DEFAULT_CREDITS = ['CREDIT_0_75', 'CREDIT_1_00', 'CREDIT_1_50', 'CREDIT_2_00', 'CREDIT_3_00'];

export const creditOptions = (credits: string[]): SelectOption<string>[] =>
  credits.map((credit) => ({ label: `${formatCredits(credit)} credits`, value: credit }));

export function nextSession(session: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(session.trim());
  if (!match) return session;
  const start = Number(match[1]) + 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

export function currentSession(today = new Date()): string {
  const start = today.getMonth() >= 6 ? today.getFullYear() : today.getFullYear() - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

export function nextLevelSemester(
  config: AppConfig,
  level: Level,
  semester: SemesterNumber,
  session: string
): { level: Level; semester: SemesterNumber; session: string } | null {
  const semesterIndex = config.semesters.indexOf(semester);
  if (semesterIndex >= 0 && semesterIndex < config.semesters.length - 1) {
    return { level, semester: config.semesters[semesterIndex + 1], session };
  }
  const levelIndex = config.levels.indexOf(level);
  const index = levelIndex >= 0 ? levelIndex : (levelNumber(level) ?? 0) - 1;
  if (index < 0 || index >= config.levels.length - 1) return null;
  return { level: config.levels[index + 1], semester: config.semesters[0] ?? 'I', session: nextSession(session) };
}

export function cleanSession(value: string): string {
  const match = /^\s*(\d{4})\s*[-/–]\s*(\d{2}|\d{4})\s*$/.exec(value);
  if (!match) return value.trim();
  return `${match[1]}-${match[2].slice(-2)}`;
}
