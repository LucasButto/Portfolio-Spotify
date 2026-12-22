import { Fragment } from "react";
import type { CSSProperties } from "react";

import SectionHeader from "@/components/SectionHeader/SectionHeader";
import { skillGroups } from "@/data";
import { useI18n } from "@/hooks/useI18n";
import "./Skills.scss";

const Skills = () => {
  const { copy, tr } = useI18n();

  return (
    <section className="skills" id="skills" aria-labelledby="skills-title">
      <SectionHeader
        id="skills-title"
        title={copy.skills.title}
        hint={copy.skills.hint}
      />

      <div className="skills__groups">
        <div className="skills__grid">
          {skillGroups.map((group) => (
            <article
              className={`skills__tile skills__tile--${group.id}`}
              key={group.id}
              style={{ "--tile": group.color } as CSSProperties}
            >
              <h3 className="skills__category">{tr(group.category)}</h3>

              <p className="skills__names">
                {group.items.map((skill, index) => (
                  <Fragment key={skill.name}>
                    {index > 0 && ", "}
                    <a
                      className="skills__link"
                      href={skill.link}
                      target="_blank"
                      rel="noreferrer"
                      title={copy.skills.learnMore(skill.name)}
                    >
                      {skill.note
                        ? `${skill.name} (${tr(skill.note)})`
                        : skill.name}
                    </a>
                  </Fragment>
                ))}
              </p>

              {/* Decorative: every skill is already named above. The SCSS picks
                  which covers show at each size. */}
              <div className="skills__covers" aria-hidden="true">
                {group.items.map((skill) => (
                  <span
                    className="skills__cover"
                    key={skill.name}
                    style={{ backgroundColor: skill.cover }}
                  >
                    <img src={skill.logo} alt="" loading="lazy" />
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
