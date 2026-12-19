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
    <svg {...svgProps("A climbing wall covered with holds and a marked route")}>
      <path d="M92 26 L318 36 L326 182 L82 172 Z" fill="rgba(255,255,255,0.08)" stroke={W} strokeWidth="2.6" strokeLinejoin="round" />
      <g stroke="rgba(255,255,255,0.3)" strokeWidth="1.4">
        <path d="M206 31 L210 178 M88 102 L322 109" />
      </g>
      <path d="M258 164 Q214 150 200 104 Q190 76 150 60" fill="none" stroke={W} strokeWidth="2.2" strokeDasharray="2 8" strokeLinecap="round" />
      <g transform="translate(132 58)">
        <path d="M-16 0 q-2 -14 14 -14 q18 0 16 14 q2 14 -16 14 q-12 0 -14 -14z" fill="rgba(255,255,255,0.92)" />
        <circle r="2.4" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(196 44) rotate(4)">
        <rect x="-17" y="-6" width="34" height="12" rx="6" fill="rgba(255,255,255,0.92)" />
        <circle r="2.4" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(252 56) rotate(-8)">
        <rect x="-16" y="-6" width="32" height="12" rx="6" fill="rgba(255,255,255,0.92)" />
        <circle r="2.4" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(298 74)">
        <path d="M-15 0 q-2 -13 13 -13 q17 0 15 13 q2 13 -15 13 q-11 0 -13 -13z" fill="rgba(255,255,255,0.92)" />
        <circle r="2.4" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(200 104)">
        <path d="M0 -15 q15 3 11 22 q-9 11 -21 1 q-7 -20 10 -23z" fill="rgba(255,255,255,0.92)" />
        <circle r="2.4" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(116 120)">
        <path d="M-22 6 a22 12 0 0 1 44 0z" fill="rgba(255,255,255,0.92)" />
        <circle cy="-1" r="2.4" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(158 98) rotate(-12)">
        <rect x="-15" y="-5" width="30" height="11" rx="5" fill="rgba(255,255,255,0.92)" />
        <circle r="2.2" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(276 118)">
        <circle r="13" fill="rgba(255,255,255,0.92)" />
        <circle r="5" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(298 156)">
        <path d="M-20 5 a20 11 0 0 1 40 0z" fill="rgba(255,255,255,0.92)" />
        <circle cy="-1" r="2.4" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(170 158) rotate(6)">
        <rect x="-12" y="-5" width="24" height="11" rx="5" fill="rgba(255,255,255,0.92)" />
        <circle r="2.2" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(252 162) rotate(-6)">
        <rect x="-11" y="-5" width="22" height="10" rx="5" fill="rgba(255,255,255,0.92)" />
        <circle r="2.2" fill="rgba(0,0,0,0.24)" />
      </g>
      <g transform="translate(120 162) rotate(-4)">
        <rect x="-11" y="-5" width="22" height="10" rx="5" fill="rgba(255,255,255,0.92)" />
        <circle r="2.2" fill="rgba(0,0,0,0.24)" />
      </g>
    </svg>
  );
}

function KayakingDiagram() {
  return (
    <svg {...svgProps("A paddler in a kayak on the water")}>
      <g fill="none" stroke={W} strokeWidth="2.2" strokeLinecap="round">
        <path d="M44 170 q18 -10 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0" />
        <path d="M70 185 q18 -10 36 0 t36 0 t36 0 t36 0 t36 0 t36 0" />
        <path d="M300 150 l5 -8 m8 10 l6 -9" strokeWidth="2" />
      </g>
      <path d="M66 140 Q200 128 334 142 Q330 150 318 150 Q210 170 92 150 Q78 150 66 140 Z" fill={FILL} stroke={W} strokeWidth="2.8" strokeLinejoin="round" />
      <ellipse cx="206" cy="141" rx="26" ry="8" fill="rgba(0,0,0,0.12)" stroke={W} strokeWidth="2.4" />
      <g fill="none" stroke={W} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="206" cy="92" r="13" fill={FILL} />
        <path d="M206 105 L206 138" />
        <path d="M196 112 L214 112" />
        <path d="M150 84 L262 122" />
        <path d="M206 116 L172 96 M206 116 L238 110" />
      </g>
      <g fill={FILL} stroke={W} strokeWidth="2.6" strokeLinejoin="round">
        <path d="M150 84 Q138 82 132 90 Q142 92 150 84Z" />
        <path d="M262 122 Q274 124 280 116 Q270 114 262 122Z" />
      </g>
    </svg>
  );
}

function HikingDiagram() {
  return (
    <svg {...svgProps("A sun over layered mountains with a trail to a flag")}>
      <circle cx="320" cy="50" r="15" fill="none" stroke={W} strokeWidth="3" />
      <g stroke={W} strokeWidth="2" strokeLinecap="round">
        <path d="M320 25 V17 M320 83 V75 M295 50 H287 M353 50 H345 M302 32 L297 27 M338 32 L343 27 M302 68 L297 73 M338 68 L343 73" />
      </g>
      <path d="M30 164 L116 78 L170 124 L146 164 Z" fill="rgba(255,255,255,0.10)" stroke={W} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M116 164 L222 54 L272 102 L300 76 L372 164 Z" fill="rgba(255,255,255,0.17)" stroke={W} strokeWidth="3" strokeLinejoin="round" />
      <path d="M206 70 L222 54 L238 70 L230 66 L222 72 L214 66 Z" fill={W} stroke="none" />
      <path d="M284 88 L300 76 L316 90 L308 86 L300 91 L292 86 Z" fill={W} stroke="none" />
      <path d="M150 164 Q196 150 176 130 Q156 114 198 104 Q230 96 222 80" fill="none" stroke={W} strokeWidth="2.4" strokeDasharray="2 8" strokeLinecap="round" />
      <g fill="rgba(255,255,255,0.15)" stroke={W} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M86 164 L86 150 M74 150 L86 126 L98 150 Z M78 140 L86 122 L94 140 Z" />
        <path d="M344 164 L344 152 M334 152 L344 132 L354 152 Z" />
      </g>
    </svg>
  );
}

function EmbroideryDiagram() {
  return (
    <svg {...svgProps("An embroidery machine stitching a design in a hoop")}>
      <rect x="52" y="152" width="296" height="22" rx="7" fill="rgba(255,255,255,0.08)" stroke={W} strokeWidth="3" />
      <path d="M124 118 L124 66 Q124 52 138 52 L300 52 Q316 52 316 68 L316 152 L288 152 L288 94 Q288 84 278 84 L164 84 Q152 84 150 96 L146 112 Q144 118 138 118 Z" fill="rgba(255,255,255,0.09)" stroke={W} strokeWidth="3" strokeLinejoin="round" />
      <path d="M125 100 L150 100" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
      <ellipse cx="168" cy="150" rx="60" ry="15" fill="rgba(255,255,255,0.1)" stroke={W} strokeWidth="2.8" />
      <ellipse cx="168" cy="150" rx="48" ry="10" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.6" />
      <path d="M150 150 q8 -6 18 0 t18 0" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.6" strokeDasharray="2 3" />
      <g stroke={W} strokeWidth="3.2" strokeLinecap="round">
        <path d="M137 118 L137 142" />
        <path d="M130 143 L144 143" />
      </g>
      <circle cx="328" cy="106" r="15" fill="rgba(255,255,255,0.1)" stroke={W} strokeWidth="3" />
      <circle cx="328" cy="106" r="4" fill={W} />
      <path d="M214 52 L214 24" stroke={W} strokeWidth="2.4" />
      <rect x="200" y="24" width="28" height="22" rx="3" fill={FILL} stroke={W} strokeWidth="2.4" />
      <g stroke="rgba(255,255,255,0.6)" strokeWidth="1.4">
        <path d="M207 26 L207 44 M214 26 L214 44 M221 26 L221 44" />
      </g>
      <path d="M214 46 Q202 66 164 68 Q138 70 137 118" fill="none" stroke={W} strokeWidth="1.6" strokeDasharray="2 4" />
    </svg>
  );
}

function SkydivingDiagram() {
  return (
    <svg {...svgProps("A skydiver descending under a parachute canopy")}>
      <path d="M96 84 Q200 6 304 84" fill={FILL} stroke={W} strokeWidth="3" strokeLinejoin="round" />
      <path d="M96 84 q13 14 26 0 t26 0 t26 0 t26 0 t26 0 t26 0 t26 0" fill="none" stroke={W} strokeWidth="2.6" />
      <g fill="none" stroke={W} strokeWidth="1.8">
        <path d="M122 84 L150 20 M174 84 L184 14 M226 84 L216 14 M278 84 L250 20" />
      </g>
      <g fill="none" stroke={W} strokeWidth="2" strokeLinecap="round">
        <path d="M109 84 L186 136 M148 84 L192 136 M252 84 L208 136 M291 84 L214 136" />
      </g>
      <g fill="none" stroke={W} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M190 134 a10 10 0 0 1 20 0" fill="rgba(255,255,255,0.18)" />
        <circle cx="200" cy="149" r="10" fill="rgba(255,255,255,0.18)" />
        <path d="M200 159 L200 179" />
        <path d="M200 162 L186 150 L188 136" />
        <path d="M200 162 L214 150 L212 136" />
        <path d="M200 179 L190 188 L186 198" />
        <path d="M200 179 L210 188 L214 198" />
      </g>
    </svg>
  );
}

function BikingDiagram() {
  return (
    <svg {...svgProps("A bicycle with spoked wheels")}>
      <g fill="none" stroke={W} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="110" cy="150" r="40" />
        <circle cx="290" cy="150" r="40" />
        <g strokeWidth="1.5">
          <path d="M110 110 V190 M70 150 H150 M82 122 L138 178 M138 122 L82 178" />
          <path d="M290 110 V190 M250 150 H330 M262 122 L318 178 M318 122 L262 178" />
        </g>
        <circle cx="110" cy="150" r="3.5" fill={W} />
        <circle cx="290" cy="150" r="3.5" fill={W} />
        <path d="M188 150 L166 82" />
        <path d="M166 82 L240 84" />
        <path d="M188 150 L240 84" />
        <path d="M240 84 L290 150" />
        <path d="M188 150 L110 150" />
        <path d="M166 82 L110 150" />
        <circle cx="188" cy="150" r="10" />
        <path d="M188 150 L200 168 M194 168 H210" />
        <path d="M152 78 Q166 72 182 78" />
        <path d="M240 84 L250 66 M250 66 Q264 64 266 76" />
      </g>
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
