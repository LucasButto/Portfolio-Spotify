import { createContext } from "react";
import type { ExperienceItem, Project } from "@/types/portfolio";

export interface PlayerContextValue {
  /** Project currently "playing" in the bottom bar. */
  currentProject: Project | null;
  /** Job from the experience playlist, when that's what is "playing". */
  currentJob: ExperienceItem | null;
  isPlaying: boolean;
  /** Elapsed seconds of the fake track. */
  elapsed: number;
  trackLength: number;
  playProject: (project: Project) => void;
  playJob: (job: ExperienceItem) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrevious: () => void;
  /** Project shown inside the detail modal. */
  detailProject: Project | null;
  openDetail: (project: Project) => void;
  closeDetail: () => void;
}

export const PlayerContext = createContext<PlayerContextValue | null>(null);
