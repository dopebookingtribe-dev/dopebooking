export function AuthHeading({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-7">
      <h1 className="font-display text-title text-balance">{title}</h1>
      {children ? (
        <p className="mt-3 text-lead text-muted">{children}</p>
      ) : null}
    </header>
  );
}
