import type { CSSProperties } from "react";
import type { CompanyCoverInfo } from "@/types/portfolio";
import "./CompanyCover.scss";

/** Square cover for a company, drawn with CSS so it's sharp at any size. */
const CompanyCover = ({ label, labelSize, color, art }: CompanyCoverInfo) => (
  <span
    className={`company-cover company-cover--${art}`}
    style={
      {
        "--cover-color": color,
        "--cover-label-size": `${labelSize}cqi`,
      } as CSSProperties
    }
    aria-hidden="true"
  >
    <span className="company-cover__label">{label}</span>
  </span>
);

export default CompanyCover;
