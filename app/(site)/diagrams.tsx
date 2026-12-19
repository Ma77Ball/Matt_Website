// One hand-drawn SVG per project, keyed by Thoughts slug. Each draws in white on
// a gradient cover (cover-0/1/2) so it reads in both light and dark themes.
// viewBox is always 0 0 400 200. Used by the /code featured cards AND the
// Thoughts cards, so there is one diagram per project in one place.
//
// To add a project diagram: write a `<Foo>Diagram` component below, then map its
// Thoughts slug to it in DIAGRAMS. A slug with no entry simply shows the plain
// gradient cover (ProjectDiagram returns null).
import React from "react";

const W = "#ffffff";
const FILL = "rgba(255,255,255,0.16)";

/** Right-pointing arrow made of a line + chevron, from (x) to (x+len) at y. */
function Arrow({ x, y, len = 46 }: { x: number; y: number; len?: number }) {
  return (
    <g stroke={W} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x} ${y} H${x + len}`} />
      <path d={`M${x + len - 8} ${y - 7} l8 7 -8 7`} />
    </g>
  );
}

function svgProps(label: string) {
  return { viewBox: "0 0 400 200", className: "feat-svg", role: "img" as const, "aria-label": label };
}

/* ------------------------------- featured 4 ------------------------------- */

function McdDiagram() {
  return (
    <svg {...svgProps("Agents pass through a locked gate to a human-approved proposal")}>
      <g stroke={W} strokeWidth="2.4" fill={FILL}>
        <rect x="18" y="54" width="58" height="28" rx="7" />
        <rect x="18" y="90" width="58" height="28" rx="7" />
        <rect x="18" y="126" width="58" height="28" rx="7" />
      </g>
      <Arrow x={82} y={104} len={46} />
      <g fill={FILL} stroke={W} strokeWidth="2.4">
        <rect x="138" y="84" width="44" height="40" rx="8" />
        <path d="M148 84 v-8 a12 12 0 0 1 24 0 v8" fill="none" />
        <circle cx="160" cy="104" r="4.5" fill={W} stroke="none" />
      </g>
      <Arrow x={188} y={104} len={44} />
      <g fill={FILL} stroke={W} strokeWidth="2.4">
        <rect x="242" y="76" width="54" height="56" rx="8" />
        <path d="M252 92 H286 M252 104 H286 M252 116 H276" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <Arrow x={302} y={104} len={36} />
      <g>
        <circle cx="368" cy="104" r="20" fill="#F24B4B" stroke={W} strokeWidth="2.4" />
        <path d="M359 104 l6 6 12 -13" fill="none" stroke={W} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function EchelonDiagram() {
  return (
    <svg {...svgProps("Behavior test cards with checks in front of a hidden code block")}>
      <g opacity="0.45" stroke={W} strokeWidth="2" fill="rgba(255,255,255,0.1)" strokeLinecap="round">
        <rect x="150" y="30" width="200" height="150" rx="10" />
        <path d="M168 58 H250 M168 78 H320 M168 98 H230 M168 118 H300 M168 138 H210 M168 158 H280" />
      </g>
      <g>
        <rect x="40" y="46" width="150" height="20" rx="10" fill="#FCBB45" stroke={W} strokeWidth="2" />
        <path d="M54 56 l4 4 7 -8" fill="none" stroke="#1b2027" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g fill="rgba(255,255,255,0.18)" stroke={W} strokeWidth="2.4" strokeLinecap="round">
        <rect x="40" y="80" width="150" height="34" rx="8" />
        <rect x="40" y="124" width="150" height="34" rx="8" />
        <path d="M58 97 h70 M58 141 h70" />
      </g>
      <g fill="none" stroke="#1b2027" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="166" cy="97" r="11" fill={W} stroke={W} />
        <circle cx="166" cy="141" r="11" fill={W} stroke={W} />
        <path d="M160 97 l4 4 8 -9" />
        <path d="M160 141 l4 4 8 -9" />
      </g>
    </svg>
  );
}

function VectorDiagram() {
  const dots = [
    [70, 60], [120, 110], [95, 160], [180, 45], [250, 80], [330, 55],
    [300, 150], [360, 120], [150, 165], [230, 150],
  ];
  const q: [number, number] = [255, 110];
  const near: [number, number][] = [[250, 80], [300, 150], [230, 150]];
  return (
    <svg {...svgProps("Embedded points in vector space with a query and its nearest neighbors")}>
      <g stroke={W} strokeWidth="1.8" strokeDasharray="4 5" fill="none" opacity="0.85">
        {near.map(([x, y], i) => (
          <line key={i} x1={q[0]} y1={q[1]} x2={x} y2={y} />
        ))}
      </g>
      <circle cx={q[0]} cy={q[1]} r="46" fill="none" stroke={W} strokeWidth="1.6" strokeDasharray="3 6" opacity="0.7" />
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5.5" fill="rgba(255,255,255,0.55)" />
      ))}
      {near.map(([x, y], i) => (
        <circle key={`n${i}`} cx={x} cy={y} r="6.5" fill={W} />
      ))}
      <circle cx={q[0]} cy={q[1]} r="9" fill="#F24B4B" stroke={W} strokeWidth="2.4" />
    </svg>
  );
}

function LocalAiDiagram() {
  return (
    <svg {...svgProps("Cloud inference made optional while a model runs on a local device with a lock")}>
      <g opacity="0.5" stroke={W} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M150 48 a20 20 0 0 1 39 -6 a16 16 0 0 1 10 30 h-50 a17 17 0 0 1 1 -24" fill="rgba(255,255,255,0.08)" />
        <path d="M138 30 L212 86" stroke="#F24B4B" strokeWidth="3" opacity="0.9" />
      </g>
      <g fill={FILL} stroke={W} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="120" y="96" width="160" height="78" rx="12" />
        <rect x="170" y="118" width="60" height="38" rx="7" />
        <path d="M184 118 v-8 M216 118 v-8 M184 156 v8 M216 156 v8 M170 132 h-8 M170 144 h-8 M238 132 h8 M238 144 h8" />
      </g>
      <text x="200" y="142" textAnchor="middle" fontSize="15" fontFamily="monospace" fill={W} stroke="none">AI</text>
      <g transform="translate(286 70)">
        <rect x="0" y="12" width="34" height="28" rx="6" fill="#FCBB45" stroke={W} strokeWidth="2.2" />
        <path d="M7 12 v-6 a10 10 0 0 1 20 0 v6" fill="none" stroke={W} strokeWidth="2.2" />
        <circle cx="17" cy="26" r="3.6" fill="#1b2027" stroke="none" />
      </g>
    </svg>
  );
}

/* --------------------------------- the rest -------------------------------- */

function ObservabilityDiagram() {
  return (
    <svg {...svgProps("A latency line chart above trace spans")}>
      <path d="M40 40 V120 H330" stroke={W} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.9" />
      <polyline points="40,105 90,88 130,98 175,66 220,78 265,50 320,60" fill="none" stroke={W} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="#F24B4B" stroke={W} strokeWidth="1.5">
        <circle cx="175" cy="66" r="4.5" />
        <circle cx="265" cy="50" r="4.5" />
      </g>
      <g fill="rgba(255,255,255,0.78)">
        <rect x="40" y="138" width="150" height="10" rx="5" />
        <rect x="70" y="154" width="120" height="10" rx="5" />
        <rect x="110" y="170" width="90" height="10" rx="5" />
        <rect x="210" y="138" width="110" height="10" rx="5" />
        <rect x="235" y="154" width="70" height="10" rx="5" />
      </g>
    </svg>
  );
}

function ResultPanelDiagram() {
  return (
    <svg {...svgProps("A data table rendering fast, marked by a lightning bolt")}>
      <rect x="48" y="40" width="250" height="120" rx="10" fill="rgba(255,255,255,0.14)" stroke={W} strokeWidth="2.4" />
      <path d="M48 66 H298" stroke={W} strokeWidth="2.2" />
      <g stroke={W} strokeWidth="1.8" opacity="0.85">
        <path d="M123 40 V160 M198 40 V160 M273 40 V160" />
        <path d="M48 92 H298 M48 118 H298 M48 144 H298" />
      </g>
      <path d="M322 52 l-28 48 h20 l-10 48 38 -62 h-22 z" fill="#FCBB45" stroke={W} strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

function BenchmarkDiagram() {
  return (
    <svg {...svgProps("A bar chart comparing systems")}>
      <path d="M50 40 V150 H340" stroke={W} strokeWidth="2" fill="none" strokeLinecap="round" />
      <g stroke={W} strokeWidth="2">
        <rect x="82" y="95" width="44" height="55" fill="rgba(255,255,255,0.3)" />
        <rect x="150" y="70" width="44" height="80" fill="rgba(255,255,255,0.45)" />
        <rect x="218" y="110" width="44" height="40" fill="rgba(255,255,255,0.3)" />
        <rect x="286" y="55" width="44" height="95" fill="#FCBB45" />
      </g>
    </svg>
  );
}

function OnDeviceDiagram() {
  return (
    <svg {...svgProps("A large teacher model distilled into a small student model on a device")}>
      <circle cx="104" cy="100" r="46" fill={FILL} stroke={W} strokeWidth="2.4" />
      <g stroke={W} strokeWidth="1.6" opacity="0.85">
        <path d="M89 86 L121 84 M89 86 L98 114 M121 84 L126 112 M98 114 L126 112" />
      </g>
      <g fill={W}>
        <circle cx="89" cy="86" r="4" />
        <circle cx="121" cy="84" r="4" />
        <circle cx="98" cy="114" r="4" />
        <circle cx="126" cy="112" r="4" />
      </g>
      <Arrow x={160} y={100} len={48} />
      <rect x="224" y="62" width="128" height="80" rx="10" fill="rgba(255,255,255,0.1)" stroke={W} strokeWidth="2.4" />
      <circle cx="288" cy="100" r="26" fill="rgba(255,255,255,0.18)" stroke={W} strokeWidth="2.4" />
      <g fill={W}>
        <circle cx="280" cy="95" r="3" />
        <circle cx="296" cy="94" r="3" />
        <circle cx="288" cy="108" r="3" />
      </g>
      <path d="M264 150 H312" stroke={W} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function SemanticSearchDiagram() {
  return (
    <svg {...svgProps("A magnifier over a ranked list of results")}>
      <g fill="rgba(255,255,255,0.3)" stroke={W} strokeWidth="2">
        <rect x="48" y="52" width="180" height="24" rx="6" />
        <rect x="48" y="88" width="180" height="24" rx="6" />
        <rect x="48" y="124" width="180" height="24" rx="6" />
      </g>
      <rect x="48" y="52" width="180" height="24" rx="6" fill="#FCBB45" stroke={W} strokeWidth="2" />
      <g stroke={W} strokeWidth="3.4" fill="none" strokeLinecap="round">
        <circle cx="300" cy="96" r="40" fill="rgba(255,255,255,0.12)" />
        <path d="M330 126 L360 156" />
      </g>
    </svg>
  );
}

function RlSqlDiagram() {
  return (
    <svg {...svgProps("Natural language translated to a database query, improved by a reward")}>
      <g fill={FILL} stroke={W} strokeWidth="2.4" strokeLinejoin="round">
        <rect x="30" y="68" width="92" height="58" rx="10" />
        <path d="M58 126 l0 16 16 -16" />
      </g>
      <path d="M46 88 H108 M46 104 H98" stroke={W} strokeWidth="2.2" strokeLinecap="round" />
      <Arrow x={132} y={98} len={44} />
      <g fill={FILL} stroke={W} strokeWidth="2.4">
        <ellipse cx="244" cy="74" rx="42" ry="14" />
        <path d="M202 74 V126 a42 14 0 0 0 84 0 V74" />
        <path d="M202 100 a42 14 0 0 0 84 0" fill="none" />
      </g>
      <path d="M332 70 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1 z" fill="#FCBB45" stroke={W} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function ModerationDiagram() {
  return (
    <svg {...svgProps("A shield allowing safe content and blocking abusive content")}>
      <path d="M200 34 l64 22 v34 c0 44 -29 67 -64 80 c-35 -13 -64 -36 -64 -80 V56 z" fill={FILL} stroke={W} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M176 100 l16 16 32 -36" fill="none" stroke={W} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(40 80)">
        <circle cx="20" cy="20" r="20" fill="rgba(242,75,75,0.5)" stroke={W} strokeWidth="2.2" />
        <path d="M12 12 l16 16 M28 12 l-16 16" stroke={W} strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <g transform="translate(300 80)">
        <circle cx="20" cy="20" r="20" fill="rgba(255,255,255,0.18)" stroke={W} strokeWidth="2.2" />
        <path d="M12 20 l5 6 11 -12" fill="none" stroke={W} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function GameTheoryDiagram() {
  return (
    <svg {...svgProps("A two-by-two payoff matrix with one highlighted outcome")}>
      <rect x="130" y="40" width="140" height="120" rx="8" fill="rgba(255,255,255,0.1)" stroke={W} strokeWidth="2.4" />
      <path d="M200 40 V160 M130 100 H270" stroke={W} strokeWidth="2.2" />
      <g fill={W}>
        <circle cx="165" cy="70" r="7" />
        <circle cx="235" cy="70" r="7" />
        <circle cx="165" cy="130" r="7" />
      </g>
      <circle cx="235" cy="130" r="13" fill="#FCBB45" stroke={W} strokeWidth="2.2" />
    </svg>
  );
}

function CompilerDiagram() {
  return (
    <svg {...svgProps("Source code lowered through lexer, parser, and code generation into a binary")}>
      <g fill={FILL} stroke={W} strokeWidth="2.2">
        <rect x="22" y="74" width="52" height="52" rx="8" />
      </g>
      <path d="M32 88 H58 M32 100 H66 M32 112 H52" stroke={W} strokeWidth="2" strokeLinecap="round" />
      <Arrow x={78} y={100} len={20} />
      <g fill="rgba(255,255,255,0.14)" stroke={W} strokeWidth="2.2">
        <rect x="104" y="80" width="54" height="40" rx="7" />
        <rect x="176" y="80" width="54" height="40" rx="7" />
        <rect x="248" y="80" width="54" height="40" rx="7" />
      </g>
      <Arrow x={160} y={100} len={14} />
      <Arrow x={232} y={100} len={14} />
      <Arrow x={304} y={100} len={20} />
      <text x="358" y="106" textAnchor="middle" fontSize="18" fontFamily="monospace" fill={W} stroke="none">10</text>
    </svg>
  );
}

/* --------------------------------- hobbies -------------------------------- */

function RockClimbingDiagram() {
  return (
    <svg {...svgProps("A climber spread across a wall of holds")}>
      <g fill={FILL} stroke={W} strokeWidth="2.4">
        <circle cx="150" cy="48" r="8" />
        <circle cx="258" cy="56" r="8" />
        <circle cx="140" cy="152" r="8" />
        <circle cx="268" cy="150" r="8" />
        <circle cx="96" cy="104" r="7" />
        <circle cx="318" cy="104" r="7" />
      </g>
      <g stroke={W} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="204" cy="80" r="12" fill={FILL} />
        <path d="M204 92 L200 128" />
        <path d="M202 102 L150 48" />
        <path d="M206 102 L258 56" />
        <path d="M200 128 L140 152" />
        <path d="M200 128 L268 150" />
      </g>
    </svg>
  );
}

function KayakingDiagram() {
  return (
    <svg {...svgProps("A paddler in a kayak on the water")}>
      <g stroke={W} strokeWidth="2.4" fill="none" strokeLinecap="round">
        <path d="M58 168 q20 -11 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" />
        <path d="M78 184 q20 -11 40 0 t40 0 t40 0 t40 0 t40 0" />
      </g>
      <path d="M104 140 Q200 172 296 140 Q200 152 104 140 Z" fill={FILL} stroke={W} strokeWidth="2.8" strokeLinejoin="round" />
      <g stroke={W} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="200" cy="92" r="12" fill={FILL} />
        <path d="M200 104 L200 136" />
        <path d="M150 86 L250 120" />
        <path d="M150 86 l-11 -3 m11 3 l-7 11" />
        <path d="M250 120 l11 3 m-11 -3 l7 -11" />
        <path d="M200 114 L170 94" />
        <path d="M200 114 L230 112" />
      </g>
    </svg>
  );
}

function HikingDiagram() {
  return (
    <svg {...svgProps("A trail winding up a mountain to a flag")}>
      <path d="M62 162 L158 58 L212 120 L252 78 L338 162 Z" fill={FILL} stroke={W} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M140 82 L158 58 L176 82 Q158 72 140 82 Z" fill={W} stroke="none" opacity="0.85" />
      <path d="M108 162 Q150 142 160 122 T212 96 Q242 86 262 70" stroke={W} strokeWidth="2.6" fill="none" strokeDasharray="2 9" strokeLinecap="round" />
      <g stroke={W} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M262 70 L262 46" />
        <path d="M262 46 L282 53 L262 60 Z" fill={FILL} />
      </g>
    </svg>
  );
}

function EmbroideryDiagram() {
  return (
    <svg {...svgProps("An embroidery hoop with a stitched flower")}>
      <g stroke={W} fill="none" strokeWidth="3">
        <circle cx="198" cy="106" r="74" />
        <circle cx="198" cy="106" r="63" />
      </g>
      <rect x="188" y="22" width="20" height="14" rx="3" fill={FILL} stroke={W} strokeWidth="2.6" strokeLinejoin="round" />
      <g stroke={W} strokeWidth="2.6" fill="none" strokeDasharray="3 5" strokeLinecap="round">
        <circle cx="198" cy="106" r="14" />
        <circle cx="198" cy="80" r="12" />
        <circle cx="224" cy="106" r="12" />
        <circle cx="198" cy="132" r="12" />
        <circle cx="172" cy="106" r="12" />
      </g>
      <g stroke={W} strokeWidth="2.6" fill="none" strokeLinecap="round">
        <path d="M312 50 L256 96" />
        <path d="M312 50 q-34 8 -46 38" strokeDasharray="3 5" />
      </g>
    </svg>
  );
}

function SkydivingDiagram() {
  return (
    <svg {...svgProps("A parachute canopy with a skydiver below")}>
      <path d="M108 86 Q200 18 292 86 Z" fill={FILL} stroke={W} strokeWidth="2.8" strokeLinejoin="round" />
      <g stroke={W} strokeWidth="2" fill="none">
        <path d="M140 72 V86" />
        <path d="M170 60 V86" />
        <path d="M200 54 V86" />
        <path d="M230 60 V86" />
        <path d="M260 72 V86" />
      </g>
      <g stroke={W} strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M116 86 L196 140" />
        <path d="M160 86 L200 140" />
        <path d="M240 86 L204 140" />
        <path d="M284 86 L204 140" />
      </g>
      <g stroke={W} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="200" cy="150" r="10" fill={FILL} />
        <path d="M200 160 L200 180" />
        <path d="M200 168 L185 177" />
        <path d="M200 168 L215 177" />
      </g>
    </svg>
  );
}

function BikingDiagram() {
  return (
    <svg {...svgProps("A bicycle")}>
      <g stroke={W} fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="118" cy="138" r="38" />
        <circle cx="290" cy="138" r="38" />
        <path d="M186 138 L160 82" />
        <path d="M160 82 L232 82" />
        <path d="M186 138 L232 82" />
        <path d="M232 82 L290 138" />
        <path d="M186 138 L118 138" />
        <path d="M160 82 L118 138" />
        <path d="M149 80 L173 80" />
        <path d="M232 82 L238 70 M225 70 L253 70" />
      </g>
      <circle cx="186" cy="138" r="5" fill={FILL} stroke={W} strokeWidth="2.4" />
    </svg>
  );
}

/* --------------------------------- registry -------------------------------- */

export const DIAGRAMS: Record<string, React.FC> = {
  mcd: McdDiagram,
  echelon: EchelonDiagram,
  "texera-vector-search": VectorDiagram,
  "local-ai-texera": LocalAiDiagram,
  "texera-observability": ObservabilityDiagram,
  "texera-result-panel": ResultPanelDiagram,
  "ai-data-workflow-benchmark": BenchmarkDiagram,
  "on-device-llm-adaptation": OnDeviceDiagram,
  "semantic-search-retrieval": SemanticSearchDiagram,
  "rl-text-to-sql": RlSqlDiagram,
  "content-safety-moderation": ModerationDiagram,
  "ai-game-theory": GameTheoryDiagram,
  "compiler-from-scratch": CompilerDiagram,
  "rock-climbing": RockClimbingDiagram,
  kayaking: KayakingDiagram,
  hiking: HikingDiagram,
  embroidery: EmbroideryDiagram,
  skydiving: SkydivingDiagram,
  biking: BikingDiagram,
};

/** Renders the project's diagram, or nothing if the slug has none. */
export function ProjectDiagram({ slug }: { slug: string }) {
  const Svg = DIAGRAMS[slug];
  return Svg ? (
    <div className="proj-diagram" aria-hidden="true">
      <Svg />
    </div>
  ) : null;
}
