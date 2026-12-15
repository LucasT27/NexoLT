'use client';

import { useEffect } from 'react';
import type { ProblemId } from '@/content/problems';
import { useProblemState } from '@/lib/problem-state';

type SolutionEntryProps = {
  /** The problem the page stands for; null when it covers several. */
  problemId: ProblemId | null;
  /** Where the inquiry comes from: the solution's slug. */
  origin: string;
};

/**
 * Tells the shared problem state which solution page the visitor is on, so
 * the page's contact form preselects its problem and sends its origin. What
 * the visitor brought (a ?problema= or ?origen= in the URL, a problem they
 * picked) wins; what an earlier solution page set is replaced. Keyed on the
 * props: going from one solution page to another can reuse this component.
 * Renders nothing.
 */
export function SolutionEntry({ problemId, origin }: SolutionEntryProps) {
  const { enterPage } = useProblemState();

  useEffect(() => {
    enterPage(problemId, origin);
  }, [enterPage, problemId, origin]);

  return null;
}
