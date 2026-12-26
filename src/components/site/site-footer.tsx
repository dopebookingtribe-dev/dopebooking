import Link from "next/link";
import { Container } from "@/components/ui/container";
import { getSiteSettings } from "@/modules/cms/queries";
import { SOCIAL_PLATFORMS } from "@/modules/cms/schema";

export async function SiteFooter() {
  const { brand, footer, socials, contact } = await getSiteSettings();
  const contactLink =
    "inline-flex min-h-control items-center text-lead text-text underline decoration-line-strong underline-offset-[6px] hover:decoration-accent";

  return (
    <footer className="mt-auto border-t border-line">
      <Container className="pt-12 pb-8 sm:pt-16">
        <div className="page-grid gap-y-10">
          <div className="col-span-full lg:col-span-4">
            <p className="font-display text-sub">{brand.name}</p>
            {brand.tagline ? (
              <p className="mt-2 max-w-[34ch] text-body text-balance">
                {brand.tagline}
              </p>
            ) : null}
            {footer.blurb ? (
              <p className="mt-3 max-w-[40ch] text-meta text-muted">
                {footer.blurb}
              </p>
            ) : null}
            {contact.email || contact.phone ? (
              <ul className="mt-4 flex flex-col">
                {contact.email ? (
                  <li>
                    <a href={`mailto:${contact.email}`} className={contactLink}>
                      {contact.email}
                    </a>
                  </li>
                ) : null}
                {contact.phone ? (
                  <li>
                    <a
                      href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                      className={contactLink}
                    >
                      {contact.phone}
                    </a>
                  </li>
                ) : null}
              </ul>
            ) : null}
            {contact.address ? (
              <p className="mt-2 text-meta whitespace-pre-line text-muted">
                {contact.address}
              </p>
            ) : null}
          </div>

          <div className="col-span-full grid grid-cols-2 gap-x-gap gap-y-9 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] lg:col-span-7 lg:col-start-6">
            {footer.columns.map((column) => (
              <nav key={column.heading} aria-label={column.heading}>
                <h2 className="text-meta font-semibold">{column.heading}</h2>
                <ul className="mt-2 flex flex-col">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-9 items-center text-meta text-muted transition-colors duration-(--duration-micro) hover:text-text pointer-coarse:min-h-control"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {footer.note || socials.length ? (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-t border-line pt-5 text-label text-muted">
            {footer.note ? <p>{footer.note}</p> : null}
            {socials.length ? (
              <ul className="flex flex-wrap gap-x-5">
                {socials.map((social) => (
                  <li key={social.url}>
                    <a
                      href={social.url}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="inline-flex min-h-control items-center text-meta hover:text-text"
                    >
                      {SOCIAL_PLATFORMS[social.platform]}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </Container>
    </footer>
  );
}
