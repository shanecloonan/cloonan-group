import Link from "next/link";

const COLUMNS = [
  {
    index: "01",
    label: "Names",
    paragraphs: [
      "The work is acquiring and building brands. It starts with a .com domain. Always .com.",
      "Most of the domains we pick up cost around the standard registration price of about $10. Expired domains, older names, interesting finds, and original names we make up from scratch. When a name is worth paying up for, we spend more. We have done that on quite a few, including MoneyFund.com itself.",
    ],
  },
  {
    index: "02",
    label: "Build",
    paragraphs: [
      "Once we have a name, we actually build it out. We create the logo, design the site, and produce the content. Many of them we develop into real working services that do something useful on top of just being a brand.",
    ],
  },
] as const;

export default function WhatWeDo() {
  return (
    <section
      id="what-we-do"
      className="relative bg-brand-950 border-t border-brand-800"
    >
      <div className="px-5 sm:px-8 pt-16 pb-10 sm:pt-24 sm:pb-14">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-[10px] sm:text-[11px] tracking-[0.28em] uppercase font-semibold text-gold/80 mb-4">
            Money Fund
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl md:text-[34px] font-semibold tracking-[0.18em] uppercase text-brand-100">
            What We Do
          </h2>
          <div className="mx-auto mt-5 w-12 h-px bg-gold/40" />
          <p className="mt-5 text-brand-400 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            A small company that buys .com names and builds them into brands.
          </p>
        </div>
      </div>

      <div className="px-5 sm:px-8 pb-16 sm:pb-24">
        <div className="max-w-5xl mx-auto border border-brand-800">
          <div className="px-6 py-7 sm:px-10 sm:py-8 border-b border-brand-800">
            <p className="text-[10px] sm:text-[11px] tracking-[0.22em] uppercase font-semibold text-gold mb-3">
              Lean
            </p>
            <p className="text-brand-200 text-base sm:text-lg leading-8 max-w-3xl">
              Money Fund runs lean. Low costs, low overhead, and no heavy debt.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {COLUMNS.map((column, i) => (
              <article
                key={column.label}
                className={`px-6 py-8 sm:px-10 sm:py-10 ${
                  i === 0
                    ? "border-b md:border-b-0 md:border-r border-brand-800"
                    : ""
                }`}
              >
                <div className="flex items-baseline justify-between gap-4 mb-5">
                  <p className="text-[10px] sm:text-[11px] tracking-[0.22em] uppercase font-semibold text-gold">
                    {column.label}
                  </p>
                  <p className="font-mono text-[11px] tracking-[0.16em] text-brand-400">
                    {column.index}
                  </p>
                </div>
                <div className="space-y-4">
                  {column.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-brand-300 text-[15px] sm:text-base leading-7"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        <p className="pt-10 text-center">
          <Link
            href="/brands"
            className="inline-flex items-center gap-2 border border-brand-700 hover:border-gold/40 text-brand-300 hover:text-gold px-5 py-2.5 text-[11px] tracking-[0.12em] uppercase font-semibold transition-colors"
          >
            See the brands
          </Link>
        </p>
      </div>
    </section>
  );
}
