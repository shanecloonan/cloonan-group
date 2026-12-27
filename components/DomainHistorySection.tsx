import Image from "next/image";

function Portrait() {
  return (
    <figure className="mx-auto w-[188px] lg:mx-0">
      <div className="mx-auto w-[168px] border border-[rgba(212,168,67,0.28)] bg-[#08140f] p-[6px] shadow-[0_16px_36px_rgba(0,0,0,0.32)]">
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
      </figcaption>
    </figure>
  );
}

function FieldPhoto() {
  return (
    <figure className="mx-auto w-full max-w-[320px] lg:mx-0 lg:max-w-none">
      <div className="border border-[rgba(212,168,67,0.28)] bg-[#08140f] p-[6px] shadow-[0_16px_36px_rgba(0,0,0,0.32)]">
        <Image
          src="/shane-cloonan-elk.jpg"
          alt="Shane Cloonan with a bull elk"
          width={447}
          height={318}
          className="block h-auto w-full"
          sizes="(max-width: 1024px) 320px, 280px"
        />
      </div>
      <figcaption className="mt-3 space-y-1.5 text-center lg:text-left">
        <p className="text-[13px] font-semibold tracking-wide text-brand-100">
          Shane Cloonan
        </p>
        <p className="text-[11px] leading-relaxed text-brand-500">
          With a bull elk
        </p>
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

      <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8 py-16 sm:py-24">
        <h2 className="text-center font-heading text-2xl sm:text-3xl md:text-[34px] font-semibold tracking-[0.18em] uppercase text-brand-100">
          History
        </h2>
        <div className="mx-auto mt-5 w-12 h-px bg-gold/40" />

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[188px_minmax(0,1fr)] lg:gap-x-14 lg:gap-y-6">
          <div className="mx-auto max-w-[40rem] text-[16px] sm:text-[17px] text-brand-300 leading-[1.85] lg:col-start-2 lg:row-start-1">
            <p>
              On April 22, 2024, Shane Cloonan bought{" "}
              <span className="text-brand-100">MoneyFund.com</span> for $5,000
              from an anonymous seller on Sedo. After the deal closed, he reviewed the
              DNS and registration records. Those records still listed an email
              address and phone number belonging to the previous owner, Charles
              Kokesh.
            </p>
          </div>

          <aside className="lg:col-start-1 lg:row-start-2 lg:sticky lg:top-24 lg:self-start">
            <Portrait />
          </aside>

          <div className="mx-auto max-w-[40rem] space-y-6 text-[16px] sm:text-[17px] text-brand-300 leading-[1.85] lg:col-start-2 lg:row-start-2">
            <p>
              Kokesh had registered MoneyFund.com on November 14, 1996, making
              it one of the oldest domains on the internet.
            </p>
            <p>
              Charles R. Kokesh was born in Sundance, Wyoming, in 1947, and later
              lived in New Mexico. He earned an MBA from Harvard University and
              a JD from UC Berkeley. He worked internationally for Citibank,
              then served as Chief Financial Officer at Levi Strauss in
              Australia. In 1979 he founded
              the venture capital firm &ldquo;Technology Funding Inc.&rdquo;
            </p>
            <p>
              He owned four venture capital and business development companies
              intended to finance tech startups that might not have had access
              to traditional financing: First Capital Growth Fund, Inc.,
              Technology Funding, Inc., MoneyFund Inc., and Technology Funding
              Partners IV, LP.
            </p>
            <p>
              In 1997 he moved to Santa Fe. In January 1998, Technology Funding
              launched a $100 million Venture Capital Fund VI, offered
              exclusively to individual investors over the internet. Kokesh
              called the web &ldquo;the great equalizer&rdquo; for retail
              venture capital.
            </p>
            <p>
              He bought the 35-acre Santa Fe Horse Park and Polo Club, and later
              served as CEO of Dakota Arms, the Sturgis, South Dakota rifle
              maker, which he sold to Remington in 2009. Outside finance, he was
              an avid big-game hunter who traveled to Africa and Argentina, and
              a longtime polo player. He is the father of libertarian podcaster
              Adam Kokesh.
            </p>
            <p>
              Between 1995 and 2009, Kokesh diverted approximately $34.9 million
              from those investor funds, held by roughly 21,000 investors, to
              cover personal expenditures and a lavish lifestyle. He concealed
              the misappropriation through false financial statements and
              reports submitted to investors and the SEC.
            </p>
            <p>
              The SEC sued in 2009, in the first enforcement action the agency
              had brought in New Mexico.
            </p>
            <p>
              In May 2013, a federal grand jury in Pensacola, Florida indicted
              him under the Endangered Species Act and the Lacey Act over two
              African elephant tusks he had legally imported from Namibia and
              allegedly traded to a Florida buyer for $8,100 in cash and guns.
              In November 2013, U.S. District Judge Roger Vinson granted a
              directed judgment of acquittal on all counts.
            </p>
            <p>
              In the SEC case, after a five-day jury trial, a jury found him
              civilly liable. In March 2015 the court entered a $55.36 million
              final judgment.
            </p>
            <p>
              The case went to the U.S. Supreme Court. Mark Cuban filed an{" "}
              <em>amicus curiae</em> brief supporting Kokesh. Drawing on his own
              experience with the agency, Cuban argued that the SEC was
              overreaching with unbounded disgorgement remedies.
            </p>
            <p>
              On June 5, 2017, Justice Sonia Sotomayor wrote the unanimous
              9&ndash;0 opinion in <em>Kokesh v. SEC</em>, 581 U.S. 455. The
              Court held that SEC disgorgement &ldquo;bears all the hallmarks of
              a penalty&rdquo; under 28 U.S.C. &sect; 2462, subject to a
              five-year statute of limitations. That ruling capped the
              SEC&rsquo;s recovery to violations within five years of the suit,
              reducing Kokesh&rsquo;s disgorgement to roughly $5 million.
            </p>
            <p>
              Within three years, SEC Chairman Jay Clayton told the Senate that
              the decision had kept more than $1 billion in disgorgement out of
              the agency&rsquo;s reach. Congress responded in the 2021 National
              Defense Authorization Act by codifying the SEC&rsquo;s
              disgorgement authority and extending the window to 10 years for
              scienter-based fraud.
            </p>
            <p>
              After finding the phone number in the DNS records, Shane reached
              out to Kokesh. Kokesh wrote back briefly. He said he liked what
              had been done with the site and wished Shane and MoneyFund good
              luck.
            </p>
            <p>
              Shortly after acquiring MoneyFund.com, Shane put the brand to an
              early live test with{" "}
              <span className="text-brand-100">$Money</span>. He turned $380 of
              his own capital into $141,000 in nine days, as $Money reached a
              $3.7 million all-time high. That gave him clear market proof of
              concept for the strength of the brand, and the momentum to keep
              building Money Fund into a broader portfolio of brands and real
              services.
            </p>
          </div>
        </div>

        <div className="mt-16 sm:mt-24">
          <h2 className="text-center font-heading text-2xl sm:text-3xl md:text-[34px] font-semibold tracking-[0.18em] uppercase text-brand-100">
            Preserving the Legacy
          </h2>
          <div className="mx-auto mt-5 w-12 h-px bg-gold/40" />

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:items-start lg:gap-x-14">
            <aside>
              <FieldPhoto />
            </aside>

            <div className="mx-auto max-w-[40rem] space-y-6 text-[16px] sm:text-[17px] text-brand-300 leading-[1.85]">
              <p>
                Charles Kokesh passed away peacefully on June 15, 2026, in
                Cheyenne, Wyoming, at the age of 78. He was born on December 10,
                1947. By sheer chance, he and Shane Cloonan had a good deal in
                common. Both were big-game hunters, anti-government academics,
                and controversial entrepreneurs. The creator of MoneyFund.com
                and its current owner shared similar worldviews in many regards.
              </p>
              <p>
                That overlap makes the continuation of the name a preservation
                of Kokesh&rsquo;s legacy. The domain now sits with an owner
                whose outlook, in several respects, resembles the man who first
                registered it.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
