import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import EmailIcon from "@mui/icons-material/Email";
import GitHubIcon from "@mui/icons-material/GitHub";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import PauseRoundedIcon from "@mui/icons-material/PauseRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import VerifiedIcon from "@mui/icons-material/Verified";
import type { SvgIconComponent } from "@mui/icons-material";
import { useState } from "react";

import SocialButton from "@/components/SocialButton/SocialButton";
import { profile, shippedProjects, totalSkills } from "@/data";
import { useI18n } from "@/hooks/useI18n";
import { usePlayer } from "@/hooks/usePlayer";
import type { SocialIcon } from "@/types/portfolio";
import { projectName } from "@/utils/project";
import "./Hero.scss";

const socialIcons: Record<SocialIcon, SvgIconComponent> = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  email: EmailIcon,
  resume: DescriptionRoundedIcon,
};

const Hero = () => {
  const { currentProject, currentJob, isPlaying, togglePlay } = usePlayer();
  const { copy, tr, locale } = useI18n();
  // Narrow panels fold it; everywhere else there's room for the whole text.
  const [isBioOpen, setIsBioOpen] = useState(false);

  // Falls back to the latest project so the line keeps its height while idle.
  const nowPlaying = currentJob
    ? `${tr(currentJob.role)}, ${currentJob.company}`
    : projectName(currentProject ?? shippedProjects[0], locale);

  return (
    <section className="hero" id="home" aria-label={copy.hero.label}>
      <div className="hero__banner">
        <img
          className="hero__photo"
          src={profile.banner}
          alt={copy.hero.photoOf(profile.name)}
        />

        {profile.verified && (
          <p className="hero__verified">
            <VerifiedIcon aria-hidden="true" />
            {copy.hero.verified}
          </p>
        )}

        {/* The role is part of the h1, it's what people search for. */}
        <h1>
          <span className="hero__name">{profile.name}</span>{" "}
          <span className="hero__role">{tr(profile.role)}</span>
        </h1>
        <p className="hero__meta">
          {copy.hero.meta(shippedProjects.length, totalSkills)}
        </p>
      </div>

      <div className={`hero__bio${isBioOpen ? " hero__bio--open" : ""}`}>
        <div className="hero__paragraphs" id="hero-bio">
          {tr(profile.bio).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <button
          type="button"
          className="hero__more"
          onClick={() => setIsBioOpen((isOpen) => !isOpen)}
          aria-expanded={isBioOpen}
          aria-controls="hero-bio"
        >
          {isBioOpen ? copy.hero.readLess : copy.hero.readMore}
        </button>
      </div>

      <div className="hero__actions">
        <div className="hero__buttons">
          <button
            type="button"
            className="hero__play"
            onClick={togglePlay}
            aria-label={
              isPlaying ? copy.hero.pauseCurrent : copy.hero.playLatest
            }
            title={isPlaying ? copy.hero.pause : copy.hero.playLatest}
          >
            {isPlaying ? (
              <PauseRoundedIcon aria-hidden="true" />
            ) : (
              <PlayArrowRoundedIcon aria-hidden="true" />
            )}
          </button>

          <div className="hero__links">
            {profile.socials.map((social) => {
              const Icon = socialIcons[social.icon];
              return (
                <SocialButton
                  key={social.icon}
                  href={
                    typeof social.href === "string" ? social.href : tr(social.href)
                  }
                  title={tr(social.title)}
                  label={
                    typeof social.name === "string" ? social.name : tr(social.name)
                  }
                  icon={<Icon />}
                  isFile={social.isFile}
                />
              );
            })}
          </div>
        </div>

        {/* Always rendered so showing it never shifts the sections below. */}
        <span
          className={`hero__now-playing${
            isPlaying ? "" : " hero__now-playing--hidden"
          }`}
          aria-hidden={!isPlaying}
        >
          {copy.hero.nowPlaying} · {nowPlaying}
        </span>
      </div>
    </section>
  );
};

export default Hero;
