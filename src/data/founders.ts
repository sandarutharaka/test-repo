import type { Founder } from "@/types";

/**
 * Portraits live in /public/images/founders (WebP copies of the originals
 * in /founders). objectPosition keeps each face inside the 4:5 card crop.
 */
export const founders: Founder[] = [
  {
    name: "Sandaru",
    role: "Co-Founder",
    image: {
      src: "/images/founders/sandaru-portrait.webp",
      alt: "Portrait of Sandaru, Co-Founder of Nexium44",
      width: 645,
      height: 806,
      objectPosition: "50% 0%",
    },
  },
  {
    name: "Nadula",
    role: "Co-Founder",
    image: {
      src: "/images/founders/nadula-suit.webp",
      alt: "Portrait of Nadula, Co-Founder of Nexium44",
      width: 885,
      height: 1024,
      objectPosition: "50% 0%",
    },
  },
];
