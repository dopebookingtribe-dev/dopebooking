import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { PageTitle } from "@/components/ui/page-title";

/**
 * Set to false once a lawyer has reviewed the texts and the placeholders in
 * [BRACKETS] are filled in (company name, address, register, VAT ID…).
 */
export const LEGAL_DRAFT = true;

export function LegalPage({
  title,
  updated,
  draft = LEGAL_DRAFT,
  children,
}: {
  title: string;
  updated: string;
  /** Edited versions choose this in Admin → Legal pages. */
  draft?: boolean;
  children: ReactNode;
}) {
  return (
    <Container className="pb-section">
      <PageTitle
        title={title}
        note={
          updated ? (
            <p className="text-meta">Last updated: {updated}</p>
          ) : undefined
        }
      />
      {draft ? (
        <p
          role="note"
          className="mt-6 max-w-prose border-l-2 border-uv pl-4 text-meta"
        >
          <strong className="font-semibold">Draft.</strong> This text is being
          finalised and reviewed and may change before launch.
        </p>
      ) : null}
      <div className="mt-8 flex max-w-[68ch] flex-col gap-4 text-text/85 [&_a]:text-text [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-sub [&_h2]:text-text [&_strong]:text-text [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </Container>
  );
}
