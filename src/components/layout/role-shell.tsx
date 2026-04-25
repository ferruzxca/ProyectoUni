import Link from "next/link";
import { ThemeToggle } from "@/src/components/layout/theme-toggle";
import { SignOutButton } from "@/src/components/layout/sign-out-button";
import { cn } from "@/src/lib/utils";

type NavItem = {
  href: string;
  label: string;
};

export function RoleShell({
  title,
  subtitle,
  navItems,
  currentPath,
  userName,
  roleLabel,
  children,
}: {
  title: string;
  subtitle: string;
  navItems: NavItem[];
  currentPath: string;
  userName: string;
  roleLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <div className="container-shell py-6">
        <div className="panel-surface overflow-hidden rounded-[34px]">
          <div className="grid gap-0 lg:grid-cols-[260px_1fr]">
            <aside className="border-b border-[var(--color-border)] bg-[var(--color-surface-strong)] p-6 lg:min-h-screen lg:border-b-0 lg:border-r">
              <div className="space-y-2">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
                  {roleLabel}
                </p>
                <h1 className="text-2xl font-semibold">{userName}</h1>
                <p className="text-sm text-[var(--color-ink-muted)]">{subtitle}</p>
              </div>
              <nav className="mt-8 grid gap-2">
                {navItems.map((item) => {
                  const active =
                    currentPath === item.href || currentPath.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "rounded-2xl px-4 py-3 text-sm font-semibold",
                        active
                          ? "bg-[var(--color-primary)] text-white"
                          : "text-[var(--color-ink-muted)] hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-ink)]",
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </aside>
            <div className="flex min-h-screen flex-col">
              <header className="flex flex-col gap-4 border-b border-[var(--color-border)] px-6 py-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-muted)]">
                    {roleLabel}
                  </p>
                  <h2 className="text-3xl font-semibold">{title}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <ThemeToggle />
                  <SignOutButton />
                </div>
              </header>
              <main className="flex-1 px-6 py-6">{children}</main>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
