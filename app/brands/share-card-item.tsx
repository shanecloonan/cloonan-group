import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

export type ShareCard = {
  name: string;
  domain: string;
  url?: string;
  image?: string;
  width: number;
  height: number;
  /** Fill behind object-contain so non-1200×630 art matches the card frame. */
  background: string;
};

function cardIndex(index: number) {
  return String(index + 1).padStart(2, "0");
}

export default function ShareCardItem({
  card,
  index,
}: {
  card: ShareCard;
  index: number;
}) {
  const className =
    "group flex flex-col overflow-hidden rounded-sm border border-gold/50 bg-brand-950 shadow-[0_12px_28px_rgba(0,0,0,0.38)] transition-all hover:border-gold/80 hover:shadow-[0_16px_34px_rgba(0,0,0,0.48)]";
  const body = (
    <>
      <div className="bg-brand-900/50 p-2.5 sm:p-3">
        {card.image ? (
          <div
            className="relative aspect-[1200/630] overflow-hidden rounded-[2px] border border-brand-800"
            style={{ backgroundColor: card.background }}
          >
            <Image
              src={card.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
              className="object-contain object-center"
            />
          </div>
        ) : (
          <div className="flex aspect-[1200/630] items-center justify-center rounded-[2px] border border-brand-800 px-4">
            <p className="font-heading text-lg sm:text-xl font-bold tracking-wide text-gold uppercase">
              {card.name}
            </p>
          </div>
        )}
      </div>
      <div className="flex items-center gap-3 border-t border-gold/25 px-3 py-3 sm:px-4 sm:py-3.5">
        <span className="shrink-0 font-mono text-[11px] tracking-[0.18em] text-gold/80">
          {cardIndex(index)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[10px] uppercase tracking-[0.14em] text-brand-500">
            {card.name}
          </span>
          <span className="block truncate font-heading text-sm sm:text-base font-bold tracking-wide text-gold">
            {card.domain}
          </span>
        </span>
        {card.url ? (
          <ArrowUpRight
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-gold/70 transition-colors group-hover:text-gold"
          />
        ) : null}
      </div>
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
      aria-label={`${card.name} (${card.domain})`}
      className={className}
    >
      {body}
    </a>
  );
}
