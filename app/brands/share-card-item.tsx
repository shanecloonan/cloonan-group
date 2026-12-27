import Image from "next/image";

export type ShareCard = {
  name: string;
  domain: string;
  url?: string;
  image?: string;
  width: number;
  height: number;
};

export default function ShareCardItem({ card }: { card: ShareCard }) {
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
