import Link from "next/link";
import { Squiggle, Socials, ToolLogos } from "./content";
import { FEATURED, FeaturedCard } from "./code/featured";
import { getPost } from "./thoughts/posts";
import { Education } from "./Education";
import { Reveal, Annotate } from "./anim";

export default function Home() {
  const highlights = FEATURED.slice(0, 3).flatMap((f) => {
    const post = getPost(f.slug);
    return post ? [{ ...f, post }] : [];
  });

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1 className="greeting">
            Hey, I&apos;m Matthew.
            <Squiggle />
          </h1>
          <p className="subtitle">
            I am a <Annotate><em>computer scientist</em></Annotate>,{" "}
            <Annotate><em>systems engineer</em></Annotate>, and{" "}
            <Annotate><em>open-source contributor</em></Annotate> based in Irvine, CA.
          </p>
          <p className="prose">
            I'm a Ph.D. student at UC Irvine advised by Prof. Chen Li, and an active contributor to Apache Texera and Apache Spark. I build databases, data systems, and the complex applications on top of them, focused on making hard tasks simpler for the people who use them.
          </p>
          <Socials />
        </div>
        <img className="hero-photo" src="/profileImage.webp" alt="Matthew Ball" width={320} height={320} />
      </section>

      {/* Signature skewed gradient band */}
      <Reveal>
        <section className="band">
          <div className="band-inner">
            <h2 className="section-title on-band">
              What I&apos;m up to
              <Squiggle />
            </h2>
            <p className="on-band-text">
              A few things I&apos;ve been working on lately:
            </p>
            <div className="feat-grid">
              {highlights.map(({ slug, cover, post }) => (
                <FeaturedCard
                  key={slug}
                  slug={slug}
                  title={post.title}
                  tag={post.tag}
                  excerpt={post.excerpt}
                  cover={cover}
                />
              ))}
            </div>
            <p className="see-all">
              <Link href="/code">All code →</Link>
            </p>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="home-section">
          <h2 className="section-title">
            Education
            <Squiggle />
          </h2>
          <Education />
        </section>
      </Reveal>

      <Reveal>
        <section className="band band-alt">
          <div className="band-inner">
            <h2 className="section-title on-band">
              Tools I work with
              <Squiggle />
            </h2>
            <ToolLogos />
          </div>
        </section>
      </Reveal>
    </>
  );
}
