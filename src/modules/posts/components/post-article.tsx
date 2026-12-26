import Image from "next/image";
import Link from "next/link";
import { BackLink } from "@/components/ui/back-link";
import { Container } from "@/components/ui/container";
import { DemoBadge } from "@/components/ui/demo-badge";
import { FactList } from "@/components/ui/facts";
import { SectionHeader } from "@/components/ui/section";
import { photoCredit } from "@/lib/photo-credit";
import { CONTAINERS } from "@/modules/media/image-specs";
import type { PostCard as PostCardData, PostDetail } from "../queries";
import { PostBody } from "./post-body";
import { PostGrid, PostMeta } from "./post-card";

const link =
  "underline decoration-line-strong underline-offset-4 hover:text-accent hover:decoration-accent";

/** The article layout, shared by /news/[slug] and the admin preview. */
export function PostArticle({
  post,
  more = [],
  showDemo = true,
}: {
  post: PostDetail;
  more?: PostCardData[];
  showDemo?: boolean;
}) {
  const related = !!(
    post.artist ||
    post.event ||
    post.authorName ||
    post.tags.length
  );
  return (
    <Container className="pt-4 pb-section sm:pt-6">
      <BackLink href="/news">All news</BackLink>
      <header className="mt-4 max-w-[60rem] lg:mt-6">
        <h1 className="font-display text-title text-balance [overflow-wrap:break-word]">
          {post.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <PostMeta post={post} />
          {post.isDemo && showDemo ? <DemoBadge /> : null}
        </div>
      </header>
      {post.cover ? (
        <figure className="mt-7">
          <div
            className={`relative ${CONTAINERS.newsArticle} overflow-hidden rounded-media bg-surface-2`}
          >
            <Image
              src={post.cover.url}
              alt={post.cover.alt}
              fill
              priority
              sizes="(min-width: 1408px) 84rem, 94vw"
              style={{ objectPosition: post.cover.position }}
              className="object-cover"
            />
          </div>
          {post.cover.credit ? (
            <figcaption className="mt-2 text-label text-muted">
              {photoCredit(post.cover.credit)}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
      <div className="mt-8 page-grid gap-y-block lg:mt-10">
        <article className="col-span-full lg:col-span-8">
          {post.excerpt ? (
            <p className="mb-7 max-w-[56ch] text-sub leading-snug! text-pretty">
              {post.excerpt}
            </p>
          ) : null}
          <PostBody blocks={post.blocks} embeds={post.embeds} />
        </article>
        {related ? (
          <aside className="col-span-full lg:col-span-3 lg:col-start-10">
            <FactList
              facts={[
                ["Written by", post.authorName],
                [
                  "Artist",
                  post.artist ? (
                    <Link
                      href={`/artists/${post.artist.slug}`}
                      className={link}
                    >
                      {post.artist.stageName}
                    </Link>
                  ) : null,
                ],
                [
                  "Event",
                  post.event ? (
                    <Link href={`/events/${post.event.slug}`} className={link}>
                      {post.event.title}
                    </Link>
                  ) : null,
                ],
                ["Topics", post.tags.join(", ")],
              ]}
            />
          </aside>
        ) : null}
      </div>
      {more.length ? (
        <section
          aria-labelledby="more-news"
          className="mt-section border-t border-line pt-9"
        >
          <SectionHeader
            heading="More news"
            id="more-news"
            link={{ label: "All news", href: "/news" }}
          />
          <PostGrid posts={more} showDemo={showDemo} />
        </section>
      ) : null}
    </Container>
  );
}
