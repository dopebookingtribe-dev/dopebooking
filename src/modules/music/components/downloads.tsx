import { Picture } from "@/components/ui/picture";
import type { LibraryRelease } from "../queries";
import { FILE_FORMATS, RELEASE_TYPES } from "../schemas";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * Purchased releases with a download button per track and format. Links go
 * through our server, which checks the purchase and hands out a short link.
 */
export function MusicDownloads({
  releases,
  token,
}: {
  releases: LibraryRelease[];
  /** Guest orders: the private order token. */
  token?: string;
}) {
  const href = (entitlementId: string, fileId: string) => {
    const params = new URLSearchParams({ e: entitlementId, f: fileId });
    if (token) params.set("t", token);
    return `/api/music/download?${params}`;
  };
  return (
    <ul className="flex flex-col gap-8">
      {releases.map((release) => (
        <li
          key={release.entitlementId}
          className="rounded-panel bg-surface-1 p-4 sm:p-6"
        >
          <div className="flex items-center gap-4">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-badge bg-surface-2">
              {release.cover ? (
                <Picture image={release.cover} decorative sizes="5rem" />
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="font-display text-sub text-balance">
                {release.title}
              </p>
              <p className="mt-1 text-body">
                {release.artistName}, {RELEASE_TYPES[release.type]}
              </p>
              <p className="text-meta text-muted">
                Bought {dateFormat.format(new Date(release.purchasedAt))}
                {release.orderReference
                  ? `, order ${release.orderReference}`
                  : ""}
              </p>
            </div>
          </div>
          <ol className="mt-5 divide-y divide-line border-t border-line">
            {release.tracks.map((track, index) => (
              <li
                key={track.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <p className="min-w-0 text-body">
                  <span className="mr-3 font-label text-meta text-muted tabular-nums">
                    {index + 1}
                  </span>
                  {track.title}
                  {release.type === "bundle" ? (
                    <span className="ml-3 text-meta text-muted">
                      {track.releaseTitle}
                    </span>
                  ) : null}
                </p>
                <div className="flex flex-wrap gap-2">
                  {track.files.map((file) => (
                    <a
                      key={file.id}
                      href={href(release.entitlementId, file.id)}
                      rel="nofollow"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-meta font-semibold text-text transition-colors duration-(--duration-micro) hover:border-text"
                    >
                      <span aria-hidden>↓</span>
                      {FILE_FORMATS[file.format].label}
                      <span className="sr-only">
                        {" "}
                        download of {track.title}
                      </span>
                      <span className="font-label text-label font-normal text-muted">
                        {(file.sizeBytes / 1024 / 1024).toFixed(0)} MB
                      </span>
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ul>
  );
}
