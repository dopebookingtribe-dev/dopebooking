"use client";

import { useState } from "react";
import { chipClass, FilterBar } from "@/components/ui/filters";
import type { ArtArtistCard } from "../queries";
import { DISCIPLINES, type Discipline } from "../schemas";
import { ArtArtistGrid } from "./artist-arch";

type Filter = "all" | "collective" | Discipline;

/**
 * The artist directory with discipline chips. Filtering happens in the
 * browser (the roster is small); the choice is kept in the URL (?d=…) so a
 * filtered view can be shared.
 */
export function ArtistFilter({
  artists,
  memberCounts,
  initial,
  showDemo,
}: {
  artists: ArtArtistCard[];
  memberCounts: Record<string, number>;
  initial: string | null;
  showDemo: boolean;
}) {
  const present = (Object.keys(DISCIPLINES) as Discipline[]).filter((key) =>
    artists.some((artist) => artist.disciplines.includes(key)),
  );
  const hasCollectives = artists.some((artist) => artist.kind === "collective");
  const valid = (value: string | null): Filter =>
    value === "collective" && hasCollectives
      ? "collective"
      : value && (present as string[]).includes(value)
        ? (value as Discipline)
        : "all";
  const [filter, setFilter] = useState<Filter>(valid(initial));

  const choose = (next: Filter) => {
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("d");
    else url.searchParams.set("d", next);
    window.history.replaceState(null, "", url);
  };

  const shown = artists.filter((artist) =>
    filter === "all"
      ? true
      : filter === "collective"
        ? artist.kind === "collective"
        : artist.disciplines.includes(filter),
  );

  const options: { key: Filter; label: string }[] = [
    { key: "all", label: "All artists" },
    ...present.map((key) => ({ key, label: DISCIPLINES[key] })),
    ...(hasCollectives
      ? [{ key: "collective" as const, label: "Collectives" }]
      : []),
  ];

  return (
    <>
      <FilterBar
        result={`${shown.length} ${shown.length === 1 ? "artist" : "artists"}`}
      >
        {options.length > 2 ? (
          <ul
            className="scroll-row -my-1 gap-1 py-1"
            aria-label="Filter by discipline"
          >
            {options.map((option) => (
              <li key={option.key} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={filter === option.key}
                  onClick={() => choose(option.key)}
                  className={chipClass}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </FilterBar>
      <ArtArtistGrid
        artists={shown}
        memberCounts={memberCounts}
        priority
        showDemo={showDemo}
        headingLevel={2}
      />
    </>
  );
}
