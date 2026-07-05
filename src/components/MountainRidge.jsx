// A layered, hand-drawn-feeling ridge line used as SummitLog's signature visual.
// Built as vector paths (not a stock photo) so it's crisp at any size and free to use.
export default function MountainRidge({ className = '' }) {
  return (
    <svg
      viewBox="0 0 1200 300"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M0,220 L140,120 L230,170 L340,60 L430,150 L540,90 L640,180 L760,40 L880,160 L1000,100 L1100,190 L1200,130 L1200,300 L0,300 Z"
        fill="var(--color-summit-800)"
        opacity="0.55"
      />
      <path
        d="M0,260 L110,190 L200,230 L320,140 L410,210 L520,150 L620,240 L740,110 L860,220 L980,160 L1080,240 L1200,190 L1200,300 L0,300 Z"
        fill="var(--color-summit-ridge)"
        opacity="0.75"
      />
      <path
        d="M0,285 L90,250 L180,275 L300,220 L400,265 L500,230 L610,280 L720,205 L840,270 L960,235 L1080,278 L1200,250 L1200,300 L0,300 Z"
        fill="var(--color-summit-900)"
      />
    </svg>
  )
}
