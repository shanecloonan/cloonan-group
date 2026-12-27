import Image from "next/image";

const ARTICLE_URL =
  "https://www.santafenewmexican.com/news/local_news/charles-kokesh-indicted-over-tusk-sales/article_862448ec-2989-51ed-ad05-08f550207efa.html";

const COMPANIES = [
  "First Capital Growth Fund, Inc.",
  "Technology Funding, Inc.",
  "MoneyFund Inc.",
  "Technology Funding Partners IV, LP",
] as const;

const MILESTONES = [
  { year: "1947", label: "Born in Sundance" },
  { year: "1979", label: "Technology Funding" },
  { year: "1996", label: "Registers the domain" },
  { year: "2009", label: "SEC files suit" },
  { year: "2017", label: "Kokesh v. SEC" },
  { year: "2024", label: "Domain acquired" },
] as const;

function Chapter({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <article className="border-t border-[rgba(212,168,67,0.16)] pt-8 first:border-t-0 first:pt-0">
      <p className="text-[10px] tracking-[0.2em] uppercase font-semibold text-gold/70 mb-2">
        {kicker}
      </p>
      <h3 className="font-heading text-xl sm:text-[22px] font-semibold tracking-wide text-white mb-4">
        {title}
      </h3>
      <div className="space-y-4 text-[15px] text-brand-300 leading-[1.75]">
        {children}
      </div>
    </article>
  );
}

function Portrait() {
  return (
    <figure className="mx-auto w-[220px] lg:mx-0 lg:w-[188px]">
      <div className="mx-auto w-[174px] border border-[rgba(212,168,67,0.32)] bg-[#08140f] p-[7px] shadow-[0_18px_40px_rgba(0,0,0,0.38)]">
        <Image
          src="/charles-kokesh.jpg"
          alt="Charles R. Kokesh"
          width={203}
          height={249}
          className="block h-auto w-full"
          sizes="160px"
        />
      </div>
      <figcaption className="mt-3 space-y-1.5 text-center lg:text-left">
        <p className="text-[13px] font-semibold tracking-wide text-brand-100">
          Charles R. Kokesh
        </p>
        <p className="text-[11px] leading-relaxed text-brand-500">
          Santa Fe County booking photo, June 2010
        </p>
        <a
          href={ARTICLE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-[11px] tracking-wide text-gold/80 underline decoration-gold/30 underline-offset-4 hover:text-gold hover:decoration-gold/70 transition-colors"
        >
          Santa Fe New Mexican
        </a>
      </figcaption>
    </figure>
  );
}

export default function DomainHistorySection() {
  return (
    <section
      id="history"
      className="relative scroll-mt-16 border-t border-[rgba(176,214,188,0.08)]"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #10241c 0%, #0b1b14 42%, #08140f 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, transparent 0, transparent 4px, rgba(176,214,188,0.05) 4px, rgba(176,214,188,0.05) 5px)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8 py-16 sm:py-20">
        <header className="max-w-2xl">
          <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-gold/80">
            History
          </p>
          <h2 className="mt-3 font-heading text-3xl sm:text-4xl font-semibold tracking-[1.5px] text-white">
            The MoneyFund.com Domain
          </h2>
          <p className="mt-3 text-sm sm:text-base text-brand-400 leading-relaxed">
            How the domain changed hands, and the career of the man who first
            registered it.
          </p>
        </header>

        <ol className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px overflow-hidden border border-[rgba(212,168,67,0.16)] bg-[rgba(212,168,67,0.16)]">
          {MILESTONES.map((item) => (
            <li
              key={item.year}
              className="bg-[#0b1a14] px-3 py-3.5 sm:px-4"
            >
              <p className="font-heading text-sm font-semibold tracking-wide text-gold">
                {item.year}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-brand-400">
                {item.label}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-10 lg:gap-14">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Portrait />
            <dl className="mt-8 hidden lg:block space-y-4 border-t border-[rgba(212,168,67,0.16)] pt-6">
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase font-semibold text-brand-500">
                  Registered
                </dt>
                <dd className="mt-1 text-sm text-brand-200">November 14, 1996</dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase font-semibold text-brand-500">
                  Acquired
                </dt>
                <dd className="mt-1 text-sm text-brand-200">April 22, 2024</dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase font-semibold text-brand-500">
                  Purchase price
                </dt>
                <dd className="mt-1 text-sm text-brand-200">$5,000</dd>
              </div>
            </dl>
          </aside>

          <div className="space-y-8">
            <dl className="grid grid-cols-3 gap-3 lg:hidden">
              {[
                ["Registered", "November 14, 1996"],
                ["Acquired", "April 22, 2024"],
                ["Price", "$5,000"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="border border-[rgba(212,168,67,0.14)] bg-[rgba(8,22,16,0.45)] px-3 py-3"
                >
                  <dt className="text-[9px] tracking-[0.16em] uppercase font-semibold text-brand-500">
                    {label}
                  </dt>
                  <dd className="mt-1 text-[12px] font-semibold text-brand-100 leading-snug">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <Chapter kicker="April 22, 2024" title="How the domain was acquired">
              <p>
                On April 22, 2024, Shane Cloonan bought{" "}
                <span className="text-brand-100">MoneyFund.com</span> for $5,000
                from an anonymous seller. After the deal closed, he reviewed the
                DNS and registration records. Those records still listed an
                email address and phone number belonging to the previous owner,
                Charles R. &ldquo;Charlie&rdquo; Kokesh.
              </p>
              <p>
                Kokesh had registered MoneyFund.com on November 14, 1996, making
                it one of the 100,000 oldest domains on the internet. Today
                there are more than 350 million registered domains.
              </p>
            </Chapter>

            <Chapter kicker="1947–2009" title="Charles R. Kokesh">
              <p>
                Charles R. Kokesh was born in Sundance, Wyoming, in 1947, and
                later lived in New Mexico. He earned an MBA from Harvard
                University and a JD from UC Berkeley. He worked internationally
                for Citibank, including postings in Beirut and Doha, then served
                as Chief Financial Officer at Levi Strauss in Australia. In 1979
                he founded the venture capital firm Technology Funding Inc.
              </p>
              <p>
                He owned four venture capital and business development companies
                intended to finance tech startups that might not have had access
                to traditional financing:
              </p>
              <ul className="divide-y divide-[rgba(212,168,67,0.12)] border-y border-[rgba(212,168,67,0.12)]">
                {COMPANIES.map((name) => (
                  <li
                    key={name}
                    className="py-2.5 text-sm text-brand-200 tracking-wide"
                  >
                    {name}
                  </li>
                ))}
              </ul>
              <p>
                In 1997 he moved to Santa Fe. In January 1998, Technology Funding
                launched a $100 million Venture Capital Fund VI, offered
                exclusively to individual investors over the internet. Kokesh
                called the web &ldquo;the great equalizer&rdquo; for retail
                venture capital.
              </p>
              <p>
                He bought the 35-acre Santa Fe Horse Park and Polo Club, and
                later served as CEO of Dakota Arms, the Sturgis, South Dakota
                rifle maker, which he sold to Remington in 2009. Outside finance,
                he was an avid big-game hunter who traveled to Africa and
                Argentina, and a longtime polo player. He is the father of
                libertarian podcaster Adam Kokesh.
              </p>
            </Chapter>

            <Chapter
              kicker="2010–2013"
              title="The well arrest and the tusk trial"
            >
              <p>
                In June 2010, after a foreclosure and a water-rights dispute over
                the horse park&rsquo;s Hagerman Well, Kokesh was briefly arrested
                on South Polo Drive for refusing to move vehicles that blocked
                access to the well. That arrest produced the June 25, 2010 Santa
                Fe County booking photo shown here.
              </p>
              <p>
                In May 2013, a federal grand jury in Pensacola, Florida indicted
                him under the Endangered Species Act and the Lacey Act over two
                African elephant tusks he had legally imported from Namibia and
                allegedly traded to a Florida buyer for $8,100 in cash and guns.
                In November 2013, U.S. District Judge Roger Vinson granted a
                directed judgment of acquittal on all counts.
              </p>
            </Chapter>

            <Chapter kicker="2009–2015" title="SEC case and trial">
              <p>
                Between 1995 and 2009, Kokesh diverted approximately $34.9
                million from those investor funds, held by roughly 21,000
                investors, to cover personal expenditures and a lavish
                lifestyle. He concealed the misappropriation through false
                financial statements and reports submitted to investors and the
                SEC.
              </p>
              <p>
                The SEC sued in 2009, in the first enforcement action the agency
                had brought in New Mexico. After a five-day jury trial, a jury
                found him civilly liable. In March 2015 the court entered a
                $55.36 million final judgment.
              </p>
            </Chapter>

            <Chapter
              kicker="2017"
              title={
                <>
                  <em className="not-italic">Kokesh v. SEC</em>
                </>
              }
            >
              <p>
                The case went to the U.S. Supreme Court. Mark Cuban filed an{" "}
                <em>amicus curiae</em> brief supporting Kokesh. Drawing on his
                own experience with the agency, Cuban argued that the SEC was
                overreaching with unbounded disgorgement remedies.
              </p>
              <p>
                On June 5, 2017, Justice Sonia Sotomayor wrote the unanimous
                9&ndash;0 opinion in <em>Kokesh v. SEC</em>, 581 U.S. 455. The
                Court held that SEC disgorgement &ldquo;bears all the hallmarks
                of a penalty&rdquo; under 28 U.S.C. &sect; 2462, subject to a
                five-year statute of limitations. That ruling capped the
                SEC&rsquo;s recovery to violations within five years of the suit,
                reducing Kokesh&rsquo;s disgorgement to roughly $5 million.
              </p>
              <p>
                Within three years, SEC Chairman Jay Clayton told the Senate
                that the decision had kept more than $1 billion in disgorgement
                out of the agency&rsquo;s reach. Congress responded in the 2021
                National Defense Authorization Act by codifying the SEC&rsquo;s
                disgorgement authority and extending the window to 10 years for
                scienter-based fraud.
              </p>
            </Chapter>

            <Chapter kicker="After the purchase" title="Reaching out">
              <p>
                After finding the phone number in the DNS records, Shane reached
                out to Kokesh. Kokesh wrote back briefly. He said he liked what
                had been done with the site and wished Shane and MoneyFund good
                luck.
              </p>
            </Chapter>

            <Chapter kicker="Early market test" title="$Money">
              <p>
                Shortly after acquiring MoneyFund.com, Shane put the brand to an
                early live test with{" "}
                <span className="text-brand-100">$Money</span>. He turned $380
                of his own capital into $141,000 in nine days, as $Money reached
                a $3.7 million all-time high. That gave him clear market proof
                of concept for the strength of the brand, and the momentum to
                keep building Money Fund into a broader portfolio of brands and
                real services.
              </p>
            </Chapter>
          </div>
        </div>
      </div>
    </section>
  );
}
