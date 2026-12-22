import PauseRoundedIcon from "@mui/icons-material/PauseRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import SkipNextRoundedIcon from "@mui/icons-material/SkipNextRounded";
import SkipPreviousRoundedIcon from "@mui/icons-material/SkipPreviousRounded";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";

import SectionHeader from "@/components/SectionHeader/SectionHeader";
import { projects } from "@/data";
import { useI18n } from "@/hooks/useI18n";
import { usePlayer } from "@/hooks/usePlayer";
import { useSpinIn } from "@/hooks/useSpinIn";
import { useSwipeSteps } from "@/hooks/useSwipeSteps";
import { projectCover, projectName } from "@/utils/project";
import "./Projects.scss";

const COUNT = projects.length;
/** Covers visible at each side of the one in front. */
const VISIBLE_SIDES = 3;
const MAX_TAGS = 4;
/** Share of a cover's width between the front one and its neighbour. */
const STEP_RATIO = 0.6;

const wrap = (index: number) => ((index % COUNT) + COUNT) % COUNT;

/** Position relative to the front cover, going around the shortest way. */
const offsetFrom = (index: number, active: number) => {
  const half = Math.floor(COUNT / 2);
  return wrap(index - active + half) - half;
};

const Projects = () => {
  const { currentProject, isPlaying, togglePlay, openDetail } = usePlayer();
  const { copy, tr, locale } = useI18n();
  const [active, setActive] = useState(0);
  const flowRef = useRef<HTMLUListElement>(null);
  const coverRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const project = projects[active];
  const name = projectName(project, locale);
  const isTrackPlaying = isPlaying && currentProject?.id === project.id;

  // Whatever starts playing elsewhere (player bar, library…) comes to the front.
  const currentId = currentProject?.id;
  useEffect(() => {
    const index = projects.findIndex(({ id }) => id === currentId);
    if (index !== -1) setActive(index);
  }, [currentId]);

  const move = (steps: number) => setActive((index) => wrap(index + steps));

  const catchSpin = useSpinIn(flowRef, active);

  const swipe = useSwipeSteps(
    flowRef,
    () => (coverRefs.current[active]?.offsetWidth ?? 300) * STEP_RATIO,
    move,
    // Swiping the carousel while it spins stops it right there.
    () => {
      const front = catchSpin();
      if (front !== null) setActive(front);
    },
  );

  const handleKeyDown = (event: KeyboardEvent) => {
    const steps = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!steps) return;
    event.preventDefault();
    move(steps);
    // Only the front cover is focusable, so the focus travels with it.
    if (coverRefs.current.includes(event.target as HTMLButtonElement)) {
      coverRefs.current[wrap(active + steps)]?.focus({ preventScroll: true });
    }
  };

  return (
    <section
      className="projects"
      id="projects"
      aria-labelledby="projects-title"
      style={{ "--projects-accent": project.accent } as CSSProperties}
    >
      <SectionHeader
        id="projects-title"
        title={copy.projects.title}
        hint={copy.projects.hint}
      />

      <div
        className="projects__stage"
        role="group"
        aria-labelledby="projects-title"
        onKeyDown={handleKeyDown}
      >
        <ul className="projects__flow" ref={flowRef} {...swipe}>
          {projects.map((item, index) => {
            const offset = offsetFrom(index, active);
            const isFront = offset === 0;

            return (
              <li
                className={`projects__item${
                  Math.abs(offset) > VISIBLE_SIDES
                    ? " projects__item--away"
                    : ""
                }`}
                key={item.id}
                aria-hidden={!isFront}
                style={
                  {
                    "--offset": offset,
                    "--projects-accent": item.accent,
                    zIndex: COUNT - Math.abs(offset),
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  className="projects__cover"
                  ref={(element) => {
                    coverRefs.current[index] = element;
                  }}
                  tabIndex={isFront ? 0 : -1}
                  onClick={() => (isFront ? openDetail(item) : setActive(index))}
                  aria-label={copy.projects.openDetails(
                    projectName(item, locale),
                  )}
                >
                  <img
                    src={projectCover(item)}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    style={{
                      objectPosition: `${item.alignImage ?? "center"} top`,
                    }}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        {/* All stacked in the same cell, so the height never jumps. */}
        <div className="projects__infos">
          {projects.map((item, index) => {
            const skills = item.skills ?? [];

            return (
              <div
                className={`projects__info${
                  index === active ? " projects__info--active" : ""
                }`}
                key={item.id}
              >
                <h3 className="projects__name">{projectName(item, locale)}</h3>
                <p className="projects__subtitle">{tr(item.subtitle)}</p>

                {skills.length > 0 && (
                  <ul className="projects__tags">
                    {skills.slice(0, MAX_TAGS).map((skill) => (
                      <li className="projects__tag" key={skill}>
                        {skill}
                      </li>
                    ))}
                    {skills.length > MAX_TAGS && (
                      <li className="projects__tag">
                        +{skills.length - MAX_TAGS}
                      </li>
                    )}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        <div className="projects__controls">
          <button
            type="button"
            className="projects__arrow"
            onClick={() => move(-1)}
            aria-label={copy.player.previous}
          >
            <SkipPreviousRoundedIcon aria-hidden="true" />
          </button>

          {/* Opening the details also starts playing the project. */}
          <button
            type="button"
            className="projects__play"
            onClick={() => (isTrackPlaying ? togglePlay() : openDetail(project))}
            aria-label={
              isTrackPlaying
                ? copy.projects.pause(name)
                : copy.projects.playAndOpen(name)
            }
          >
            {isTrackPlaying ? (
              <PauseRoundedIcon aria-hidden="true" />
            ) : (
              <PlayArrowRoundedIcon aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="projects__arrow"
            onClick={() => move(1)}
            aria-label={copy.player.next}
          >
            <SkipNextRoundedIcon aria-hidden="true" />
          </button>
        </div>

        {/* A shortcut for the pointer; the arrows cover everyone else. */}
        <div className="projects__dots" aria-hidden="true">
          {projects.map((item, index) => (
            <button
              type="button"
              className={`projects__dot${
                index === active ? " projects__dot--active" : ""
              }`}
              key={item.id}
              tabIndex={-1}
              onClick={() => setActive(index)}
            />
          ))}
        </div>

        <p className="sr-only" aria-live="polite">
          {`${name}, ${active + 1} / ${COUNT}`}
        </p>
      </div>
    </section>
  );
};

export default Projects;
