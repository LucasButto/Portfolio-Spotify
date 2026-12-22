import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { experience, shippedProjects } from "@/data";
import type { ExperienceItem, Project } from "@/types/portfolio";
import { PlayerContext } from "./playerContext";
import type { PlayerContextValue } from "./playerContext";

/** Length of the fake track behind the progress bar (3:34, Spotify style). */
const TRACK_LENGTH = 214;

interface PlayerProviderProps {
  children: ReactNode;
}

export const PlayerProvider = ({ children }: PlayerProviderProps) => {
  // One or the other: playing a job takes the project off, and the reverse.
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [currentJob, setCurrentJob] = useState<ExperienceItem | null>(null);
  const [detailProject, setDetailProject] = useState<Project | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;

    const id = window.setInterval(() => {
      setElapsed((value) => (value >= TRACK_LENGTH ? 0 : value + 1));
    }, 1000);

    return () => window.clearInterval(id);
  }, [isPlaying]);

  const playProject = useCallback((project: Project) => {
    setCurrentProject(project);
    setCurrentJob(null);
    setElapsed(0);
    setIsPlaying(true);
  }, []);

  const playJob = useCallback((job: ExperienceItem) => {
    setCurrentJob(job);
    setCurrentProject(null);
    setElapsed(0);
    setIsPlaying(true);
  }, []);

  const togglePlay = useCallback(() => {
    if (!currentProject && !currentJob) {
      playProject(shippedProjects[0]);
      return;
    }
    setIsPlaying((value) => !value);
  }, [currentProject, currentJob, playProject]);

  const step = useCallback(
    (direction: 1 | -1) => {
      if (currentJob) {
        const jobs = experience.length;
        const next = experience.indexOf(currentJob) + direction + jobs;
        playJob(experience[next % jobs]);
        return;
      }

      if (!currentProject) {
        playProject(shippedProjects[0]);
        return;
      }

      const index = shippedProjects.findIndex(
        (project) => project.id === currentProject.id,
      );
      const nextIndex =
        (index + direction + shippedProjects.length) % shippedProjects.length;

      playProject(shippedProjects[nextIndex]);
    },
    [currentProject, currentJob, playProject, playJob],
  );

  const playNext = useCallback(() => step(1), [step]);
  const playPrevious = useCallback(() => step(-1), [step]);

  const openDetail = useCallback(
    (project: Project) => {
      setDetailProject(project);
      if (!project.comingSoon) playProject(project);
    },
    [playProject],
  );

  // Opening the details plays the project, so closing them pauses it.
  const closeDetail = useCallback(() => {
    setDetailProject(null);
    setIsPlaying(false);
  }, []);

  const value = useMemo<PlayerContextValue>(
    () => ({
      currentProject,
      currentJob,
      isPlaying,
      elapsed,
      trackLength: TRACK_LENGTH,
      playProject,
      playJob,
      togglePlay,
      playNext,
      playPrevious,
      detailProject,
      openDetail,
      closeDetail,
    }),
    [
      currentProject,
      currentJob,
      isPlaying,
      elapsed,
      playProject,
      playJob,
      togglePlay,
      playNext,
      playPrevious,
      detailProject,
      openDetail,
      closeDetail,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
  );
};
