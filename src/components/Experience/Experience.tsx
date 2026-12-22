import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import PauseRoundedIcon from "@mui/icons-material/PauseRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import CompanyCover from "@/components/CompanyCover/CompanyCover";
import Equalizer from "@/components/Equalizer/Equalizer";
import { careerStart, experience, profile } from "@/data";
import { useI18n } from "@/hooks/useI18n";
import { usePlayer } from "@/hooks/usePlayer";
import { formatDuration, formatPeriod } from "@/utils/date";
import { holdInPlace } from "@/utils/holdInPlace";
import "./Experience.scss";

/** Covers in the playlist's artwork, as Spotify makes them: two by two. */
const MOSAIC_SIZE = 4;

const Experience = () => {
  const { currentJob, isPlaying, playJob, togglePlay } = usePlayer();
  const { copy, tr, locale } = useI18n();
  // The last job opened. It colors the glow, even once it's folded.
  const [active, setActive] = useState(0);
  const [isOpen, setIsOpen] = useState(true);
  const listRef = useRef<HTMLOListElement>(null);

  // The player bar's previous and next also move through the playlist.
  useEffect(() => {
    if (currentJob) setActive(experience.indexOf(currentJob));
  }, [currentJob]);

  // Like with the projects, opening a job plays it and closing it pauses it.
  const handleRow = (index: number, row: HTMLElement) => {
    if (listRef.current) holdInPlace(row, listRef.current);

    if (index === active && isOpen) {
      setIsOpen(false);
      if (currentJob && isPlaying) togglePlay();
      return;
    }

    setActive(index);
    setIsOpen(true);
    if (experience[index] !== currentJob) playJob(experience[index]);
    else if (!isPlaying) togglePlay();
  };

  return (
    <section
      className="experience"
      id="experience"
      aria-labelledby="experience-title"
      style={
        { "--experience-accent": experience[active].cover.color } as CSSProperties
      }
    >
      <div className="experience__playlist">
        <header className="experience__header">
          <div className="experience__artwork">
            {experience.slice(0, MOSAIC_SIZE).map((job) => (
              <CompanyCover key={job.start} {...job.cover} />
            ))}
          </div>

          <div className="experience__heading">
            <p className="experience__eyebrow">
              {copy.experience.playlist} · {copy.experience.hint}
            </p>
            <h2 className="experience__title" id="experience-title">
              {copy.experience.title}
            </h2>
          </div>

          <div className="experience__meta">
            <span className="experience__owner">
              <img src={profile.avatar} alt="" />
              {profile.name}
            </span>
            <span>
              {copy.experience.roles(experience.length)} ·{" "}
              {formatDuration(careerStart, null, copy)}
            </span>
          </div>
        </header>

        <div className="experience__columns" aria-hidden="true">
          <span className="experience__index">#</span>
          <span>{copy.experience.columnRole}</span>
          <span className="experience__tech">{copy.experience.columnTech}</span>
          <span>{copy.experience.columnPeriod}</span>
          <AccessTimeRoundedIcon />
        </div>

        <ol className="experience__list" ref={listRef}>
          {experience.map((job, index) => {
            const isExpanded = index === active && isOpen;
            const isCurrent = isExpanded || job === currentJob;
            const isRowPlaying = isPlaying && job === currentJob;
            const detailId = `experience-detail-${index}`;
            const period = formatPeriod(job.start, job.end, locale, copy);
            const duration = formatDuration(job.start, job.end, copy);
            const HoverIcon = isExpanded
              ? PauseRoundedIcon
              : PlayArrowRoundedIcon;

            return (
              <li
                className={`experience__row${
                  isCurrent ? " experience__row--current" : ""
                }${isExpanded ? " experience__row--open" : ""}`}
                key={job.start}
              >
                <div className="experience__summary">
                  <span className="experience__index" aria-hidden="true">
                    <span className="experience__number">
                      {isCurrent ? (
                        <Equalizer paused={!isRowPlaying} />
                      ) : (
                        index + 1
                      )}
                    </span>
                    {/* Only when clicking the row plays or pauses it. */}
                    {isExpanded === isRowPlaying && (
                      <HoverIcon className="experience__hover-icon" />
                    )}
                  </span>

                  <div className="experience__track">
                    <CompanyCover {...job.cover} />
                    <div className="experience__names">
                      <h3 className="experience__role">
                        <button
                          type="button"
                          className="experience__toggle"
                          aria-expanded={isExpanded}
                          aria-controls={detailId}
                          onClick={({ currentTarget }) =>
                            handleRow(index, currentTarget)
                          }
                        >
                          {tr(job.role)}
                        </button>
                      </h3>
                      <p className="experience__company">{job.company}</p>
                      <p className="experience__when">
                        <span>{period} ·</span> <span>{duration}</span>
                      </p>
                    </div>
                  </div>

                  <p className="experience__tech">{job.tags.join(", ")}</p>
                  <p className="experience__period">{period}</p>
                  <p className="experience__duration">{duration}</p>

                  <ExpandMoreRoundedIcon
                    className="experience__chevron"
                    aria-hidden="true"
                  />
                </div>

                <div className="experience__detail" id={detailId}>
                  <div className="experience__fold">
                    <p className="experience__description">
                      {tr(job.description)}
                    </p>
                    <ul className="experience__tags">
                      {job.tags.map((tag) => (
                        <li className="experience__tag" key={tag}>
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default Experience;
