"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

interface AccordionItem {
  question: string;
  answer: string;
}

interface AccordionProps {
  items: AccordionItem[];
  /** Index open on first render. Pass null for all closed. */
  defaultOpen?: number | null;
}

/** Single-open accordion. Buttons are native, so Enter and Space work. */
export function Accordion({ items, defaultOpen = 0 }: AccordionProps) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const baseId = useId();

  return (
    <div className="border-t border-line">
      {items.map((item, index) => {
        const isOpen = open === index;
        const buttonId = `${baseId}-button-${index}`;
        const panelId = `${baseId}-panel-${index}`;

        return (
          <div key={item.question} className="border-b border-line">
            <h3 className="font-sans">
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : index)}
                className="group flex w-full items-center justify-between gap-6 py-6 text-left md:py-7"
              >
                <span
                  className={cn(
                    "font-display text-lg font-medium tracking-[-0.02em] transition-colors duration-300 md:text-[1.375rem]",
                    isOpen
                      ? "text-foreground"
                      : "text-foreground/85 group-hover:text-foreground",
                  )}
                >
                  {item.question}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full border transition duration-300",
                    isOpen
                      ? "rotate-45 border-primary bg-primary text-ink"
                      : "border-line text-muted group-hover:border-muted group-hover:text-foreground",
                  )}
                >
                  <Plus className="size-4" strokeWidth={2} />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              data-open={isOpen}
              inert={!isOpen}
              className="accordion-panel"
            >
              <div className="overflow-hidden">
                <p className="max-w-[62ch] pb-7 pr-12 text-muted md:text-[1.0625rem]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
