/** Small square-cornered label on top of a picture or beside a title. */
export function Badge({
  tone = "neutral",
  className = "",
  ...props
}: React.ComponentProps<"span"> & {
  tone?: "neutral" | "quiet" | "sample" | "success" | "accent";
}) {
  const tones = {
    neutral: "bg-bg/85 text-text",
    quiet: "bg-bg/85 text-muted",
    sample: "bg-bg/85 text-uv",
    success: "bg-bg/85 text-success",
    accent: "bg-bg/85 text-accent",
  };
  return (
    <span
      className={`inline-flex min-h-6 items-center gap-1.5 rounded-badge px-2 font-label text-label ${tones[tone]} ${className}`}
      {...props}
    />
  );
}

/** Marks sample records so visitors don't mistake them for real bookings. */
export function DemoBadge({ className = "" }: { className?: string }) {
  return (
    <Badge
      tone="sample"
      className={className}
      title="Sample content to show the layout"
    >
      Demo
    </Badge>
  );
}
