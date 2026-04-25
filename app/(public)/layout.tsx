import { PublicFooter } from "@/src/components/layout/public-footer";
import { PublicHeader } from "@/src/components/layout/public-header";

export const dynamic = "force-dynamic";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
    </div>
  );
}
