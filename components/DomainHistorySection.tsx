const card =
  "rounded-2xl border border-[rgba(212,168,67,0.14)] bg-[rgba(8,22,16,0.55)] backdrop-blur-sm";

const COMPANIES = [
  "First Capital Growth Fund, Inc.",
  "Technology Funding, Inc.",
  "MoneyFund Inc.",
  "Technology Funding Partners IV, LP",
] as const;

const FACTS = [
  { label: "Registered", value: "November 14, 1996" },
  { label: "Acquired", value: "April 22, 2024" },
  { label: "Purchase price", value: "$5,000" },
  { label: "Original registrant", value: "Charles R. Kokesh" },
] as const;

function Subheading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-heading text-lg sm:text-xl font-semibold tracking-wide text-white">
      {children}
    </h3>
  );
}

export default function DomainHistorySection() {
  return (
    <section
      id="history"
      className="relative scroll-mt-20 overflow-hidden border-t border-[rgba(176,214,188,0.08)]"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 100% 70% at 50% 0%, #10241c 0%, #0b1b14 48%, #070f0c 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, transparent 0, transparent 4px, rgba(176,214,188,0.05) 4px, rgba(176,214,188,0.05) 5px)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-3xl px-5 sm:px-8 py-16 sm:py-20 space-y-10">
        <header className="text-center space-y-3">
          <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-gold/80">
            History
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold tracking-[2px] text-white">
            The MoneyFund.com Domain
          </h2>
          <p className="text-sm sm:text-base text-brand-400 max-w-2xl mx-auto leading-relaxed">
            How the domain changed hands, and the career of the man who first
            registered it.
          </p>
          <div className="mx-auto mt-2 w-16 h-[2px] rounded-full bg-gold/50" />
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {FACTS.map((fact) => (
            <div key={fact.label} className={`${card} px-3 py-4 text-center`}>
              <p className="text-[10px] tracking-[0.16em] uppercase font-semibold text-brand-500">
                {fact.label}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-brand-100 leading-snug">
                {fact.value}
              </p>
            </div>
          ))}
        </div>

        <article className={`${card} p-6 sm:p-8 space-y-4`}>
          <Subheading>How the domain was acquired</Subheading>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            On April 22, 2024, Shane Cloonan bought{" "}
            <span className="text-brand-100">MoneyFund.com</span> for $5,000
            from an anonymous seller. After the deal closed, he reviewed the
            DNS and registration records. Those records still listed an email
            address and phone number belonging to the previous owner, Charles
            R. &ldquo;Charlie&rdquo; Kokesh.
          </p>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            Kokesh had registered MoneyFund.com on November 14, 1996. That
            places the name among the early commercial domains of the public
            web. Today there are more than 350 million registered domains.
          </p>
        </article>

        <article className={`${card} p-6 sm:p-8 space-y-4`}>
          <Subheading>Charles R. Kokesh</Subheading>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            Charles R. Kokesh was born in Sundance, Wyoming, in 1947, and later
            lived in New Mexico. He earned an MBA from Harvard University and a
            JD from UC Berkeley. He worked internationally for Citibank,
            including postings in Beirut and Doha, then served as Chief
            Financial Officer at Levi Strauss in Australia. In 1979 he founded
            the venture capital firm Technology Funding Inc.
          </p>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            He owned four venture capital and business development companies
            intended to finance tech startups that might not have had access to
            traditional financing:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {COMPANIES.map((name) => (
              <li
                key={name}
                className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-brand-200"
              >
                {name}
              </li>
            ))}
          </ul>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            Outside finance, he was an avid big-game hunter who traveled to
            Africa and Argentina, and a longtime polo player. He is the father
            of libertarian podcaster Adam Kokesh.
          </p>
        </article>

        <article className={`${card} p-6 sm:p-8 space-y-4`}>
          <Subheading>SEC case and trial, 2009–2015</Subheading>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            Between 1995 and 2009, Kokesh diverted approximately $34.9 million
            from those investor funds, held by roughly 21,000 investors, to
            cover personal expenditures and a lavish lifestyle. He concealed
            the misappropriation through false financial statements and reports
            submitted to investors and the SEC.
          </p>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            The SEC sued in 2009. After trial, a jury found him civilly liable.
            The initial judgment was roughly $55 million.
          </p>
        </article>

        <article className={`${card} p-6 sm:p-8 space-y-4`}>
          <Subheading>
            <em className="not-italic">Kokesh v. SEC</em>, 2017
          </Subheading>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            The case went to the U.S. Supreme Court. Mark Cuban filed an{" "}
            <em>amicus curiae</em> brief supporting Kokesh. Drawing on his own
            experience with the agency, Cuban argued that the SEC was
            overreaching with unbounded disgorgement remedies.
          </p>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            In a unanimous 2017 decision, the Court held that SEC disgorgement
            operates as a penalty subject to a five-year statute of
            limitations. That ruling capped the SEC&rsquo;s recovery to
            violations within five years of the suit, reducing Kokesh&rsquo;s
            disgorgement to roughly $5 million, and permanently reshaped U.S.
            securities enforcement law.
          </p>
        </article>

        <article className={`${card} p-6 sm:p-8 space-y-4`}>
          <Subheading>Reaching out</Subheading>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            After finding the phone number in the DNS records, Shane reached
            out to Kokesh. Kokesh wrote back briefly. He said he liked what had
            been done with the site and wished Shane and MoneyFund good luck.
          </p>
        </article>

        <article className={`${card} p-6 sm:p-8 space-y-4`}>
          <Subheading>Early market test</Subheading>
          <p className="text-[15px] text-brand-300 leading-relaxed">
            Shortly after acquiring MoneyFund.com, Shane put the brand to an
            early live test with <span className="text-brand-100">$Money</span>.
            He turned $380 of his own capital into $141,000 in nine days, as
            $Money reached a $3.7 million all-time high. That gave him clear
            market proof of concept for the strength of the brand, and the
            momentum to keep building Money Fund into a broader portfolio of
            brands and real services.
          </p>
        </article>
      </div>
    </section>
  );
}
