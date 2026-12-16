"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { isActivePath, mainNav } from "@/lib/navigation";

const mobileLinks = [...mainNav, { label: "Contact Us", href: "/contact" }];

export function MobileNavbar({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      // Keep focus inside the open menu (toggle button + menu links).
      const focusable = [
        toggleRef.current,
        ...(panelRef.current?.querySelectorAll<HTMLElement>("a") ?? []),
      ].filter((node): node is HTMLElement => node !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    // Close if the viewport grows into the desktop layout.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => desktop.matches && setOpen(false);

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className="relative z-[70] grid size-11 place-items-center rounded-full border border-foreground/15 text-foreground transition-colors duration-300 hover:border-foreground/40"
      >
        {open ? (
          <X aria-hidden className="size-5" />
        ) : (
          <Menu aria-hidden className="size-5" />
        )}
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            id={menuId}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-deep px-[22px] pb-10 pt-28 md:px-8 lg:hidden"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[image:var(--gradient-ambient)]"
            />
            <nav aria-label="Mobile" className="relative">
              <ul>
                {mobileLinks.map((link, index) => {
                  const active = isActivePath(pathname, link.href);
                  return (
                    <li
                      key={link.href}
                      className="hero-fade border-b border-line"
                      style={{ "--d": `${index * 45}ms` } as React.CSSProperties}
                    >
                      <Link
                        href={link.href}
                        onClick={close}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-14 items-center justify-between py-4 font-display text-[1.75rem] font-medium tracking-[-0.035em]",
                          active ? "text-accent" : "text-foreground",
                        )}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="relative mt-10">
              <Button href="/contact" onClick={close} className="w-full">
                Let&rsquo;s Talk
              </Button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
