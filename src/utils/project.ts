import type { Locale } from "@/types/i18n";
import type { Project } from "@/types/portfolio";

/**
 * Project names are proper nouns, so they stay as they are. The ones that are
 * really a description (or the "coming soon" placeholder) carry a `nameLabel`
 * with a translation per language.
 */
export const projectName = (project: Project, locale: Locale): string =>
  project.nameLabel ? project.nameLabel[locale] : project.name;

/**
 * Light version of the image (WebP, 640px tall) for the carousel and the
 * thumbnails: "/projects/pau.png" has it at "/projects/covers/pau.webp".
 */
export const projectCover = ({ image }: Project): string =>
  image.replace(/([^/]+)\.\w+$/, "covers/$1.webp");
