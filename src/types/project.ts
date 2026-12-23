import type { ImageMetadata } from "astro";

export type Shot = { src: ImageMetadata; caption: string; alt: string };

export type Project = {
  slug: string;
  title: string;
  tabLabel?: string;
  tone?: "teal" | "violet";
  category: string;
  period: string;
  /** Portada de escritorio y resto de vistas horizontales, seguidas de las móviles. */
  gallery: [Shot, Shot, ...Shot[]];
  summary: string;
  problem: string;
  contribution: string;
  stack: Record<string, string[]>;
  code: string;
  live?: string;
};
