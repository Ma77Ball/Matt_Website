// The four featured projects on /code and the homepage. Each card shows the
// project's shared diagram (from ../diagrams) on a gradient cover and links to
// the project's full write-up on the Thoughts page (the single canonical page).
import Link from "next/link";
import { DIAGRAMS } from "../diagrams";

export type Featured = { slug: string; cover: number };

// Order here is the display order on /code and the homepage.
export const FEATURED: Featured[] = [
  { slug: "mcd", cover: 0 },
  { slug: "echelon", cover: 1 },
  { slug: "texera-vector-search", cover: 2 },
  { slug: "local-ai-texera", cover: 0 },
];

export function FeaturedCard({
  slug,
  title,
  tag,
  excerpt,
  cover,
}: {
  slug: string;
  title: string;
  tag: string;
  excerpt: string;
  cover: number;
}) {
  const Svg = DIAGRAMS[slug];
  return (
    <Link className="feat-card" href={`/thoughts/${slug}`}>
      <div className={`feat-cover cover-${cover}`}>{Svg && <Svg />}</div>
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
