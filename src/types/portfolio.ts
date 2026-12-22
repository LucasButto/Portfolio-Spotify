import type { Localized } from "./i18n";

export type SectionId =
  | "home"
  | "about"
  | "skills"
  | "experience"
  | "projects"
  | "education";

export type NavIcon =
  | "home"
  | "user"
  | "sparkles"
  | "briefcase"
  | "grid"
  | "school";

export interface NavItem {
  id: SectionId;
  label: Localized;
  icon: NavIcon;
}

export type SocialIcon = "github" | "linkedin" | "email" | "resume";

export interface SocialLink {
  name: string | Localized;
  title: Localized;
  href: string | Localized;
  icon: SocialIcon;
  /** Marks the link as a document (the CV) so the browser previews it. */
  isFile?: boolean;
}

export interface Profile {
  name: string;
  role: Localized;
  verified: boolean;
  /** Circular portrait used by the desktop hero and the player bar. */
  avatar: string;
  /** Full-bleed photo behind the mobile hero, Spotify artist-page style. */
  banner: string;
  email: string;
  socials: SocialLink[];
}

export interface AboutInfo {
  title: Localized;
  paragraphs: Localized<string[]>;
}

export interface Skill {
  name: string;
  /** Optional qualifier rendered in parentheses, e.g. "(learning)". */
  note?: Localized;
  logo: string;
  /** Background behind the logo when it's shown as a cover. */
  cover: string;
  link: string;
}

/** Also picks how the covers are laid out in the tile (see Skills.scss). */
export type SkillGroupId =
  | "languages"
  | "frontend"
  | "backend"
  | "tools"
  | "ai";

export interface SkillGroup {
  id: SkillGroupId;
  /** Tile background. Dark enough for white text on top. */
  color: string;
  category: Localized;
  items: Skill[];
}

/** Drawing behind the name on a company's cover (see CompanyCover.scss). */
export type CoverArt = "rings" | "stripes" | "stripes-mirrored" | "fold";

export interface CompanyCoverInfo {
  /** The company's name, as it's written on the cover. */
  label: string;
  /** Size of that name, in hundredths of the cover's width. */
  labelSize: number;
  color: string;
  art: CoverArt;
}

export interface ExperienceItem {
  role: Localized;
  company: string;
  cover: CompanyCoverInfo;
  description: Localized;
  /** `YYYY-MM`, used to compute the period label and the track "duration". */
  start: string;
  /** `YYYY-MM`, or `null` when it is the current job. */
  end: string | null;
  tags: string[];
}

export type ImageAlign = "left" | "center" | "right";

export interface Project {
  id: string;
  name: string;
  /** Overrides `name` when the label itself needs translating. */
  nameLabel?: Localized;
  subtitle: Localized;
  accent: string;
  image: string;
  /** Horizontal focus point for the cover image. Defaults to "center". */
  alignImage?: ImageAlign;
  description?: Localized;
  skills?: string[];
  github?: string;
  link?: string;
  /** Placeholder card for the projects still in the oven. */
  comingSoon?: boolean;
}

export interface EducationItem {
  degree: Localized;
  institution?: string;
  period: string;
  description: Localized;
  type: Localized;
}
