import { motion } from "framer-motion";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { legalDisclaimer, legalDocs, type Block, type LegalDoc } from "../data/legal";
import { ease } from "../lib/motion";
import { scrollToTarget } from "../lib/smooth";
import { FadeUp, SplitReveal } from "../components/Reveal";
import { Eyebrow } from "../components/ui";

const pad = (n: number) => String(n).padStart(2, "0");
const HEADER_OFFSET = -110;

export function LegalPage({ doc }: { doc: LegalDoc }) {
  const active = useActiveSection(doc);


  return (
    <main className="pb-28 pt-32 md:pb-40 md:pt-44 px-site">
      <header className="max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.2 }}>
          <Eyebrow>Legal</Eyebrow>
        </motion.div>
        <h1 className="mt-7 display text-[clamp(2.6rem,6vw,5.6rem)] text-navy">
          <SplitReveal key={doc.slug} text={doc.title} immediate delay={0.3} />
        </h1>
        <motion.p
          className="mt-6 text-[12px] font-label font-medium uppercase tracking-[0.08em] text-slate"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
        >
          {doc.dateLabel ?? "Last updated"} {doc.updated}
        </motion.p>
      </header>

      <div className="mt-16 grid grid-cols-12 gap-y-12 border-t border-navy/15 pt-12 md:mt-24 md:gap-x-8 md:pt-16">
        <aside className="col-span-12 md:col-span-4 lg:col-span-3">
          <div className="md:sticky md:top-32">
            <nav aria-label="Legal documents">
              <p className="text-[12px] font-label font-medium uppercase tracking-[0.08em] text-navy/50">Policies</p>
              <ul className="mt-4 space-y-2">
                {legalDocs.map((d) => (
                  <li key={d.slug}>
                    <NavLink
                      to={`/${d.slug}`}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 text-[15px] transition-colors duration-500 ${isActive ? "text-navy" : "text-navy/50 hover:text-navy"}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${isActive ? "bg-lime" : "bg-navy/15 group-hover:bg-navy/40"}`} />
                          {d.navLabel}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="On this page" className="mt-10 hidden md:block">
              <p className="text-[12px] font-label font-medium uppercase tracking-[0.08em] text-navy/50">On this page</p>
              <ol className="mt-4 space-y-2 border-l border-navy/10">
                {doc.sections.map((s, i) => (
                  <li key={s.title}>
                    <button
                      onClick={() => scrollToTarget(`#section-${i + 1}`, { offset: HEADER_OFFSET })}
                      className={`-ml-px flex gap-3 border-l py-0.5 pl-4 text-left text-[14px] transition-colors duration-500 ${
                        active === i ? "border-navy text-navy" : "border-transparent text-navy/45 hover:text-navy"
                      }`}
                    >
                      <span className="tabular-nums text-navy/40">{pad(i + 1)}</span>
                      {s.title}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </aside>

        <article className="col-span-12 md:col-span-8 lg:col-span-7 lg:col-start-5">
          {doc.intro && (
            <FadeUp className="mb-14 space-y-5 text-[18px] leading-relaxed text-navy/85">
              {doc.intro.map((b, i) => (
                <BlockView key={i} block={b} />
              ))}
            </FadeUp>
          )}

          {doc.sections.map((s, i) => (
            <section key={s.title} id={`section-${i + 1}`} className="border-t border-navy/10 py-10 first:border-t-0 first:pt-0 md:py-12">
              <FadeUp>
                <div className="flex items-baseline gap-5">
                  <span className="text-[12px] tabular-nums tracking-[0.08em] text-slate">{pad(i + 1)}</span>
                  <h2 className="text-[clamp(1.5rem,2.2vw,2.1rem)] leading-tight tracking-[-0.035em]">{s.title}</h2>
                </div>
                <div className="mt-6 space-y-5 text-[16px] leading-relaxed text-navy/75 md:pl-[2.6rem]">
                  {s.blocks.map((b, j) => (
                    <BlockView key={j} block={b} />
                  ))}
                </div>
              </FadeUp>
            </section>
          ))}

          <p className="mt-6 border-t border-navy/10 pt-8 text-[14px] text-navy/50">{legalDisclaimer}</p>
        </article>
      </div>
    </main>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return <p>{renderInline(block.text)}</p>;
    case "subhead":
      return <h3 className="pt-2 text-[13px] font-medium font-label font-medium uppercase tracking-[0.08em] text-navy">{block.text}</h3>;
    case "notice":
      return (
        <p className="rounded-[6px] border-l-2 border-lime bg-mist px-5 py-4 text-[16px] leading-relaxed text-navy">{renderInline(block.text)}</p>
      );
    case "list":
      return (
        <ul className="space-y-3">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-4">
              <span className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-navy/40" />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
    case "defs":
      return (
        <dl className="divide-y divide-navy/10 border-y border-navy/10">
          {block.items.map((item, i) => (
            <div key={item.term} className="grid gap-1 py-4 md:grid-cols-[minmax(0,14rem)_1fr] md:gap-6">
              <dt className="flex gap-3 font-medium text-navy">
                {block.numbered && <span className="tabular-nums text-slate">{pad(i + 1)}</span>}
                {item.term}
              </dt>
              <dd>{renderInline(item.text)}</dd>
            </div>
          ))}
        </dl>
      );
  }
}

/** Turns [label](href) into links: router links for internal paths, new tabs for external ones. */
function renderInline(text: string): ReactNode {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return <Fragment key={i}>{part}</Fragment>;
    const [, label, href] = m;
    const cls = "text-navy underline decoration-navy/30 underline-offset-4 transition-colors hover:decoration-navy";
    return href.startsWith("/") ? (
      <Link key={i} to={href} className={cls}>
        {label}
      </Link>
    ) : (
      <a key={i} href={href} target="_blank" rel="noreferrer" className={cls}>
        {label}
      </a>
    );
  });
}

/** Index of the section currently nearest the top of the viewport. */
function useActiveSection(doc: LegalDoc) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    setActive(0);
    const els = doc.sections.map((_, i) => document.getElementById(`section-${i + 1}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
        });
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [doc]);

  return active;
}
