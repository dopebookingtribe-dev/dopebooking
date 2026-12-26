# Phase 2: redesign notes

Ideas and findings from Phase 1. Phase 2 has since dealt with the layout points: see the [implementation report](PHASE_2_IMPLEMENTATION_REPORT.md).

## Worth deciding first

1. **The kaleidoscope draws half its wedges.** In `src/components/site/kaleidoscope.tsx` every mirrored wedge lands on top of its neighbour, so the figure shows five blades instead of a closed mandala. Rotating the odd wedges by `(i + 1) * wedge` closes it. That changes the signature look of the home page, so it's a design decision.
2. **Its centre sits high in the small round headers.** The rule for narrow screens (`clientWidth < 640`) also applies to the 320 px circles, which puts the centre at 24% instead of 50%.
3. **Header pictures should stay at 1400 px or less.** The older, larger ones left the circle empty in the browsers tested.

## Layout

- **Artists on the roster** and **Upcoming events** look empty with one artist and two events. A layout for one to three items would help.
- **Service rows on phones** hide their pictures.
- **The menu wraps** at 1280 px: "Peppino Gallery" and "Domino Market" break onto two lines.
- **Home has no News section.** There are now eight articles to show.
- **Videos** has nothing to show until there is a first film. Consider hiding the tab until then.

## CMS

- A separate phone picture for full-width headers. A phone crop of the Services header was made and couldn't be used.
- Credit line on article covers, as on other pictures.
- Page descriptions for search are short. They were kept as they are. Longer ones could name the service and the region.

## Content to collect

- Real festival photos, with permission from the people shown. They should replace the AI illustrations first on Home, About, and Photo and video.
- One real aftermovie, one real release and one documented exhibition. Each opens a page that is empty now.
- Confirmed references or client names, if they may be published.
