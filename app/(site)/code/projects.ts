import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

// Projects live as markdown files in `content/projects/`, mirroring the
// Thoughts loader. Drop a `.md` file in there with the frontmatter below and it
// shows up on /code and gets its own /code/<slug> detail page - nothing else to
// wire up. See `content/projects/README.md` for the format.
const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");

// Logo file name (in /public/logos) -> display name for the little tech badges.
const LOGO_NAMES: Record<string, string> = {
  python: "Python",
  cpp: "C++",
  java: "Java",
  typescript: "TypeScript",
  javascript: "JavaScript",
  r: "R",
  latex: "LaTeX",
  pytorch: "PyTorch",
  huggingface: "Hugging Face",
  langchain: "LangChain",
  scikitlearn: "scikit-learn",
  spark: "Apache Spark",
  bigquery: "BigQuery",
  postgresql: "PostgreSQL",
  elasticsearch: "Elasticsearch",
  docker: "Docker",
  kubernetes: "Kubernetes",
  git: "Git",
  linux: "Linux",
  googlecloud: "Google Cloud",
  azure: "Azure",
};

export type Stack = { name: string; file: string };

export type Project = {
  slug: string; // from the file name (my-project.md -> "my-project")
  title: string;
  desc: string; // short line for cards
  period?: string;
  tags: string[];
  link?: string; // external (e.g. GitHub)
  stack: Stack[]; // tech-logo badges
  featured: boolean; // show in the homepage highlights
  grid: boolean; // show in the /code "Projects" grid (default true)
  order: number; // lower sorts first
  html: string; // rendered body
};

type FrontMatter = {
  title?: string;
  desc?: string;
  period?: string;
  tags?: string[];
  link?: string;
  stack?: string[];
  featured?: boolean;
  grid?: boolean;
  order?: number;
};

function readProjectFile(fileName: string): Project {
  const slug = fileName.replace(/\.mdx?$/, "");
  const raw = fs.readFileSync(path.join(PROJECTS_DIR, fileName), "utf8");
  const { data, content } = matter(raw);
  const fm = data as FrontMatter;
  const stack = (fm.stack ?? []).map((file) => ({ file, name: LOGO_NAMES[file] ?? file }));
  return {
    slug,
    title: fm.title ?? slug,
    desc: fm.desc ?? "",
    period: fm.period || undefined,
    tags: fm.tags ?? [],
    link: fm.link || undefined,
    stack,
    featured: Boolean(fm.featured),
    grid: fm.grid !== false,
    order: typeof fm.order === "number" ? fm.order : 999,
    html: marked.parse(content, { async: false }) as string,
  };
}

/** All projects, sorted by `order` (then title). */
export function getAllProjects(): Project[] {
  if (!fs.existsSync(PROJECTS_DIR)) return [];
  return fs
    .readdirSync(PROJECTS_DIR)
    .filter((f) => /\.mdx?$/.test(f) && f !== "README.md" && !f.startsWith("_"))
    .map(readProjectFile)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export function getProject(slug: string): Project | undefined {
  return getAllProjects().find((p) => p.slug === slug);
}

/** Projects flagged `featured: true`, for the homepage highlight cards. */
export function getFeaturedProjects(limit = 4): Project[] {
  return getAllProjects().filter((p) => p.featured).slice(0, limit);
}

/** Projects shown as app-window cards in the /code "Projects" grid. */
export function getGridProjects(): Project[] {
  return getAllProjects().filter((p) => p.grid);
}
