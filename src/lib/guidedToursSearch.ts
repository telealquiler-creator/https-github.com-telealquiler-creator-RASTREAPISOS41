import type { GuidedTourStep, TourId } from './guidedTour';

/**
 * Normalizes Spanish text for accent-insensitive, case-insensitive tour search.
 */
export function normalizeTourSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Filters guided tour steps where every search token matches at least one text field.
 */
export function filterTourSteps(
  steps: readonly GuidedTourStep[],
  query: string
): GuidedTourStep[] {
  const normalizedQuery = normalizeTourSearchText(query);
  if (!normalizedQuery) return [...steps];

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  if (tokens.length === 0) return [...steps];

  return steps.filter((step) => {
    const haystack = normalizeTourSearchText(
      [
        step.badge,
        step.title,
        step.summary,
        step.howTo,
        step.tourId,
        ...(step.bullets || []),
      ].join(' ')
    );
    return tokens.every((token) => haystack.includes(token));
  });
}

/**
 * Counts how many steps belong to each tour section id.
 */
export function countTourStepsById(
  steps: readonly GuidedTourStep[]
): Partial<Record<TourId, number>> {
  const counts: Partial<Record<TourId, number>> = {};
  for (const step of steps) {
    counts[step.tourId] = (counts[step.tourId] ?? 0) + 1;
  }
  return counts;
}
