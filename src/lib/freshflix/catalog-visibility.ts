import activeIds from "@/data/freshflix/visible-movie-ids.json";

/** Temporary owner-requested outage switch. Set false and rebuild summaries to restore the archive. */
export const MAASOKULUTIMBE_ONLY = true;
const visibleIds = new Set<number>(activeIds);

/** Saved cards stay stored, but archived titles must not appear in My List. */
export function isVisibleMovieCard(card: { id: number; kind: string }): boolean {
  return !MAASOKULUTIMBE_ONLY || (card.kind === "movie" && visibleIds.has(card.id));
}

export function visibleMovieSources<T>(archived: readonly T[], imported: readonly T[], importedOnly = MAASOKULUTIMBE_ONLY): T[] {
  return importedOnly ? [...imported] : [...archived, ...imported];
}