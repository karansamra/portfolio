import { getExperience } from "./profile";

/** Whole years since the earliest `startDate` in `experience.json` (min. 1). */
export function yearsOfExperience(now = new Date()): number {
  const starts = getExperience()
    .map((e) => /^(\d{4})-(\d{2})/.exec(e.startDate))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => Date.UTC(Number(m[1]), Number(m[2]) - 1, 1));
  if (starts.length === 0) return 1;
  const years = (now.getTime() - Math.min(...starts)) / (365.25 * 24 * 3600 * 1000);
  return Math.max(1, Math.floor(years));
}
