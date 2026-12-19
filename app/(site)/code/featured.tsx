// The featured projects: all six show on /code, the first three on the
// homepage (the homepage slices this list). Each card shows the project's
// shared diagram (from ../diagrams) on a gradient cover and links to the
// project's full write-up on the Thoughts page (the single canonical page).
import Link from "next/link";
import { DIAGRAMS } from "../diagrams";

export type Featured = { slug: string; cover: number; emoji?: string };

// Order here is the display order on /code; the homepage shows the first three.
export const FEATURED: Featured[] = [
  { slug: "mcd", cover: 0 },
  { slug: "echelon", cover: 1 },
  { slug: "texera-vector-search", cover: 2 },
  { slug: "local-ai-texera", cover: 0 },
  { slug: "texera-observability", cover: 1 },
  { slug: "ai-data-workflow-benchmark", cover: 2 },
];

// Hobbies shown on the homepage; each links to its own Thoughts write-up
// and shows an emoji on the gradient cover instead of a diagram.
export const HOBBIES: Featured[] = [
  { slug: "rock-climbing", cover: 0, emoji: "🧗" },
  { slug: "kayaking", cover: 1, emoji: "🛶" },
  { slug: "hiking", cover: 2, emoji: "🥾" },
  { slug: "embroidery", cover: 0, emoji: "🧵" },
  { slug: "skydiving", cover: 1, emoji: "🪂" },
  { slug: "biking", cover: 2, emoji: "🚴" },
];

export function FeaturedCard({
  slug,
  title,
  tag,
  excerpt,
  cover,
  emoji,
}: {
  slug: string;
  title: string;
  tag: string;
  excerpt: string;
  cover: number;
  emoji?: string;
}) {
  const Svg = DIAGRAMS[slug];
  return (
    <Link className="feat-card" href={`/thoughts/${slug}`}>
      <div className={`feat-cover cover-${cover}`}>
        {Svg ? <Svg /> : emoji ? <span className="feat-emoji">{emoji}</span> : null}
      </div>
      <div className="feat-body">
        {tag && <span className="feat-tag">{tag}</span>}
        <h3 className="feat-title">
          {title} <span className="arrow">→</span>
        </h3>
        <p className="feat-desc">{excerpt}</p>
      </div>
    </Link>
  );
}
