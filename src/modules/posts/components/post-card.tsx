import Link from "next/link";
import { StringArt } from "@/components/site/string-art";
import { DemoBadge } from "@/components/ui/demo-badge";
import { Meta } from "@/components/ui/meta";
import { Picture } from "@/components/ui/picture";
import { CONTAINERS } from "@/modules/media/image-specs";
import type { PostCard as PostCardData } from "../queries";

export function formatPostDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Berlin",
  });
}

/** Category, date and reading time, the same on cards and articles. */
export function PostMeta({
  post,
  className = "",
}: {
  post: Pick<
    PostCardData,
    "category" | "publishedAt" | "readingMinutes" | "authorName"
  >;
  className?: string;
}) {
  return (
    <Meta className={`flex flex-wrap gap-x-4 gap-y-0.5 ${className}`}>
      {post.category ? (
        <span className="font-semibold text-text">{post.category}</span>
      ) : null}
      <time dateTime={post.publishedAt}>
        {formatPostDate(post.publishedAt)}
      </time>
      <span>{post.readingMinutes} min read</span>
    </Meta>
  );
}

/** An article. "lead" puts the words beside a large picture. */
export function PostCard({
  post,
  lead = false,
  priority = false,
  showDemo = true,
}: {
  post: PostCardData;
  lead?: boolean;
  priority?: boolean;
  showDemo?: boolean;
}) {
  return (
    <Link
      href={`/news/${post.slug}`}
      className={`group ${lead ? "page-grid items-center gap-y-4" : "block"}`}
    >
      <div
        className={`relative overflow-hidden rounded-media bg-surface-2 ${lead ? `col-span-full lg:col-span-7 ${CONTAINERS.newsLead}` : CONTAINERS.newsCard}`}
      >
        {post.cover ? (
          <Picture
            image={post.cover}
            decorative
            priority={priority}
            sizes={
              lead
                ? "(min-width: 1024px) 54vw, 92vw"
                : "(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
            }
            className="zoom-on-hover"
          />
        ) : (
          <StringArt
            variant={2}
            className="absolute inset-0 m-auto size-[80%] opacity-50"
          />
        )}
        {post.isDemo && showDemo ? (
          <DemoBadge className="absolute top-2.5 left-2.5" />
        ) : null}
      </div>
      <div className={lead ? "col-span-full lg:col-span-5 lg:pl-2" : "mt-4"}>
        <h3
          className={`font-display transition-colors duration-(--duration-micro) group-hover:text-accent ${lead ? "text-section text-pretty" : "text-card text-balance"}`}
        >
          {post.title}
        </h3>
        <PostMeta post={post} className={lead ? "mt-3" : "mt-2"} />
        {post.excerpt ? (
          <p
            className={`text-pretty text-muted ${lead ? "mt-4 line-clamp-4 max-w-[52ch] text-lead" : "mt-2 line-clamp-2"}`}
          >
            {post.excerpt}
          </p>
        ) : null}
      </div>
    </Link>
  );
}

export function PostGrid({
  posts,
  priority = false,
  showDemo = true,
}: {
  posts: PostCardData[];
  priority?: boolean;
  showDemo?: boolean;
}) {
  if (posts.length === 1) {
    return (
      <PostCard post={posts[0]} lead priority={priority} showDemo={showDemo} />
    );
  }
  return (
    <ul
      className={`grid gap-x-gap gap-y-10 sm:grid-cols-2 ${posts.length === 2 || posts.length === 4 ? "" : "lg:grid-cols-3"}`}
    >
      {posts.map((post, index) => (
        <li key={post.id}>
          <PostCard
            post={post}
            priority={priority && index < 3}
            showDemo={showDemo}
          />
        </li>
      ))}
    </ul>
  );
}
