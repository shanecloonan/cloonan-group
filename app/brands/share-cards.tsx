import {
  BRAND_SEED,
  PROJECT_SEED,
  comDomain,
  subsidiaryUrl,
  type SubsidiarySeed,
} from "./subsidiaries";
import BrandsDisclosure from "./brands-disclosure";
import ShareCardItem, { type ShareCard } from "./share-card-item";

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
  "Wit Research": "/brands/share/witresearch.png",
  "KNA Partners": "/brands/share/knapartners.png",
  "TenX Casino": "/brands/share/tenxcasino.png",
  "NIL Enterprise": "/brands/share/nilenterprise.png",
  Dakbot: "/brands/share/dakbot.png",
  Daeland: "/brands/share/daeland.png",
  "AX Defense": "/brands/share/axdefense.png",
  "USD Bill": "/brands/share/usdbill.jpg",
  "Dap Games": "/brands/share/dapgames.png",
  "Rating Match": "/brands/share/ratingmatch.jpg",
  Pittford: "/brands/share/pittford.jpg",
  RAV: "/brands/share/ravtv.png",
};

const SHARE_FRAME = { width: 1200, height: 630 } as const;

/**
 * Intrinsic size when the live og:image is not 1200×630, plus a fill that
 * matches each asset's edge so object-contain letterboxing stays seamless.
 */
const SHARE_SIZE: Record<
  string,
  { width: number; height: number; background: string }
> = {
  "Antler Gear": { width: 872, height: 516, background: "#37281d" },
  Deltamorph: { width: 1200, height: 1158, background: "#efeee9" },
  "USD Bill": { width: 1168, height: 784, background: "#ffffff" },
  "Rating Match": { width: 1408, height: 1408, background: "#ffffff" },
};

/** Host only: no scheme, no www. */
function bareDomain(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
}

export type { ShareCard };

function toShareCard(seed: SubsidiarySeed): ShareCard {
  const url = subsidiaryUrl(seed);
  const host = (seed.site ?? comDomain(seed.name)).toLowerCase();
  const size = SHARE_SIZE[seed.name] ?? {
    ...SHARE_FRAME,
    background: "#000000",
  };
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

function ShareSection({
  id,
  heading,
  cards,
}: {
  id: string;
  heading: string;
  cards: ShareCard[];
}) {
  return (
    <section id={id} className="relative bg-brand-950">
      <div className="relative px-5 sm:px-8 pt-12 pb-6 sm:pt-16 sm:pb-8">
        <div className="absolute inset-0 bg-gradient-to-b from-forest/20 to-transparent" />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h2 className="font-heading text-lg sm:text-xl md:text-2xl font-bold tracking-tight uppercase mb-3 text-brand-200">
            {heading}
          </h2>
        </div>
      </div>

      <div className="px-5 sm:px-8 pb-16 sm:pb-24">
        <ul className="max-w-6xl mx-auto grid grid-cols-1 items-start sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-5">
          {cards.map((card, index) => (
            <li key={card.name} className="min-w-0">
              <ShareCardItem card={card} index={index} />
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
      <ShareSection
        id="projects"
        heading="Projects"
        cards={PROJECT_CARDS}
      />
      <section
        id="brands"
        className="relative bg-brand-950 border-t border-brand-800"
      >
        <div className="relative px-5 sm:px-8 pt-12 pb-4 sm:pt-16 sm:pb-5">
          <div className="absolute inset-0 bg-gradient-to-b from-forest/20 to-transparent" />
          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <h2 className="font-heading text-lg sm:text-xl md:text-2xl font-bold tracking-tight uppercase mb-3 text-brand-200">
              Brands
            </h2>
          </div>
        </div>
        <BrandsDisclosure cards={BRAND_CARDS} />
      </section>
    </>
  );
}
