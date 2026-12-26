import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/dal";
import { AccountMenu } from "./main-nav";

type Variant = "header" | "panel";

const linkClass: Record<Variant, string> = {
  header:
    "inline-flex min-h-control items-center text-meta font-medium whitespace-nowrap text-muted transition-colors duration-(--duration-micro) hover:text-text",
  panel:
    "inline-flex min-h-control-lg flex-1 items-center justify-center rounded-full border border-line-strong px-5 text-meta font-semibold",
};

export function SignInLink({ variant = "header" }: { variant?: Variant }) {
  return (
    <Link href="/login" className={linkClass[variant]}>
      Sign in
    </Link>
  );
}

/** Reads the session — render inside <Suspense fallback={<SignInLink />}>. */
export async function AccountLink({
  variant = "header",
}: {
  variant?: Variant;
}) {
  const user = await getCurrentUser();
  if (!user) return <SignInLink variant={variant} />;
  const staff = user.roles.some((role) => role === "staff" || role === "admin");
  if (staff && variant === "header") {
    const item =
      "block rounded-control px-3 py-2.5 text-meta font-semibold hover:bg-surface-2";
    return (
      <AccountMenu label="Account">
        <Link href="/dashboard" className={item}>
          Dashboard
        </Link>
        <Link href="/admin" className={item}>
          Admin
        </Link>
      </AccountMenu>
    );
  }
  return (
    <>
      <Link href="/dashboard" className={linkClass[variant]}>
        Dashboard
      </Link>
      {staff ? (
        <Link href="/admin" className={linkClass[variant]}>
          Admin
        </Link>
      ) : null}
    </>
  );
}
