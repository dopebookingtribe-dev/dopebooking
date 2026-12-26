import { Container } from "@/components/ui/container";
import { FilterBar, FilterChip, FilterGroup } from "@/components/ui/filters";
import { EmptyState } from "@/components/ui/section";
import { getSiteSettings } from "@/modules/cms/queries";
import { getPublishedPosts } from "../queries";
import { PostCard, PostGrid } from "./post-card";

/** The /news listing: category filter, lead story, then the rest. */
export async function PostIndex({ category }: { category?: string }) {
  const [all, settings] = await Promise.all([
    getPublishedPosts({ limit: 100 }),
    getSiteSettings(),
  ]);
  const showDemo = settings.showDemoLabels;
  if (!all.length) {
    return (
      <Container className="pt-block pb-section">
        <EmptyState
          title="No articles yet"
          body="Guides, culture and news from the agency are published here."
          primary={{ label: "Upcoming events", href: "/events" }}
          secondary={{ label: "Artists", href: "/artists" }}
        />
      </Container>
    );
  }
  const categories = [
    ...new Set(
      all.map((post) => post.category).filter((c): c is string => !!c),
    ),
  ].sort();
  const active =
    category && categories.includes(category) ? category : undefined;
  const posts = active ? all.filter((post) => post.category === active) : all;
  const lead = active
    ? undefined
    : (posts.find((post) => post.featured) ?? posts[0]);
  const rest = posts.filter((post) => post !== lead);

  return (
    <Container className="pb-section">
      <FilterBar
        result={`${posts.length} ${posts.length === 1 ? "article" : "articles"}`}
        clearHref={active ? "/news" : null}
      >
        {categories.length > 1 ? (
          <FilterGroup label="News categories">
            {[undefined, ...categories].map((name) => (
              <li key={name ?? "all"}>
                <FilterChip
                  href={
                    name
                      ? `/news?category=${encodeURIComponent(name)}`
                      : "/news"
                  }
                  active={name === active}
                >
                  {name ?? "All articles"}
                </FilterChip>
              </li>
            ))}
          </FilterGroup>
        ) : null}
      </FilterBar>
      <h2 className="sr-only">{active ?? "All articles"}</h2>
      {lead ? (
        <div className="mb-12">
          <PostCard post={lead} lead priority showDemo={showDemo} />
        </div>
      ) : null}
      {rest.length ? (
        <PostGrid posts={rest} priority={!lead} showDemo={showDemo} />
      ) : null}
    </Container>
  );
}
