import Image from "next/image";
import Link from "next/link";
import { SUBSIDIARY_SEED, subsidiaryUrl } from "./subsidiaries";

/**
 * Local copies of each live brand's og:image.
 * Served from this site so the grid does not hotlink deployment-hashed URLs.
 * Linked brands with no real share image are omitted.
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

/**
 * Active brands. Membership here is the active flag: a subsidiary in
 * SUBSIDIARY_SEED is shown when it has a live URL and a share image
 * in SHARE_IMAGE. The entity chart uses the same seed list.
 */
export const ACTIVE_BRAND_CARDS = SUBSIDIARY_SEED.flatMap((seed) => {
  const url = subsidiaryUrl(seed);
  const image = SHARE_IMAGE[seed.name];
  if (!url || !image) return [];
  const size = SHARE_SIZE[seed.name] ?? { width: 1200, height: 630 };
  return [{ name: seed.name, domain: bareDomain(url), url, image, ...size }];
});

export default function ShareCards({
  heading = "Active",
  headingHref,
}: {
  heading?: string;
  /** When set, the heading links to the active-only page. */
  headingHref?: string;
}) {
  return (
    <section id="share-cards" className="relative bg-brand-950">
      <div className="relative px-5 sm:px-8 pt-12 pb-6 sm:pt-16 sm:pb-8">
        <div className="absolute inset-0 bg-gradient-to-b from-forest/20 to-transparent" />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h2 className="font-heading text-lg sm:text-xl md:text-2xl font-bold tracking-tight uppercase mb-3 text-brand-200">
            {headingHref ? (
              <Link href={headingHref} className="hover:text-gold transition-colors">
                {heading}
              </Link>
            ) : (
              heading
            )}
          </h2>
        </div>
      </div>

      <div className="px-5 sm:px-8 pb-16 sm:pb-24">
        <ul className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {ACTIVE_BRAND_CARDS.map((card) => (
            <li key={card.name} className="min-w-0">
              <a
                href={card.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group border border-gold/40 bg-gold/5 rounded-sm overflow-hidden flex flex-col h-full transition-all hover:brightness-125 hover:border-gold/70"
              >
                <Image
                  src={card.image}
                  alt=""
                  width={card.width}
                  height={card.height}
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                  style={{ width: "100%", height: "auto" }}
                />
                <p className="px-4 py-5 sm:px-5 sm:py-6 text-center font-heading text-xl sm:text-2xl font-bold tracking-wide text-gold break-words">
                  {card.domain}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
