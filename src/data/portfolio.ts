import type { Project } from "@/types";

/**
 * Starting content. `npm run setup` copies it into the database once; after
 * that, projects are managed in the dashboard. It is also what the site shows
 * while no database is connected.
 *
 * Entries with `concept: true` are websites we designed ourselves, not work a
 * client commissioned. Several say so in their own footers, so keep the label.
 *
 * For a real project, also add where available:
 *   stack: ["Next.js", "Tailwind CSS"],
 *   liveUrl: "https://...",
 */
const photo = (name: string, alt: string) => ({
  src: `/images/portfolio/${name}.webp`,
  alt,
  width: 1600,
  height: 1000,
});

export const projects: Project[] = [
  {
    slug: "phoenix-aviation",
    name: "Phoenix Aviation",
    category: "Website Development",
    description:
      "A website for an aircraft maintenance and cabin completion centre in Dubai, presenting its hangars, services, capabilities and contact details.",
    image: photo(
      "phoenix-aviation",
      "Phoenix Aviation homepage showing an airliner inside a hangar",
    ),
    liveUrl: "https://www.phoenix-aviation.fr/",
  },
  {
    slug: "hotel-nocturne",
    name: "Hotel Nocturne",
    category: "Website Development",
    description:
      "A website for a desert hotel that comes alive after dark, with an hour-by-hour evening guide, its rooms, dinner and a booking form.",
    image: photo(
      "hotel-nocturne",
      "Hotel Nocturne homepage showing the hotel lit up at night among palm trees",
    ),
    liveUrl: "https://hotel-1-1gh.pages.dev/",
    concept: true,
  },
  {
    slug: "tirta-pool-villas",
    name: "TIRTA Pool Villas",
    category: "Website Development",
    description:
      "A website for private pool villas in a jungle valley, following one day by the water, with the villas and a booking form.",
    image: photo(
      "tirta",
      "TIRTA homepage showing an infinity pool above a wooded valley",
    ),
    liveUrl: "https://hotel-5.pages.dev/",
    concept: true,
  },
  {
    slug: "brume-lodge",
    name: "Brume Lodge",
    category: "Website Development",
    description:
      "A website for a mountain lodge designed like a magazine issue, with a contents page, feature stories and a form to ask about dates.",
    image: photo(
      "brume-lodge",
      "Brume Lodge homepage with the name filled by a misty pine forest",
    ),
    liveUrl: "https://hotel-2.pages.dev/",
    concept: true,
  },
  {
    slug: "altura-island",
    name: "Altura Island",
    category: "Website Development",
    description:
      "A website for a private island resort that flies visitors down from the sky to the lagoon, with its villas and an availability form.",
    image: photo(
      "altura-island",
      "Altura Island homepage showing deep blue ocean from above",
    ),
    liveUrl: "https://hotel-3.pages.dev/",
    concept: true,
  },
  {
    slug: "noir-enterprise",
    name: "Noir Enterprise",
    category: "Website Development",
    description:
      "An unofficial website concept for a used vehicle dealer, with an inventory of cars, trucks and vans, financing information and viewing requests.",
    image: photo(
      "noir-enterprise",
      "Noir Enterprise homepage showing a pickup truck under a bridge",
    ),
    liveUrl: "https://car-sale.pages.dev/",
    concept: true,
  },
  {
    slug: "villa-solenne",
    name: "Villa Solenne",
    category: "Website Development",
    description:
      "A website for a small seaside hotel told through postcards and photo prints, with its rooms and a booking form.",
    image: photo(
      "villa-solenne",
      "Villa Solenne homepage with holiday photo prints scattered around the words Wish you were here",
    ),
    liveUrl: "https://hotel-4.pages.dev/",
    concept: true,
  },
  {
    slug: "jrm-landscaping",
    name: "JRM Landscaping",
    category: "Website Development",
    description:
      "An unofficial website concept for a landscaping business in Florida, with its services, a gallery of work and a free estimate form.",
    image: photo(
      "jrm-landscaping",
      "JRM Landscaping homepage showing a house with a tiled roof and garden",
    ),
    liveUrl: "https://garden-bs1.pages.dev/",
    concept: true,
  },
];

export const projectHref = (slug: string) => `/portfolio/${slug}`;
