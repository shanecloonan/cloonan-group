import Image from "next/image";
import {
  BRAND_SEED,
  PROJECT_SEED,
  comDomain,
  subsidiaryUrl,
  type SubsidiarySeed,
} from "./subsidiaries";

/**
 * Local copies of each live listing's og:image.
 * Served from this site so the grid does not hotlink deployment-hashed URLs.
 */
const SHARE_IMAGE: Record<string, string> = {
  "Antler Gear": "/brands/share/antlergear.png",
  GlobeSheet: "/brands/share/globesheet.png",
  Vecey: "/brands/share/vecey.png",
  Aerdale: "/brands/share/aerdale.png",
  Deltamorph: "/brands/share/deltamorph.png",
  "Staten Richmond": "/brands/share/statenrichmond.png",
  Everyonesinfo: "/brands/share/everyonesinfo.jpg",
  "AI Backing": "/brands/share/aibacking.png",
  "Daily 2x": "/brands/share/daily2x.png",
  "PFP Chain": "/brands/share/pfpchain.png",
  "TVN News": "/brands/share/tvnnews.jpg",
  "Saint Holland": "/brands/share/saintholland.jpg",
  "Stock FUD": "/brands/share/stockfud.png",
  THC5: "/brands/share/thc5.png",
  "4th Capital": "/brands/share/4thcapital.png",
  "Wit Research": "/brands/share/witresearch.png",
  "KNA Partners": "/brands/share/knapartners.png",
  "TenX Casino": "/brands/share/tenxcasino.png",
  "File Display": "/brands/share/filedisplay.png",
  "NIL Enterprise": "/brands/share/nilenterprise.png",
  "ABY Global": "/brands/share/abyglobal.png",
  Beigefield: "/brands/share/beigefield.png",
  "Salmon Salad": "/brands/share/salmonsalad.png",
  BusinessVend: "/brands/share/businessvend.png",
  "Top Parlays": "/brands/share/topparlays.png",
  Dakbot: "/brands/share/dakbot.png",
  RandomPPL: "/brands/share/randomppl.png",
  Daeland: "/brands/share/daeland.png",
  SDK: "/brands/share/sdk.png",
  "AX Defense": "/brands/share/axdefense.png",
  Pennwater: "/brands/share/pennwater.jpg",
  "USD Bill": "/brands/share/usdbill.jpg",
};

/** Intrinsic size when the live og:image is not 1200×630. */
const SHARE_SIZE: Record<string, { width: number; height: number }> = {
  "Antler Gear": { width: 872, height: 516 },
  Deltamorph: { width: 1200, height: 1158 },
  Pennwater: { width: 1168, height: 784 },
  "USD Bill": { width: 1168, height: 784 },
};

/** Host only: no scheme, no www. */
function bareDomain(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
}

export type ShareCard = {
  name: string;
  domain: string;
  url?: string;
  image?: string;
  width: number;
  height: number;
};

function toShareCard(seed: SubsidiarySeed): ShareCard {
  const url = subsidiaryUrl(seed);
  const host = (seed.site ?? comDomain(seed.name)).toLowerCase();
  const size = SHARE_SIZE[seed.name] ?? { width: 1200, height: 630 };
  return {
    name: seed.name,
    domain: url ? bareDomain(url) : bareDomain(host),
    url,
    image: SHARE_IMAGE[seed.name],
    ...size,
  };
}

/** Live project share cards, in seed order. */
export const PROJECT_CARDS = PROJECT_SEED.map(toShareCard);

/** Live brand share cards, in seed order. */
export const BRAND_CARDS = BRAND_SEED.map(toShareCard);

function ShareCardItem({ card }: { card: ShareCard }) {
  const className =
    "group border border-gold/40 bg-gold/5 rounded-sm overflow-hidden flex flex-col h-full transition-all hover:brightness-125 hover:border-gold/70";
  const body = (
    <>
      {card.image ? (
        <Image
          src={card.image}
          alt=""
          width={card.width}
          height={card.height}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          style={{ width: "100%", height: "auto" }}
        />
      ) : (
        <div className="flex min-h-[10rem] items-center justify-center px-4 py-10">
          <p className="font-heading text-lg sm:text-xl font-bold tracking-wide text-gold uppercase">
            {card.name}
          </p>
        </div>
      )}
      <p className="px-4 py-5 sm:px-5 sm:py-6 text-center font-heading text-xl sm:text-2xl font-bold tracking-wide text-gold break-words">
        {card.domain}
      </p>
    </>
  );

  if (!card.url) {
    return <div className={className}>{body}</div>;
  }

  return (
    <a
      href={card.url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {body}
    </a>
  );
}

function ShareSection({
  id,
  heading,
  cards,
  bordered = false,
}: {
  id: string;
  heading: string;
  cards: ShareCard[];
  bordered?: boolean;
}) {
  return (
    <section
      id={id}
      className={`relative bg-brand-950 ${bordered ? "border-t border-brand-800" : ""}`}
    >
      <div className="relative px-5 sm:px-8 pt-12 pb-6 sm:pt-16 sm:pb-8">
        <div className="absolute inset-0 bg-gradient-to-b from-forest/20 to-transparent" />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h2 className="font-heading text-lg sm:text-xl md:text-2xl font-bold tracking-tight uppercase mb-3 text-brand-200">
            {heading}
          </h2>
        </div>
      </div>

      <div className="px-5 sm:px-8 pb-16 sm:pb-24">
        <ul className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {cards.map((card) => (
            <li key={card.name} className="min-w-0">
              <ShareCardItem card={card} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function ShareCards() {
  return (
    <>
      <ShareSection id="projects" heading="Projects" cards={PROJECT_CARDS} />
      <ShareSection
        id="brands"
        heading="Brands"
        cards={BRAND_CARDS}
        bordered
      />
    </>
  );
}
