import { useId } from "react";
import { scenes, type SceneId } from "./story.ts";

const FLOOR = 232;
const FED_HEIGHT = 50;
const BAND = FLOOR - FED_HEIGHT;

const walls = { morning: "#c3ced1", day: "#d6b08c", evening: "#a58a70" };

const specks: Array<[x: number, y: number, r: number]> = [
  [0.14, 0.2, 2.2], [0.62, 0.12, 1.8], [0.38, 0.34, 2.8], [0.84, 0.3, 2.1],
  [0.24, 0.55, 3.1], [0.55, 0.5, 2.4], [0.76, 0.62, 3.4], [0.1, 0.74, 2.6],
  [0.44, 0.72, 3.6], [0.9, 0.8, 2.3], [0.3, 0.88, 2.9], [0.66, 0.86, 3.2],
  [0.5, 0.2, 1.6], [0.18, 0.4, 1.9], [0.72, 0.44, 2.7], [0.92, 0.52, 1.7],
  [0.36, 0.6, 2.2], [0.6, 0.68, 2.0], [0.82, 0.92, 2.6], [0.08, 0.9, 2.1],
  [0.48, 0.92, 2.4], [0.26, 0.72, 1.8],
];

function surfaceOf(rise: number): number {
  return FLOOR - FED_HEIGHT * (1 + rise / 100);
}

function mercuryOf(temp: number): number {
  return 204 - (temp - 10) * 5;
}

export function Jar({
  scene: id,
  className,
}: {
  scene: SceneId;
  className?: string;
}) {
  const glow = useId();
  const scene = scenes[id];
  const surface = surfaceOf(scene.rise);
  const bend = scene.top === "dome" ? -8 : scene.top === "sunk" ? 6 : -1.5;
  const peak = scene.peak === undefined ? undefined : surfaceOf(scene.peak);
  const mercury = mercuryOf(scene.temp);
  const depth = FLOOR - surface;
  const shown = specks.slice(0, Math.min(specks.length, 7 + scene.rise / 8));

  return (
    <svg
      viewBox="0 0 180 270"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={`A jar of starter risen ${scene.rise}% over its rubber band, beside a thermometer at ${scene.temp} °C`}
    >
      <defs>
        <radialGradient id={glow} cx="0.85" cy="0.1" r="0.9">
          <stop offset="0" stopColor="#ffc46b" stopOpacity="0.3" />
          <stop offset="1" stopColor="#ffc46b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="180" height="270" fill={walls[scene.light]} />
      {scene.light !== "morning" && (
        <g fill="#f6f3ec" stroke="#00000022">
          {[0, 1, 2].map((fin) => (
            <rect key={fin} x={-6 + fin * 11} y="120" width="9" height="120" rx="4" />
          ))}
        </g>
      )}
      <rect y="236" width="180" height="34" fill="#7d5f41" />
      <rect y="236" width="180" height="3" fill="#00000026" />

      <rect x="136" y="78" width="28" height="154" rx="4" fill="#94643a" />
      <rect x="148" y="90" width="4" height="124" rx="2" fill="#f7f4ee" />
      <rect x="148.8" y={mercury} width="2.4" height={216 - mercury} fill="#d6402b" />
      <circle cx="150" cy="219" r="6.5" fill="#d6402b" />
      {[10, 15, 20, 25, 30].map((degrees) => (
        <g key={degrees}>
          <line
            x1="153.5"
            x2={degrees % 10 === 0 ? 160 : 157.5}
            y1={mercuryOf(degrees)}
            y2={mercuryOf(degrees)}
            stroke="#fbf3e4"
            strokeWidth="0.9"
          />
          {degrees % 10 === 0 && (
            <text
              x="145.5"
              y={mercuryOf(degrees) + 2.3}
              textAnchor="end"
              fontFamily="ui-sans-serif, system-ui"
              fontWeight="700"
              fontSize="6.5"
              fill="#fbf3e4"
            >
              {degrees}
            </text>
          )}
        </g>
      ))}

      <rect x="36" y="52" width="84" height="184" rx="10" fill="#ffffff" opacity="0.3" />
      {peak !== undefined && (
        <path
          d={`M40 ${peak + 3} Q50 ${peak - 2} 60 ${peak + 2} T80 ${peak + 1} T100 ${peak + 3} T116 ${peak} L116 ${surface + 8} L40 ${surface + 8} Z`}
          fill="#f1e6cc"
          opacity="0.45"
        />
      )}
      <path
        d={`M40 ${surface} Q78 ${surface + bend * 2} 116 ${surface} L116 ${FLOOR - 8} Q116 ${FLOOR} 108 ${FLOOR} L48 ${FLOOR} Q40 ${FLOOR} 40 ${FLOOR - 8} Z`}
        fill="#f1e6cc"
      />
      {shown.map(([x, y, r], index) => (
        <circle
          key={index}
          cx={46 + x * 64}
          cy={surface + 6 + y * (depth - 12)}
          r={scene.rise > 50 ? r : r * 0.6}
          fill="#d8c59c"
          opacity="0.75"
        />
      ))}
      <rect x="98" y="62" width="10" height="170" fill="#fbf6e4" opacity="0.8" />
      {Array.from({ length: 16 }, (_, tick) => (
        <line
          key={tick}
          x1="98"
          x2={tick % 5 === 0 ? 106 : 103}
          y1={FLOOR - tick * 10}
          y2={FLOOR - tick * 10}
          stroke="#6b5d42"
          strokeWidth="0.8"
        />
      ))}
      <rect x="36" y="52" width="84" height="184" rx="10" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.9" />
      <rect x="33" y="45" width="90" height="11" rx="4" fill="#ffffff" opacity="0.75" />
      <line x1="46" y1="66" x2="46" y2="222" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
      <rect x="35" y={BAND - 2.25} width="86" height="4.5" rx="2.25" fill="#2f6fd1" />

      {scene.light === "evening" && (
        <>
          <rect width="180" height="270" fill="#160d04" opacity="0.16" />
          <rect width="180" height="270" fill={`url(#${glow})`} />
        </>
      )}

    </svg>
  );
}
