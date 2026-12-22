import "./Equalizer.scss";

const BARS = [0, 1, 2, 3];

export interface EqualizerProps {
  /** Still bars: it's the current track, but it isn't playing. */
  paused?: boolean;
}

/** The little bars that move next to whatever is playing. */
const Equalizer = ({ paused = false }: EqualizerProps) => (
  <span
    className={`equalizer${paused ? " equalizer--paused" : ""}`}
    aria-hidden="true"
  >
    {BARS.map((bar) => (
      <span className="equalizer__bar" key={bar} />
    ))}
  </span>
);

export default Equalizer;
