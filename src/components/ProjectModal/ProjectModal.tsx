import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import GitHubIcon from "@mui/icons-material/GitHub";
import LaunchIcon from "@mui/icons-material/Launch";

import SocialButton from "@/components/SocialButton/SocialButton";
import { useI18n } from "@/hooks/useI18n";
import { usePlayer } from "@/hooks/usePlayer";
import { useSheetDrag } from "@/hooks/useSheetDrag";
import { projectCover, projectName } from "@/utils/project";
import "./ProjectModal.scss";

/** How long the sheet takes to leave; keep in step with the SCSS. */
const EXIT_MS = 320;
/** Longest the entrance waits for the cover, so it doesn't pop in mid-slide. */
const COVER_WAIT_MS = 280;

const ProjectModal = () => {
  const { detailProject, closeDetail } = usePlayer();
  const { copy, tr, locale } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLImageElement>(null);

  // Outlives `detailProject` so there is still content while the sheet leaves.
  const [project, setProject] = useState(detailProject);
  const [shown, setShown] = useState(false);
  const open = detailProject !== null;

  if (detailProject && detailProject !== project) setProject(detailProject);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !project) return;

    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let cancelled = false;
    let frame = 0;
    // Two frames: the closed position has to be painted before it can move.
    const reveal = () => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setShown(true));
      });
    };

    Promise.race([
      coverRef.current?.decode().catch(() => undefined),
      new Promise((resolve) => window.setTimeout(resolve, COVER_WAIT_MS)),
    ]).then(reveal);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, [project]);

  // Unmounts the content once the exit transition has played.
  useEffect(() => {
    if (open || !project) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timeout = window.setTimeout(
      () => {
        setProject(null);
        setShown(false);
      },
      reduced ? 0 : EXIT_MS,
    );

    return () => window.clearTimeout(timeout);
  }, [open, project]);

  useSheetDrag(panelRef, scrollRef, open && project !== null, closeDetail);

  const name = project ? projectName(project, locale) : "";

  return (
    <dialog
      className="project-modal"
      ref={dialogRef}
      data-shown={shown && open ? "" : undefined}
      aria-labelledby="project-modal-title"
      // Escape and Android's back gesture: close through state so it animates.
      onCancel={(event) => {
        event.preventDefault();
        closeDetail();
      }}
      // The browser can still force the dialog shut; don't let state drift.
      onClose={(event) => {
        if (!event.currentTarget.open && open) closeDetail();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeDetail();
      }}
    >
      {project && (
        <div
          className="project-modal__panel"
          ref={panelRef}
          style={{ "--accent": project.accent } as CSSProperties}
        >
          <span className="project-modal__handle" aria-hidden="true" />

          <button
            type="button"
            className="project-modal__close"
            onClick={closeDetail}
            aria-label={copy.modal.close}
          >
            <CloseRoundedIcon aria-hidden="true" />
          </button>

          <div className="project-modal__scroll custom-scroll" ref={scrollRef}>
            <div className="project-modal__header">
              <img
                className="project-modal__cover"
                ref={coverRef}
                src={project.image}
                alt={copy.modal.preview(name)}
                // The light cover, already loaded, stands in while this one loads.
                style={{
                  objectPosition: project.alignImage ?? "center",
                  backgroundImage: `url("${projectCover(project)}")`,
                  backgroundPosition: project.alignImage ?? "center",
                  backgroundSize: "cover",
                }}
              />

              <div className="project-modal__intro">
                <p className="project-modal__eyebrow">{copy.modal.eyebrow}</p>
                <h2 className="project-modal__title" id="project-modal-title">
                  {name}
                </h2>
                <p className="project-modal__subtitle">{tr(project.subtitle)}</p>

                <div className="project-modal__links">
                  {project.github && (
                    <SocialButton
                      href={project.github}
                      title={copy.modal.visitRepository}
                      label={copy.modal.repository}
                      icon={<GitHubIcon />}
                    />
                  )}
                  {project.link && (
                    <SocialButton
                      href={project.link}
                      title={copy.modal.goToSite}
                      label={copy.modal.site}
                      icon={<LaunchIcon />}
                      variant="solid"
                    />
                  )}
                </div>
              </div>
            </div>

            {project.description && (
              <p className="project-modal__description">
                {tr(project.description)}
              </p>
            )}

            {project.skills && (
              <div className="project-modal__skills">
                <h3 className="project-modal__skills-title">
                  {copy.modal.skillsUsed}
                </h3>
                <ul className="project-modal__skills-list">
                  {project.skills.map((skill, index) => (
                    <li className="project-modal__skill" key={skill}>
                      <span className="project-modal__skill-index">
                        {index + 1}
                      </span>
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
};

export default ProjectModal;
