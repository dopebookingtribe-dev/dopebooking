import { StringArt } from "@/components/site/string-art";
import { Container } from "@/components/ui/container";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Container className="page-grid flex-1 items-start pt-7 pb-section sm:pt-10 lg:pt-14">
      <div className="col-span-full w-full max-w-[28rem] lg:col-span-5">
        {children}
      </div>
      <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
        <StringArt variant={1} className="w-full" />
      </div>
    </Container>
  );
}
