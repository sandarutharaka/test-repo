"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Wordmark } from "@/components/ui/Wordmark";
import { cn } from "@/lib/cn";
import { isActivePath, mainNav } from "@/lib/navigation";
import { MobileNavbar } from "./MobileNavbar";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export function Navbar() {
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 16,
    () => false,
  );

  return (
    <header className="nav-in fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5 md:pt-5">
      <div
        data-scrolled={scrolled}
        className={cn(
          "nav-pill mx-auto flex h-16 max-w-[1400px] items-center justify-between rounded-full border pl-6 pr-2.5 backdrop-blur-xl transition-colors duration-500 md:pl-8 md:pr-3",
          scrolled ? "border-line/80" : "border-foreground/[0.07]",
        )}
      >
        <Link href="/" aria-label="Nexium44 home" className="rounded-md">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative block rounded-full px-4 py-2 text-[0.9375rem] transition-colors duration-300",
                      active
                        ? "text-foreground"
                        : "text-muted hover:text-foreground",
                    )}
                  >
                    {link.label}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-4 -bottom-0.5 h-px origin-left bg-primary transition-transform duration-500 ease-out",
                        active ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden sm:block">
            <Button href="/contact" size="md">
              Let&rsquo;s Talk
            </Button>
          </div>
          <MobileNavbar pathname={pathname} />
        </div>
      </div>
    </header>
  );
}
