import { isProblemId, type ProblemId } from '@/content/problems';

const MAX_ORIGIN = 80;

function clean(value: string | null): string {
  return (value ?? '').trim();
}

export function readEntryParams(search: string): { problemId: ProblemId | null; origin: string | null } {
  const params = new URLSearchParams(search);

  const rawProblem = clean(params.get('problema')).toLowerCase();
  const problemId = isProblemId(rawProblem) ? rawProblem : null;

  const origen = clean(params.get('origen'));
  const source = clean(params.get('utm_source'));
  const campaign = clean(params.get('utm_campaign'));
  let origin: string | null = null;
  if (origen) origin = origen;
  else if (source) origin = campaign ? `${source}:${campaign}` : source;

  return { problemId, origin: origin ? origin.slice(0, MAX_ORIGIN) : null };
}
